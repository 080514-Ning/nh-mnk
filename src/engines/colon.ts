import type { SeverityLevel } from './alveolus';

export interface ColonParams {
  /** Daily dietary fiber & prebiotic intake (5 - 45 g/d), default 28 g/d; feeds commensal microbiota to produce SCFA/butyrate */
  dietaryFiberGrams: number;
  /** Colonic motility / osmotic transit speed (15 - 100%), default 50% (<30% sluggish constipation; 45-60% normal; >78% diarrhea) */
  transitSpeedPct: number;
  /** Cumulative chronic mucosal inflammation / low-fiber / age-related adenoma polyp risk load (0 - 100%), default 15% */
  mucosaRiskLoadPct: number;
}

export type ColonStateId =
  | 'balanced_flora'
  | 'slow_constipation'
  | 'osmotic_diarrhea'
  | 'polyp_warning';

export type ColonPresetId =
  | 'high_fiber_balance'
  | 'sedentary_constipation'
  | 'acute_diarrhea'
  | 'adenoma_screening';

export interface ColonOutput {
  /** Daily colonic water reabsorbed out of ~1500 mL ileocecal chyme (mL/day): normal ~1350; >1460 dry constipation; <850 watery diarrhea */
  waterReabsorbedMl: number;
  /** Bristol Stool Form Scale (1.0 - 7.0): 1-2 hard constipation, 3.5-4.5 ideal soft-formed, 6-7 watery diarrhea */
  bristolScale: number;
  /** Luminal butyrate / short-chain fatty acid (SCFA) concentration (mM): normal 15-25 mM; drops <8 mM on low fiber */
  butyrateScfaMm: number;
  /** Whole-colon transit time (hours): normal 24-36 h; constipation >65 h; rapid diarrhea <10 h */
  transitHours: number;
  /** Composite adenoma / polyp screening priority score (0 - 100) */
  polypRiskScore: number;
  /** Dual-layer mucin & tight-junction epithelial barrier integrity (0 - 1) */
  barrierIntegrity: number;
  /** Normalized visual scale driver for 3D Polyp_Adenoma_Cluster (0 - 1) */
  polypScaleIndex: number;
  /** Normalized stool luminal hydration factor (0 - 1: 0 = dry hard pellets, 0.5 = ideal soft, 1 = watery liquid) */
  hydrationIndex: number;
  stateId: ColonStateId;
  severity: SeverityLevel;
}

export interface ColonAbsorptionCurvePoint {
  transitHours: number;
  waterReabsorbedMl: number;
  bristolScale: number;
  isOptimalWindow: boolean;
}

export const DEFAULT_COLON_PARAMS: ColonParams = {
  dietaryFiberGrams: 28,
  transitSpeedPct: 50,
  mucosaRiskLoadPct: 15,
};

export interface ColonPreset {
  id: ColonPresetId;
  params: ColonParams;
}

