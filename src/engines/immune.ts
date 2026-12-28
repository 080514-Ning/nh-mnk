import type { SeverityLevel } from './alveolus';

export interface ImmuneParams {
  /** Allergen exposure & IgE cross-linking trigger intensity on mast cells (0 - 100 %), normal 0% */
  allergenLoad: number;
  /** Minutes elapsed since allergen exposure (0 - 45 min), rapid progression window */
  minutesElapsed: number;
  /** Intramuscular epinephrine dose (0 - 0.5 mg), adult first-line lateral thigh IM dose = 0.3 mg */
  epinephrineDoseMg: number;
}

export type ImmuneStateId =
  | 'normal'
  | 'mild_allergy'
  | 'anaphylaxis_airway_shock'
  | 'epinephrine_rescue';

export type ImmunePresetId =
  | 'normal'
  | 'mild_hives'
  | 'laryngeal_shock'
  | 'epi_rescued';

export interface ImmuneOutput {
  /** Mast cell degranulation & systemic histamine surge (0 - 100%) */
  histamineBurstPct: number;
  /** Arteriolar vasodilation & endothelial capillary leak intensity (0 - 100%) */
  vasodilationPct: number;
  /** Systemic mean arterial pressure MAP (mmHg): normal ~92, shock <65, critical <50 */
  mapMmHg: number;
  /** Laryngeal / vocal-fold submucosal angioedema thickness (0 - 5.4 mm) */
  laryngealEdemaMm: number;
  /** Effective glottic airway patency / lumen openness (100% open -> 14% near-occluded) */
  airwayOpenPct: number;
  /** Relative Poiseuille upper-airway resistance multiplier (1/r^4: 1.0x -> ~45x) */
  airwayResistanceX: number;
  /** Overall anaphylactic shock & asphyxiation crisis risk (0 - 100%) */
  anaphylaxisRiskPct: number;
  stateId: ImmuneStateId;
  severity: SeverityLevel;
}

export interface ImmuneCurvePoint {
  allergenLoad: number;
  mapMmHg: number;
  airwayOpenPct: number;
  mapNoEpiMmHg: number;
  airwayNoEpiPct: number;
}

export const DEFAULT_IMMUNE_PARAMS: ImmuneParams = {
  allergenLoad: 0,
  minutesElapsed: 0,
  epinephrineDoseMg: 0,
};

export interface ImmunePreset {
  id: ImmunePresetId;
  params: ImmuneParams;
}

