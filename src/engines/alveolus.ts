export type SeverityLevel = 'normal' | 'caution' | 'warning' | 'urgent';

export interface AlveolusParams {
  /** Alveolar ventilation V_A (L/min), normal ~4.2 */
  ventilation: number;
  /** Blood-gas barrier thickness T (micrometers), normal ~0.5 */
  membraneThickness: number;
  /** Pulmonary capillary perfusion Q (L/min), normal ~5.0 */
  bloodFlow: number;
  /** Inspired oxygen fraction FiO2 (%), ambient air 21% */
  inspiredO2Pct: number;
}

export type AlveolusStateId =
  | 'normal'
  | 'mild_hypoxia'
  | 'diffusion_impairment'
  | 'hypercapnia'
  | 'severe_hypoxia';

export interface AlveolusOutput {
  alveolarPO2: number; // PAO2 (mmHg)
  alveolarPCO2: number; // PACO2 (mmHg)
  arterialPO2: number; // PaO2 (mmHg)
  saO2: number; // Oxygen saturation (%)
  diffusionFluxIndex: number; // Normalized O2 flux (0.15 - 1.8)
  co2ClearanceIndex: number; // Normalized CO2 removal (0.2 - 1.8)
  vqRatio: number; // V/Q ratio, normal ~0.84
  transitTimeSec: number; // RBC capillary transit time (s), normal ~0.75
  stateId: AlveolusStateId;
  severity: SeverityLevel;
}

export const DEFAULT_ALVEOLUS_PARAMS: AlveolusParams = {
  ventilation: 4.2,
  membraneThickness: 0.5,
  bloodFlow: 5.0,
  inspiredO2Pct: 21,
};

export interface AlveolusPreset {
  id: 'normal' | 'altitude' | 'edema' | 'hypoventilation';
  params: AlveolusParams;
}

export const ALVEOLUS_PRESETS: AlveolusPreset[] = [
  { id: 'normal', params: { ventilation: 4.2, membraneThickness: 0.5, bloodFlow: 5.0, inspiredO2Pct: 21 } },
  { id: 'altitude', params: { ventilation: 6.2, membraneThickness: 0.5, bloodFlow: 5.8, inspiredO2Pct: 14 } },
  { id: 'edema', params: { ventilation: 5.2, membraneThickness: 2.3, bloodFlow: 5.6, inspiredO2Pct: 21 } },
  { id: 'hypoventilation', params: { ventilation: 2.0, membraneThickness: 0.9, bloodFlow: 4.8, inspiredO2Pct: 21 } },
];

/** Hill approximation of the oxyhemoglobin dissociation curve (P50 = 26.8 mmHg, n = 2.7). */
export function hillSaturation(po2: number): number {
  const clamped = Math.max(1, po2);
  const p50 = 26.8;
  const n = 2.7;
  const pN = Math.pow(clamped, n);
  const p50N = Math.pow(p50, n);
  return (100 * pN) / (pN + p50N);
}

/**
 * Educational lumped-parameter model grounded in:
 * - Alveolar Gas Equation: PAO2 = PiO2 - PACO2 / R
 * - Fick's Law of Diffusion: V_dot ~ D * A * (PA - Pc) / T
 * - Hill Equation for SaO2
 * Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 40-41).
 */
export function simulateAlveolus(params: AlveolusParams): AlveolusOutput {
  const { ventilation, membraneThickness, bloodFlow, inspiredO2Pct } = params;

  const pBarometric = 760;
  const pWaterVapor = 47;
  const piO2 = (pBarometric - pWaterVapor) * (inspiredO2Pct / 100);

  // Resting metabolic CO2 production ~200 mL/min -> PACO2 = 0.863 * VCO2 / VA
  const vco2 = 200;
  const alveolarPCO2 = Math.min(95, Math.max(18, (0.863 * vco2) / Math.max(0.8, ventilation)));

  // Respiratory exchange ratio R = 0.8
  const alveolarPO2 = Math.max(22, piO2 - alveolarPCO2 / 0.8);

  // RBC capillary transit time: ~0.75 s at Q = 5.0 L/min
  const transitTimeSec = Math.max(0.22, 0.75 * (5.0 / Math.max(1.5, bloodFlow)));

  // Diffusion equilibration factor (Fick's law: inversely proportional to membrane thickness T)
  const thicknessRatio = Math.max(0.3, membraneThickness) / 0.5;
  const diffusionRateConst = 2.9 / thicknessRatio;
  const equilibrationFrac = 1 - Math.exp(-diffusionRateConst * (transitTimeSec / 0.25) * 0.42);

  // Mixed venous PO2 ~ 40 mmHg
  const pvO2 = 40;
  const vqRatio = ventilation / Math.max(1.0, bloodFlow);

  // Small physiological shunt (~2-3 mmHg) + mild V/Q mismatch penalty when V/Q drops sharply
  const vqPenalty = vqRatio < 0.55 ? (0.55 - vqRatio) * 18 : 0;
  const endCapillaryPO2 = pvO2 + (alveolarPO2 - pvO2) * equilibrationFrac;
  const arterialPO2 = Math.max(24, endCapillaryPO2 - 2.5 - vqPenalty);

  const saO2 = Math.min(99.5, Math.max(35, hillSaturation(arterialPO2)));

  // Normalized visual flux indices for particle engine
  const gradO2 = Math.max(0, alveolarPO2 - pvO2) / 58;
  const diffusionFluxIndex = Math.min(1.8, Math.max(0.15, (gradO2 / thicknessRatio) * (0.65 + 0.35 * Math.min(1.4, bloodFlow / 5.0))));
  const co2ClearanceIndex = Math.min(1.8, Math.max(0.2, (ventilation / 4.2) / Math.pow(thicknessRatio, 0.45)));

  let stateId: AlveolusStateId = 'normal';
  let severity: SeverityLevel = 'normal';

  if (saO2 < 89.5) {
    stateId = 'severe_hypoxia';
    severity = 'urgent';
  } else if (membraneThickness >= 1.35 && saO2 < 94.5) {
    stateId = 'diffusion_impairment';
    severity = 'warning';
  } else if (alveolarPCO2 >= 50) {
    stateId = 'hypercapnia';
    severity = 'warning';
  } else if (saO2 < 94.8 || alveolarPCO2 > 46 || membraneThickness >= 1.35) {
    stateId = 'mild_hypoxia';
    severity = 'caution';
  }

  return {
    alveolarPO2: Number(alveolarPO2.toFixed(1)),
    alveolarPCO2: Number(alveolarPCO2.toFixed(1)),
    arterialPO2: Number(arterialPO2.toFixed(1)),
    saO2: Number(saO2.toFixed(1)),
    diffusionFluxIndex: Number(diffusionFluxIndex.toFixed(2)),
    co2ClearanceIndex: Number(co2ClearanceIndex.toFixed(2)),
    vqRatio: Number(vqRatio.toFixed(2)),
    transitTimeSec: Number(transitTimeSec.toFixed(2)),
    stateId,
    severity,
  };
}
