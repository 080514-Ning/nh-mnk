import type { SeverityLevel } from './alveolus';

export interface SpineParams {
  /** Lumbar forward flexion / slouching angle (-10 to 60 deg): 0 = neutral lordosis, 30 = slouch, 52 = straight-leg bend */
  lumbarFlexionDeg: number;
  /** Handheld load / sustained postural compressive burden (0 to 30 kg) */
  loadAndHoldKg: number;
  /** Hip-hinge + knee-flexion lifting & periodic unloading mobility (0 to 100%) */
  hipHingeAndBreakPct: number;
}

export type SpineStateId =
  | 'normal'
  | 'hip_hinge_protected'
  | 'slouch_sponge_starved'
  | 'annular_bulge_warning'
  | 'nerve_root_impingement';

export type SpinePresetId =
  | 'normal'
  | 'geyou_slouch'
  | 'hip_hinge_lift'
  | 'straight_leg_herniation';

export interface SpineOutput {
  /** Intradiscal L4-L5 pressure (MPa): upright ~0.50, slouch ~1.0-1.2, straight-leg heavy lift ~2.2-2.5 */
  intradiscalPressureMpa: number;
  /** Sponge-effect osmotic nutrient diffusion across cartilaginous endplates (0 - 100%) */
  spongeNutritionPct: number;
  /** Posterolateral nucleus pulposus bulge/extrusion toward intervertebral foramen (0.0 - 7.8 mm) */
  posteriorBulgeMm: number;
  /** Exiting lumbar nerve root & DRG impingement intensity (0 - 100%) */
  nerveRootCompressionPct: number;
  /** Effective spinal flexion wedge ratio (0 - 1) used by 3D animations */
  flexionWedgeRatio: number;
  stateId: SpineStateId;
  severity: SeverityLevel;
}

export interface SpineBiomechPoint {
  flexionDeg: number;
  straightLegMpa: number;
  hipHingeMpa: number;
  currentBulgeMm: number;
}

export const DEFAULT_SPINE_PARAMS: SpineParams = {
  lumbarFlexionDeg: 0,
  loadAndHoldKg: 0,
  hipHingeAndBreakPct: 80,
};

export interface SpinePreset {
  id: SpinePresetId;
  params: SpineParams;
}

