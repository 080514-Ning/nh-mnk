import type { SeverityLevel } from './alveolus';

export interface BladderParams {
  /** Daily fluid intake (0.5 - 3.5 L/day), normal 1.8 - 2.4 L/day; low intake concentrates urine and drives crystal supersaturation */
  dailyWaterL: number;
  /** Single-void holding duration & detrusor compliance load (1.0 - 8.5 h), normal 2.0 - 3.5 h; chronic over-distension impairs detrusor compliance & raises residual urine */
  holdingHours: number;
  /** Combined calcium oxalate supersaturation & ascending urethral bacterial load (0 - 100%), normal <15% */
  stoneUtiLoadPct: number;
}

export type BladderStateId =
  | 'normal_voiding'
  | 'concentrated_crystals'
  | 'acute_cystitis_spasm'
  | 'stone_obstruction_pyelo';

export type BladderPresetId =
  | 'normal'
  | 'low_water_crystals'
  | 'holding_uti'
  | 'stone_obstruction';

export interface BladderOutput {
  /** Urine osmolality (250 - 1180 mOsm/kg); normal hydrated range ~400-650 mOsm/kg */
  urineOsmolalityMosm: number;
  /** Current bladder filling volume (120 - 680 mL); first urge 150-250 mL, strong urge 350-450 mL, over-distension >500 mL */
  bladderVolumeMl: number;
  /** Intravesical pressure (6 - 58 cmH2O); Laplace compliance plateau stays 8-15 cmH2O before steep micturition threshold rise */
  intravesicalPressureCmH2O: number;
  /** Calcium oxalate relative supersaturation / crystallization index (0.45 - 2.40); >1.0 nucleation zone, >1.65 stone aggregation zone */
  oxalateSupersatIndex: number;
  /** Ascending urethral bacterial colonization & UTI / pyelonephritis risk (0 - 100%) */
  utiRiskPct: number;
  /** Estimated post-void residual urine volume (5 - 140 mL); physiological <15 mL */
  residualUrineMl: number;
  /** Normalized 0..1 bladder fluid fill level (drives Urine_Fluid_Pool height) */
  urineFillLevel: number;
  /** Normalized 0..1 urine concentration tint factor (0 = pale straw, 1 = deep amber) */
  urineConcentrationNorm: number;
  /** Normalized 0..1 calcium oxalate micro-crystal visibility/growth factor */
  crystalGrowthNorm: number;
  /** Normalized 0..1 calculus descent/impaction progress at internal urethral orifice */
  neckImpactionProgress: number;
  /** Normalized 0..1 ascending bacterial reflux intensity along trigone & ureters */
  ascendingUtiNorm: number;
  stateId: BladderStateId;
  severity: SeverityLevel;
}

export interface BladderCurvePoint {
  volumeMl: number;
  pressureCmH2O: number;
}

export interface BladderPreset {
  id: BladderPresetId;
  params: BladderParams;
}

export const DEFAULT_BLADDER_PARAMS: BladderParams = {
  dailyWaterL: 2.1,
  holdingHours: 2.5,
  stoneUtiLoadPct: 8,
};

