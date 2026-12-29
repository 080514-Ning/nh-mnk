"""
NH MNK - Companion Local Assistant Server (Mode 3 Dual-Mode Architecture)
Provides:
  1. Local SQLite persistence for study notes & physiological parameter snapshots
  2. Controlled local Blender 5.3 headless rebuild trigger for organ .glb models
  3. Optional built static frontend serving from ../dist when present
Binds strictly to 127.0.0.1:8765 for local-only safety.
"""
from contextlib import asynccontextmanager
from datetime import datetime, timezone
import json
import os
import sqlite3
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from typing import Literal

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
import uvicorn

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from blender.build_all import build_organ, find_blender_executable  # noqa: E402

DB_PATH = os.path.join(os.path.dirname(__file__), "nh_mnk.db")
AI_CONFIG_PATH = os.path.join(os.path.dirname(__file__), "ai_config.json")
DIST_DIR = os.path.join(ROOT_DIR, "dist")
PUBLIC_MODELS_DIR = os.path.join(ROOT_DIR, "public", "models")

DEFAULT_AI_CONFIG = {
    "provider": "gemini",
    "model": "gemini-2.5-flash",
    "base_url": "",
    "api_key": "",
}


def load_ai_config() -> dict:
    cfg = dict(DEFAULT_AI_CONFIG)
    if os.path.isfile(AI_CONFIG_PATH):
        try:
            with open(AI_CONFIG_PATH, "r", encoding="utf-8") as f:
                raw = json.load(f)
            if isinstance(raw, dict):
                if raw.get("provider") in ("gemini", "openai_compatible", "offline"):
                    cfg["provider"] = raw["provider"]
                if isinstance(raw.get("model"), str) and raw["model"].strip():
                    cfg["model"] = raw["model"].strip()
                if isinstance(raw.get("base_url"), str):
                    cfg["base_url"] = raw["base_url"].strip()
                if isinstance(raw.get("api_key"), str):
                    cfg["api_key"] = raw["api_key"].strip()
        except (OSError, ValueError):
            pass
    return cfg


def save_ai_config(cfg: dict) -> None:
    os.makedirs(os.path.dirname(AI_CONFIG_PATH), exist_ok=True)
    with open(AI_CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)


def mask_api_key(key: str) -> str:
    k = (key or "").strip()
    if not k:
        return ""
    if len(k) <= 8:
        return "*" * len(k)
    return f"{k[:4]}...{k[-4:]}"


def public_ai_config(cfg: dict) -> dict:
    key = cfg.get("api_key", "")
    return {
        "provider": cfg.get("provider", "gemini"),
        "model": cfg.get("model", "gemini-2.5-flash"),
        "base_url": cfg.get("base_url", ""),
        "has_api_key": bool(key),
        "api_key_masked": mask_api_key(key),
    }


def init_db() -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS study_notes (
                id TEXT PRIMARY KEY,
                organ TEXT NOT NULL,
                content TEXT NOT NULL,
                params_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


OrganLiteral = Literal[
    "alveolus", "nephron", "stomach", "heart", "skin", "ear", "eye", "liver", "brain", "airway", "vein", "spine", "immune", "thyroid", "pelvis_male", "pelvis_female", "pancreas", "tumor", "tooth", "gallbladder", "knee", "colon", "sinus", "bladder", "bone", "muscle"
]
AiProviderLiteral = Literal["gemini", "openai_compatible", "offline"]


class NoteCreateRequest(BaseModel):
    organ: OrganLiteral
    content: str = Field(..., min_length=1, max_length=2000)
    params: dict[str, float | str | bool]


class RebuildRequest(BaseModel):
    organ: OrganLiteral


class AiConfigUpdateRequest(BaseModel):
    provider: AiProviderLiteral = "gemini"
    model: str = Field(default="gemini-2.5-flash", max_length=120)
    base_url: str = Field(default="", max_length=300)
    api_key: str | None = Field(default=None, max_length=400)
    clear_api_key: bool = False


class ExplainRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=500)
    organ: str = Field(default="general", max_length=64)
    step_title: str = Field(default="", max_length=200)
    lang: Literal["zh", "en"] = "zh"
    follow_up: str | None = Field(default=None, max_length=300)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="NH MNK Local Assistant", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://127.0.0.1:8799",
        "http://localhost:8799",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def disable_stale_asset_cache(request: Request, call_next):
    response = await call_next(request)
    path = request.url.path
    if path in ("/", "/index.html") or path.startswith("/models/"):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response


