import type { SeverityLevel } from './alveolus';

export interface VeinParams {
  /** Continuous motionless sitting duration (0 - 12 hours), default 0.5 h */
  sittingHours: number;
  /** Calf muscle pump / ankle-pump contractions per hour (0 - 40 /hr), default 25 /hr */
  anklePumpPerHr: number;
  /** Improper mechanical calf massage / hot-compress force applied to swollen leg (0 - 100 %), default 0 % */
  calfMassageForce: number;
}

export type VeinStateId =
  | 'normal'
  | 'venous_stasis'
  | 'acute_dvt'
  | 'pe_embolism_alert';

export type VeinPresetId =
  | 'normal'
  | 'prolonged_sitting'
  | 'acute_dvt'
  | 'massage_pe_crisis';

export interface VeinOutput {
  /** Peak deep femoral/popliteal venous return velocity (cm/s): normal 18-32, stasis <10, DVT <5 */
  venousVelocityCmS: number;
  /** Ankle / deep calf venous hydrostatic pressure (mmHg): quiet sitting ~85-92, active calf pump ~24-36 */
  hydrostaticPressureMmHg: number;
  /** Valve-sinus thrombus cross-sectional lumen occlusion (0 - 95 %) */
  thrombusOcclusionPct: number;
  /** Acute clot-detachment -> pulmonary embolism (PE) fatal risk (0 - 99 %) */
  peEmbolismRiskPct: number;
  /** Unilateral calf circumference swelling difference vs healthy leg (0.0 - 4.8 cm; >=3.0 cm clinical Wells red flag) */
  calfSwellingDiffCm: number;
  /** Venous valve closure competence (0 - 100 %) */
  valveCompetencePct: number;
  stateId: VeinStateId;
  severity: SeverityLevel;
}

export interface VeinStasisCurvePoint {
  sittingHours: number;
  /** Thrombus occlusion (%) at current ankle-pump frequency */
  occlusionCurrentPct: number;
  /** Reference thrombus occlusion (%) if doing 25 ankle pumps/hr */
  occlusionProtectedPct: number;
  /** Deep calf venous pressure (mmHg) at current ankle-pump frequency */
  pressureMmHg: number;
}

export const DEFAULT_VEIN_PARAMS: VeinParams = {
  sittingHours: 0.5,
  anklePumpPerHr: 25,
  calfMassageForce: 0,
};

export interface VeinPreset {
  id: VeinPresetId;
  params: VeinParams;
}

