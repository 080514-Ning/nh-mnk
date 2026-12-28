import type { SeverityLevel } from './alveolus';

export type AirwayIntervention =
  | 'none'
  | 'encourage_cough'
  | 'drink_water_slap'
  | 'heimlich_thrust';

export interface AirwayParams {
  /** Swallowing reflex progression (0 = open breathing, 100 = epiglottis sealed tight over glottis) */
  swallowPhasePct: number;
  /** Baseline foreign-body glottic obstruction (0 = clear, 30-65 = partial/coughable, 70-100 = complete/silent) */
  obstructionPct: number;
  /** On-scene bystander action / intervention */
  intervention: AirwayIntervention;
  /** Epigastric inward-upward abdominal thrust intensity (0 - 100%) */
  thrustForcePct: number;
}

export type AirwayStateId =
  | 'normal_breathing'
  | 'safe_swallowing'
  | 'partial_coughable'
  | 'worsened_by_water'
  | 'complete_choking_alert'
  | 'heimlich_expelling';

export type AirwayPresetId =
  | 'normal_swallow'
  | 'partial_cough'
  | 'water_push_trap'
  | 'heimlich_rescue';

export interface AirwayOutput {
  /** Epiglottis downward closure angle (0 deg upright open -> 64 deg sealed over laryngeal inlet) */
  epiglottisSealDeg: number;
  /** Effective glottic obstruction (%) including wedging penalty from drinking water / upright back-slapping */
  effectiveObstructionPct: number;
  /** Remaining inspiratory/expiratory airflow fraction (0 - 100%) */
  airflowPct: number;
  /** Diaphragm dome upward elevation during thrust or vigorous cough (0 - 52 mm) */
  diaphragmLiftMm: number;
  /** Peak intrathoracic / subglottic air-cannon pressure (cmH2O) via Boyle's Law P1*V1 = P2*V2 */
  airwayPressureCmH2O: number;
  /** Required subglottic pressure threshold to dislodge current impaction (cmH2O) */
  expulsionThresholdCmH2O: number;
  /** Estimated foreign-body clearance effectiveness (0 - 100%) */
  expulsionProbabilityPct: number;
  /** True when patient still moves enough air to generate an effective forceful cough */
  canCoughEffectively: boolean;
  /** True when drinking water / upright back-slapping pushed the bolus deeper */
  worsenedByWrongAction: boolean;
  stateId: AirwayStateId;
  severity: SeverityLevel;
}

export interface AirwayBoylePoint {
  thrustPct: number;
  pressureCmH2O: number;
  thresholdCmH2O: number;
}

export const DEFAULT_AIRWAY_PARAMS: AirwayParams = {
  swallowPhasePct: 0,
  obstructionPct: 0,
  intervention: 'none',
  thrustForcePct: 0,
};

export interface AirwayPreset {
  id: AirwayPresetId;
  params: AirwayParams;
}