@app.get("/api/health")
def health():
    blender_exe = find_blender_executable()
    return {
        "status": "ok",
        "service": "nh-mnk-local-assistant",
        "blender_available": bool(blender_exe),
        "db_path": os.path.basename(DB_PATH),
    }


@app.get("/api/notes")
def list_notes(organ: OrganLiteral = Query(...)):
    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute(
            """
            SELECT id, organ, content, params_json, created_at
            FROM study_notes
            WHERE organ = ?
            ORDER BY created_at DESC
            LIMIT 100
            """,
            (organ,),
        ).fetchall()

    notes = [
        {
            "id": row["id"],
            "organ": row["organ"],
            "content": row["content"],
            "params": json.loads(row["params_json"]),
            "createdAt": row["created_at"],
        }
        for row in rows
    ]
    return {"notes": notes}


@app.post("/api/notes")
def add_note(payload: NoteCreateRequest):
    note_id = f"note_{uuid.uuid4().hex[:12]}"
    created_at = datetime.now(timezone.utc).isoformat()
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            INSERT INTO study_notes (id, organ, content, params_json, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (note_id, payload.organ, payload.content.strip(), json.dumps(payload.params), created_at),
        )
        conn.commit()
    return {
        "note": {
            "id": note_id,
            "organ": payload.organ,
            "content": payload.content.strip(),
            "params": payload.params,
            "createdAt": created_at,
        }
    }


@app.delete("/api/notes/{note_id}")
def delete_note(note_id: str):
    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.execute("DELETE FROM study_notes WHERE id = ?", (note_id,))
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Note not found")
    return {"deleted": note_id}


@app.post("/api/models/rebuild")
def rebuild_model(payload: RebuildRequest):
    try:
        res = build_organ(payload.organ)
        # If dist/models exists (built static bundle), mirror the rebuilt .glb there too
        dist_models = os.path.join(DIST_DIR, "models")
        if os.path.isdir(dist_models):
            import shutil

            shutil.copy2(res["output"], os.path.join(dist_models, f"{payload.organ}.glb"))
        return {"status": "ok", "organ": res["organ"], "size_kb": res["size_kb"]}
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/ai-config")
def get_ai_config():
    return public_ai_config(load_ai_config())


@app.post("/api/ai-config")
def update_ai_config(payload: AiConfigUpdateRequest):
    cfg = load_ai_config()
    cfg["provider"] = payload.provider
    cfg["model"] = (payload.model or "").strip() or (
        "gemini-2.5-flash" if payload.provider == "gemini" else "gpt-4o-mini"
    )
    cfg["base_url"] = (payload.base_url or "").strip()
    if payload.clear_api_key:
        cfg["api_key"] = ""
    elif payload.api_key is not None and payload.api_key.strip():
        cfg["api_key"] = payload.api_key.strip()
    save_ai_config(cfg)
    return public_ai_config(cfg)


def _build_medical_prompts(payload: ExplainRequest) -> tuple[str, str]:
    if payload.lang == "en":
        system_prompt = (
            "You are a concise, accurate medical physiology educator grounded in Guyton & Hall. "
            "Explain highlighted medical terms or formulas in plain, intuitive language in under 140 words: "
            "(1) one-sentence plain meaning, (2) core physiological mechanism, (3) one practical everyday takeaway. "
            "Educational only—never prescribe drugs or issue an individual clinical diagnosis."
        )
        user_prompt = (
            f"Organ module: {payload.organ}\n"
            f"Current step: {payload.step_title or 'N/A'}\n"
            f"Selected term/formula: {payload.text.strip()}"
        )
        if payload.follow_up and payload.follow_up.strip():
            user_prompt += f"\nFollow-up question: {payload.follow_up.strip()}"
    else:
        system_prompt = (
            "你是一位严谨、直白的基础医学生理学导师（以《Guyton & Hall》与人卫版《生理学》为准）。"
            "请用简明克制的简体中文在 160 字内解释用户划选的医学术语或公式："
            "① 一句话大白话含义；② 核心生理因果机制；③ 一条落地的日常健康/避坑启发。"
            "仅做机制科普，严禁给出个体化诊断或处方剂量。"
        )
        user_prompt = (
            f"当前器官模块：{payload.organ}\n"
            f"当前步骤：{payload.step_title or '无'}\n"
            f"划选术语/公式：{payload.text.strip()}"
        )
        if payload.follow_up and payload.follow_up.strip():
            user_prompt += f"\n用户追问：{payload.follow_up.strip()}"
    return system_prompt, user_prompt