export const VEIN_PRESETS: VeinPreset[] = [
  {
    id: 'normal',
    params: { sittingHours: 0.5, anklePumpPerHr: 25, calfMassageForce: 0 },
  },
  {
    id: 'prolonged_sitting',
    params: { sittingHours: 4.5, anklePumpPerHr: 4, calfMassageForce: 0 },
  },
  {
    id: 'acute_dvt',
    params: { sittingHours: 8.5, anklePumpPerHr: 0, calfMassageForce: 0 },
  },
  {
    id: 'massage_pe_crisis',
    params: { sittingHours: 8.5, anklePumpPerHr: 0, calfMassageForce: 78 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeVeinCore(
  sittingHours: number,
  anklePumpPerHr: number,
  calfMassageForce: number
) {
  const hrs = clamp(sittingHours, 0, 12);
  const pump = clamp(anklePumpPerHr, 0, 40);
  const massage = clamp(calfMassageForce, 0, 100);

  // Muscle-pump efficacy factor (0 = complete calf pump shutdown, 1 = rhythmic hourly ankle pump >=25/hr)
  // Grounded in Guyton & Hall Ch. 15: rhythmic skeletal-muscle pumping lowers ankle venous pressure from ~90 to ~25 mmHg
  const pumpFrac = clamp(pump / 28, 0, 1);
  const pumpEfficiency = Math.pow(pumpFrac, 0.72);

  // 1. Hydrostatic venous column pressure (mmHg):
  // Quiet sitting without calf pump -> full ~88-92 mmHg hydrostatic column pressing on valve leaflets
  // Hourly ankle pumping (20-30/hr) periodically empties valve sinuses -> drops effective pressure to ~26-34 mmHg
  const sittingBuild = clamp(hrs / 2.2, 0, 1);
  const baseHydrostatic = 24 + 66 * sittingBuild * (1 - 0.76 * pumpEfficiency);

  // 2. Virchow's Triad stasis index -> valve-sinus thrombus growth (%)
  // Stasis grows nonlinearly after ~2 hours when calf muscle pump is absent (economy-class syndrome / desk stasis)
  // Performing >=20-30 ankle pumps/hr flushes hypoxic valve-sinus pockets & flattens thrombus accumulation sharply!
  const stasisDriver = Math.max(0, hrs - 0.8) * (1.0 - 0.86 * pumpEfficiency);
  let thrombusOcclusionPct = 0;
  if (stasisDriver > 0.15) {
    thrombusOcclusionPct = clamp(
      94 * (1 - Math.exp(-Math.pow(stasisDriver / 5.4, 1.85))),
      0,
      94
    );
  }
  // If user applies violent massage to a formed clot, part of the loose proximal tail breaks off slightly reducing local bulk
  // while spiking PE detachment risk dramatically!
  const detachedShare = thrombusOcclusionPct >= 22 ? (massage / 100) * 0.16 : 0;
  const residualOcclusionPct = clamp(thrombusOcclusionPct * (1 - detachedShare), 0, 94);

  // Add upstream congestion pressure from luminal venous outflow obstruction
  const hydrostaticPressureMmHg = clamp(
    baseHydrostatic + (residualOcclusionPct / 100) * 18,
    22,
    108
  );

  // 3. Peak deep venous flow velocity (cm/s):
  // Normal active pump ~22-32 cm/s; sitting immobile drops to ~4-8 cm/s; occlusive DVT falls toward ~1-4 cm/s
  const pumpBoostVelocity = 19.5 * pumpEfficiency;
  const baselineFlow = 6.2 - 2.6 * sittingBuild;
  const obstructionFactor = Math.max(0.14, 1 - (residualOcclusionPct / 100) * 0.88);
  const venousVelocityCmS = clamp((baselineFlow + pumpBoostVelocity) * obstructionFactor, 0.9, 34.0);

  // 4. Unilateral calf circumference swelling difference (cm):
  // Elevated venous pressure + thrombus outflow block pushes Starling interstitial fluid into calf tissues (>=3 cm = Wells red flag)
  const edemaDrive =
    (residualOcclusionPct / 100) * 3.8 +
    Math.max(0, (hydrostaticPressureMmHg - 55) / 50) * 0.95;
  const calfSwellingDiffCm = clamp(edemaDrive, 0, 4.8);

  // 5. Valve closure competence (%): chronic distension + thrombus wedging impairs cusp apposition
  const valveCompetencePct = Math.round(
    clamp(100 - (residualOcclusionPct * 0.58 + Math.max(0, hydrostaticPressureMmHg - 60) * 0.35), 18, 100)
  );

  // 6. Pulmonary Embolism (PE) acute detachment risk (%):
  // Baseline spontaneous embolization rises with large friable DVT;
  // Improper calf massage or hot compress (vasodilation + shear squeezing) rockets detachment risk toward 85-98%!
  const clotBurden = clamp((thrombusOcclusionPct - 18) / 68, 0, 1);
  const spontaneousPe = clotBurden > 0 ? 6 + 26 * Math.pow(clotBurden, 1.35) : 0;
  const mechanicalShearPe =
    clotBurden > 0.08
      ? (massage / 100) * (32 + 62 * Math.pow(clotBurden, 0.72))
      : (massage / 100) * 3;
  const peEmbolismRiskPct = Math.round(clamp(spontaneousPe + mechanicalShearPe, 0, 99));

  return {
    hrs,
    pump,
    massage,
    venousVelocityCmS,
    hydrostaticPressureMmHg,
    thrombusOcclusionPct: Math.round(residualOcclusionPct),
    peEmbolismRiskPct,
    calfSwellingDiffCm,
    valveCompetencePct,
  };
}

/**
 * Computes Virchow stasis thrombus growth across 0-12 hours sitting:
 * - Active curve at current ankle-pump frequency
 * - Protected baseline curve at 25 ankle pumps/hr (demonstrating hourly ankle-pump efficacy)
 */
export function computeVeinStasisCurve(params: VeinParams): VeinStasisCurvePoint[] {
  const points: VeinStasisCurvePoint[] = [];
  for (let h = 0; h <= 12; h += 0.5) {
    const cur = computeVeinCore(h, params.anklePumpPerHr, 0);
    const prot = computeVeinCore(h, 25, 0);
    points.push({
      sittingHours: h,
      occlusionCurrentPct: cur.thrombusOcclusionPct,
      occlusionProtectedPct: prot.thrombusOcclusionPct,
      pressureMmHg: Math.round(cur.hydrostaticPressureMmHg),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Guyton & Hall Textbook of Medical Physiology (Ch. 15: Venous Valves, Hydrostatic Column & Skeletal Muscle Pump)
 * - Virchow's Triad (Venous Stasis inside Hypoxic Valve Sinus Pockets -> Fibrin-RBC Deep Vein Thrombosis)
 * - Mechanical Shear Detachment & Acute Pulmonary Embolism (PE) Contraindication to Massage/Heat
 */
export function simulateVein(params: VeinParams): VeinOutput {
  const c = computeVeinCore(
    params.sittingHours,
    params.anklePumpPerHr,
    params.calfMassageForce
  );

  let stateId: VeinStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.peEmbolismRiskPct >= 48 || (c.thrombusOcclusionPct >= 25 && c.massage >= 25)) {
    stateId = 'pe_embolism_alert';
    severity = 'urgent';
  } else if (c.thrombusOcclusionPct >= 42 || c.calfSwellingDiffCm >= 2.2) {
    stateId = 'acute_dvt';
    severity = c.thrombusOcclusionPct >= 62 ? 'urgent' : 'warning';
  } else if (c.thrombusOcclusionPct >= 14 || c.hydrostaticPressureMmHg >= 68 || c.venousVelocityCmS < 11) {
    stateId = 'venous_stasis';
    severity = 'caution';
  }

  return {
    venousVelocityCmS: Number(c.venousVelocityCmS.toFixed(1)),
    hydrostaticPressureMmHg: Math.round(c.hydrostaticPressureMmHg),
    thrombusOcclusionPct: c.thrombusOcclusionPct,
    peEmbolismRiskPct: c.peEmbolismRiskPct,
    calfSwellingDiffCm: Number(c.calfSwellingDiffCm.toFixed(1)),
    valveCompetencePct: c.valveCompetencePct,
    stateId,
    severity,
  };
}
