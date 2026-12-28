import type { SeverityLevel } from './alveolus';

export interface ToothParams {
  /** Daily fermentable sugar / acidic beverage intake events (1 - 12 times/day); 3 = meals only, 10-12 = all-day sipping */
  sugarExposureFreq: number;
  /** Interproximal flossing & low-rinse fluoride toothpaste care score (0 - 100%), normal 75% */
  flossFluoridePct: number;
  /** Cold/hot/sweet thermal stimulus & deep lesion nerve load (0 - 100%), normal 15% */
  thermalStimulus: number;
}

export type ToothStateId =
  | 'healthy_remin'
  | 'acid_demineralization'
  | 'dentin_hypersensitivity'
  | 'acute_pulpitis';

export type ToothPresetId =
  | 'normal'
  | 'sipping_acid_bath'
  | 'ice_water_sensitivity'
  | 'acute_pulpitis';

export interface ToothOutput {
  /** Lowest plaque-enamel interface pH reached during Stephan drop (4.20 - 6.95) */
  plaqueMinPh: number;
  /** Enamel critical demineralization pH (5.50 hydroxyapatite -> down to 4.70 with strong fluorapatite shield) */
  criticalPh: number;
  /** Cumulative minutes per day that tooth surface stays below critical demineralization pH (0 - 480 min/day) */
  acidBathMinPerDay: number;
  /** Brannstrom hydrodynamic fluid velocity inside exposed dentin tubules (um/s; >1100 triggers sharp A-delta pain) */
  tubuleFluidVelUmS: number;
  /** Intrapulpal tissue pressure inside rigid dentin chamber (10 - 58 mmHg; normal 10-15, pulpitis >34) */
  pulpPressureMmHg: number;
  /** Net enamel mineral balance (-100% severe net demineralization to +100% active remineralization) */
  netMineralBalancePct: number;
  /** Visual helper: 0.0 - 1.0 plaque biofilm & caries progression scale */
  cariesSeverityNorm: number;
  /** Visual helper: 0.05 - 0.85 fluorapatite remineralization shield visibility */
  fluorideShieldNorm: number;
  stateId: ToothStateId;
  severity: SeverityLevel;
}

export interface StephanCurvePoint {
  minute: number;
  /** Current user pattern pH trajectory across 120 minutes */
  plaquePh: number;
  /** Reference single-meal intake pH curve for immediate visual contrast */
  singleMealPh: number;
  /** Current critical demineralization pH threshold (5.5 -> 4.7 with fluoride) */
  criticalPh: number;
}

export const DEFAULT_TOOTH_PARAMS: ToothParams = {
  sugarExposureFreq: 3,
  flossFluoridePct: 78,
  thermalStimulus: 14,
};

export interface ToothPreset {
  id: ToothPresetId;
  params: ToothParams;
}

