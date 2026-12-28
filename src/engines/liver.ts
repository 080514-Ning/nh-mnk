import type { SeverityLevel } from './alveolus';

export interface LiverParams {
  /** Standard alcohol drinks / units (0 - 8), default 0 */
  alcoholUnits: number;
  /** Genetic ALDH2*2 deficiency ("Asian flush" variant), default false */
  aldh2Deficient: boolean;
  /** Total 24h acetaminophen / paracetamol intake (0 - 6000 mg; adult max safe ceiling ~3000-4000 mg), default 0 */
  acetaminophenMg: number;
  /** Hours fasted without nutrition (0 - 24 h), default 4 h; prolonged fasting depletes baseline glutathione (GSH) */
  fastingHours: number;
}

export type LiverStateId =
  | 'normal'
  | 'aldh2_flush_toxicity'
  | 'gsh_depleting'
  | 'acute_liver_injury';

export type LiverPresetId = 'normal' | 'asian_flush' | 'cold_med_stack' | 'alcohol_plus_tylenol';

export interface LiverOutput {
  /** Toxic acetaldehyde accumulation index (0 - 100%) — surges when ALDH2-deficient person drinks */
  acetaldehydeLoadPct: number;
  /** Remaining Zone 3 hepatocyte glutathione (GSH) antioxidant shield (0 - 100%) */
  gshReservePct: number;
  /** Unneutralized toxic NAPQI metabolite overflow (0 - 100%) once GSH runs low */
  napqiOverflowPct: number;
  /** Centrilobular Zone 3 hepatocyte necrosis / acute liver injury risk (0 - 100%) */
  zone3NecrosisRiskPct: number;
  stateId: LiverStateId;
  severity: SeverityLevel;
}

export interface LiverDosePoint {
  acetaminophenMg: number;
  gshReservePct: number;
  zone3NecrosisRiskPct: number;
}

export const DEFAULT_LIVER_PARAMS: LiverParams = {
  alcoholUnits: 0,
  aldh2Deficient: false,
  acetaminophenMg: 0,
  fastingHours: 4,
};

export interface LiverPreset {
  id: LiverPresetId;
  params: LiverParams;
}

