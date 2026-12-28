import type { SeverityLevel } from './alveolus';

export interface PelvisMaleParams {
  /** Spermatic cord rotation angle around its longitudinal axis (0 - 720 deg), normal 0 deg */
  torsionAngleDeg: number;
  /** Time elapsed from sudden scrotal pain onset to surgical detorsion (0 - 24 hr), golden window <= 6 hr */
  elapsedHours: number;
  /** High-attachment "bell-clapper" tunica vaginalis laxity & cremasteric spasm predisposition (0 - 100%) */
  bellClapperLaxity: number;
}

export type PelvisMaleStateId =
  | 'normal'
  | 'venous_congestion'
  | 'golden_window_emergency'
  | 'irreversible_necrosis';

export type PelvisMalePresetId =
  | 'normal'
  | 'early_twist_180'
  | 'golden_4h_360'
  | 'delayed_14h_540';

export type DopplerSignalLevel = 'normal' | 'reduced' | 'absent';

export interface PelvisMaleOutput {
  /** Testicular arterial perfusion (% of baseline); drops sharply >= 360 deg */
  arterialFlowPct: number;
  /** Pampiniform venous plexus congestion & intratesticular swelling pressure (0 - 100%) */
  venousCongestionPct: number;
  /** Expected testicular salvage / viability probability (0 - 100%); ~90-100% <6h, cliff after 6-12h */
  salvageRatePct: number;
  /** Cumulative seminiferous tubular ischemic necrosis progress (0 - 100%) */
  ischemicDamagePct: number;
  /** Color Doppler ultrasound intratesticular blood flow signature */
  dopplerSignal: DopplerSignalLevel;
  stateId: PelvisMaleStateId;
  severity: SeverityLevel;
}

export interface SalvageCurvePoint {
  hours: number;
  salvageRatePct: number;
  ischemicDamagePct: number;
}

export const DEFAULT_PELVIS_MALE_PARAMS: PelvisMaleParams = {
  torsionAngleDeg: 0,
  elapsedHours: 0,
  bellClapperLaxity: 20,
};

export interface PelvisMalePreset {
  id: PelvisMalePresetId;
  params: PelvisMaleParams;
}

