import type { SeverityLevel } from './alveolus';

export interface PancreasParams {
  /** Meal glycemic load / refined carbohydrate surge (15 - 100), normal ~40 (veggies+protein first vs sugary refined carbs) */
  mealGlycemicLoad: number;
  /** Peripheral skeletal muscle & hepatic insulin sensitivity (20 - 100%), normal 92% (15-min post-meal walk vs chronic insulin resistance) */
  insulinSensitivityPct: number;
  /** Binge high-fat / heavy alcohol & Ampulla of Vater obstruction load (0 - 100%), normal 10% (>70% triggers Oddi spasm/gallstone impaction & autodigestion) */
  bingeFatAlcoholPct: number;
}

export type PancreasStateId =
  | 'balanced'
  | 'glucose_spike'
  | 'insulin_resistance'
  | 'acute_pancreatitis';

export type PancreasPresetId =
  | 'balanced_meal'
  | 'glucose_rollercoaster'
  | 'insulin_resistance'
  | 'acute_pancreatitis';

export interface PancreasOutput {
  /** Postprandial 45-60 min peak blood glucose (mmol/L), normal < 7.8 mmol/L */
  peakGlucoseMmolL: number;
  /** Postprandial 2.5-3 h nadir blood glucose (mmol/L), reactive hypoglycemia crash < 3.9 mmol/L */
  nadirGlucoseMmolL: number;
  /** Plasma insulin peak (uU/mL), normal 35 - 65 uU/mL; hyperinsulinemic overshoot > 110 */
  insulinPeakUml: number;
  /** Estimated HOMA-IR insulin resistance index (normal < 1.8, resistance >= 2.8) */
  homaIrIndex: number;
  /** Main pancreatic duct (Wirsung) intraductal pressure (mmHg), normal 10 - 16 mmHg, obstruction > 40 mmHg */
  intraductalPressureMmHg: number;
  /** Premature intrapancreatic trypsinogen -> trypsin auto-activation (0 - 100%) */
  trypsinAutoActivationPct: number;
  /** Serum lipase clinical reference (U/L), normal 20 - 60 U/L; acute pancreatitis > 3x ULN (> 180 - 1600+ U/L) */
  serumLipaseUL: number;
  /** Visual beta-cell workload / stress index (0 - 1) for 3D islet glow */
  betaWorkload: number;
  /** Visual edema / duct dilation factor (0 - 1) for 3D pancreas & Wirsung duct */
  pancreatitisIndex: number;
  stateId: PancreasStateId;
  severity: SeverityLevel;
}

export interface PancreasGlucoseCurvePoint {
  minute: number;
  glucoseMmolL: number;
  insulinRelPct: number;
}

export const DEFAULT_PANCREAS_PARAMS: PancreasParams = {
  mealGlycemicLoad: 42,
  insulinSensitivityPct: 92,
  bingeFatAlcoholPct: 10,
};

export interface PancreasPreset {
  id: PancreasPresetId;
  params: PancreasParams;
}

