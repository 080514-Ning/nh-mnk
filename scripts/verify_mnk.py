#!/usr/bin/env python3
"""
NH MNK Executable Verification Gate (stdlib-only, UTF-8 safe on Windows).

Checks:
  1. Cross-registry consistency across server/main.py (OrganLiteral) and
     src/components/Header.tsx (FLAT_ORGAN_ORDER & ORGAN_GROUPS), plus per-organ
     file presence and GLB integrity (< 3.8 MB, valid b"glTF" header).
  2. Secret / personal path hygiene in src/ and render.yaml.
  3. Frontend production build (npm.cmd run build -> dist/index.html & dist/models/*.glb),
     unless --skip-build is passed.
  4. Optional --live probe against local 8799 server (/, /api/health,
     /models/<id>.glb, /api/notes?organ=<id>).
"""

from __future__ import annotations

import argparse
import ast
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from pathlib import Path

# Ensure UTF-8 console output on Windows terminals
for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        try:
            _stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass

REPO_ROOT = Path(__file__).resolve().parent.parent
MAX_GLB_MB = 3.8
MAX_GLB_BYTES = int(MAX_GLB_MB * 1024 * 1024)
PROP_FISHBONE_REL = Path("props") / "fishbone_bolus.glb"
MAX_PROP_GLB_KB = 100
MAX_PROP_GLB_BYTES = MAX_PROP_GLB_KB * 1024
GLTF_MAGIC = b"glTF"
DEFAULT_LIVE_URL = "http://127.0.0.1:8799"


@dataclass
class CheckResult:
    name: str
    passed: bool
    summary: str
    details: list[str]


def snake_to_camel(identifier: str) -> str:
    parts = identifier.split("_")
    return parts[0] + "".join(p.capitalize() for p in parts[1:] if p)


def extract_server_organs(server_main_path: Path) -> list[str]:
    source = server_main_path.read_text(encoding="utf-8")
    tree = ast.parse(source, filename=str(server_main_path))
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id == "OrganLiteral":
                    return _extract_literal_strings(node.value)
        elif isinstance(node, ast.AnnAssign):
            if isinstance(node.target, ast.Name) and node.target.id == "OrganLiteral" and node.value is not None:
                return _extract_literal_strings(node.value)
    raise ValueError(f"Could not locate OrganLiteral assignment in {server_main_path}")


def _extract_literal_strings(expr: ast.AST) -> list[str]:
    if not isinstance(expr, ast.Subscript):
        raise ValueError("OrganLiteral is not a Literal[...] subscript expression")
    slice_node = expr.slice
    if isinstance(slice_node, ast.Tuple):
        elements = slice_node.elts
    else:
        elements = [slice_node]
    organs: list[str] = []
    for el in elements:
        if isinstance(el, ast.Constant) and isinstance(el.value, str):
            organs.append(el.value)
        else:
            raise ValueError(f"Non-string literal element in OrganLiteral: {ast.dump(el)}")
    return organs


def extract_header_flat_organs(header_path: Path) -> list[str]:
    text = header_path.read_text(encoding="utf-8")
    match = re.search(
        r"const\s+FLAT_ORGAN_ORDER\s*(?::\s*[^=]+)?=\s*\[(.*?)\];",
        text,
        flags=re.DOTALL,
    )
    if not match:
        raise ValueError(f"Could not locate FLAT_ORGAN_ORDER in {header_path}")
    return re.findall(r"['\"]([a-z0-9_]+)['\"]", match.group(1))


def extract_header_group_organs(header_path: Path) -> list[str]:
    text = header_path.read_text(encoding="utf-8")
    match = re.search(
        r"const\s+ORGAN_GROUPS\s*(?::\s*[^=]+)?=\s*\[(.*?)\];",
        text,
        flags=re.DOTALL,
    )
    if not match:
        raise ValueError(f"Could not locate ORGAN_GROUPS in {header_path}")
    organs: list[str] = []
    for block in re.findall(r"organs\s*:\s*\[(.*?)\]", match.group(1), flags=re.DOTALL):
        organs.extend(re.findall(r"['\"]([a-z0-9_]+)['\"]", block))
    return organs


def find_duplicates(items: list[str]) -> list[str]:
    seen: set[str] = set()
    dups: list[str] = []
    for item in items:
        if item in seen and item not in dups:
            dups.append(item)
        seen.add(item)
    return dups


