import type { SeverityLevel } from './alveolus';

export type StomachPosture = 'upright' | 'left_side' | 'flat_right';

export interface StomachParams {
  /** Gastric acid secretion / fasting acidity index (1 - 10), normal ~4.0 */
  acidLoad: number;
  /** Lower esophageal sphincter (LES) resting pressure (5 - 30 mmHg), normal ~20 mmHg */
  lesTone: number;
  /** Mucus-bicarbonate & prostaglandin barrier integrity (15 - 100%), normal ~92% */
  mucosaBarrier: number;
  /** Body posture governing hydrostatic acid contact with the cardia/LES */
  posture: StomachPosture;
}

export type StomachStateId =
  | 'normal'
  | 'acid_reflux'
  | 'nsaid_erosion'
  | 'combined_ulcer_risk'
  | 'mild_dyspepsia';

export interface StomachOutput {
  /** Luminal gastric pH (1.2 - 4.5); lower values denote stronger HCl acidity */
  gastricPh: number;
  /** Estimated gastroesophageal acid reflux risk (0 - 100%) */
  refluxRiskPct: number;
  /** Estimated gastric mucosal erosion / injury risk (0 - 100%) */
  mucosaInjuryRiskPct: number;
  /** Net mucosal defense minus acid/pepsin aggression (-100 to +100) */
  netBarrierBalance: number;
  /** Normalized LES sphincter closure factor (0.15 - 1.0) for 3D animation */
  lesClosureRatio: number;
  /** Normalized gastric acid pool height (0.25 - 1.0) for 3D animation */
  acidPoolLevel: number;
  /** Normalized mucus-bicarbonate gel thickness (0.15 - 1.0) for 3D animation */
  mucusThicknessRatio: number;
  /** Hydrostatic gravity exposure on the LES (0.18 upright, 0.30 left_side, 1.0 flat_right) */
  postureGravityFactor: number;
  stateId: StomachStateId;
  severity: SeverityLevel;
}

export const DEFAULT_STOMACH_PARAMS: StomachParams = {
  acidLoad: 4.0,
  lesTone: 20,
  mucosaBarrier: 92,
  posture: 'upright',
};

export type StomachPresetId = 'normal' | 'night_reflux' | 'nsaid_empty' | 'left_side_relief';

export interface StomachPreset {
  id: StomachPresetId;
  params: StomachParams;
}

export const STOMACH_PRESETS: StomachPreset[] = [
  {
    id: 'normal',
    params: { acidLoad: 4.0, lesTone: 20, mucosaBarrier: 92, posture: 'upright' },
  },
  {
    id: 'night_reflux',
    params: { acidLoad: 7.4, lesTone: 9, mucosaBarrier: 84, posture: 'flat_right' },
  },
  {
    id: 'nsaid_empty',
    params: { acidLoad: 7.6, lesTone: 19, mucosaBarrier: 32, posture: 'upright' },
  },
  {
    id: 'left_side_relief',
    params: { acidLoad: 7.4, lesTone: 9, mucosaBarrier: 84, posture: 'left_side' },
  },
];

const POSTURE_GRAVITY_FACTOR: Record<StomachPosture, number> = {
  upright: 0.18,
  left_side: 0.3,
  flat_right: 1.0,
};

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Computes reflux risk percentage for a given parameter set and posture.
 * Useful for live posture comparison charts (upright vs left-lateral vs flat/right-lateral).
 */
export function computeRefluxRiskForPosture(
  acidLoad: number,
  lesTone: number,
  posture: StomachPosture
): number {
  const acidNorm = clamp((acidLoad - 1) / 9, 0, 1);
  const lesVulnerability = clamp((22 - lesTone) / 17, 0, 1);
  const lesTerm = Math.pow(lesVulnerability, 1.15);
  const postureHydrostatic = POSTURE_GRAVITY_FACTOR[posture];

  // Left-lateral decubitus places the gastric fundus below the cardia, trapping acid in the greater curvature pocket;
  // flat supine or right-lateral decubitus immerses the gastroesophageal junction directly against the acid pool.
  const postureExposure = 0.12 + 0.88 * postureHydrostatic;
  const sphincterPass = 0.18 + 0.82 * lesTerm;
  const acidDrive = 0.45 + 0.55 * acidNorm;

  return Math.round(clamp(postureExposure * sphincterPass * acidDrive * 115, 0, 100));
}

