import type { SeverityLevel } from './alveolus';

export interface BrainParams {
  /** Expanding epidural hematoma clot volume inside the rigid skull (0 - 110 mL), normal 0 mL */
  hematomaMl: number;
  /** Active middle meningeal arterial bleed rate (0 - 40 mL/hr), default 0 */
  bleedRateMlPerHr: number;
  /** Head-of-bed elevation angle (0 - 45 deg), standard neuro-protective 30 deg */
  headElevationDeg: number;
}

export type BrainStateId =
  | 'normal'
  | 'lucid_interval_trap'
  | 'icp_rising'
  | 'brain_herniation_alert';

export type BrainPresetId =
  | 'normal'
  | 'lucid_interval'
  | 'decompensating'
  | 'herniation_emergency';

export interface BrainOutput {
  /** Remaining CSF + venous compensatory volume buffer inside skull (0 - 100%) */
  csfBufferRemainingPct: number;
  /** Intracranial pressure ICP (mmHg): normal 7-15 mmHg; >20 abnormal; >35 herniation crisis */
  icpMmHg: number;
  /** Cerebral perfusion pressure CPP = MAP (~85 mmHg) - ICP (mmHg); <60 ischemic, <45 critical */
  cppMmHg: number;
  /** Lateral brain midline shift away from hematoma (0 - 14 mm); >5 mm surgical threshold */
  midlineShiftMm: number;
  /** Uncal / tonsillar brainstem herniation risk (0 - 100%) */
  herniationRiskPct: number;
  stateId: BrainStateId;
  severity: SeverityLevel;
}

export interface BrainCompliancePoint {
  hematomaMl: number;
  icpMmHg: number;
  csfBufferRemainingPct: number;
}

export const DEFAULT_BRAIN_PARAMS: BrainParams = {
  hematomaMl: 0,
  bleedRateMlPerHr: 0,
  headElevationDeg: 30,
};

export interface BrainPreset {
  id: BrainPresetId;
  params: BrainParams;
}

export const BRAIN_PRESETS: BrainPreset[] = [
  {
    id: 'normal',
    params: { hematomaMl: 0, bleedRateMlPerHr: 0, headElevationDeg: 30 },
  },
  {
    id: 'lucid_interval',
    params: { hematomaMl: 34, bleedRateMlPerHr: 18, headElevationDeg: 30 },
  },
  {
    id: 'decompensating',
    params: { hematomaMl: 58, bleedRateMlPerHr: 22, headElevationDeg: 25 },
  },
  {
    id: 'herniation_emergency',
    params: { hematomaMl: 84, bleedRateMlPerHr: 30, headElevationDeg: 10 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeBrainCore(
  hematomaMl: number,
  bleedRateMlPerHr: number,
  headElevationDeg: number
) {
  const vol = clamp(hematomaMl, 0, 110);
  const rate = clamp(bleedRateMlPerHr, 0, 40);
  const elev = clamp(headElevationDeg, 0, 45);

  // Elevating head of bed to ~30 deg promotes jugular venous outflow, trimming ICP slightly
  const venousReliefMmHg = (elev - 30) * 0.14; // 0 deg adds +4.2 mmHg; 30 deg = 0; 45 deg trims -2.1 mmHg
  const rateStress = rate > 10 ? (rate - 10) * 0.12 : 0;

  // CSF & venous blood buffer absorbs the first ~42-48 mL (the deceptive Lucid Interval!)
  const csfBufferRemainingPct = Math.round(clamp(100 * (1 - Math.pow(vol / 50, 1.15)), 0, 100));

  // Classic Monro-Kellie exponential pressure-volume compliance curve:
  // 0..42 mL: flat plateau (9 -> 17 mmHg) while CSF squeezes out into spinal canal
  // >48 mL: compliance collapses -> steep exponential ICP cliff (22 -> 68 mmHg)
  let baseIcp: number;
  if (vol <= 42) {
    baseIcp = 9.0 + (vol / 42) * 8.2;
  } else {
    const excess = vol - 42;
    baseIcp = 17.2 + 0.42 * excess + 42.0 * Math.pow(excess / 58, 2.05);
  }

  const icpMmHg = clamp(baseIcp - venousReliefMmHg + rateStress, 7.0, 74.0);
  const mapMmHg = 85.0;
  const cppMmHg = clamp(mapMmHg - icpMmHg, 15.0, 78.0);

  // Midline shift stays modest during CSF buffering, then accelerates above 35-45 mL
  const midlineShiftMm =
    vol <= 12
      ? 0
      : clamp(
          ((vol - 12) / 98) * 6.5 + Math.max(0, vol - 45) * 0.125,
          0,
          14.5
        );

  // Herniation risk ramps steeply once ICP crosses 22-25 mmHg and midline shift > 5 mm
  const icpTerm = clamp((icpMmHg - 18) / 34, 0, 1);
  const shiftTerm = clamp((midlineShiftMm - 3) / 9, 0, 1);
  const herniationRiskPct = Math.round(clamp((icpTerm * 0.72 + shiftTerm * 0.28) * 100, 0, 100));

  return {
    vol,
    rate,
    elev,
    csfBufferRemainingPct,
    icpMmHg,
    cppMmHg,
    midlineShiftMm,
    herniationRiskPct,
  };
}

/**
 * Computes the Monro-Kellie exponential ICP & CSF-buffer curve across 0-110 mL hematoma volume
 * for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeMonroKellieCurve(params: BrainParams): BrainCompliancePoint[] {
  const points: BrainCompliancePoint[] = [];
  for (let ml = 0; ml <= 110; ml += 5) {
    const c = computeBrainCore(ml, params.bleedRateMlPerHr, params.headElevationDeg);
    points.push({
      hematomaMl: ml,
      icpMmHg: Number(c.icpMmHg.toFixed(1)),
      csfBufferRemainingPct: c.csfBufferRemainingPct,
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Monro-Kellie Doctrine (V_brain + V_blood + V_CSF + V_mass = Constant Rigid Vault)
 * - Intracranial Pressure-Volume Compliance Curve & Epidural Hematoma Lucid Interval
 * - Cerebral Perfusion Pressure (CPP = MAP - ICP) & Transtentorial Brainstem Herniation
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 62) & ATLS Head Trauma Guidelines.
 */
export function simulateBrain(params: BrainParams): BrainOutput {
  const c = computeBrainCore(
    params.hematomaMl,
    params.bleedRateMlPerHr,
    params.headElevationDeg
  );

  let stateId: BrainStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.icpMmHg >= 34 || c.herniationRiskPct >= 62 || c.midlineShiftMm >= 8.5) {
    stateId = 'brain_herniation_alert';
    severity = 'urgent';
  } else if (c.icpMmHg >= 20.5 || c.vol >= 48) {
    stateId = 'icp_rising';
    severity = c.icpMmHg >= 27 ? 'urgent' : 'warning';
  } else if (c.vol >= 12 || c.rate >= 8) {
    stateId = 'lucid_interval_trap';
    severity = 'caution';
  }

  return {
    csfBufferRemainingPct: c.csfBufferRemainingPct,
    icpMmHg: Number(c.icpMmHg.toFixed(1)),
    cppMmHg: Math.round(c.cppMmHg),
    midlineShiftMm: Number(c.midlineShiftMm.toFixed(1)),
    herniationRiskPct: c.herniationRiskPct,
    stateId,
    severity,
  };
}
