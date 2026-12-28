import type { SeverityLevel } from './alveolus';

export interface HeartParams {
  /** Heart rate (50 - 170 bpm), normal resting ~72 bpm */
  heartRate: number;
  /** Left Anterior Descending (LAD) coronary artery diameter stenosis (0 - 90%), normal 0% */
  plaqueStenosisPct: number;
  /** Arterial systolic blood pressure SBP (90 - 190 mmHg), normal ~118 mmHg */
  systolicBp: number;
  /** Arterial diastolic blood pressure DBP (50 - 110 mmHg), normal ~76 mmHg */
  diastolicBp: number;
}

export type HeartStateId =
  | 'normal'
  | 'tachycardia_strain'
  | 'exertional_angina'
  | 'acute_ischemia'
  | 'hypertensive_overload';

export type HeartPresetId = 'normal' | 'palpitation' | 'stable_angina' | 'acute_mi';

export interface HeartOutput {
  /** Duration of one cardiac cycle (s) */
  cycleSec: number;
  /** Systolic ejection duration (s) */
  systoleSec: number;
  /** Fraction of each cardiac cycle spent in diastole (%), normal ~67% at 72 bpm */
  diastolicFractionPct: number;
  /** Coronary perfusion pressure CPP ≈ DBP - LVEDP (mmHg), normal ~66 mmHg */
  coronaryPerfusionPressure: number;
  /** Effective available coronary oxygen supply index (normalized ~100+ at rest) */
  coronarySupplyIndex: number;
  /** Maximum coronary flow reserve capacity before Poiseuille ceiling */
  maxCoronaryCapacity: number;
  /** Myocardial O2 demand index from Rate-Pressure Product (HR * SBP / 8500 * 100) */
  myocardialDemandIndex: number;
  /** Supply / Demand balance ratio (>= 1.0 normal; < 0.78 angina; < 0.55 acute ischemia) */
  supplyDemandRatio: number;
  /** Normalized ischemia severity (0 - 1) for 3D myocardial discoloration */
  ischemiaIntensity: number;
  /** Normalized coronary blood velocity factor (0.12 - 1.35) for 3D particles */
  coronaryFlowVelocity: number;
  stateId: HeartStateId;
  severity: SeverityLevel;
}

export interface HeartSupplyDemandPoint {
  stenosisPct: number;
  maxSupplyIndex: number;
  demandIndex: number;
  supplyDemandRatio: number;
}

export const DEFAULT_HEART_PARAMS: HeartParams = {
  heartRate: 72,
  plaqueStenosisPct: 0,
  systolicBp: 118,
  diastolicBp: 76,
};

export interface HeartPreset {
  id: HeartPresetId;
  params: HeartParams;
}

