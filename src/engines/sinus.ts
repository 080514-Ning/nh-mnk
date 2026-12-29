import type { SeverityLevel } from './alveolus';

export interface SinusParams {
  /** Allergen (pollen/dust mite IgE) or viral mucosal irritation load (0 - 100), default 15 */
  allergenIrritantLoad: number;
  /** Ambient dry/cold air or dehydration burden impairing periciliary sol & ciliary beat (0 - 100), default 20 */
  mucosalDrynessColdPct: number;
  /** Warm isotonic saline nasal irrigation & gentle humidification care (0 - 100), default 70 */
  salineIrrigationPct: number;
}

export type SinusStateId =
  | 'clear_drainage'
  | 'allergic_rhinitis'
  | 'ostium_blockage'
  | 'acute_sinusitis';

export type SinusPresetId =
  | 'clear_airway'
  | 'pollen_allergy'
  | 'dry_congestion'
  | 'sinus_ostium_block';

export interface SinusOutput {
  /** Ostiomeatal complex (OMC) effective drainage patency (0 - 100%, Poiseuille r^4; normal >82%, blocked <28%) */
  ostiumPatencyPct: number;
  /** Total nasal airway airflow resistance (kPa/L/s; normal 0.15 - 0.30, severe congestion >0.85) */
  nasalResistanceKpa: number;
  /** Respiratory mucosal ciliary beat frequency (Hz; normal 12 - 15 Hz, impaired <6 Hz) */
  ciliaryBeatHz: number;
  /** Maxillary / paranasal sinus cavity gauge pressure (mmHg; normal 0 to -1, vacuum -12 or exudate buildup up to +18) */
  sinusPressureMmHg: number;
  /** Normalized mucosal & turbinate edema thickness index (0 - 1) for 3D swelling & chart cursor */
  swellingIndex: number;
  /** Normalized trapped maxillary/OMC mucus accumulation level (0 - 1) for 3D mucus pool height & opacity */
  mucusLevelIndex: number;
  /** Normalized mucosal hyperemia / venous engorgement tint index (0 - 1) for 3D color response */
  congestionColorIndex: number;
  stateId: SinusStateId;
  severity: SeverityLevel;
}

export interface SinusDrainageCurvePoint {
  /** Mucosal edema thickness burden along the OMC wall (0 - 100%) */
  edemaPct: number;
  /** Pure Poiseuille r^4 ostium/airway conductance (% of fully open lumen) */
  conductancePct: number;
  /** Effective mucociliary drainage clearance (%) incorporating current ciliary beat & saline hydration */
  clearancePct: number;
}

export const DEFAULT_SINUS_PARAMS: SinusParams = {
  allergenIrritantLoad: 15,
  mucosalDrynessColdPct: 20,
  salineIrrigationPct: 70,
};

export interface SinusPreset {
  id: SinusPresetId;
  params: SinusParams;
}