export const TOOTH_PRESETS: ToothPreset[] = [
  {
    id: 'normal',
    params: { sugarExposureFreq: 3, flossFluoridePct: 82, thermalStimulus: 12 },
  },
  {
    id: 'sipping_acid_bath',
    params: { sugarExposureFreq: 11, flossFluoridePct: 26, thermalStimulus: 26 },
  },
  {
    id: 'ice_water_sensitivity',
    params: { sugarExposureFreq: 7, flossFluoridePct: 34, thermalStimulus: 76 },
  },
  {
    id: 'acute_pulpitis',
    params: { sugarExposureFreq: 10, flossFluoridePct: 12, thermalStimulus: 96 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeCriticalPh(flossFluoridePct: number): number {
  // Pure hydroxyapatite dissolves below pH 5.5; topical fluoride (brush + minimal rinsing)
  // incorporates F- into surface fluorapatite crystals, hardening acid resistance down to ~4.75
  const f = clamp(flossFluoridePct, 0, 100) / 100;
  return Number((5.52 - f * 0.72).toFixed(2));
}

/**
 * Simulates a 120-minute Stephan pH curve comparing the user's current sugar frequency &
 * plaque hygiene against a single consolidated meal intake.
 * Grounded in Stephan (1940) plaque pH kinetics & salivary bicarbonate clearance.
 */
export function computeStephanCurve(params: ToothParams): StephanCurvePoint[] {
  const freq = clamp(params.sugarExposureFreq, 1, 12);
  const care = clamp(params.flossFluoridePct, 0, 100) / 100;
  const criticalPh = computeCriticalPh(params.flossFluoridePct);

  // Thicker interproximal plaque (low care) traps organic acids & slows salivary bicarbonate clearance
  const plaqueAcidDepth = 1.45 + (1 - care) * 1.15; // pH units dropped per intake
  const recoveryTau = 18 + (1 - care) * 22; // minutes for salivary buffering recovery

  // Map daily intake frequency (1..12) into intake timestamps within a 120-min window:
  // <= 3 meals/day -> 1 event at t=10 min; 4-6 -> 2 events; 7-9 -> 4 events; 10-12 -> sipping every 18 min!
  let eventTimes: number[] = [10];
  if (freq >= 10) {
    eventTimes = [8, 24, 40, 56, 72, 88, 104];
  } else if (freq >= 7) {
    eventTimes = [10, 34, 58, 82, 104];
  } else if (freq >= 5) {
    eventTimes = [10, 44, 78];
  } else if (freq === 4) {
    eventTimes = [10, 62];
  }

  const points: StephanCurvePoint[] = [];
  const restPh = 6.85;

  for (let m = 0; m <= 120; m += 3) {
    // User pattern: cumulative acid depression from repeated sipping events before saliva recovers
    let acidDrop = 0;
    for (const t0 of eventTimes) {
      if (m >= t0) {
        const dt = m - t0;
        // Fast bacterial glycolysis drop (~4 min to nadir), slow salivary bicarbonate recovery
        const rise = 1 - Math.exp(-dt / 2.6);
        const decay = Math.exp(-dt / recoveryTau);
        acidDrop += plaqueAcidDepth * rise * decay * 0.84;
      }
    }
    const plaquePh = clamp(restPh - Math.min(acidDrop, 2.58), 4.25, 6.95);

    // Consolidated single-meal reference (good hygiene comparison: 1 intake at t=10, recovers cleanly)
    let refDrop = 0;
    if (m >= 10) {
      const dt = m - 10;
      refDrop = 1.52 * (1 - Math.exp(-dt / 2.6)) * Math.exp(-dt / 19);
    }
    const singleMealPh = clamp(restPh - refDrop, 5.20, 6.95);

    points.push({
      minute: m,
      plaquePh: Number(plaquePh.toFixed(2)),
      singleMealPh: Number(singleMealPh.toFixed(2)),
      criticalPh,
    });
  }

  return points;
}

/**
 * Educational lumped-parameter dental physiology model grounded in:
 * - Stephan Curve (1940) enamel demineralization / remineralization kinetics (critical pH 5.5 vs fluorapatite ~4.8)
 * - Brannstrom Hydrodynamic Theory of Dentin Hypersensitivity (micron tubule fluid shift -> A-delta mechanoreceptors)
 * - Closed-chamber intrapulpal pressure elevation in irreversible acute pulpitis (nocturnal supine throbbing)
 */
export function simulateTooth(params: ToothParams): ToothOutput {
  const freq = clamp(params.sugarExposureFreq, 1, 12);
  const care = clamp(params.flossFluoridePct, 0, 100);
  const stim = clamp(params.thermalStimulus, 0, 100);

  const criticalPh = computeCriticalPh(care);
  const curve = computeStephanCurve(params);

  let plaqueMinPh = 6.9;
  let belowSteps = 0;
  for (const pt of curve) {
    if (pt.plaquePh < plaqueMinPh) plaqueMinPh = pt.plaquePh;
    if (pt.plaquePh < criticalPh) belowSteps += 1;
  }

  // Extrapolate 120-min active window into waking-day (12h = 720 min) cumulative acid bath duration
  const fracBelowWindow = belowSteps / curve.length;
  const freqScale = clamp(freq / 3.0, 0.35, 3.6);
  const acidBathMinPerDay = Math.round(
    clamp(fracBelowWindow * 115 * Math.min(freqScale, 3.2) + (plaqueMinPh < criticalPh ? freq * 7.5 : 0), 0, 480)
  );

  // Net mineral balance: remineralization requires saliva + fluoride time above critical pH
  const reminDrive = (care / 100) * 85 + (1 - clamp(acidBathMinPerDay / 320, 0, 1)) * 45;
  const deminDrive = clamp(acidBathMinPerDay / 210, 0, 1.45) * 95 + Math.max(0, criticalPh - plaqueMinPh) * 48;
  const netMineralBalancePct = Math.round(clamp(reminDrive - deminDrive, -100, 100));

  // Structural enamel breach & exposed dentin tubule patency (driven by chronic demin + low flossing + lesion load)
  const lesionExposure = clamp(
    (1 - care / 100) * 0.48 + clamp(acidBathMinPerDay / 260, 0, 1) * 0.42 + (stim / 100) * 0.28 - 0.14,
    0.04,
    1.0
  );

  // Brannstrom hydrodynamic fluid velocity inside micron dentin tubules (um/s):
  // Cold/sweet osmotic stimulus pulls fluid rapidly outward across patent tubules!
  const tubuleFluidVelUmS = Math.round(
    clamp(45 + stim * 18.5 * (0.35 + 1.15 * lesionExposure) + (lesionExposure > 0.65 ? 320 : 0), 40, 2950)
  );

  // Intrapulpal tissue pressure inside rigid mineralized dentin chamber (normal 12 mmHg):
  // When deep caries & high thermal/inflammatory load breach pulp horn, vascular congestion spikes pressure > 35 mmHg!
  const pulpBreachFactor = clamp((stim - 58) / 42, 0, 1) * clamp((lesionExposure - 0.50) / 0.42, 0, 1);
  const pulpPressureMmHg = Math.round(
    clamp(11 + lesionExposure * 10 + (stim / 100) * 9 + Math.pow(pulpBreachFactor, 1.25) * 32, 10, 58)
  );

  const cariesSeverityNorm = Number(clamp(0.14 + lesionExposure * 0.86, 0.12, 1.0).toFixed(2));
  const fluorideShieldNorm = Number(clamp(0.06 + (care / 100) * 0.78, 0.06, 0.84).toFixed(2));

  let stateId: ToothStateId = 'healthy_remin';
  let severity: SeverityLevel = 'normal';

  if (pulpPressureMmHg >= 36 || (stim >= 85 && lesionExposure >= 0.72)) {
    stateId = 'acute_pulpitis';
    severity = 'urgent';
  } else if (tubuleFluidVelUmS >= 1250 || (stim >= 60 && lesionExposure >= 0.42)) {
    stateId = 'dentin_hypersensitivity';
    severity = tubuleFluidVelUmS >= 1850 ? 'warning' : 'caution';
  } else if (plaqueMinPh < criticalPh || acidBathMinPerDay >= 60 || netMineralBalancePct < -12) {
    stateId = 'acid_demineralization';
    severity = acidBathMinPerDay >= 165 || plaqueMinPh <= 4.85 ? 'warning' : 'caution';
  }

  return {
    plaqueMinPh: Number(plaqueMinPh.toFixed(2)),
    criticalPh,
    acidBathMinPerDay,
    tubuleFluidVelUmS,
    pulpPressureMmHg,
    netMineralBalancePct,
    cariesSeverityNorm,
    fluorideShieldNorm,
    stateId,
    severity,
  };
}
