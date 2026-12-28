import type { SeverityLevel } from './alveolus';

export type EpleyStage = 0 | 1 | 2 | 3 | 4;

export interface EarParams {
  /** Detached calcium carbonate otoconia burden inside posterior canal (0 - 100%), normal 0%, typical BPPV ~70-75% */
  otolithBurden: number;
  /** Head pitch angle (-45 to +135 deg), 0 deg upright; 95-120 deg lying back / bed roll triggers gravity slide */
  headPitchDeg: number;
  /** Angular head roll/turn speed multiplier (0.2 - 2.0), default 0.8 */
  headTurnSpeed: number;
  /** 0 = free posture; 1-4 = guided Epley repositioning maneuver stages */
  epleyStage: EpleyStage;
}

export type EarStateId =
  | 'normal'
  | 'otolith_dislodged_rest'
  | 'bppv_acute_attack'
  | 'epley_maneuver_active'
  | 'epley_cleared';

export type EarPresetId = 'normal' | 'bed_roll_attack' | 'epley_step2' | 'epley_cleared';

export interface EarOutput {
  /** Normalized crystal cluster position (0.0 - 1.0) along posteriorCanalSpline */
  stoneArcPos: number;
  /** Transient inertial cupula sway during normal head turning (deg, ~6 at 0.4x, ~13 at 0.8x, ~29 at 1.8x) */
  healthyGyroAmplitudeDeg: number;
  /** Sustained FALSE cupula deflection driven by gravity-sliding loose otoliths (-35 to +35 deg; 0 when healthy/still/cleared) */
  pathologicalCupulaDeg: number;
  /** Clinical cupula deflection metric (-35 to +35 deg, synced to pathologicalCupulaDeg so healthy rest stays 0) */
  cupulaDeflectionDeg: number;
  /** Perceived spinning vertigo intensity (0 - 100%) */
  vertigoIntensityPct: number;
  /** Torsional upbeating nystagmus beat frequency (0.0 - 4.5 Hz) */
  nystagmusRateHz: number;
  /** Expected transient attack duration (s): 0 when normal/still/cleared, 20-45 s in BPPV */
  episodeDurationSec: number;
  /** Subtle 3D labyrinth tilt helper (deg) for Three.js visualization */
  labyrinthTiltDeg: { pitch: number; roll: number };
  stateId: EarStateId;
  severity: SeverityLevel;
}

export interface EarEpleyPoint {
  stage: EpleyStage;
  stoneArcPos: number;
  vertigoIntensityPct: number;
}

export const DEFAULT_EAR_PARAMS: EarParams = {
  otolithBurden: 0,
  headPitchDeg: 0,
  headTurnSpeed: 0.8,
  epleyStage: 0,
};

export interface EarPreset {
  id: EarPresetId;
  params: EarParams;
}

