import type { SeverityLevel } from './alveolus';

export interface ThyroidParams {
  /** Intrinsic thyroid follicular secretory drive (5 - 100%), normal 50% (<32% Hashimoto/hypo; >68% Graves/hyper) */
  follicleDrivePct: number;
  /** Dietary iodine substrate availability (15 - 150%), normal 100% (<45% impairs T4 synthesis & drives goiter) */
  iodineSupplyPct: number;
  /** Sympathetic stress / acute infection trigger (0 - 100%), normal 15% (high stress in hyperthyroidism triggers storm) */
  sympatheticStressPct: number;
}

export type ThyroidStateId =
  | 'euthyroid'
  | 'hypothyroid'
  | 'hyperthyroid'
  | 'thyroid_storm';

export type ThyroidPresetId =
  | 'normal'
  | 'hypothyroidism'
  | 'hyperthyroidism'
  | 'thyroid_storm';

export interface ThyroidOutput {
  /** Free thyroxine FT4 (pmol/L), normal clinical reference 12.0 - 22.0 pmol/L */
  ft4PmolL: number;
  /** Free triiodothyronine FT3 (pmol/L), normal clinical reference 3.1 - 6.8 pmol/L */
  ft3PmolL: number;
  /** Pituitary thyroid-stimulating hormone TSH (mIU/L), normal 0.40 - 4.20 mIU/L (log-linear inverse of FT4!) */
  tshMIUL: number;
  /** Basal Metabolic Rate deviation from baseline (-38% to +82%), normal -10% to +10% */
  bmrDeltaPct: number;
  /** Resting heart rate driven by T3 beta-1 receptor upregulation + sympathetic tone (50 - 172 bpm) */
  restingHrBpm: number;
  /** Visual thyroid gland volume multiplier (0.82 - 1.38): enlarges in Graves hyperstimulation or iodine-deficient high-TSH goiter */
  goiterScale: number;
  /** Colloid fullness in follicle lumen (0.18 - 1.0): rapidly depleted/resorbed in hyperthyroidism */
  colloidReserve: number;
  stateId: ThyroidStateId;
  severity: SeverityLevel;
}

export interface ThyroidFeedbackPoint {
  ft4PmolL: number;
  tshMIUL: number;
  bmrDeltaPct: number;
}

export const DEFAULT_THYROID_PARAMS: ThyroidParams = {
  follicleDrivePct: 50,
  iodineSupplyPct: 100,
  sympatheticStressPct: 15,
};

export interface ThyroidPreset {
  id: ThyroidPresetId;
  params: ThyroidParams;
}