export const COLON_PRESETS: ColonPreset[] = [
  {
    id: 'high_fiber_balance',
    params: { dietaryFiberGrams: 30, transitSpeedPct: 52, mucosaRiskLoadPct: 12 },
  },
  {
    id: 'sedentary_constipation',
    params: { dietaryFiberGrams: 10, transitSpeedPct: 20, mucosaRiskLoadPct: 30 },
  },
  {
    id: 'acute_diarrhea',
    params: { dietaryFiberGrams: 16, transitSpeedPct: 90, mucosaRiskLoadPct: 22 },
  },
  {
    id: 'adenoma_screening',
    params: { dietaryFiberGrams: 11, transitSpeedPct: 34, mucosaRiskLoadPct: 86 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Computes colonic water reabsorption (out of 1500 mL/day ileocecal chyme) and Bristol stool scale
 * as a function of colonic transit time (hours) and dietary fiber water-holding buffer (g/d).
 * Grounded in Guyton & Hall Ch. 66 (normal colon absorbs ~1350 mL/day in 24-36 h; max capacity ~4-5 L/day
 * when contact time is sufficient, but rapid transit or osmotic drag drastically truncates absorption).
 */
function waterAndBristolFromTransit(transitHours: number, fiberGrams: number) {
  const t = clamp(transitHours, 5, 96);
  const f = clamp(fiberGrams, 5, 45);
  const fiberNorm = (f - 5) / 40; // 0..1

  // Michaelis-Menten / exponential contact-time reabsorption from 1500 mL ileocecal input:
  // At t = 30 h, fiber = 28 g -> ~1350 mL reabsorbed (150 mL stool water -> Bristol ~4.0)
  // At t = 78 h, fiber = 10 g -> ~1478 mL reabsorbed (22 mL stool water -> Bristol ~1.4)
  // At t = 7.5 h -> ~690 mL reabsorbed (810 mL watery loss -> Bristol ~6.5)
  const kAbsorb = 0.090 - fiberNorm * 0.009; // soluble/insoluble fiber gently retains bound luminal water
  const maxExtractable = 1492 - fiberNorm * 22; // adequate fiber prevents extreme desiccation
  const rawReabsorbed = maxExtractable * (1 - Math.exp(-kAbsorb * t));
  const waterReabsorbedMl = clamp(rawReabsorbed, 480, 1490);

  // Stool water fraction maps monotonically to Bristol Scale 1.0 (hard lumps) -> 4.0 (smooth sausage) -> 7.0 (watery)
  const residualWaterMl = 1500 - waterReabsorbedMl;
  let bristolScale: number;
  if (residualWaterMl <= 150) {
    // 10..150 mL -> Bristol 1.0..4.0
    const u = clamp((residualWaterMl - 12) / (150 - 12), 0, 1);
    bristolScale = 1.0 + 3.0 * Math.pow(u, 0.78);
  } else {
    // 150..900 mL -> Bristol 4.0..7.0
    const u = clamp((residualWaterMl - 150) / (750 - 150), 0, 1);
    bristolScale = 4.0 + 3.0 * Math.pow(u, 0.72);
  }

  return {
    waterReabsorbedMl: Math.round(waterReabsorbedMl),
    bristolScale: Number(clamp(bristolScale, 1.0, 7.0).toFixed(1)),
  };
}

function computeColonCore(
  dietaryFiberGrams: number,
  transitSpeedPct: number,
  mucosaRiskLoadPct: number
) {
  const fiber = clamp(dietaryFiberGrams, 5, 45);
  const speed = clamp(transitSpeedPct, 15, 100);
  const riskLoad = clamp(mucosaRiskLoadPct, 0, 100);

  // Colonic transit time (hours):
  // speed=50, fiber=28 -> ~30 h (middle of optimal 24-36 h window)
  // speed=20, fiber=10 -> ~76 h (sluggish constipation >65 h)
  // speed=90, fiber=16 -> ~7.5 h (rapid osmotic/infectious diarrhea <10 h)
  const fiberMotilityBoost = ((fiber - 25) / 20) * 5.0; // low fiber slightly slows transit; adequate fiber eases it
  let baseTransit: number;
  if (speed <= 50) {
    // Nonlinear slowdown as motility drops below 45%
    const slowFrac = (50 - speed) / 35; // 0..1
    baseTransit = 30 + slowFrac * 24 + Math.pow(slowFrac, 1.85) * 32;
  } else {
    // Nonlinear acceleration above 50% toward rapid washout (<10 h above 78%)
    const fastFrac = (speed - 50) / 50; // 0..1
    baseTransit = 30 * Math.exp(-1.72 * fastFrac);
  }
  const transitHours = clamp(baseTransit - fiberMotilityBoost * (speed < 65 ? 1 : 0.2), 5.5, 94);

  const { waterReabsorbedMl, bristolScale } = waterAndBristolFromTransit(transitHours, fiber);

  // Microbiota fermentation -> Short-Chain Fatty Acids (Butyrate, mM):
  // Adequate fiber (25-35 g/d) sustains 17-24 mM butyrate; <12 g/d starves commensals (<8 mM);
  // severe rapid washout (diarrhea) also transiently dilutes luminal SCFA concentration.
  const fiberNorm = (fiber - 5) / 40; // 0..1
  const washoutPenalty = speed > 72 ? ((speed - 72) / 28) * 0.34 : 0;
  const inflammPenalty = (riskLoad / 100) * 0.14;
  const rawButyrate = (4.2 + 21.8 * Math.pow(fiberNorm, 0.88)) * (1 - washoutPenalty - inflammPenalty);
  const butyrateScfaMm = Number(clamp(rawButyrate, 3.0, 26.5).toFixed(1));

  // Dual-layer mucin & epithelial barrier integrity (0 - 1):
  // Butyrate supplies ~70% of colonocyte ATP and drives goblet-cell MUC2 secretion;
  // low butyrate causes bacteria to erode the inner sterile mucus barrier; chronic inflammation further degrades it.
  const butyrateSupport = clamp((butyrateScfaMm - 4.0) / 16.0, 0, 1);
  const washoutStress = speed > 78 ? ((speed - 78) / 22) * 0.22 : 0;
  const barrierIntegrity = clamp(
    0.30 + 0.64 * Math.pow(butyrateSupport, 0.85) - (riskLoad / 100) * 0.28 - washoutStress,
    0.14,
    0.98
  );

  // Composite Adenoma / Polyp Risk Score (0 - 100):
  // Driven primarily by chronic mucosal risk load (age >=45, chronic inflammation, genetics/lifestyle),
  // compounded by depleted butyrate barrier protection and prolonged carcinogen contact time (constipation).
  const barrierDeficit = 1 - barrierIntegrity;
  const stasisBonus = transitHours > 50 ? clamp((transitHours - 50) / 40, 0, 1) * 14 : 0;
  const polypRiskScore = Math.round(
    clamp(riskLoad * 0.78 + barrierDeficit * 24 + stasisBonus, 4, 98)
  );

  // Visual 3D driver indices (0 - 1)
  const polypScaleIndex = Number(
    clamp((polypRiskScore - 18) / 72, 0.05, 1.0).toFixed(2)
  );
  const hydrationIndex = Number(
    clamp((bristolScale - 1.0) / 6.0, 0.0, 1.0).toFixed(2)
  );

  return {
    waterReabsorbedMl,
    bristolScale,
    butyrateScfaMm,
    transitHours: Number(transitHours.toFixed(1)),
    polypRiskScore,
    barrierIntegrity: Number(barrierIntegrity.toFixed(2)),
    polypScaleIndex,
    hydrationIndex,
    fiber,
    speed,
    riskLoad,
  };
}

/**
 * Generates colonic water reabsorption (mL/day) & Bristol stool scale curves across
 * colonic transit time (6 h to 96 h), highlighting the optimal 24 - 36 h physiological window.
 */
export function buildColonAbsorptionCurve(
  params: ColonParams
): ColonAbsorptionCurvePoint[] {
  const sampleHours = [6, 9, 12, 16, 20, 24, 30, 36, 44, 54, 66, 78, 90, 96];
  return sampleHours.map((h) => {
    const { waterReabsorbedMl, bristolScale } = waterAndBristolFromTransit(
      h,
      params.dietaryFiberGrams
    );
    return {
      transitHours: h,
      waterReabsorbedMl,
      bristolScale,
      isOptimalWindow: h >= 24 && h <= 36,
    };
  });
}

/**
 * Educational lumped-parameter colonic physiology engine grounded in:
 * - Guyton & Hall Textbook of Medical Physiology (Ch. 64 & Ch. 66: Colonic Water/Electrolyte Absorption & Motility)
 * - Renwei Physiology (人卫《生理学》消化与吸收章: 大肠水电解质吸收、肠道菌群发酵短链脂肪酸/丁酸与排便反射)
 * - Adenoma-carcinoma sequence multi-year timeline justifying routine screening colonoscopy (>=45 yrs)
 * Note: Strictly educational mechanism modeling — provides NO individualized clinical diagnosis or prescriptions.
 */
export function simulateColon(params: ColonParams): ColonOutput {
  const c = computeColonCore(
    params.dietaryFiberGrams,
    params.transitSpeedPct,
    params.mucosaRiskLoadPct
  );

  let stateId: ColonStateId = 'balanced_flora';
  let severity: SeverityLevel = 'normal';

  if (c.polypRiskScore >= 64 || c.riskLoad >= 68) {
    stateId = 'polyp_warning';
    severity = c.polypRiskScore >= 76 ? 'urgent' : 'warning';
  } else if (c.waterReabsorbedMl < 980 || c.transitHours < 13 || c.bristolScale >= 5.8) {
    stateId = 'osmotic_diarrhea';
    severity = c.waterReabsorbedMl <= 750 || c.bristolScale >= 6.4 ? 'urgent' : 'warning';
  } else if (c.waterReabsorbedMl >= 1455 || c.transitHours >= 56 || c.bristolScale <= 2.3) {
    stateId = 'slow_constipation';
    severity = c.transitHours >= 70 || c.bristolScale <= 1.7 ? 'warning' : 'caution';
  } else if (c.butyrateScfaMm < 10.5 || c.barrierIntegrity < 0.56) {
    // Low fiber depleting butyrate barrier without extreme transit disorder yet
    stateId = 'slow_constipation';
    severity = 'caution';
  }

  return {
    waterReabsorbedMl: c.waterReabsorbedMl,
    bristolScale: c.bristolScale,
    butyrateScfaMm: c.butyrateScfaMm,
    transitHours: c.transitHours,
    polypRiskScore: c.polypRiskScore,
    barrierIntegrity: c.barrierIntegrity,
    polypScaleIndex: c.polypScaleIndex,
    hydrationIndex: c.hydrationIndex,
    stateId,
    severity,
  };
}
