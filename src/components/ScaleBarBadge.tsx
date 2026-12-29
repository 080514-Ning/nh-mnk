import React, { useEffect, useState } from 'react';
import {
  getCachedOrganScienceMeta,
  loadOrganScienceMetaMap,
} from '../data/loadOrganScienceMeta';
import type { OrganScaleMeta, ScaleTier } from '../data/organScienceMeta';
import type { Lang, OrganId } from '../i18n/types';

interface ScaleBarBadgeProps {
  organ: OrganId;
  lang: Lang;
}

const TIER_LABELS: Record<ScaleTier, { zh: string; en: string }> = {
  micro: { zh: '微观 μm', en: 'Micro' },
  meso: { zh: '中观 mm', en: 'Meso' },
  macro: { zh: '宏观 cm', en: 'Macro' },
};

export const ScaleBarBadge: React.FC<ScaleBarBadgeProps> = ({ organ, lang }) => {
  const [scale, setScale] = useState<OrganScaleMeta | null>(
    () => getCachedOrganScienceMeta(organ)?.scale ?? null
  );

  useEffect(() => {
    const cached = getCachedOrganScienceMeta(organ)?.scale ?? null;
    if (cached) {
      setScale(cached);
      return;
    }
    let cancelled = false;
    loadOrganScienceMetaMap()
      .then((map) => {
        if (!cancelled) {
          setScale(map[organ]?.scale ?? null);
        }
      })
      .catch(() => {
        // Keep silent if chunk fails in offline edge cases
      });
    return () => {
      cancelled = true;
    };
  }, [organ]);

  if (!scale) return null;

  const isZh = lang === 'zh';
  const tierText = TIER_LABELS[scale.scaleTier][lang];
  const dimensionText = isZh ? scale.dimensionLabelZh : scale.dimensionLabelEn;
  const analogyText = isZh ? scale.analogyZh : scale.analogyEn;

  return (
    <div
      className={`scale-bar-badge tier-${scale.scaleTier}`}
      role="note"
      aria-label={
        isZh
          ? `真实生物尺度：${dimensionText}，参考标尺 ${scale.barLengthLabel}，${analogyText}`
          : `True biological scale: ${dimensionText}, scale bar ${scale.barLengthLabel}, ${analogyText}`
      }
    >
      <div className="scale-bar-top">
        <span className={`scale-tier-tag tier-${scale.scaleTier}`}>{tierText}</span>
        <div className="scale-bar-ruler" aria-hidden="true">
          <span className="scale-bar-tick" />
          <span className="scale-bar-line" />
          <span className="scale-bar-tick" />
        </div>
        <span className="scale-bar-value">{scale.barLengthLabel}</span>
      </div>
      <div className="scale-bar-dim">{dimensionText}</div>
      <div className="scale-bar-analogy">{analogyText}</div>
    </div>
  );
};