export const THYROID_PRESETS: ThyroidPreset[] = [
  {
    id: 'normal',
    params: { follicleDrivePct: 50, iodineSupplyPct: 100, sympatheticStressPct: 15 },
  },
  {
    id: 'hypothyroidism',
    params: { follicleDrivePct: 18, iodineSupplyPct: 85, sympatheticStressPct: 10 },
  },
  {
    id: 'hyperthyroidism',
    params: { follicleDrivePct: 84, iodineSupplyPct: 105, sympatheticStressPct: 35 },
  },
  {
    id: 'thyroid_storm',
    params: { follicleDrivePct: 96, iodineSupplyPct: 115, sympatheticStressPct: 92 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Classic log-linear inverse pituitary TSH feedback law:
 *   log10(TSH) ≈ 0.27 - 0.145 * (FT4 - 16.5)
 * At FT4 = 16.5 pmol/L -> TSH ≈ 1.86 mIU/L (euthyroid midpoint)
 * At FT4 = 8.0 pmol/L  -> TSH ≈ 31.8 mIU/L (hypothyroid pituitary alarm surge!)
 * At FT4 = 32.0 pmol/L -> TSH ≈ 0.01 mIU/L (hyperthyroid complete pituitary suppression!)
 */
export function computePituitaryTshFromFt4(ft4PmolL: number): number {
  const log10Tsh = 0.27 - 0.145 * (ft4PmolL - 16.5);
  return clamp(Math.pow(10, log10Tsh), 0.01, 95.0);
}

function computeThyroidCore(
  follicleDrivePct: number,
  iodineSupplyPct: number,
  sympatheticStressPct: number
) {
  const drive = clamp(follicleDrivePct, 5, 100);
  const iodine = clamp(iodineSupplyPct, 15, 150);
  const stress = clamp(sympatheticStressPct, 0, 100);

  // Iodine substrate efficiency: plateau near 1.0 around 70-130%; drops steeply below 55% (endemic deficiency);
  // slight Wolff-Chaikoff damping or excess-iodine nudge at extreme >135%
  let iodineFactor = 1.0;
  if (iodine < 75) {
    iodineFactor = 0.36 + 0.64 * Math.pow(clamp((iodine - 15) / 60, 0, 1), 0.85);
  } else if (iodine > 125) {
    iodineFactor = 1.0 + ((iodine - 125) / 25) * 0.06;
  }

  // Piece-wise physiological FT4 synthesis curve:
  // drive 50 -> 16.5 pmol/L; drive 18 -> ~7.6 pmol/L; drive 84 -> ~35.0 pmol/L; drive 96 -> ~46.5 pmol/L
  let baseFt4: number;
  if (drive <= 50) {
    baseFt4 = 4.5 + ((drive - 5) / 45) * 12.0;
  } else {
    const excess = (drive - 50) / 50; // 0..1
    baseFt4 = 16.5 + excess * 22.0 + Math.pow(excess, 2.2) * 11.5;
  }

  // Acute stress/infection releases extra hormone & accelerates T4->T3 peripheral conversion in hyperthyroid states
  const stressHormoneBoost = drive > 65 ? ((stress - 15) / 85) * 3.8 * ((drive - 65) / 35) : 0;
  const ft4PmolL = clamp(baseFt4 * iodineFactor + Math.max(0, stressHormoneBoost), 4.2, 52.0);

  // Active T3 roughly scales with FT4, with accelerated peripheral conversion in hyperthyroidism
  const t3Ratio = ft4PmolL > 22 ? 0.335 : 0.295;
  const ft3PmolL = clamp(ft4PmolL * t3Ratio + (ft4PmolL > 26 ? (ft4PmolL - 26) * 0.08 : 0), 1.4, 21.0);

  // Pituitary TSH responds inversely on a log-linear scale to circulating FT4
  const tshMIUL = computePituitaryTshFromFt4(ft4PmolL);

  // Basal Metabolic Rate (BMR %) driven by nuclear T3 activation of mitochondria & Na+/K+-ATPase
  const t4Diff = ft4PmolL - 16.5;
  let bmrDeltaPct: number;
  if (t4Diff < 0) {
    bmrDeltaPct = (t4Diff / 12.0) * 34.0;
  } else {
    bmrDeltaPct = (t4Diff / 24.0) * 52.0 + (stress > 45 && ft4PmolL > 28 ? ((stress - 45) / 55) * 16.0 : 0);
  }
  bmrDeltaPct = clamp(bmrDeltaPct, -38, 82);

  // Resting heart rate: T3 upregulates myocardial beta-1 adrenergic receptors, amplifying catecholamine sensitivity
  const betaSens = clamp(0.62 + (ft4PmolL / 16.5) * 0.38, 0.55, 2.15);
  const baseHr = 72 + bmrDeltaPct * 0.88 + (stress - 15) * 0.26 * betaSens;
  const restingHrBpm = Math.round(clamp(baseHr, 50, 172));

  // Gland hypertrophy / Goiter scale:
  // - Hyperstimulation (Graves TRAb, drive > 62) enlarges gland
  // - Iodine deficiency (iodine < 60) spikes TSH which drives compensatory follicular hyperplasia (endemic goiter)
  // - Severe destructive hypothyroidism with adequate iodine slightly shrinks/atrophies the gland
  const hyperGoiter = drive > 60 ? ((drive - 60) / 40) * 0.28 : 0;
  const iodineGoiter = iodine < 65 && tshMIUL > 5 ? clamp((65 - iodine) / 50, 0, 1) * 0.26 : 0;
  const hypoAtrophy = drive < 35 && iodine >= 65 ? -((35 - drive) / 30) * 0.14 : 0;
  const goiterScale = clamp(1.0 + hyperGoiter + iodineGoiter + hypoAtrophy, 0.84, 1.36);

  // Colloid reserve inside follicle lumen: high drive rapidly resorbs colloid into bloodstream
  const colloidReserve = clamp(1.0 - Math.max(0, (drive - 45) / 55) * 0.62 - (iodine < 50 ? (50 - iodine) / 70 * 0.25 : 0), 0.24, 1.0);

  return {
    ft4PmolL,
    ft3PmolL,
    tshMIUL,
    bmrDeltaPct,
    restingHrBpm,
    goiterScale,
    colloidReserve,
    stress,
  };
}

/**
 * Generates the HPT-Axis FT4 vs. TSH inverse log-linear negative-feedback curve
 * across FT4 = 4..48 pmol/L for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeThyroidFeedbackCurve(): ThyroidFeedbackPoint[] {
  const points: ThyroidFeedbackPoint[] = [];
  for (let ft4 = 4; ft4 <= 48; ft4 += 2) {
    const tsh = computePituitaryTshFromFt4(ft4);
    const diff = ft4 - 16.5;
    const bmr = diff < 0 ? (diff / 12.0) * 34.0 : (diff / 24.0) * 52.0;
    points.push({
      ft4PmolL: ft4,
      tshMIUL: Number(tsh.toFixed(2)),
      bmrDeltaPct: Math.round(clamp(bmr, -38, 76)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Hypothalamic-Pituitary-Thyroid (HPT) Log-Linear Negative Feedback Axis
 * - Thyroid Hormone (T3/T4) Nuclear Transcription, BMR & Myocardial Beta-1 Receptor Upregulation
 * - Clinical Thyroid Panel Interpretation (Why High TSH = Hypothyroidism & Suppressed TSH = Hyperthyroidism)
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 77) & ATA Thyroid Disease Guidelines.
 */
export function simulateThyroid(params: ThyroidParams): ThyroidOutput {
  const c = computeThyroidCore(
    params.follicleDrivePct,
    params.iodineSupplyPct,
    params.sympatheticStressPct
  );

  let stateId: ThyroidStateId = 'euthyroid';
  let severity: SeverityLevel = 'normal';

  if ((c.ft4PmolL >= 36 && c.stress >= 68) || c.restingHrBpm >= 140 || c.bmrDeltaPct >= 62) {
    stateId = 'thyroid_storm';
    severity = 'urgent';
  } else if (c.ft4PmolL > 22.5 || c.tshMIUL < 0.35) {
    stateId = 'hyperthyroid';
    severity = c.ft4PmolL >= 32 || c.restingHrBpm >= 115 ? 'warning' : 'caution';
  } else if (c.ft4PmolL < 12.0 || c.tshMIUL > 4.5) {
    stateId = 'hypothyroid';
    severity = c.ft4PmolL <= 8.5 || c.tshMIUL >= 20 ? 'warning' : 'caution';
  }

  return {
    ft4PmolL: Number(c.ft4PmolL.toFixed(1)),
    ft3PmolL: Number(c.ft3PmolL.toFixed(1)),
    tshMIUL: c.tshMIUL >= 10 ? Number(c.tshMIUL.toFixed(1)) : Number(c.tshMIUL.toFixed(2)),
    bmrDeltaPct: Math.round(c.bmrDeltaPct),
    restingHrBpm: c.restingHrBpm,
    goiterScale: Number(c.goiterScale.toFixed(2)),
    colloidReserve: Number(c.colloidReserve.toFixed(2)),
    stateId,
    severity,
  };
}
