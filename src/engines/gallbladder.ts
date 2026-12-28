import type { SeverityLevel } from './alveolus';

export interface GallbladderParams {
  /** Fasting interval since last fat-containing meal (2 - 24 h), normal 4 - 8 h (>12-16 h causes stasis & CSI supersaturation) */
  fastingHours: number;
  /** Dietary fat load of current/upcoming meal (0 - 75 g), normal balanced meal 12 - 25 g; 0 g = zero-fat diet, >50 g = greasy feast */
  mealFatGrams: number;
  /** Pre-existing cholesterol crystal / gallstone burden in gallbladder (0 - 100%), normal <15% */
  stoneBurdenPct: number;
}

export type GallbladderStateId =
  | 'normal_emptying'
  | 'bile_stasis_crystals'
  | 'biliary_colic'
  | 'acute_cholangitis';

export type GallbladderPresetId =
  | 'normal'
  | 'fasting_sludge'
  | 'biliary_colic'
  | 'acute_cholangitis';

export interface GallbladderOutput {
  /** Bile concentration factor achieved by mucosal Na+/H2O reabsorption (2.5 - 11.8×), physiological 5 - 10× */
  concentrationFold: number;
  /** Duodenal I-cell Cholecystokinin (CCK) contraction signal intensity (0 - 100%) */
  cckSignalPct: number;
  /** Cholesterol Saturation Index (CSI): <0.95 undersaturated clear bile; >1.05 supersaturated crystal precipitation zone */
  csiIndex: number;
  /** Effective gallbladder ejection fraction (%) — drops dramatically if a stone impacts the cystic neck! */
  ejectionFractionPct: number;
  /** Intraluminal gallbladder pressure (mmHg): baseline ~10-16, mild contraction ~22-30, neck impaction colic >45-85 mmHg */
  intraluminalPressureMmHg: number;
  /** Estimated dominant cholesterol gallstone diameter (0 - 18.0 mm) */
  stoneSizeMm: number;
  /** Normalized 0..1 degree of stone wedging into Hartmann's pouch / cystic duct neck (drives 3D impaction animation) */
  neckImpactionProgress: number;
  /** Normalized 0..1 risk of ascending bacterial cholangitis / Charcot triad */
  cholangitisRisk: number;
  /** Normalized 0..1 gallbladder residual bile fill level */
  bileFillLevel: number;
  stateId: GallbladderStateId;
  severity: SeverityLevel;
}

export interface GallbladderCurvePoint {
  fastingHours: number;
  csiIndex: number;
  concentrationFold: number;
}

export const DEFAULT_GALLBLADDER_PARAMS: GallbladderParams = {
  fastingHours: 6,
  mealFatGrams: 18,
  stoneBurdenPct: 8,
};

export interface GallbladderPreset {
  id: GallbladderPresetId;
  params: GallbladderParams;
}