export const BLADDER_PRESETS: BladderPreset[] = [
  {
    id: 'normal',
    params: { dailyWaterL: 2.1, holdingHours: 2.5, stoneUtiLoadPct: 8 },
  },
  {
    id: 'low_water_crystals',
    params: { dailyWaterL: 0.85, holdingHours: 4.0, stoneUtiLoadPct: 38 },
  },
  {
    id: 'holding_uti',
    params: { dailyWaterL: 1.15, holdingHours: 6.8, stoneUtiLoadPct: 72 },
  },
  {
    id: 'stone_obstruction',
    params: { dailyWaterL: 0.55, holdingHours: 7.8, stoneUtiLoadPct: 94 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Computes urine osmolality (mOsm/kg) from daily water intake (0.5 - 3.5 L/day).
 * Mirrors ADH-regulated medullary concentration: ~1150 mOsm/kg in dehydration vs. ~280 mOsm/kg in brisk diuresis.
 */
export function computeUrineOsmolality(dailyWaterL: number): number {
  const w = clamp(dailyWaterL, 0.5, 3.5);
  // Smooth ADH-regulated concentration curve: 0.5 L -> ~1170, 0.85 L -> ~950, 2.1 L -> ~485, 3.5 L -> ~265 mOsm/kg
  const rawOsm = 205 + 970 * Math.exp(-0.62 * (w - 0.5)) + 95 / (w + 0.35);
  return Math.round(clamp(rawOsm - 110, 250, 1180));
}

/**
 * Computes intravesical pressure (cmH2O) for a given bladder volume (mL) and chronic holding load (hours)
 * based on the classic Cystometrogram (Guyton & Hall Ch. 26):
 * - Phase Ia (0-50 mL): initial small rise to ~7-9 cmH2O
 * - Phase Ib (50-380 mL): flat Laplace compliance plateau (P = 2T/r, ~9-15 cmH2O)
 * - Phase II (>380-400 mL): steep rise as collagen stiffness & micturition reflex threshold are exceeded
 */
export function computeCystometrogramPressure(volumeMl: number, holdingHours: number): number {
  const v = clamp(volumeMl, 0, 680);
  const h = clamp(holdingHours, 1.0, 8.5);
  // Chronic over-holding (>4.5 h) induces detrusor stiffness / irritability, slightly lifting plateau & lowering steep-rise knee
  const chronicStrain = clamp((h - 4.0) / 4.5, 0, 1);
  const kneeMl = 395 - chronicStrain * 45;

  // Phase Ia: rapid initial baseline settling from 0 to ~8 cmH2O over first 60 mL
  const phaseIa = 7.8 * (1 - Math.exp(-v / 26));
  // Phase Ib: very gentle Laplace compliance plateau slope across 60..kneeMl
  const plateauSlope = 0.014 + chronicStrain * 0.011;
  const phaseIb = Math.max(0, v - 50) * plateauSlope;
  // Phase II: steep elastic & reflex wall tension climb beyond micturition threshold knee
  const overKnee = Math.max(0, v - kneeMl);
  const phaseII = 0.00058 * overKnee * overKnee * (1 + 0.35 * chronicStrain) + 0.038 * overKnee;

  return clamp(phaseIa + phaseIb + phaseII + chronicStrain * 2.2, 0, 58);
}

/**
 * Generates the classic Cystometrogram curve: Bladder Filling Volume (0 - 650 mL)
 * vs. Intravesical Pressure (cmH2O) for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeBladderComplianceCurve(holdingHours: number): BladderCurvePoint[] {
  const points: BladderCurvePoint[] = [];
  for (let vol = 0; vol <= 650; vol += 25) {
    points.push({
      volumeMl: vol,
      pressureCmH2O: Number(computeCystometrogramPressure(vol, holdingHours).toFixed(1)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Renal ADH Concentration & Urine Osmolality (250-1180 mOsm/kg)
 * - Bladder Cystometrogram, Laplace Wall Tension (P = 2T/r) & Micturition Reflex (Guyton & Hall Ch. 26 & 31)
 * - Calcium Oxalate Relative Supersaturation, Micro-crystal Nucleation & Outlet Calculus Impaction
 * - Voiding Washout Kinetics vs. Ascending Uropathogenic E. coli Colonization & Reflux Pyelonephritis
 */
export function simulateBladder(params: BladderParams): BladderOutput {
  const dailyWaterL = clamp(params.dailyWaterL, 0.5, 3.5);
  const holdingHours = clamp(params.holdingHours, 1.0, 8.5);
  const stoneUtiLoadPct = clamp(params.stoneUtiLoadPct, 0, 100);

  const urineOsmolalityMosm = computeUrineOsmolality(dailyWaterL);
  const osmNorm = clamp((urineOsmolalityMosm - 250) / (1180 - 250), 0, 1);

  // Hourly urine production rate (mL/h) scales with intake, with obligate minimum ~32 mL/h even in dehydration
  const hourlyOutputMl = clamp((dailyWaterL * 740) / 24 + 14, 34, 128);
  // Pre-void filling volume = hourly production * holdingHours + retained baseline/residual pool
  const holdNorm = clamp((holdingHours - 1.0) / 7.5, 0, 1);
  const loadNorm = stoneUtiLoadPct / 100;

  // Calcium oxalate relative supersaturation index (0.45 - 2.40):
  // Low water intake elevates solute concentration steeply; dietary oxalate/load + stasis amplify nucleation
  const oxalateSupersatIndex = clamp(
    0.45 + 0.96 * Math.pow(osmNorm, 1.15) + 0.76 * loadNorm + 0.16 * holdNorm,
    0.45,
    2.4
  );

  // Calculus neck impaction progress: requires high supersaturation (>1.65) + high stone burden (>70%)
  const satTrigger = clamp((oxalateSupersatIndex - 1.58) / 0.62, 0, 1);
  const burdenTrigger = clamp((stoneUtiLoadPct - 68) / 28, 0, 1);
  const neckImpactionProgress = clamp(
    satTrigger * burdenTrigger * (0.65 + 0.35 * holdNorm),
    0,
    1
  );

  // Post-void residual urine (5 - 140 mL): rises with detrusor over-stretch & outlet stone obstruction
  const stretchResidual = Math.pow(clamp((holdingHours - 3.2) / 5.3, 0, 1), 1.55) * 62;
  const obstructionResidual = neckImpactionProgress * 72;
  const residualUrineMl = Math.round(clamp(7 + stretchResidual + obstructionResidual, 5, 140));

  // Total bladder filling volume (120 - 680 mL): combines holding accumulation + residual retention
  // Note: during severe holding even with low water, chronic holding + retained residual drives volume >450-620 mL
  const rawVolume = hourlyOutputMl * holdingHours + residualUrineMl + holdNorm * 145;
  const bladderVolumeMl = Math.round(clamp(rawVolume, 120, 680));

  // Intravesical pressure from Cystometrogram + isometric spasm boost if calculus wedges into bladder neck
  const baseCmgPressure = computeCystometrogramPressure(bladderVolumeMl, holdingHours);
  const spasmBoost = neckImpactionProgress * 16 + clamp((stoneUtiLoadPct - 55) / 45, 0, 1) * holdNorm * 6;
  const intravesicalPressureCmH2O = Number(
    clamp(baseCmgPressure + spasmBoost, 6, 58).toFixed(1)
  );

  // Ascending bacterial colonization & UTI risk (0 - 100%):
  // Flush deficit (long holding + low water) allows exponential uropathogen doubling on bladder mucosa
  const flushDeficit = clamp(
    0.64 * clamp((holdingHours - 2.4) / 5.2, 0, 1) + 0.36 * osmNorm,
    0,
    1
  );
  const residualAmplifier = clamp((residualUrineMl - 12) / 100, 0, 1);
  const utiRiskPct = Math.round(
    clamp(
      4 + 48 * loadNorm * (0.42 + 0.58 * flushDeficit) + 34 * Math.pow(flushDeficit, 1.18) + 22 * residualAmplifier,
      0,
      100
    )
  );

  // 3D animation normalized drivers
  const urineFillLevel = Number(clamp((bladderVolumeMl - 100) / 580, 0.14, 1.0).toFixed(2));
  const urineConcentrationNorm = Number(osmNorm.toFixed(2));
  const crystalGrowthNorm = Number(clamp((oxalateSupersatIndex - 0.85) / 1.25, 0, 1).toFixed(2));
  const ascendingUtiNorm = Number(clamp((utiRiskPct - 25) / 70, 0, 1).toFixed(2));

  // 4-state physiological/pathological classification
  let stateId: BladderStateId = 'normal_voiding';
  let severity: SeverityLevel = 'normal';

  if (
    neckImpactionProgress >= 0.58 ||
    (oxalateSupersatIndex >= 1.78 && intravesicalPressureCmH2O >= 38) ||
    (utiRiskPct >= 84 && residualUrineMl >= 88)
  ) {
    stateId = 'stone_obstruction_pyelo';
    severity = 'urgent';
  } else if (
    utiRiskPct >= 56 ||
    (holdingHours >= 5.6 && stoneUtiLoadPct >= 48) ||
    intravesicalPressureCmH2O >= 28
  ) {
    stateId = 'acute_cystitis_spasm';
    severity = 'warning';
  } else if (
    oxalateSupersatIndex >= 1.05 ||
    urineOsmolalityMosm >= 760 ||
    holdingHours >= 4.2 ||
    stoneUtiLoadPct >= 28
  ) {
    stateId = 'concentrated_crystals';
    severity = 'caution';
  }

  return {
    urineOsmolalityMosm,
    bladderVolumeMl,
    intravesicalPressureCmH2O,
    oxalateSupersatIndex: Number(oxalateSupersatIndex.toFixed(2)),
    utiRiskPct,
    residualUrineMl,
    urineFillLevel,
    urineConcentrationNorm,
    crystalGrowthNorm,
    neckImpactionProgress: Number(neckImpactionProgress.toFixed(2)),
    ascendingUtiNorm,
    stateId,
    severity,
  };
}
