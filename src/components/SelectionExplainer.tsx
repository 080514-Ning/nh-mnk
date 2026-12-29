import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Send, Settings, Sparkles, X } from 'lucide-react';
import type { OfflineGlossaryResult } from '../data/medicalGlossary';
import type { Lang, OrganId, TranslationBundle } from '../i18n/translations';
import { requestAiExplanation } from '../services/localAssistant';

let glossaryModulePromise: Promise<typeof import('../data/medicalGlossary')> | null = null;
function loadGlossaryModule() {
  if (!glossaryModulePromise) {
    glossaryModulePromise = import('../data/medicalGlossary');
  }
  return glossaryModulePromise;
}

interface SelectionExplainerProps {
  t: TranslationBundle;
  lang: Lang;
  organ: OrganId;
  stepTitle: string;
  online: boolean;
  externalOpenNonce: number;
  onOpenSettings: () => void;
}

interface FloatingPillPos {
  x: number;
  y: number;
  text: string;
}

interface ExplainerResult {
  query: string;
  source: 'live_ai' | 'offline';
  providerLabel?: string;
  liveAnswer?: string;
  offline?: OfflineGlossaryResult;
}

export const SelectionExplainer: React.FC<SelectionExplainerProps> = ({
  t,
  lang,
  organ,
  stepTitle,
  online,
  externalOpenNonce,
  onOpenSettings,
}) => {
  const [pill, setPill] = useState<FloatingPillPos | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExplainerResult | null>(null);
  const [followUp, setFollowUp] = useState('');
  const lastOpenNonceRef = useRef(externalOpenNonce);

  const isZh = lang === 'zh';

  const runExplain = useCallback(
    async (queryText: string, extraFollowUp?: string) => {
      const cleaned = queryText.trim().slice(0, 160);
      if (!cleaned) return;
      setPill(null);
      setPanelOpen(true);

      // Dynamically load offline glossary on demand (zero initial bundle cost)
      const { lookupOfflineExplanation } = await loadGlossaryModule();
      const offlineHit = lookupOfflineExplanation(
        extraFollowUp ? `${cleaned} ${extraFollowUp}` : cleaned,
        organ,
        lang
      );
      setResult({
        query: extraFollowUp ? `${cleaned} — ${extraFollowUp}` : cleaned,
        source: 'offline',
        offline: offlineHit,
      });

      if (!online) return;
      setLoading(true);
      try {
        const res = await requestAiExplanation({
          text: cleaned,
          organ,
          stepTitle,
          lang,
          followUp: extraFollowUp,
        });
        if (res.source === 'live_ai' && res.answer) {
          setResult({
            query: extraFollowUp ? `${cleaned} — ${extraFollowUp}` : cleaned,
            source: 'live_ai',
            providerLabel: res.model ? `${res.provider || 'AI'} · ${res.model}` : 'Live AI',
            liveAnswer: res.answer,
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [organ, stepTitle, lang, online]
  );

  // Open explainer card when user clicks the AI assistant icon in the Header
  useEffect(() => {
    if (externalOpenNonce !== lastOpenNonceRef.current) {
      lastOpenNonceRef.current = externalOpenNonce;
      setPanelOpen(true);
      if (!result) {
        const defaultTopic = stepTitle || t.organs[organ].shortName;
        loadGlossaryModule().then(({ lookupOfflineExplanation }) => {
          const offlineHit = lookupOfflineExplanation(defaultTopic, organ, lang);
          setResult({
            query: defaultTopic,
            source: 'offline',
            offline: offlineHit,
          });
        });
      }
    }
  }, [externalOpenNonce, result, stepTitle, t.organs, organ, lang]);

  // Listen for text selection inside the page (ignoring inputs/textareas)
  useEffect(() => {
    const onMouseUp = (e: MouseEvent) => {
      const target =
        e.target instanceof Element
          ? e.target
          : e.target instanceof Node
            ? e.target.parentElement
            : null;
      if (
        target &&
        (target.closest('.selection-ask-pill') ||
          target.closest('.ai-explainer-card') ||
          target.closest('.modal-sheet') ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      window.setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          setPill(null);
          return;
        }
        const text = sel.toString().trim();
        if (text.length < 2 || text.length > 160) {
          setPill(null);
          return;
        }
        const range = sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
        if (!range) {
          setPill(null);
          return;
        }
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          setPill(null);
          return;
        }
        const x = Math.max(96, Math.min(window.innerWidth - 96, rect.left + rect.width / 2));
        const y = Math.max(46, rect.top - 8);
        setPill({ x, y, text });
      }, 10);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPill(null);
      }
    };

    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = followUp.trim();
    if (!q) return;
    setFollowUp('');
    const baseText = result?.query ? result.query.split(' — ')[0] : stepTitle || t.organs[organ].shortName;
    runExplain(baseText, q);
  };

  return (
    <>
      {pill && (
        <button
          type="button"
          className="selection-ask-pill"
          style={{ left: `${pill.x}px`, top: `${pill.y}px` }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runExplain(pill.text)}
        >
          <Sparkles size={12} />
          <span>{isZh ? '✦ 解释术语/公式' : '✦ Explain Term'}</span>
        </button>
      )}

      {panelOpen && (
        <aside className="ai-explainer-card" aria-label={isZh ? '医学术语与公式速解' : 'Medical Term Explainer'}>
          <div className="ai-explainer-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
              <Sparkles size={14} style={{ color: 'var(--accent-pine)', flexShrink: 0 }} />
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                {isZh ? '划词术语速解' : 'Term & Formula Explainer'}
              </span>
              <span className="ai-source-badge">
                {loading
                  ? isZh
                    ? 'AI 生成中...'
                    : 'Thinking...'
                  : result?.source === 'live_ai'
                    ? result.providerLabel || (isZh ? 'Live AI' : 'Live AI')
                    : isZh
                      ? '离线词库'
                      : 'Offline Glossary'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                className="icon-btn"
                style={{ height: 26, padding: '0 7px' }}
                onClick={onOpenSettings}
                title={isZh ? '配置 Gemini / OpenAI API' : 'Configure AI Provider'}
              >
                <Settings size={12} />
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{ height: 26, padding: '0 7px' }}
                onClick={() => setPanelOpen(false)}
                aria-label="Close explainer"
              >
                <X size={12} />
              </button>
            </div>
          </div>

          <div className="ai-explainer-body">
            {result ? (
              <>
                <div className="ai-quote-chip">“{result.query}”</div>

                {result.source === 'live_ai' && result.liveAnswer ? (
                  <div style={{ whiteSpace: 'pre-wrap' }}>{result.liveAnswer}</div>
                ) : result.offline ? (
                  <>
                    <div style={{ fontWeight: 700, color: 'var(--accent-pine)' }}>
                      {result.offline.term}
                    </div>
                    <div>{result.offline.shortAnswer}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 12.2 }}>
                      {result.offline.mechanism}
                    </div>
                    <div className="guided-takeaway" style={{ padding: '8px 10px' }}>
                      <span className="guided-takeaway-label">
                        {isZh ? '日常关联提示' : 'Everyday Relevance'}
                      </span>
                      <span className="guided-takeaway-text" style={{ fontSize: 12.2 }}>
                        {result.offline.dailyTip}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {isZh
                        ? '提示：当前使用内置离线医学词库，点右上角⚙可接入免费 Gemini API 或本地 Ollama 深度追问。'
                        : 'Using built-in offline glossary. Click ⚙ above to connect Gemini API or local Ollama for live Q&A.'}
                    </div>
                  </>
                ) : null}
              </>
            ) : (
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {isZh
                  ? '在界面中划选任意医学术语或公式（如 Fick 定律、肾糖阈、NAPQI、Monro-Kellie），即可弹出直白原理解释。'
                  : 'Highlight any medical term or formula anywhere in the app to get an instant plain-language explanation.'}
              </p>
            )}
          </div>

          <form className="ai-followup-form" onSubmit={handleFollowUpSubmit}>
            <input
              type="text"
              className="ai-followup-input"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              placeholder={
                isZh ? '输入术语或追问（如：什么是肾糖阈？）' : 'Type a term or follow-up question...'
              }
            />
            <button
              type="submit"
              className="primary-btn"
              style={{ padding: '0 10px', height: 31, display: 'inline-flex', alignItems: 'center', gap: 4 }}
              disabled={!followUp.trim()}
            >
              <Send size={12} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
};
