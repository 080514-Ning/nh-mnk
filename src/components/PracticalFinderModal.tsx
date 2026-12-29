import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  Play,
  Printer,
  Search,
  ShieldAlert,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  LAB_CATEGORY_LABELS,
  LAB_INDICATORS,
  LAB_REF_DISCLAIMER,
  type LabCategory,
  type LabDirectionKey,
  type LabIndicatorItem,
  type OrganPresetTarget,
  type PresetParamsOverride,
} from '../data/labIndicators';
import {
  RED_FLAG_CARDS,
  RED_FLAG_URGENCY_META,
  type RedFlagUrgency,
} from '../data/redFlags';
import type { Lang, OrganId, TranslationBundle } from '../i18n/translations';

export type PracticalFinderTab = 'lab' | 'redflags';

export interface PresetJumpOrigin {
  labelZh: string;
  labelEn: string;
  reasonZh?: string;
  reasonEn?: string;
}

interface PracticalFinderModalProps {
  open: boolean;
  initialTab: PracticalFinderTab;
  initialLabId?: string | null;
  lang: Lang;
  t: TranslationBundle;
  onClose: () => void;
  onJumpToOrganPreset: (
    organId: OrganId,
    step: number,
    paramsOverride?: PresetParamsOverride,
    origin?: PresetJumpOrigin
  ) => void;
}

const LAB_CATEGORIES: (LabCategory | 'all')[] = [
  'all',
  'metabolism',
  'hepatic_gi',
  'cardiopulmonary',
  'renal_urinary',
  'endocrine_bone',
  'hematology_immune',
];

const URGENCY_FILTERS: (RedFlagUrgency | 'all')[] = [
  'all',
  'call_120',
  'er_priority',
  'specialist_soon',
];

function evaluateNumericInput(
  item: LabIndicatorItem,
  rawInput: string
): { status: 'empty' | 'invalid' | 'normal' | 'low' | 'high'; matchedDir?: LabDirectionKey } {
  const trimmed = rawInput.trim();
  if (!trimmed) return { status: 'empty' };
  const val = Number(trimmed);
  if (Number.isNaN(val)) return { status: 'invalid' };
  const range = item.numericCheck;
  if (!range) return { status: 'empty' };

  if (typeof range.lowMax === 'number' && val <= range.lowMax) {
    const dir =
      item.deviations.find((d) => d.direction === 'low')?.direction ??
      item.deviations[0]?.direction;
    return { status: 'low', matchedDir: dir };
  }
  if (typeof range.highMin === 'number' && val >= range.highMin) {
    const dir =
      item.deviations.find((d) => d.direction === 'high')?.direction ??
      item.deviations[0]?.direction;
    return { status: 'high', matchedDir: dir };
  }
  return { status: 'normal' };
}

