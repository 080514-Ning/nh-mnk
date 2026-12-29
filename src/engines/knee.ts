import type { SeverityLevel } from './alveolus';

export interface KneeParams {
  /** Mechanical compressive & shear load across tibiofemoral joint (15 - 100), default 32 (level walking vs deep squat/stair impact/pivot) */
  jointLoadIndex: number;
  /** Serum uric acid concentration in umol/L (220 - 680), default 340 (normal < 420 umol/L; > 420 crosses physiological solubility threshold -> MSU crystals) */
  serumUricAcidUmolL: number;
  /** Quadriceps stabilization, knee-sleeve proprioceptive offload, hydration & warmth protection (0 - 100%), default 80 */
  rehabSupportPct: number;
}

export type KneeStateId =
  | 'healthy_cushion'
  | 'meniscus_wear'
  | 'acute_gout'
  | 'severe_synovitis';

export type KneePresetId =
  | 'daily_protection'
  | 'squat_overload'
  | 'acute_gout_flare'
  | 'combined_degeneration';

export interface KneeOutput {
  /** Peak tibiofemoral contact stress (MPa), normal ~1.2 - 2.4 MPa, overload > 4.5 MPa */
  contactStressMPa: number;
  /** Effective weight-bearing hyaline cartilage thickness (mm), normal 3.2 - 3.6 mm down to ~1.4 mm */
  cartilageThicknessMm: number;
  /** Monosodium urate (MSU) saturation relative to physiological solubility threshold (%), >100% = supersaturation -> crystal precipitation */
  urateSaturationPct: number;
  /** Intra-articular synovial fluid effusion volume (mL), normal 2 - 4 mL, acute flare 25 - 65 mL */
  synovialEffusionMl: number;
  /** Normalized synovial inflammation & hyperemia index (0 - 1) for 3D synovial capsule tinting */
  inflammationIndex: number;
  /** Normalized mechanical meniscus/cartilage wear index (0 - 1) for 3D joint-space compression & cartilage sheen */
  cartilageWearIndex: number;
  /** Normalized MSU needle crystal deposition index (0 - 1) for 3D urate tophi reveal & scaling */
  urateCrystalIndex: number;
  stateId: KneeStateId;
  severity: SeverityLevel;
}

export interface KneeUrateCurvePoint {
  uricAcidUmolL: number;
  /** MSU crystal precipitation burden (0 - 100%) under current warmth/hydration & joint load */
  crystalPrecipitationPct: number;
  /** Combined synovial effusion / flare intensity (0 - 100%) under current parameters */
  flareSynovitisRiskPct: number;
  /** Reference curve under good hydration, warmth & quad support (rehabSupportPct = 90) */
  protectedCrystalPct: number;
}

/** Physiological monosodium urate solubility threshold in human plasma (~6.8-7.0 mg/dL = 420 umol/L) */
export const URATE_SOLUBILITY_THRESHOLD_UMOLL = 420;

export const DEFAULT_KNEE_PARAMS: KneeParams = {
  jointLoadIndex: 32,
  serumUricAcidUmolL: 340,
  rehabSupportPct: 80,
};

export interface KneePreset {
  id: KneePresetId;
  params: KneeParams;
}