export const GALLBLADDER_PRESETS: GallbladderPreset[] = [
  {
    id: 'normal',
    params: { fastingHours: 6, mealFatGrams: 18, stoneBurdenPct: 8 },
  },
  {
    id: 'fasting_sludge',
    params: { fastingHours: 18, mealFatGrams: 2, stoneBurdenPct: 50 },
  },
  {
    id: 'biliary_colic',
    params: { fastingHours: 14, mealFatGrams: 64, stoneBurdenPct: 78 },
  },
  {
    id: 'acute_cholangitis',
    params: { fastingHours: 20, mealFatGrams: 72, stoneBurdenPct: 96 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Computes bile concentration fold (water reabsorption by gallbladder mucosa) as a function of fasting hours.
 * Normal 4-8 h -> 5.0-7.4x; prolonged overnight/skipped-breakfast fasting >12-16 h -> 9.2-11.6x hyperconcentration.
 */
export function computeConcentrationFromFasting(fastingHours: number): number {
  const h = clamp(fastingHours, 2, 24);
  const fold = 2.6 + 9.2 * (1 - Math.exp(-h / 8.8));
  return clamp(fold, 2.5, 11.8);
}

/**
 * Computes Cholesterol Saturation Index (CSI) from fasting stasis and zero-fat emptying deficit.
 * CSI = 1.0 marks the Admirand-Small micellar solubility boundary above which cholesterol monohydrate crystals precipitate!
 */
export function computeCsiFromFasting(fastingHours: number, mealFatGrams: number): number {
  const h = clamp(fastingHours, 2, 24);
  const fat = clamp(mealFatGrams, 0, 75);
  // Zero-fat diet (<6 g) prevents CCK cycling and shifts baseline lithogenicity slightly upward
  const zeroFatPenalty = fat < 8 ? ((8 - fat) / 8) * 0.14 : 0;
  // Smooth nonlinear climb crossing CSI = 1.00 around 11.5-12.5 h of fasting
  const baseCsi = 0.66 + 0.028 * h + Math.max(0, h - 10) * 0.032;
  return clamp(baseCsi + zeroFatPenalty, 0.65, 1.85);
}

/**
 * Generates the Fasting Duration vs. Cholesterol Saturation Index (CSI) curve
 * across 2..24 hours for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeGallbladderSaturationCurve(mealFatGrams: number): GallbladderCurvePoint[] {
  const points: GallbladderCurvePoint[] = [];
  for (let h = 2; h <= 24; h += 2) {
    points.push({
      fastingHours: h,
      csiIndex: Number(computeCsiFromFasting(h, mealFatGrams).toFixed(2)),
      concentrationFold: Number(computeConcentrationFromFasting(h).toFixed(1)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Hepatic Bile Secretion & Gallbladder Mucosal Na+/H2O Concentration (5–10×)
 * - Duodenal I-Cell CCK Release, Gallbladder Contraction & Sphincter of Oddi Relaxation
 * - Admirand–Small Cholesterol Micellar Solubility (CSI > 1.0 Supersaturation & Nucleation)
 * - Cystic Duct Neck Impaction, Intraluminal Wall-Tension Biliary Colic (Murphy Sign) & Acute Suppurative Cholangitis (Charcot Triad)
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 65) & Tokyo Guidelines (TG18) for Acute Cholecystitis/Cholangitis.
 */
export function simulateGallbladder(params: GallbladderParams): GallbladderOutput {
  const fastingHours = clamp(params.fastingHours, 2, 24);
  const mealFatGrams = clamp(params.mealFatGrams, 0, 75);
  const stoneBurdenPct = clamp(params.stoneBurdenPct, 0, 100);

  const concentrationFold = computeConcentrationFromFasting(fastingHours);
  const csiIndex = computeCsiFromFasting(fastingHours, mealFatGrams);

  // Duodenal CCK hormonal drive: flat near zero for zero-fat diets, rises briskly 10-30g, saturates near 95% on greasy feasts
  const cckSignalPct = clamp(
    5 + 93 * (1 - Math.exp(-Math.pow(mealFatGrams / 24, 1.25))),
    4,
    98
  );

  // Stone diameter grows with chronic stone burden + current supersaturation stasis
  const effectiveStoneSeed = clamp(
    stoneBurdenPct * 0.88 + Math.max(0, csiIndex - 1.0) * 28,
    0,
    100
  );
  const stoneSizeMm =
    effectiveStoneSeed < 12
      ? Number((effectiveStoneSeed * 0.08).toFixed(1))
      : Number(clamp(1.2 + ((effectiveStoneSeed - 12) / 88) * 16.8, 1.2, 18.0).toFixed(1));

  // Neck impaction occurs when appreciable stones (>38% burden) are driven toward the narrow cystic neck by strong CCK contraction (>45%)
  const stoneReady = clamp((stoneBurdenPct - 35) / 55, 0, 1);
  const cckPush = clamp((cckSignalPct - 35) / 55, 0, 1);
  const neckImpactionProgress = clamp(
    stoneReady * (0.22 + 0.78 * cckPush) + (stoneBurdenPct >= 88 && fastingHours >= 16 ? 0.25 : 0),
    0,
    1
  );

  // Physiological emptying vs. obstructed outlet
  const idealEf = clamp(cckSignalPct * 0.76, 5, 76);
  const outletBlock = Math.pow(neckImpactionProgress, 1.35);
  const ejectionFractionPct = Math.round(clamp(idealEf * (1 - 0.88 * outletBlock), 4, 76));

  // Intraluminal pressure: baseline 12 mmHg + mild stasis distension + isometric contraction against impacted stone!
  const stasisDistension = clamp((fastingHours - 8) / 16, 0, 1) * 8;
  const openContractionPressure = (cckSignalPct / 100) * 12 * (1 - outletBlock);
  const obstructedSpasmPressure = (cckSignalPct / 100) * 62 * outletBlock + (stoneBurdenPct > 85 ? 10 * outletBlock : 0);
  const intraluminalPressureMmHg = Math.round(
    clamp(11 + stasisDistension + openContractionPressure + obstructedSpasmPressure, 10, 92)
  );

  // Ascending bacterial cholangitis / Charcot triad risk when sustained impaction & high pressure persist with stasis
  const cholangitisRisk = clamp(
    ((intraluminalPressureMmHg - 48) / 38) * 0.65 +
      ((stoneBurdenPct - 75) / 25) * 0.20 +
      ((fastingHours - 14) / 10) * 0.20,
    0,
    1
  );

  // Residual bile fill level inside cutaway lumen (full & swollen during stasis/impaction; sleeker after healthy emptying)
  const bileFillLevel = clamp(
    0.58 + clamp((fastingHours - 6) / 18, 0, 1) * 0.28 - (ejectionFractionPct / 100) * 0.42 + outletBlock * 0.22,
    0.26,
    1.0
  );

  let stateId: GallbladderStateId = 'normal_emptying';
  let severity: SeverityLevel = 'normal';

  if (
    (intraluminalPressureMmHg >= 68 && stoneBurdenPct >= 84 && fastingHours >= 16) ||
    cholangitisRisk >= 0.72
  ) {
    stateId = 'acute_cholangitis';
    severity = 'urgent';
  } else if (intraluminalPressureMmHg >= 38 || neckImpactionProgress >= 0.52) {
    stateId = 'biliary_colic';
    severity = intraluminalPressureMmHg >= 56 ? 'warning' : 'caution';
  } else if (csiIndex >= 1.04 || stoneBurdenPct >= 34 || fastingHours >= 13) {
    stateId = 'bile_stasis_crystals';
    severity = csiIndex >= 1.28 || stoneBurdenPct >= 55 ? 'warning' : 'caution';
  }

  return {
    concentrationFold: Number(concentrationFold.toFixed(1)),
    cckSignalPct: Math.round(cckSignalPct),
    csiIndex: Number(csiIndex.toFixed(2)),
    ejectionFractionPct,
    intraluminalPressureMmHg,
    stoneSizeMm,
    neckImpactionProgress: Number(neckImpactionProgress.toFixed(2)),
    cholangitisRisk: Number(cholangitisRisk.toFixed(2)),
    bileFillLevel: Number(bileFillLevel.toFixed(2)),
    stateId,
    severity,
  };
}