export const PracticalFinderModal: React.FC<PracticalFinderModalProps> = ({
  open,
  initialTab,
  initialLabId,
  lang,
  t,
  onClose,
  onJumpToOrganPreset,
}) => {
  const [activeTab, setActiveTab] = useState<PracticalFinderTab>(initialTab);

  // Tab 1: Lab Indicator state
  const [labQuery, setLabQuery] = useState('');
  const [labCategory, setLabCategory] = useState<LabCategory | 'all'>('all');
  const [selectedLabId, setSelectedLabId] = useState<string>(LAB_INDICATORS[0].id);
  const [selectedDirection, setSelectedDirection] = useState<LabDirectionKey>(
    LAB_INDICATORS[0].deviations[0].direction
  );
  const [numericValue, setNumericValue] = useState('');

  // Tab 2: Red Flags state
  const [redFlagUrgency, setRedFlagUrgency] = useState<RedFlagUrgency | 'all'>('all');
  const [redFlagQuery, setRedFlagQuery] = useState('');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      if (initialLabId && LAB_INDICATORS.some((item) => item.id === initialLabId)) {
        setLabCategory('all');
        setLabQuery('');
        setSelectedLabId(initialLabId);
      }
    }
  }, [open, initialTab, initialLabId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredLabs = useMemo(() => {
    const q = labQuery.trim().toLowerCase();
    return LAB_INDICATORS.filter((item) => {
      if (labCategory !== 'all' && item.category !== labCategory) return false;
      if (!q) return true;
      const driverNames = item.organDrivers.map((d) => t.organs[d.organId].shortName);
      const haystack = [
        item.nameZh,
        item.nameEn,
        item.shortCode,
        ...item.aliases,
        ...driverNames,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [labQuery, labCategory, t.organs]);

  const activeLab = useMemo(() => {
    return (
      filteredLabs.find((item) => item.id === selectedLabId) ??
      filteredLabs[0] ??
      LAB_INDICATORS[0]
    );
  }, [filteredLabs, selectedLabId]);

  useEffect(() => {
    if (!activeLab) return;
    if (!activeLab.deviations.some((d) => d.direction === selectedDirection)) {
      setSelectedDirection(activeLab.deviations[0].direction);
    }
    setNumericValue('');
  }, [activeLab?.id]);

  const numericEval = useMemo(
    () => evaluateNumericInput(activeLab, numericValue),
    [activeLab, numericValue]
  );

  useEffect(() => {
    if (numericEval.matchedDir) {
      setSelectedDirection(numericEval.matchedDir);
    }
  }, [numericEval.matchedDir]);

  const activeDeviation = useMemo(() => {
    return (
      activeLab.deviations.find((d) => d.direction === selectedDirection) ??
      activeLab.deviations[0]
    );
  }, [activeLab, selectedDirection]);

  const filteredRedFlags = useMemo(() => {
    const q = redFlagQuery.trim().toLowerCase();
    return RED_FLAG_CARDS.filter((item) => {
      if (redFlagUrgency !== 'all' && item.urgency !== redFlagUrgency) return false;
      if (!q) return true;
      const organName = t.organs[item.target.organId].shortName;
      const haystack = [
        item.titleZh,
        item.titleEn,
        item.signalsZh,
        item.signalsEn,
        item.actionZh,
        item.actionEn,
        organName,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [redFlagUrgency, redFlagQuery, t.organs]);

  if (!open) return null;

  const isZh = lang === 'zh';

  const triggerJump = (target: OrganPresetTarget, originZh: string, originEn: string) => {
    onJumpToOrganPreset(target.organId, target.step, target.paramsOverride, {
      labelZh: originZh,
      labelEn: originEn,
      reasonZh: target.jumpReasonZh,
      reasonEn: target.jumpReasonEn,
    });
  };

  return (
    <div
      className="finder-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isZh ? '生活实用速查工作台' : 'Practical Reference Workbench'}
      onClick={onClose}
    >
      <div
        className={`finder-shell ${activeTab === 'redflags' ? 'printable-redflags' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="finder-header no-print">
          <div className="finder-title-group">
            <Compass size={16} style={{ color: 'var(--accent-pine)', flexShrink: 0 }} />
            <div>
              <h2 className="finder-title">
                {isZh ? '生活实用速查工作台' : 'Practical Physiology Reference'}
              </h2>
              <p className="finder-subtitle">
                {isZh
                  ? '查化验单指标（偏高/偏低直达器官演示） · 全 26 器官急诊红旗口袋卡'
                  : 'Lab markers (High/Low direct 3D demos) · 26-organ emergency red-flag card'}
              </p>
            </div>
          </div>

          <div className="finder-tabs two-tabs" role="tablist" aria-label="Practical workbench tabs">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'lab'}
              className={`finder-tab-btn ${activeTab === 'lab' ? 'active' : ''}`}
              onClick={() => setActiveTab('lab')}
            >
              <FlaskConical size={13} />
              <span>{isZh ? '体检指标速查' : 'Lab Markers'}</span>
              <span className="finder-tab-count">{LAB_INDICATORS.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'redflags'}
              className={`finder-tab-btn ${activeTab === 'redflags' ? 'active' : ''}`}
              onClick={() => setActiveTab('redflags')}
            >
              <ShieldAlert size={13} />
              <span>{isZh ? '急诊红旗口袋卡' : 'Red-Flag Card'}</span>
              <span className="finder-tab-count">{RED_FLAG_CARDS.length}</span>
            </button>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={isZh ? '关闭速查工作台' : 'Close workbench'}
            style={{ width: 32, padding: 0 }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Restrained Non-Diagnostic Boundary Notice */}
        <div className="finder-disclaimer-bar">
          <AlertTriangle size={13} style={{ flexShrink: 0, color: 'var(--gold)' }} />
          <span>
            {isZh
              ? '科普边界说明：本工作台按「器官生理运作 → 指标偏离 → 外显体征与红旗」的正向因果逻辑呈现，仅用于体检报告科普与急救红旗识别，不替代临床诊断或用药处方。'
              : 'Non-diagnostic scope: Explains how organ physiology governs lab markers and emergency red flags—never a substitute for clinical diagnosis or treatment.'}
          </span>
        </div>

        {/* ====================================================================
            TAB 1: LAB INDICATOR QUICK FINDER (Bidirectional High/Low Direct Launch)
           ==================================================================== */}
        {activeTab === 'lab' && (
          <div className="finder-split-body">
            <div className="finder-list-pane">
              <div className="finder-search-box">
                <Search size={14} className="finder-search-icon" />
                <input
                  type="text"
                  className="finder-search-input"
                  value={labQuery}
                  onChange={(e) => setLabQuery(e.target.value)}
                  placeholder={
                    isZh
                      ? '搜指标、缩写或器官：UA / TSH / ALT / 肝脏...'
                      : 'Search marker, code, or organ: UA / TSH / ALT...'
                  }
                />
                {labQuery && (
                  <button
                    type="button"
                    className="finder-clear-btn"
                    onClick={() => setLabQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="finder-chip-row">
                {LAB_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`finder-chip ${labCategory === cat ? 'active' : ''}`}
                    onClick={() => setLabCategory(cat)}
                  >
                    {LAB_CATEGORY_LABELS[cat][lang]}
                  </button>
                ))}
              </div>

              <div className="finder-item-list" role="listbox" aria-label="Lab indicator list">
                {filteredLabs.length === 0 ? (
                  <div className="finder-empty-hint">
                    {isZh
                      ? '未找到匹配指标，可尝试输入英文缩写（如 ALT、UA、TSH）或器官名'
                      : 'No matching markers found.'}
                  </div>
                ) : (
                  filteredLabs.map((item) => {
                    const selected = activeLab.id === item.id;
                    const organsLabel = item.organDrivers
                      .map((d) => t.organs[d.organId].shortName)
                      .join(' · ');
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`finder-list-item ${selected ? 'active' : ''}`}
                        onClick={() => setSelectedLabId(item.id)}
                      >
                        <div className="finder-list-item-top">
                          <span className="finder-list-item-name">
                            {isZh ? item.nameZh : item.nameEn}
                          </span>
                          <span className="finder-code-pill">{item.shortCode}</span>
                        </div>
                        <span className="finder-list-item-sub">
                          {organsLabel} · {item.unit}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="finder-detail-pane">
              <div className="finder-detail-header">
                <div>
                  <div className="finder-detail-code-row">
                    <span className="finder-code-pill large">{activeLab.shortCode}</span>
                    <span className="finder-unit-pill">{activeLab.unit}</span>
                  </div>
                  <h3 className="finder-detail-title">
                    {isZh ? activeLab.nameZh : activeLab.nameEn}
                  </h3>
                  <p className="finder-detail-alt">
                    {isZh ? activeLab.nameEn : activeLab.nameZh}
                  </p>
                </div>
              </div>

              <div className="finder-ref-box">
                <div className="finder-ref-label">
                  {isZh ? '参考区间说明' : 'Reference Range Note'}
                </div>
                <div className="finder-ref-value">
                  {isZh ? activeLab.refRangeZh : activeLab.refRangeEn}
                </div>
                <div className="finder-ref-note">{LAB_REF_DISCLAIMER[lang]}</div>
              </div>

              {/* Organ Mechanics Drivers: Which organs govern this lab indicator */}
              <div className="finder-section-card">
                <div className="finder-section-kicker">
                  {isZh ? '器官调控逻辑（哪些器官的运作决定该指标）' : 'Governing Organ Mechanics'}
                </div>
                <div className="finder-driver-list">
                  {activeLab.organDrivers.map((driver) => (
                    <div key={driver.organId} className="finder-driver-row">
                      <span className="finder-organ-tag subtle">
                        {t.organs[driver.organId].shortName}
                      </span>
                      <span className="finder-driver-role">
                        {isZh ? driver.roleZh : driver.roleEn}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct High / Low Bidirectional Action Buttons + Optional Numeric Evaluation */}
              <div className="finder-control-card">
                <div className="finder-mini-label">
                  {isZh
                    ? '选择偏离方向（点击切换解读，或直接点击右侧按钮进入 3D 器官演示）'
                    : 'Choose Deviation Direction (Inspect below or launch 3D demo directly)'}
                </div>

                <div className="finder-direction-grid">
                  {activeLab.deviations.map((dev) => {
                    const isSelected = activeDeviation.direction === dev.direction;
                    const primaryTarget = dev.targets[0];
                    const isHigh = dev.direction === 'high' || dev.direction === 'abnormal';
                    return (
                      <div
                        key={dev.direction}
                        className={`finder-dir-card ${isSelected ? 'active' : ''} ${
                          dev.isPathologic ? 'pathologic' : 'homeostasis'
                        }`}
                      >
                        <button
                          type="button"
                          className="finder-dir-select-area"
                          onClick={() => setSelectedDirection(dev.direction)}
                          aria-pressed={isSelected}
                        >
                          <div className="finder-dir-card-head">
                            {dev.isPathologic ? (
                              isHigh ? (
                                <ArrowUpRight size={14} style={{ color: 'var(--arterial)' }} />
                              ) : (
                                <ArrowDownRight size={14} style={{ color: 'var(--venous)' }} />
                              )
                            ) : (
                              <CheckCircle2 size={14} style={{ color: 'var(--status-normal-fg)' }} />
                            )}
                            <span className="finder-dir-card-label">
                              {isZh ? dev.labelZh : dev.labelEn}
                            </span>
                            <span
                              className={`finder-dir-state-tag ${
                                dev.isPathologic ? 'warn' : 'ok'
                              }`}
                            >
                              {dev.isPathologic
                                ? isZh
                                  ? '失衡警示'
                                  : 'Imbalance'
                                : isZh
                                  ? '多属稳态'
                                  : 'Baseline'}
                            </span>
                          </div>
                          <span className="finder-dir-card-sub">
                            {isZh ? dev.shortActionZh : dev.shortActionEn}
                          </span>
                        </button>

                        {primaryTarget && (
                          <button
                            type="button"
                            className={`finder-dir-launch-btn ${
                              dev.isPathologic ? 'pathologic' : 'homeostasis'
                            }`}
                            onClick={() =>
                              triggerJump(
                                primaryTarget,
                                `${activeLab.shortCode} ${dev.labelZh}`,
                                `${activeLab.shortCode} ${dev.labelEn}`
                              )
                            }
                            title={isZh ? primaryTarget.jumpReasonZh : primaryTarget.jumpReasonEn}
                          >
                            <Play size={11} />
                            <span>
                              {isZh
                                ? `演示${t.organs[primaryTarget.organId].shortName}`
                                : `Demo ${t.organs[primaryTarget.organId].shortName}`}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {activeLab.numericCheck && (
                  <div className="finder-numeric-row">
                    <label className="finder-mini-label" htmlFor="finder-numeric-input">
                      {isZh ? '快捷数值判别（可选 · 输入报告数值自动匹配方向）' : 'Quick value check (optional)'}
                    </label>
                    <div className="finder-numeric-input-wrap">
                      <input
                        id="finder-numeric-input"
                        type="number"
                        step={activeLab.numericCheck.step ?? 0.1}
                        className="finder-numeric-input"
                        value={numericValue}
                        onChange={(e) => setNumericValue(e.target.value)}
                        placeholder={
                          isZh
                            ? activeLab.numericCheck.placeholderZh
                            : activeLab.numericCheck.placeholderEn
                        }
                      />
                      <span className="finder-numeric-unit">{activeLab.unit}</span>
                      {numericEval.status !== 'empty' && (
                        <span className={`finder-eval-badge ${numericEval.status}`}>
                          {numericEval.status === 'normal'
                            ? isZh
                              ? '落入一般参考区间内'
                              : 'Within general range'
                            : numericEval.status === 'high'
                              ? isZh
                                ? '高于参考上限 · 已切换偏高侧'
                                : 'Above range · High selected'
                              : numericEval.status === 'low'
                                ? isZh
                                  ? '低于参考下限 · 已切换偏低侧'
                                  : 'Below range · Low selected'
                                : isZh
                                  ? '请输入有效数字'
                                  : 'Enter valid number'}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Underlying Mechanism & Corresponding Body Manifestations */}
              <div className="finder-section-card">
                <div className="finder-section-kicker">
                  {isZh
                    ? `底层生理机制（${activeDeviation.labelZh}）`
                    : `Underlying Physiology (${activeDeviation.labelEn})`}
                </div>
                <p className="finder-section-body">
                  {isZh ? activeDeviation.mechanismZh : activeDeviation.mechanismEn}
                </p>

                {(isZh ? activeDeviation.manifestationsZh : activeDeviation.manifestationsEn)
                  .length > 0 && (
                  <div className="finder-manifest-box">
                    <div className="finder-manifest-head">
                      <Stethoscope size={12} />
                      <span>
                        {isZh ? '对应常见外显体征 / 病症表现' : 'Typical Body Manifestations'}
                      </span>
                    </div>
                    <ul className="finder-manifest-list">
                      {(isZh
                        ? activeDeviation.manifestationsZh
                        : activeDeviation.manifestationsEn
                      ).map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Direct 3D Sandbox Preset Targets */}
              <div className="finder-section-card">
                <div className="finder-section-kicker">
                  {activeDeviation.isPathologic
                    ? isZh
                      ? '一键载入对应器官 3D 失衡演示'
                      : 'Launch Corresponding 3D Organ Imbalance Demo'
                    : isZh
                      ? '一键载入对应器官 3D 稳态对照'
                      : 'Launch Corresponding 3D Baseline Comparison'}
                </div>
                <div className="finder-target-grid">
                  {activeDeviation.targets.map((target, idx) => (
                    <button
                      key={`${target.organId}-${idx}`}
                      type="button"
                      className="finder-jump-card"
                      onClick={() =>
                        triggerJump(
                          target,
                          `${activeLab.shortCode} ${activeDeviation.labelZh}`,
                          `${activeLab.shortCode} ${activeDeviation.labelEn}`
                        )
                      }
                    >
                      <div className="finder-jump-card-main">
                        <div className="finder-jump-card-top">
                          <span className="finder-organ-tag">
                            {t.organs[target.organId].shortName}
                          </span>
                          <span className="finder-step-tag">
                            {isZh ? `步骤 0${target.step + 1}` : `Step 0${target.step + 1}`}
                          </span>
                        </div>
                        <div className="finder-jump-title">
                          {isZh ? target.labelZh : target.labelEn}
                        </div>
                        <div className="finder-jump-reason">
                          {isZh ? target.jumpReasonZh : target.jumpReasonEn}
                        </div>
                      </div>
                      <ArrowRight size={15} className="finder-jump-arrow" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear Medical Red Flag */}
              <div className="finder-redflag-box">
                <div className="finder-redflag-head">
                  <ShieldAlert size={14} />
                  <span>{isZh ? '明确就医边界（红旗预警）' : 'When to Seek Urgent Care'}</span>
                </div>
                <p className="finder-redflag-text">
                  {isZh ? activeDeviation.redFlagZh : activeDeviation.redFlagEn}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: EMERGENCY RED-FLAG POCKET CARD (All 26 Modules + Print Ready)
           ==================================================================== */}
        {activeTab === 'redflags' && (
          <div className="finder-redflags-body">
            <div className="finder-redflags-toolbar no-print">
              <div className="finder-chip-row" style={{ flex: 1 }}>
                {URGENCY_FILTERS.map((u) => {
                  const label =
                    u === 'all'
                      ? isZh
                        ? `全部 26 模块 (${RED_FLAG_CARDS.length})`
                        : `All 26 Modules (${RED_FLAG_CARDS.length})`
                      : isZh
                        ? RED_FLAG_URGENCY_META[u].labelZh
                        : RED_FLAG_URGENCY_META[u].labelEn;
                  return (
                    <button
                      key={u}
                      type="button"
                      className={`finder-chip urgency-${u} ${redFlagUrgency === u ? 'active' : ''}`}
                      onClick={() => setRedFlagUrgency(u)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="finder-redflags-tools-right">
                <div className="finder-search-box compact">
                  <Search size={13} className="finder-search-icon" />
                  <input
                    type="text"
                    className="finder-search-input"
                    value={redFlagQuery}
                    onChange={(e) => setRedFlagQuery(e.target.value)}
                    placeholder={isZh ? '筛选关键词或器官...' : 'Filter keyword or organ...'}
                  />
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => window.print()}
                  title={isZh ? '打印或另存为 PDF 口袋卡' : 'Print or Save PDF Pocket Card'}
                >
                  <Printer size={13} />
                  <span>{isZh ? '打印口袋卡' : 'Print Card'}</span>
                </button>
              </div>
            </div>

            {/* Print-only Header */}
            <div className="print-only-header">
              <h1>
                {isZh
                  ? 'NH MNK · 家庭急诊红旗口袋卡（全 26 器官模块）'
                  : 'NH MNK · Emergency Red-Flag Pocket Card (26 Organ Modules)'}
              </h1>
              <p>
                {isZh
                  ? '仅用于急危重症早期警兆识别与防误操作参考，遇紧急情况请立刻拨打当地急救电话（中国大陆 120）。'
                  : 'For emergency warning sign recognition only. Call local emergency services immediately when life-threatening signs appear.'}
              </p>
            </div>

            <div className="finder-redflags-scroll">
              {(['call_120', 'er_priority', 'specialist_soon'] as RedFlagUrgency[]).map((tier) => {
                const groupItems = filteredRedFlags.filter((item) => item.urgency === tier);
                if (groupItems.length === 0) return null;
                const meta = RED_FLAG_URGENCY_META[tier];
                return (
                  <section key={tier} className="rf-tier-section">
                    <div className={`rf-tier-head tier-${tier}`}>
                      <span className="rf-tier-badge">
                        {isZh ? meta.labelZh : meta.labelEn}
                      </span>
                      <span className="rf-tier-desc">
                        {isZh ? meta.descZh : meta.descEn}
                      </span>
                    </div>

                    <div className="rf-card-grid">
                      {groupItems.map((card) => (
                        <article key={card.id} className={`rf-card tier-${tier}`}>
                          <div className="rf-card-top">
                            <h4 className="rf-card-title">
                              {isZh ? card.titleZh : card.titleEn}
                            </h4>
                            <span className="finder-organ-tag">
                              {t.organs[card.target.organId].shortName}
                            </span>
                          </div>

                          <p className="rf-card-signals">
                            <strong>{isZh ? '核心警兆：' : 'Signals: '}</strong>
                            {isZh ? card.signalsZh : card.signalsEn}
                          </p>
                          <p className="rf-card-action">
                            <strong>{isZh ? '首要行动：' : 'First Step: '}</strong>
                            {isZh ? card.actionZh : card.actionEn}
                          </p>
                          <p className="rf-card-avoid">
                            <strong>{isZh ? '切忌误区：' : 'Avoid: '}</strong>
                            {isZh ? card.avoidZh : card.avoidEn}
                          </p>

                          <button
                            type="button"
                            className="rf-jump-btn no-print"
                            onClick={() =>
                              triggerJump(card.target, `${card.titleZh}`, `${card.titleEn}`)
                            }
                          >
                            <span>{isZh ? card.target.labelZh : card.target.labelEn}</span>
                            <ArrowRight size={12} />
                          </button>
                        </article>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
