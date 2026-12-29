import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Compass,
  FlaskConical,
  Globe,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { Lang, OrganId, TranslationBundle } from '../i18n/translations';
import type { LocalAssistantStatus } from '../services/localAssistant';
import type { PracticalFinderTab } from './PracticalFinderModal';
import type { StoryboardDrawerTab } from './StoryboardDrawer';

export type AppView = 'atlas' | 'organ';

interface HeaderProps {
  t: TranslationBundle;
  lang: Lang;
  view: AppView;
  organ: OrganId;
  theme: 'light' | 'dark';
  assistant: LocalAssistantStatus;
  rebuilding: boolean;
  onBackToAtlas: () => void;
  onSelectOrgan: (organ: OrganId) => void;
  onOpenFinder: (tab?: PracticalFinderTab) => void;
  onOpenStoryboardDrawer: (tab: StoryboardDrawerTab) => void;
  activeStoryboardMode?: 'story' | 'myth' | null;
  onOpenAiExplainer: () => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onRebuildModel: () => void;
}

interface OrganGroup {
  id: string;
  labelZh: string;
  labelEn: string;
  organs: OrganId[];
}

const ORGAN_GROUPS: OrganGroup[] = [
  {
    id: 'cardiopulmonary',
    labelZh: '心肺与气道循环',
    labelEn: 'Cardiopulmonary & Vascular',
    organs: ['alveolus', 'heart', 'airway', 'sinus', 'vein', 'immune'],
  },
  {
    id: 'digestive',
    labelZh: '口腔与消化代谢',
    labelEn: 'Oral, Digestive & Hepatic',
    organs: ['tooth', 'stomach', 'liver', 'gallbladder', 'pancreas', 'colon'],
  },
  {
    id: 'renal_endocrine',
    labelZh: '泌尿与内分泌轴',
    labelEn: 'Renal & Endocrine',
    organs: ['nephron', 'bladder', 'thyroid'],
  },
  {
    id: 'neuro_sensory',
    labelZh: '神经与精密感官',
    labelEn: 'Neuro & Sensory',
    organs: ['brain', 'eye', 'ear'],
  },
  {
    id: 'musculoskeletal_surface',
    labelZh: '运动力学与体表',
    labelEn: 'Musculoskeletal & Surface',
    organs: ['spine', 'knee', 'bone', 'muscle', 'skin'],
  },
  {
    id: 'pelvic_emergency',
    labelZh: '两性盆腔急症',
    labelEn: 'Sex-Specific Pelvic',
    organs: ['pelvis_male', 'pelvis_female'],
  },
  {
    id: 'pathology_oncology',
    labelZh: '病理与防癌专题',
    labelEn: 'Oncology & Screening Special',
    organs: ['tumor'],
  },
];

const FLAT_ORGAN_ORDER: OrganId[] = [
  'alveolus',
  'nephron',
  'stomach',
  'heart',
  'skin',
  'ear',
  'eye',
  'liver',
  'brain',
  'airway',
  'vein',
  'spine',
  'thyroid',
  'tooth',
  'tumor',
  'immune',
  'pelvis_male',
  'pelvis_female',
  'gallbladder',
  'pancreas',
  'knee',
  'colon',
  'sinus',
  'bladder',
  'bone',
  'muscle',
];

