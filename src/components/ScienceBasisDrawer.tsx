import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FlaskConical, Info, Scale } from 'lucide-react';
import {
  getCachedOrganScienceMeta,
  loadOrganScienceMetaMap,
} from '../data/loadOrganScienceMeta';
import type { OrganScienceMeta } from '../data/organScienceMeta';
import type { Lang, OrganId } from '../i18n/types';

interface ScienceBasisDrawerProps {
  organ: OrganId;
  lang: Lang;
}

export const ScienceBasisDrawer: React.FC<ScienceBasisDrawerProps> = ({ organ, lang }) => {
  const [open, setOpen] = useState(false);
  const [meta, setMeta] = useState<OrganScienceMeta | null>(() =>
    getCachedOrganScienceMeta(organ)
  );
  const [loading, setLoading] = useState(false);

  // Reset to collapsed when switching organs so the control panel never feels overloaded
  useEffect(() => {
    setOpen(false);
    setMeta(getCachedOrganScienceMeta(organ));
  }, [organ]);

  // Lazy-load metadata chunk on first expand (or reuse cache already warmed by ScaleBarBadge)
  useEffect(() => {
    if (!open) return;
    const cached = getCachedOrganScienceMeta(organ);
    if (cached) {
      setMeta(cached);
      return;
    }
    let cancelled = false;
    setLoading(true);
    loadOrganScienceMetaMap()
      .then((map) => {
        if (!cancelled) {
          setMeta(map[organ] ?? null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, organ]);

  const isZh = lang === 'zh';
  const bodyId = `science-basis-body-${organ}`;

  return (
    <div className={`science-drawer ${open ? 'open' : ''}`}>
      <button
        type="button"
        className="science-drawer-trigger"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="science-drawer-trigger-left">
          <BookOpen size={13} className="science-drawer-icon" />
          <span>
            {isZh
              ? '科学依据与模型假设 · Guyton & Hall'
              : 'Scientific Basis & Assumptions · Guyton & Hall'}
          </span>
        </span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div id={bodyId} className="science-drawer-body">
          {loading || !meta ? (
            <p className="science-loading-text">
              {isZh ? '正在载入科学元数据…' : 'Loading scientific metadata…'}
            </p>
          ) : (
            <>
              {/* 0. Compact Scale Snapshot */}
              <div className="science-scale-strip">
                <Scale size={12} className="science-sub-icon" />
                <span>
                  <strong>{isZh ? '解剖真实尺度：' : 'True Scale: '}</strong>
                  {isZh ? meta.scale.dimensionLabelZh : meta.scale.dimensionLabelEn}
                  {' · '}
                  <span className="science-scale-analogy">
                    {isZh ? meta.scale.analogyZh : meta.scale.analogyEn}
                  </span>
                </span>
              </div>

              {/* 1. Core Governing Physiological Laws */}
              <div className="science-section">
                <div className="science-section-head">
                  <FlaskConical size={12} className="science-sub-icon" />
                  <span>
                    {isZh ? '核心生理定律与仿真方程' : 'Governing Laws & Simulation Equations'}
                  </span>
                </div>
                <div className="science-law-list">
                  {meta.science.governingLaws.map((law, idx) => (
                    <div key={idx} className="science-law-card">
                      <div className="science-law-name">
                        {isZh ? law.nameZh : law.nameEn}
                      </div>
                      <div className="science-law-formula">{law.formula}</div>
                      <p className="science-law-meaning">
                        {isZh ? law.meaningZh : law.meaningEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Authoritative Textbook References */}
              <div className="science-section">
                <div className="science-section-head">
                  <BookOpen size={12} className="science-sub-icon" />
                  <span>{isZh ? '权威教材出处主题' : 'Authoritative Textbook Topics'}</span>
                </div>
                <ul className="science-bullet-list">
                  {(isZh ? meta.science.textbookRefsZh : meta.science.textbookRefsEn).map(
                    (ref, idx) => (
                      <li key={idx}>{ref}</li>
                    )
                  )}
                </ul>
              </div>

              {/* 3. Model Simplifications & Non-Diagnostic Boundary */}
              <div className="science-section science-simplifications">
                <div className="science-section-head">
                  <Info size={12} className="science-sub-icon" />
                  <span>
                    {isZh
                      ? '教学模型简化前提与非诊断声明'
                      : 'Model Simplifications & Non-Diagnostic Scope'}
                  </span>
                </div>
                <ul className="science-bullet-list">
                  {(isZh ? meta.science.simplificationsZh : meta.science.simplificationsEn).map(
                    (item, idx) => (
                      <li key={idx}>{item}</li>
                    )
                  )}
                </ul>
                <div className="science-nondiag-note">
                  {isZh
                    ? '本平台全部仿真均为教学级集总参数模型，旨在建立生理因果直觉，不构成任何临床诊断、个体化风险预测或用药指导。'
                    : 'All simulations are educational lumped-parameter models designed for mechanistic intuition only, not clinical diagnosis or treatment advice.'}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
