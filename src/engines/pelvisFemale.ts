import type { SeverityLevel } from './alveolus';

export interface PelvisFemaleParams {
  /** Menstrual cycle day (1 - 28); Days 18 - 26 represent the peak vascular luteal phase */
  cycleDay: number;
  /** Sudden intra-abdominal pressure surge or pelvic impact intensity (0 - 100%), normal 10% */
  intraAbdominalImpact: number;
  /** Hours delayed after sudden lower-abdominal pain (e.g., masking pain with analgesics), 0 - 12 hr */
  delayHours: number;
}

export type PelvisFemaleStateId =
  | 'normal'
  | 'luteal_tension'
  | 'active_internal_bleed'
  | 'hemorrhagic_shock_alert';

export type PelvisFemalePresetId =
  | 'follicular_safe'
  | 'luteal_peak_intact'
  | 'acute_rupture_bleed'
  | 'delayed_shock_crisis';

export interface PelvisFemaleOutput {
  /** Corpus luteum neo-capillary vascularity & wall fragility (0 - 100%) */
  lutealVascularityPct: number;
  /** Active intraperitoneal bleeding rate from torn luteal capillaries (0 - 320 mL/hr) */
  bleedingRateMlPerHr: number;
  /** Cumulative free blood pooled in Pouch of Douglas & pelvic cavity (0 - 1600 mL) */
  hemoperitoneumMl: number;
  /** Shock Index (HR / SBP): normal 0.50 - 0.70; >0.90 occult hemorrhage; >=1.0 shock red flag */
  shockIndex: number;
  /** Estimated hemoglobin drop trend (0 - 5.5 g/dL) */
  hemoglobinDropGdl: number;
  /** Whether rupture threshold has been crossed */
  isRuptured: boolean;
  stateId: PelvisFemaleStateId;
  severity: SeverityLevel;
}

export interface BleedTrajectoryPoint {
  hours: number;
  hemoperitoneumMl: number;
  shockIndex: number;
}

export const DEFAULT_PELVIS_FEMALE_PARAMS: PelvisFemaleParams = {
  cycleDay: 22,
  intraAbdominalImpact: 10,
  delayHours: 0,
};

export interface PelvisFemalePreset {
  id: PelvisFemalePresetId;
  params: PelvisFemaleParams;
}