export const Header: React.FC<HeaderProps> = ({
  t,
  lang,
  view,
  organ,
  theme,
  assistant,
  rebuilding,
  onBackToAtlas,
  onSelectOrgan,
  onOpenFinder,
  onOpenStoryboardDrawer,
  activeStoryboardMode = null,
  onOpenAiExplainer,
  onToggleLang,
  onToggleTheme,
  onRebuildModel,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [view, organ]);

  useEffect(() => {
    if (!menuOpen || !dropdownRef.current) return;
    const activeEl = dropdownRef.current.querySelector('.organ-menu-item.active');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [menuOpen]);

  const currentIndex = Math.max(0, FLAT_ORGAN_ORDER.indexOf(organ));
  const stepOrgan = (delta: number) => {
    const nextIdx = (currentIndex + delta + FLAT_ORGAN_ORDER.length) % FLAT_ORGAN_ORDER.length;
    onSelectOrgan(FLAT_ORGAN_ORDER[nextIdx]);
  };

  return (
    <header className="top-header">
      <div className="brand-group" style={{ alignItems: 'center' }}>
        <button
          type="button"
          className="brand-btn"
          onClick={onBackToAtlas}
          title={t.bodyAtlas.backToAtlas}
        >
          <h1 className="brand-title">{t.brandTitle}</h1>
        </button>

        <span className="brand-divider" aria-hidden="true" />

        {view === 'atlas' ? (
          <span className="atlas-header-badge">{t.bodyAtlas.headerBadge}</span>
        ) : (
          <button type="button" className="back-atlas-btn" onClick={onBackToAtlas}>
            <ArrowLeft size={13} />
            <span>{t.bodyAtlas.backToAtlas}</span>
          </button>
        )}
      </div>

      {view === 'organ' ? (
        <div className="organ-dropdown-wrap" ref={dropdownRef}>
          <button
            type="button"
            className="organ-step-btn"
            onClick={() => stepOrgan(-1)}
            aria-label={lang === 'zh' ? '上一个器官' : 'Previous organ'}
            title={lang === 'zh' ? '上一个器官' : 'Previous organ'}
          >
            <ChevronLeft size={14} />
          </button>

          <button
            type="button"
            className={`organ-dropdown-trigger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
          >
            <span className="organ-dropdown-index">
              {String(currentIndex + 1).padStart(2, '0')}/{FLAT_ORGAN_ORDER.length}
            </span>
            <span className="organ-dropdown-name">{t.organs[organ].shortName}</span>
            <ChevronDown size={14} className={`organ-dropdown-caret ${menuOpen ? 'open' : ''}`} />
          </button>

          <button
            type="button"
            className="organ-step-btn"
            onClick={() => stepOrgan(1)}
            aria-label={lang === 'zh' ? '下一个器官' : 'Next organ'}
            title={lang === 'zh' ? '下一个器官' : 'Next organ'}
          >
            <ChevronRight size={14} />
          </button>

          {menuOpen && (
            <div className="organ-dropdown-menu" role="listbox" aria-label="Organ selector">
              {ORGAN_GROUPS.map((group) => (
                <div key={group.id} className="organ-menu-group">
                  <div className="organ-menu-group-label">
                    {lang === 'zh' ? group.labelZh : group.labelEn}
                  </div>
                  <div className="organ-menu-grid">
                    {group.organs.map((id) => {
                      const idx = FLAT_ORGAN_ORDER.indexOf(id) + 1;
                      const active = organ === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`organ-menu-item ${active ? 'active' : ''}`}
                          onClick={() => {
                            onSelectOrgan(id);
                            setMenuOpen(false);
                          }}
                        >
                          <span className="organ-menu-num">{String(idx).padStart(2, '0')}</span>
                          <span>{t.organs[id].shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div aria-hidden="true" />
      )}

      <div className="header-actions">
        {view === 'atlas' && (
          <span className="status-chip" title={assistant.dbPath || ''}>
            <span className={`status-dot ${assistant.online ? 'online' : ''}`} />
            {assistant.online ? t.localOnline : t.localOffline}
          </span>
        )}

        {view === 'organ' && assistant.online && assistant.blenderAvailable && (
          <button
            type="button"
            className="icon-btn"
            onClick={onRebuildModel}
            disabled={rebuilding}
            title={t.rebuildModel}
            style={{ padding: '0 8px' }}
          >
            <RefreshCw size={13} className={rebuilding ? 'spin' : ''} />
          </button>
        )}

        <button
          type="button"
          className={`icon-btn header-sb-btn ${activeStoryboardMode === 'story' ? 'active' : ''}`}
          onClick={() => onOpenStoryboardDrawer('chains')}
          title={lang === 'zh' ? '生活剧场：6 条跨器官因果连锁' : 'Life Chains: 6 Cross-Organ Scenarios'}
        >
          <Clapperboard size={13} />
          <span className="header-sb-label">{lang === 'zh' ? '生活剧场' : 'Life Chains'}</span>
        </button>

        <button
          type="button"
          className={`icon-btn header-sb-btn myth ${activeStoryboardMode === 'myth' ? 'active' : ''}`}
          onClick={() => onOpenStoryboardDrawer('myths')}
          title={lang === 'zh' ? '误区实验室：10 项日常医学迷思对照' : 'Myth Lab: 10 Everyday Medical Myths'}
        >
          <FlaskConical size={13} />
          <span className="header-sb-label">{lang === 'zh' ? '误区实验室' : 'Myth Lab'}</span>
        </button>

        <button
          type="button"
          className="icon-btn header-finder-btn"
          onClick={() => onOpenFinder('lab')}
          title={lang === 'zh' ? '生活实用速查（体检指标速查 · 急诊红旗口袋卡）' : 'Practical Reference Workbench'}
        >
          <Compass size={13} style={{ color: 'var(--accent-pine)' }} />
          <span className="header-finder-label">{lang === 'zh' ? '生活速查' : 'Quick Finder'}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenAiExplainer}
          title={t.aiUi.panelTitle}
          aria-label={t.aiUi.panelTitle}
          style={{ padding: '0 8px' }}
        >
          <Sparkles size={13} style={{ color: 'var(--accent-pine)' }} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleLang}
          aria-label="Toggle language"
        >
          <Globe size={14} />
          <span>{t.langToggle}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={t.themeAutoHint}
          aria-label={t.themeAutoHint}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
};
