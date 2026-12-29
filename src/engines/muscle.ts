import type { SeverityLevel } from './alveolus';

export interface MuscleParams {
  /** Eccentric contraction load & sudden intensity surge (10 - 100%), normal moderate training 35 - 60% */
  eccentricLoadPct: number;
  /** Hydration, electrolyte balance & fatigue recovery reserve (20 - 100%), normal 75 - 100% */
  hydrationElectrolytePct: number;
  /** Acute care mistake index (0 - 100%): 0% = evidence-based PEACE & LOVE, 100% = aggressive early massage/heat/alcohol rub/forced stretching within 24-48h */
  acuteCareMistakePct: number;
}

export type MuscleStateId =
  | 'adaptive_remodeling'
  | 'doms_microtear'
  | 'neurogenic_cramp'
  | 'acute_sprain_hematoma';

export type MusclePresetId =
  | 'normal'
  | 'heavy_doms'
  | 'night_exercise_cramp'
  | 'sprain_wrong_massage';

export interface MuscleOutput {
  /** Sarcomere Z-line streaming & microtear severity (0 - 100%); primary structural source of 24-72h DOMS */
  zLineMicrotearPct: number;
  /** Local microvascular extravasation & interstitial edema index (5 - 100%); amplified sharply by early heat/vigorous massage */
  edemaIndexPct: number;
  /** Spinal alpha-motor neuron hyperexcitability / painful cramp risk (0 - 100%) */
  crampRiskPct: number;
  /** Expected DOMS / soft-tissue functional recovery duration (1.0 - 14.0 days) */
  recoveryDays: number;
  /** Inflammatory clearance & myofiber supercompensation remodeling efficiency (0 - 100%) */
  supercompScore: number;
  /** Normalized 0..1 neuromuscular junction high-frequency firing drive (for 3D NMJ highlight animation) */
  nmjFiringIntensity: number;
  /** Normalized 0..1 sarcomere mechanical strain level (for 3D Z-line animation) */
  sarcomereStrainLevel: number;
  stateId: MuscleStateId;
  severity: SeverityLevel;
}

export interface MuscleCurvePoint {
  /** Hours post-exercise or acute strain (0 - 120 h) */
  hoursPostExercise: number;
  /** Local interstitial edema & soreness intensity under current care (%) — solid line */
  currentSorenessEdemaPct: number;
  /** Reference trajectory under evidence-based PEACE & LOVE care (acuteCareMistakePct = 0%) — dashed line */
  peaceLoveBaselinePct: number;
}

export const DEFAULT_MUSCLE_PARAMS: MuscleParams = {
  eccentricLoadPct: 45,
  hydrationElectrolytePct: 86,
  acuteCareMistakePct: 10,
};

export interface MusclePreset {
  id: MusclePresetId;
  params: MuscleParams;
}