export const HEART_PRESETS: HeartPreset[] = [
  {
    id: 'normal',
    params: { heartRate: 72, plaqueStenosisPct: 0, systolicBp: 118, diastolicBp: 76 },
  },
  {
    id: 'palpitation',
    params: { heartRate: 138, plaqueStenosisPct: 10, systolicBp: 132, diastolicBp: 84 },
  },
  {
    id: 'stable_angina',
    params: { heartRate: 118, plaqueStenosisPct: 68, systolicBp: 146, diastolicBp: 84 },
  },
  {
    id: 'acute_mi',
    params: { heartRate: 112, plaqueStenosisPct: 86, systolicBp: 104, diastolicBp: 64 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeHeartCore(
  heartRate: number,
  plaqueStenosisPct: number,
  systolicBp: number,
  diastolicBp: number
) {
  const hr = clamp(heartRate, 50, 170);
  const stenosis = clamp(plaqueStenosisPct, 0, 90);
  const sbp = clamp(systolicBp, 90, 190);
  const dbp = clamp(diastolicBp, 50, 110);

  const cycleSec = 60 / hr;
  // Systole shortens modestly with rising HR; diastole bears the brunt of cycle compression
  const systoleSec = clamp(0.275 - (hr - 72) * 0.00018, 0.255, 0.29);
  const diastolicFractionPct = clamp(((cycleSec - systoleSec) / cycleSec) * 100, 18, 82);

  // Left ventricular coronary perfusion happens predominantly during diastole (LVEDP ~10 mmHg)
  const coronaryPerfusionPressure = Math.max(10, dbp - 10);

  // Poiseuille lumen resistance ~ 1 / r^4, buffered by coronary vasodilator reserve up to ~50% stenosis
  const r = clamp(1 - stenosis / 100, 0.1, 1.0);
  const stenosisResistance = 0.0085 * (1 / Math.pow(r, 4) - 1);
  const perfusionDrive = (coronaryPerfusionPressure / 66) * (diastolicFractionPct / 67);
  const maxCoronaryCapacity = (320 / (1 + stenosisResistance)) * perfusionDrive;

  // Myocardial oxygen demand via Rate-Pressure Product (HR * SBP / 8500 * 100)
  const myocardialDemandIndex = ((hr * sbp) / 8500) * 100;

  // Autoregulation scales delivered coronary supply up to demand*1.12 until Poiseuille ceiling caps flow
  const targetSupply = myocardialDemandIndex * 1.12;
  const coronarySupplyIndex = Math.min(targetSupply, maxCoronaryCapacity);
  const supplyDemandRatio = coronarySupplyIndex / Math.max(1, myocardialDemandIndex);

  return {
    hr,
    stenosis,
    sbp,
    dbp,
    cycleSec,
    systoleSec,
    diastolicFractionPct,
    coronaryPerfusionPressure,
    coronarySupplyIndex,
    maxCoronaryCapacity,
    myocardialDemandIndex,
    supplyDemandRatio,
  };
}

/**
 * Computes Poiseuille coronary supply ceiling vs current myocardial demand across 0-90% stenosis.
 * Designed for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeSupplyDemandCurve(params: HeartParams): HeartSupplyDemandPoint[] {
  const points: HeartSupplyDemandPoint[] = [];
  for (let s = 0; s <= 90; s += 5) {
    const core = computeHeartCore(params.heartRate, s, params.systolicBp, params.diastolicBp);
    points.push({
      stenosisPct: s,
      maxSupplyIndex: Number(core.maxCoronaryCapacity.toFixed(1)),
      demandIndex: Number(core.myocardialDemandIndex.toFixed(1)),
      supplyDemandRatio: Number(core.supplyDemandRatio.toFixed(2)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Cardiac Cycle Mechanics & Diastolic Coronary Perfusion Window
 * - Poiseuille Resistance (R ~ 1 / r^4) & Coronary Flow Reserve
 * - Rate-Pressure Product (HR * SBP) Myocardial Oxygen Demand
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 9 & 21) & PMPH Physiology.
 */
export function simulateHeart(params: HeartParams): HeartOutput {
  const core = computeHeartCore(
    params.heartRate,
    params.plaqueStenosisPct,
    params.systolicBp,
    params.diastolicBp
  );

  const ischemiaIntensity = Number(
    clamp((0.92 - core.supplyDemandRatio) / 0.55, 0, 1).toFixed(2)
  );
  const coronaryFlowVelocity = Number(
    clamp(0.12 + (core.coronarySupplyIndex / 140) * 0.95, 0.12, 1.35).toFixed(2)
  );

  let stateId: HeartStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (core.supplyDemandRatio < 0.55 || core.stenosis >= 82) {
    stateId = 'acute_ischemia';
    severity = 'urgent';
  } else if (core.supplyDemandRatio < 0.78) {
    stateId = 'exertional_angina';
    severity = core.supplyDemandRatio < 0.64 ? 'urgent' : 'warning';
  } else if (core.sbp >= 150 || core.dbp >= 95) {
    stateId = 'hypertensive_overload';
    severity = core.sbp >= 175 || core.dbp >= 105 ? 'warning' : 'caution';
  } else if (core.hr >= 115 || core.diastolicFractionPct <= 48 || core.supplyDemandRatio < 0.95) {
    stateId = 'tachycardia_strain';
    severity = core.hr >= 145 ? 'warning' : 'caution';
  }

  return {
    cycleSec: Number(core.cycleSec.toFixed(2)),
    systoleSec: Number(core.systoleSec.toFixed(2)),
    diastolicFractionPct: Number(core.diastolicFractionPct.toFixed(1)),
    coronaryPerfusionPressure: Math.round(core.coronaryPerfusionPressure),
    coronarySupplyIndex: Math.round(core.coronarySupplyIndex),
    maxCoronaryCapacity: Math.round(core.maxCoronaryCapacity),
    myocardialDemandIndex: Math.round(core.myocardialDemandIndex),
    supplyDemandRatio: Number(core.supplyDemandRatio.toFixed(2)),
    ischemiaIntensity,
    coronaryFlowVelocity,
    stateId,
    severity,
  };
}
