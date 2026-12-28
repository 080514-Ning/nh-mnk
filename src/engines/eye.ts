import type { SeverityLevel } from './alveolus';

export interface EyeParams {
  /** Ambient room light brightness (0 - 100%), normal bright room ~75%; dark room phone scrolling ~4-8% */
  ambientLightPct: number;
  /** Baseline anatomical iridocorneal anterior chamber angle width (8 - 42 deg), normal wide ~34 deg, narrow <20 deg */
  angleWidthDeg: number;
  /** Ciliary body aqueous humor secretion rate multiplier (0.6 - 1.8), normal 1.0 */
  aqueousProduction: number;
}

export type EyeStateId =
  | 'normal'
  | 'narrow_angle_watch'
  | 'subacute_halo_warning'
  | 'acute_angle_closure';

export type EyePresetId = 'normal' | 'dark_phone_narrow' | 'acute_glaucoma' | 'wide_angle_dark';

export interface EyeOutput {
  /** Dynamic pupil diameter driven by ambient light (2.5 - 7.6 mm) */
  pupilDiameterMm: number;
  /** Effective open drainage angle after peripheral iris crowding (2 - 42 deg) */
  effectiveAngleDeg: number;
  /** Trabecular meshwork & Schlemm's canal aqueous outflow facility (14 - 100%) */
  outflowPct: number;
  /** Goldmann intraocular pressure IOP (mmHg): normal 10-21 mmHg; acute angle-closure 45-62 mmHg */
  iopMmHg: number;
  /** Optic nerve head compression & ischemia stress (0 - 100%) */
  opticStressPct: number;
  stateId: EyeStateId;
  severity: SeverityLevel;
}

export interface EyeLightPoint {
  ambientLightPct: number;
  pupilDiameterMm: number;
  iopMmHg: number;
}

export const DEFAULT_EYE_PARAMS: EyeParams = {
  ambientLightPct: 75,
  angleWidthDeg: 34,
  aqueousProduction: 1.0,
};

export interface EyePreset {
  id: EyePresetId;
  params: EyeParams;
}

export const EYE_PRESETS: EyePreset[] = [
  {
    id: 'normal',
    params: { ambientLightPct: 75, angleWidthDeg: 34, aqueousProduction: 1.0 },
  },
  {
    id: 'dark_phone_narrow',
    params: { ambientLightPct: 12, angleWidthDeg: 21, aqueousProduction: 1.05 },
  },
  {
    id: 'acute_glaucoma',
    params: { ambientLightPct: 4, angleWidthDeg: 13, aqueousProduction: 1.15 },
  },
  {
    id: 'wide_angle_dark',
    params: { ambientLightPct: 5, angleWidthDeg: 36, aqueousProduction: 1.0 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeEyeCore(ambientLightPct: number, angleWidthDeg: number, aqueousProduction: number) {
  const light = clamp(ambientLightPct, 0, 100);
  const baseAngle = clamp(angleWidthDeg, 8, 42);
  const prod = clamp(aqueousProduction, 0.6, 1.8);

  // Dark adaptation dilates the pupil nonlinearly (2.5 mm bright -> 7.6 mm pitch dark)
  const darkFrac = Math.pow(1 - light / 100, 1.35);
  const pupilDiameterMm = 2.5 + 5.1 * darkFrac;

  // Dilated iris bunches into the periphery, crowding an already shallow angle (<20 deg)
  const dilationLoad = clamp((pupilDiameterMm - 3.2) / 4.4, 0, 1);
  const crowdMultiplier = baseAngle < 22 ? 1.0 + ((22 - baseAngle) / 14) * 0.65 : 0.72;
  const effectiveAngleDeg = clamp(baseAngle - dilationLoad * 11.5 * crowdMultiplier, 2.0, 42.0);

  // Trabecular outflow stays open above ~18 deg, then collapses sharply below 12 deg (pupillary block + apposition)
  let outflowFacility: number;
  if (effectiveAngleDeg >= 20) {
    outflowFacility = 0.92 + 0.08 * clamp((effectiveAngleDeg - 20) / 18, 0, 1);
  } else if (effectiveAngleDeg >= 10) {
    const t = (effectiveAngleDeg - 10) / 10;
    outflowFacility = 0.24 + 0.68 * Math.pow(t, 1.45);
  } else {
    const t = clamp((effectiveAngleDeg - 2) / 8, 0, 1);
    outflowFacility = 0.055 + 0.185 * Math.pow(t, 1.35);
  }
  outflowFacility = clamp(outflowFacility, 0.055, 1.0);

  // Modified Goldmann equation: IOP = Pv (~9 mmHg) + (F / C)
  const iopMmHg = clamp(9.0 + (4.8 * prod) / outflowFacility, 10.0, 66.0);
  const outflowPct = Math.round(clamp(outflowFacility * 100, 6, 100));
  const opticStressPct = Math.round(clamp(((iopMmHg - 19) / 36) * 100, 0, 100));

  return {
    light,
    baseAngle,
    prod,
    pupilDiameterMm,
    effectiveAngleDeg,
    outflowPct,
    iopMmHg,
    opticStressPct,
  };
}

/**
 * Computes IOP & pupil diameter across 0%-100% ambient light at the user's current angle width
 * and aqueous production—highlighting why dark rooms spike IOP ONLY in anatomically narrow angles!
 */
export function computeIopByLight(params: EyeParams): EyeLightPoint[] {
  const points: EyeLightPoint[] = [];
  for (let light = 0; light <= 100; light += 5) {
    const c = computeEyeCore(light, params.angleWidthDeg, params.aqueousProduction);
    points.push({
      ambientLightPct: light,
      pupilDiameterMm: Number(c.pupilDiameterMm.toFixed(1)),
      iopMmHg: Number(c.iopMmHg.toFixed(1)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Pupillary Light Reflex & Peripheral Iris Crowding
 * - Trabecular Meshwork / Schlemm's Canal Outflow Resistance
 * - Goldmann Intraocular Pressure Equation (IOP = Pv + F / C) & Acute Angle-Closure Glaucoma
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 50) & AAO Glaucoma PPP.
 */
export function simulateEye(params: EyeParams): EyeOutput {
  const c = computeEyeCore(
    params.ambientLightPct,
    params.angleWidthDeg,
    params.aqueousProduction
  );

  let stateId: EyeStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.iopMmHg >= 38) {
    stateId = 'acute_angle_closure';
    severity = 'urgent';
  } else if (c.iopMmHg >= 25) {
    stateId = 'subacute_halo_warning';
    severity = c.iopMmHg >= 31 ? 'warning' : 'caution';
  } else if (c.baseAngle <= 20 || c.iopMmHg >= 21.5) {
    stateId = 'narrow_angle_watch';
    severity = 'caution';
  }

  return {
    pupilDiameterMm: Number(c.pupilDiameterMm.toFixed(1)),
    effectiveAngleDeg: Number(c.effectiveAngleDeg.toFixed(1)),
    outflowPct: c.outflowPct,
    iopMmHg: Number(c.iopMmHg.toFixed(1)),
    opticStressPct: c.opticStressPct,
    stateId,
    severity,
  };
}