export const EAR_PRESETS: EarPreset[] = [
  {
    id: 'normal',
    params: { otolithBurden: 0, headPitchDeg: 0, headTurnSpeed: 0.8, epleyStage: 0 },
  },
  {
    id: 'bed_roll_attack',
    params: { otolithBurden: 75, headPitchDeg: 108, headTurnSpeed: 1.5, epleyStage: 0 },
  },
  {
    id: 'epley_step2',
    params: { otolithBurden: 75, headPitchDeg: 105, headTurnSpeed: 0.7, epleyStage: 2 },
  },
  {
    id: 'epley_cleared',
    params: { otolithBurden: 75, headPitchDeg: 0, headTurnSpeed: 0.5, epleyStage: 4 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

const EPLEY_ARC_POS: Record<Exclude<EpleyStage, 0>, number> = {
  1: 0.42,
  2: 0.64,
  3: 0.84,
  4: 0.99,
};

const EPLEY_STAGE_WEIGHT: Record<Exclude<EpleyStage, 0>, number> = {
  1: 0.78,
  2: 0.48,
  3: 0.24,
  4: 0.0,
};

const EPLEY_TILT: Record<Exclude<EpleyStage, 0>, { pitch: number; roll: number }> = {
  1: { pitch: 28, roll: -24 },
  2: { pitch: 22, roll: 24 },
  3: { pitch: -14, roll: 38 },
  4: { pitch: 0, roll: 0 },
};

/**
 * Educational lumped-parameter model grounded in:
 * - Semicircular Canal Endolymph Inertia & Cupula Hair-Cell Deflection (Healthy Gyroscope)
 * - Posterior Canal Canalolithiasis (Gravity-Driven Otolith Drag -> Brief <60s False Spin)
 * - Epley Canalith Repositioning Trajectory (Returning Otoconia to the Utricle)
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 56) & AAO-HNS BPPV Guideline.
 */
export function simulateEar(params: EarParams): EarOutput {
  const burden = clamp(params.otolithBurden, 0, 100);
  const pitchDeg = clamp(params.headPitchDeg, -45, 135);
  const turnSpeed = clamp(params.headTurnSpeed, 0.2, 2.0);
  const stage: EpleyStage = params.epleyStage;

  const burdenNorm = burden / 100;

  // Normal instantaneous inertial cupula sway during active head turning (~6 deg @ 0.4x, ~13 deg @ 0.8x, ~28.5 deg @ 1.8x)
  const healthyGyroAmplitudeDeg = Number(clamp(turnSpeed * 15.8 + 0.2, 3.2, 32.0).toFixed(1));

  // Healthy state: all calcium carbonate crystals remain safely anchored on the utricular macula
  if (burden < 8) {
    const tilt =
      stage === 0
        ? { pitch: Math.round(clamp(pitchDeg * 0.24, -14, 30)), roll: 0 }
        : EPLEY_TILT[stage];
    return {
      stoneArcPos: 0.0,
      healthyGyroAmplitudeDeg,
      pathologicalCupulaDeg: 0.0,
      cupulaDeflectionDeg: 0.0,
      vertigoIntensityPct: 0,
      nystagmusRateHz: 0.0,
      episodeDurationSec: 0,
      labyrinthTiltDeg: tilt,
      stateId: 'normal',
      severity: 'normal',
    };
  }

  // Guided Epley repositioning stages 1..4
  if (stage !== 0) {
    const stoneArcPos = EPLEY_ARC_POS[stage];
    const labyrinthTiltDeg = EPLEY_TILT[stage];

    if (stage === 4) {
      return {
        stoneArcPos,
        healthyGyroAmplitudeDeg,
        pathologicalCupulaDeg: 0.0,
        cupulaDeflectionDeg: 0.0,
        vertigoIntensityPct: 0,
        nystagmusRateHz: 0.0,
        episodeDurationSec: 0,
        labyrinthTiltDeg,
        stateId: 'epley_cleared',
        severity: 'normal',
      };
    }

    const stageWeight = EPLEY_STAGE_WEIGHT[stage];
    const speedBoost = clamp(0.65 + turnSpeed * 0.28, 0.7, 1.25);
    const vertigoIntensityPct = Math.round(clamp(burdenNorm * stageWeight * speedBoost * 92, 0, 100));
    const pathologicalCupulaDeg = Number(clamp(vertigoIntensityPct * 0.34, 0, 35).toFixed(1));
    const nystagmusRateHz = Number(clamp((vertigoIntensityPct / 100) * 4.2, 0, 4.5).toFixed(1));
    const episodeDurationSec = Math.round(clamp(12 + burdenNorm * stageWeight * 24, 12, 36));

    return {
      stoneArcPos,
      healthyGyroAmplitudeDeg,
      pathologicalCupulaDeg,
      cupulaDeflectionDeg: pathologicalCupulaDeg,
      vertigoIntensityPct,
      nystagmusRateHz,
      episodeDurationSec,
      labyrinthTiltDeg,
      stateId: 'epley_maneuver_active',
      severity: vertigoIntensityPct >= 55 ? 'warning' : 'caution',
    };
  }

  // Free head posture (epleyStage === 0) with detached posterior canal otoliths:
  // Upright (<= 35 deg): detached crystals drop from macula into lower ampulla/canal arc (0.22 -> 0.42 by burden)
  // Lying back / bed roll (> 35 deg): crystals slide down into dependent trough (0.42 -> 0.56) dragging endolymph
  const burdenFrac = clamp((burden - 8) / 92, 0, 1);
  const uprightSettlePos = 0.22 + burdenFrac * 0.2;
  let stoneArcPos: number;
  if (pitchDeg <= 35) {
    const forwardShift = pitchDeg < 0 ? (pitchDeg / 45) * 0.04 : 0;
    stoneArcPos = Number(clamp(uprightSettlePos + forwardShift, 0.22, 0.42).toFixed(2));
  } else {
    const rollFrac = clamp((pitchDeg - 35) / 100, 0, 1);
    stoneArcPos = Number(
      clamp(uprightSettlePos + (0.56 - uprightSettlePos) * Math.pow(rollFrac, 0.85), 0.22, 0.56).toFixed(2)
    );
  }

  // Upright & motionless (-20..38 deg): stones rest at canal bottom -> 0 false cupula deflection, 0 vertigo
  const pitchTrigger =
    pitchDeg > 38
      ? clamp((pitchDeg - 38) / 68, 0, 1)
      : pitchDeg < -20
        ? clamp((-pitchDeg - 20) / 25, 0, 0.65)
        : 0;

  const speedFactor = clamp(0.45 + turnSpeed * 0.48, 0.5, 1.42);
  const vertigoIntensityPct = Math.round(clamp(burdenNorm * pitchTrigger * speedFactor * 96, 0, 100));
  const deflectionSign = pitchDeg < -20 ? -1 : 1;
  const pathologicalCupulaDeg =
    vertigoIntensityPct === 0
      ? 0.0
      : Number((deflectionSign * clamp(vertigoIntensityPct * 0.36, 0, 35)).toFixed(1));
  const nystagmusRateHz = Number(clamp((vertigoIntensityPct / 100) * 4.4, 0, 4.5).toFixed(1));
  const episodeDurationSec =
    vertigoIntensityPct >= 22 ? Math.round(clamp(20 + burdenNorm * 22, 20, 45)) : 0;

  const labyrinthTiltDeg = {
    pitch: Math.round(clamp(pitchDeg * 0.28, -18, 36)),
    roll: pitchDeg >= 70 ? -18 : 0,
  };

  let stateId: EarStateId = 'otolith_dislodged_rest';
  let severity: SeverityLevel = 'caution';

  if (vertigoIntensityPct >= 35) {
    stateId = 'bppv_acute_attack';
    severity = vertigoIntensityPct >= 65 ? 'urgent' : 'warning';
  }

  return {
    stoneArcPos,
    healthyGyroAmplitudeDeg,
    pathologicalCupulaDeg,
    cupulaDeflectionDeg: pathologicalCupulaDeg,
    vertigoIntensityPct,
    nystagmusRateHz,
    episodeDurationSec,
    labyrinthTiltDeg,
    stateId,
    severity,
  };
}

/**
 * Computes the 5-stage Epley progression profile (Stages 0..4) for SVG charting:
 * shows detached otoliths advancing around the posterior canal arch back into the utricle
 * while vertigo intensity decays down to 0%.
 */
export function computeEpleyTrajectory(params: EarParams): EarEpleyPoint[] {
  const effectiveBurden = params.otolithBurden >= 8 ? params.otolithBurden : 75;
  const stages: EpleyStage[] = [0, 1, 2, 3, 4];
  return stages.map((stage) => {
    const out = simulateEar({
      otolithBurden: effectiveBurden,
      headPitchDeg: stage === 0 ? Math.max(95, params.headPitchDeg) : params.headPitchDeg,
      headTurnSpeed: params.headTurnSpeed,
      epleyStage: stage,
    });
    return {
      stage,
      stoneArcPos: out.stoneArcPos,
      vertigoIntensityPct: out.vertigoIntensityPct,
    };
  });
}
