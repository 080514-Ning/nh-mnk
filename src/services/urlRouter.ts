import type { PresetParamsOverride } from '../data/labIndicators';
import type { MythStance } from '../data/storyboards';
import type { Lang, OrganId } from '../i18n/translations';

export const VALID_ORGAN_IDS: ReadonlySet<OrganId> = new Set<OrganId>([
  'alveolus',
  'nephron',
  'stomach',
  'heart',
  'skin',
  'ear',
  'eye',
  'liver',
  'brain',
  'immune',
  'airway',
  'vein',
  'spine',
  'thyroid',
  'tooth',
  'tumor',
  'pelvis_male',
  'pelvis_female',
  'pancreas',
  'gallbladder',
  'knee',
  'colon',
  'sinus',
  'bladder',
  'bone',
  'muscle',
]);

export interface ParsedHashRoute {
  view: 'atlas' | 'organ';
  organ?: OrganId;
  /** 0..4 internal index mapped from URL step=1..5 */
  step?: number;
  lang?: Lang;
  paramsOverride?: PresetParamsOverride;
  /** Deep-link for Life Chains: #/story/<chainId>?scene=<1..N>&lang=<zh|en> */
  storyChainId?: string;
  /** 0-based scene index mapped from 1-based ?scene=1..N */
  storySceneIndex?: number;
  /** Deep-link for Myth Labs: #/myth/<mythId>?mode=<wrong|right>&lang=<zh|en> */
  mythId?: string;
  mythMode?: MythStance;
}

export function isValidOrganId(value: string): value is OrganId {
  return VALID_ORGAN_IDS.has(value as OrganId);
}

/**
 * Decode compact param pairs encoded as `k1:v1,k2:v2` in query `p=...`.
 * Safely rejects malformed tokens and NaN values.
 */
function decodeCompactParams(raw: string | null): PresetParamsOverride | undefined {
  if (!raw) return undefined;
  const out: PresetParamsOverride = {};
  let count = 0;
  for (const part of raw.split(',')) {
    const colon = part.indexOf(':');
    if (colon <= 0) continue;
    const key = part.slice(0, colon).trim();
    const valStr = part.slice(colon + 1).trim();
    if (!key || !/^[a-zA-Z0-9_]+$/.test(key) || !valStr) continue;
    if (valStr === 'true') {
      out[key] = true;
      count++;
    } else if (valStr === 'false') {
      out[key] = false;
      count++;
    } else {
      const num = Number(valStr);
      if (Number.isFinite(num)) {
        out[key] = num;
        count++;
      } else if (/^[a-zA-Z0-9_]+$/.test(valStr)) {
        out[key] = valStr;
        count++;
      }
    }
  }
  return count > 0 ? out : undefined;
}

function encodeCompactParams(
  current: Record<string, unknown>,
  defaults: Record<string, unknown>
): string | null {
  const diffs: string[] = [];
  for (const key of Object.keys(defaults)) {
    const curVal = current[key];
    const defVal = defaults[key];
    if (typeof curVal === 'number' && typeof defVal === 'number') {
      if (Math.abs(curVal - defVal) >= 0.01) {
        const formatted = Number.isInteger(curVal) ? String(curVal) : curVal.toFixed(2).replace(/\.?0+$/, '');
        diffs.push(`${key}:${formatted}`);
      }
    } else if (curVal !== defVal && (typeof curVal === 'boolean' || typeof curVal === 'string')) {
      diffs.push(`${key}:${String(curVal)}`);
    }
  }
  return diffs.length > 0 ? diffs.join(',') : null;
}

export function parseHashRoute(hash: string): ParsedHashRoute {
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!cleaned || cleaned === '/') {
    return { view: 'atlas' };
  }

  const qIdx = cleaned.indexOf('?');
  const pathPart = (qIdx >= 0 ? cleaned.slice(0, qIdx) : cleaned).replace(/\/+$/, '');
  const queryPart = qIdx >= 0 ? cleaned.slice(qIdx + 1) : '';
  const search = new URLSearchParams(queryPart);

  const rawLang = search.get('lang');
  const lang: Lang | undefined = rawLang === 'en' ? 'en' : rawLang === 'zh' ? 'zh' : undefined;

  const storyMatch = /^\/story\/([a-z0-9_-]+)$/i.exec(pathPart);
  if (storyMatch) {
    const rawScene = Number(search.get('scene'));
    const storySceneIndex =
      Number.isFinite(rawScene) && rawScene >= 1 ? Math.floor(rawScene) - 1 : 0;
    return {
      view: 'organ',
      storyChainId: storyMatch[1].toLowerCase(),
      storySceneIndex,
      lang,
    };
  }

  const mythMatch = /^\/myth\/([a-z0-9_-]+)$/i.exec(pathPart);
  if (mythMatch) {
    const rawMode = search.get('mode');
    const mythMode: MythStance = rawMode === 'right' ? 'right' : 'wrong';
    return {
      view: 'organ',
      mythId: mythMatch[1].toLowerCase(),
      mythMode,
      lang,
    };
  }

  const organMatch = /^\/organ\/([a-z0-9_]+)$/i.exec(pathPart);
  if (organMatch) {
    const rawOrgan = organMatch[1].toLowerCase();
    if (!isValidOrganId(rawOrgan)) {
      // Safe fallback to atlas home on unknown organ ID
      return { view: 'atlas', lang };
    }
    const rawStep = Number(search.get('step'));
    const clampedStep =
      Number.isFinite(rawStep) && rawStep >= 1
        ? Math.max(0, Math.min(4, Math.floor(rawStep) - 1))
        : 0;
    const paramsOverride = decodeCompactParams(search.get('p'));
    return {
      view: 'organ',
      organ: rawOrgan,
      step: clampedStep,
      lang,
      paramsOverride,
    };
  }

  return { view: 'atlas', lang };
}

export function buildHashRoute(opts: {
  view: 'atlas' | 'organ';
  organ: OrganId;
  step: number;
  lang: Lang;
  currentParams?: Record<string, unknown>;
  defaultParams?: Record<string, unknown>;
  story?: { chainId: string; sceneIndex: number } | null;
  myth?: { mythId: string; mode: MythStance } | null;
}): string {
  const params = new URLSearchParams();

  if (opts.story) {
    const safeScene = Math.max(1, Math.floor(opts.story.sceneIndex) + 1);
    params.set('scene', String(safeScene));
    params.set('lang', opts.lang);
    return `#/story/${opts.story.chainId}?${params.toString()}`;
  }

  if (opts.myth) {
    params.set('mode', opts.myth.mode === 'right' ? 'right' : 'wrong');
    params.set('lang', opts.lang);
    return `#/myth/${opts.myth.mythId}?${params.toString()}`;
  }

  if (opts.view === 'organ') {
    const safeStep = Math.max(1, Math.min(5, Math.floor(opts.step) + 1));
    params.set('step', String(safeStep));
    params.set('lang', opts.lang);
    if (opts.currentParams && opts.defaultParams) {
      const encoded = encodeCompactParams(opts.currentParams, opts.defaultParams);
      if (encoded) params.set('p', encoded);
    }
    return `#/organ/${opts.organ}?${params.toString()}`;
  }

  if (opts.lang !== 'zh') {
    params.set('lang', opts.lang);
    return `#/?${params.toString()}`;
  }
  return '#/';
}
