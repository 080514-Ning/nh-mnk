import React, { useState } from 'react';
import { ArrowRight, Clapperboard, FlaskConical, ShieldAlert, TestTube2 } from 'lucide-react';
import type { OrganId, TranslationBundle } from '../i18n/translations';
import { countMasteredOrgans, type MasteredProgressMap } from '../services/learningProgress';
import type { PracticalFinderTab } from './PracticalFinderModal';
import type { StoryboardDrawerTab } from './StoryboardDrawer';

export type AtlasSex = 'male' | 'female';

interface BodyAtlasHomeProps {
  t: TranslationBundle;
  theme: 'light' | 'dark';
  selectedOrgan: OrganId;
  masteredProgress: MasteredProgressMap;
  onSelectOrgan: (organ: OrganId) => void;
  onEnterOrgan: (organ: OrganId) => void;
  onOpenFinder: (tab: PracticalFinderTab) => void;
  onOpenStoryboardDrawer: (tab: StoryboardDrawerTab) => void;
}

const COMMON_MODULE_ORDER: { id: OrganId; num: string }[] = [
  { id: 'alveolus', num: '01' },
  { id: 'nephron', num: '02' },
  { id: 'stomach', num: '03' },
  { id: 'heart', num: '04' },
  { id: 'skin', num: '05' },
  { id: 'ear', num: '06' },
  { id: 'eye', num: '07' },
  { id: 'liver', num: '08' },
  { id: 'brain', num: '09' },
  { id: 'airway', num: '10' },
  { id: 'vein', num: '11' },
  { id: 'spine', num: '12' },
  { id: 'thyroid', num: '13' },
  { id: 'tooth', num: '14' },
  { id: 'immune', num: '15' },
  { id: 'gallbladder', num: '16' },
  { id: 'pancreas', num: '17' },
  { id: 'sinus', num: '18' },
  { id: 'colon', num: '19' },
  { id: 'knee', num: '20' },
  { id: 'bladder', num: '21' },
  { id: 'bone', num: '22' },
  { id: 'muscle', num: '23' },
];

// Deterministic ruler ticks around all 4 inner edges of the classic hospital wall chart
function buildRulerTicks() {
  const ticks: { x1: number; y1: number; x2: number; y2: number; major: boolean; key: string }[] =
    [];
  const W = 800;
  const H = 680;
  const step = 12;
  for (let x = 24, i = 0; x <= W - 24; x += step, i++) {
    const major = i % 5 === 0;
    const len = major ? 9 : 4.5;
    ticks.push({ x1: x, y1: 10, x2: x, y2: 10 + len, major, key: `t-${i}` });
    ticks.push({ x1: x, y1: H - 10, x2: x, y2: H - 10 - len, major, key: `b-${i}` });
  }
  for (let y = 24, i = 0; y <= H - 24; y += step, i++) {
    const major = i % 5 === 0;
    const len = major ? 9 : 4.5;
    ticks.push({ x1: 10, y1: y, x2: 10 + len, y2: y, major, key: `l-${i}` });
    ticks.push({ x1: W - 10, y1: y, x2: W - 10 - len, y2: y, major, key: `r-${i}` });
  }
  return ticks;
}

const RULER_TICKS = buildRulerTicks();

