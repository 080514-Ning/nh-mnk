import type { SeverityLevel } from './alveolus';

export interface SkinParams {
  /** Hypothalamic thermal set point (36.5 - 40.0 °C), normal ~37.0 °C */
  setPointC: number;
  /** Core body temperature (35.5 - 41.5 °C), normal ~37.0 °C */
  coreTempC: number;
  /** Ambient air temperature (5 - 45 °C), comfortable ~24 °C */
  ambientTempC: number;
  /** Ambient relative humidity (20 - 95%), comfortable ~45% */
  humidityPct: number;
}

export type SkinStateId =
  | 'normal'
  | 'fever_rising_chill'
  | 'fever_defervescence'
  | 'heat_exhaustion'
  | 'heatstroke_alert'
  | 'hypothermia_risk';

export type SkinPresetId = 'normal' | 'fever_chill' | 'fever_sweat' | 'heatstroke';

export interface SkinOutput {
  /** Core temperature minus hypothalamic set point (°C) */
  tempErrorC: number;
  /** Cutaneous capillary vasodilation (10 - 100%); low = cold pale chills, high = flushed heat shedding */
  vasodilationPct: number;
  /** Eccrine sweat secretion drive (0 - 100%) */
  sweatRatePct: number;
  /** Evaporative efficiency (8 - 98%), collapsing steeply as relative humidity exceeds 65-85% */
  evapEfficiencyPct: number;
  /** Effective evaporative heat removal (Watts) */
  evapCoolingWatts: number;
  /** Dry radiative + convective heat loss (Watts; can turn negative when ambient > skin temp) */
  dryHeatLossWatts: number;
  /** Net body heat balance (Watts): >0 heat accumulating, <0 cooling down, ~0 balanced */
  netHeatBalanceW: number;
  /** Estimated skin surface temperature (°C) */
  skinTempC: number;
  /** Arrector pili / shivering intensity (0 - 1) for 3D goosebump tilt animation */
  piloerectionIntensity: number;
  stateId: SkinStateId;
  severity: SeverityLevel;
}

export interface SkinHumidityPoint {
  humidityPct: number;
  evapEfficiencyPct: number;
  evapCoolingWatts: number;
  netHeatBalanceW: number;
}

export const DEFAULT_SKIN_PARAMS: SkinParams = {
  setPointC: 37.0,
  coreTempC: 37.0,
  ambientTempC: 24,
  humidityPct: 45,
};

export interface SkinPreset {
  id: SkinPresetId;
  params: SkinParams;
}