export const LIVER_PRESETS: LiverPreset[] = [
  {
    id: 'normal',
    params: { alcoholUnits: 0, aldh2Deficient: false, acetaminophenMg: 0, fastingHours: 4 },
  },
  {
    id: 'asian_flush',
    params: { alcoholUnits: 4, aldh2Deficient: true, acetaminophenMg: 0, fastingHours: 5 },
  },
  {
    id: 'cold_med_stack',
    params: { alcoholUnits: 0, aldh2Deficient: false, acetaminophenMg: 4800, fastingHours: 10 },
  },
  {
    id: 'alcohol_plus_tylenol',
    params: { alcoholUnits: 4, aldh2Deficient: false, acetaminophenMg: 3600, fastingHours: 14 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeLiverCore(
  alcoholUnits: number,
  aldh2Deficient: boolean,
  acetaminophenMg: number,
  fastingHours: number
) {
  const alc = clamp(alcoholUnits, 0, 8);
  const dose = clamp(acetaminophenMg, 0, 6000);
  const fast = clamp(fastingHours, 0, 24);

  // Acetaldehyde buildup: ADH converts ethanol -> acetaldehyde; ALDH2 clears it.
  // ALDH2 deficiency bottlenecks clearance ~3.4x -> facial flushing, tachycardia & carcinogenic load.
  const aldhFactor = aldh2Deficient ? 3.4 : 1.0;
  const acetaldehydeLoadPct = Math.round(clamp(alc * 7.8 * aldhFactor, 0, 100));

  // Baseline glutathione (GSH) reserve starts near 100% fed, eroding during prolonged fasting (>8h)
  const fastPenalty = Math.max(0, fast - 6) * 1.45;
  const baselineGsh = clamp(100 - fastPenalty, 62, 100);

  // CYP2E1 converts ~5-10% of acetaminophen to toxic NAPQI; alcohol induces CYP2E1 + consumes GSH!
  const cyp2e1Boost = 1.0 + alc * 0.14;
  // Therapeutic glucuronidation/sulfation saturates above ~2500-3000 mg, shunting steep excess into CYP2E1
  const linearFraction = (dose / 1000) * 11.5;
  const saturationExcess = Math.max(0, dose - 2400) / 1000;
  const napqiDemand = (linearFraction + Math.pow(saturationExcess, 1.55) * 18.5) * cyp2e1Boost;
  const alcoholOxidativeDrain = alc * 3.8;

  const gshReservePct = Math.round(clamp(baselineGsh - napqiDemand - alcoholOxidativeDrain, 0, 100));

  // Unneutralized NAPQI spills onto Zone 3 mitochondrial proteins once GSH drops below ~30%
  const rawOverflow = Math.max(0, napqiDemand + alcoholOxidativeDrain - (baselineGsh - 24));
  const napqiOverflowPct = Math.round(clamp(rawOverflow * 1.75, 0, 100));

  // Zone 3 centrilobular injury risk driven primarily by NAPQI overflow + severe GSH depletion
  const gshCollapseTerm = gshReservePct < 30 ? ((30 - gshReservePct) / 30) * 48 : 0;
  const alcBaselineStrain = alc >= 5 ? (alc - 4) * 5.5 : 0;
  const zone3NecrosisRiskPct = Math.round(
    clamp(napqiOverflowPct * 0.65 + gshCollapseTerm + alcBaselineStrain, 0, 100)
  );

  return {
    alc,
    aldh2Deficient,
    dose,
    fast,
    acetaldehydeLoadPct,
    gshReservePct,
    napqiOverflowPct,
    zone3NecrosisRiskPct,
  };
}

/**
 * Computes Zone 3 GSH depletion and necrosis risk across 0-6000 mg acetaminophen
 * under the user's current alcohol and fasting settings.
 */
export function computeGshByDose(params: LiverParams): LiverDosePoint[] {
  const points: LiverDosePoint[] = [];
  for (let mg = 0; mg <= 6000; mg += 300) {
    const c = computeLiverCore(params.alcoholUnits, params.aldh2Deficient, mg, params.fastingHours);
    points.push({
      acetaminophenMg: mg,
      gshReservePct: c.gshReservePct,
      zone3NecrosisRiskPct: c.zone3NecrosisRiskPct,
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Hepatic Lobule Metabolic Zonation (Zone 3 Pericentral CYP2E1 Concentration)
 * - Ethanol ADH / ALDH2 Pathway (Acetaldehyde Toxicity & "Asian Flush")
 * - Acetaminophen Phase II Saturation -> NAPQI Overflow & Glutathione (GSH) Depletion
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 71) & Goodman & Gilman Pharmacology.
 */
export function simulateLiver(params: LiverParams): LiverOutput {
  const c = computeLiverCore(
    params.alcoholUnits,
    params.aldh2Deficient,
    params.acetaminophenMg,
    params.fastingHours
  );

  let stateId: LiverStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.zone3NecrosisRiskPct >= 52 || c.gshReservePct <= 18) {
    stateId = 'acute_liver_injury';
    severity = 'urgent';
  } else if (c.gshReservePct < 52 || c.zone3NecrosisRiskPct >= 22) {
    stateId = 'gsh_depleting';
    severity = c.gshReservePct < 34 ? 'warning' : 'caution';
  } else if (c.acetaldehydeLoadPct >= 42) {
    stateId = 'aldh2_flush_toxicity';
    severity = c.acetaldehydeLoadPct >= 75 ? 'warning' : 'caution';
  }

  return {
    acetaldehydeLoadPct: c.acetaldehydeLoadPct,
    gshReservePct: c.gshReservePct,
    napqiOverflowPct: c.napqiOverflowPct,
    zone3NecrosisRiskPct: c.zone3NecrosisRiskPct,
    stateId,
    severity,
  };
}