export const MUSCLE_PRESETS: MusclePreset[] = [
  {
    id: 'normal',
    params: { eccentricLoadPct: 45, hydrationElectrolytePct: 86, acuteCareMistakePct: 10 },
  },
  {
    id: 'heavy_doms',
    params: { eccentricLoadPct: 84, hydrationElectrolytePct: 76, acuteCareMistakePct: 15 },
  },
  {
    id: 'night_exercise_cramp',
    params: { eccentricLoadPct: 62, hydrationElectrolytePct: 28, acuteCareMistakePct: 20 },
  },
  {
    id: 'sprain_wrong_massage',
    params: { eccentricLoadPct: 92, hydrationElectrolytePct: 60, acuteCareMistakePct: 90 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Computes time-course of local tissue edema & DOMS soreness intensity (%) across 0..120 h.
 * Captures the classic 24-72h delayed-onset peak from eccentric Z-line microtears AND the
 * early microvascular rebound spike + prolonged clearance tail caused by acute-phase heat/aggressive massage.
 */
function evalRecoveryTrajectory(hours: number, eccentricLoadPct: number, acuteCareMistakePct: number): number {
  const load = clamp(eccentricLoadPct, 10, 100);
  const mistake = clamp(acuteCareMistakePct, 0, 100) / 100;

  // Baseline DOMS / inflammatory curve: rises smoothly after 6-12h, peaks around 36-48h, resolves across 72-120h
  const loadFrac = clamp((load - 15) / 85, 0, 1);
  const peakAmp = 10 + 52 * Math.pow(loadFrac, 1.32);
  const peakHour = 36 + 10 * loadFrac;
  const riseTau = 14;
  const decayTau = 32 + 24 * mistake;

  let domsWave = 0;
  if (hours <= peakHour) {
    const u = hours / Math.max(1, peakHour);
    domsWave = peakAmp * Math.pow(Math.sin((u * Math.PI) / 2), 1.55);
  } else {
    domsWave = peakAmp * Math.exp(-Math.pow((hours - peakHour) / decayTau, 1.45));
  }

  // Acute-phase vasodilation & secondary capillary bleeding surge from wrong early heat / vigorous rubbing (0-48h)
  const secondaryExtravasationAmp = mistake * (12 + 34 * Math.pow(loadFrac, 1.05));
  const acuteSurge =
    secondaryExtravasationAmp *
    (1 - Math.exp(-hours / Math.max(4, riseTau * 0.45))) *
    Math.exp(-Math.max(0, hours - 32) / (44 + 26 * mistake));

  // Immediate mechanical micro-bleed residual at t=0 for very high eccentric strain
  const baselineOffset = 4 + 6 * loadFrac;

  return clamp(baselineOffset + domsWave + acuteSurge, 4, 99);
}

/**
 * Generates the dual-curve comparison (0 - 120 h post-exercise/injury):
 * - Solid curve: currentSorenessEdemaPct (current care choice)
 * - Dashed curve: peaceLoveBaselinePct (optimal PEACE & LOVE reference, acuteCareMistakePct = 0)
 */
export function computeMuscleRecoveryCurve(
  eccentricLoadPct: number,
  acuteCareMistakePct: number
): MuscleCurvePoint[] {
  const sampleHours = [0, 6, 12, 18, 24, 30, 36, 48, 60, 72, 84, 96, 108, 120];
  return sampleHours.map((h) => ({
    hoursPostExercise: h,
    currentSorenessEdemaPct: Number(evalRecoveryTrajectory(h, eccentricLoadPct, acuteCareMistakePct).toFixed(1)),
    peaceLoveBaselinePct: Number(evalRecoveryTrajectory(h, eccentricLoadPct, 0).toFixed(1)),
  }));
}

/**
 * Educational lumped-parameter skeletal muscle mechanics & soft-tissue recovery model grounded in:
 * - Cross-Bridge Sliding Filament Mechanics & Non-Uniform Sarcomere Lengthening (Guyton & Hall Ch. 6 & 7)
 * - Eccentric Z-Line Streaming, Mechanical Shear & 24-72h Delayed-Onset Muscle Soreness (DOMS) Inflammation
 * - Spinal Alpha-Motor Neuron Hyperexcitability, Muscle Spindle Ia Afferent Drive & Golgi Tendon Organ (Ib) Inhibition Deficit (Exercise-Associated Muscle Cramps)
 * - Soft-Tissue Injury Management: PEACE & LOVE Framework (Dubois & Esculier, BJSM 2020)
 */
export function simulateMuscle(params: MuscleParams): MuscleOutput {
  const eccentricLoadPct = clamp(params.eccentricLoadPct, 10, 100);
  const hydrationElectrolytePct = clamp(params.hydrationElectrolytePct, 20, 100);
  const acuteCareMistakePct = clamp(params.acuteCareMistakePct, 0, 100);

  const loadFrac = clamp((eccentricLoadPct - 10) / 90, 0, 1);
  const hydrationDeficit = clamp((100 - hydrationElectrolytePct) / 80, 0, 1);
  const mistakeFrac = acuteCareMistakePct / 100;

  // 1. Sarcomere Z-line microtear severity (%): nonlinearly driven by eccentric shear (>55% escalates steeply),
  //    slightly compounded by fatigue reserve loss and secondary mechanical tearing from forced early stretching/rubbing.
  const primaryShear = 6 + 68 * Math.pow(loadFrac, 1.55);
  const fatigueAmplifier = 1 + 0.14 * hydrationDeficit;
  const secondaryRubShear = mistakeFrac * (6 + 14 * loadFrac);
  const zLineMicrotearPct = Math.round(clamp(primaryShear * fatigueAmplifier + secondaryRubShear, 0, 100));

  // 2. Local microvascular extravasation & interstitial edema index (5 - 100%):
  //    Moderate physiological exudate scales with Z-line injury, BUT early heat / vigorous massage / alcohol rub
  //    causes vasodilation & ruptures fragile hemostatic plugs, multiplying local bleeding and swelling!
  const baseExudate = 6 + 38 * Math.pow(zLineMicrotearPct / 100, 1.25);
  const wrongCareMultiplier = 1 + 1.28 * Math.pow(mistakeFrac, 1.15);
  const directMistakeFlare = 14 * mistakeFrac * (0.35 + 0.65 * loadFrac);
  const edemaIndexPct = Math.round(clamp(baseExudate * wrongCareMultiplier + directMistakeFlare, 5, 100));

  // 3. Spinal alpha-motor neuron hyperexcitability / cramp risk (0 - 100%):
  //    Strongly driven by hydration/electrolyte/fatigue depletion (disinhibiting spindle Ia & dampening GTO Ib),
  //    synergistically triggered by neuromuscular workload.
  const crampBase =
    5 +
    74 * Math.pow(hydrationDeficit, 1.38) +
    18 * Math.pow(loadFrac, 1.2) * (0.25 + 0.75 * hydrationDeficit) +
    6 * mistakeFrac * hydrationDeficit;
  const crampRiskPct = Math.round(clamp(crampBase, 0, 100));

  // 4. Functional recovery duration (1.0 - 14.0 days):
  //    Normal adaptive training ~1.5-2.2 d; heavy DOMS ~3.5-5.5 d; acute hematoma worsened by wrong heat/massage -> 8-13.5 d.
  const rawRecoveryDays =
    1.0 +
    3.6 * Math.pow(zLineMicrotearPct / 100, 1.45) +
    6.4 * Math.pow(edemaIndexPct / 100, 1.85) +
    1.8 * Math.pow(mistakeFrac, 1.2) * loadFrac +
    0.9 * hydrationDeficit;
  const recoveryDays = Number(clamp(rawRecoveryDays, 1.0, 14.0).toFixed(1));

  // 5. Inflammatory clearance & supercompensation remodeling efficiency (0 - 100%):
  //    Optimal zone sits at moderate eccentric stimulus (35-65%) + high hydration/electrolyte reserve + PEACE & LOVE care.
  //    Under-stimulation (<25%) yields lower adaptive signal; excessive tearing, edema, or wrong care suppresses remodeling!
  const stimulusBell = 0.72 + 0.28 * Math.exp(-Math.pow((eccentricLoadPct - 52) / 30, 2));
  const edemaPenalty = 52 * Math.pow(edemaIndexPct / 100, 1.35);
  const mistakePenalty = 28 * Math.pow(mistakeFrac, 1.1);
  const deficitPenalty = 24 * Math.pow(hydrationDeficit, 1.25);
  const overloadPenalty = Math.max(0, eccentricLoadPct - 72) * 0.45;
  const supercompScore = Math.round(
    clamp(100 * stimulusBell - edemaPenalty - mistakePenalty - deficitPenalty - overloadPenalty, 5, 98)
  );

  const nmjFiringIntensity = Number(clamp(crampRiskPct / 100, 0, 1).toFixed(2));
  const sarcomereStrainLevel = Number(clamp(zLineMicrotearPct / 100, 0, 1).toFixed(2));

  // Classify 4 physiological / pathological states with clear, clinically grounded thresholds
  let stateId: MuscleStateId = 'adaptive_remodeling';
  let severity: SeverityLevel = 'normal';

  if (
    edemaIndexPct >= 66 ||
    (zLineMicrotearPct >= 75 && acuteCareMistakePct >= 55) ||
    (eccentricLoadPct >= 85 && acuteCareMistakePct >= 60)
  ) {
    stateId = 'acute_sprain_hematoma';
    severity = 'urgent';
  } else if (crampRiskPct >= 62 || (hydrationElectrolytePct <= 42 && eccentricLoadPct >= 45)) {
    stateId = 'neurogenic_cramp';
    severity = 'warning';
  } else if (zLineMicrotearPct >= 42 || edemaIndexPct >= 34 || eccentricLoadPct >= 70) {
    stateId = 'doms_microtear';
    severity = edemaIndexPct >= 52 ? 'warning' : 'caution';
  }

  return {
    zLineMicrotearPct,
    edemaIndexPct,
    crampRiskPct,
    recoveryDays,
    supercompScore,
    nmjFiringIntensity,
    sarcomereStrainLevel,
    stateId,
    severity,
  };
}