def _call_gemini(cfg: dict, system_prompt: str, user_prompt: str) -> str:
    model = urllib.parse.quote(cfg["model"], safe="")
    key = urllib.parse.quote(cfg["api_key"], safe="")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    body = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {"temperature": 0.3, "maxOutputTokens": 420},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    candidates = data.get("candidates") or []
    parts = ((candidates[0].get("content") or {}).get("parts") or []) if candidates else []
    text = "".join(p.get("text", "") for p in parts if isinstance(p, dict)).strip()
    if not text:
        raise ValueError("Empty response from Gemini")
    return text


def _call_openai_compatible(cfg: dict, system_prompt: str, user_prompt: str) -> str:
    base_url = (cfg.get("base_url") or "https://api.openai.com/v1").rstrip("/")
    url = f"{base_url}/chat/completions"
    headers = {"Content-Type": "application/json"}
    if cfg.get("api_key"):
        headers["Authorization"] = f"Bearer {cfg['api_key']}"
    body = {
        "model": cfg["model"],
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.3,
        "max_tokens": 420,
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    choices = data.get("choices") or []
    msg = (choices[0].get("message") or {}) if choices else {}
    text = (msg.get("content") or "").strip()
    if not text:
        raise ValueError("Empty response from OpenAI-compatible endpoint")
    return text


@app.post("/api/explain")
def explain_term(payload: ExplainRequest):
    cfg = load_ai_config()
    provider = cfg.get("provider", "gemini")
    api_key = (cfg.get("api_key") or "").strip()
    base_url = (cfg.get("base_url") or "").strip()

    if provider == "offline":
        return {"source": "offline_fallback", "answer": None, "reason": "Offline glossary mode selected"}

    if provider == "gemini" and not api_key:
        return {"source": "offline_fallback", "answer": None, "reason": "No Gemini API key configured"}

    is_local_ollama = "127.0.0.1" in base_url or "localhost" in base_url
    if provider == "openai_compatible" and not api_key and not is_local_ollama:
        return {"source": "offline_fallback", "answer": None, "reason": "No API key configured for endpoint"}

    system_prompt, user_prompt = _build_medical_prompts(payload)
    try:
        if provider == "gemini":
            answer = _call_gemini(cfg, system_prompt, user_prompt)
            return {"source": "gemini", "model": cfg["model"], "answer": answer, "reason": None}
        answer = _call_openai_compatible(cfg, system_prompt, user_prompt)
        return {"source": "openai_compatible", "model": cfg["model"], "answer": answer, "reason": None}
    except urllib.error.HTTPError as exc:
        return {
            "source": "offline_fallback",
            "answer": None,
            "reason": f"Upstream HTTP {exc.code}",
        }
    except Exception as exc:
        return {
            "source": "offline_fallback",
            "answer": None,
            "reason": str(exc)[:160],
        }


# Serve updated public/models directly when running standalone via server/main.py
if os.path.isdir(PUBLIC_MODELS_DIR):
    app.mount("/models", StaticFiles(directory=PUBLIC_MODELS_DIR), name="models")

if os.path.isdir(DIST_DIR):
    app.mount("/", StaticFiles(directory=DIST_DIR, html=True), name="frontend")


if __name__ == "__main__":
    # When launched silently via pythonw.exe, sys.stdout/sys.stderr are None.
    # Redirect them to server/server.log so uvicorn logging never crashes on isatty().
    log_path = os.path.join(os.path.dirname(__file__), "server.log")
    pid_path = os.path.join(os.path.dirname(__file__), "nh_mnk.pid")
    if sys.stdout is None or sys.stderr is None or os.environ.get("NH_MNK_DETACHED") == "1":
        log_file = open(log_path, "a", encoding="utf-8", buffering=1)
        sys.stdout = log_file
        sys.stderr = log_file
    try:
        with open(pid_path, "w", encoding="ascii") as f:
            f.write(str(os.getpid()))
    except OSError:
        pass
    init_db()
    uvicorn.run(app, host="127.0.0.1", port=8799, use_colors=False)