export const IMMUNE_PRESETS: ImmunePreset[] = [
  {
    id: 'normal',
    params: { allergenLoad: 0, minutesElapsed: 0, epinephrineDoseMg: 0 },
  },
  {
    id: 'mild_hives',
    params: { allergenLoad: 32, minutesElapsed: 10, epinephrineDoseMg: 0 },
  },
  {
    id: 'laryngeal_shock',
    params: { allergenLoad: 88, minutesElapsed: 14, epinephrineDoseMg: 0 },
  },
  {
    id: 'epi_rescued',
    params: { allergenLoad: 88, minutesElapsed: 14, epinephrineDoseMg: 0.3 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeImmuneCore(
  allergenLoad: number,
  minutesElapsed: number,
  epinephrineDoseMg: number
) {
  const load = clamp(allergenLoad, 0, 100);
  const mins = clamp(minutesElapsed, 0, 45);
  const epi = clamp(epinephrineDoseMg, 0, 0.5);

  // Rapid IgE-FcεRI degranulation kinetics: immediate trigger + fast ramp over 5-20 min
  const timeFactor = load <= 0.5 ? 0 : 0.46 + 0.54 * (1 - Math.exp(-mins / 7.5));
  // Epinephrine β2-adrenergic cAMP elevation stabilizes mast cells and suppresses further release
  const epiNorm = clamp(epi / 0.3, 0, 1.35);
  const mastStabilization = 1 - 0.36 * Math.min(1.15, epiNorm);

  // Nonlinear threshold acceleration once IgE cross-linking exceeds ~40%
  const loadNorm = load / 100;
  const nonlinearDrive = load <= 0.5 ? 0 : 0.65 * loadNorm + 0.35 * Math.pow(loadNorm, 1.85);
  const rawHistamine = clamp(nonlinearDrive * timeFactor * 108, 0, 100);
  const histamineBurstPct = Math.round(clamp(rawHistamine * mastStabilization, 0, 100));

  // Histamine H1 endothelial NO release + gap widening -> massive arteriolar vasodilation & plasma leak
  // Epinephrine α1-adrenergic vasoconstriction powerfully restores SVR & cuts capillary hydrostatic leak
  const rawVasodilation = clamp(rawHistamine * 1.04, 0, 100);
  const epiAlphaTone = epiNorm * 68;
  const vasodilationPct = Math.round(clamp(rawVasodilation - epiAlphaTone, 0, 100));

  // Systemic Mean Arterial Pressure (MAP): normal ~92 mmHg; drops into distributive shock (<65) as SVR & plasma volume collapse
  const mapDrop = 45.5 * Math.pow(rawVasodilation / 100, 1.25);
  const epiPressorRecovery = epiNorm * (26.0 + 13.5 * (rawVasodilation / 100));
  const mapMmHg = Math.round(clamp(92.0 - mapDrop + epiPressorRecovery, 44, 108));

  // Loose laryngeal submucosa (Reinke space & aryepiglottic folds) swells rapidly from plasma extravasation
  const rawEdemaMm = 5.3 * Math.pow(rawHistamine / 100, 1.18);
  const epiDecongestion = epiNorm * 3.15;
  const laryngealEdemaMm = Number(clamp(rawEdemaMm - epiDecongestion, 0, 5.4).toFixed(1));

  // Effective glottic airway radius ratio r/r0 (1.0 -> 0.38): Poiseuille resistance scales as 1 / r^4!
  const radiusRatio = clamp(1.0 - (laryngealEdemaMm / 5.4) * 0.62, 0.36, 1.0);
  const airwayOpenPct = Math.round(clamp(radiusRatio * radiusRatio * 100, 13, 100));
  const airwayResistanceX = Number(clamp(1 / Math.pow(radiusRatio, 4), 1.0, 58.0).toFixed(1));

  // Composite crisis index combining distributive hypotension (MAP < 65) + laryngeal asphyxiation (airway < 50%)
  const shockTerm = clamp((80 - mapMmHg) / 34, 0, 1);
  const airwayTerm = clamp((78 - airwayOpenPct) / 62, 0, 1);
  const anaphylaxisRiskPct = Math.round(
    clamp((Math.max(shockTerm, airwayTerm) * 0.65 + (shockTerm + airwayTerm) * 0.175) * 100, 0, 100)
  );

  return {
    load,
    mins,
    epi,
    rawHistamine,
    histamineBurstPct,
    vasodilationPct,
    mapMmHg,
    laryngealEdemaMm,
    airwayOpenPct,
    airwayResistanceX,
    anaphylaxisRiskPct,
  };
}

/**
 * Computes MAP (mmHg) & Glottic Airway Openness (%) across 0-100% Allergen/Histamine load
 * at the current elapsed time and epinephrine dose for live SVG plotting in PhysiologyChart.tsx.
 */
export function computeAnaphylaxisCurve(params: ImmuneParams): ImmuneCurvePoint[] {
  const points: ImmuneCurvePoint[] = [];
  const evalMinutes = Math.max(12, params.minutesElapsed);
  for (let load = 0; load <= 100; load += 5) {
    const cur = computeImmuneCore(load, evalMinutes, params.epinephrineDoseMg);
    const noEpi = computeImmuneCore(load, evalMinutes, 0);
    points.push({
      allergenLoad: load,
      mapMmHg: cur.mapMmHg,
      airwayOpenPct: cur.airwayOpenPct,
      mapNoEpiMmHg: noEpi.mapMmHg,
      airwayNoEpiPct: noEpi.airwayOpenPct,
    });
  }
  return points;
}

/**
 * Educational lumped-parameter model grounded in:
 * - Type I IgE-Mediated Hypersensitivity & Mast Cell Degranulation (Histamine, Leukotrienes, PAF)
 * - Distributive Anaphylactic Shock (SVR collapse + endothelial capillary leak -> MAP crash)
 * - Supraglottic / Vocal-Fold Angioedema & Poiseuille Upper-Airway Resistance (R ∝ 1/r^4 -> Stridor)
 * - First-Line IM Epinephrine Pharmacodynamics (α1 vasoconstriction/decongestion + β2 bronchodilation/mast stabilization)
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 35) & WAO 2020 Anaphylaxis Guidance.
 */
export function simulateImmune(params: ImmuneParams): ImmuneOutput {
  const c = computeImmuneCore(
    params.allergenLoad,
    params.minutesElapsed,
    params.epinephrineDoseMg
  );

  let stateId: ImmuneStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (c.load >= 48 && c.epi >= 0.2 && c.mapMmHg >= 68 && c.airwayOpenPct >= 46) {
    stateId = 'epinephrine_rescue';
    severity = 'caution';
  } else if (c.mapMmHg < 68 || c.airwayOpenPct < 52 || c.anaphylaxisRiskPct >= 52) {
    stateId = 'anaphylaxis_airway_shock';
    severity = c.mapMmHg < 62 || c.airwayOpenPct < 40 ? 'urgent' : 'warning';
  } else if (c.load >= 12 || c.histamineBurstPct >= 14) {
    stateId = 'mild_allergy';
    severity = 'caution';
  }

  return {
    histamineBurstPct: c.histamineBurstPct,
    vasodilationPct: c.vasodilationPct,
    mapMmHg: c.mapMmHg,
    laryngealEdemaMm: c.laryngealEdemaMm,
    airwayOpenPct: c.airwayOpenPct,
    airwayResistanceX: c.airwayResistanceX,
    anaphylaxisRiskPct: c.anaphylaxisRiskPct,
    stateId,
    severity,
  };
}
