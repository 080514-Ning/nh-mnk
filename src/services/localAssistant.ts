import type { OrganId } from '../i18n/translations';

export interface StudyNote {
  id: string;
  organ: OrganId;
  content: string;
  params: Record<string, number>;
  createdAt: string;
}

export interface LocalAssistantStatus {
  online: boolean;
  blenderAvailable: boolean;
  dbPath?: string;
}

const IS_STATIC_PREVIEW =
  typeof window !== 'undefined' && window.location.port === '4173';

const IS_LOCAL_HOST =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) &&
  !IS_STATIC_PREVIEW;

const API_BASE =
  typeof window !== 'undefined' && window.location.port === '8799'
    ? ''
    : 'http://127.0.0.1:8799';
const STORAGE_KEY = 'nh_mnk_study_notes_v1';

export async function probeLocalAssistant(): Promise<LocalAssistantStatus> {
  if (!IS_LOCAL_HOST) {
    return { online: false, blenderAvailable: false };
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 900);
  try {
    const res = await fetch(`${API_BASE}/api/health`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      return { online: false, blenderAvailable: false };
    }
    const data = await res.json();
    return {
      online: true,
      blenderAvailable: Boolean(data.blender_available),
      dbPath: data.db_path,
    };
  } catch {
    return { online: false, blenderAvailable: false };
  } finally {
    window.clearTimeout(timer);
  }
}

function loadBrowserNotes(): StudyNote[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBrowserNotes(notes: StudyNote[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function fetchNotes(organ: OrganId, online: boolean): Promise<StudyNote[]> {
  if (online) {
    try {
      const res = await fetch(`${API_BASE}/api/notes?organ=${encodeURIComponent(organ)}`);
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data.notes) ? data.notes : [];
      }
    } catch {
      // Fallback to browser storage
    }
  }
  return loadBrowserNotes().filter((n) => n.organ === organ);
}

export async function createNote(
  organ: OrganId,
  content: string,
  params: Record<string, number>,
  online: boolean
): Promise<StudyNote> {
  if (online) {
    try {
      const res = await fetch(`${API_BASE}/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ organ, content, params }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.note as StudyNote;
      }
    } catch {
      // Fallback to browser storage
    }
  }

  const note: StudyNote = {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    organ,
    content,
    params,
    createdAt: new Date().toISOString(),
  };
  const all = [note, ...loadBrowserNotes()];
  saveBrowserNotes(all);
  return note;
}

export async function removeNote(id: string, online: boolean): Promise<void> {
  if (online && !id.startsWith('local_')) {
    try {
      const res = await fetch(`${API_BASE}/api/notes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) return;
    } catch {
      // Fallback
    }
  }
  const all = loadBrowserNotes().filter((n) => n.id !== id);
  saveBrowserNotes(all);
}

export async function triggerBlenderRebuild(
  organ: OrganId
): Promise<{ ok: boolean; message: string; sizeKb?: number }> {
  if (!IS_LOCAL_HOST) {
    return { ok: false, message: 'Local assistant only' };
  }
  try {
    const res = await fetch(`${API_BASE}/api/models/rebuild`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organ }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, message: data.detail || 'Rebuild failed' };
    }
    return {
      ok: true,
      message: `OK (${data.size_kb} KB)`,
      sizeKb: data.size_kb,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Connection failed' };
  }
}

export type AiProvider = 'gemini' | 'openai_compatible' | 'offline';

export interface AiConfigState {
  provider: AiProvider;
  model: string;
  baseUrl: string;
  hasApiKey: boolean;
  apiKeyMasked: string;
}

export interface AiConfigSavePayload {
  provider: AiProvider;
  model: string;
  base_url: string;
  api_key?: string;
  clear_api_key?: boolean;
}

export interface AiExplainResponse {
  source: 'live_ai' | 'offline_fallback';
  answer: string | null;
  provider?: string;
  model?: string;
  reason?: string;
}

export async function fetchAiConfig(): Promise<AiConfigState | null> {
  if (!IS_LOCAL_HOST) return null;
  try {
    const res = await fetch(`${API_BASE}/api/ai-config`);
    if (!res.ok) return null;
    const data = await res.json();
    return {
      provider: (data.provider || 'gemini') as AiProvider,
      model: data.model || 'gemini-2.5-flash',
      baseUrl: data.base_url || '',
      hasApiKey: Boolean(data.has_api_key),
      apiKeyMasked: data.api_key_masked || '',
    };
  } catch {
    return null;
  }
}

export async function saveAiConfig(payload: AiConfigSavePayload): Promise<AiConfigState | null> {
  if (!IS_LOCAL_HOST) return null;
  try {
    const res = await fetch(`${API_BASE}/api/ai-config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      provider: (data.provider || payload.provider) as AiProvider,
      model: data.model || payload.model,
      baseUrl: data.base_url || '',
      hasApiKey: Boolean(data.has_api_key),
      apiKeyMasked: data.api_key_masked || '',
    };
  } catch {
    return null;
  }
}

export async function requestAiExplanation(params: {
  text: string;
  organ: string;
  stepTitle: string;
  lang: 'zh' | 'en';
  followUp?: string;
}): Promise<AiExplainResponse> {
  if (!IS_LOCAL_HOST) {
    return {
      source: 'offline_fallback',
      answer: null,
      reason: 'Static public hosting (offline glossary active)',
    };
  }
  try {
    const res = await fetch(`${API_BASE}/api/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: params.text,
        organ: params.organ,
        step_title: params.stepTitle,
        lang: params.lang,
        follow_up: params.followUp || undefined,
      }),
    });
    if (!res.ok) {
      return { source: 'offline_fallback', answer: null, reason: `HTTP ${res.status}` };
    }
    const data = await res.json();
    if (data.source === 'offline_fallback' || !data.answer) {
      return {
        source: 'offline_fallback',
        answer: null,
        reason: data.reason || 'Offline fallback',
      };
    }
    return {
      source: 'live_ai',
      answer: String(data.answer),
      provider: data.provider || data.source,
      model: data.model,
    };
  } catch {
    return { source: 'offline_fallback', answer: null, reason: 'Local assistant unreachable' };
  }
}
