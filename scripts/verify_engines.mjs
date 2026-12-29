#!/usr/bin/env node
/**
 * NH MNK 26-Engine Automated Numerical Regression Gate (zero extra dependencies).
 *
 * Uses the project's existing TypeScript compiler to transpile each pure-math
 * physiology engine in memory and asserts for all 26 organs:
 *   1. Finite outputs (no NaN / Infinity) on DEFAULT params and every defined PRESET.
 *   2. At least 2 physiological causal perturbation invariants anchored to Guyton & Hall.
 *   3. Non-empty, finite chart/curve sampling outputs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const ENGINES_DIR = path.join(REPO_ROOT, 'src', 'engines');

async function loadTsModule(fullPath) {
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: fullPath,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
      verbatimModuleSyntax: false,
    },
  });
  const encoded = Buffer.from(transpiled.outputText, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}`);
}

async function loadEngine(fileName) {
  return loadTsModule(path.join(ENGINES_DIR, fileName));
}

const engineRegistry = new Map();

let totalAssertions = 0;
const failures = [];

function assert(organ, cond, message) {
  totalAssertions += 1;
  if (!cond) {
    failures.push(`[${organ}] ${message}`);
  }
}

function assertFiniteDeep(organ, label, value) {
  if (typeof value === 'number') {
    assert(organ, Number.isFinite(value), `${label} is not finite (${value})`);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      assertFiniteDeep(organ, `${label}[${i}]`, value[i]);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      assertFiniteDeep(organ, `${label}.${k}`, v);
    }
  }
}

function checkDefaultsAndPresets(organ, mod, simFnName, defaultName, presetsName) {
  const sim = mod[simFnName];
  const def = mod[defaultName];
  const presets = mod[presetsName];
  assert(organ, typeof sim === 'function', `missing ${simFnName}`);
  assert(organ, def && typeof def === 'object', `missing ${defaultName}`);
  assert(organ, Array.isArray(presets) && presets.length >= 3, `missing ${presetsName}`);

  const baseOut = sim(def);
  assertFiniteDeep(organ, `${defaultName}->output`, baseOut);
  for (const preset of presets) {
    const out = sim(preset.params);
    assertFiniteDeep(organ, `preset(${preset.id})->output`, out);
  }
  engineRegistry.set(organ, { sim, def });
  return { sim, def, baseOut };
}

function checkCurve(organ, label, points, minLen = 3) {
  assert(organ, Array.isArray(points) && points.length >= minLen, `${label} returned < ${minLen} points`);
  if (Array.isArray(points)) {
    assertFiniteDeep(organ, label, points);
  }
}

async function runAll() {
  const engineFiles = fs
    .readdirSync(ENGINES_DIR)
    .filter((f) => f.endsWith('.ts'))
    .sort();
  assert('global', engineFiles.length === 26, `Expected 26 engine files, found ${engineFiles.length}`);

  const testedFiles = new Set();
  const use = async (file) => {
    testedFiles.add(file);
    return loadEngine(file);
  };

  // 1. alveolus
  {
    const m = await use('alveolus.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('alveolus', m, 'simulateAlveolus', 'DEFAULT_ALVEOLUS_PARAMS', 'ALVEOLUS_PRESETS');
    const edema = sim({ ...def, membraneThickness: 2.3 });
    assert('alveolus', edema.arterialPO2 < baseOut.arterialPO2 && edema.saO2 < baseOut.saO2, 'Thickened barrier must lower PaO2 and SaO2');
    assert('alveolus', edema.diffusionFluxIndex < baseOut.diffusionFluxIndex, 'Thickened barrier must lower O2 diffusion flux');
    const hypo = sim({ ...def, ventilation: 1.8 });
    assert('alveolus', hypo.alveolarPCO2 > baseOut.alveolarPCO2 && hypo.co2ClearanceIndex < baseOut.co2ClearanceIndex, 'Hypoventilation must raise PACO2 and cut CO2 clearance');
    const curve = [10, 20, 40, 60, 80, 100].map((p) => ({ po2: p, saO2: m.hillSaturation(p) }));
    checkCurve('alveolus', 'hillSaturationCurve', curve, 5);
  }

  // 2. nephron
  {
    const m = await use('nephron.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('nephron', m, 'simulateNephron', 'DEFAULT_NEPHRON_PARAMS', 'NEPHRON_PRESETS');
    const dm = sim({ ...def, bloodGlucose: 14.5 });
    assert('nephron', dm.urineGlucoseExcretion > 0 && dm.estimatedDailyUrineL > baseOut.estimatedDailyUrineL, 'Hyperglycemia >10 mmol/L must spill urine glucose & raise urine volume');
    const lowP = sim({ ...def, glomerularPressure: 42 });
    assert('nephron', lowP.netFiltrationPressure < baseOut.netFiltrationPressure && lowP.gfr < baseOut.gfr, 'Lower glomerular pressure must lower NFP and GFR');
    const titr = [4, 7, 10, 14, 18].map((g) => m.computeGlucoseTitration(g, baseOut.gfr));
    checkCurve('nephron', 'computeGlucoseTitration', titr, 5);
  }

  // 3. stomach
  {
    const m = await use('stomach.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('stomach', m, 'simulateStomach', 'DEFAULT_STOMACH_PARAMS', 'STOMACH_PRESETS');
    const refluxParams = { ...def, acidLoad: 7.4, lesTone: 9, posture: 'flat_right' };
    const reflux = sim(refluxParams);
    assert('stomach', reflux.refluxRiskPct > baseOut.refluxRiskPct + 20, 'Flat-right + low LES tone must elevate refluxRiskPct');
    const nsaid = sim({ ...def, acidLoad: 7.6, mucosaBarrier: 28 });
    assert('stomach', nsaid.mucosaInjuryRiskPct > baseOut.mucosaInjuryRiskPct, 'Weakened mucosa barrier + high acid must raise injury risk');
    const postureMap = m.computeRefluxByPosture(refluxParams);
    assertFiniteDeep('stomach', 'computeRefluxByPosture', postureMap);
    assert('stomach', postureMap.flat_right > postureMap.upright, 'Flat-right posture reflux must exceed upright posture');
  }

  // 4. heart
  {
    const m = await use('heart.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('heart', m, 'simulateHeart', 'DEFAULT_HEART_PARAMS', 'HEART_PRESETS');
    const sten = sim({ ...def, plaqueStenosisPct: 82 });
    assert('heart', sten.maxCoronaryCapacity < baseOut.maxCoronaryCapacity && sten.ischemiaIntensity > baseOut.ischemiaIntensity, '82% stenosis must cut coronary capacity and elevate ischemia');
    const tachy = sim({ ...def, heartRate: 145 });
    assert('heart', tachy.diastolicFractionPct < baseOut.diastolicFractionPct && tachy.myocardialDemandIndex > baseOut.myocardialDemandIndex, 'Tachycardia must compress diastole and increase O2 demand');
    checkCurve('heart', 'computeSupplyDemandCurve', m.computeSupplyDemandCurve(def));
  }

  // 5. skin
  {
    const m = await use('skin.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('skin', m, 'simulateSkin', 'DEFAULT_SKIN_PARAMS', 'SKIN_PRESETS');
    const chill = sim({ ...def, setPointC: 39.2, coreTempC: 37.6 });
    assert('skin', chill.tempErrorC < 0 && chill.piloerectionIntensity > baseOut.piloerectionIntensity && chill.vasodilationPct < baseOut.vasodilationPct, 'Elevated set-point > coreTemp must produce negative tempErrorC, chills, and vasoconstriction');
    const stroke = sim({ ...def, coreTempC: 40.3, ambientTempC: 38, humidityPct: 88 });
    assert('skin', stroke.evapEfficiencyPct < baseOut.evapEfficiencyPct && stroke.netHeatBalanceW > baseOut.netHeatBalanceW, 'High ambient heat & humidity must impair evaporation and worsen heat balance');
    checkCurve('skin', 'computeEvapByHumidity', m.computeEvapByHumidity(def));
  }

  // 6. ear
  {
    const m = await use('ear.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('ear', m, 'simulateEar', 'DEFAULT_EAR_PARAMS', 'EAR_PRESETS');
    const attackParams = { otolithBurden: 75, headPitchDeg: 108, headTurnSpeed: 1.5, epleyStage: 0 };
    const attack = sim(attackParams);
    assert('ear', attack.vertigoIntensityPct > baseOut.vertigoIntensityPct && attack.nystagmusRateHz > baseOut.nystagmusRateHz, 'Otolith burden + bed-roll pitch must trigger vertigo & nystagmus');
    const cleared = sim({ otolithBurden: 75, headPitchDeg: 0, headTurnSpeed: 0.5, epleyStage: 4 });
    assert('ear', cleared.vertigoIntensityPct < attack.vertigoIntensityPct, 'Completing Epley stage 4 must markedly relieve vertigo');
    checkCurve('ear', 'computeEpleyTrajectory', m.computeEpleyTrajectory(attackParams));
  }

  // 7. eye
  {
    const m = await use('eye.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('eye', m, 'simulateEye', 'DEFAULT_EYE_PARAMS', 'EYE_PRESETS');
    const closureParams = { ambientLightPct: 4, angleWidthDeg: 13, aqueousProduction: 1.15 };
    const closure = sim(closureParams);
    assert('eye', closure.pupilDiameterMm > baseOut.pupilDiameterMm && closure.outflowPct < baseOut.outflowPct && closure.iopMmHg > baseOut.iopMmHg + 12, 'Dark narrow angle must dilate pupil, block outflow, and spike IOP');
    const wideDark = sim({ ambientLightPct: 4, angleWidthDeg: 36, aqueousProduction: 1.0 });
    assert('eye', closure.iopMmHg > wideDark.iopMmHg, 'Narrow angle in dark must produce higher IOP than wide angle in dark');
    checkCurve('eye', 'computeIopByLight', m.computeIopByLight(closureParams));
  }

  // 8. liver
  {
    const m = await use('liver.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('liver', m, 'simulateLiver', 'DEFAULT_LIVER_PARAMS', 'LIVER_PRESETS');
    const flushNormal = sim({ ...def, alcoholUnits: 4, aldh2Deficient: false });
    const flushDef = sim({ ...def, alcoholUnits: 4, aldh2Deficient: true });
    assert('liver', flushDef.acetaldehydeLoadPct > flushNormal.acetaldehydeLoadPct, 'ALDH2 deficiency must accumulate more acetaldehyde');
    const tylenolParams = { ...def, acetaminophenMg: 4800, fastingHours: 12 };
    const tylenol = sim(tylenolParams);
    assert('liver', tylenol.gshReservePct < baseOut.gshReservePct && tylenol.zone3NecrosisRiskPct > baseOut.zone3NecrosisRiskPct, 'High acetaminophen + fasting must deplete GSH and raise Zone-3 necrosis risk');
    checkCurve('liver', 'computeGshByDose', m.computeGshByDose(tylenolParams));
  }

  // 9. brain
  {
    const m = await use('brain.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('brain', m, 'simulateBrain', 'DEFAULT_BRAIN_PARAMS', 'BRAIN_PRESETS');
    const midParams = { hematomaMl: 45, bleedRateMlPerHr: 18, headElevationDeg: 25 };
    const mid = sim(midParams);
    const high = sim({ hematomaMl: 84, bleedRateMlPerHr: 30, headElevationDeg: 10 });
    assert('brain', high.icpMmHg > mid.icpMmHg && mid.icpMmHg > baseOut.icpMmHg, 'Growing hematoma must monotonically raise ICP');
    assert('brain', high.csfBufferRemainingPct < baseOut.csfBufferRemainingPct && high.cppMmHg < baseOut.cppMmHg, 'Exhausted CSF buffer must drop cerebral perfusion pressure');
    checkCurve('brain', 'computeMonroKellieCurve', m.computeMonroKellieCurve(midParams));
  }

  // 10. immune
  {
    const m = await use('immune.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('immune', m, 'simulateImmune', 'DEFAULT_IMMUNE_PARAMS', 'IMMUNE_PRESETS');
    const shockParams = { allergenLoad: 88, minutesElapsed: 14, epinephrineDoseMg: 0 };
    const shock = sim(shockParams);
    assert('immune', shock.mapMmHg < baseOut.mapMmHg && shock.airwayOpenPct < baseOut.airwayOpenPct && shock.airwayResistanceX > baseOut.airwayResistanceX, 'Severe allergen burst must crash MAP and narrow airway');
    const rescued = sim({ allergenLoad: 88, minutesElapsed: 14, epinephrineDoseMg: 0.3 });
    assert('immune', rescued.mapMmHg > shock.mapMmHg && rescued.airwayOpenPct > shock.airwayOpenPct, 'IM epinephrine 0.3 mg must improve MAP and airway patency');
    checkCurve('immune', 'computeAnaphylaxisCurve', m.computeAnaphylaxisCurve(shockParams));
  }

  // 11. airway
  {
    const m = await use('airway.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('airway', m, 'simulateAirway', 'DEFAULT_AIRWAY_PARAMS', 'AIRWAY_PRESETS');
    const choked = sim({ swallowPhasePct: 35, obstructionPct: 92, intervention: 'none', thrustForcePct: 0 });
    assert('airway', choked.airflowPct < baseOut.airflowPct && choked.canCoughEffectively === false, '92% obstruction must collapse airflow and prevent effective coughing');
    const wrong = sim({ swallowPhasePct: 35, obstructionPct: 92, intervention: 'drink_water_slap', thrustForcePct: 0 });
    assert('airway', wrong.worsenedByWrongAction === true, 'Giving water/slapping must flag worsenedByWrongAction');
    const heimlichParams = { swallowPhasePct: 35, obstructionPct: 92, intervention: 'heimlich_thrust', thrustForcePct: 85 };
    const heimlich = sim(heimlichParams);
    assert('airway', heimlich.airwayPressureCmH2O > choked.airwayPressureCmH2O && heimlich.expulsionProbabilityPct > choked.expulsionProbabilityPct, 'Heimlich thrust must boost intrathoracic pressure and expulsion probability');
    checkCurve('airway', 'computeAirwayBoyleCurve', m.computeAirwayBoyleCurve(heimlichParams));
  }

  // 12. vein
  {
    const m = await use('vein.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('vein', m, 'simulateVein', 'DEFAULT_VEIN_PARAMS', 'VEIN_PRESETS');
    const dvtParams = { sittingHours: 8.5, anklePumpPerHr: 0, calfMassageForce: 0 };
    const dvt = sim(dvtParams);
    assert('vein', dvt.venousVelocityCmS < baseOut.venousVelocityCmS && dvt.thrombusOcclusionPct > baseOut.thrombusOcclusionPct, 'Prolonged immobility must slow venous flow and raise thrombus risk');
    const pe = sim({ sittingHours: 8.5, anklePumpPerHr: 0, calfMassageForce: 78 });
    assert('vein', pe.peEmbolismRiskPct > dvt.peEmbolismRiskPct + 20, 'Massaging a DVT calf must sharply elevate PE embolism risk');
    checkCurve('vein', 'computeVeinStasisCurve', m.computeVeinStasisCurve(dvtParams));
  }

  // 13. spine
  {
    const m = await use('spine.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('spine', m, 'simulateSpine', 'DEFAULT_SPINE_PARAMS', 'SPINE_PRESETS');
    const badLiftParams = { lumbarFlexionDeg: 52, loadAndHoldKg: 22, hipHingeAndBreakPct: 5 };
    const badLift = sim(badLiftParams);
    assert('spine', badLift.intradiscalPressureMpa > baseOut.intradiscalPressureMpa && badLift.posteriorBulgeMm > baseOut.posteriorBulgeMm, 'Bent heavy lift must raise intradiscal pressure and posterior bulge');
    const goodLift = sim({ lumbarFlexionDeg: 8, loadAndHoldKg: 22, hipHingeAndBreakPct: 92 });
    assert('spine', goodLift.intradiscalPressureMpa < badLift.intradiscalPressureMpa && goodLift.nerveRootCompressionPct < badLift.nerveRootCompressionPct, 'Hip-hinge posture must lower disc pressure and nerve compression');
    checkCurve('spine', 'computeDiscPressureCurve', m.computeDiscPressureCurve(badLiftParams));
  }

  // 14. thyroid
  {
    const m = await use('thyroid.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('thyroid', m, 'simulateThyroid', 'DEFAULT_THYROID_PARAMS', 'THYROID_PRESETS');
    const hypo = sim({ follicleDrivePct: 18, iodineSupplyPct: 85, sympatheticStressPct: 10 });
    assert('thyroid', hypo.ft4PmolL < baseOut.ft4PmolL && hypo.tshMIUL > baseOut.tshMIUL, 'Hypothyroidism must lower FT4 and raise pituitary TSH via negative feedback');
    const hyper = sim({ follicleDrivePct: 84, iodineSupplyPct: 105, sympatheticStressPct: 35 });
    assert('thyroid', hyper.ft4PmolL > baseOut.ft4PmolL && hyper.tshMIUL < baseOut.tshMIUL && hyper.restingHrBpm > baseOut.restingHrBpm, 'Hyperthyroidism must raise FT4/HR and suppress TSH');
    checkCurve('thyroid', 'computeThyroidFeedbackCurve', m.computeThyroidFeedbackCurve());
  }

  // 15. tooth
  {
    const m = await use('tooth.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('tooth', m, 'simulateTooth', 'DEFAULT_TOOTH_PARAMS', 'TOOTH_PRESETS');
    const cariesParams = { sugarExposureFreq: 11, flossFluoridePct: 20, thermalStimulus: 26 };
    const caries = sim(cariesParams);
    assert('tooth', caries.plaqueMinPh < baseOut.plaqueMinPh && caries.acidBathMinPerDay > baseOut.acidBathMinPerDay, 'Frequent sugar + poor fluoride care must drop plaque pH and lengthen acid bath');
    const pulp = sim({ sugarExposureFreq: 10, flossFluoridePct: 12, thermalStimulus: 96 });
    assert('tooth', pulp.tubuleFluidVelUmS > baseOut.tubuleFluidVelUmS && pulp.pulpPressureMmHg > baseOut.pulpPressureMmHg, 'High thermal stimulus + deep caries must elevate tubule velocity and pulp pressure');
    checkCurve('tooth', 'computeStephanCurve', m.computeStephanCurve(cariesParams));
  }

  // 16. gallbladder
  {
    const m = await use('gallbladder.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('gallbladder', m, 'simulateGallbladder', 'DEFAULT_GALLBLADDER_PARAMS', 'GALLBLADDER_PRESETS');
    const fasting = sim({ fastingHours: 18, mealFatGrams: 2, stoneBurdenPct: 50 });
    assert('gallbladder', fasting.concentrationFold > baseOut.concentrationFold && fasting.csiIndex > baseOut.csiIndex, 'Prolonged fasting must concentrate bile and raise cholesterol saturation index');
    const colic = sim({ fastingHours: 16, mealFatGrams: 68, stoneBurdenPct: 86 });
    assert('gallbladder', colic.cckSignalPct > baseOut.cckSignalPct && colic.intraluminalPressureMmHg > baseOut.intraluminalPressureMmHg, 'High-fat meal with stones must spike CCK contraction and intraluminal pressure');
    checkCurve('gallbladder', 'computeGallbladderSaturationCurve', m.computeGallbladderSaturationCurve(colic.cckSignalPct));
  }

  // 17. tumor
  {
    const m = await use('tumor.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('tumor', m, 'simulateTumor', 'DEFAULT_TUMOR_PARAMS', 'TUMOR_PRESETS');
    const invasive = sim({ mutationLoadPct: 80, mmpInvasionPct: 60, pdl1EscapePct: 50 });
    assert('tumor', invasive.basementMembraneIntegrityPct < baseOut.basementMembraneIntegrityPct && invasive.fiveYearSurvivalPct < baseOut.fiveYearSurvivalPct && invasive.metastasisRiskPct > baseOut.metastasisRiskPct, 'MMP invasion must breach basement membrane, raise metastasis risk, and cut survival');
    const escape = sim({ mutationLoadPct: 80, mmpInvasionPct: 60, pdl1EscapePct: 90 });
    assert('tumor', escape.immuneClearancePct < invasive.immuneClearancePct, 'Higher PD-L1 escape must lower immune clearance');
    checkCurve('tumor', 'computeTumorProgressionCurve', m.computeTumorProgressionCurve());
  }

  // 18. pancreas
  {
    const m = await use('pancreas.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('pancreas', m, 'simulatePancreas', 'DEFAULT_PANCREAS_PARAMS', 'PANCREAS_PRESETS');
    const irParams = { mealGlycemicLoad: 82, insulinSensitivityPct: 24, bingeFatAlcoholPct: 20 };
    const ir = sim(irParams);
    assert('pancreas', ir.peakGlucoseMmolL > baseOut.peakGlucoseMmolL && ir.homaIrIndex > baseOut.homaIrIndex, 'Low insulin sensitivity + high glycemic load must raise peak glucose and HOMA-IR');
    const panc = sim({ mealGlycemicLoad: 74, insulinSensitivityPct: 60, bingeFatAlcoholPct: 94 });
    assert('pancreas', panc.intraductalPressureMmHg > baseOut.intraductalPressureMmHg && panc.trypsinAutoActivationPct > baseOut.trypsinAutoActivationPct && panc.serumLipaseUL > baseOut.serumLipaseUL, 'Binge fat/alcohol must spike duct pressure, trypsinogen activation, and lipase');
    checkCurve('pancreas', 'computePancreasGlucoseCurve', m.computePancreasGlucoseCurve(irParams));
  }

  // 19. pelvis_male
  {
    const m = await use('pelvisMale.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('pelvis_male', m, 'simulatePelvisMale', 'DEFAULT_PELVIS_MALE_PARAMS', 'PELVIS_MALE_PRESETS');
    const t4 = sim({ torsionAngleDeg: 360, elapsedHours: 4, bellClapperLaxity: 80 });
    const t14 = sim({ torsionAngleDeg: 540, elapsedHours: 14, bellClapperLaxity: 85 });
    assert('pelvis_male', t4.arterialFlowPct < baseOut.arterialFlowPct && t4.salvageRatePct < baseOut.salvageRatePct, '360 deg torsion must cut arterial flow and salvage rate');
    assert('pelvis_male', t14.salvageRatePct < t4.salvageRatePct && t14.ischemicDamagePct > t4.ischemicDamagePct, 'Delayed 14h torsion must sharply worsen salvage rate and ischemia');
    checkCurve('pelvis_male', 'computeSalvageByHours', m.computeSalvageByHours(t4));
  }

  // 20. pelvis_female
  {
    const m = await use('pelvisFemale.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('pelvis_female', m, 'simulatePelvisFemale', 'DEFAULT_PELVIS_FEMALE_PARAMS', 'PELVIS_FEMALE_PRESETS');
    const rup2 = sim({ cycleDay: 23, intraAbdominalImpact: 72, delayHours: 2.5 });
    const rup6 = sim({ cycleDay: 24, intraAbdominalImpact: 88, delayHours: 6.5 });
    assert('pelvis_female', rup2.isRuptured === true && rup2.hemoperitoneumMl > baseOut.hemoperitoneumMl && rup2.shockIndex > baseOut.shockIndex, 'Luteal impact must trigger rupture, hemoperitoneum, and rising shock index');
    assert('pelvis_female', rup6.hemoperitoneumMl > rup2.hemoperitoneumMl && rup6.hemoglobinDropGdl > rup2.hemoglobinDropGdl, 'Delayed rupture must worsen internal bleeding and Hb drop');
    checkCurve('pelvis_female', 'computeBleedTrajectory', m.computeBleedTrajectory(rup2));
  }

  // 21. knee
  {
    const m = await use('knee.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('knee', m, 'simulateKnee', 'DEFAULT_KNEE_PARAMS', 'KNEE_PRESETS');
    const goutParams = { jointLoadIndex: 42, serumUricAcidUmolL: 580, rehabSupportPct: 35 };
    const gout = sim(goutParams);
    assert('knee', gout.urateSaturationPct > 100 && gout.urateCrystalIndex > baseOut.urateCrystalIndex && gout.synovialEffusionMl > baseOut.synovialEffusionMl, 'UA 580 umol/L must exceed 420 saturation, precipitate crystals, and raise effusion');
    const load = sim({ jointLoadIndex: 90, serumUricAcidUmolL: 340, rehabSupportPct: 20 });
    assert('knee', load.contactStressMPa > baseOut.contactStressMPa && load.cartilageWearIndex > baseOut.cartilageWearIndex, 'High joint load + weak support must raise contact stress and wear');
    checkCurve('knee', 'buildKneeLoadUrateCurve', m.buildKneeLoadUrateCurve(goutParams));
  }

  // 22. colon
  {
    const m = await use('colon.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('colon', m, 'simulateColon', 'DEFAULT_COLON_PARAMS', 'COLON_PRESETS');
    const constipParams = { dietaryFiberGrams: 10, transitSpeedPct: 20, mucosaRiskLoadPct: 30 };
    const constip = sim(constipParams);
    assert('colon', constip.transitHours > baseOut.transitHours && constip.bristolScale < baseOut.bristolScale, 'Slow transit + low fiber must lengthen transit and harden Bristol score');
    const diarr = sim({ dietaryFiberGrams: 16, transitSpeedPct: 90, mucosaRiskLoadPct: 22 });
    assert('colon', diarr.bristolScale > baseOut.bristolScale, 'Fast transit must raise Bristol stool fluidity score');
    const polyp = sim({ dietaryFiberGrams: 11, transitSpeedPct: 34, mucosaRiskLoadPct: 86 });
    assert('colon', polyp.polypRiskScore > baseOut.polypRiskScore, 'High mucosa risk load must elevate polypRiskScore');
    checkCurve('colon', 'buildColonAbsorptionCurve', m.buildColonAbsorptionCurve(constipParams));
  }

  // 23. sinus
  {
    const m = await use('sinus.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('sinus', m, 'simulateSinus', 'DEFAULT_SINUS_PARAMS', 'SINUS_PRESETS');
    const blockedParams = { allergenIrritantLoad: 92, mucosalDrynessColdPct: 78, salineIrrigationPct: 10 };
    const blocked = sim(blockedParams);
    assert('sinus', blocked.ostiumPatencyPct < baseOut.ostiumPatencyPct && blocked.ciliaryBeatHz < baseOut.ciliaryBeatHz && blocked.sinusPressureMmHg > baseOut.sinusPressureMmHg, 'High irritant + dryness must choke ostium, slow cilia, and raise sinus pressure');
    const rinsed = sim({ allergenIrritantLoad: 92, mucosalDrynessColdPct: 78, salineIrrigationPct: 85 });
    assert('sinus', rinsed.ciliaryBeatHz > blocked.ciliaryBeatHz && rinsed.ostiumPatencyPct > blocked.ostiumPatencyPct, 'Saline irrigation must improve ciliary beat and ostium patency');
    checkCurve('sinus', 'buildSinusDrainageCurve', m.buildSinusDrainageCurve(blockedParams));
  }

  // 24. bladder
  {
    const m = await use('bladder.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('bladder', m, 'simulateBladder', 'DEFAULT_BLADDER_PARAMS', 'BLADDER_PRESETS');
    const risk = sim({ dailyWaterL: 0.65, holdingHours: 7.2, stoneUtiLoadPct: 85 });
    assert('bladder', risk.urineOsmolalityMosm > baseOut.urineOsmolalityMosm && risk.oxalateSupersatIndex > baseOut.oxalateSupersatIndex && risk.utiRiskPct > baseOut.utiRiskPct, 'Low water + urine holding must concentrate urine, raise crystal supersaturation & UTI risk');
    const hydrated = sim({ dailyWaterL: 2.5, holdingHours: 2.5, stoneUtiLoadPct: 8 });
    assert('bladder', hydrated.urineOsmolalityMosm < risk.urineOsmolalityMosm, 'Adequate hydration must markedly dilute urine osmolality');
    checkCurve('bladder', 'computeBladderComplianceCurve', m.computeBladderComplianceCurve(risk.holdingHours ?? 6.5));
  }

  // 25. bone
  {
    const m = await use('bone.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('bone', m, 'simulateBone', 'DEFAULT_BONE_PARAMS', 'BONE_PRESETS');
    const osteo = sim({ mechanicalLoadPct: 20, calciumVitDSupplyPct: 35, remodelingImbalancePct: 82 });
    assert('bone', osteo.bmdTScore < baseOut.bmdTScore && osteo.compressiveStrengthPct < baseOut.compressiveStrengthPct && osteo.trabecularPorosityPct > baseOut.trabecularPorosityPct && osteo.fractureRiskPct > baseOut.fractureRiskPct, 'Resorption dominance + low load must lower T-score/strength and raise porosity/fracture risk');
    const loaded = sim({ mechanicalLoadPct: 82, calciumVitDSupplyPct: 90, remodelingImbalancePct: 16 });
    assert('bone', loaded.netRemodelingBalance > osteo.netRemodelingBalance, 'Mechanical loading + Ca/Vit-D must improve net remodeling balance');
    checkCurve('bone', 'computeBoneStrengthCurve', m.computeBoneStrengthCurve(35, 82));
  }

  // 26. muscle
  {
    const m = await use('muscle.ts');
    const { sim, def, baseOut } = checkDefaultsAndPresets('muscle', m, 'simulateMuscle', 'DEFAULT_MUSCLE_PARAMS', 'MUSCLE_PRESETS');
    const doms = sim({ eccentricLoadPct: 88, hydrationElectrolytePct: 76, acuteCareMistakePct: 15 });
    assert('muscle', doms.zLineMicrotearPct > baseOut.zLineMicrotearPct && doms.edemaIndexPct > baseOut.edemaIndexPct, 'High eccentric load must raise Z-line microtear and edema');
    const cramp = sim({ eccentricLoadPct: 62, hydrationElectrolytePct: 24, acuteCareMistakePct: 15 });
    assert('muscle', cramp.crampRiskPct > baseOut.crampRiskPct, 'Low hydration/electrolytes must spike cramp risk');
    const wrongCare = sim({ eccentricLoadPct: 88, hydrationElectrolytePct: 60, acuteCareMistakePct: 92 });
    assert('muscle', wrongCare.edemaIndexPct > doms.edemaIndexPct && wrongCare.recoveryDays >= doms.recoveryDays, 'Wrong acute heat/massage must worsen edema and recovery days');
    checkCurve('muscle', 'computeMuscleRecoveryCurve', m.computeMuscleRecoveryCurve(88, 92));
  }

  // Confirm zero engine files were skipped
  for (const file of engineFiles) {
    assert('coverage', testedFiles.has(file), `Engine file ${file} was not covered by regression suite`);
  }

  // 27. Storyboards (6 Life Chains + 10 Myth Labs) automated parameter & metric direction verification
  const storyboardsPath = path.join(REPO_ROOT, 'src', 'data', 'storyboards.ts');
  assert('storyboards', fs.existsSync(storyboardsPath), 'Missing src/data/storyboards.ts');
  const storyboardsMod = await loadTsModule(storyboardsPath);
  const { LIFE_CHAINS, MYTH_LABS } = storyboardsMod;

  assert(
    'storyboards',
    Array.isArray(LIFE_CHAINS) && LIFE_CHAINS.length === 6,
    `Expected LIFE_CHAINS.length === 6, found ${Array.isArray(LIFE_CHAINS) ? LIFE_CHAINS.length : typeof LIFE_CHAINS}`
  );
  assert(
    'storyboards',
    Array.isArray(MYTH_LABS) && MYTH_LABS.length === 10,
    `Expected MYTH_LABS.length === 10, found ${Array.isArray(MYTH_LABS) ? MYTH_LABS.length : typeof MYTH_LABS}`
  );

  function verifyStoryboardScene(scopeLabel, organId, scene) {
    const entry = engineRegistry.get(organId);
    assert(scopeLabel, Boolean(entry), `Unknown or unloaded organId '${organId}'`);
    assert(
      scopeLabel,
      Number.isInteger(scene?.step) && scene.step >= 1 && scene.step <= 5,
      `Invalid step '${scene?.step}' (expected integer 1..5)`
    );
    if (!entry || !scene) return;

    const { sim, def } = entry;
    for (const [paramSetName, paramMap] of [
      ['fromParams', scene.fromParams],
      ['toParams', scene.toParams],
    ]) {
      const isObj = Boolean(paramMap) && typeof paramMap === 'object' && !Array.isArray(paramMap);
      assert(scopeLabel, isObj, `${paramSetName} must be an object`);
      if (!isObj) continue;
      for (const [key, val] of Object.entries(paramMap)) {
        const hasKey = Object.prototype.hasOwnProperty.call(def, key);
        assert(scopeLabel, hasKey, `${paramSetName}.${key} does not exist on DEFAULT params of '${organId}'`);
        if (!hasKey) continue;
        const expectedType = typeof def[key];
        assert(
          scopeLabel,
          typeof val === expectedType,
          `${paramSetName}.${key} type mismatch on '${organId}': got ${typeof val}, expected ${expectedType}`
        );
        if (typeof val === 'number') {
          assert(scopeLabel, Number.isFinite(val), `${paramSetName}.${key} must be finite (got ${val})`);
        }
      }
    }

    const fromOut = sim({ ...def, ...(scene.fromParams || {}) });
    const toOut = sim({ ...def, ...(scene.toParams || {}) });
    assertFiniteDeep(scopeLabel, 'fromParams->output', fromOut);
    assertFiniteDeep(scopeLabel, 'toParams->output', toOut);

    const metric = scene.expectedMetric;
    assert(
      scopeLabel,
      Boolean(metric) && typeof metric.key === 'string' && (metric.direction === 'up' || metric.direction === 'down'),
      `Invalid expectedMetric specification`
    );
    if (!metric || typeof metric.key !== 'string') return;

    const fromVal = fromOut?.[metric.key];
    const toVal = toOut?.[metric.key];
    assert(
      scopeLabel,
      typeof fromVal === 'number' && Number.isFinite(fromVal),
      `expectedMetric '${metric.key}' missing or non-finite on fromParams output of '${organId}' (got ${fromVal})`
    );
    assert(
      scopeLabel,
      typeof toVal === 'number' && Number.isFinite(toVal),
      `expectedMetric '${metric.key}' missing or non-finite on toParams output of '${organId}' (got ${toVal})`
    );
    if (typeof fromVal === 'number' && Number.isFinite(fromVal) && typeof toVal === 'number' && Number.isFinite(toVal)) {
      if (metric.direction === 'up') {
        assert(
          scopeLabel,
          toVal > fromVal,
          `expectedMetric '${metric.key}' expected direction 'up', got ${fromVal} -> ${toVal}`
        );
      } else if (metric.direction === 'down') {
        assert(
          scopeLabel,
          toVal < fromVal,
          `expectedMetric '${metric.key}' expected direction 'down', got ${fromVal} -> ${toVal}`
        );
      }
    }
  }

  let verifiedLifeChainScenes = 0;
  if (Array.isArray(LIFE_CHAINS)) {
    for (const chain of LIFE_CHAINS) {
      assert(`chain:${chain?.id}`, Array.isArray(chain?.scenes) && chain.scenes.length > 0, 'Life chain has no scenes');
      if (!Array.isArray(chain?.scenes)) continue;
      for (let i = 0; i < chain.scenes.length; i += 1) {
        const scene = chain.scenes[i];
        verifyStoryboardScene(`chain:${chain.id}#${i + 1}(${scene?.organId})`, scene?.organId, scene);
        verifiedLifeChainScenes += 1;
      }
    }
  }

  let verifiedMythContrastScenes = 0;
  if (Array.isArray(MYTH_LABS)) {
    for (const myth of MYTH_LABS) {
      for (const stance of ['wrong', 'right']) {
        verifyStoryboardScene(`myth:${myth?.id}.${stance}(${myth?.organId})`, myth?.organId, myth?.[stance]);
        verifiedMythContrastScenes += 1;
      }
    }
  }

  // 28. Organ Science Metadata (src/data/organScienceMeta.ts) 26-organ completeness verification
  const scienceMetaPath = path.join(REPO_ROOT, 'src', 'data', 'organScienceMeta.ts');
  assert('scienceMeta', fs.existsSync(scienceMetaPath), 'Missing src/data/organScienceMeta.ts');
  let verifiedScienceOrgans = 0;
  if (fs.existsSync(scienceMetaPath)) {
    const scienceMod = await loadTsModule(scienceMetaPath);
    const metaMap = scienceMod?.ORGAN_SCIENCE_META;
    assert(
      'scienceMeta',
      Boolean(metaMap) && typeof metaMap === 'object' && !Array.isArray(metaMap),
      'Missing ORGAN_SCIENCE_META export'
    );
    if (metaMap && typeof metaMap === 'object') {
      const validTiers = new Set(['micro', 'meso', 'macro']);
      const isNonEmptyStr = (v) => typeof v === 'string' && v.trim().length > 0;
      const expectedOrgans = [...engineRegistry.keys()].sort();
      const metaKeys = Object.keys(metaMap).sort();

      assert(
        'scienceMeta',
        metaKeys.length === expectedOrgans.length,
        `Expected ${expectedOrgans.length} organs in ORGAN_SCIENCE_META, found ${metaKeys.length}`
      );

      for (const organId of expectedOrgans) {
        const entry = metaMap[organId];
        assert(`scienceMeta:${organId}`, Boolean(entry), `Missing metadata entry for organ '${organId}'`);
        if (!entry) continue;

        const { scale, science } = entry;
        assert(`scienceMeta:${organId}`, Boolean(scale), 'Missing scale object');
        if (scale) {
          assert(`scienceMeta:${organId}`, isNonEmptyStr(scale.dimensionLabelZh), 'Empty scale.dimensionLabelZh');
          assert(`scienceMeta:${organId}`, isNonEmptyStr(scale.dimensionLabelEn), 'Empty scale.dimensionLabelEn');
          assert(`scienceMeta:${organId}`, isNonEmptyStr(scale.barLengthLabel), 'Empty scale.barLengthLabel');
          assert(`scienceMeta:${organId}`, isNonEmptyStr(scale.analogyZh), 'Empty scale.analogyZh');
          assert(`scienceMeta:${organId}`, isNonEmptyStr(scale.analogyEn), 'Empty scale.analogyEn');
          assert(
            `scienceMeta:${organId}`,
            validTiers.has(scale.scaleTier),
            `Invalid scale.scaleTier '${scale.scaleTier}'`
          );
        }

        assert(`scienceMeta:${organId}`, Boolean(science), 'Missing science object');
        if (science) {
          assert(
            `scienceMeta:${organId}`,
            Array.isArray(science.governingLaws) && science.governingLaws.length >= 1,
            'governingLaws must contain at least 1 law'
          );
          if (Array.isArray(science.governingLaws)) {
            science.governingLaws.forEach((law, idx) => {
              assert(`scienceMeta:${organId}`, isNonEmptyStr(law?.nameZh), `governingLaws[${idx}].nameZh empty`);
              assert(`scienceMeta:${organId}`, isNonEmptyStr(law?.nameEn), `governingLaws[${idx}].nameEn empty`);
              assert(`scienceMeta:${organId}`, isNonEmptyStr(law?.formula), `governingLaws[${idx}].formula empty`);
              assert(`scienceMeta:${organId}`, isNonEmptyStr(law?.meaningZh), `governingLaws[${idx}].meaningZh empty`);
              assert(`scienceMeta:${organId}`, isNonEmptyStr(law?.meaningEn), `governingLaws[${idx}].meaningEn empty`);
            });
          }
          assert(
            `scienceMeta:${organId}`,
            Array.isArray(science.textbookRefsZh) &&
              science.textbookRefsZh.length >= 1 &&
              science.textbookRefsZh.every(isNonEmptyStr),
            'textbookRefsZh must contain at least 1 non-empty reference'
          );
          assert(
            `scienceMeta:${organId}`,
            Array.isArray(science.textbookRefsEn) &&
              science.textbookRefsEn.length >= 1 &&
              science.textbookRefsEn.every(isNonEmptyStr),
            'textbookRefsEn must contain at least 1 non-empty reference'
          );
          assert(
            `scienceMeta:${organId}`,
            Array.isArray(science.simplificationsZh) &&
              science.simplificationsZh.length >= 1 &&
              science.simplificationsZh.every(isNonEmptyStr),
            'simplificationsZh must contain at least 1 non-empty simplification'
          );
          assert(
            `scienceMeta:${organId}`,
            Array.isArray(science.simplificationsEn) &&
              science.simplificationsEn.length >= 1 &&
              science.simplificationsEn.every(isNonEmptyStr),
            'simplificationsEn must contain at least 1 non-empty simplification'
          );
        }
        verifiedScienceOrgans += 1;
      }
    }
  }

  if (failures.length > 0) {
    console.error(`NH MNK Engine Regression FAILED (${failures.length} failure(s), ${totalAssertions} assertions across ${testedFiles.size} engines + ${verifiedLifeChainScenes} life-chain scenes + ${verifiedMythContrastScenes} myth-lab contrast scenes + ${verifiedScienceOrgans} science-meta records):`);
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log(
    `PASS: All ${testedFiles.size} physiology engines + ${LIFE_CHAINS.length} Life Chains (${verifiedLifeChainScenes} scenes) + ${MYTH_LABS.length} Myth Labs (${verifiedMythContrastScenes} contrast scenes) + ${verifiedScienceOrgans} Science Metadata records verified (${totalAssertions} assertions, 0 NaN/Infinity).`
  );
}

runAll().catch((err) => {
  console.error('Engine regression runner crashed:', err);
  process.exit(1);
});