export const SINUS_PRESETS: SinusPreset[] = [
  {
    id: 'clear_airway',
    params: { allergenIrritantLoad: 15, mucosalDrynessColdPct: 20, salineIrrigationPct: 70 },
  },
  {
    id: 'pollen_allergy',
    params: { allergenIrritantLoad: 78, mucosalDrynessColdPct: 24, salineIrrigationPct: 55 },
  },
  {
    id: 'dry_congestion',
    params: { allergenIrritantLoad: 42, mucosalDrynessColdPct: 86, salineIrrigationPct: 18 },
  },
  {
    id: 'sinus_ostium_block',
    params: { allergenIrritantLoad: 92, mucosalDrynessColdPct: 78, salineIrrigationPct: 10 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeSinusCore(
  allergenIrritantLoad: number,
  mucosalDrynessColdPct: number,
  salineIrrigationPct: number
) {
  const irritant = clamp(allergenIrritantLoad, 0, 100);
  const dryness = clamp(mucosalDrynessColdPct, 0, 100);
  const saline = clamp(salineIrrigationPct, 0, 100);

  const irrN = irritant / 100;
  const dryN = dryness / 100;
  const salN = saline / 100;

  // Warm isotonic saline physically washes surface allergens/mediators, restores periciliary sol hydration,
  // and modestly reduces mucosal surface edema.
  const washoutRelief = salN * 0.42;
  const effectiveIrritant = clamp(irrN * (1 - washoutRelief * 0.78), 0, 1);
  const effectiveDryness = clamp(dryN * (1 - washoutRelief * 0.88), 0, 1);

  // Normalized mucosal & turbinate edema thickness (0 = baseline thin healthy mucosa, 1 = severe edematous swelling)
  // Allergens/viruses drive histamine vasodilation & plasma extravasation; dry/cold air adds reflex vasocongestion.
  const rawSwelling =
    effectiveIrritant * 0.52 +
    effectiveDryness * 0.36 +
    effectiveIrritant * effectiveDryness * 0.30 -
    salN * 0.09;
  const swellingIndex = clamp(rawSwelling, 0.03, 0.96);

  // Poiseuille r^4 law on the narrow Ostiomeatal Complex (OMC) ostium (natural diameter ~2-4 mm):
  // - Clear airway (swelling ~0.04): r ~ 0.978 -> patency ~ 91% (>82%)
  // - Pollen allergy (swelling ~0.37): r ~ 0.793 -> patency ~ 40% (allergic_rhinitis)
  // - Dry congestion (swelling ~0.55): r ~ 0.692 -> patency ~ 23% (<28%, ostium_blockage)
  // - Acute sinus ostium block (swelling ~0.92): r ~ 0.485 -> patency ~ 6% (acute_sinusitis)
  const ostiumRadiusNorm = clamp(1.0 - swellingIndex * 0.56, 0.30, 1.0);
  const ostiumPatencyPct = clamp(Math.pow(ostiumRadiusNorm, 4) * 100, 4, 98);

  // Nasal airway resistance (kPa/L/s) governed by inferior turbinate erectile plexus swelling (r^4 relationship):
  // Normal healthy adult bilateral nasal resistance: ~0.15 - 0.30 kPa/L/s; severe congestion: >0.85 - 1.45 kPa/L/s.
  const airwayRadiusNorm = clamp(1.0 - swellingIndex * 0.42 - effectiveIrritant * 0.14, 0.46, 1.0);
  const nasalResistanceKpa = clamp(0.18 / Math.pow(airwayRadiusNorm, 4), 0.15, 1.45);

  // Respiratory ciliary beat frequency (Hz):
  // Normal warm humid mucosa beats at 12 - 15 Hz; cold/dry air desiccates the watery periciliary sol layer,
  // and heavy inflammatory exudate / bacterial toxins slow cilia below 5 - 6 Hz. Warm isotonic saline restores beat.
  const ciliaryBeatHz = clamp(
    13.5 + salN * 1.3 - effectiveDryness * 7.6 - effectiveIrritant * 2.5 - swellingIndex * 1.4,
    3.4,
    15.0
  );

  // Mucus stasis & accumulation index (0 - 1):
  // Driven by goblet-cell hypersecretion (irritant) PLUS failure to drain through the high maxillary OMC ostium
  // (low patency + sluggish ciliary escalator).
  const drainageCapacity = clamp((ostiumPatencyPct / 100) * (ciliaryBeatHz / 13.5), 0.03, 1.15);
  const secretionLoad = clamp(0.08 + effectiveIrritant * 0.58 + effectiveDryness * 0.28, 0.06, 1.0);
  const stasisRatio = clamp((secretionLoad * (1.0 - Math.min(0.94, drainageCapacity))) / 0.68, 0, 1);
  const mucusLevelIndex = clamp(
    0.03 + stasisRatio * 0.90 + Math.max(0, (30 - ostiumPatencyPct) / 30) * 0.14 - salN * 0.05,
    0.03,
    0.98
  );

  // Paranasal sinus gauge pressure (mmHg):
  // - Patent OMC (>65%): atmospheric equilibrium (~0 to -0.8 mmHg)
  // - Allergic rhinitis (patency 34-65%): mild transient negative pressure (-1 to -3.5 mmHg)
  // - Dry/cold OMC blockage (patency <34%, low exudate pressure): vacuum negative pressure (-6 to -11.5 mmHg)
  // - Severe occlusion + heavy inflammatory exudate/pus buildup (patency <20% & high irritant/mucus):
  //   positive pressure (+8 to +18 mmHg -> throbbing cheek/brow ache worse bending forward)
  let sinusPressureMmHg: number;
  if (ostiumPatencyPct >= 65) {
    sinusPressureMmHg = -0.2 - ((100 - ostiumPatencyPct) / 35) * 0.7;
  } else if (irritant >= 78 && ostiumPatencyPct <= 22 && mucusLevelIndex >= 0.74) {
    const buildup = clamp((22 - ostiumPatencyPct) / 18, 0, 1) * clamp((mucusLevelIndex - 0.60) / 0.36, 0.3, 1);
    sinusPressureMmHg = 6.0 + buildup * 12.0;
  } else {
    const vacuumFactor = clamp((65 - ostiumPatencyPct) / 48, 0, 1);
    sinusPressureMmHg = -0.9 - vacuumFactor * 10.6;
  }
  sinusPressureMmHg = clamp(sinusPressureMmHg, -12.0, 18.0);

  // Mucosal hyperemia / venous engorgement color index (0 - 1)
  const congestionColorIndex = clamp(
    0.08 + effectiveIrritant * 0.66 + swellingIndex * 0.30 - salN * 0.06,
    0.05,
    1.0
  );

  return {
    irritant,
    dryness,
    saline,
    swellingIndex,
    ostiumPatencyPct,
    nasalResistanceKpa,
    ciliaryBeatHz,
    sinusPressureMmHg,
    mucusLevelIndex,
    congestionColorIndex,
  };
}

/**
 * Generates a Poiseuille r^4 Ostium Conductance & Mucociliary Clearance curve across mucosal edema (0 - 100%).
 * Highlights the sharp non-linear collapse inflection point (~35-50% edema) where a small extra swelling
 * abruptly seals the narrow 2-4 mm Ostiomeatal Complex (OMC).
 */
export function buildSinusDrainageCurve(params: SinusParams): SinusDrainageCurvePoint[] {
  const core = computeSinusCore(
    params.allergenIrritantLoad,
    params.mucosalDrynessColdPct,
    params.salineIrrigationPct
  );
  // Relative ciliary escalator efficiency under current hydration/saline environment (0.28 - 1.05)
  const ciliaEfficiency = clamp(core.ciliaryBeatHz / 13.5, 0.25, 1.05);
  const points: SinusDrainageCurvePoint[] = [];

  for (let edemaPct = 0; edemaPct <= 100; edemaPct += 5) {
    const eNorm = edemaPct / 100;
    const rNorm = clamp(1.0 - eNorm * 0.56, 0.30, 1.0);
    const conductancePct = clamp(Math.pow(rNorm, 4) * 100, 3.0, 100.0);
    // Effective drainage clearance depends on both OMC conductance AND active ciliary sweep
    const clearancePct = clamp(
      conductancePct * (0.24 + 0.76 * ciliaEfficiency) * (1.0 - eNorm * 0.12),
      2.0,
      100.0
    );
    points.push({
      edemaPct,
      conductancePct: Number(conductancePct.toFixed(1)),
      clearancePct: Number(clearancePct.toFixed(1)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter nasal & paranasal sinus physiology model grounded in:
 * - Guyton & Hall Textbook of Medical Physiology (Ch. 38 Respiratory Air Conditioning & Nasal Resistance)
 * - People's Medical Publishing House 《生理学》 (Upper Airway Conditioning & Mucociliary Clearance)
 * - Poiseuille's Law (Conductance proportional to r^4) applied to inferior turbinates & Ostiomeatal Complex (OMC)
 * - Dual-layer periciliary sol / mucus gel mucociliary escalator (~12-15 Hz ciliary beat frequency)
 *
 * Strict educational boundary: Explains airflow physics, ciliary clearance, safe warm isotonic saline
 * irrigation technique, and clinical ER red flags. Does NOT provide individualized diagnosis or prescriptions.
 */
export function simulateSinus(params: SinusParams): SinusOutput {
  const c = computeSinusCore(
    params.allergenIrritantLoad,
    params.mucosalDrynessColdPct,
    params.salineIrrigationPct
  );

  let stateId: SinusStateId = 'clear_drainage';
  let severity: SeverityLevel = 'normal';

  if (
    (c.ostiumPatencyPct <= 22 && c.sinusPressureMmHg >= 6.0) ||
    (c.ostiumPatencyPct <= 18 && c.irritant >= 78 && c.mucusLevelIndex >= 0.74)
  ) {
    stateId = 'acute_sinusitis';
    severity = 'urgent';
  } else if (c.ostiumPatencyPct < 30 || c.ciliaryBeatHz < 6.2 || c.sinusPressureMmHg <= -7.0) {
    stateId = 'ostium_blockage';
    severity = c.ostiumPatencyPct < 22 || c.ciliaryBeatHz < 5.0 ? 'warning' : 'caution';
  } else if (c.irritant >= 45 || c.nasalResistanceKpa >= 0.42 || c.ostiumPatencyPct < 72) {
    stateId = 'allergic_rhinitis';
    severity = c.nasalResistanceKpa >= 0.75 ? 'warning' : 'caution';
  }

  return {
    ostiumPatencyPct: Math.round(c.ostiumPatencyPct),
    nasalResistanceKpa: Number(c.nasalResistanceKpa.toFixed(2)),
    ciliaryBeatHz: Number(c.ciliaryBeatHz.toFixed(1)),
    sinusPressureMmHg: Number(c.sinusPressureMmHg.toFixed(1)),
    swellingIndex: Number(c.swellingIndex.toFixed(2)),
    mucusLevelIndex: Number(c.mucusLevelIndex.toFixed(2)),
    congestionColorIndex: Number(c.congestionColorIndex.toFixed(2)),
    stateId,
    severity,
  };
}
