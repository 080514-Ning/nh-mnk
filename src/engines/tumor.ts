import type { SeverityLevel } from './alveolus';

export interface TumorParams {
  /** Driver mutation burden & tumor-suppressor (p53) brake failure (0 - 100%), normal 12% */
  mutationLoadPct: number;
  /** MMP protease basement-membrane dissolution & VEGF angiogenesis drive (0 - 100%), normal 0% */
  mmpInvasionPct: number;
  /** PD-L1 immune-checkpoint camouflage suppressing CD8+ T-cell surveillance (0 - 100%), normal 10% */
  pdl1EscapePct: number;
}

export type TumorStateId =
  | 'normal_epithelium'
  | 'carcinoma_in_situ'
  | 'early_invasive'
  | 'metastatic_advanced';

export type TumorPresetId =
  | 'normal'
  | 'carcinoma_in_situ'
  | 'early_invasive'
  | 'metastatic_advanced';

export interface TumorOutput {
  /** Histological basement membrane integrity (0 - 100%): >85% intact boundary, <75% breached */
  basementMembraneIntegrityPct: number;
  /** Illustrative 5-year relative survival window across epithelial cancers (16 - 99%) */
  fiveYearSurvivalPct: number;
  /** VEGF-driven stromal neo-angiogenesis sprouting index (0 - 100%) */
  angiogenesisIndex: number;
  /** Effective CD8+ T-cell immune surveillance clearance rate (6 - 98%) */
  immuneClearancePct: number;
  /** Vascular / lymphatic distant metastasis risk (0 - 95%) */
  metastasisRiskPct: number;
  /** Continuous carcinogenesis progression index (0 - 100) for SVG curve live cursor */
  progressionScore: number;
  /** Visual cellular atypia & stratification multiplier (0.58 - 1.20) for Three.js */
  atypiaVisualScale: number;
  /** Visual stromal invasion depth (0.0 - 1.0) for Three.js */
  invasionVisualDepth: number;
  stateId: TumorStateId;
  severity: SeverityLevel;
}

export interface TumorProgressionPoint {
  progressionScore: number;
  fiveYearSurvivalPct: number;
  metastasisRiskPct: number;
}

export const DEFAULT_TUMOR_PARAMS: TumorParams = {
  mutationLoadPct: 12,
  mmpInvasionPct: 0,
  pdl1EscapePct: 10,
};

export interface TumorPreset {
  id: TumorPresetId;
  params: TumorParams;
}

