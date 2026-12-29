import type { SeverityLevel } from './alveolus';

export interface BoneParams {
  /** Daily weight-bearing & resistance mechanical load stimulus (0 - 100%), normal 55 - 80% (Wolff's law osteocyte sclerostin suppression) */
  mechanicalLoadPct: number;
  /** Calcium & Vitamin D nutritional supply (15 - 100%), normal 75 - 100% (deficiency triggers secondary PTH surge & bone resorption) */
  calciumVitDSupplyPct: number;
  /** Age / postmenopausal estrogen decline or glucocorticoid-driven osteoclast hyper-resorption imbalance (0 - 100%), normal 10 - 25% */
  remodelingImbalancePct: number;
}

export type BoneStateId =
  | 'robust_remodeling'
  | 'osteopenia_warning'
  | 'osteoporosis_thinning'
  | 'fragility_fracture_risk';

export type BonePresetId =
  | 'normal'
  | 'sedentary_low_vitd'
  | 'postmenopausal_osteoporosis'
  | 'severe_fragility';

export interface BoneOutput {
  /** Osteoblast bone-formation rate index (20 - 125 % baseline) */
  osteoblastRate: number;
  /** Osteoclast bone-resorption rate index (45 - 195 % baseline) */
  osteoclastRate: number;
  /** Net bone remodeling balance (-110 to +40 %; positive maintains/builds bone, negative causes progressive bone loss) */
  netRemodelingBalance: number;
  /** Cancellous trabecular porosity (52 - 89 %; normal ~58 - 68%, osteoporosis >78% with strut thinning & perforation) */
  trabecularPorosityPct: number;
  /** WHO Bone Mineral Density T-score (-3.8 to +1.2 SD; >= -1.0 normal, -1.0..-2.5 osteopenia, <= -2.5 osteoporosis) */
  bmdTScore: number;
  /** 10-year major osteoporotic fragility fracture risk (2 - 48 %; hip & vertebral compression fracture) */
  fractureRiskPct: number;
  /** Relative bone compressive strength (22 - 115 %; scales ~quadratically with apparent density via Gibson-Ashby cellular solid law) */
  compressiveStrengthPct: number;
  /** Normalized 0..1 structural integrity of secondary fragile trabecular struts (drives 3D strut thinning/fading) */
  fragileStrutIntegrity: number;
  /** Normalized 0..1 osteoclast resorption activity intensity (drives 3D osteoclast lacunae pulsing/scale) */
  osteoclastActivityNorm: number;
  /** Normalized 0..1 osteoblast repair rim activity (drives 3D osteoid/osteoblast vibrancy) */
  osteoblastActivityNorm: number;
  stateId: BoneStateId;
  severity: SeverityLevel;
}

export interface BoneCurvePoint {
  bmdTScore: number;
  compressiveStrengthPct: number;
  fractureRiskPct: number;
  trabecularPorosityPct: number;
}

export const DEFAULT_BONE_PARAMS: BoneParams = {
  mechanicalLoadPct: 72,
  calciumVitDSupplyPct: 86,
  remodelingImbalancePct: 16,
};

export interface BonePreset {
  id: BonePresetId;
  params: BoneParams;
}