export const SPINE_PRESETS: SpinePreset[] = [
  {
    id: 'normal',
    params: { lumbarFlexionDeg: 0, loadAndHoldKg: 0, hipHingeAndBreakPct: 80 },
  },
  {
    id: 'geyou_slouch',
    params: { lumbarFlexionDeg: 32, loadAndHoldKg: 6, hipHingeAndBreakPct: 12 },
  },
  {
    id: 'hip_hinge_lift',
    params: { lumbarFlexionDeg: 8, loadAndHoldKg: 20, hipHingeAndBreakPct: 92 },
  },
  {
    id: 'straight_leg_herniation',
    params: { lumbarFlexionDeg: 52, loadAndHoldKg: 22, hipHingeAndBreakPct: 5 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeSpineCore(
  lumbarFlexionDeg: number,
  loadAndHoldKg: number,
  hipHingeAndBreakPct: number
) {
  const flexRaw = clamp(lumbarFlexionDeg, -10, 60);
  const load = clamp(loadAndHoldKg, 0, 30);
  const hinge = clamp(hipHingeAndBreakPct, 0, 100) / 100; // 0 = rigid straight-leg / static; 1 = full hip-hinge & active unloading

  // Positive flexion closes anterior vertebral wedge; hip-hinge + core bracing offloads anterior lumbar lever arm
  const posFlex = Math.max(0, flexRaw);
  const effectiveFlexDeg = posFlex * (1 - 0.58 * hinge);
  const flexionWedgeRatio = clamp(effectiveFlexDeg / 55, 0, 1);

  // Classic Nachemson / Wilke L4-L5 intradiscal pressure model (MPa):
  // - Baseline upright neutral standing: ~0.48 MPa
  // - Pure anterior lumbar flexion shifts upper-body COM forward (long moment arm on erector spinae -> huge compressive reaction!)
  // - Handheld load amplifies lever torque: straight-leg lever factor ~1.0x vs hip-hinge close-to-body lever ~0.36x
  const baselineMpa = 0.48 - (flexRaw < 0 ? Math.abs(flexRaw) * 0.005 : 0);
  const postureTorqueMpa = 0.72 * Math.pow(effectiveFlexDeg / 45, 1.25);
  const leverMultiplier = 0.017 + 0.044 * (1 - 0.64 * hinge) * (0.45 + 0.55 * (effectiveFlexDeg / 50));
  const loadMpa = load * leverMultiplier;
  // Static slumped sitting / no unloading breaks slightly raises sustained creep pressure
  const staticCreepMpa = (1 - hinge) * 0.14 * clamp(posFlex / 28, 0, 1);

  const intradiscalPressureMpa = clamp(
    baselineMpa + postureTorqueMpa + loadMpa + staticCreepMpa,
    0.25,
    2.65
  );

  // Sponge-effect osmotic nutrition across porous cartilaginous endplates (Urban & Roberts):
  // Adult intervertebral discs are avascular; cyclic loading/unloading pumps fluid & glucose in/out.
  // High sustained intradiscal pressure + low break/mobility (low hinge) starves the disc of water & nutrients!
  const pressurePenalty = clamp((intradiscalPressureMpa - 0.55) / 1.75, 0, 1) * 56;
  const staticPenalty = (1 - hinge) * 32;
  const spongeNutritionPct = Math.round(clamp(100 - pressurePenalty - staticPenalty, 14, 100));

  // Posterolateral nucleus pulposus migration & extrusion (mm):
  // Anterior vertebral wedge squeezes hydrated gel posteriorly toward the weaker posterolateral annulus
  // right beside the narrower Posterior Longitudinal Ligament (PLL).
  const wedgeForce = Math.pow(flexionWedgeRatio, 1.32);
  const pressureDrive = clamp((intradiscalPressureMpa - 0.60) / 1.65, 0, 1);
  const rawBulgeMm =
    0.25 +
    wedgeForce * 4.4 +
    pressureDrive * 2.35 * (0.35 + 0.65 * wedgeForce) +
    (1 - hinge) * 0.55 * clamp(posFlex / 30, 0, 1);
  const posteriorBulgeMm = clamp(rawBulgeMm, 0.2, 7.6);

  // Exiting lumbar nerve root & DRG impingement (%):
  // Epidural buffer absorbs ~2.0 mm of mild annular bulging; beyond 2.2 mm the extruded lobe presses directly
  // onto the exiting spinal nerve root and Dorsal Root Ganglion, triggering radicular sciatica!
  const impingementRaw =
    posteriorBulgeMm <= 1.8
      ? (posteriorBulgeMm / 1.8) * 6
      : 6 + Math.pow((posteriorBulgeMm - 1.8) / 4.8, 1.28) * 94;
  const nerveRootCompressionPct = Math.round(clamp(impingementRaw, 0, 100));

  return {
    flexRaw,
    load,
    hinge,
    effectiveFlexDeg,
    flexionWedgeRatio,
    intradiscalPressureMpa,
    spongeNutritionPct,
    posteriorBulgeMm,
    nerveRootCompressionPct,
  };
}

/**
 * Computes comparative L4-L5 intradiscal pressure curves across 0-60 deg flexion
 * (Straight-Leg Back Lever vs. Hip-Hinge & Knee-Flexion Squat) for PhysiologyChart.tsx.
 */
export function computeDiscPressureCurve(params: SpineParams): SpineBiomechPoint[] {
  const points: SpineBiomechPoint[] = [];
  for (let deg = 0; deg <= 60; deg += 5) {
    const straight = computeSpineCore(deg, params.loadAndHoldKg, 5);
    const hinged = computeSpineCore(deg, params.loadAndHoldKg, 92);
    const current = computeSpineCore(deg, params.loadAndHoldKg, params.hipHingeAndBreakPct);
    points.push({
      flexionDeg: deg,
      straightLegMpa: Number(straight.intradiscalPressureMpa.toFixed(2)),
      hipHingeMpa: Number(hinged.intradiscalPressureMpa.toFixed(2)),
      currentBulgeMm: Number(current.posteriorBulgeMm.toFixed(1)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter lumbar biomechanics & intervertebral disc nutrition model grounded in:
 * - Nachemson (1976) & Wilke et al. (1999) in vivo intradiscal pressure measurements
 * - Urban & Roberts (2003) avascular disc sponge-effect osmotic diffusion across cartilaginous endplates
 * - Adams & Dolan lumbar flexion wedge mechanics & posterolateral annular herniation onto spinal nerve roots
 */
export function simulateSpine(params: SpineParams): SpineOutput {
  const c = computeSpineCore(
    params.lumbarFlexionDeg,
    params.loadAndHoldKg,
    params.hipHingeAndBreakPct
  );

  let stateId: SpineStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.nerveRootCompressionPct >= 52 || c.posteriorBulgeMm >= 4.4 || c.intradiscalPressureMpa >= 1.95) {
    stateId = 'nerve_root_impingement';
    severity = 'urgent';
  } else if (c.posteriorBulgeMm >= 2.8 || c.intradiscalPressureMpa >= 1.38 || c.nerveRootCompressionPct >= 25) {
    stateId = 'annular_bulge_warning';
    severity = 'warning';
  } else if (c.spongeNutritionPct <= 58 || c.flexRaw >= 20) {
    stateId = 'slouch_sponge_starved';
    severity = 'caution';
  } else if (c.load >= 10 && c.hinge >= 0.65) {
    stateId = 'hip_hinge_protected';
    severity = 'normal';
  }

  return {
    intradiscalPressureMpa: Number(c.intradiscalPressureMpa.toFixed(2)),
    spongeNutritionPct: c.spongeNutritionPct,
    posteriorBulgeMm: Number(c.posteriorBulgeMm.toFixed(1)),
    nerveRootCompressionPct: c.nerveRootCompressionPct,
    flexionWedgeRatio: Number(c.flexionWedgeRatio.toFixed(3)),
    stateId,
    severity,
  };
}
