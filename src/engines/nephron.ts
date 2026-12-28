import type { SeverityLevel } from './alveolus';

export interface NephronParams {
  /** Plasma glucose concentration (mmol/L), normal fasting 3.9 - 6.1, renal threshold ~10.0 */
  bloodGlucose: number;
  /** Glomerular capillary hydrostatic pressure PGC (mmHg), normal ~55 */
  glomerularPressure: number;
  /** Plasma colloid osmotic (oncotic) pressure pi_GC (mmHg), normal ~30 */
  oncoticPressure: number;
}

export type NephronStateId =
  | 'normal'
  | 'hypoglycemia'
  | 'prediabetes_alert'
  | 'diabetic_glycosuria'
  | 'hyperfiltration'
  | 'low_oncotic_edema'
  | 'hypoperfusion';

export interface NephronOutput {
  glucoseMgDl: number;
  bowmanPressure: number; // PBS fixed baseline ~15 mmHg
  netFiltrationPressure: number; // NFP = PGC - (PBS + pi_GC) (mmHg)
  gfr: number; // Estimated GFR (mL/min), normal ~125
  filteredGlucoseLoad: number; // mg/min
  reabsorbedGlucose: number; // mg/min (capped near TmG ~320 mg/min)
  urineGlucoseExcretion: number; // mg/min (0 below threshold)
  urineGlucosePlus: string; // "-", "+", "++", "+++", "++++"
  sglt2SaturationPct: number; // 0 - 100%
  osmoticDiuresisFactor: number; // 1.0 normal, up to 3.4 during glycosuria
  estimatedDailyUrineL: number; // L/day
  stateId: NephronStateId;
  severity: SeverityLevel;
}

export const DEFAULT_NEPHRON_PARAMS: NephronParams = {
  bloodGlucose: 5.2,
  glomerularPressure: 55,
  oncoticPressure: 30,
};

export interface NephronPreset {
  id: 'normal' | 'prediabetes' | 'diabetes' | 'hypoglycemia' | 'low_protein';
  params: NephronParams;
}

export const NEPHRON_PRESETS: NephronPreset[] = [
  { id: 'normal', params: { bloodGlucose: 5.2, glomerularPressure: 55, oncoticPressure: 30 } },
  { id: 'prediabetes', params: { bloodGlucose: 8.6, glomerularPressure: 56, oncoticPressure: 30 } },
  { id: 'diabetes', params: { bloodGlucose: 15.8, glomerularPressure: 60, oncoticPressure: 30 } },
  { id: 'hypoglycemia', params: { bloodGlucose: 3.1, glomerularPressure: 54, oncoticPressure: 30 } },
  { id: 'low_protein', params: { bloodGlucose: 5.4, glomerularPressure: 55, oncoticPressure: 21 } },
];

/**
 * Smooth physiological glucose reabsorption with realistic renal splay.
 * TmG ~ 320 mg/min; noticeable spillover begins near plasma glucose ~10.0 mmol/L (180 mg/dL) at normal GFR.
 */
export function computeGlucoseTitration(glucoseMmol: number, gfr: number) {
  const glucoseMgDl = glucoseMmol * 18.0;
  const filteredLoad = (gfr * glucoseMgDl) / 100.0; // mg/min
  const tmG = 320.0;

  // Threshold load where splay begins (~220 mg/min corresponds to ~10 mmol/L at GFR=125)
  const thresholdLoad = 225.0;
  let reabsorbed: number;

  if (filteredLoad <= thresholdLoad) {
    reabsorbed = filteredLoad;
  } else {
    // Smooth saturation curve approaching TmG asymptotically
    const excess = filteredLoad - thresholdLoad;
    const headroom = tmG - thresholdLoad;
    reabsorbed = thresholdLoad + headroom * (1 - Math.exp(-excess / (headroom * 1.15)));
  }

  const excreted = Math.max(0, filteredLoad - reabsorbed);
  const saturationPct = Math.min(100, (reabsorbed / tmG) * 100);

  return {
    glucoseMgDl,
    filteredLoad,
    reabsorbed,
    excreted,
    saturationPct,
  };
}

/**
 * Educational lumped-parameter model grounded in:
 * - Starling Filtration Balance: NFP = PGC - (PBS + pi_GC)
 * - GFR = Kf * NFP (Kf = 12.5 mL/min/mmHg)
 * - Proximal Tubule SGLT2 Transport Maximum (TmG) & Osmotic Diuresis
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 27-28).
 */
export function simulateNephron(params: NephronParams): NephronOutput {
  const { bloodGlucose, glomerularPressure, oncoticPressure } = params;
  const bowmanPressure = 15.0;
  const kf = 12.5;

  const netFiltrationPressure = Math.max(0, glomerularPressure - (bowmanPressure + oncoticPressure));
  const gfr = Math.min(240, Math.max(0, kf * netFiltrationPressure));

  const titration = computeGlucoseTitration(bloodGlucose, gfr);
  const { glucoseMgDl, filteredLoad, reabsorbed, excreted, saturationPct } = titration;

  let urineGlucosePlus = '-';
  if (excreted >= 180) urineGlucosePlus = '++++';
  else if (excreted >= 95) urineGlucosePlus = '+++';
  else if (excreted >= 35) urineGlucosePlus = '++';
  else if (excreted >= 5) urineGlucosePlus = '+';

  // Osmotic diuresis: unabsorbed glucose holds water in tubular lumen -> polyuria
  const osmoticDiuresisFactor = Number((1.0 + Math.min(2.4, excreted / 95)).toFixed(2));
  const gfrFlowScale = Math.max(0.15, Math.min(1.6, gfr / 125));
  const estimatedDailyUrineL = Number((1.5 * gfrFlowScale * osmoticDiuresisFactor).toFixed(2));

  let stateId: NephronStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (bloodGlucose < 3.9) {
    stateId = 'hypoglycemia';
    severity = bloodGlucose < 3.0 ? 'urgent' : 'warning';
  } else if (bloodGlucose >= 10.0 && excreted >= 5) {
    stateId = 'diabetic_glycosuria';
    severity = bloodGlucose >= 13.9 ? 'urgent' : 'warning';
  } else if (netFiltrationPressure < 4.0) {
    stateId = 'hypoperfusion';
    severity = 'urgent';
  } else if (oncoticPressure <= 23.5) {
    stateId = 'low_oncotic_edema';
    severity = 'warning';
  } else if (bloodGlucose >= 7.0) {
    stateId = 'prediabetes_alert';
    severity = 'caution';
  } else if (glomerularPressure >= 63) {
    stateId = 'hyperfiltration';
    severity = 'caution';
  }

  return {
    glucoseMgDl: Number(glucoseMgDl.toFixed(0)),
    bowmanPressure,
    netFiltrationPressure: Number(netFiltrationPressure.toFixed(1)),
    gfr: Number(gfr.toFixed(0)),
    filteredGlucoseLoad: Number(filteredLoad.toFixed(0)),
    reabsorbedGlucose: Number(reabsorbed.toFixed(0)),
    urineGlucoseExcretion: Number(excreted.toFixed(0)),
    urineGlucosePlus,
    sglt2SaturationPct: Number(saturationPct.toFixed(0)),
    osmoticDiuresisFactor,
    estimatedDailyUrineL,
    stateId,
    severity,
  };
}