export const KNEE_PRESETS: KneePreset[] = [
  {
    id: 'daily_protection',
    params: { jointLoadIndex: 32, serumUricAcidUmolL: 340, rehabSupportPct: 80 },
  },
  {
    id: 'squat_overload',
    params: { jointLoadIndex: 88, serumUricAcidUmolL: 360, rehabSupportPct: 26 },
  },
  {
    id: 'acute_gout_flare',
    params: { jointLoadIndex: 42, serumUricAcidUmolL: 580, rehabSupportPct: 35 },
  },
  {
    id: 'combined_degeneration',
    params: { jointLoadIndex: 92, serumUricAcidUmolL: 610, rehabSupportPct: 14 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeKneeCore(
  jointLoadIndex: number,
  serumUricAcidUmolL: number,
  rehabSupportPct: number
) {
  const load = clamp(jointLoadIndex, 15, 100);
  const ua = clamp(serumUricAcidUmolL, 220, 680);
  const rehab = clamp(rehabSupportPct, 0, 100);

  // 1. Biomechanical load & quadriceps/meniscus shock-absorption model
  // Strong quadriceps + neuromuscular alignment + warm sleeve offload up to ~38% of peak tibiofemoral shear/compression.
  const loadNorm = (load - 15) / 85; // 0..1
  const offloadFactor = 1.0 - 0.36 * (rehab / 100); // 1.0 (no support) -> 0.64 (optimal support)
  const effectiveLoad = clamp(loadNorm * offloadFactor * 1.18, 0, 1.25);

  // Tibiofemoral contact stress (MPa):
  // Normal walking (load=32, rehab=80) -> ~1.7 MPa; deep squat / unguarded stair impact (load=88, rehab=26) -> ~5.6 MPa
  const contactStressMPa = clamp(
    1.15 + effectiveLoad * 3.45 + Math.pow(Math.max(0, effectiveLoad - 0.45), 1.65) * 4.2,
    1.1,
    7.8
  );

  // Mechanical wear index (0..1): accelerates once contact stress exceeds ~3.2 MPa
  const mechanicalWear = clamp((contactStressMPa - 1.9) / 4.3, 0, 1);

  // 2. Uric acid solubility & monosodium urate (MSU) crystal precipitation model
  // At 37C physiological solubility is ~420 umol/L (~7.0 mg/dL).
  // Poor warmth/hydration (low rehabSupportPct) cools peripheral joint fluid & concentrates urate,
  // shifting effective precipitation threshold down toward ~392 umol/L.
  const effectiveThreshold = 420 - ((100 - rehab) / 100) * 28;
  const urateSaturationPct = clamp((ua / effectiveThreshold) * 100, 48, 178);

  // Crystal nucleation rises nonlinearly once supersaturation exceeds 100% (ua > effectiveThreshold)
  // Mechanical micro-trauma on cartilage surface also accelerates crystal nucleation ("seeding").
  const excessSat = Math.max(0, (urateSaturationPct - 96) / 62);
  const microTraumaSeeding = 1.0 + 0.22 * mechanicalWear;
  const urateCrystalIndex = clamp(
    Math.pow(excessSat, 1.42) * microTraumaSeeding,
    0,
    1
  );

  // 3. Hyaline cartilage thickness (mm): normal 3.4 - 3.6 mm; thins with chronic shear & crystal-driven enzyme breakdown
  const combinedCartilageStress = clamp(
    mechanicalWear * 0.78 + urateCrystalIndex * 0.32,
    0,
    1
  );
  const cartilageWearIndex = clamp(combinedCartilageStress, 0, 1);
  const cartilageThicknessMm = clamp(
    3.55 - cartilageWearIndex * 2.12,
    1.4,
    3.6
  );

  // 4. Synovial inflammation (NLRP3 inflammasome / IL-1beta response to MSU needles + mechanical synovitis)
  const crystalInflam = Math.pow(urateCrystalIndex, 0.85) * 0.88;
  const mechInflam = Math.max(0, mechanicalWear - 0.32) * 0.48;
  const synergyBonus =
    urateCrystalIndex > 0.35 && mechanicalWear > 0.45 ? 0.18 : 0;
  const inflammationIndex = clamp(
    crystalInflam + mechInflam + synergyBonus,
    0,
    1
  );

  // Synovial fluid volume (mL): normal 2.5 - 3.8 mL; mechanical synovitis 14 - 28 mL; acute gout / severe synovitis 30 - 65 mL
  const synovialEffusionMl = clamp(
    2.6 +
      Math.pow(inflammationIndex, 1.35) * 56.0 +
      mechanicalWear * 7.5,
    2.2,
    65.0
  );

  return {
    contactStressMPa,
    cartilageThicknessMm,
    urateSaturationPct,
    synovialEffusionMl,
    inflammationIndex,
    cartilageWearIndex,
    urateCrystalIndex,
    load,
    ua,
    rehab,
  };
}

/**
 * Generates the Serum Uric Acid (200 - 700 umol/L) vs MSU Crystal Precipitation & Synovitis Flare Curve,
 * clearly highlighting the 420 umol/L physiological urate solubility threshold and the protective shift
 * of hydration, warmth & quadriceps load-offloading.
 */
export function buildKneeLoadUrateCurve(
  params: KneeParams
): KneeUrateCurvePoint[] {
  const points: KneeUrateCurvePoint[] = [];
  for (let ua = 200; ua <= 700; ua += 25) {
    const cur = computeKneeCore(
      params.jointLoadIndex,
      ua,
      params.rehabSupportPct
    );
    const prot = computeKneeCore(30, ua, 90);
    points.push({
      uricAcidUmolL: ua,
      crystalPrecipitationPct: Math.round(cur.urateCrystalIndex * 100),
      flareSynovitisRiskPct: Math.round(cur.inflammationIndex * 100),
      protectedCrystalPct: Math.round(prot.urateCrystalIndex * 100),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter knee joint biomechanics & gout crystal physiology engine.
 * Grounded in Guyton & Hall Textbook of Medical Physiology (purine/urate metabolism & synovial mechanics)
 * and People's Medical Publishing House (人卫版) 《生理学》 & orthopedic biomechanics principles.
 * Explains tibiofemoral contact stress, meniscus hoop-stress distribution, the 420 umol/L serum urate
 * solubility threshold, NLRP3 crystal synovitis, quadriceps offload rationale, and ER red flags.
 * Strictly educational — provides no individualized clinical diagnosis or drug prescriptions.
 */
export function simulateKnee(params: KneeParams): KneeOutput {
  const c = computeKneeCore(
    params.jointLoadIndex,
    params.serumUricAcidUmolL,
    params.rehabSupportPct
  );

  let stateId: KneeStateId = 'healthy_cushion';
  let severity: SeverityLevel = 'normal';

  if (
    (c.urateCrystalIndex >= 0.48 && c.cartilageWearIndex >= 0.56) ||
    c.synovialEffusionMl >= 46 ||
    c.inflammationIndex >= 0.84
  ) {
    stateId = 'severe_synovitis';
    severity = 'urgent';
  } else if (
    c.urateCrystalIndex >= 0.34 ||
    c.urateSaturationPct >= 115
  ) {
    stateId = 'acute_gout';
    severity = c.synovialEffusionMl >= 32 ? 'warning' : 'caution';
  } else if (
    c.contactStressMPa >= 3.6 ||
    c.cartilageThicknessMm <= 2.75
  ) {
    stateId = 'meniscus_wear';
    severity = c.contactStressMPa >= 4.9 ? 'warning' : 'caution';
  }

  return {
    contactStressMPa: Number(c.contactStressMPa.toFixed(1)),
    cartilageThicknessMm: Number(c.cartilageThicknessMm.toFixed(2)),
    urateSaturationPct: Math.round(c.urateSaturationPct),
    synovialEffusionMl: Number(c.synovialEffusionMl.toFixed(1)),
    inflammationIndex: Number(c.inflammationIndex.toFixed(2)),
    cartilageWearIndex: Number(c.cartilageWearIndex.toFixed(2)),
    urateCrystalIndex: Number(c.urateCrystalIndex.toFixed(2)),
    stateId,
    severity,
  };
}