export const BONE_PRESETS: BonePreset[] = [
  {
    id: 'normal',
    params: { mechanicalLoadPct: 72, calciumVitDSupplyPct: 86, remodelingImbalancePct: 16 },
  },
  {
    id: 'sedentary_low_vitd',
    params: { mechanicalLoadPct: 28, calciumVitDSupplyPct: 48, remodelingImbalancePct: 26 },
  },
  {
    id: 'postmenopausal_osteoporosis',
    params: { mechanicalLoadPct: 30, calciumVitDSupplyPct: 52, remodelingImbalancePct: 76 },
  },
  {
    id: 'severe_fragility',
    params: { mechanicalLoadPct: 12, calciumVitDSupplyPct: 25, remodelingImbalancePct: 90 },
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Computes micro-architectural bone quality modifier (0.88 - 1.02) capturing trabecular perforation
 * and mineralization quality beyond raw BMD T-score alone.
 */
function computeBoneQualityFactor(calciumVitDSupplyPct: number, remodelingImbalancePct: number): number {
  const caVitD = clamp(calciumVitDSupplyPct, 15, 100);
  const imbal = clamp(remodelingImbalancePct, 0, 100);
  const mineralPenalty = clamp((75 - caVitD) / 60, 0, 1) * 0.055;
  const perforationPenalty = clamp((imbal - 25) / 75, 0, 1) * 0.065;
  return clamp(1.01 - mineralPenalty - perforationPenalty, 0.88, 1.02);
}

/**
 * Computes relative compressive strength (%) from BMD T-score using the Gibson-Ashby
 * cellular solid quadratic scaling law (Strength ~ apparent_density^2) modulated by bone micro-quality.
 */
export function computeCompressiveStrengthFromTScore(
  bmdTScore: number,
  calciumVitDSupplyPct: number,
  remodelingImbalancePct: number
): number {
  const t = clamp(bmdTScore, -3.8, 1.2);
  const relDensity = clamp(1.0 + 0.142 * t, 0.43, 1.12);
  const quality = computeBoneQualityFactor(calciumVitDSupplyPct, remodelingImbalancePct);
  const strength = 100 * relDensity * relDensity * quality;
  return clamp(strength, 22, 115);
}

/**
 * Computes 10-year major osteoporotic fragility fracture risk (%) as an exponential function
 * of BMD T-score (approximating WHO/FRAX ~2x risk doubling per -1.0 SD decline) plus micro-quality risk.
 */
export function computeFractureRiskFromTScore(
  bmdTScore: number,
  calciumVitDSupplyPct: number,
  remodelingImbalancePct: number
): number {
  const t = clamp(bmdTScore, -3.8, 1.2);
  const quality = computeBoneQualityFactor(calciumVitDSupplyPct, remodelingImbalancePct);
  const qualityRiskMult = 1 + (1.0 - quality) * 1.45;
  const risk = 3.5 * Math.exp(-0.67 * t) * qualityRiskMult;
  return clamp(risk, 2, 48);
}

/**
 * Generates the BMD T-score (-3.6 to +1.0 SD) vs. Compressive Strength (%) & Fragility Fracture Risk (%)
 * nonlinear drop-off curve for live SVG plotting in PhysiologyChart.tsx.
 * Highlights WHO threshold lines at T = -1.0 (Osteopenia) and T = -2.5 (Osteoporosis).
 */
export function computeBoneStrengthCurve(
  calciumVitDSupplyPct: number,
  remodelingImbalancePct: number
): BoneCurvePoint[] {
  const points: BoneCurvePoint[] = [];
  for (let i = 0; i <= 23; i++) {
    const tScore = Number((-3.6 + i * 0.2).toFixed(1));
    const strength = computeCompressiveStrengthFromTScore(
      tScore,
      calciumVitDSupplyPct,
      remodelingImbalancePct
    );
    const risk = computeFractureRiskFromTScore(
      tScore,
      calciumVitDSupplyPct,
      remodelingImbalancePct
    );
    const porosity = clamp(63.5 - 6.8 * tScore, 52, 89);
    points.push({
      bmdTScore: tScore,
      compressiveStrengthPct: Number(strength.toFixed(1)),
      fractureRiskPct: Number(risk.toFixed(1)),
      trabecularPorosityPct: Number(porosity.toFixed(1)),
    });
  }
  return points;
}

/**
 * Educational lumped-parameter bone remodeling & biomechanics model grounded in:
 * - Guyton & Hall Textbook of Medical Physiology (Ch. 80: Parathyroid Hormone, Calcitonin, Calcium & Phosphate Metabolism, Vitamin D, Bone & Teeth)
 * - Wolff's Law & Osteocyte Mechanotransduction (Fluid Shear Stress -> Sclerostin Suppression -> Wnt/beta-catenin Osteogenesis)
 * - RANKL/OPG Coupled BMU Remodeling Balance (Estrogen Deficiency & Glucocorticoid Osteoclast Hyperactivation)
 * - Gibson-Ashby Cellular Solid Mechanics (Cancellous Bone Compressive Strength ~ Apparent Density^2)
 * - WHO DXA Bone Mineral Density Diagnostic Criteria (T >= -1.0 Normal, -1.0..-2.5 Osteopenia, <= -2.5 Osteoporosis)
 */
export function simulateBone(params: BoneParams): BoneOutput {
  const mechanicalLoadPct = clamp(params.mechanicalLoadPct, 0, 100);
  const calciumVitDSupplyPct = clamp(params.calciumVitDSupplyPct, 15, 100);
  const remodelingImbalancePct = clamp(params.remodelingImbalancePct, 0, 100);

  // 1. Osteoblast formation rate (20 - 125%): driven by Wolff mechanotransduction + Ca/VitD mineralization, blunted by senescence/glucocorticoids
  const loadDrive = 0.56 + 0.52 * (mechanicalLoadPct / 100);
  const mineralFactor = 0.72 + 0.32 * ((calciumVitDSupplyPct - 15) / 85);
  const senescenceBrake = 1 - 0.36 * (remodelingImbalancePct / 100);
  const osteoblastRate = clamp(114 * loadDrive * mineralFactor * senescenceBrake, 20, 125);

  // 2. Osteoclast resorption rate (45 - 195%): accelerated by RANKL/OPG imbalance, secondary PTH from low Ca/VitD, and disuse unloading
  const ranklDrive = 82 + 70 * Math.pow(remodelingImbalancePct / 100, 1.25);
  const pthDrive = 24 * Math.pow(clamp((85 - calciumVitDSupplyPct) / 70, 0, 1), 1.15);
  const disuseDrive = 16 * Math.pow(clamp((65 - mechanicalLoadPct) / 65, 0, 1), 1.15);
  const loadSuppress = mechanicalLoadPct > 70 ? 18 * ((mechanicalLoadPct - 70) / 30) : 0;
  const osteoclastRate = clamp(ranklDrive + pthDrive + disuseDrive - loadSuppress, 45, 195);

  // 3. Net remodeling balance (-110 to +40%)
  const rawBalance = osteoblastRate - osteoclastRate;
  const netRemodelingBalance = clamp(rawBalance, -110, 40);

  // 4. Steady-state WHO BMD T-score (-3.8 to +1.2 SD)
  const bmdTScore = clamp(-0.20 + 0.0255 * rawBalance, -3.8, 1.2);

  // 5. Trabecular porosity (52 - 89%; normal ~58-68%, osteoporosis >78%)
  const trabecularPorosityPct = clamp(63.5 - 6.8 * bmdTScore, 52, 89);

  // 6. Compressive strength (22 - 115%, quadratic density drop-off) & 10-yr fracture risk (2 - 48%)
  const compressiveStrengthPct = computeCompressiveStrengthFromTScore(
    bmdTScore,
    calciumVitDSupplyPct,
    remodelingImbalancePct
  );
  const fractureRiskPct = computeFractureRiskFromTScore(
    bmdTScore,
    calciumVitDSupplyPct,
    remodelingImbalancePct
  );

  // 7. Normalized animation drivers for Three.js viewport
  const fragileStrutIntegrity = clamp((89 - trabecularPorosityPct) / 27, 0.08, 1.0);
  const osteoclastActivityNorm = clamp((osteoclastRate - 55) / 130, 0.08, 1.0);
  const osteoblastActivityNorm = clamp((osteoblastRate - 20) / 100, 0.10, 1.0);

  // 8. WHO-anchored state & severity classification
  let stateId: BoneStateId = 'robust_remodeling';
  let severity: SeverityLevel = 'normal';

  if (bmdTScore <= -3.2 || fractureRiskPct >= 30 || compressiveStrengthPct <= 30) {
    stateId = 'fragility_fracture_risk';
    severity = 'urgent';
  } else if (bmdTScore <= -2.5) {
    stateId = 'osteoporosis_thinning';
    severity = 'warning';
  } else if (bmdTScore < -1.0 || netRemodelingBalance <= -24) {
    stateId = 'osteopenia_warning';
    severity = 'caution';
  }

  return {
    osteoblastRate: Math.round(osteoblastRate),
    osteoclastRate: Math.round(osteoclastRate),
    netRemodelingBalance: Math.round(netRemodelingBalance),
    trabecularPorosityPct: Number(trabecularPorosityPct.toFixed(1)),
    bmdTScore: Number(bmdTScore.toFixed(2)),
    fractureRiskPct: Number(fractureRiskPct.toFixed(1)),
    compressiveStrengthPct: Math.round(compressiveStrengthPct),
    fragileStrutIntegrity: Number(fragileStrutIntegrity.toFixed(2)),
    osteoclastActivityNorm: Number(osteoclastActivityNorm.toFixed(2)),
    osteoblastActivityNorm: Number(osteoblastActivityNorm.toFixed(2)),
    stateId,
    severity,
  };
}