export const AIRWAY_PRESETS: AirwayPreset[] = [
  {
    id: 'normal_swallow',
    params: {
      swallowPhasePct: 92,
      obstructionPct: 0,
      intervention: 'none',
      thrustForcePct: 0,
    },
  },
  {
    id: 'partial_cough',
    params: {
      swallowPhasePct: 12,
      obstructionPct: 48,
      intervention: 'encourage_cough',
      thrustForcePct: 0,
    },
  },
  {
    id: 'water_push_trap',
    params: {
      swallowPhasePct: 18,
      obstructionPct: 58,
      intervention: 'drink_water_slap',
      thrustForcePct: 0,
    },
  },
  {
    id: 'heimlich_rescue',
    params: {
      swallowPhasePct: 10,
      obstructionPct: 92,
      intervention: 'heimlich_thrust',
      thrustForcePct: 86,
    },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Computes Boyle's Law subglottic burst pressure (cmH2O) when compressing the ~2.3 L
 * Functional Residual Capacity (FRC) via upward diaphragm elevation:
 *   P_abs = P_atm * (V_FRC / (V_FRC - dV)) -> delta_P_cmH2O = 1033 * (dV / (V_FRC - dV))
 * Scaled with realistic chest-wall compliance leakage factor (~0.34).
 */
export function boyleThrustPressureCmH2O(thrustPct: number): number {
  const f = clamp(thrustPct, 0, 100) / 100;
  const frcL = 2.3;
  // Upward epigastric thrust displaces up to ~0.52 L of trapped residual air rapidly
  const dV = f * 0.52;
  const idealDeltaCmH2O = 1033 * (dV / Math.max(0.8, frcL - dV));
  // Real chest-wall & abdominal tissue compliance transfers ~34% into subglottic peak surge
  return 2.0 + idealDeltaCmH2O * 0.34;
}

function computeAirwayCore(params: AirwayParams) {
  const swallow = clamp(params.swallowPhasePct, 0, 100);
  const rawObs = clamp(params.obstructionPct, 0, 100);
  const thrust = clamp(params.thrustForcePct, 0, 100);
  const action = params.intervention;

  // Epiglottis folds down 0 -> 64 deg during swallowing; foreign body wedged at glottis partially props it open
  const propOpenPenalty = rawObs >= 25 ? (rawObs / 100) * 0.55 : 0;
  const epiglottisSealDeg = Math.round(clamp((swallow / 100) * 64 * (1 - propOpenPenalty), 0, 64));

  // Wrong action (drinking water / swallowing rice / upright back-slapping) wedges bolus deeper into subglottis!
  const worsenedByWrongAction = rawObs >= 20 && action === 'drink_water_slap';
  const wedgePenalty = worsenedByWrongAction ? clamp(18 + rawObs * 0.22, 18, 34) : 0;
  const effectiveObstructionPct = Math.round(clamp(rawObs + wedgePenalty, 0, 100));

  // Cross-sectional glottic lumen remaining & turbulent airflow (non-linear drop once > 65%)
  const openFrac = clamp(1 - effectiveObstructionPct / 100, 0, 1);
  // During transient swallow closure, breathing pauses briefly without choking
  const swallowPauseFactor = rawObs < 15 ? 1 - (swallow / 100) * 0.85 : 1;
  const airflowPct = Math.round(clamp(Math.pow(openFrac, 1.55) * 100 * swallowPauseFactor, 0, 100));

  // Effective forceful cough requires enough open lumen (< 68%) to inhale and blast air
  const canCoughEffectively = rawObs >= 18 && effectiveObstructionPct < 68;

  // Subglottic pressure needed to blow out the bolus rises sharply with deeper impaction / water wedging
  const baseThreshold =
    rawObs < 15
      ? 0
      : clamp(22 + (effectiveObstructionPct / 100) * 38 + (worsenedByWrongAction ? 16 : 0), 22, 82);

  // Compute diaphragm lift (mm) and peak subglottic air-cannon pressure (cmH2O)
  let diaphragmLiftMm = 0;
  let airwayPressureCmH2O = 2.0;

  if (action === 'heimlich_thrust' || thrust >= 10) {
    const activeThrust = action === 'heimlich_thrust' ? Math.max(thrust, 35) : thrust;
    diaphragmLiftMm = Math.round((activeThrust / 100) * 50);
    // Sealed airway traps pressure far better than an open airway
    const sealBoost = rawObs >= 60 ? 1.0 : 0.62 + (effectiveObstructionPct / 100) * 0.38;
    airwayPressureCmH2O = boyleThrustPressureCmH2O(activeThrust) * sealBoost;
  } else if (action === 'encourage_cough' && rawObs >= 15) {
    if (canCoughEffectively) {
      // Spontaneous forceful cough harnesses respiratory muscles + open pre-cough inspiration -> 65-92 cmH2O!
      const coughEfficiency = clamp(1 - (effectiveObstructionPct - 25) / 55, 0.45, 1.0);
      diaphragmLiftMm = Math.round(28 * coughEfficiency);
      airwayPressureCmH2O = 24 + 68 * coughEfficiency;
    } else {
      // Complete obstruction: cannot draw breath in -> silent, weak ineffective cough (< 18 cmH2O)
      diaphragmLiftMm = 6;
      airwayPressureCmH2O = 12 + openFrac * 18;
    }
  } else if (worsenedByWrongAction) {
    // Upright slap / drinking water adds downward gravity/hydrostatic push, generating zero upward clearing jet
    diaphragmLiftMm = 0;
    airwayPressureCmH2O = 4.5;
  } else if (rawObs >= 20) {
    // Passive distress / reflex weak effort
    diaphragmLiftMm = canCoughEffectively ? 12 : 4;
    airwayPressureCmH2O = canCoughEffectively ? 28 : 9;
  }

  // Expulsion probability compares peak upward jet pressure against impaction threshold
  let expulsionProbabilityPct = 0;
  if (rawObs < 15) {
    expulsionProbabilityPct = 100;
  } else if (worsenedByWrongAction) {
    expulsionProbabilityPct = Math.round(clamp(8 - wedgePenalty * 0.2, 2, 12));
  } else {
    const ratio = airwayPressureCmH2O / Math.max(15, baseThreshold);
    const rawProb = clamp((ratio - 0.35) / 0.85, 0, 1) * 100;
    // Slight bonus for spontaneous forceful cough in partial obstruction (AHA guideline gold standard)
    const coughBonus = action === 'encourage_cough' && canCoughEffectively ? 10 : 0;
    expulsionProbabilityPct = Math.round(clamp(rawProb + coughBonus, 0, 98));
  }

  return {
    swallow,
    rawObs,
    thrust,
    action,
    epiglottisSealDeg,
    effectiveObstructionPct,
    airflowPct,
    diaphragmLiftMm,
    airwayPressureCmH2O,
    expulsionThresholdCmH2O: Math.round(baseThreshold),
    expulsionProbabilityPct,
    canCoughEffectively,
    worsenedByWrongAction,
  };
}

/**
 * Computes Boyle's Law subglottic air-cannon pressure vs abdominal thrust intensity (0-100%)
 * alongside the current impaction expulsion threshold for PhysiologyChart.tsx.
 */
export function computeAirwayBoyleCurve(params: AirwayParams): AirwayBoylePoint[] {
  const core = computeAirwayCore(params);
  const threshold = core.rawObs < 15 ? 48 : core.expulsionThresholdCmH2O;
  const sealBoost = core.rawObs >= 60 ? 1.0 : core.rawObs < 15 ? 0.92 : 0.62 + (core.effectiveObstructionPct / 100) * 0.38;
  const pts: AirwayBoylePoint[] = [];
  for (let t = 0; t <= 100; t += 5) {
    pts.push({
      thrustPct: t,
      pressureCmH2O: Number((boyleThrustPressureCmH2O(t) * sealBoost).toFixed(1)),
      thresholdCmH2O: threshold,
    });
  }
  return pts;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Deglutition reflex & epiglottic laryngeal closure (Guyton & Hall Ch. 64)
 * - Tracheal/glottic airflow obstruction & spontaneous cough peak expiratory flow (Guyton & Hall Ch. 38)
 * - Heimlich abdominal-thrust subdiaphragmatic compression via Boyle's Law (P1*V1 = P2*V2)
 * - AHA / ERC Foreign-Body Airway Obstruction (FBAO) First-Aid Guidelines.
 */
export function simulateAirway(params: AirwayParams): AirwayOutput {
  const c = computeAirwayCore(params);

  let stateId: AirwayStateId = 'normal_breathing';
  let severity: SeverityLevel = 'normal';

  if (c.rawObs < 18) {
    if (c.swallow >= 45) {
      stateId = 'safe_swallowing';
      severity = 'normal';
    } else {
      stateId = 'normal_breathing';
      severity = 'normal';
    }
  } else if (c.worsenedByWrongAction) {
    stateId = 'worsened_by_water';
    severity = c.effectiveObstructionPct >= 75 ? 'urgent' : 'warning';
  } else if (
    c.action === 'heimlich_thrust' &&
    c.effectiveObstructionPct >= 60 &&
    c.airwayPressureCmH2O >= c.expulsionThresholdCmH2O * 0.92
  ) {
    stateId = 'heimlich_expelling';
    severity = 'caution';
  } else if (c.effectiveObstructionPct >= 68) {
    stateId = 'complete_choking_alert';
    severity = 'urgent';
  } else {
    stateId = 'partial_coughable';
    severity = 'caution';
  }

  return {
    epiglottisSealDeg: c.epiglottisSealDeg,
    effectiveObstructionPct: c.effectiveObstructionPct,
    airflowPct: c.airflowPct,
    diaphragmLiftMm: c.diaphragmLiftMm,
    airwayPressureCmH2O: Number(c.airwayPressureCmH2O.toFixed(1)),
    expulsionThresholdCmH2O: c.expulsionThresholdCmH2O,
    expulsionProbabilityPct: c.expulsionProbabilityPct,
    canCoughEffectively: c.canCoughEffectively,
    worsenedByWrongAction: c.worsenedByWrongAction,
    stateId,
    severity,
  };
}
