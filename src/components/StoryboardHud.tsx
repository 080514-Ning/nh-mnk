import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  FlaskConical,
  Lightbulb,
  Link2,
  List,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type { LifeChain, MythLab, MythStance } from '../data/storyboards';
import type { Lang } from '../i18n/translations';
import type { StoryboardDrawerTab } from './StoryboardDrawer';

export type StoryboardSession =
  | {
      mode: 'story';
      chain: LifeChain;
      sceneIndex: number;
    }
  | {
      mode: 'myth';
      myth: MythLab;
      stance: MythStance;
    };

interface StoryboardHudProps {
  session: StoryboardSession;
  lang: Lang;
  progress: number;
  isTweening: boolean;
  userTookControl: boolean;
  onReplay: () => void;
  onJumpScene: (sceneIndex: number) => void;
  onChangeMythStance: (stance: MythStance) => void;
  onEnterFreeSandbox: () => void;
  onOpenDrawer: (tab: StoryboardDrawerTab) => void;
  onClose: () => void;
}

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤', '⑥'];

export const StoryboardHud: React.FC<StoryboardHudProps> = ({
  session,
  lang,
  progress,
  isTweening,
  userTookControl,
  onReplay,
  onJumpScene,
  onChangeMythStance,
  onEnterFreeSandbox,
  onOpenDrawer,
  onClose,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [showInsight, setShowInsight] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setShowInsight(false);
  }, [
    session.mode,
    session.mode === 'story' ? session.chain.id : session.myth.id,
    session.mode === 'story' ? session.sceneIndex : session.stance,
  ]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyShareLink = async () => {
    const shareUrl = window.location.href;
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setLinkCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  const isZh = lang === 'zh';
  const clampedPct = Math.round(Math.max(0, Math.min(1, progress)) * 100);

  const statusLabel = userTookControl
    ? isZh
      ? '已手动接管'
      : 'Manual Control'
    : isTweening
      ? isZh
        ? '机制推演中'
        : 'Simulating'
      : isZh
        ? '推演完成'
        : 'Completed';

  if (session.mode === 'story') {
    const { chain, sceneIndex } = session;
    const safeIdx = Math.max(0, Math.min(chain.scenes.length - 1, sceneIndex));
    const scene = chain.scenes[safeIdx];
    const isFirst = safeIdx === 0;
    const isLast = safeIdx >= chain.scenes.length - 1;
    const metricArrow = scene.expectedMetric.direction === 'up' ? '↑' : '↓';

    return (
      <section
        className={`sb-hud-dock mode-story ${collapsed ? 'collapsed' : ''}`}
        aria-label={isZh ? '生活剧场导览条' : 'Life Chain Storyboard HUD'}
      >
        <div className="sb-hud-progress-track" aria-hidden="true">
          <div
            className={`sb-hud-progress-fill ${userTookControl ? 'manual' : ''}`}
            style={{ width: `${clampedPct}%` }}
          />
        </div>

        <div className="sb-hud-header-row">
          <div className="sb-hud-title-cluster">
            <span className="sb-hud-mode-badge story">
              <Clapperboard size={11} />
              <span>{chain.tag[lang]}</span>
            </span>
            <strong className="sb-hud-main-title">{chain.title[lang]}</strong>
            <span
              className={`sb-hud-state-chip ${
                userTookControl ? 'manual' : isTweening ? 'running' : 'done'
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div className="sb-hud-head-tools">
            <button
              type="button"
              className="sb-hud-mini-btn"
              onClick={() => onOpenDrawer('chains')}
              title={isZh ? '切换其他生活剧场' : 'Switch Life Chain'}
            >
              <List size={12} />
              <span className="sb-hide-sm">{isZh ? '剧目' : 'List'}</span>
            </button>

            <button
              type="button"
              className={`sb-hud-mini-btn ${linkCopied ? 'copied' : ''}`}
              onClick={handleCopyShareLink}
              title={isZh ? '复制直达链接' : 'Copy deep link'}
            >
              {linkCopied ? <Check size={12} /> : <Link2 size={12} />}
              <span className="sb-hide-sm">
                {linkCopied ? (isZh ? '已复制' : 'Copied') : isZh ? '分享' : 'Share'}
              </span>
            </button>

            <button
              type="button"
              className="sb-hud-mini-btn"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Expand HUD' : 'Collapse HUD'}
              title={collapsed ? (isZh ? '展开说明' : 'Expand') : isZh ? '收起说明' : 'Collapse'}
            >
              {collapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>

            <button
              type="button"
              className="sb-hud-mini-btn close"
              onClick={onClose}
              aria-label={isZh ? '退出生活剧场' : 'Exit Life Chain'}
              title={isZh ? '退出生活剧场' : 'Exit Life Chain'}
            >
              <X size={13} />
            </button>
          </div>
        </div>

        {/* Domino Step Strip */}
        <div className="sb-domino-strip" role="tablist" aria-label={isZh ? '连锁步骤' : 'Chain scenes'}>
          {chain.scenes.map((sc, idx) => {
            const active = idx === safeIdx;
            const completed = idx < safeIdx;
            return (
              <React.Fragment key={`${chain.id}-step-${idx}`}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`sb-domino-pill ${active ? 'active' : ''} ${
                    completed ? 'completed' : ''
                  }`}
                  onClick={() => onJumpScene(idx)}
                >
                  <span className="sb-domino-pill-num">
                    {completed ? '✓' : CIRCLED_NUMS[idx] ?? `${idx + 1}`}
                  </span>
                  <span>{sc.organLabel[lang]}</span>
                </button>
                {idx < chain.scenes.length - 1 && (
                  <ArrowRight size={11} className="sb-domino-arrow" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {!collapsed && (
          <div className="sb-hud-body">
            <div className="sb-hud-caption-row">
              <div className="sb-hud-caption-main">
                <div className="sb-hud-scene-headline">
                  <span className="sb-scene-title">{scene.sceneTitle[lang]}</span>
                  <span className={`sb-metric-chip dir-${scene.expectedMetric.direction}`}>
                    {metricArrow} {scene.expectedMetric.label[lang]}
                  </span>
                </div>
                <p className="sb-hud-caption-text">{scene.caption[lang]}</p>
              </div>
            </div>

            {scene.transitionToNext ? (
              <div className="sb-hud-next-callout">
                <span className="sb-next-kicker">
                  {isZh ? '下一环因果 →' : 'Next domino →'}
                </span>
                <span className="sb-next-text">{scene.transitionToNext[lang]}</span>
              </div>
            ) : (
              <div className="sb-hud-redflag-inline">
                <ShieldAlert size={13} style={{ color: 'var(--arterial)', flexShrink: 0 }} />
                <span>
                  <strong>{isZh ? '就医红旗：' : 'Red Flag: '}</strong>
                  {chain.redFlag[lang]}
                </span>
              </div>
            )}

            {showInsight && scene.transitionToNext && (
              <div className="sb-hud-redflag-inline">
                <ShieldAlert size={13} style={{ color: 'var(--arterial)', flexShrink: 0 }} />
                <span>
                  <strong>{isZh ? '本链急诊红旗：' : 'Chain Red Flag: '}</strong>
                  {chain.redFlag[lang]}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="sb-hud-controls-row">
          <div className="sb-hud-controls-left">
            <button type="button" className="sb-ctrl-btn" onClick={onReplay}>
              <RotateCcw size={12} />
              <span>{isZh ? '重演本幕' : 'Replay'}</span>
            </button>

            <button
              type="button"
              className="sb-ctrl-btn"
              onClick={() => onJumpScene(Math.max(0, safeIdx - 1))}
              disabled={isFirst}
            >
              <ChevronLeft size={13} />
              <span>{isZh ? '上一幕' : 'Prev'}</span>
            </button>

            {isLast ? (
              <button
                type="button"
                className="sb-ctrl-btn primary"
                onClick={() => onJumpScene(0)}
              >
                <RotateCcw size={12} />
                <span>{isZh ? '从头重看' : 'Restart Chain'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="sb-ctrl-btn primary"
                onClick={() => onJumpScene(safeIdx + 1)}
              >
                <span>
                  {isZh
                    ? `下一幕 · ${chain.scenes[safeIdx + 1].organLabel.zh}`
                    : `Next · ${chain.scenes[safeIdx + 1].organLabel.en}`}
                </span>
                <ChevronRight size={13} />
              </button>
            )}
          </div>

          <div className="sb-hud-controls-right">
            {scene.transitionToNext && !collapsed && (
              <button
                type="button"
                className={`sb-ctrl-btn subtle-danger ${showInsight ? 'active' : ''}`}
                onClick={() => setShowInsight((v) => !v)}
              >
                <ShieldAlert size={12} />
                <span className="sb-hide-sm">{isZh ? '就医红旗' : 'Red Flag'}</span>
              </button>
            )}
            <button
              type="button"
              className="sb-ctrl-btn sandbox"
              onClick={onEnterFreeSandbox}
              title={isZh ? '保留当前参数并退出导览，自由调节右侧滑块' : 'Keep current params and enter Free Sandbox'}
            >
              <SlidersHorizontal size={12} />
              <span>{isZh ? '切入自由沙盒' : 'Free Sandbox'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // MYTH LAB MODE
  // =========================================================================
  const { myth, stance } = session;
  const activeScene = stance === 'wrong' ? myth.wrong : myth.right;
  const metricArrow = activeScene.expectedMetric.direction === 'up' ? '↑' : '↓';

  return (
    <section
      className={`sb-hud-dock mode-myth stance-${stance} ${collapsed ? 'collapsed' : ''}`}
      aria-label={isZh ? '误区实验室对照栏' : 'Myth Lab Comparison HUD'}
    >
      <div className="sb-hud-progress-track" aria-hidden="true">
        <div
          className={`sb-hud-progress-fill ${
            userTookControl ? 'manual' : stance === 'wrong' ? 'wrong' : 'right'
          }`}
          style={{ width: `${clampedPct}%` }}
        />
      </div>

      <div className="sb-hud-header-row">
        <div className="sb-hud-title-cluster">
          <span className="sb-hud-mode-badge myth">
            <FlaskConical size={11} />
            <span>{myth.category[lang]}</span>
          </span>
          <strong className="sb-hud-main-title">“{myth.mythClaim[lang]}”</strong>
          {myth.propId === 'fishbone_bolus' && (
            <span className="sb-prop-badge">
              <Sparkles size={10} />
              <span>{isZh ? '3D 鱼刺道具' : '3D Prop'}</span>
            </span>
          )}
          <span
            className={`sb-hud-state-chip ${
              userTookControl ? 'manual' : isTweening ? 'running' : 'done'
            }`}
          >
            {statusLabel}
          </span>
        </div>

        <div className="sb-hud-head-tools">
          <button
            type="button"
            className="sb-hud-mini-btn"
            onClick={() => onOpenDrawer('myths')}
            title={isZh ? '切换其他医学误区' : 'Switch Myth'}
          >
            <List size={12} />
            <span className="sb-hide-sm">{isZh ? '误区表' : 'Myths'}</span>
          </button>

          <button
            type="button"
            className={`sb-hud-mini-btn ${linkCopied ? 'copied' : ''}`}
            onClick={handleCopyShareLink}
            title={isZh ? '复制直达链接' : 'Copy deep link'}
          >
            {linkCopied ? <Check size={12} /> : <Link2 size={12} />}
            <span className="sb-hide-sm">
              {linkCopied ? (isZh ? '已复制' : 'Copied') : isZh ? '分享' : 'Share'}
            </span>
          </button>

          <button
            type="button"
            className="sb-hud-mini-btn"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand HUD' : 'Collapse HUD'}
          >
            {collapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          <button
            type="button"
            className="sb-hud-mini-btn close"
            onClick={onClose}
            aria-label={isZh ? '退出误区实验室' : 'Exit Myth Lab'}
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Prominent Dual-State Capsule Toggle */}
      <div className="sb-myth-toggle-row">
        <div
          className="sb-myth-capsule"
          role="tablist"
          aria-label={isZh ? '误区与科学对照切换' : 'Myth vs Science toggle'}
        >
          <button
            type="button"
            role="tab"
            aria-selected={stance === 'wrong'}
            className={`sb-myth-capsule-btn wrong ${stance === 'wrong' ? 'active' : ''}`}
            onClick={() => onChangeMythStance('wrong')}
          >
            <span className="sb-capsule-mark">✕</span>
            <span>{isZh ? '常见误区推演' : 'Common Myth'}</span>
            <span className="sb-capsule-sub">· {myth.wrong.label[lang]}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={stance === 'right'}
            className={`sb-myth-capsule-btn right ${stance === 'right' ? 'active' : ''}`}
            onClick={() => onChangeMythStance('right')}
          >
            <span className="sb-capsule-mark">✓</span>
            <span>{isZh ? '科学机制应对' : 'Evidence-Based'}</span>
            <span className="sb-capsule-sub">· {myth.right.label[lang]}</span>
          </button>
        </div>

        <span
          className={`sb-metric-chip ${
            stance === 'wrong' ? 'myth-wrong' : 'myth-right'
          }`}
        >
          {metricArrow} {activeScene.expectedMetric.label[lang]}
        </span>
      </div>

      {!collapsed && (
        <div className="sb-hud-body">
          <p className="sb-hud-caption-text">{activeScene.caption[lang]}</p>

          {showInsight && (
            <div className="sb-myth-insight-grid">
              <div className="sb-myth-insight-item">
                <div className="sb-insight-head">
                  <Lightbulb size={12} style={{ color: 'var(--gold)' }} />
                  <span>{isZh ? '直觉为何骗了你' : 'Why Intuition Tricks Us'}</span>
                </div>
                <p>{myth.whyIntuitionTricks[lang]}</p>
              </div>
              <div className="sb-myth-insight-item">
                <div className="sb-insight-head">
                  <Check size={12} style={{ color: 'var(--accent-pine)' }} />
                  <span>{isZh ? '对照结论' : 'Mechanism Verdict'}</span>
                </div>
                <p>{myth.verdict[lang]}</p>
              </div>
              <div className="sb-hud-redflag-inline">
                <ShieldAlert size={13} style={{ color: 'var(--arterial)', flexShrink: 0 }} />
                <span>
                  <strong>{isZh ? '就医红旗：' : 'Red Flag: '}</strong>
                  {myth.redFlag[lang]}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="sb-hud-controls-row">
        <div className="sb-hud-controls-left">
          <button type="button" className="sb-ctrl-btn" onClick={onReplay}>
            <RotateCcw size={12} />
            <span>{isZh ? '重演对比' : 'Replay'}</span>
          </button>

          <button
            type="button"
            className={`sb-ctrl-btn ${showInsight ? 'primary' : ''}`}
            onClick={() => {
              if (collapsed) setCollapsed(false);
              setShowInsight((v) => !v);
            }}
          >
            <Lightbulb size={12} />
            <span>
              {showInsight
                ? isZh
                  ? '收起原理解析与红旗'
                  : 'Hide Verdict & Red Flag'
                : isZh
                  ? '直觉为何骗了你 · 红旗'
                  : 'Why Intuition Tricks · Red Flag'}
            </span>
          </button>
        </div>

        <div className="sb-hud-controls-right">
          <button
            type="button"
            className="sb-ctrl-btn sandbox"
            onClick={onEnterFreeSandbox}
            title={isZh ? '保留当前参数切入自由沙盒' : 'Keep current params and enter Free Sandbox'}
          >
            <SlidersHorizontal size={12} />
            <span>{isZh ? '自由沙盒' : 'Sandbox'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