export const BodyAtlasHome: React.FC<BodyAtlasHomeProps> = ({
  t,
  theme,
  selectedOrgan,
  masteredProgress,
  onSelectOrgan,
  onEnterOrgan,
  onOpenFinder,
  onOpenStoryboardDrawer,
}) => {
  const [sex, setSex] = useState<AtlasSex>(() =>
    selectedOrgan === 'pelvis_female' ? 'female' : 'male'
  );
  const isZh = t.langToggle === 'EN';
  const masteredCount = countMasteredOrgans(masteredProgress);
  const totalOrganModules = 26;

  const activeSexPelvisId: OrganId = sex === 'male' ? 'pelvis_male' : 'pelvis_female';
  const visibleModules: { id: OrganId; num: string }[] = [
    ...COMMON_MODULE_ORDER,
    { id: activeSexPelvisId, num: String(COMMON_MODULE_ORDER.length + 1).padStart(2, '0') },
  ];

  const handleToggleSex = (nextSex: AtlasSex) => {
    setSex(nextSex);
    if (nextSex === 'male' && selectedOrgan === 'pelvis_female') {
      onSelectOrgan('pelvis_male');
    } else if (nextSex === 'female' && selectedOrgan === 'pelvis_male') {
      onSelectOrgan('pelvis_female');
    }
  };

  const isDark = theme === 'dark';
  const bodyFill = isDark ? '#1a2521' : '#f8f6ef';
  const bodyShade = isDark ? '#141e1b' : '#eee9dc';
  const bodyStroke = isDark ? '#6f857c' : '#6c736d';
  const subtleLine = isDark ? '#3a4f46' : '#c8c3b6';
  const leaderNormal = isDark ? '#587066' : '#7b827b';
  const leaderActive = isDark ? '#76b8a3' : '#1e3a34';

  const organMeta = t.organs[selectedOrgan];
  const cardCopy = t.bodyAtlas.organCards[selectedOrgan];

  const organClass = (id: OrganId) =>
    `atlas-organ-hit ${selectedOrgan === id ? 'active' : ''}`;

  return (
    <main className="atlas-workspace">
      {/* =====================================================================
          LEFT 62%: CLASSIC HOSPITAL WALL-CHART ANATOMICAL PLATE (9 ORGANS)
         ===================================================================== */}
      <section className="atlas-stage-col" aria-label={t.bodyAtlas.headerBadge}>
        <div className="wall-chart-frame">
          <svg
            className="wall-chart-ruler-svg"
            viewBox="0 0 800 680"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect
              x="10"
              y="10"
              width="780"
              height="660"
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            {RULER_TICKS.map((tk) => (
              <line
                key={tk.key}
                x1={tk.x1}
                y1={tk.y1}
                x2={tk.x2}
                y2={tk.y2}
                stroke={tk.major ? 'var(--border-strong)' : 'var(--border-subtle)'}
                strokeWidth={tk.major ? '0.9' : '0.7'}
              />
            ))}
          </svg>

          {/* Top-Left Capsule Toggle: Male | Female ONLY */}
          <div className="atlas-controls-overlay">
            <div className="atlas-capsule" role="group" aria-label="Anatomical sex reference">
              <button
                type="button"
                className={`atlas-capsule-btn ${sex === 'male' ? 'active' : ''}`}
                onClick={() => handleToggleSex('male')}
              >
                {t.bodyAtlas.male}
              </button>
              <button
                type="button"
                className={`atlas-capsule-btn ${sex === 'female' ? 'active' : ''}`}
                onClick={() => handleToggleSex('female')}
              >
                {t.bodyAtlas.female}
              </button>
            </div>
          </div>

          <div className="atlas-svg-host">
            <svg
              className="atlas-body-svg"
              viewBox="0 0 680 610"
              role="img"
              aria-label={t.bodyAtlas.headerBadge}
            >
              <defs>
                <linearGradient id="atlasBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={bodyShade} />
                  <stop offset="28%" stopColor={bodyFill} />
                  <stop offset="72%" stopColor={bodyFill} />
                  <stop offset="100%" stopColor={bodyShade} />
                </linearGradient>
                <linearGradient id="atlasBrainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#b5938a' : '#e6c5b8'} />
                  <stop offset="60%" stopColor={isDark ? '#8e6d65' : '#cca394'} />
                  <stop offset="100%" stopColor={isDark ? '#6f514a' : '#ad8273'} />
                </linearGradient>
                <linearGradient id="atlasLungGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#6f97a4' : '#a8c2cb'} />
                  <stop offset="55%" stopColor={isDark ? '#547b89' : '#85a6b2'} />
                  <stop offset="100%" stopColor={isDark ? '#3e6270' : '#688c99'} />
                </linearGradient>
                <linearGradient id="atlasHeartGrad" x1="20%" y1="0%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor="#d97562" />
                  <stop offset="55%" stopColor="#bf5240" />
                  <stop offset="100%" stopColor="#94392b" />
                </linearGradient>
                <linearGradient id="atlasLiverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#b86b54" />
                  <stop offset="55%" stopColor="#994f3d" />
                  <stop offset="100%" stopColor="#743829" />
                </linearGradient>
                <linearGradient id="atlasGallbladderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#6ca882' : '#5f9a75'} />
                  <stop offset="55%" stopColor={isDark ? '#427c5b' : '#3a7253'} />
                  <stop offset="100%" stopColor={isDark ? '#27543c' : '#244e37'} />
                </linearGradient>
                <linearGradient id="atlasStomachGrad" x1="15%" y1="0%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor="#efb598" />
                  <stop offset="55%" stopColor="#df9676" />
                  <stop offset="100%" stopColor="#c27456" />
                </linearGradient>
                <linearGradient id="atlasKidneyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#cc7662" />
                  <stop offset="60%" stopColor="#ad5544" />
                  <stop offset="100%" stopColor="#853c2f" />
                </linearGradient>
                <linearGradient id="atlasSkinPatchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f2cab4" />
                  <stop offset="55%" stopColor="#e2a588" />
                  <stop offset="100%" stopColor="#cb8567" />
                </linearGradient>
                <linearGradient id="atlasVeinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#6ca1b4' : '#52879a'} />
                  <stop offset="60%" stopColor={isDark ? '#4a7d90' : '#3a6b7c'} />
                  <stop offset="100%" stopColor={isDark ? '#325a69' : '#264b58'} />
                </linearGradient>
                <linearGradient id="atlasSpineBoneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={isDark ? '#c6baa3' : '#e6dcc6'} />
                  <stop offset="50%" stopColor={isDark ? '#ddd3be' : '#f4eedf'} />
                  <stop offset="100%" stopColor={isDark ? '#b8ab92' : '#d8ccb2'} />
                </linearGradient>
                <linearGradient id="atlasThyroidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#d9836c' : '#d67862'} />
                  <stop offset="55%" stopColor={isDark ? '#bc5d49' : '#c05e4b'} />
                  <stop offset="100%" stopColor={isDark ? '#924031' : '#964234'} />
                </linearGradient>
                <linearGradient id="atlasPancreasGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#e6c289' : '#f1cd92'} />
                  <stop offset="55%" stopColor={isDark ? '#cfa15f' : '#e0af68'} />
                  <stop offset="100%" stopColor={isDark ? '#a67b3f' : '#be8c45'} />
                </linearGradient>
                <linearGradient id="atlasPelvisMaleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#e6c5b3' : '#f1d6c5'} />
                  <stop offset="55%" stopColor={isDark ? '#c99b88' : '#dca692'} />
                  <stop offset="100%" stopColor={isDark ? '#a17463' : '#be836e'} />
                </linearGradient>
                <linearGradient id="atlasPelvisFemaleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#d9a497' : '#e6b7ab'} />
                  <stop offset="55%" stopColor={isDark ? '#bd7f71' : '#cf8e7f'} />
                  <stop offset="100%" stopColor={isDark ? '#945b4f' : '#ae6a5c'} />
                </linearGradient>
                <linearGradient id="atlasSinusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#c57d70' : '#df9a8c'} />
                  <stop offset="100%" stopColor={isDark ? '#8f4e45' : '#b8685c'} />
                </linearGradient>
                <linearGradient id="atlasColonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#cf9c86' : '#e7bfa9'} />
                  <stop offset="55%" stopColor={isDark ? '#b07c67' : '#d19b83'} />
                  <stop offset="100%" stopColor={isDark ? '#865a49' : '#ab735d'} />
                </linearGradient>
                <linearGradient id="atlasKneeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#d6ccb8' : '#f2ead8'} />
                  <stop offset="55%" stopColor={isDark ? '#beb19a' : '#dfd3bc'} />
                  <stop offset="100%" stopColor={isDark ? '#9e8f77' : '#c9b89c'} />
                </linearGradient>
                <linearGradient id="atlasBladderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#d9b85b' : '#e6cb7a'} />
                  <stop offset="55%" stopColor={isDark ? '#c2866a' : '#d69980'} />
                  <stop offset="100%" stopColor={isDark ? '#9c5d4c' : '#b87260'} />
                </linearGradient>
                <linearGradient id="atlasBoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#ded6c2' : '#f5efe0'} />
                  <stop offset="55%" stopColor={isDark ? '#c7bca3' : '#e6dcc5'} />
                  <stop offset="100%" stopColor={isDark ? '#a89b80' : '#cfc1a4'} />
                </linearGradient>
                <linearGradient id="atlasMuscleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#cf7668' : '#d67c6e'} />
                  <stop offset="55%" stopColor={isDark ? '#b35547' : '#ba5b4d'} />
                  <stop offset="100%" stopColor={isDark ? '#8a3c31' : '#944136'} />
                </linearGradient>
              </defs>

              {/* 1. MODEST FACELESS CLINICAL SILHOUETTE */}
              <g id="anatomical-body-figure">
                <path
                  d="M340 42 C366 42 380 61 380 86 C384 89 384 102 379 107 C376 124 366 142 355 150 C349 154 344 156 340 156 C336 156 331 154 325 150 C314 142 304 124 301 107 C296 102 296 89 300 86 C300 61 314 42 340 42 Z"
                  fill="url(#atlasBodyGrad)"
                  stroke={bodyStroke}
                  strokeWidth="1.45"
                  strokeLinejoin="round"
                />

                {sex === 'male' ? (
                  <path
                    d="M318 147 C319 162 317 171 304 176 L256 194 C236 202 225 220 222 246 L207 346 L186 446 C181 462 174 474 162 486 C155 493 159 500 167 497 L179 488 L167 516 C165 522 171 526 176 520 L187 500 L179 528 C178 534 185 536 189 529 L198 504 L194 528 C194 533 200 534 204 526 L210 500 L208 518 C208 523 214 523 217 516 L223 476 C227 458 232 436 239 406 L252 332 L263 272 C266 306 272 344 273 376 C272 404 261 434 257 472 L254 585 L322 585 L335 492 C337 482 343 482 345 492 L358 585 L426 585 L423 472 C419 434 408 404 407 376 C408 344 414 306 417 272 L428 332 L441 406 C448 436 453 458 457 476 L463 516 C466 523 472 523 472 518 L470 500 L476 526 C480 534 486 533 486 528 L482 504 L491 529 C495 536 502 534 501 528 L493 500 L504 520 C509 526 515 522 513 516 L501 488 L513 497 C521 500 525 493 518 486 C506 474 499 462 494 446 L473 346 L458 246 C455 220 444 202 424 194 L376 176 C363 171 361 162 362 147"
                    fill="url(#atlasBodyGrad)"
                    stroke={bodyStroke}
                    strokeWidth="1.45"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M322 147 C322 162 320 172 308 179 L268 197 C249 206 239 224 235 248 L218 346 L194 446 C189 462 182 474 170 486 C163 493 167 500 175 497 L187 488 L175 516 C173 522 179 526 184 520 L195 500 L187 528 C186 534 193 536 197 529 L206 504 L202 528 C202 533 208 534 212 526 L218 500 L216 518 C216 523 222 523 225 516 L231 476 C234 458 239 436 246 406 L258 334 L270 276 C272 304 282 336 284 364 C284 390 258 424 252 468 L249 585 L322 585 L335 494 C337 484 343 484 345 494 L358 585 L431 585 L428 468 C422 424 396 390 396 364 C398 336 408 304 410 276 L422 334 L434 406 C441 436 446 458 449 476 L455 516 C458 523 464 523 464 518 L462 500 L468 526 C472 534 478 533 478 528 L474 504 L483 529 C487 536 494 534 493 528 L485 500 L496 520 C501 526 507 522 505 516 L493 488 L505 497 C513 500 517 493 510 486 C498 474 491 462 486 446 L462 346 L445 248 C441 224 431 206 412 197 L372 179 C360 172 358 162 358 147"
                    fill="url(#atlasBodyGrad)"
                    stroke={bodyStroke}
                    strokeWidth="1.45"
                    strokeLinejoin="round"
                  />
                )}

                <path
                  d="M278 202 Q308 194 335 204 M402 202 Q372 194 345 204"
                  fill="none"
                  stroke={subtleLine}
                  strokeWidth="1.05"
                  strokeLinecap="round"
                />
                <path
                  d="M274 360 Q306 382 340 374 Q374 382 406 360"
                  fill="none"
                  stroke={subtleLine}
                  strokeWidth="0.8"
                  strokeDasharray="3 4"
                  opacity="0.7"
                />
                {sex === 'female' && (
                  <path
                    d="M276 286 Q300 304 328 292 M404 286 Q380 304 352 292"
                    fill="none"
                    stroke={subtleLine}
                    strokeWidth="0.95"
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                )}
              </g>

              {/* 2. ACTIVE SEX-SPECIFIC PELVIC TIME-WINDOW EMERGENCY MODULES */}
              {sex === 'male' ? (
                <g
                  id="organ-pelvis-male-hit"
                  className={organClass('pelvis_male')}
                  onMouseEnter={() => onSelectOrgan('pelvis_male')}
                  onClick={() => onEnterOrgan('pelvis_male')}
                  role="button"
                  tabIndex={0}
                  aria-label={t.organs.pelvis_male.title}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onEnterOrgan('pelvis_male');
                    }
                  }}
                >
                  <title>{t.organs.pelvis_male.title}</title>
                  {/* Clinical restrained schematic: pelvic bladder silhouette + paired spermatic cords & testes */}
                  <ellipse
                    cx="340"
                    cy="446"
                    rx="14"
                    ry="9.5"
                    fill={isDark ? 'rgba(92, 118, 108, 0.14)' : 'rgba(220, 214, 198, 0.36)'}
                    stroke={subtleLine}
                    strokeWidth="0.9"
                    strokeDasharray="2.5 2"
                  />
                  {/* Bilateral spermatic cord vascular stalks (arterial cinnabar + venous slate-blue) */}
                  <path
                    d="M327 444 C328 452 331 458 332 465 M353 444 C352 452 349 458 348 465"
                    fill="none"
                    stroke="#b84a39"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M329 445 C330 452 333 458 334 465 M351 445 C350 452 347 458 346 465"
                    fill="none"
                    stroke="#3a6b7c"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                  {/* Subtle golden axial torsion highlight on viewer-right cord */}
                  <circle cx="350" cy="458" r="2.2" fill="#d9a438" stroke="#8c5f12" strokeWidth="0.6" />
                  {/* Paired restrained anatomical testis ovals */}
                  <ellipse
                    cx="332"
                    cy="472"
                    rx="6.2"
                    ry="8.2"
                    fill="url(#atlasPelvisMaleGrad)"
                    stroke={selectedOrgan === 'pelvis_male' ? leaderActive : '#8a5d50'}
                    strokeWidth={selectedOrgan === 'pelvis_male' ? '1.5' : '1.1'}
                  />
                  <ellipse
                    cx="348"
                    cy="472"
                    rx="6.2"
                    ry="8.2"
                    fill="url(#atlasPelvisMaleGrad)"
                    stroke={selectedOrgan === 'pelvis_male' ? leaderActive : '#8a5d50'}
                    strokeWidth={selectedOrgan === 'pelvis_male' ? '1.5' : '1.1'}
                  />
                </g>
              ) : (
                <g
                  id="organ-pelvis-female-hit"
                  className={organClass('pelvis_female')}
                  onMouseEnter={() => onSelectOrgan('pelvis_female')}
                  onClick={() => onEnterOrgan('pelvis_female')}
                  role="button"
                  tabIndex={0}
                  aria-label={t.organs.pelvis_female.title}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onEnterOrgan('pelvis_female');
                    }
                  }}
                >
                  <title>{t.organs.pelvis_female.title}</title>
                  {/* Clinical restrained schematic: pear uterus, arching fallopian tubes & ovaries w/ golden corpus luteum */}
                  <path
                    d="M327 444 C332 436 348 436 353 444 C351 456 346 467 340 474 C334 467 329 456 327 444 Z"
                    fill="url(#atlasPelvisFemaleGrad)"
                    stroke={selectedOrgan === 'pelvis_female' ? leaderActive : '#8f5549'}
                    strokeWidth={selectedOrgan === 'pelvis_female' ? '1.45' : '1.1'}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M329 443 Q314 437 306 446 M351 443 Q366 437 374 446"
                    fill="none"
                    stroke={selectedOrgan === 'pelvis_female' ? leaderActive : '#b56c5d'}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <ellipse
                    cx="306"
                    cy="453"
                    rx="6.8"
                    ry="4.8"
                    fill="url(#atlasPelvisFemaleGrad)"
                    stroke={selectedOrgan === 'pelvis_female' ? leaderActive : '#8f5549'}
                    strokeWidth="1.05"
                  />
                  <ellipse
                    cx="374"
                    cy="453"
                    rx="7.4"
                    ry="5.2"
                    fill="url(#atlasPelvisFemaleGrad)"
                    stroke={selectedOrgan === 'pelvis_female' ? leaderActive : '#8f5549'}
                    strokeWidth={selectedOrgan === 'pelvis_female' ? '1.5' : '1.15'}
                  />
                  {/* Golden vascular corpus luteum highlight on viewer-right ovary */}
                  <circle cx="375.5" cy="453" r="2.7" fill="#d89a2e" stroke="#b84a39" strokeWidth="0.9" />
                </g>
              )}

              {/* 3. ACTIVE ORGAN #9: BRAIN / MONRO-KELLIE ICP */}
              <g
                className={organClass('brain')}
                onMouseEnter={() => onSelectOrgan('brain')}
                onClick={() => onEnterOrgan('brain')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.brain.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('brain');
                }}
              >
                <path
                  d="M340 48 C361 48 373 61 373 78 C373 91 365 102 354 105 C348 107 343 105 340 100 C337 105 332 107 326 105 C315 102 307 91 307 78 C307 61 319 48 340 48 Z"
                  fill="url(#atlasBrainGrad)"
                  stroke={selectedOrgan === 'brain' ? leaderActive : '#8a5d50'}
                  strokeWidth={selectedOrgan === 'brain' ? '1.5' : '1.15'}
                />
                <path
                  d="M340 50 L340 100 M321 63 Q332 69 325 79 Q317 86 328 93 M359 63 Q348 69 355 79 Q363 86 352 93"
                  fill="none"
                  stroke={isDark ? '#ead2c8' : '#7a5247'}
                  strokeWidth="0.9"
                  strokeOpacity="0.72"
                  strokeLinecap="round"
                />
              </g>

              {/* 3b. ACTIVE ORGAN: PARANASAL SINUSES & NASAL CAVITY (Frontal + Ethmoid + Maxillary) */}
              <g
                id="organ-sinus-hit"
                className={organClass('sinus')}
                onMouseEnter={() => onSelectOrgan('sinus')}
                onClick={() => onEnterOrgan('sinus')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.sinus.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('sinus');
                  }
                }}
              >
                <title>{t.organs.sinus.title}</title>
                {/* Paired Frontal Sinuses arch (y~90-95) */}
                <path
                  d="M331 94 C331 89 338 89 339 94 C341 89 349 89 349 94 C349 97 343 97 340 95 C337 97 331 97 331 94 Z"
                  fill="url(#atlasSinusGrad)"
                  stroke={selectedOrgan === 'sinus' ? leaderActive : '#945247'}
                  strokeWidth={selectedOrgan === 'sinus' ? '1.35' : '1.0'}
                />
                {/* Midline Nasal Bridge & Ethmoid Corridor + Paired Maxillary Sinuses */}
                <path
                  d="M337 97 L343 97 L345 111 C342 113 338 113 335 111 Z"
                  fill="url(#atlasSinusGrad)"
                  stroke={selectedOrgan === 'sinus' ? leaderActive : '#945247'}
                  strokeWidth={selectedOrgan === 'sinus' ? '1.35' : '1.0'}
                />
                <ellipse
                  cx="330.5"
                  cy="109"
                  rx="4.2"
                  ry="3.8"
                  fill="url(#atlasSinusGrad)"
                  stroke={selectedOrgan === 'sinus' ? leaderActive : '#945247'}
                  strokeWidth={selectedOrgan === 'sinus' ? '1.3' : '0.95'}
                />
                <ellipse
                  cx="349.5"
                  cy="109"
                  rx="4.2"
                  ry="3.8"
                  fill="url(#atlasSinusGrad)"
                  stroke={selectedOrgan === 'sinus' ? leaderActive : '#945247'}
                  strokeWidth={selectedOrgan === 'sinus' ? '1.3' : '0.95'}
                />
              </g>

              {/* 4. ACTIVE ORGAN #7: EYE / AQUEOUS HUMOR (Left Orbital Socket) */}
              <g
                className={organClass('eye')}
                onMouseEnter={() => onSelectOrgan('eye')}
                onClick={() => onEnterOrgan('eye')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.eye.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('eye');
                }}
              >
                <g transform="translate(316, 108)">
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="11"
                    ry="7"
                    fill={isDark ? '#e6ebe9' : '#fbfaf6'}
                    stroke={selectedOrgan === 'eye' ? leaderActive : '#486d78'}
                    strokeWidth={selectedOrgan === 'eye' ? '1.5' : '1.15'}
                  />
                  <circle cx="0" cy="0" r="4.6" fill="#46828e" />
                  <circle cx="0" cy="0" r="2.1" fill="#182422" />
                  <circle cx="-1.4" cy="-1.2" r="0.9" fill="#ffffff" />
                </g>
              </g>

              {/* 5. ACTIVE ORGAN #6: INNER EAR / VESTIBULAR LABYRINTH (Right Temporal Edge) */}
              <g
                className={organClass('ear')}
                onMouseEnter={() => onSelectOrgan('ear')}
                onClick={() => onEnterOrgan('ear')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.ear.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('ear');
                }}
              >
                <g transform="translate(375, 102)">
                  <circle
                    cx="0"
                    cy="0"
                    r="10.5"
                    fill={isDark ? 'rgba(111, 166, 181, 0.28)' : 'rgba(111, 166, 181, 0.24)'}
                    stroke={selectedOrgan === 'ear' ? leaderActive : '#528391'}
                    strokeWidth={selectedOrgan === 'ear' ? '1.6' : '1.15'}
                  />
                  <path
                    d="M-4 -4 C-7 -1 -6 5 -1 5 C3 5 5 1 2 -3 C0 -5 -2 -5 -4 -4 Z"
                    fill="none"
                    stroke={isDark ? '#8ec3d1' : '#3a6b7c'}
                    strokeWidth="1.4"
                  />
                  <circle cx="4.2" cy="1.5" r="2.5" fill="#d9a438" stroke="#8c5f12" strokeWidth="0.7" />
                </g>
              </g>

              {/* 5b. ACTIVE ORGAN: TOOTH / MOLAR ENAMEL & STEPHAN pH (Mandibular Jaw Position) */}
              <g
                className={organClass('tooth')}
                onMouseEnter={() => onSelectOrgan('tooth')}
                onClick={() => onEnterOrgan('tooth')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.tooth.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('tooth');
                }}
              >
                <title>{t.organs.tooth.title}</title>
                <g transform="translate(340, 133)">
                  {/* Subtle gingival arch backdrop */}
                  <ellipse
                    cx="0"
                    cy="2.5"
                    rx="11.5"
                    ry="4.2"
                    fill={isDark ? '#8b4d4c' : '#d98a88'}
                    fillOpacity="0.65"
                  />
                  {/* Sculpted molar crown + bifurcated roots silhouette */}
                  <path
                    d="M-6.2 -4.8 C-5.8 -7.4 -2.2 -7.6 0 -5.6 C2.2 -7.6 5.8 -7.4 6.2 -4.8 C6.8 -1.8 5.2 1.4 4.2 5.4 C3.6 7.0 2.0 6.8 1.2 3.2 C0.7 1.4 -0.7 1.4 -1.2 3.2 C-2.0 6.8 -3.6 7.0 -4.2 5.4 C-5.2 1.4 -6.8 -1.8 -6.2 -4.8 Z"
                    fill={isDark ? '#ece6d8' : '#faf7ee'}
                    stroke={selectedOrgan === 'tooth' ? leaderActive : '#8a7a5c'}
                    strokeWidth={selectedOrgan === 'tooth' ? '1.6' : '1.15'}
                    strokeLinejoin="round"
                  />
                  {/* Tiny proximal caries highlight dot on right shoulder */}
                  <circle cx="4.8" cy="-2.2" r="1.45" fill="#b84a39" />
                </g>
              </g>

              {/* 6. ACTIVE ORGAN #1: LUNGS / ALVEOLUS */}
              <g
                className={organClass('alveolus')}
                onMouseEnter={() => onSelectOrgan('alveolus')}
                onClick={() => onEnterOrgan('alveolus')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.alveolus.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('alveolus');
                }}
              >
                <path
                  d="M334 166 L334 228 L346 228 L346 166 Z"
                  fill={isDark ? '#32484f' : '#dce6e9'}
                  stroke={isDark ? '#6f94a0' : '#587882'}
                  strokeWidth="1.15"
                />
                {[174, 182, 190, 198, 206, 214, 222].map((y) => (
                  <line
                    key={y}
                    x1="335"
                    y1={y}
                    x2="345"
                    y2={y}
                    stroke={isDark ? '#6f94a0' : '#6c8d98'}
                    strokeWidth="0.85"
                  />
                ))}
                <path
                  d="M329 214 C316 205 296 216 286 242 C276 266 273 296 276 312 C282 320 302 312 318 308 C326 306 330 296 329 278 Z"
                  fill="url(#atlasLungGrad)"
                  stroke={isDark ? '#8db3bf' : '#4a6e7a'}
                  strokeWidth="1.3"
                />
                <path
                  d="M351 214 C364 205 384 216 394 242 C404 266 407 296 403 312 C395 318 378 312 365 304 C370 292 368 272 352 260 Z"
                  fill="url(#atlasLungGrad)"
                  stroke={isDark ? '#8db3bf' : '#4a6e7a'}
                  strokeWidth="1.3"
                />
                <path
                  d="M329 230 L306 248 M316 241 L300 264 M316 241 L294 244 M351 230 L374 248 M364 241 L380 264 M364 241 L386 244"
                  fill="none"
                  stroke={isDark ? '#a9cbd6' : '#eff5f7'}
                  strokeWidth="0.9"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />
              </g>

              {/* 7. ACTIVE ORGAN #4: HEART & CORONARY */}
              <g
                className={organClass('heart')}
                onMouseEnter={() => onSelectOrgan('heart')}
                onClick={() => onEnterOrgan('heart')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.heart.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('heart');
                }}
              >
                <path
                  d="M339 246 C338 232 344 222 353 223 C361 224 364 234 362 246"
                  fill="none"
                  stroke="#b64838"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
                <path
                  d="M346 222 L345 215 M352 221 L352 214 M358 224 L360 217"
                  stroke="#b64838"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M335 244 C324 252 320 270 328 286 C336 300 356 308 369 306 C377 302 379 282 372 266 C366 252 352 240 335 244 Z"
                  fill="url(#atlasHeartGrad)"
                  stroke="#7e2c21"
                  strokeWidth="1.25"
                />
                <path
                  d="M346 250 C349 266 355 282 362 298 M352 272 L366 276"
                  fill="none"
                  stroke="#f4c2b2"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.88"
                />
              </g>

              {/* 8. ACTIVE ORGAN #8: LIVER / HEPATIC LOBULE (Viewer's Left Hypochondrium) */}
              <g
                className={organClass('liver')}
                onMouseEnter={() => onSelectOrgan('liver')}
                onClick={() => onEnterOrgan('liver')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.liver.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('liver');
                }}
              >
                <path
                  d="M276 318 C283 298 314 295 347 303 C357 306 361 314 352 320 C330 327 305 338 285 356 C275 347 272 332 276 318 Z"
                  fill="url(#atlasLiverGrad)"
                  stroke={selectedOrgan === 'liver' ? leaderActive : '#6b2e21'}
                  strokeWidth={selectedOrgan === 'liver' ? '1.5' : '1.2'}
                  strokeLinejoin="round"
                />
                {/* Delicate falciform ligament & portal vein highlight */}
                <path
                  d="M318 302 C316 316 310 326 302 336"
                  fill="none"
                  stroke="#f0c8b8"
                  strokeWidth="0.9"
                  strokeOpacity="0.6"
                  strokeLinecap="round"
                />
              </g>

              {/* 8b. ACTIVE ORGAN: GALLBLADDER & BILIARY NECK (Nestled Directly Beneath Inferior Liver Border) */}
              <g
                id="organ-gallbladder-hit"
                className={organClass('gallbladder')}
                onMouseEnter={() => onSelectOrgan('gallbladder')}
                onClick={() => onEnterOrgan('gallbladder')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.gallbladder.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('gallbladder');
                  }
                }}
              >
                <title>{t.organs.gallbladder.title}</title>
                {/* Cystic duct & upper CBD silhouette emerging cleanly toward midline */}
                <path
                  d="M313 347 Q321 344 326 350 L328 364"
                  fill="none"
                  stroke={isDark ? '#6aa07d' : '#3e7356'}
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
                {/* Classic pear-shaped botanical-emerald gallbladder sac peeking beneath liver inferior border */}
                <path
                  d="M314 345 C311 347 303 349 299 354 C296 358 298 365 304 366 C310 367 315 361 316 354 C317 350 317 347 314 345 Z"
                  fill="url(#atlasGallbladderGrad)"
                  stroke={selectedOrgan === 'gallbladder' ? leaderActive : '#1e4230'}
                  strokeWidth={selectedOrgan === 'gallbladder' ? '1.6' : '1.15'}
                  strokeLinejoin="round"
                />
                {/* Subtle golden cholesterol stone indicator nestled inside fundus */}
                <circle cx="304.5" cy="360.5" r="2.1" fill="#e0a435" stroke="#8a5a12" strokeWidth="0.6" />
              </g>

              {/* 9. ACTIVE ORGAN #3: STOMACH & MUCOSA */}
              <g
                className={organClass('stomach')}
                onMouseEnter={() => onSelectOrgan('stomach')}
                onClick={() => onEnterOrgan('stomach')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.stomach.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('stomach');
                }}
              >
                <path
                  d="M342 303 L346 320 C357 312 378 311 388 327 C398 345 391 371 367 378 C348 384 330 376 324 373 C317 378 316 390 328 395 L324 404 C308 397 306 376 318 364 C328 358 342 363 354 358 C364 353 364 336 352 332 C345 330 339 322 337 305 Z"
                  fill="url(#atlasStomachGrad)"
                  stroke="#9c553c"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path
                  d="M366 326 Q377 344 364 362 M356 334 Q366 347 354 364"
                  fill="none"
                  stroke="#f9dfd0"
                  strokeWidth="0.95"
                  strokeOpacity="0.6"
                  strokeLinecap="round"
                />
              </g>

              {/* 9b. ACTIVE ORGAN: PANCREAS (Epigastric Left-Oblique Retroperitoneal Gland Beneath Stomach) */}
              <g
                id="organ-pancreas-hit"
                className={organClass('pancreas')}
                onMouseEnter={() => onSelectOrgan('pancreas')}
                onClick={() => onEnterOrgan('pancreas')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.pancreas.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('pancreas');
                  }
                }}
              >
                <title>{t.organs.pancreas.title}</title>
                {/* Lobulated pancreatic head (midline/duodenal C-loop) extending obliquely up-right into body & tail */}
                <path
                  d="M326 376 C324 369 331 364 341 366 C354 364 371 359 385 357 C389 357 390 361 386 364 C375 370 356 376 342 380 C333 383 327 382 326 376 Z"
                  fill="url(#atlasPancreasGrad)"
                  stroke={selectedOrgan === 'pancreas' ? leaderActive : '#8f6327'}
                  strokeWidth={selectedOrgan === 'pancreas' ? '1.6' : '1.15'}
                  strokeLinejoin="round"
                />
                {/* Delicate porcelain-teal Main Pancreatic Duct (Wirsung) */}
                <path
                  d="M382 360 Q361 368 332 374"
                  fill="none"
                  stroke={isDark ? '#8fd1d9' : '#4a8e96'}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                {/* Tiny golden Islet of Langerhans beta-cell highlight on tail */}
                <circle cx="376" cy="362" r="2.0" fill="#e5ab3b" stroke="#8c5a10" strokeWidth="0.6" />
              </g>

              {/* 9c. ACTIVE ORGAN: COLON (Inverted-U Haustrated Frame Around Lower Abdomen) */}
              <g
                id="organ-colon-hit"
                className={organClass('colon')}
                onMouseEnter={() => onSelectOrgan('colon')}
                onClick={() => onEnterOrgan('colon')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.colon.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('colon');
                  }
                }}
              >
                <title>{t.organs.colon.title}</title>
                <path
                  d="M298 446 C294 434 295 416 300 407 C305 401 322 403 340 405 C358 403 375 401 380 407 C385 416 385 434 380 444 C375 452 358 455 346 452 C341 450 338 454 338 460 L345 460 C346 457 352 459 361 459 C376 458 386 451 389 441 C392 428 391 410 385 401 C379 394 358 396 340 398 C322 396 302 394 295 402 C289 411 288 432 292 448 C294 453 301 453 304 447 C306 443 308 424 308 414 C308 411 322 411 340 413 C358 411 372 411 373 414 C374 424 373 438 369 444 C364 448 351 446 343 444 C337 443 333 447 332 454 L338 455 C339 451 342 449 346 450"
                  fill="url(#atlasColonGrad)"
                  stroke={selectedOrgan === 'colon' ? leaderActive : isDark ? '#d7a692' : '#8b5947'}
                  strokeWidth={selectedOrgan === 'colon' ? '1.5' : '1.05'}
                  strokeLinejoin="round"
                />
                <path
                  d="M299 443 C298 430 299 416 303 408 C312 405 326 406 340 407 C354 406 368 405 377 408 C381 416 381 430 378 442 C374 449 359 451 345 449"
                  fill="none"
                  stroke={isDark ? '#e5c3b2' : '#f3ddd0'}
                  strokeWidth="1.05"
                  strokeDasharray="3.2 2.4"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>

              {/* 10. ACTIVE ORGAN #2: KIDNEYS / NEPHRON */}
              <g
                className={organClass('nephron')}
                onMouseEnter={() => onSelectOrgan('nephron')}
                onClick={() => onEnterOrgan('nephron')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.nephron.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('nephron');
                }}
              >
                <path
                  d="M313 398 Q322 422 328 450 M367 390 Q358 418 352 450"
                  fill="none"
                  stroke={isDark ? '#c99780' : '#b88872'}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M306 374 C290 374 282 389 285 407 C288 422 299 428 310 424 C317 421 318 411 314 405 C310 400 311 395 315 391 C319 385 316 374 306 374 Z"
                  fill="url(#atlasKidneyGrad)"
                  stroke="#722e23"
                  strokeWidth="1.25"
                />
                <path
                  d="M374 366 C390 366 398 381 395 399 C392 414 381 420 370 416 C363 413 362 403 366 397 C370 392 369 387 365 383 C361 377 364 366 374 366 Z"
                  fill="url(#atlasKidneyGrad)"
                  stroke="#722e23"
                  strokeWidth="1.25"
                />
              </g>

              {/* 11. ACTIVE ORGAN #5: SKIN / THERMOREGULATION FOREARM CUTOUT PATCH */}
              <g
                className={organClass('skin')}
                onMouseEnter={() => onSelectOrgan('skin')}
                onClick={() => onEnterOrgan('skin')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.skin.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('skin');
                }}
              >
                <g transform="translate(463, 408) rotate(-13)">
                  <rect
                    x="-11"
                    y="-22"
                    width="22"
                    height="44"
                    rx="5"
                    fill="url(#atlasSkinPatchGrad)"
                    stroke={selectedOrgan === 'skin' ? leaderActive : '#9e5d44'}
                    strokeWidth={selectedOrgan === 'skin' ? '1.8' : '1.25'}
                  />
                  <path
                    d="M-8 -10 Q-3 -14 2 -10 T10 -10"
                    fill="none"
                    stroke="#8f4b35"
                    strokeWidth="0.85"
                    opacity="0.7"
                  />
                  <path
                    d="M-5 8 L-5 -4 Q-1 -8 3 -4 L3 8"
                    fill="none"
                    stroke="#b84a39"
                    strokeWidth="1.05"
                  />
                  <path
                    d="M6 12 Q8 2 5 -7"
                    fill="none"
                    stroke="#2f6e60"
                    strokeWidth="0.95"
                  />
                </g>
              </g>

                {/* 10b. ACTIVE ORGAN: AIRWAY / EPIGLOTTIS & LARYNX (Midline Neck) */}
                <g
                  className={organClass('airway')}
                  onMouseEnter={() => onSelectOrgan('airway')}
                  onClick={() => onEnterOrgan('airway')}
                  role="button"
                  tabIndex={0}
                  aria-label={t.organs.airway.title}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('airway');
                  }}
                >
                  <g transform="translate(340, 165)">
                    <rect
                      x="-9.5"
                      y="-14"
                      width="19"
                      height="29"
                      rx="6.5"
                      fill={isDark ? 'rgba(229, 181, 82, 0.24)' : 'rgba(229, 181, 82, 0.28)'}
                      stroke={selectedOrgan === 'airway' ? leaderActive : '#b88220'}
                      strokeWidth={selectedOrgan === 'airway' ? '1.65' : '1.2'}
                    />
                    {/* Epiglottis leaf flap */}
                    <path
                      d="M-3.5 -8 C-1 -12 3.5 -10 4 -4 C2.5 -1 -1 -1 -3.5 -4 Z"
                      fill="#e2ad42"
                      stroke="#8c6216"
                      strokeWidth="0.75"
                    />
                    {/* Vocal fold V & upper C-rings */}
                    <path
                      d="M-5.5 2 L0 0 L5.5 2 M-5 6.5 L5 6.5 M-5 10.5 L5 10.5"
                      fill="none"
                      stroke={isDark ? '#c8dde3' : '#3a6b7c'}
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                  </g>
                </g>

              {/* 10c. ACTIVE ORGAN: IMMUNE / ANAPHYLAXIS & LARYNGEAL EDEMA (Left Perilaryngeal Mast-Cell & Microvessel Niche) */}
              <g
                id="organ-immune-hit"
                className={organClass('immune')}
                onMouseEnter={() => onSelectOrgan('immune')}
                onClick={() => onEnterOrgan('immune')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.immune.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onEnterOrgan('immune');
                }}
              >
                <g transform="translate(320, 163)">
                  <circle
                    cx="0"
                    cy="0"
                    r="8.8"
                    fill={isDark ? 'rgba(138, 79, 118, 0.34)' : 'rgba(122, 69, 106, 0.22)'}
                    stroke={selectedOrgan === 'immune' ? leaderActive : '#7a456a'}
                    strokeWidth={selectedOrgan === 'immune' ? '1.65' : '1.2'}
                  />
                  {/* Sculpted mast-cell core & golden histamine granules */}
                  <circle cx="0" cy="0" r="4.4" fill="#8b4d78" stroke="#5c2d4e" strokeWidth="0.7" />
                  <circle cx="-2" cy="-1.5" r="1.15" fill="#e2a636" />
                  <circle cx="2" cy="-1" r="1.05" fill="#e2a636" />
                  <circle cx="0.2" cy="2" r="1.1" fill="#e2a636" />
                  <path
                    d="M-6 -2 Q-8 1 -5.5 4.5"
                    fill="none"
                    stroke="#c44234"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </g>
              </g>

              {/* 10d. ACTIVE ORGAN: KNEE JOINT / MENISCUS & GOUT CRYSTALS (Viewer's Left Leg, Anatomical Right Knee) */}
              <g
                id="organ-knee-hit"
                className={organClass('knee')}
                onMouseEnter={() => onSelectOrgan('knee')}
                onClick={() => onEnterOrgan('knee')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.knee.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('knee');
                  }
                }}
              >
                <title>{t.organs.knee.title}</title>
                <ellipse
                  cx="288"
                  cy="548"
                  rx="19"
                  ry="30"
                  fill={isDark ? 'rgba(216, 143, 136, 0.16)' : 'rgba(216, 143, 136, 0.14)'}
                  stroke={selectedOrgan === 'knee' ? leaderActive : 'rgba(166, 118, 92, 0.45)'}
                  strokeWidth={selectedOrgan === 'knee' ? '1.5' : '1'}
                  strokeDasharray="2.5 2"
                />
                <path
                  d="M280 518 L296 518 L298 536 C298 542 293 544 289 542 C285 544 278 542 278 536 Z"
                  fill="url(#atlasKneeGrad)"
                  stroke={selectedOrgan === 'knee' ? leaderActive : '#7b6c58'}
                  strokeWidth="1.1"
                />
                <path
                  d="M278 555 C283 552 293 552 298 555 L295 578 L281 578 Z"
                  fill="url(#atlasKneeGrad)"
                  stroke={selectedOrgan === 'knee' ? leaderActive : '#7b6c58'}
                  strokeWidth="1.1"
                />
                <path
                  d="M278 547 Q288 553 298 547"
                  fill="none"
                  stroke="#5c8d9c"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <ellipse
                  cx="288"
                  cy="541"
                  rx="5.4"
                  ry="6.4"
                  fill="#f5efe0"
                  stroke="#8e7e68"
                  strokeWidth="1"
                  opacity="0.92"
                />
                <circle cx="296" cy="549" r="2.3" fill="#b88220" />
              </g>

              {/* 10e. ACTIVE ORGAN: SKELETAL MUSCLE (Viewer's Left Upper Arm Biceps Belly) */}
              <g
                id="organ-muscle-hit"
                className={organClass('muscle')}
                onMouseEnter={() => onSelectOrgan('muscle')}
                onClick={() => onEnterOrgan('muscle')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.muscle.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('muscle');
                  }
                }}
              >
                <title>{t.organs.muscle.title}</title>
                <g transform="translate(239, 292) rotate(9)">
                  {/* Proximal & distal collagen tendon tips */}
                  <path
                    d="M-2 -24 L2 -24 L4 -16 L-4 -16 Z M-4 16 L4 16 L2 24 L-2 24 Z"
                    fill={isDark ? '#dcd3bf' : '#efe7d6'}
                    stroke={selectedOrgan === 'muscle' ? leaderActive : '#8f826c'}
                    strokeWidth="0.85"
                  />
                  {/* Sculpted biceps brachii fusiform belly */}
                  <path
                    d="M-4 -17 C-10 -8 -10 8 -4 17 L4 17 C10 8 10 -8 4 -17 Z"
                    fill="url(#atlasMuscleGrad)"
                    stroke={selectedOrgan === 'muscle' ? leaderActive : '#7d342a'}
                    strokeWidth={selectedOrgan === 'muscle' ? '1.6' : '1.1'}
                    strokeLinejoin="round"
                  />
                  {/* Longitudinal fascicle striations + tiny golden Z-line shear indicator */}
                  <path
                    d="M-3 -12 C-5 -3 -5 3 -3 12 M0 -13 L0 13 M3 -12 C5 -3 5 3 3 12"
                    fill="none"
                    stroke="#f2c9bf"
                    strokeWidth="0.75"
                    strokeOpacity="0.7"
                    strokeLinecap="round"
                  />
                  <circle cx="0" cy="0" r="1.9" fill="#d9ae4e" stroke="#7d5310" strokeWidth="0.55" />
                </g>
              </g>

              {/* 10f. ACTIVE ORGAN: URINARY BLADDER (Midline Pelvis Above Pubic Symphysis) */}
              <g
                id="organ-bladder-hit"
                className={organClass('bladder')}
                onMouseEnter={() => onSelectOrgan('bladder')}
                onClick={() => onEnterOrgan('bladder')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.bladder.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('bladder');
                  }
                }}
              >
                <title>{t.organs.bladder.title}</title>
                {/* Rounded-pyramidal bladder dome sitting cleanly at midline pelvis */}
                <path
                  d="M340 433 C348 433 352 438 350 444 C348 448 343 450 340 451 C337 450 332 448 330 444 C328 438 332 433 340 433 Z"
                  fill="url(#atlasBladderGrad)"
                  stroke={selectedOrgan === 'bladder' ? leaderActive : '#875142'}
                  strokeWidth={selectedOrgan === 'bladder' ? '1.55' : '1.1'}
                  strokeLinejoin="round"
                />
                {/* Delicate trigone triangle + subtle floor crystal glint */}
                <path
                  d="M335 439 L345 439 L340 446 Z"
                  fill="#f3d6c4"
                  fillOpacity="0.65"
                />
                <circle cx="340" cy="445.5" r="1.45" fill="#b87a24" />
              </g>

              {/* 10g. ACTIVE ORGAN: PROXIMAL FEMUR & BONE REMODELING (Viewer's Left Upper Thigh) */}
              <g
                id="organ-bone-hit"
                className={organClass('bone')}
                onMouseEnter={() => onSelectOrgan('bone')}
                onClick={() => onEnterOrgan('bone')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.bone.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('bone');
                  }
                }}
              >
                <title>{t.organs.bone.title}</title>
                {/* Sculpted proximal femur: femoral head, neck, greater trochanter & upper shaft */}
                <path
                  d="M308 475 C313 475 316 480 314 485 C312 489 306 490 301 493 L297 514 L285 514 L286 492 C282 489 280 484 282 480 C285 476 291 477 294 481 L302 478 C304 476 306 475 308 475 Z"
                  fill="url(#atlasBoneGrad)"
                  stroke={selectedOrgan === 'bone' ? leaderActive : '#86785f'}
                  strokeWidth={selectedOrgan === 'bone' ? '1.55' : '1.1'}
                  strokeLinejoin="round"
                />
                {/* Delicate Wolff trabecular lattice strokes inside neck + marrow dot */}
                <path
                  d="M306 481 Q297 485 292 496 M288 483 Q296 486 304 484"
                  fill="none"
                  stroke="#a08d6c"
                  strokeWidth="0.85"
                  strokeDasharray="1.8 1.5"
                />
                <circle cx="291" cy="503" r="1.75" fill="#4a8b7a" />
              </g>

              {/* 12. CONCENTRIC PINE PULSE RINGS ON SELECTED ORGAN */}
              {(() => {
                const centers: Partial<Record<OrganId, [number, number]>> = {
                  brain: [340, 74],
                  sinus: [340, 100],
                  immune: [320, 163],
                  airway: [340, 165],
                  eye: [316, 108],
                  ear: [375, 102],
                  tooth: [340, 133],
                  alveolus: [302, 260],
                  heart: [353, 273],
                  liver: [304, 324],
                  gallbladder: [307, 356],
                  stomach: [370, 348],
                  pancreas: [360, 368],
                  nephron: [381, 392],
                  colon: [296, 434],
                  skin: [463, 408],
                  vein: [392, 536],
                  knee: [288, 548],
                  spine: [340, 412],
                  thyroid: [340, 189],
                  pelvis_male: [348, 468],
                  pelvis_female: [374, 453],
                  muscle: [239, 292],
                  bladder: [340, 441],
                  bone: [292, 496],
                };
                const center = centers[selectedOrgan];
                if (!center) return null;
                const [cx, cy] = center;
                return (
                  <g pointerEvents="none">
                    <circle
                      className="atlas-pulse-outer"
                      cx={cx}
                      cy={cy}
                      r="19"
                      fill="none"
                      stroke={leaderActive}
                      strokeWidth="1.25"
                      strokeOpacity="0.65"
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r="11"
                      fill="none"
                      stroke={leaderActive}
                      strokeWidth="1.35"
                      strokeOpacity="0.85"
                    />
                    <circle cx={cx} cy={cy} r="3.8" fill={leaderActive} />
                  </g>
                );
              })()}

              {/* 13. CRISP NON-CROSSING LEADER LINES FOR ALL 9 ORGANS (4 LEFT + 5 RIGHT) */}
              {/* LEFT 1: Brain */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'brain' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('brain')}
                onClick={() => onEnterOrgan('brain')}
              >
                <polyline
                  points="324,72 152,72"
                  fill="none"
                  stroke={selectedOrgan === 'brain' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'brain' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'brain' ? '4 3' : undefined}
                />
                <circle cx="324" cy="72" r="2.6" fill={selectedOrgan === 'brain' ? leaderActive : leaderNormal} />
                <text x="142" y="77" textAnchor="end" className="atlas-label-text">
                  {t.organs.brain.shortName}
                </text>
              </g>

              {/* LEFT 1b: Paranasal Sinuses & Nasal Cavity (Clean y=96 corridor between Brain y=72 & Eye y=134) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'sinus' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('sinus')}
                onClick={() => onEnterOrgan('sinus')}
              >
                <polyline
                  points="330,96 152,96"
                  fill="none"
                  stroke={selectedOrgan === 'sinus' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'sinus' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'sinus' ? '4 3' : undefined}
                />
                <circle cx="330" cy="96" r="2.6" fill={selectedOrgan === 'sinus' ? leaderActive : leaderNormal} />
                <text x="142" y="101" textAnchor="end" className="atlas-label-text">
                  {t.organs.sinus.shortName}
                </text>
              </g>

              {/* LEFT 2: Eye */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'eye' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('eye')}
                onClick={() => onEnterOrgan('eye')}
              >
                <polyline
                  points="305,108 186,108 152,134"
                  fill="none"
                  stroke={selectedOrgan === 'eye' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'eye' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'eye' ? '4 3' : undefined}
                />
                <circle cx="305" cy="108" r="2.6" fill={selectedOrgan === 'eye' ? leaderActive : leaderNormal} />
                <text x="142" y="139" textAnchor="end" className="atlas-label-text">
                  {t.organs.eye.shortName}
                </text>
              </g>

              {/* LEFT 2a: Immune / Anaphylaxis & Laryngeal Edema */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'immune' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('immune')}
                onClick={() => onEnterOrgan('immune')}
              >
                <polyline
                  points="311,163 152,163"
                  fill="none"
                  stroke={selectedOrgan === 'immune' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'immune' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'immune' ? '4 3' : undefined}
                />
                <circle cx="311" cy="163" r="2.6" fill={selectedOrgan === 'immune' ? leaderActive : leaderNormal} />
                <text x="142" y="168" textAnchor="end" className="atlas-label-text">
                  {t.organs.immune.shortName}
                </text>
              </g>

              {/* ACTIVE ORGAN: THYROID GLAND (Anterior Neck Butterfly Wrapping Trachea) */}
              <g
                id="organ-thyroid-hit"
                className={organClass('thyroid')}
                onMouseEnter={() => onSelectOrgan('thyroid')}
                onClick={() => onEnterOrgan('thyroid')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.thyroid.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('thyroid');
                  }
                }}
              >
                <title>{t.organs.thyroid.title}</title>
                {/* Butterfly right + left lobes bridged by anterior isthmus */}
                <path
                  d="M335 186 C334 179 330 175 327 179 C325 184 326 195 330 198 C333 200 335 196 336 193 L344 193 C345 196 347 200 350 198 C354 195 355 184 353 179 C350 175 346 179 345 186 Z"
                  fill="url(#atlasThyroidGrad)"
                  stroke={selectedOrgan === 'thyroid' ? leaderActive : '#7c3326'}
                  strokeWidth={selectedOrgan === 'thyroid' ? '1.55' : '1.1'}
                  strokeLinejoin="round"
                />
                {/* Tiny golden magnified colloid follicle indicator on anatomical left lobe */}
                <circle cx="349.5" cy="189" r="2.3" fill="#e5ab3b" stroke="#8f5d14" strokeWidth="0.65" />
              </g>

              {/* LEFT 2b: Thyroid Gland */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'thyroid' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('thyroid')}
                onClick={() => onEnterOrgan('thyroid')}
              >
                <polyline
                  points="326,189 236,189 212,202 152,202"
                  fill="none"
                  stroke={selectedOrgan === 'thyroid' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'thyroid' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'thyroid' ? '4 3' : undefined}
                />
                <circle cx="326" cy="189" r="2.6" fill={selectedOrgan === 'thyroid' ? leaderActive : leaderNormal} />
                <text x="142" y="207" textAnchor="end" className="atlas-label-text">
                  {t.organs.thyroid.shortName}
                </text>
              </g>

              {/* LEFT 3: Lungs / Alveolus */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'alveolus' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('alveolus')}
                onClick={() => onEnterOrgan('alveolus')}
              >
                <polyline
                  points="296,256 152,256"
                  fill="none"
                  stroke={selectedOrgan === 'alveolus' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'alveolus' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'alveolus' ? '4 3' : undefined}
                />
                <circle cx="296" cy="256" r="2.6" fill={selectedOrgan === 'alveolus' ? leaderActive : leaderNormal} />
                <text x="142" y="261" textAnchor="end" className="atlas-label-text">
                  {t.organs.alveolus.shortName}
                </text>
              </g>

              {/* LEFT 3b: Skeletal Muscle (Clean y=292 corridor between Alveolus y=256 & Liver y=326) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'muscle' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('muscle')}
                onClick={() => onEnterOrgan('muscle')}
              >
                <polyline
                  points="226,292 152,292"
                  fill="none"
                  stroke={selectedOrgan === 'muscle' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'muscle' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'muscle' ? '4 3' : undefined}
                />
                <circle cx="226" cy="292" r="2.6" fill={selectedOrgan === 'muscle' ? leaderActive : leaderNormal} />
                <text x="142" y="297" textAnchor="end" className="atlas-label-text">
                  {t.organs.muscle.shortName}
                </text>
              </g>

              {/* LEFT 4: Liver */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'liver' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('liver')}
                onClick={() => onEnterOrgan('liver')}
              >
                <polyline
                  points="298,326 152,326"
                  fill="none"
                  stroke={selectedOrgan === 'liver' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'liver' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'liver' ? '4 3' : undefined}
                />
                <circle cx="298" cy="326" r="2.6" fill={selectedOrgan === 'liver' ? leaderActive : leaderNormal} />
                <text x="142" y="331" textAnchor="end" className="atlas-label-text">
                  {t.organs.liver.shortName}
                </text>
              </g>

              {/* LEFT 4b: Gallbladder (Clean non-crossing corridor between Liver y=326 and Nephron y=400) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'gallbladder' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('gallbladder')}
                onClick={() => onEnterOrgan('gallbladder')}
              >
                <polyline
                  points="297,358 214,358 192,364 152,364"
                  fill="none"
                  stroke={selectedOrgan === 'gallbladder' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'gallbladder' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'gallbladder' ? '4 3' : undefined}
                />
                <circle cx="297" cy="358" r="2.6" fill={selectedOrgan === 'gallbladder' ? leaderActive : leaderNormal} />
                <text x="142" y="369" textAnchor="end" className="atlas-label-text">
                  {t.organs.gallbladder.shortName}
                </text>
              </g>

              {/* LEFT 5: Kidneys / Nephron (Left side clean horizontal to Right Kidney) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'nephron' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('nephron')}
                onClick={() => onEnterOrgan('nephron')}
              >
                <polyline
                  points="296,400 152,400"
                  fill="none"
                  stroke={selectedOrgan === 'nephron' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'nephron' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'nephron' ? '4 3' : undefined}
                />
                <circle cx="296" cy="400" r="2.6" fill={selectedOrgan === 'nephron' ? leaderActive : leaderNormal} />
                <text x="142" y="405" textAnchor="end" className="atlas-label-text">
                  {t.organs.nephron.shortName}
                </text>
              </g>

              {/* LEFT 5b: Colon (Clean non-crossing y=434 corridor between Nephron y=400 & Spine y=466) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'colon' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('colon')}
                onClick={() => onEnterOrgan('colon')}
              >
                <polyline
                  points="290,434 152,434"
                  fill="none"
                  stroke={selectedOrgan === 'colon' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'colon' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'colon' ? '4 3' : undefined}
                />
                <circle cx="290" cy="434" r="2.6" fill={selectedOrgan === 'colon' ? leaderActive : leaderNormal} />
                <text x="142" y="439" textAnchor="end" className="atlas-label-text">
                  {t.organs.colon.shortName}
                </text>
              </g>

              {/* RIGHT 1: Inner Ear */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'ear' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('ear')}
                onClick={() => onEnterOrgan('ear')}
              >
                <polyline
                  points="386,102 522,102"
                  fill="none"
                  stroke={selectedOrgan === 'ear' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'ear' ? '1.4' : '1'}
                  strokeDasharray={selectedOrgan === 'ear' ? '4 3' : undefined}
                />
                <circle cx="386" cy="102" r="2.6" fill={selectedOrgan === 'ear' ? leaderActive : leaderNormal} />
                <text x="532" y="107" textAnchor="start" className="atlas-label-text">
                  {t.organs.ear.shortName}
                </text>
              </g>

              {/* RIGHT 1a: Tooth / Mandibular Molar (Clean y=133 corridor between Ear y=102 and Airway y=158) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'tooth' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('tooth')}
                onClick={() => onEnterOrgan('tooth')}
              >
                <polyline
                  points="350,133 522,133"
                  fill="none"
                  stroke={selectedOrgan === 'tooth' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'tooth' ? '1.4' : '1'}
                  strokeDasharray={selectedOrgan === 'tooth' ? '4 3' : undefined}
                />
                <circle cx="350" cy="133" r="2.6" fill={selectedOrgan === 'tooth' ? leaderActive : leaderNormal} />
                <text x="532" y="138" textAnchor="start" className="atlas-label-text">
                  {t.organs.tooth.shortName}
                </text>
              </g>

              {/* RIGHT 1b: Airway / Epiglottis & Heimlich */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'airway' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('airway')}
                onClick={() => onEnterOrgan('airway')}
              >
                <polyline
                  points="350,164 446,158 522,158"
                  fill="none"
                  stroke={selectedOrgan === 'airway' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'airway' ? '1.4' : '1'}
                  strokeDasharray={selectedOrgan === 'airway' ? '4 3' : undefined}
                />
                <circle cx="350" cy="164" r="2.6" fill={selectedOrgan === 'airway' ? leaderActive : leaderNormal} />
                <text x="532" y="163" textAnchor="start" className="atlas-label-text">
                  {t.organs.airway.shortName}
                </text>
              </g>

              {/* RIGHT 2: Heart */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'heart' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('heart')}
                onClick={() => onEnterOrgan('heart')}
              >
                <polyline
                  points="356,272 458,208 522,208"
                  fill="none"
                  stroke={selectedOrgan === 'heart' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'heart' ? '1.4' : '1'}
                  strokeDasharray={selectedOrgan === 'heart' ? '4 3' : undefined}
                />
                <circle cx="356" cy="272" r="2.6" fill={selectedOrgan === 'heart' ? leaderActive : leaderNormal} />
                <text x="532" y="213" textAnchor="start" className="atlas-label-text">
                  {t.organs.heart.shortName}
                </text>
              </g>

              {/* RIGHT 3: Stomach */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'stomach' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('stomach')}
                onClick={() => onEnterOrgan('stomach')}
              >
                <polyline
                  points="374,344 484,322 522,322"
                  fill="none"
                  stroke={selectedOrgan === 'stomach' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'stomach' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'stomach' ? '4 3' : undefined}
                />
                <circle cx="374" cy="344" r="2.6" fill={selectedOrgan === 'stomach' ? leaderActive : leaderNormal} />
                <text x="532" y="327" textAnchor="start" className="atlas-label-text">
                  {t.organs.stomach.shortName}
                </text>
              </g>

              {/* RIGHT 3b: Pancreas (Clean non-crossing epigastric-left corridor y=366 between Stomach y=322 & Skin y=408) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'pancreas' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('pancreas')}
                onClick={() => onEnterOrgan('pancreas')}
              >
                <polyline
                  points="384,362 474,366 522,366"
                  fill="none"
                  stroke={selectedOrgan === 'pancreas' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'pancreas' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'pancreas' ? '4 3' : undefined}
                />
                <circle cx="384" cy="362" r="2.6" fill={selectedOrgan === 'pancreas' ? leaderActive : leaderNormal} />
                <text x="532" y="371" textAnchor="start" className="atlas-label-text">
                  {t.organs.pancreas.shortName}
                </text>
              </g>

              {/* RIGHT 4: Skin */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'skin' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('skin')}
                onClick={() => onEnterOrgan('skin')}
              >
                <polyline
                  points="468,408 522,408"
                  fill="none"
                  stroke={selectedOrgan === 'skin' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'skin' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'skin' ? '4 3' : undefined}
                />
                <circle cx="468" cy="408" r="2.6" fill={selectedOrgan === 'skin' ? leaderActive : leaderNormal} />
                <text x="532" y="413" textAnchor="start" className="atlas-label-text">
                  {t.organs.skin.shortName}
                </text>
              </g>

              {/* RIGHT 4a: Urinary Bladder (Clean non-crossing y=438 corridor between Skin y=408 & Pelvis y=470) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'bladder' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('bladder')}
                onClick={() => onEnterOrgan('bladder')}
              >
                <polyline
                  points="351,440 444,438 522,438"
                  fill="none"
                  stroke={selectedOrgan === 'bladder' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'bladder' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'bladder' ? '4 3' : undefined}
                />
                <circle cx="351" cy="440" r="2.6" fill={selectedOrgan === 'bladder' ? leaderActive : leaderNormal} />
                <text x="532" y="443" textAnchor="start" className="atlas-label-text">
                  {t.organs.bladder.shortName}
                </text>
              </g>

              {/* 10. LOWER-LIMB DEEP VEIN & CALF VALVE (Viewer Right = Anatomical Left Leg, Classic DVT Side) */}
              <g
                id="organ-vein-hit"
                className={organClass('vein')}
                onMouseEnter={() => onSelectOrgan('vein')}
                onClick={() => onEnterOrgan('vein')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.vein.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('vein');
                  }
                }}
              >
                <title>{t.organs.vein.title}</title>
                {/* Faint symmetrical reference deep vein on viewer's left leg */}
                <path
                  d="M294 494 C290 518 286 544 284 576"
                  fill="none"
                  stroke={isDark ? '#4a707e' : '#7ba0ad'}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.34"
                />
                {/* Highlighted anatomical left leg deep femoral/popliteal vein & calf muscle silhouette */}
                <ellipse
                  cx="392"
                  cy="536"
                  rx="20"
                  ry="38"
                  fill={isDark ? 'rgba(179, 91, 82, 0.20)' : 'rgba(179, 91, 82, 0.16)'}
                  stroke={isDark ? 'rgba(179, 91, 82, 0.45)' : 'rgba(160, 78, 70, 0.38)'}
                  strokeWidth="1"
                  strokeDasharray="2.5 2"
                />
                <path
                  d="M385 492 C390 514 394 544 397 578"
                  fill="none"
                  stroke="url(#atlasVeinGrad)"
                  strokeWidth="6.2"
                  strokeLinecap="round"
                />
                {/* Tributary venous branches */}
                <path
                  d="M391 522 Q378 532 372 544 M394 548 Q407 556 412 566"
                  fill="none"
                  stroke="url(#atlasVeinGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Two bicuspid valve sinus bulges */}
                <ellipse cx="390" cy="518" rx="4.8" ry="3.2" fill="#d9eef5" stroke="#2c5362" strokeWidth="1" />
                <ellipse cx="394" cy="548" rx="4.8" ry="3.2" fill="#d9eef5" stroke="#2c5362" strokeWidth="1" />
                {/* Subtle red DVT valve-sinus warning pulse dot */}
                <circle cx="393" cy="546" r="2.1" fill="#b84a39" />
              </g>

              {/* RIGHT 5: Lower-Limb Deep Vein Valve */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'vein' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('vein')}
                onClick={() => onEnterOrgan('vein')}
              >
                <polyline
                  points="406,532 522,532"
                  fill="none"
                  stroke={selectedOrgan === 'vein' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'vein' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'vein' ? '4 3' : undefined}
                />
                <circle cx="406" cy="532" r="2.6" fill={selectedOrgan === 'vein' ? leaderActive : leaderNormal} />
                <text x="532" y="537" textAnchor="start" className="atlas-label-text">
                  {t.organs.vein.shortName}
                </text>
              </g>

              {/* 11. ACTIVE ORGAN #11: LUMBAR SPINE & L4-L5 INTERVERTEBRAL DISC (Midline Between Kidneys) */}
              <g
                id="organ-spine-hit"
                className={organClass('spine')}
                onMouseEnter={() => onSelectOrgan('spine')}
                onClick={() => onEnterOrgan('spine')}
                role="button"
                tabIndex={0}
                aria-label={t.organs.spine.title}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterOrgan('spine');
                  }
                }}
              >
                <title>{t.organs.spine.title}</title>
                {/* Stacked lumbar vertebral bodies L2-L5 with translucent aquamarine discs */}
                {[380, 395, 410, 425].map((vy, idx) => (
                  <g key={vy}>
                    <rect
                      x="330"
                      y={vy}
                      width="20"
                      height="9.5"
                      rx="2.6"
                      fill="url(#atlasSpineBoneGrad)"
                      stroke={selectedOrgan === 'spine' ? leaderActive : '#8b7e68'}
                      strokeWidth={selectedOrgan === 'spine' ? '1.3' : '0.95'}
                    />
                    {idx < 3 && (
                      <rect
                        x="331.5"
                        y={vy + 10.2}
                        width="17"
                        height="4.2"
                        rx="1.8"
                        fill={idx === 2 ? '#4ca2b6' : isDark ? '#588996' : '#7eb3c0'}
                        stroke={idx === 2 ? '#1e5c6b' : '#4a7782'}
                        strokeWidth="0.7"
                      />
                    )}
                  </g>
                ))}
                {/* Delicate golden sciatic nerve root emerging posterolaterally at L4-L5 */}
                <path
                  d="M349 422 Q358 428 361 440"
                  fill="none"
                  stroke="#d9a63b"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <circle cx="349" cy="422" r="2.1" fill="#b84a39" />
              </g>

              {/* LEFT 6: Lumbar Spine & Intervertebral Disc */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'spine' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('spine')}
                onClick={() => onEnterOrgan('spine')}
              >
                <polyline
                  points="330,422 276,466 152,466"
                  fill="none"
                  stroke={selectedOrgan === 'spine' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'spine' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'spine' ? '4 3' : undefined}
                />
                <circle cx="330" cy="422" r="2.6" fill={selectedOrgan === 'spine' ? leaderActive : leaderNormal} />
                <text x="142" y="471" textAnchor="end" className="atlas-label-text">
                  {t.organs.spine.shortName}
                </text>
              </g>

              {/* LEFT 6b: Proximal Femur / Bone Remodeling (Clean y=506 corridor between Spine y=466 & Knee y=548) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'bone' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('bone')}
                onClick={() => onEnterOrgan('bone')}
              >
                <polyline
                  points="280,502 220,506 152,506"
                  fill="none"
                  stroke={selectedOrgan === 'bone' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'bone' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'bone' ? '4 3' : undefined}
                />
                <circle cx="280" cy="502" r="2.6" fill={selectedOrgan === 'bone' ? leaderActive : leaderNormal} />
                <text x="142" y="511" textAnchor="end" className="atlas-label-text">
                  {t.organs.bone.shortName}
                </text>
              </g>

              {/* LEFT 7: Knee Joint (Clean y=548 corridor below Spine y=466) */}
              <g
                className={`atlas-label-group ${selectedOrgan === 'knee' ? 'active' : ''}`}
                onMouseEnter={() => onSelectOrgan('knee')}
                onClick={() => onEnterOrgan('knee')}
              >
                <polyline
                  points="270,548 152,548"
                  fill="none"
                  stroke={selectedOrgan === 'knee' ? leaderActive : leaderNormal}
                  strokeWidth={selectedOrgan === 'knee' ? '1.35' : '1'}
                  strokeDasharray={selectedOrgan === 'knee' ? '4 3' : undefined}
                />
                <circle cx="270" cy="548" r="2.6" fill={selectedOrgan === 'knee' ? leaderActive : leaderNormal} />
                <text x="142" y="553" textAnchor="end" className="atlas-label-text">
                  {t.organs.knee.shortName}
                </text>
              </g>

              {/* RIGHT 4b: Sex-Specific Pelvic Time-Window Emergency (Clean Non-Crossing y=470 Channel) */}
              {sex === 'male' ? (
                <g
                  className={`atlas-label-group ${selectedOrgan === 'pelvis_male' ? 'active' : ''}`}
                  onMouseEnter={() => onSelectOrgan('pelvis_male')}
                  onClick={() => onEnterOrgan('pelvis_male')}
                >
                  <polyline
                    points="356,470 522,470"
                    fill="none"
                    stroke={selectedOrgan === 'pelvis_male' ? leaderActive : leaderNormal}
                    strokeWidth={selectedOrgan === 'pelvis_male' ? '1.35' : '1'}
                    strokeDasharray={selectedOrgan === 'pelvis_male' ? '4 3' : undefined}
                  />
                  <circle
                    cx="356"
                    cy="470"
                    r="2.6"
                    fill={selectedOrgan === 'pelvis_male' ? leaderActive : leaderNormal}
                  />
                  <text x="532" y="475" textAnchor="start" className="atlas-label-text">
                    {t.organs.pelvis_male.shortName}
                  </text>
                </g>
              ) : (
                <g
                  className={`atlas-label-group ${selectedOrgan === 'pelvis_female' ? 'active' : ''}`}
                  onMouseEnter={() => onSelectOrgan('pelvis_female')}
                  onClick={() => onEnterOrgan('pelvis_female')}
                >
                  <polyline
                    points="382,453 438,470 522,470"
                    fill="none"
                    stroke={selectedOrgan === 'pelvis_female' ? leaderActive : leaderNormal}
                    strokeWidth={selectedOrgan === 'pelvis_female' ? '1.35' : '1'}
                    strokeDasharray={selectedOrgan === 'pelvis_female' ? '4 3' : undefined}
                  />
                  <circle
                    cx="382"
                    cy="453"
                    r="2.6"
                    fill={selectedOrgan === 'pelvis_female' ? leaderActive : leaderNormal}
                  />
                  <text x="532" y="475" textAnchor="start" className="atlas-label-text">
                    {t.organs.pelvis_female.shortName}
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="atlas-chart-footer">
            <span className="atlas-plate-tag">{t.bodyAtlas.plateTag}</span>
            <div className="atlas-legend-inline">
              <span>{t.bodyAtlas.legendActive}</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          RIGHT 38%: ARCHIVAL ORGAN PREVIEW CARD & COMPACT 9-MODULE GRID
         ===================================================================== */}
      <aside className="atlas-inspector-col">
        {/* Compact Storyboard & Practical Reference Quick-Entry Bars (Zero Atlas Stage Crowding) */}
        <div
          className="atlas-quick-finder-bar two-col"
          role="region"
          aria-label={isZh ? '生活剧场与误区实验室入口' : 'Life Chains and Myth Lab shortcuts'}
        >
          <button
            type="button"
            className="atlas-qf-btn storyboard-primary"
            onClick={() => onOpenStoryboardDrawer('chains')}
          >
            <Clapperboard size={13} />
            <span>{isZh ? '生活剧场（6条连锁）' : 'Life Chains (6)'}</span>
          </button>
          <button
            type="button"
            className="atlas-qf-btn storyboard-myth"
            onClick={() => onOpenStoryboardDrawer('myths')}
          >
            <TestTube2 size={13} />
            <span>{isZh ? '误区实验室（10项）' : 'Myth Lab (10)'}</span>
          </button>
        </div>

        <div
          className="atlas-quick-finder-bar two-col"
          role="region"
          aria-label={isZh ? '生活实用速查快捷入口' : 'Practical reference shortcuts'}
        >
          <button
            type="button"
            className="atlas-qf-btn"
            onClick={() => onOpenFinder('lab')}
          >
            <FlaskConical size={13} />
            <span>{isZh ? '体检指标速查（24项）' : 'Lab Markers (24)'}</span>
          </button>
          <button
            type="button"
            className="atlas-qf-btn urgent"
            onClick={() => onOpenFinder('redflags')}
          >
            <ShieldAlert size={13} />
            <span>{isZh ? '急诊红旗口袋卡（26模块）' : 'Red-Flag Card (26)'}</span>
          </button>
        </div>

        <article className="atlas-preview-card">
          <div className="atlas-preview-top">
            <span className="atlas-unit-label">{organMeta.unitTag}</span>
            <span className="atlas-ready-pill">{t.bodyAtlas.unlockedBadge}</span>
          </div>

          <h2 className="atlas-preview-title" style={{ fontSize: 24 }}>
            {organMeta.title}
          </h2>
          <p className="atlas-preview-summary">{cardCopy.summary}</p>

          <div className="atlas-trigger-row">
            {cardCopy.triggers.map((tag, i) => (
              <span key={i} className="atlas-trigger-pill">
                {tag}
              </span>
            ))}
          </div>

          <button
            type="button"
            className="atlas-enter-btn"
            style={{ height: 41 }}
            onClick={() => onEnterOrgan(selectedOrgan)}
          >
            <span>{t.bodyAtlas.enterCta}</span>
          </button>
        </article>

        <section className="atlas-directory" aria-label={t.bodyAtlas.modulesHeading}>
          <div className="atlas-directory-head">
            <p className="section-label" style={{ marginBottom: 0 }}>
              {t.bodyAtlas.modulesHeading} ({visibleModules.length}/{visibleModules.length})
            </p>
            <span
              className="atlas-mastery-counter"
              title={
                isZh
                  ? '完成各器官模块的情境自测即可点亮掌握圆点（保存在本机浏览器）'
                  : 'Complete a module scenario check to mark mastery (stored locally)'
              }
            >
              <span className="mastered-dot filled" aria-hidden="true" />
              <span>
                {isZh
                  ? `已掌握 ${masteredCount} / ${totalOrganModules}`
                  : `Mastered ${masteredCount} / ${totalOrganModules}`}
              </span>
            </span>
          </div>

          <div className="atlas-dir-grid">
            {visibleModules.map(({ id, num }) => {
              const active = selectedOrgan === id;
              const meta = t.organs[id];
              const mastered = (masteredProgress[id]?.length ?? 0) > 0;
              return (
                <button
                  key={id}
                  type="button"
                  className={`atlas-dir-card ${active ? 'active' : ''}`}
                  onMouseEnter={() => onSelectOrgan(id)}
                  onClick={() => {
                    if (active) {
                      onEnterOrgan(id);
                    } else {
                      onSelectOrgan(id);
                    }
                  }}
                >
                  <div className="atlas-dir-card-left">
                    <span
                      className={`mastered-dot ${mastered ? 'filled' : ''}`}
                      title={
                        mastered
                          ? isZh
                            ? '已完成本模块情境自测'
                            : 'Scenario check completed'
                          : isZh
                            ? '待完成情境自测'
                            : 'Not yet checked'
                      }
                      aria-hidden="true"
                    />
                    <span className="atlas-dir-num">{num}</span>
                    <span className="atlas-dir-card-name">{meta.shortName}</span>
                  </div>
                  <ArrowRight
                    size={13}
                    className="atlas-dir-arrow"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEnterOrgan(id);
                    }}
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Cross-Organ Microscopic Special Module Banner (No forced torso dot) */}
        <button
          type="button"
          className={`atlas-special-strip ${selectedOrgan === 'tumor' ? 'active' : ''}`}
          onMouseEnter={() => onSelectOrgan('tumor')}
          onClick={() => onEnterOrgan('tumor')}
        >
          <div className="atlas-special-strip-body">
            <div className="atlas-special-strip-top">
              <span
                className={`mastered-dot ${(masteredProgress.tumor?.length ?? 0) > 0 ? 'filled' : ''}`}
                aria-hidden="true"
              />
              <span className="atlas-special-tag">
                {t.langToggle === 'EN' ? '微观专题' : 'MICRO SPECIAL'}
              </span>
              <span className="atlas-special-title">
                {t.langToggle === 'EN'
                  ? '专题 · 细胞癌变与早筛（微观机制）'
                  : 'Special · Carcinogenesis & Early Screening (Micro)'}
              </span>
            </div>
            <span className="atlas-special-sub">
              {t.langToggle === 'EN'
                ? '基底膜分界 · MMP/VEGF 浸润转移 · 结节≠癌与分人群早筛金标准'
                : 'Basement membrane divide · MMP/VEGF invasion · Evidence-based screening'}
            </span>
          </div>
          <ArrowRight size={14} className="atlas-dir-arrow" />
        </button>

        <div className="atlas-gender-note">
          {sex === 'male' ? t.bodyAtlas.genderNoteMale : t.bodyAtlas.genderNoteFemale}
        </div>
      </aside>
    </main>
  );
};
