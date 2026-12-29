export * from './types';
export { ZH_TRANSLATION } from './zh';

import type { Lang, TranslationBundle } from './types';
import { ZH_TRANSLATION } from './zh';

const cache: Partial<Record<Lang, TranslationBundle>> = {
  zh: ZH_TRANSLATION,
};

export async function loadTranslationBundle(lang: Lang): Promise<TranslationBundle> {
  const existing = cache[lang];
  if (existing) return existing;
  if (lang === 'en') {
    const mod = await import('./en');
    cache.en = mod.EN_TRANSLATION;
    return mod.EN_TRANSLATION;
  }
  return ZH_TRANSLATION;
}