def resolve_engine_file(engines_dir: Path, organ_id: str) -> Path | None:
    direct = engines_dir / f"{organ_id}.ts"
    if direct.is_file():
        return direct
    camel = engines_dir / f"{snake_to_camel(organ_id)}.ts"
    if camel.is_file():
        return camel
    return None


def check_registry_and_assets() -> tuple[CheckResult, list[str]]:
    issues: list[str] = []
    server_path = REPO_ROOT / "server" / "main.py"
    header_path = REPO_ROOT / "src" / "components" / "Header.tsx"

    try:
        server_organs = extract_server_organs(server_path)
    except Exception as exc:
        return CheckResult("Registry & Assets", False, f"Failed to parse server/main.py: {exc}", []), []

    try:
        header_flat = extract_header_flat_organs(header_path)
        header_groups = extract_header_group_organs(header_path)
    except Exception as exc:
        return CheckResult("Registry & Assets", False, f"Failed to parse Header.tsx: {exc}", []), []

    for label, seq in (
        ("server/main.py OrganLiteral", server_organs),
        ("Header.tsx FLAT_ORGAN_ORDER", header_flat),
        ("Header.tsx ORGAN_GROUPS", header_groups),
    ):
        dups = find_duplicates(seq)
        if dups:
            issues.append(f"Duplicate organ IDs in {label}: {', '.join(dups)}")

    server_set = set(server_organs)
    flat_set = set(header_flat)
    group_set = set(header_groups)

    if server_set != flat_set:
        only_server = sorted(server_set - flat_set)
        only_header = sorted(flat_set - server_set)
        if only_server:
            issues.append(f"In server OrganLiteral but missing from Header FLAT_ORGAN_ORDER: {', '.join(only_server)}")
        if only_header:
            issues.append(f"In Header FLAT_ORGAN_ORDER but missing from server OrganLiteral: {', '.join(only_header)}")

    if flat_set != group_set:
        only_flat = sorted(flat_set - group_set)
        only_groups = sorted(group_set - flat_set)
        if only_flat:
            issues.append(f"In FLAT_ORGAN_ORDER but missing from ORGAN_GROUPS: {', '.join(only_flat)}")
        if only_groups:
            issues.append(f"In ORGAN_GROUPS but missing from FLAT_ORGAN_ORDER: {', '.join(only_groups)}")

    all_organs = sorted(server_set | flat_set)
    blender_dir = REPO_ROOT / "blender"
    models_dir = REPO_ROOT / "public" / "models"
    engines_dir = REPO_ROOT / "src" / "engines"

    max_seen_bytes = 0
    max_seen_name = ""

    for organ_id in all_organs:
        # 1. Blender build script
        build_script = blender_dir / f"build_{organ_id}.py"
        if not build_script.is_file():
            issues.append(f"[{organ_id}] Missing Blender script: blender/build_{organ_id}.py")

        # 2. GLB asset existence, size cap (< 3.8 MB), and magic bytes
        glb_path = models_dir / f"{organ_id}.glb"
        if not glb_path.is_file():
            issues.append(f"[{organ_id}] Missing GLB model: public/models/{organ_id}.glb")
        else:
            size = glb_path.stat().st_size
            if size > max_seen_bytes:
                max_seen_bytes = size
                max_seen_name = glb_path.name
            if size == 0:
                issues.append(f"[{organ_id}] Empty GLB file: public/models/{organ_id}.glb")
            elif size >= MAX_GLB_BYTES:
                issues.append(
                    f"[{organ_id}] GLB exceeds {MAX_GLB_MB:.1f} MB cap: "
                    f"{size / (1024 * 1024):.2f} MB (public/models/{organ_id}.glb)"
                )
            with glb_path.open("rb") as fh:
                magic = fh.read(4)
            if magic != GLTF_MAGIC:
                issues.append(
                    f"[{organ_id}] Invalid GLB magic header {magic!r} (expected {GLTF_MAGIC!r}) in {glb_path.name}"
                )

        # 3. Physiology engine TS file (<id>.ts or camelCase(<id>).ts)
        engine_path = resolve_engine_file(engines_dir, organ_id)
        if engine_path is None:
            camel_name = snake_to_camel(organ_id)
            expected = f"src/engines/{organ_id}.ts"
            if camel_name != organ_id:
                expected += f" (or src/engines/{camel_name}.ts)"
            issues.append(f"[{organ_id}] Missing physiology engine: {expected}")

    # Check for unregistered stray .glb files in public/models (top-level organ directory only)
    if models_dir.is_dir():
        for glb_file in sorted(models_dir.glob("*.glb")):
            if glb_file.stem not in all_organs:
                issues.append(f"Unregistered GLB in public/models/: {glb_file.name}")

    # Check Myth Lab 3D prop GLB (public/models/props/fishbone_bolus.glb)
    prop_glb = models_dir / PROP_FISHBONE_REL
    prop_kb = 0.0
    if not prop_glb.is_file():
        issues.append("Missing prop GLB model: public/models/props/fishbone_bolus.glb")
    else:
        prop_size = prop_glb.stat().st_size
        prop_kb = prop_size / 1024.0
        if prop_size == 0:
            issues.append("Empty prop GLB file: public/models/props/fishbone_bolus.glb")
        elif prop_size >= MAX_PROP_GLB_BYTES:
            issues.append(
                f"Prop GLB exceeds {MAX_PROP_GLB_KB} KB cap: {prop_kb:.2f} KB (public/models/props/fishbone_bolus.glb)"
            )
        with prop_glb.open("rb") as fh:
            prop_magic = fh.read(4)
        if prop_magic != GLTF_MAGIC:
            issues.append(
                f"Invalid GLB magic header {prop_magic!r} (expected {GLTF_MAGIC!r}) in props/fishbone_bolus.glb"
            )

    if issues:
        return CheckResult("Registry & Assets", False, f"{len(issues)} issue(s) across {len(all_organs)} organs", issues), all_organs

    max_mb = max_seen_bytes / (1024 * 1024)
    return (
        CheckResult(
            "Registry & Assets",
            True,
            f"{len(all_organs)} organs synced; all scripts/engines/GLBs valid (largest: {max_seen_name} {max_mb:.2f} MB < {MAX_GLB_MB:.1f} MB; prop fishbone_bolus.glb {prop_kb:.2f} KB < {MAX_PROP_GLB_KB} KB)",
            [],
        ),
        all_organs,
    )


SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Google/Gemini API key", re.compile(r"AIza[0-9A-Za-z\-_]{30,}")),
    ("OpenAI-style secret key", re.compile(r"\bsk-[A-Za-z0-9]{20,}\b")),
    ("GitHub personal access token", re.compile(r"\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{20,}\b")),
    ("GitHub fine-grained token", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b")),
    ("AWS Access Key ID", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Private key block", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("Windows user path leak", re.compile(r"[A-Za-z]:(?:\\{1,2}|/)Users(?:\\{1,2}|/)[^/\s\\\"']+")),
    ("macOS user path leak", re.compile(r"/Users/[A-Za-z0-9._-]+/")),
]

SCANNED_EXTENSIONS = {".ts", ".tsx", ".js", ".jsx", ".css", ".json", ".html", ".yaml", ".yml"}


def check_secrets_and_privacy() -> CheckResult:
    findings: list[str] = []
    targets: list[Path] = []

    render_yaml = REPO_ROOT / "render.yaml"
    if render_yaml.is_file():
        targets.append(render_yaml)

    src_dir = REPO_ROOT / "src"
    if src_dir.is_dir():
        for path in sorted(src_dir.rglob("*")):
            if path.is_file() and path.suffix.lower() in SCANNED_EXTENSIONS:
                targets.append(path)

    for file_path in targets:
        try:
            content = file_path.read_text(encoding="utf-8", errors="ignore")
        except OSError as exc:
            findings.append(f"Could not read {file_path.relative_to(REPO_ROOT)}: {exc}")
            continue
        rel = file_path.relative_to(REPO_ROOT).as_posix()
        for line_no, line in enumerate(content.splitlines(), start=1):
            for label, pattern in SECRET_PATTERNS:
                if pattern.search(line):
                    findings.append(f"{rel}:{line_no} -> matched {label}")

    if findings:
        return CheckResult("Secret & Privacy", False, f"{len(findings)} potential leak(s) in {len(targets)} files", findings)

    return CheckResult("Secret & Privacy", True, f"Clean across {len(targets)} tracked src/ & render.yaml files", [])


