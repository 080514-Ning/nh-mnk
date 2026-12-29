import type { OrganId } from '../i18n/types';
import type { OrganScienceMeta } from './organScienceMeta';

let cachedMap: Record<OrganId, OrganScienceMeta> | null = null;
let inflightPromise: Promise<Record<OrganId, OrganScienceMeta>> | null = null;

export function getCachedOrganScienceMeta(organ: OrganId): OrganScienceMeta | null {
  return cachedMap ? cachedMap[organ] ?? null : null;
}

export function loadOrganScienceMetaMap(): Promise<Record<OrganId, OrganScienceMeta>> {
  if (cachedMap) {
    return Promise.resolve(cachedMap);
  }
  if (!inflightPromise) {
    inflightPromise = import('./organScienceMeta').then((mod) => {
      cachedMap = mod.ORGAN_SCIENCE_META;
      return cachedMap;
    });
  }
  return inflightPromise;
}
