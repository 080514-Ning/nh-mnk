import type { OrganId } from '../i18n/translations';

const STORAGE_KEY = 'nh_mnk_mastered_challenges_v1';

export type MasteredProgressMap = Partial<Record<OrganId, string[]>>;

export function loadMasteredProgress(): MasteredProgressMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned: MasteredProgressMap = {};
    for (const [organKey, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        const ids = value.filter((item): item is string => typeof item === 'string' && item.length > 0);
        if (ids.length > 0) {
          cleaned[organKey as OrganId] = Array.from(new Set(ids));
        }
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function recordMasteredChallenge(
  current: MasteredProgressMap,
  organ: OrganId,
  challengeId: string
): MasteredProgressMap {
  const prevList = current[organ] ?? [];
  if (prevList.includes(challengeId)) {
    return current;
  }
  const next: MasteredProgressMap = {
    ...current,
    [organ]: [...prevList, challengeId],
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode failures silently
  }
  return next;
}

export function countMasteredOrgans(progress: MasteredProgressMap): number {
  return Object.values(progress).filter((list) => Array.isArray(list) && list.length > 0).length;
}