export const TUMOR_PRESETS: TumorPreset[] = [
  {
    id: 'normal',
    params: { mutationLoadPct: 12, mmpInvasionPct: 0, pdl1EscapePct: 10 },
  },
  {
    id: 'carcinoma_in_situ',
    params: { mutationLoadPct: 60, mmpInvasionPct: 6, pdl1EscapePct: 22 },
  },
  {
    id: 'early_invasive',
    params: { mutationLoadPct: 76, mmpInvasionPct: 48, pdl1EscapePct: 46 },
  },
  {
    id: 'metastatic_advanced',
    params: { mutationLoadPct: 92, mmpInvasionPct: 88, pdl1EscapePct: 86 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Evaluates the classic histological staging & 5-year survival cliff along progressionScore (0..100):
 *  - 0..42: Intact Basement Membrane (Normal -> Dysplasia -> Stage 0 Carcinoma in Situ):
 *           5-year relative survival stays high (95% - 99%) and vascular metastasis risk remains ~0%.
 *  - >42:   Basement Membrane Breach (MMP dissolution -> Stage I-II Invasive -> Stage III-IV Metastatic):
 *           Neo-angiogenesis opens vascular/lymphatic escape routes; survival drops sharply while metastasis rises.
 */
export function evaluateSurvivalAtProgression(progressionScore: number): {
  fiveYearSurvivalPct: number;
  metastasisRiskPct: number;
} {
  const x = clamp(progressionScore, 0, 100);
  if (x <= 42) {
    // Intact basement membrane plateau: CIS / pre-invasive lesions are nearly 100% curable when excised cleanly
    const frac = x / 42;
    const survival = 99 - frac * 3.5; // 99% -> 95.5%
    const met = frac * 1.5; // ~0 - 1.5%
    return {
      fiveYearSurvivalPct: Math.round(survival),
      metastasisRiskPct: Math.round(met),
    };
  }
  // Post-breach invasive & metastatic drop (x in 42..100)
  const inv = (x - 42) / 58; // 0..1
  const survival = 95.5 - Math.pow(inv, 1.38) * 77.5; // 95.5% -> 18%
  const met = 1.5 + Math.pow(inv, 1.25) * 91.5; // 1.5% -> 93%
  return {
    fiveYearSurvivalPct: Math.round(clamp(survival, 16, 99)),
    metastasisRiskPct: Math.round(clamp(met, 0, 95)),
  };
}

/**
 * Generates the histological progression vs. 5-year survival & metastasis risk curve (0..100)
 * with the critical Basement Membrane Breach threshold marked at progressionScore = 42.
 */
export function computeTumorProgressionCurve(): TumorProgressionPoint[] {
  const pts: TumorProgressionPoint[] = [];
  for (let s = 0; s <= 100; s += 4) {
    const { fiveYearSurvivalPct, metastasisRiskPct } = evaluateSurvivalAtProgression(s);
    pts.push({
      progressionScore: s,
      fiveYearSurvivalPct,
      metastasisRiskPct,
    });
  }
  return pts;
}

/**
 * Educational lumped-parameter carcinogenesis & tumor-microenvironment model grounded in:
 * - Multi-step epithelial carcinogenesis & p53 / Rb tumor-suppressor cell-cycle arrest
 * - Histological Basement Membrane (Type IV Collagen) as the defining boundary between
 *   Carcinoma in Situ (Stage 0) and Invasive Malignancy (MMP protease degradation)
 * - VEGF-mediated Tumor Angiogenesis & Vascular/Lymphatic Intravasation
 * - PD-1 / PD-L1 Immune Checkpoint Evasion of CD8+ Cytotoxic T-Lymphocytes
 * References: Hanahan & Weinberg (Hallmarks of Cancer, Cell), Robbins & Cotran Pathologic Basis of Disease,
 * and USPSTF / NCCN / Chinese National Cancer Center Evidence-Based Early Screening Guidelines.
 */
export function simulateTumor(params: TumorParams): TumorOutput {
  const mut = clamp(params.mutationLoadPct, 0, 100);
  const mmp = clamp(params.mmpInvasionPct, 0, 100);
  const pdl1 = clamp(params.pdl1EscapePct, 0, 100);

  // Basement membrane remains essentially intact until MMP protease load exceeds threshold (~14%)
  // and mutated epithelial clones exist to secrete it
  const effectiveMmp = mmp * (0.35 + 0.65 * clamp(mut / 45, 0, 1));
  const breachFrac = clamp((effectiveMmp - 10) / 76, 0, 1);
  const basementMembraneIntegrityPct = Math.round(clamp(100 - breachFrac * 96, 4, 100));

  // VEGF angiogenesis rises once atypical cluster thickens (hypoxia) & especially after MMP stromal entry
  const hypoxiaDrive = clamp((mut - 30) / 70, 0, 1) * 26;
  const stromalVegfDrive = breachFrac * 74;
  const angiogenesisIndex = Math.round(clamp(hypoxiaDrive + stromalVegfDrive, 0, 100));

  // Effective CD8+ T-cell immune surveillance clearance:
  // High PD-L1 camouflage + hypoxic hostile stroma suppress T-cell killing
  const immuneClearancePct = Math.round(
    clamp(96 - pdl1 * 0.76 - breachFrac * 14, 6, 98)
  );

  // Composite histological progression score (0..100):
  // - Intact basement membrane (breachFrac <= 0.08): stays strictly within 0..42 (Normal -> CIS)
  // - Breached basement membrane: climbs from 43..100 driven by invasion depth, angiogenesis & immune escape
  let progressionScore: number;
  if (breachFrac <= 0.06) {
    progressionScore = clamp((mut / 100) * 39 + breachFrac * 45, 0, 42);
  } else {
    const invCore = breachFrac * 44;
    const escapeAmp = (pdl1 / 100) * 10 + (angiogenesisIndex / 100) * 6;
    progressionScore = clamp(42 + invCore + escapeAmp, 43, 100);
  }

  const { fiveYearSurvivalPct, metastasisRiskPct } =
    evaluateSurvivalAtProgression(progressionScore);

  // Visual 3D animation parameters for OrganViewport.tsx
  const atypiaVisualScale = Number(clamp(0.56 + (mut / 100) * 0.62, 0.56, 1.2).toFixed(2));
  const invasionVisualDepth = Number(clamp(breachFrac, 0, 1).toFixed(2));

  let stateId: TumorStateId = 'normal_epithelium';
  let severity: SeverityLevel = 'normal';

  if (breachFrac >= 0.55 || (breachFrac >= 0.35 && pdl1 >= 65)) {
    stateId = 'metastatic_advanced';
    severity = 'urgent';
  } else if (breachFrac >= 0.12) {
    stateId = 'early_invasive';
    severity = 'warning';
  } else if (mut >= 32) {
    stateId = 'carcinoma_in_situ';
    severity = 'caution';
  }

  return {
    basementMembraneIntegrityPct,
    fiveYearSurvivalPct,
    angiogenesisIndex,
    immuneClearancePct,
    metastasisRiskPct,
    progressionScore: Math.round(progressionScore),
    atypiaVisualScale,
    invasionVisualDepth,
    stateId,
    severity,
  };
}
