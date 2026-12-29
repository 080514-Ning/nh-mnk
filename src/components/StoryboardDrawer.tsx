import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clapperboard,
  FlaskConical,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import {
  LIFE_CHAINS,
  MYTH_LABS,
  type LifeChain,
  type MythLab,
  type MythStance,
} from '../data/storyboards';
import type { Lang } from '../i18n/translations';

export type StoryboardDrawerTab = 'chains' | 'myths';

interface StoryboardDrawerProps {
  open: boolean;
  initialTab: StoryboardDrawerTab;
  lang: Lang;
  activeChainId?: string | null;
  activeMythId?: string | null;
  onClose: () => void;
  onSelectLifeChain: (chain: LifeChain, sceneIndex?: number) => void;
  onSelectMythLab: (myth: MythLab, stance?: MythStance) => void;
}

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤', '⑥'];

export const StoryboardDrawer: React.FC<StoryboardDrawerProps> = ({
  open,
  initialTab,
  lang,
  activeChainId,
  activeMythId,
  onClose,
  onSelectLifeChain,
  onSelectMythLab,
}) => {
  const [activeTab, setActiveTab] = useState<StoryboardDrawerTab>(initialTab);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isZh = lang === 'zh';

  return (
    <div
      className="finder-backdrop sb-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isZh ? '生活剧场与误区实验室' : 'Life Chains & Myth Lab'}
      onClick={onClose}
    >
      <div className="sb-drawer-shell" onClick={(e) => e.stopPropagation()}>
        <div className="finder-header">
          <div className="finder-title-group">
            {activeTab === 'chains' ? (
              <Clapperboard size={16} style={{ color: 'var(--accent-pine)', flexShrink: 0 }} />
            ) : (
              <FlaskConical size={16} style={{ color: 'var(--arterial)', flexShrink: 0 }} />
            )}
            <div>
              <h2 className="finder-title">
                {activeTab === 'chains'
                  ? isZh
                    ? '生活剧场 · 跨器官因果连锁'
                    : 'Life Chains · Cross-Organ Dominoes'
                  : isZh
                    ? '误区实验室 · 直觉 vs 物理机制'
                    : 'Myth Lab · Intuition vs. Mechanism'}
              </h2>
              <p className="finder-subtitle">
                {activeTab === 'chains'
                  ? isZh
                    ? '真实生活情境如何沿解剖与血流路径推倒多座器官多米诺 · 随时可拖视角或滑块接管'
                    : 'Watch everyday habits topple linked organs in real time — drag camera or sliders anytime to take over'
                  : isZh
                    ? '同屏一键对照「常见错误做法」与「科学应对机制」，用真实数值曲线检验常识直觉'
                    : 'Compare common myths against evidence-based actions directly on the live 3D physiology engines'}
              </p>
            </div>
          </div>

          <div className="finder-tabs two-tabs" role="tablist" aria-label="Storyboard modes">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'chains'}
              className={`finder-tab-btn ${activeTab === 'chains' ? 'active' : ''}`}
              onClick={() => setActiveTab('chains')}
            >
              <Clapperboard size={13} />
              <span>{isZh ? '生活剧场' : 'Life Chains'}</span>
              <span className="finder-tab-count">{LIFE_CHAINS.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'myths'}
              className={`finder-tab-btn ${activeTab === 'myths' ? 'active' : ''}`}
              onClick={() => setActiveTab('myths')}
            >
              <FlaskConical size={13} />
              <span>{isZh ? '误区实验室' : 'Myth Lab'}</span>
              <span className="finder-tab-count">{MYTH_LABS.length}</span>
            </button>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={isZh ? '关闭窗口' : 'Close drawer'}
            style={{ width: 32, padding: 0 }}
          >
            <X size={15} />
          </button>
        </div>

        <div className="finder-disclaimer-bar">
          <AlertTriangle size={13} style={{ flexShrink: 0, color: 'var(--gold)' }} />
          <span>
            {isZh
              ? '受控单次推演：每幕按真实生理引擎平滑过渡 1.8 秒后自动静停，不循环播放；触碰 3D 视角或拖动任意参数滑块即刻切入自由探索。仅作机制科普，不替代临床诊疗。'
              : 'Controlled single-run tween: each scene eases smoothly over 1.8s and stops cleanly without looping. Touching the 3D view or any slider yields control immediately. Educational physiology only.'}
          </span>
        </div>

        <div className="sb-drawer-body">
          {activeTab === 'chains' ? (
            <div className="sb-card-grid">
              {LIFE_CHAINS.map((chain, idx) => {
                const isCurrent = activeChainId === chain.id;
                return (
                  <article
                    key={chain.id}
                    className={`sb-chain-card ${isCurrent ? 'active' : ''}`}
                    onClick={() => onSelectLifeChain(chain, 0)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLifeChain(chain, 0);
                      }
                    }}
                  >
                    <div className="sb-card-meta-row">
                      <span className="sb-index-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="sb-tag-pill">{chain.tag[lang]}</span>
                      <span className="sb-duration-pill">{chain.durationLabel[lang]}</span>
                      {isCurrent && (
                        <span className="sb-active-pill">
                          {isZh ? '当前推演' : 'Active'}
                        </span>
                      )}
                    </div>

                    <h3 className="sb-card-title">{chain.title[lang]}</h3>
                    <p className="sb-card-sub">{chain.subtitle[lang]}</p>

                    <div className="sb-domino-preview" aria-label={isZh ? '连锁器官序列' : 'Organ chain'}>
                      {chain.scenes.map((scene, sIdx) => (
                        <React.Fragment key={`${chain.id}-${sIdx}`}>
                          <button
                            type="button"
                            className="sb-domino-chip"
                            title={scene.sceneTitle[lang]}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectLifeChain(chain, sIdx);
                            }}
                          >
                            <span className="sb-domino-num">
                              {CIRCLED_NUMS[sIdx] ?? `${sIdx + 1}.`}
                            </span>
                            <span>{scene.organLabel[lang]}</span>
                          </button>
                          {sIdx < chain.scenes.length - 1 && (
                            <ArrowRight size={11} className="sb-domino-arrow" aria-hidden="true" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="sb-card-footer">
                      <span className="sb-card-cta">
                        <Play size={11} />
                        <span>{isZh ? '从第 1 幕开始推演' : 'Start from Scene 1'}</span>
                      </span>
                      <ArrowRight size={14} className="sb-card-arrow" />
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="sb-card-grid">
              {MYTH_LABS.map((myth, idx) => {
                const isCurrent = activeMythId === myth.id;
                return (
                  <article
                    key={myth.id}
                    className={`sb-myth-card ${isCurrent ? 'active' : ''}`}
                    onClick={() => onSelectMythLab(myth, 'wrong')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectMythLab(myth, 'wrong');
                      }
                    }}
                  >
                    <div className="sb-card-meta-row">
                      <span className="sb-index-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="sb-tag-pill myth">{myth.category[lang]}</span>
                      <span className="finder-organ-tag subtle">{myth.organLabel[lang]}</span>
                      {myth.propId === 'fishbone_bolus' && (
                        <span className="sb-prop-badge">
                          <Sparkles size={10} />
                          <span>{isZh ? '3D 专属道具' : '3D Prop'}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="sb-card-title sb-myth-claim">“{myth.mythClaim[lang]}”</h3>
                    <p className="sb-card-sub">{myth.whyIntuitionTricks[lang]}</p>

                    <div className="sb-myth-actions-row">
                      <button
                        type="button"
                        className="sb-stance-quick-btn wrong"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectMythLab(myth, 'wrong');
                        }}
                      >
                        <span>✕ {myth.wrong.label[lang]}</span>
                      </button>
                      <button
                        type="button"
                        className="sb-stance-quick-btn right"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectMythLab(myth, 'right');
                        }}
                      >
                        <span>✓ {myth.right.label[lang]}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