export const SKIN_PRESETS: SkinPreset[] = [
  {
    id: 'normal',
    params: { setPointC: 37.0, coreTempC: 37.0, ambientTempC: 24, humidityPct: 45 },
  },
  {
    id: 'fever_chill',
    params: { setPointC: 39.2, coreTempC: 37.6, ambientTempC: 24, humidityPct: 45 },
  },
  {
    id: 'fever_sweat',
    params: { setPointC: 37.2, coreTempC: 38.8, ambientTempC: 24, humidityPct: 45 },
  },
  {
    id: 'heatstroke',
    params: { setPointC: 37.0, coreTempC: 40.3, ambientTempC: 38, humidityPct: 86 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeSkinCore(
  setPointC: number,
  coreTempC: number,
  ambientTempC: number,
  humidityPct: number
) {
  const sp = clamp(setPointC, 36.5, 40.0);
  const core = clamp(coreTempC, 35.5, 41.5);
  const amb = clamp(ambientTempC, 5, 45);
  const rh = clamp(humidityPct, 20, 95);

  const tempErrorC = core - sp;

  // Hypothalamic error drives cutaneous vasomotor tone; ambient provides mild peripheral modulation
  const vasodilationPct = Math.round(clamp(48 + tempErrorC * 34 + (amb - 24) * 0.7, 10, 100));

  // Chills / shivering & arrector pili activation when core lags below set point or in cold air
  const coldDrive =
    Math.max(0, (-tempErrorC - 0.2) / 1.2) + Math.max(0, (14 - amb) / 14) * 0.5;
  const piloerectionIntensity = clamp(coldDrive, 0, 1);

  // Eccrine sweat gland drive when core exceeds set point or ambient heat loads skin
  const sweatRatePct = Math.round(
    clamp(Math.max(0, (tempErrorC - 0.1) * 58) + Math.max(0, (amb - 30) * 3.0), 0, 100)
  );

  // Vapor-pressure gradient drops nonlinearly at high relative humidity (>65-85%)
  const rhNorm = clamp((rh - 20) / 75, 0, 1);
  const evapEfficiencyPct = Math.round(clamp(98 - 90 * Math.pow(rhNorm, 1.65), 8, 98));

  // Heat generation (BMR + shivering thermogenesis + Q10 fever boost)
  const metabolicW = 85 + piloerectionIntensity * 145 + Math.max(0, core - 37.0) * 18;

  // Dry heat loss (radiation + convection) proportional to skin-to-air gradient & cutaneous blood flow
  const skinTempC = clamp(core - (3.8 - 0.032 * vasodilationPct), 27.0, 40.5);
  const dryHeatLossWatts = (skinTempC - amb) * (4.2 + 0.045 * vasodilationPct);

  // Evaporative cooling (insensible baseline + active sweating scaled by humidity efficiency)
  const evapFrac = evapEfficiencyPct / 100;
  const evapCoolingWatts = (18 + (sweatRatePct / 100) * 320) * evapFrac;

  const netHeatBalanceW = metabolicW - (dryHeatLossWatts + evapCoolingWatts);

  return {
    sp,
    core,
    amb,
    rh,
    tempErrorC,
    vasodilationPct,
    sweatRatePct,
    evapEfficiencyPct,
    evapCoolingWatts,
    dryHeatLossWatts,
    netHeatBalanceW,
    skinTempC,
    piloerectionIntensity,
  };
}

/**
 * Computes evaporative cooling power and net heat balance across 20%-95% relative humidity
 * at the user's current set point, core temperature, and ambient temperature.
 */
export function computeEvapByHumidity(params: SkinParams): SkinHumidityPoint[] {
  const points: SkinHumidityPoint[] = [];
  for (let rh = 20; rh <= 95; rh += 5) {
    const c = computeSkinCore(params.setPointC, params.coreTempC, params.ambientTempC, rh);
    points.push({
      humidityPct: rh,
      evapEfficiencyPct: c.evapEfficiencyPct,
      evapCoolingWatts: Math.round(c.evapCoolingWatts),
      netHeatBalanceW: Math.round(c.netHeatBalanceW),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Hypothalamic Preoptic Set-Point Control (Fever vs Hyperthermia/Heatstroke)
 * - Cutaneous Vasomotor Heat Shunting & Arrector Pili Cold Defense
 * - Eccrine Sweat Secretion vs Ambient Humidity-Limited Evaporation
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 74) & PMPH Physiology.
 */
export function simulateSkin(params: SkinParams): SkinOutput {
  const c = computeSkinCore(
    params.setPointC,
    params.coreTempC,
    params.ambientTempC,
    params.humidityPct
  );

  let stateId: SkinStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.core < 36.0) {
    stateId = 'hypothermia_risk';
    severity = c.core < 35.0 ? 'urgent' : 'warning';
  } else if (
    (c.core >= 39.8 && c.sp <= 37.5) ||
    (c.core >= 39.4 && c.sp <= 37.5 && c.netHeatBalanceW > 0)
  ) {
    stateId = 'heatstroke_alert';
    severity = 'urgent';
  } else if (
    c.sp <= 37.5 &&
    (c.core >= 38.0 || (c.amb >= 33 && c.evapEfficiencyPct <= 55 && c.netHeatBalanceW > 15))
  ) {
    stateId = 'heat_exhaustion';
    severity = c.core >= 39.0 ? 'warning' : 'caution';
  } else if (c.sp >= 37.8 && c.tempErrorC <= -0.3) {
    stateId = 'fever_rising_chill';
    severity = c.sp >= 39.0 ? 'warning' : 'caution';
  } else if (c.core >= 37.6 && (c.tempErrorC >= 0.3 || c.sp >= 37.8)) {
    stateId = 'fever_defervescence';
    severity = c.core >= 39.2 ? 'warning' : 'caution';
  }

  return {
    tempErrorC: Number(c.tempErrorC.toFixed(1)),
    vasodilationPct: c.vasodilationPct,
    sweatRatePct: c.sweatRatePct,
    evapEfficiencyPct: c.evapEfficiencyPct,
    evapCoolingWatts: Math.round(c.evapCoolingWatts),
    dryHeatLossWatts: Math.round(c.dryHeatLossWatts),
    netHeatBalanceW: Math.round(c.netHeatBalanceW),
    skinTempC: Number(c.skinTempC.toFixed(1)),
    piloerectionIntensity: Number(c.piloerectionIntensity.toFixed(2)),
    stateId,
    severity,
  };
}