export const PANCREAS_PRESETS: PancreasPreset[] = [
  {
    id: 'balanced_meal',
    params: { mealGlycemicLoad: 36, insulinSensitivityPct: 95, bingeFatAlcoholPct: 8 },
  },
  {
    id: 'glucose_rollercoaster',
    params: { mealGlycemicLoad: 92, insulinSensitivityPct: 84, bingeFatAlcoholPct: 16 },
  },
  {
    id: 'insulin_resistance',
    params: { mealGlycemicLoad: 78, insulinSensitivityPct: 28, bingeFatAlcoholPct: 24 },
  },
  {
    id: 'acute_pancreatitis',
    params: { mealGlycemicLoad: 74, insulinSensitivityPct: 60, bingeFatAlcoholPct: 94 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computePancreasCore(
  mealGlycemicLoad: number,
  insulinSensitivityPct: number,
  bingeFatAlcoholPct: number
) {
  const gl = clamp(mealGlycemicLoad, 15, 100);
  const sens = clamp(insulinSensitivityPct, 20, 100);
  const binge = clamp(bingeFatAlcoholPct, 0, 100);

  // Insulin resistance ratio (1.0 when sens=100%, up to 4.2 when sens=20%)
  const irFactor = clamp(100 / Math.max(22, sens), 1.0, 4.4);
  const homaIrIndex = clamp(0.85 * Math.pow(irFactor, 1.08), 0.8, 6.2);

  // Fasting baseline rises modestly under chronic insulin resistance
  const fastingGlucose = clamp(4.85 + Math.max(0, (70 - sens) / 50) * 1.45, 4.7, 6.8);

  // Postprandial peak glucose (mmol/L):
  // - Balanced (gl=36, sens=95): ~6.6 mmol/L (gentle hill)
  // - High-GI Rollercoaster (gl=92, sens=84): ~10.4 mmol/L (sharp vertical spike!)
  // - Insulin Resistance (gl=78, sens=28): ~12.8 mmol/L (prolonged hyperglycemia, lock rusted shut)
  const glNorm = (gl - 15) / 85; // 0..1
  const acuteSpike = glNorm * (3.1 + 1.85 * Math.pow(glNorm, 1.5));
  const irPenalty = Math.max(0, irFactor - 1.15) * (1.2 + glNorm * 1.35);
  const stressHyperglycemia = binge > 68 ? ((binge - 68) / 32) * 1.8 : 0;
  const peakGlucoseMmolL = clamp(
    fastingGlucose + acuteSpike + irPenalty + stressHyperglycemia,
    5.4,
    16.2
  );

  // Beta-cell insulin surge (uU/mL):
  // High GI provokes rapid phase-1/phase-2 overshoot; insulin resistance forces compensatory hyperinsulinemia
  const baseInsulin = 24 + glNorm * 58 + Math.pow(glNorm, 2.0) * 32;
  const compInsulin = baseInsulin * (0.88 + (irFactor - 1.0) * 0.62);
  // In severe necrotizing pancreatitis, acute beta-cell injury slightly blunts or destabilizes output
  const insulinPeakUml = clamp(compInsulin, 22, 195);

  // Reactive hypoglycemia dip at 150-180 min:
  // Classic "glucose rollercoaster" occurs when high-GI surge hits STILL-SENSITIVE tissues (sens > 65%),
  // causing insulin overshoot that drives blood sugar below 3.9 mmol/L -> post-meal drowsiness, shakiness, cravings!
  const overshootPotential =
    Math.max(0, (gl - 58) / 42) * clamp((sens - 45) / 50, 0, 1);
  const nadirGlucoseMmolL = clamp(
    fastingGlucose - overshootPotential * 1.38 + Math.max(0, irFactor - 1.6) * 0.95,
    3.3,
    8.4
  );

  // Exocrine deadly trap:
  // High-fat binge + heavy alcohol triggers massive CCK-driven acinar enzyme surge PLUS Sphincter of Oddi spasm
  // or gallstone impaction at the Ampulla of Vater -> Wirsung intraductal hypertension -> premature trypsin activation!
  const bingeNorm = binge / 100;
  const intraductalPressureMmHg = clamp(
    11.5 + bingeNorm * 16.0 + Math.pow(Math.max(0, bingeNorm - 0.42) / 0.58, 1.85) * 44.0,
    10,
    72
  );

  // Below ~35 mmHg, trypsinogen stays safely locked in inactive zymogen state until entering the duodenum.
  // Above ~36 mmHg (binge > 60%), lysosomal cathepsin B prematurely activates trypsinogen inside the gland -> autodigestion!
  const trypsinAutoActivationPct = clamp(
    binge < 45
      ? 1.5 + (binge / 45) * 4.5
      : 6.0 + Math.pow((binge - 45) / 55, 1.75) * 90.0,
    1,
    97
  );

  // Serum lipase (U/L): normal 25-55 U/L; surges > 3x upper limit (>180 U/L) up to 1650 U/L in acute pancreatitis
  const serumLipaseUL = Math.round(
    clamp(
      34 +
        (binge < 52
          ? binge * 0.75
          : 39 + Math.pow((binge - 52) / 48, 2.2) * 1580),
      24,
      1720
    )
  );

  const betaWorkload = clamp((insulinPeakUml - 25) / 150, 0.08, 1.0);
  const pancreatitisIndex = clamp((trypsinAutoActivationPct - 8) / 84, 0, 1);

  return {
    fastingGlucose,
    peakGlucoseMmolL,
    nadirGlucoseMmolL,
    insulinPeakUml,
    homaIrIndex,
    intraductalPressureMmHg,
    trypsinAutoActivationPct,
    serumLipaseUL,
    betaWorkload,
    pancreatitisIndex,
    gl,
    sens,
    binge,
  };
}

/**
 * Generates a 0 - 240 minute postprandial blood glucose (mmol/L) & insulin pulse curve
 * illustrating:
 *  - Balanced veggie-first meal + 15-min walk: smooth low hill (< 7.5 mmol/L, no crash)
 *  - High-GI refined carb rollercoaster: steep 45-min peak + insulin overshoot + 150-min crash < 3.9 mmol/L
 *  - Chronic insulin resistance: high sustained plateau (> 10 mmol/L) despite maximal insulin pumping
 */
export function computePancreasGlucoseCurve(
  params: PancreasParams
): PancreasGlucoseCurvePoint[] {
  const c = computePancreasCore(
    params.mealGlycemicLoad,
    params.insulinSensitivityPct,
    params.bingeFatAlcoholPct
  );
  const points: PancreasGlucoseCurvePoint[] = [];
  const peakTime = c.sens < 55 ? 72 : c.gl > 72 ? 46 : 56;
  const riseWidth = c.gl > 72 ? 22 : 30;
  const decayWidth = c.sens < 55 ? 92 : 44;

  for (let minute = 0; minute <= 240; minute += 15) {
    let glucose: number;
    if (minute === 0) {
      glucose = c.fastingGlucose;
    } else if (minute <= peakTime) {
      const u = (minute - peakTime) / riseWidth;
      const shape = Math.exp(-0.5 * u * u);
      const baseZero = Math.exp(-0.5 * (peakTime / riseWidth) ** 2);
      const frac = clamp((shape - baseZero) / Math.max(0.05, 1 - baseZero), 0, 1);
      glucose = c.fastingGlucose + (c.peakGlucoseMmolL - c.fastingGlucose) * frac;
    } else {
      const dt = minute - peakTime;
      const decay = Math.exp(-dt / decayWidth);
      const baseTail = c.fastingGlucose + (c.peakGlucoseMmolL - c.fastingGlucose) * decay;
      // Reactive hypoglycemia trough centered around 150-175 min when insulin overshoots
      const crashDepth = Math.max(0, c.fastingGlucose - c.nadirGlucoseMmolL);
      const dipShape = Math.exp(-0.5 * ((minute - 160) / 34) ** 2);
      glucose = baseTail - crashDepth * dipShape * 1.15;
    }

    // Insulin lags glucose peak by ~12-18 minutes
    const insPeakTime = peakTime + 15;
    const insWidth = c.sens < 55 ? 76 : 42;
    const insShape = Math.exp(-0.5 * ((minute - insPeakTime) / insWidth) ** 2);
    const insBaseline = clamp(10 + (c.homaIrIndex - 1.0) * 9, 8, 38);
    const insPeakNorm = clamp((c.insulinPeakUml / 185) * 100, 18, 100);
    const insulinRelPct = clamp(
      insBaseline + (insPeakNorm - insBaseline) * insShape,
      8,
      100
    );

    points.push({
      minute,
      glucoseMmolL: Number(clamp(glucose, 3.1, 16.5).toFixed(1)),
      insulinRelPct: Math.round(insulinRelPct),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Endocrine Pancreas: Islet of Langerhans beta-cell insulin secretion, postprandial glycemic excursion,
 *   reactive hypoglycemia ("glucose rollercoaster") & peripheral GLUT4 insulin resistance
 * - Exocrine Pancreas: Acinar inactive zymogen safety lock, Ampulla of Vater / Sphincter of Oddi common channel,
 *   intraductal hypertension, premature trypsinogen auto-activation & acute necrotizing pancreatitis
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 65 & Ch. 79) & Revised Atlanta Classification.
 */
export function simulatePancreas(params: PancreasParams): PancreasOutput {
  const c = computePancreasCore(
    params.mealGlycemicLoad,
    params.insulinSensitivityPct,
    params.bingeFatAlcoholPct
  );

  let stateId: PancreasStateId = 'balanced';
  let severity: SeverityLevel = 'normal';

  if (
    c.trypsinAutoActivationPct >= 48 ||
    c.intraductalPressureMmHg >= 40 ||
    c.serumLipaseUL >= 260
  ) {
    stateId = 'acute_pancreatitis';
    severity = 'urgent';
  } else if (c.homaIrIndex >= 2.4 || c.sens <= 48 || c.peakGlucoseMmolL >= 11.2) {
    stateId = 'insulin_resistance';
    severity = c.sens <= 35 || c.peakGlucoseMmolL >= 12.2 ? 'warning' : 'caution';
  } else if (c.peakGlucoseMmolL >= 8.2 || c.nadirGlucoseMmolL <= 4.0) {
    stateId = 'glucose_spike';
    severity = c.peakGlucoseMmolL >= 9.6 || c.nadirGlucoseMmolL <= 3.7 ? 'caution' : 'caution';
  }

  return {
    peakGlucoseMmolL: Number(c.peakGlucoseMmolL.toFixed(1)),
    nadirGlucoseMmolL: Number(c.nadirGlucoseMmolL.toFixed(1)),
    insulinPeakUml: Math.round(c.insulinPeakUml),
    homaIrIndex: Number(c.homaIrIndex.toFixed(1)),
    intraductalPressureMmHg: Math.round(c.intraductalPressureMmHg),
    trypsinAutoActivationPct: Math.round(c.trypsinAutoActivationPct),
    serumLipaseUL: c.serumLipaseUL,
    betaWorkload: Number(c.betaWorkload.toFixed(2)),
    pancreatitisIndex: Number(c.pancreatitisIndex.toFixed(2)),
    stateId,
    severity,
  };
}