def check_engine_regression() -> CheckResult:
    script = REPO_ROOT / "scripts" / "verify_engines.mjs"
    if not script.is_file():
        return CheckResult("Engine Regression", False, "Missing scripts/verify_engines.mjs", [])
    try:
        proc = subprocess.run(
            ["node", str(script)],
            cwd=str(REPO_ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=False,
        )
    except OSError as exc:
        return CheckResult("Engine Regression", False, f"Failed to launch node: {exc}", [])

    combined = ((proc.stdout or "") + "\n" + (proc.stderr or "")).strip()
    lines = [ln.strip() for ln in combined.splitlines() if ln.strip()]
    if proc.returncode != 0:
        return CheckResult(
            "Engine Regression",
            False,
            f"verify_engines.mjs exited with code {proc.returncode}",
            lines[-20:],
        )
    summary = lines[-1] if lines else "26 physiology engines passed"
    return CheckResult("Engine Regression", True, summary, [])


def check_frontend_build(organs: list[str]) -> CheckResult:
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    try:
        proc = subprocess.run(
            [npm_cmd, "run", "build"],
            cwd=str(REPO_ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=False,
        )
    except OSError as exc:
        return CheckResult("Frontend Build", False, f"Failed to launch {npm_cmd}: {exc}", [])

    if proc.returncode != 0:
        combined = (proc.stdout or "") + "\n" + (proc.stderr or "")
        tail = [ln for ln in combined.splitlines() if ln.strip()][-20:]
        return CheckResult("Frontend Build", False, f"{npm_cmd} run build exited with code {proc.returncode}", tail)

    dist_dir = REPO_ROOT / "dist"
    issues: list[str] = []
    index_html = dist_dir / "index.html"
    if not index_html.is_file():
        issues.append("Missing build artifact: dist/index.html")

    dist_models_dir = dist_dir / "models"
    if not dist_models_dir.is_dir():
        issues.append("Missing build directory: dist/models/")
    else:
        for organ_id in organs:
            glb = dist_models_dir / f"{organ_id}.glb"
            if not glb.is_file():
                issues.append(f"Missing built model: dist/models/{organ_id}.glb")
            else:
                with glb.open("rb") as fh:
                    if fh.read(4) != GLTF_MAGIC:
                        issues.append(f"Invalid GLB header in dist/models/{organ_id}.glb")

        dist_prop = dist_models_dir / PROP_FISHBONE_REL
        if not dist_prop.is_file():
            issues.append("Missing built prop model: dist/models/props/fishbone_bolus.glb")
        else:
            dist_prop_size = dist_prop.stat().st_size
            if dist_prop_size == 0 or dist_prop_size >= MAX_PROP_GLB_BYTES:
                issues.append(
                    f"Built prop GLB size out of bounds ({dist_prop_size / 1024.0:.2f} KB, expected 0 < size < {MAX_PROP_GLB_KB} KB)"
                )
            with dist_prop.open("rb") as fh:
                if fh.read(4) != GLTF_MAGIC:
                    issues.append("Invalid GLB header in dist/models/props/fishbone_bolus.glb")

    if issues:
        return CheckResult("Frontend Build", False, f"Build exited 0 but {len(issues)} dist artifact(s) invalid", issues)

    return CheckResult(
        "Frontend Build",
        True,
        f"{npm_cmd} run build exit 0; dist/index.html + {len(organs)} dist/models/*.glb + props/fishbone_bolus.glb verified",
        [],
    )


def _http_get(url: str, timeout: float = 5.0, max_bytes: int | None = None) -> tuple[int, bytes]:
    req = urllib.request.Request(url, headers={"User-Agent": "nh-mnk-verify/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        status = getattr(resp, "status", resp.getcode())
        body = resp.read(max_bytes) if max_bytes is not None else resp.read()
        return int(status), body


def check_live_server(base_url: str, organs: list[str]) -> CheckResult:
    base = base_url.rstrip("/")
    issues: list[str] = []

    # 1. Root page /
    try:
        status, body = _http_get(f"{base}/", timeout=5.0, max_bytes=4096)
        if status != 200:
            issues.append(f"GET / returned HTTP {status}")
        elif b"<html" not in body.lower() and b"<!doctype" not in body.lower():
            issues.append("GET / did not return HTML document")
    except Exception as exc:
        return CheckResult(
            "Live 8799 Probe",
            False,
            f"Server unreachable at {base}: {exc}",
            ["Start local server via: powershell -ExecutionPolicy Bypass -File scripts/start_background.ps1"],
        )

    # 2. Health endpoint
    try:
        status, body = _http_get(f"{base}/api/health", timeout=5.0)
        if status != 200:
            issues.append(f"GET /api/health returned HTTP {status}")
        else:
            payload = json.loads(body.decode("utf-8"))
            if payload.get("status") != "ok":
                issues.append(f"GET /api/health unexpected payload: {payload}")
    except Exception as exc:
        issues.append(f"GET /api/health failed: {exc}")

    # 3. Every organ GLB and /api/notes?organ=<id>
    for organ_id in organs:
        model_url = f"{base}/models/{urllib.parse.quote(organ_id)}.glb"
        try:
            status, head = _http_get(model_url, timeout=5.0, max_bytes=4)
            if status != 200:
                issues.append(f"GET /models/{organ_id}.glb returned HTTP {status}")
            elif head != GLTF_MAGIC:
                issues.append(f"GET /models/{organ_id}.glb bad magic header: {head!r}")
        except Exception as exc:
            issues.append(f"GET /models/{organ_id}.glb failed: {exc}")

        notes_url = f"{base}/api/notes?organ={urllib.parse.quote(organ_id)}"
        try:
            status, body = _http_get(notes_url, timeout=5.0)
            if status != 200:
                issues.append(f"GET /api/notes?organ={organ_id} returned HTTP {status}")
            else:
                data = json.loads(body.decode("utf-8"))
                if "notes" not in data or not isinstance(data["notes"], list):
                    issues.append(f"GET /api/notes?organ={organ_id} missing 'notes' list")
        except Exception as exc:
            issues.append(f"GET /api/notes?organ={organ_id} failed: {exc}")

    # 4. Myth Lab 3D prop GLB
    prop_url = f"{base}/models/props/fishbone_bolus.glb"
    try:
        status, head = _http_get(prop_url, timeout=5.0, max_bytes=4)
        if status != 200:
            issues.append(f"GET /models/props/fishbone_bolus.glb returned HTTP {status}")
        elif head != GLTF_MAGIC:
            issues.append(f"GET /models/props/fishbone_bolus.glb bad magic header: {head!r}")
    except Exception as exc:
        issues.append(f"GET /models/props/fishbone_bolus.glb failed: {exc}")

    if issues:
        return CheckResult("Live 8799 Probe", False, f"{len(issues)} live endpoint failure(s) on {base}", issues)

    return CheckResult(
        "Live 8799 Probe",
        True,
        f"{base} OK: /, /api/health, {len(organs)} GLBs, fishbone_bolus.glb & {len(organs)} /api/notes routes all 200",
        [],
    )


def print_report(results: list[CheckResult]) -> None:
    col1 = max(len("Check"), *(len(r.name) for r in results))
    col2 = len("Status")
    header = f"| {'Check':<{col1}} | {'Status':<{col2}} | Details"
    sep = f"|{'-' * (col1 + 2)}|{'-' * (col2 + 2)}|{'-' * 60}"
    print("\nNH MNK Verification Gate Summary")
    print(sep)
    print(header)
    print(sep)
    for res in results:
        tag = "PASS" if res.passed else "FAIL"
        print(f"| {res.name:<{col1}} | {tag:<{col2}} | {res.summary}")
    print(sep)

    for res in results:
        if not res.passed and res.details:
            print(f"\n[FAIL DETAILS] {res.name}:")
            for item in res.details:
                print(f"  - {item}")

    passed_count = sum(1 for r in results if r.passed)
    overall = "PASS" if passed_count == len(results) else "FAIL"
    print(f"\nResult: {overall} ({passed_count}/{len(results)} checks passed)\n")


def main() -> int:
    parser = argparse.ArgumentParser(description="NH MNK executable verification gate.")
    parser.add_argument(
        "--skip-build",
        action="store_true",
        help="Skip running npm build (fast static & asset check only).",
    )
    parser.add_argument(
        "--live",
        action="store_true",
        help=f"Probe local running server (default {DEFAULT_LIVE_URL}).",
    )
    parser.add_argument(
        "--base-url",
        default=DEFAULT_LIVE_URL,
        help=f"Base URL for --live probe (default: {DEFAULT_LIVE_URL}).",
    )
    args = parser.parse_args()

    results: list[CheckResult] = []

    reg_result, organs = check_registry_and_assets()
    results.append(reg_result)

    results.append(check_secrets_and_privacy())

    results.append(check_engine_regression())

    if not args.skip_build:
        results.append(check_frontend_build(organs))

    if args.live:
        results.append(check_live_server(args.base_url, organs))

    print_report(results)
    return 0 if all(r.passed for r in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