export const PELVIS_FEMALE_PRESETS: PelvisFemalePreset[] = [
  {
    id: 'follicular_safe',
    params: { cycleDay: 9, intraAbdominalImpact: 20, delayHours: 0 },
  },
  {
    id: 'luteal_peak_intact',
    params: { cycleDay: 22, intraAbdominalImpact: 25, delayHours: 0 },
  },
  {
    id: 'acute_rupture_bleed',
    params: { cycleDay: 23, intraAbdominalImpact: 72, delayHours: 2.5 },
  },
  {
    id: 'delayed_shock_crisis',
    params: { cycleDay: 24, intraAbdominalImpact: 88, delayHours: 6.5 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computePelvisFemaleCore(
  cycleDay: number,
  intraAbdominalImpact: number,
  delayHours: number
) {
  const day = clamp(cycleDay, 1, 28);
  const impact = clamp(intraAbdominalImpact, 0, 100);
  const hours = clamp(delayHours, 0, 12);

  // Ovulation occurs around Day 14; neo-angiogenic corpus luteum peaks in vascularity Days 19-25
  let vascularity: number;
  if (day <= 14) {
    vascularity = 10 + (day / 14) * 14;
  } else {
    const peakGauss = Math.exp(-Math.pow((day - 22.0) / 3.8, 2));
    vascularity = 22 + 73 * peakGauss;
  }
  const lutealVascularityPct = Math.round(clamp(vascularity, 8, 96));

  // Rupture occurs when luteal vascular tension * impact exceeds capsule tear threshold
  const stressIndex = (lutealVascularityPct / 100) * (impact / 100);
  const ruptureThreshold = 0.34;
  const isRuptured = lutealVascularityPct >= 48 && stressIndex >= ruptureThreshold;

  let bleedingRateMlPerHr = 0;
  if (isRuptured) {
    const tearExcess = clamp((stressIndex - ruptureThreshold) / (0.95 - ruptureThreshold), 0.08, 1);
    bleedingRateMlPerHr = Math.round(45 + 245 * Math.pow(tearExcess, 0.92));
  }

  // Initial tear releases an acute burst (~60-120 mL), then accumulates with delayHours
  const initialBurst = isRuptured ? 55 + (bleedingRateMlPerHr / 290) * 95 : 0;
  const hemoperitoneumMl = Math.round(
    clamp(initialBurst + bleedingRateMlPerHr * hours * 0.85, 0, 1600)
  );

  // Hypovolemic compensation: young healthy women hold BP relatively steady until ~750-1000 mL lost,
  // while heart rate climbs first -> Shock Index (HR/SBP) rises early before overt hypotension!
  const lossFrac = clamp(hemoperitoneumMl / 1500, 0, 1);
  const hr = 72 + 58 * Math.pow(lossFrac, 1.15);
  const sbp = 116 - 42 * Math.pow(Math.max(0, lossFrac - 0.18) / 0.82, 1.45);
  const shockIndex = Number(clamp(hr / Math.max(68, sbp), 0.55, 1.85).toFixed(2));

  // Hemoglobin dilution lags slightly behind acute blood loss, dropping steadily over hours
  const hbDrop = Number(clamp((hemoperitoneumMl / 310) * (0.45 + 0.55 * Math.min(1, hours / 4)), 0, 5.5).toFixed(1));

  return {
    day,
    impact,
    hours,
    lutealVascularityPct,
    bleedingRateMlPerHr,
    hemoperitoneumMl,
    shockIndex,
    hemoglobinDropGdl: hbDrop,
    isRuptured,
  };
}

/**
 * Computes cumulative pelvic hemoperitoneum (mL) & Shock Index across 0-12 h delay
 * for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeBleedTrajectory(params: PelvisFemaleParams): BleedTrajectoryPoint[] {
  // When currently unruptured, preview a representative ruptured luteal bleed (impact=70, day>=21)
  // so the user always sees the time-sensitive internal hemorrhage risk curve clearly
  const previewDay = params.cycleDay < 17 ? 22 : params.cycleDay;
  const previewImpact = params.intraAbdominalImpact < 55 ? 72 : params.intraAbdominalImpact;
  const points: BleedTrajectoryPoint[] = [];
  for (let h = 0; h <= 12; h += 1) {
    const c = computePelvisFemaleCore(previewDay, previewImpact, h);
    points.push({
      hours: h,
      hemoperitoneumMl: c.hemoperitoneumMl,
      shockIndex: c.shockIndex,
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Post-Ovulatory Corpus Luteum Neo-Angiogenesis & High-Fragility Thin-Walled Capillaries
 * - Intra-Abdominal Pressure Surge / Impact -> Luteal Capsule Tear & Intraperitoneal Hemorrhage
 * - Pouch of Douglas Blood Pooling (Rectal Tenesmus), Shock Index (HR/SBP) & Ectopic Pregnancy Rule-Out
 * Reference: Williams Gynecology & People's Medical Publishing House Obstetrics & Gynecology (妇产科学).
 */
export function simulatePelvisFemale(params: PelvisFemaleParams): PelvisFemaleOutput {
  const c = computePelvisFemaleCore(
    params.cycleDay,
    params.intraAbdominalImpact,
    params.delayHours
  );

  let stateId: PelvisFemaleStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.hemoperitoneumMl >= 750 || c.shockIndex >= 0.98) {
    stateId = 'hemorrhagic_shock_alert';
    severity = 'urgent';
  } else if (c.isRuptured || c.hemoperitoneumMl >= 120) {
    stateId = 'active_internal_bleed';
    severity = c.hemoperitoneumMl >= 420 ? 'urgent' : 'warning';
  } else if (c.lutealVascularityPct >= 65) {
    stateId = 'luteal_tension';
    severity = 'caution';
  }

  return {
    lutealVascularityPct: c.lutealVascularityPct,
    bleedingRateMlPerHr: c.bleedingRateMlPerHr,
    hemoperitoneumMl: c.hemoperitoneumMl,
    shockIndex: c.shockIndex,
    hemoglobinDropGdl: c.hemoglobinDropGdl,
    isRuptured: c.isRuptured,
    stateId,
    severity,
  };
}