export function computeRefluxByPosture(params: StomachParams): Record<StomachPosture, number> {
  return {
    upright: computeRefluxRiskForPosture(params.acidLoad, params.lesTone, 'upright'),
    left_side: computeRefluxRiskForPosture(params.acidLoad, params.lesTone, 'left_side'),
    flat_right: computeRefluxRiskForPosture(params.acidLoad, params.lesTone, 'flat_right'),
  };
}

/**
 * Educational lumped-parameter model grounded in:
 * - Lower Esophageal Sphincter (LES) Anti-Reflux Barrier & Gravity/Fundus Hydrostatics
 * - Gastric Mucus-Bicarbonate Gel Barrier & Prostaglandin (COX-1) Cytoprotection
 * - Aggressive (HCl / Pepsin) vs Defensive (Mucus / HCO3- / Blood Flow) Mucosal Balance
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 64-66) & PMPH Physiology.
 */
export function simulateStomach(params: StomachParams): StomachOutput {
  const acidLoad = clamp(params.acidLoad, 1, 10);
  const lesTone = clamp(params.lesTone, 5, 30);
  const mucosaBarrier = clamp(params.mucosaBarrier, 15, 100);
  const posture: StomachPosture = params.posture;

  const acidNorm = (acidLoad - 1) / 9;

  // Luminal pH: ~4.4 when low/buffered, ~2.7 normal baseline, ~1.5 during fasting acid surge, floor ~1.2
  const gastricPh = Number(clamp(1.2 + 3.2 * Math.pow(1 - acidNorm, 1.8), 1.2, 4.5).toFixed(1));

  // Reflux risk driven by LES tone, intragastric acid load, and anatomical gravity posture
  const refluxRiskPct = computeRefluxRiskForPosture(acidLoad, lesTone, posture);

  // Shay balance: mucosal defense vs luminal H+/pepsin attack
  const defenseScore = mucosaBarrier;
  const attackScore = 12 + acidNorm * 83;
  const netBarrierBalance = Math.round(clamp(defenseScore - attackScore, -100, 100));

  // Non-linear H+ back-diffusion when mucus-bicarbonate gel is depleted (e.g. NSAID COX-1 inhibition)
  const barrierDeficit = clamp((100 - mucosaBarrier) / 85, 0, 1);
  const acidAggression = 0.25 + 0.75 * acidNorm;
  const mucosaInjuryRiskPct = Math.round(
    clamp(100 * (0.08 * acidNorm + 0.92 * Math.pow(barrierDeficit, 1.05) * acidAggression), 0, 100)
  );

  // Normalized visual telemetry ratios for Three.js scene animation
  const lesClosureRatio = Number(clamp(0.15 + ((lesTone - 5) / 25) * 0.85, 0.15, 1.0).toFixed(2));
  const acidPoolLevel = Number(clamp(0.28 + acidNorm * 0.72, 0.25, 1.0).toFixed(2));
  const mucusThicknessRatio = Number(clamp(mucosaBarrier / 100, 0.15, 1.0).toFixed(2));
  const postureGravityFactor = POSTURE_GRAVITY_FACTOR[posture];

  let stateId: StomachStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (refluxRiskPct >= 52 && mucosaInjuryRiskPct >= 50) {
    stateId = 'combined_ulcer_risk';
    severity = 'urgent';
  } else if (mucosaInjuryRiskPct >= 48) {
    stateId = 'nsaid_erosion';
    severity = mucosaInjuryRiskPct >= 72 ? 'urgent' : 'warning';
  } else if (refluxRiskPct >= 50) {
    stateId = 'acid_reflux';
    severity = refluxRiskPct >= 78 ? 'urgent' : 'warning';
  } else if (refluxRiskPct >= 24 || mucosaInjuryRiskPct >= 24 || gastricPh < 1.9) {
    stateId = 'mild_dyspepsia';
    severity = 'caution';
  }

  return {
    gastricPh,
    refluxRiskPct,
    mucosaInjuryRiskPct,
    netBarrierBalance,
    lesClosureRatio,
    acidPoolLevel,
    mucusThicknessRatio,
    postureGravityFactor,
    stateId,
    severity,
  };
}