export const PELVIS_MALE_PRESETS: PelvisMalePreset[] = [
  {
    id: 'normal',
    params: { torsionAngleDeg: 0, elapsedHours: 0, bellClapperLaxity: 20 },
  },
  {
    id: 'early_twist_180',
    params: { torsionAngleDeg: 180, elapsedHours: 2, bellClapperLaxity: 65 },
  },
  {
    id: 'golden_4h_360',
    params: { torsionAngleDeg: 360, elapsedHours: 4, bellClapperLaxity: 80 },
  },
  {
    id: 'delayed_14h_540',
    params: { torsionAngleDeg: 540, elapsedHours: 14, bellClapperLaxity: 85 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computePelvisMaleCore(
  torsionAngleDeg: number,
  elapsedHours: number,
  bellClapperLaxity: number
) {
  const angle = clamp(torsionAngleDeg, 0, 720);
  const hours = clamp(elapsedHours, 0, 24);
  const laxity = clamp(bellClapperLaxity, 0, 100);

  // Low-pressure thin-walled pampiniform veins compress FIRST (already severe by 180-270 deg)
  const venousBase =
    angle <= 60
      ? (angle / 60) * 14
      : clamp(14 + 86 * (1 - Math.exp(-((angle - 60) / 145))), 0, 100);
  const venousCongestionPct = Math.round(clamp(venousBase + (angle > 90 ? hours * 1.4 : 0), 0, 100));

  // Higher-pressure muscular testicular artery resists briefly, then collapses rapidly between 240 and 540 deg
  let arterialFlow: number;
  if (angle <= 90) {
    arterialFlow = 100 - (angle / 90) * 8;
  } else if (angle <= 360) {
    const u = (angle - 90) / 270;
    arterialFlow = 92 - 74 * Math.pow(u, 1.45);
  } else {
    const u = clamp((angle - 360) / 240, 0, 1);
    arterialFlow = 18 * Math.pow(1 - u, 1.8);
  }
  // Progressive compartment edema inside rigid tunica albuginea further chokes residual flow over hours
  if (angle >= 180) {
    arterialFlow = Math.max(0, arterialFlow - hours * 0.9);
  }
  const arterialFlowPct = Math.round(clamp(arterialFlow, 0, 100));

  // Classic 6-hour golden salvage window (Campbell-Walsh Urology):
  // Complete torsion (>=360 deg): <6h ~90-100%, 6-12h drops steeply to ~50-25%, >12-24h <10%
  // Partial torsion (180-300 deg): slower ischemic progression, still declines sharply past 8-12h
  const ischemiaSeverity = clamp((100 - arterialFlowPct) / 100, 0, 1);
  let salvageRate = 100;
  if (angle >= 90 && hours > 0) {
    // Effective ischemic half-life shortens dramatically with complete arterial cutoff
    const t50 = 16.5 - 8.2 * Math.pow(ischemiaSeverity, 0.85); // ~8.3h at complete 360-540 deg cutoff
    const steepness = 2.6 + 1.1 * ischemiaSeverity;
    const rawSurv = 100 / (1 + Math.pow(hours / Math.max(3.5, t50), steepness));
    // Slight baseline salvage penalty for prolonged venous stasis even in partial torsion
    const stasisPenalty = venousCongestionPct > 55 ? (venousCongestionPct - 55) * 0.08 * Math.min(1, hours / 6) : 0;
    salvageRate = clamp(rawSurv - stasisPenalty, 3, 100);
  } else if (angle >= 360) {
    // Even at 0h onset, acute surgical emergency exists (salvage still ~98% if operated right away)
    salvageRate = 98;
  }

  const salvageRatePct = Math.round(salvageRate);
  const ischemicDamagePct = Math.round(clamp(100 - salvageRatePct, 0, 100));

  const dopplerSignal: DopplerSignalLevel =
    arterialFlowPct <= 18 ? 'absent' : arterialFlowPct <= 62 ? 'reduced' : 'normal';

  return {
    angle,
    hours,
    laxity,
    arterialFlowPct,
    venousCongestionPct,
    salvageRatePct,
    ischemicDamagePct,
    dopplerSignal,
  };
}

/**
 * Computes testicular salvage probability (%) vs delay time (0-24 h)
 * at the current torsion angle for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeSalvageByHours(params: PelvisMaleParams): SalvageCurvePoint[] {
  const effectiveAngle = params.torsionAngleDeg < 180 ? 360 : params.torsionAngleDeg;
  const points: SalvageCurvePoint[] = [];
  for (let h = 0; h <= 24; h += 1) {
    const c = computePelvisMaleCore(effectiveAngle, h, params.bellClapperLaxity);
    points.push({
      hours: h,
      salvageRatePct: c.salvageRatePct,
      ischemicDamagePct: c.ischemicDamagePct,
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Bell-Clapper Deformity & Cremasteric Spasm-Triggered Spermatic Cord Torsion
 * - Venous-First Occlusion -> Intratesticular Tunica Albuginea Compartment Pressure -> Arterial Cutoff
 * - 6-Hour Golden Salvage Window & Emergency Scrotal Color Doppler Ultrasound
 * Reference: Campbell-Walsh-Wein Urology & People's Medical Publishing House Surgery (外科学).
 */
export function simulatePelvisMale(params: PelvisMaleParams): PelvisMaleOutput {
  const c = computePelvisMaleCore(
    params.torsionAngleDeg,
    params.elapsedHours,
    params.bellClapperLaxity
  );

  let stateId: PelvisMaleStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.salvageRatePct < 45 || (c.arterialFlowPct <= 22 && c.hours >= 8)) {
    stateId = 'irreversible_necrosis';
    severity = 'urgent';
  } else if (c.angle >= 270 || c.arterialFlowPct <= 45) {
    stateId = 'golden_window_emergency';
    severity = 'urgent';
  } else if (c.angle >= 120 || c.venousCongestionPct >= 40) {
    stateId = 'venous_congestion';
    severity = 'warning';
  }

  return {
    arterialFlowPct: c.arterialFlowPct,
    venousCongestionPct: c.venousCongestionPct,
    salvageRatePct: c.salvageRatePct,
    ischemicDamagePct: c.ischemicDamagePct,
    dopplerSignal: c.dopplerSignal,
    stateId,
    severity,
  };
}
