import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldX,
  Stethoscope,
  X,
} from 'lucide-react';
import { ORGAN_CHALLENGES } from '../data/challenges';
import { getLabIndicatorsForOrgan } from '../data/labIndicators';
import {
  AIRWAY_PRESETS,
  DEFAULT_AIRWAY_PARAMS,
  type AirwayIntervention,
  type AirwayOutput,
  type AirwayParams,
} from '../engines/airway';
import {
  ALVEOLUS_PRESETS,
  DEFAULT_ALVEOLUS_PARAMS,
  type AlveolusOutput,
  type AlveolusParams,
} from '../engines/alveolus';
import {
  BRAIN_PRESETS,
  DEFAULT_BRAIN_PARAMS,
  type BrainOutput,
  type BrainParams,
} from '../engines/brain';
import {
  IMMUNE_PRESETS,
  DEFAULT_IMMUNE_PARAMS,
  type ImmuneOutput,
  type ImmuneParams,
} from '../engines/immune';
import {
  DEFAULT_EAR_PARAMS,
  EAR_PRESETS,
  type EarOutput,
  type EarParams,
  type EpleyStage,
} from '../engines/ear';
import {
  DEFAULT_EYE_PARAMS,
  EYE_PRESETS,
  type EyeOutput,
  type EyeParams,
} from '../engines/eye';
import {
  DEFAULT_HEART_PARAMS,
  HEART_PRESETS,
  type HeartOutput,
  type HeartParams,
} from '../engines/heart';
import {
  DEFAULT_LIVER_PARAMS,
  LIVER_PRESETS,
  type LiverOutput,
  type LiverParams,
} from '../engines/liver';
import {
  DEFAULT_NEPHRON_PARAMS,
  NEPHRON_PRESETS,
  type NephronOutput,
  type NephronParams,
} from '../engines/nephron';
import {
  DEFAULT_SKIN_PARAMS,
  SKIN_PRESETS,
  type SkinOutput,
  type SkinParams,
} from '../engines/skin';
import {
  DEFAULT_STOMACH_PARAMS,
  STOMACH_PRESETS,
  type StomachOutput,
  type StomachParams,
  type StomachPosture,
} from '../engines/stomach';
import {
  DEFAULT_VEIN_PARAMS,
  VEIN_PRESETS,
  type VeinOutput,
  type VeinParams,
} from '../engines/vein';
import {
  DEFAULT_SPINE_PARAMS,
  SPINE_PRESETS,
  type SpineOutput,
  type SpineParams,
} from '../engines/spine';
import {
  DEFAULT_THYROID_PARAMS,
  THYROID_PRESETS,
  type ThyroidOutput,
  type ThyroidParams,
} from '../engines/thyroid';
import {
  DEFAULT_TOOTH_PARAMS,
  TOOTH_PRESETS,
  type ToothOutput,
  type ToothParams,
} from '../engines/tooth';
import {
  DEFAULT_GALLBLADDER_PARAMS,
  GALLBLADDER_PRESETS,
  type GallbladderOutput,
  type GallbladderParams,
} from '../engines/gallbladder';
import {
  DEFAULT_TUMOR_PARAMS,
  TUMOR_PRESETS,
  type TumorOutput,
  type TumorParams,
} from '../engines/tumor';
import {
  DEFAULT_PANCREAS_PARAMS,
  PANCREAS_PRESETS,
  type PancreasOutput,
  type PancreasParams,
} from '../engines/pancreas';
import {
  DEFAULT_PELVIS_MALE_PARAMS,
  PELVIS_MALE_PRESETS,
  type PelvisMaleOutput,
  type PelvisMaleParams,
} from '../engines/pelvisMale';
import {
  DEFAULT_PELVIS_FEMALE_PARAMS,
  PELVIS_FEMALE_PRESETS,
  type PelvisFemaleOutput,
  type PelvisFemaleParams,
} from '../engines/pelvisFemale';
import {
  DEFAULT_KNEE_PARAMS,
  KNEE_PRESETS,
  type KneeOutput,
  type KneeParams,
} from '../engines/knee';
import {
  DEFAULT_COLON_PARAMS,
  COLON_PRESETS,
  type ColonOutput,
  type ColonParams,
} from '../engines/colon';
import {
  DEFAULT_SINUS_PARAMS,
  SINUS_PRESETS,
  type SinusOutput,
  type SinusParams,
} from '../engines/sinus';
import {
  DEFAULT_BLADDER_PARAMS,
  BLADDER_PRESETS,
  type BladderOutput,
  type BladderParams,
} from '../engines/bladder';
import {
  DEFAULT_BONE_PARAMS,
  BONE_PRESETS,
  type BoneOutput,
  type BoneParams,
} from '../engines/bone';
import {
  DEFAULT_MUSCLE_PARAMS,
  MUSCLE_PRESETS,
  type MuscleOutput,
  type MuscleParams,
} from '../engines/muscle';
import type { Lang, OrganId, TranslationBundle } from '../i18n/translations';
import type { StudyNote } from '../services/localAssistant';
import { LocalNotesCard } from './LocalNotesCard';
import type { AlveolusFocusParam } from './OrganViewport';
import { PhysiologyChart } from './PhysiologyChart';
import { ScienceBasisDrawer } from './ScienceBasisDrawer';

interface ControlPanelProps {
  t: TranslationBundle;
  lang: Lang;
  organ: OrganId;
  guidedStep: number;
  epleyPlaying: boolean;
  onPlayEpleySequence: () => void;
  onTriggerEarTurnPulse: () => void;
  onChangeGuidedStep: (step: number) => void;
  onChangeAlveolusFocusParam: (param: AlveolusFocusParam | null) => void;
  onApplyChallenge: (
    verifyParams: Record<string, number | string | boolean>,
    stepIndex: number
  ) => void;
  onChallengeCorrect?: (organ: OrganId, challengeId: string) => void;
  masteredChallengeIds?: string[];
  onOpenLabIndicator?: (labId: string) => void;
  alveolusParams: AlveolusParams;
  alveolusOut: AlveolusOutput;
  onChangeAlveolus: (next: AlveolusParams) => void;
  nephronParams: NephronParams;
  nephronOut: NephronOutput;
  onChangeNephron: (next: NephronParams) => void;
  stomachParams: StomachParams;
  stomachOut: StomachOutput;
  onChangeStomach: (next: StomachParams) => void;
  heartParams: HeartParams;
  heartOut: HeartOutput;
  onChangeHeart: (next: HeartParams) => void;
  skinParams: SkinParams;
  skinOut: SkinOutput;
  onChangeSkin: (next: SkinParams) => void;
  earParams: EarParams;
  earOut: EarOutput;
  onChangeEar: (next: EarParams) => void;
  eyeParams: EyeParams;
  eyeOut: EyeOutput;
  onChangeEye: (next: EyeParams) => void;
  liverParams: LiverParams;
  liverOut: LiverOutput;
  onChangeLiver: (next: LiverParams) => void;
  brainParams: BrainParams;
  brainOut: BrainOutput;
  onChangeBrain: (next: BrainParams) => void;
  immuneParams: ImmuneParams;
  immuneOut: ImmuneOutput;
  onChangeImmune: (next: ImmuneParams) => void;
  airwayParams: AirwayParams;
  airwayOut: AirwayOutput;
  onChangeAirway: (next: AirwayParams) => void;
  veinParams: VeinParams;
  veinOut: VeinOutput;
  onChangeVein: (next: VeinParams) => void;
  spineParams: SpineParams;
  spineOut: SpineOutput;
  onChangeSpine: (next: SpineParams) => void;
  thyroidParams: ThyroidParams;
  thyroidOut: ThyroidOutput;
  onChangeThyroid: (next: ThyroidParams) => void;
  toothParams: ToothParams;
  toothOut: ToothOutput;
  onChangeTooth: (next: ToothParams) => void;
  gallbladderParams: GallbladderParams;
  gallbladderOut: GallbladderOutput;
  onChangeGallbladder: (next: GallbladderParams) => void;
  tumorParams: TumorParams;
  tumorOut: TumorOutput;
  onChangeTumor: (next: TumorParams) => void;
  pancreasParams: PancreasParams;
  pancreasOut: PancreasOutput;
  onChangePancreas: (next: PancreasParams) => void;
  pelvisMaleParams: PelvisMaleParams;
  pelvisMaleOut: PelvisMaleOutput;
  onChangePelvisMale: (next: PelvisMaleParams) => void;
  pelvisFemaleParams: PelvisFemaleParams;
  pelvisFemaleOut: PelvisFemaleOutput;
  onChangePelvisFemale: (next: PelvisFemaleParams) => void;
  kneeParams: KneeParams;
  kneeOut: KneeOutput;
  onChangeKnee: (next: KneeParams) => void;
  colonParams: ColonParams;
  colonOut: ColonOutput;
  onChangeColon: (next: ColonParams) => void;
  sinusParams: SinusParams;
  sinusOut: SinusOutput;
  onChangeSinus: (next: SinusParams) => void;
  bladderParams: BladderParams;
  bladderOut: BladderOutput;
  onChangeBladder: (next: BladderParams) => void;
  boneParams: BoneParams;
  boneOut: BoneOutput;
  onChangeBone: (next: BoneParams) => void;
  muscleParams: MuscleParams;
  muscleOut: MuscleOutput;
  onChangeMuscle: (next: MuscleParams) => void;
  online: boolean;
  notes: StudyNote[];
  onSaveNote: (text: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onApplyNoteParams: (params: Record<string, number>) => void;
}

const POSTURE_ORDER: StomachPosture[] = ['upright', 'left_side', 'flat_right'];
const AIRWAY_ACTIONS: AirwayIntervention[] = [
  'none',
  'encourage_cough',
  'drink_water_slap',
  'heimlich_thrust',
];
const EPLEY_STAGES: EpleyStage[] = [0, 1, 2, 3, 4];
const STEP_NUMS = ['01', '02', '03', '04', '05'] as const;

const ORGAN_STEP_FOCUS_KEY: Record<OrganId, readonly string[]> = {
  alveolus: ['sac', 'barrier', 'arterial', 'venous'],
  nephron: ['afferent', 'capsule', 'tubule', 'tubule'],
  stomach: ['acid', 'mucus', 'les', 'fundus'],
  heart: ['aorticValve', 'coronary', 'plaque', 'myocardium'],
  skin: ['epidermis', 'capillary', 'sweatGland', 'pore'],
  ear: ['orthoCanals', 'otoliths', 'cupula', 'posteriorCanal'],
  eye: ['ciliary', 'iris', 'drainAngle', 'opticNerve'],
  liver: ['portalTriad', 'sinusoid', 'gshShield', 'zone3'],
  brain: ['skull', 'artery', 'csf', 'brainstem'],
  immune: ['mastCell', 'capillary', 'vocalCords', 'glottis'],
  airway: ['epiglottis', 'glottis', 'trachea', 'diaphragm'],
  vein: ['muscle', 'valve', 'thrombus', 'embolus'],
  spine: ['nucleus', 'vertebra', 'herniation', 'nerve'],
  thyroid: ['follicle', 'colloid', 'pituitary', 't4Axis'],
  tooth: ['enamel', 'cariesPit', 'dentinTubules', 'pulpNerve'],
  gallbladder: ['mucosa', 'oddi', 'fundusStones', 'cysticNeck'],
  tumor: ['normalEpi', 'basementMembrane', 'angiogenesis', 'pdl1'],
  pancreas: ['islet', 'islet', 'vater', 'vater'],
  pelvis_male: ['cord', 'vein', 'artery', 'testis'],
  pelvis_female: ['corpusLuteum', 'ruptureSite', 'douglasPouch', 'tube'],
  knee: ['cartilage', 'meniscus', 'urateTophi', 'synovium'],
  colon: ['haustra', 'crypt', 'bolus', 'polyp'],
  sinus: ['turbinates', 'ciliaInset', 'omc', 'eustachian'],
  bladder: ['detrusorRugae', 'oxalateCrystals', 'trigonePlate', 'bladderNeckCalculus'],
  bone: ['femoralHeadArc', 'marrowSinusoids', 'osteoclastSite', 'trabecularCore'],
  muscle: ['fascicleBelly', 'zLineMicrotear', 'motorNerveNmj', 'edemaZone'],
};

function rangeFillStyle(value: number, min: number, max: number): React.CSSProperties {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return { '--range-pct': `${pct.toFixed(1)}%` } as React.CSSProperties;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  t,
  lang,
  organ,
  guidedStep,
  epleyPlaying,
  onPlayEpleySequence,
  onTriggerEarTurnPulse,
  onChangeGuidedStep,
  onChangeAlveolusFocusParam,
  onApplyChallenge,
  onChallengeCorrect,
  masteredChallengeIds,
  onOpenLabIndicator,
  alveolusParams,
  alveolusOut,
  onChangeAlveolus,
  nephronParams,
  nephronOut,
  onChangeNephron,
  stomachParams,
  stomachOut,
  onChangeStomach,
  heartParams,
  heartOut,
  onChangeHeart,
  skinParams,
  skinOut,
  onChangeSkin,
  earParams,
  earOut,
  onChangeEar,
  eyeParams,
  eyeOut,
  onChangeEye,
  liverParams,
  liverOut,
  onChangeLiver,
  brainParams,
  brainOut,
  onChangeBrain,
  immuneParams,
  immuneOut,
  onChangeImmune,
  airwayParams,
  airwayOut,
  onChangeAirway,
  veinParams,
  veinOut,
  onChangeVein,
  spineParams,
  spineOut,
  onChangeSpine,
  thyroidParams,
  thyroidOut,
  onChangeThyroid,
  toothParams,
  toothOut,
  onChangeTooth,
  gallbladderParams,
  gallbladderOut,
  onChangeGallbladder,
  tumorParams,
  tumorOut,
  onChangeTumor,
  pancreasParams,
  pancreasOut,
  onChangePancreas,
  pelvisMaleParams,
  pelvisMaleOut,
  onChangePelvisMale,
  pelvisFemaleParams,
  pelvisFemaleOut,
  onChangePelvisFemale,
  kneeParams,
  kneeOut,
  onChangeKnee,
  colonParams,
  colonOut,
  onChangeColon,
  sinusParams,
  sinusOut,
  onChangeSinus,
  bladderParams,
  bladderOut,
  onChangeBladder,
  boneParams,
  boneOut,
  onChangeBone,
  muscleParams,
  muscleOut,
  onChangeMuscle,
  online,
  notes,
  onSaveNote,
  onDeleteNote,
  onApplyNoteParams,
}) => {
  const [mythsOpen, setMythsOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    setChallengeOpen(false);
    setChallengeIdx(0);
    setSelectedOption(null);
  }, [organ]);

  const challenges = ORGAN_CHALLENGES[organ] || [];
  const relatedLabIndicators = getLabIndicatorsForOrgan(organ);
  const activeChallenge = challenges[challengeIdx % Math.max(1, challenges.length)];
  const activeChallengeCopy = activeChallenge ? activeChallenge[lang] : null;

  const organCopy = t.organs[organ];
  const clinicalCopy =
    organ === 'alveolus'
      ? t.alveolusStates[alveolusOut.stateId]
      : organ === 'nephron'
        ? t.nephronStates[nephronOut.stateId]
        : organ === 'stomach'
          ? t.stomachStates[stomachOut.stateId]
          : organ === 'heart'
            ? t.heartStates[heartOut.stateId]
            : organ === 'skin'
              ? t.skinStates[skinOut.stateId]
              : organ === 'ear'
                ? t.earStates[earOut.stateId]
                : organ === 'eye'
                  ? t.eyeStates[eyeOut.stateId]
                  : organ === 'liver'
                    ? t.liverStates[liverOut.stateId]
                    : organ === 'brain'
                      ? t.brainStates[brainOut.stateId]
                      : organ === 'immune'
                        ? t.immuneStates[immuneOut.stateId]
                      : organ === 'airway'
                        ? t.airwayStates[airwayOut.stateId]
                      : organ === 'vein'
                        ? t.veinStates[veinOut.stateId]
                        : organ === 'spine'
                          ? t.spineStates[spineOut.stateId]
                          : organ === 'thyroid'
                            ? t.thyroidStates[thyroidOut.stateId]
                            : organ === 'tooth'
                              ? t.toothStates[toothOut.stateId]
                            : organ === 'gallbladder'
                              ? t.gallbladderStates[gallbladderOut.stateId]
                            : organ === 'tumor'
                              ? t.tumorStates[tumorOut.stateId]
                            : organ === 'pancreas'
                              ? t.pancreasStates[pancreasOut.stateId]
                            : organ === 'knee'
                              ? t.kneeStates[kneeOut.stateId]
                            : organ === 'colon'
                              ? t.colonStates[colonOut.stateId]
                            : organ === 'sinus'
                              ? t.sinusStates[sinusOut.stateId]
                            : organ === 'bladder'
                              ? t.bladderStates[bladderOut.stateId]
                            : organ === 'bone'
                              ? t.boneStates[boneOut.stateId]
                            : organ === 'muscle'
                              ? t.muscleStates[muscleOut.stateId]
                            : organ === 'pelvis_male'
                              ? t.pelvisMaleStates[pelvisMaleOut.stateId]
                              : t.pelvisFemaleStates[pelvisFemaleOut.stateId];
  const severity =
    organ === 'alveolus'
      ? alveolusOut.severity
      : organ === 'nephron'
        ? nephronOut.severity
        : organ === 'stomach'
          ? stomachOut.severity
          : organ === 'heart'
            ? heartOut.severity
            : organ === 'skin'
              ? skinOut.severity
              : organ === 'ear'
                ? earOut.severity
                : organ === 'eye'
                  ? eyeOut.severity
                  : organ === 'liver'
                    ? liverOut.severity
                    : organ === 'brain'
                      ? brainOut.severity
                      : organ === 'immune'
                        ? immuneOut.severity
                      : organ === 'airway'
                        ? airwayOut.severity
                      : organ === 'vein'
                        ? veinOut.severity
                        : organ === 'spine'
                          ? spineOut.severity
                          : organ === 'thyroid'
                            ? thyroidOut.severity
                            : organ === 'tooth'
                              ? toothOut.severity
                            : organ === 'gallbladder'
                              ? gallbladderOut.severity
                            : organ === 'tumor'
                              ? tumorOut.severity
                            : organ === 'pancreas'
                              ? pancreasOut.severity
                            : organ === 'knee'
                              ? kneeOut.severity
                            : organ === 'colon'
                              ? colonOut.severity
                            : organ === 'sinus'
                              ? sinusOut.severity
                            : organ === 'bladder'
                              ? bladderOut.severity
                            : organ === 'bone'
                              ? boneOut.severity
                            : organ === 'muscle'
                              ? muscleOut.severity
                            : organ === 'pelvis_male'
                              ? pelvisMaleOut.severity
                              : pelvisFemaleOut.severity;

  const isApprox = (a: number, b: number) => Math.abs(a - b) < 0.05;

  const isDefaultParams =
    organ === 'alveolus'
      ? isApprox(alveolusParams.ventilation, DEFAULT_ALVEOLUS_PARAMS.ventilation) &&
        isApprox(alveolusParams.membraneThickness, DEFAULT_ALVEOLUS_PARAMS.membraneThickness) &&
        isApprox(alveolusParams.bloodFlow, DEFAULT_ALVEOLUS_PARAMS.bloodFlow) &&
        isApprox(alveolusParams.inspiredO2Pct, DEFAULT_ALVEOLUS_PARAMS.inspiredO2Pct)
      : organ === 'nephron'
        ? isApprox(nephronParams.bloodGlucose, DEFAULT_NEPHRON_PARAMS.bloodGlucose) &&
          isApprox(nephronParams.glomerularPressure, DEFAULT_NEPHRON_PARAMS.glomerularPressure) &&
          isApprox(nephronParams.oncoticPressure, DEFAULT_NEPHRON_PARAMS.oncoticPressure)
        : organ === 'stomach'
          ? isApprox(stomachParams.acidLoad, DEFAULT_STOMACH_PARAMS.acidLoad) &&
            isApprox(stomachParams.lesTone, DEFAULT_STOMACH_PARAMS.lesTone) &&
            isApprox(stomachParams.mucosaBarrier, DEFAULT_STOMACH_PARAMS.mucosaBarrier) &&
            stomachParams.posture === DEFAULT_STOMACH_PARAMS.posture
          : organ === 'heart'
            ? isApprox(heartParams.heartRate, DEFAULT_HEART_PARAMS.heartRate) &&
              isApprox(heartParams.plaqueStenosisPct, DEFAULT_HEART_PARAMS.plaqueStenosisPct) &&
              isApprox(heartParams.systolicBp, DEFAULT_HEART_PARAMS.systolicBp) &&
              isApprox(heartParams.diastolicBp, DEFAULT_HEART_PARAMS.diastolicBp)
            : organ === 'skin'
              ? isApprox(skinParams.setPointC, DEFAULT_SKIN_PARAMS.setPointC) &&
                isApprox(skinParams.coreTempC, DEFAULT_SKIN_PARAMS.coreTempC) &&
                isApprox(skinParams.ambientTempC, DEFAULT_SKIN_PARAMS.ambientTempC) &&
                isApprox(skinParams.humidityPct, DEFAULT_SKIN_PARAMS.humidityPct)
              : organ === 'ear'
                ? isApprox(earParams.otolithBurden, DEFAULT_EAR_PARAMS.otolithBurden) &&
                  isApprox(earParams.headPitchDeg, DEFAULT_EAR_PARAMS.headPitchDeg) &&
                  isApprox(earParams.headTurnSpeed, DEFAULT_EAR_PARAMS.headTurnSpeed) &&
                  earParams.epleyStage === DEFAULT_EAR_PARAMS.epleyStage
                : organ === 'eye'
                  ? isApprox(eyeParams.ambientLightPct, DEFAULT_EYE_PARAMS.ambientLightPct) &&
                    isApprox(eyeParams.angleWidthDeg, DEFAULT_EYE_PARAMS.angleWidthDeg) &&
                    isApprox(eyeParams.aqueousProduction, DEFAULT_EYE_PARAMS.aqueousProduction)
                  : organ === 'liver'
                    ? isApprox(liverParams.alcoholUnits, DEFAULT_LIVER_PARAMS.alcoholUnits) &&
                      liverParams.aldh2Deficient === DEFAULT_LIVER_PARAMS.aldh2Deficient &&
                      isApprox(liverParams.acetaminophenMg, DEFAULT_LIVER_PARAMS.acetaminophenMg) &&
                      isApprox(liverParams.fastingHours, DEFAULT_LIVER_PARAMS.fastingHours)
                    : organ === 'brain'
                      ? isApprox(brainParams.hematomaMl, DEFAULT_BRAIN_PARAMS.hematomaMl) &&
                        isApprox(brainParams.bleedRateMlPerHr, DEFAULT_BRAIN_PARAMS.bleedRateMlPerHr) &&
                        isApprox(brainParams.headElevationDeg, DEFAULT_BRAIN_PARAMS.headElevationDeg)
                      : organ === 'immune'
                        ? isApprox(immuneParams.allergenLoad, DEFAULT_IMMUNE_PARAMS.allergenLoad) &&
                          isApprox(immuneParams.minutesElapsed, DEFAULT_IMMUNE_PARAMS.minutesElapsed) &&
                          isApprox(immuneParams.epinephrineDoseMg, DEFAULT_IMMUNE_PARAMS.epinephrineDoseMg)
                      : organ === 'airway'
                        ? isApprox(airwayParams.swallowPhasePct, DEFAULT_AIRWAY_PARAMS.swallowPhasePct) &&
                          isApprox(airwayParams.obstructionPct, DEFAULT_AIRWAY_PARAMS.obstructionPct) &&
                          airwayParams.intervention === DEFAULT_AIRWAY_PARAMS.intervention &&
                          isApprox(airwayParams.thrustForcePct, DEFAULT_AIRWAY_PARAMS.thrustForcePct)
                      : organ === 'vein'
                        ? isApprox(veinParams.sittingHours, DEFAULT_VEIN_PARAMS.sittingHours) &&
                          isApprox(veinParams.anklePumpPerHr, DEFAULT_VEIN_PARAMS.anklePumpPerHr) &&
                          isApprox(veinParams.calfMassageForce, DEFAULT_VEIN_PARAMS.calfMassageForce)
                        : organ === 'spine'
                          ? isApprox(spineParams.lumbarFlexionDeg, DEFAULT_SPINE_PARAMS.lumbarFlexionDeg) &&
                            isApprox(spineParams.loadAndHoldKg, DEFAULT_SPINE_PARAMS.loadAndHoldKg) &&
                            isApprox(spineParams.hipHingeAndBreakPct, DEFAULT_SPINE_PARAMS.hipHingeAndBreakPct)
                          : organ === 'thyroid'
                            ? isApprox(thyroidParams.follicleDrivePct, DEFAULT_THYROID_PARAMS.follicleDrivePct) &&
                              isApprox(thyroidParams.iodineSupplyPct, DEFAULT_THYROID_PARAMS.iodineSupplyPct) &&
                              isApprox(
                                thyroidParams.sympatheticStressPct,
                                DEFAULT_THYROID_PARAMS.sympatheticStressPct
                              )
                            : organ === 'tooth'
                              ? isApprox(toothParams.sugarExposureFreq, DEFAULT_TOOTH_PARAMS.sugarExposureFreq) &&
                                isApprox(toothParams.flossFluoridePct, DEFAULT_TOOTH_PARAMS.flossFluoridePct) &&
                                isApprox(toothParams.thermalStimulus, DEFAULT_TOOTH_PARAMS.thermalStimulus)
                            : organ === 'gallbladder'
                              ? isApprox(gallbladderParams.fastingHours, DEFAULT_GALLBLADDER_PARAMS.fastingHours) &&
                                isApprox(gallbladderParams.mealFatGrams, DEFAULT_GALLBLADDER_PARAMS.mealFatGrams) &&
                                isApprox(
                                  gallbladderParams.stoneBurdenPct,
                                  DEFAULT_GALLBLADDER_PARAMS.stoneBurdenPct
                                )
                            : organ === 'tumor'
                              ? isApprox(tumorParams.mutationLoadPct, DEFAULT_TUMOR_PARAMS.mutationLoadPct) &&
                                isApprox(tumorParams.mmpInvasionPct, DEFAULT_TUMOR_PARAMS.mmpInvasionPct) &&
                                isApprox(tumorParams.pdl1EscapePct, DEFAULT_TUMOR_PARAMS.pdl1EscapePct)
                            : organ === 'pancreas'
                              ? isApprox(pancreasParams.mealGlycemicLoad, DEFAULT_PANCREAS_PARAMS.mealGlycemicLoad) &&
                                isApprox(
                                  pancreasParams.insulinSensitivityPct,
                                  DEFAULT_PANCREAS_PARAMS.insulinSensitivityPct
                                ) &&
                                isApprox(
                                  pancreasParams.bingeFatAlcoholPct,
                                  DEFAULT_PANCREAS_PARAMS.bingeFatAlcoholPct
                                )
                            : organ === 'knee'
                              ? isApprox(kneeParams.jointLoadIndex, DEFAULT_KNEE_PARAMS.jointLoadIndex) &&
                                isApprox(kneeParams.serumUricAcidUmolL, DEFAULT_KNEE_PARAMS.serumUricAcidUmolL) &&
                                isApprox(kneeParams.rehabSupportPct, DEFAULT_KNEE_PARAMS.rehabSupportPct)
                            : organ === 'colon'
                              ? isApprox(colonParams.dietaryFiberGrams, DEFAULT_COLON_PARAMS.dietaryFiberGrams) &&
                                isApprox(colonParams.transitSpeedPct, DEFAULT_COLON_PARAMS.transitSpeedPct) &&
                                isApprox(colonParams.mucosaRiskLoadPct, DEFAULT_COLON_PARAMS.mucosaRiskLoadPct)
                            : organ === 'sinus'
                              ? isApprox(sinusParams.allergenIrritantLoad, DEFAULT_SINUS_PARAMS.allergenIrritantLoad) &&
                                isApprox(sinusParams.mucosalDrynessColdPct, DEFAULT_SINUS_PARAMS.mucosalDrynessColdPct) &&
                                isApprox(sinusParams.salineIrrigationPct, DEFAULT_SINUS_PARAMS.salineIrrigationPct)
                            : organ === 'bladder'
                              ? isApprox(bladderParams.dailyWaterL, DEFAULT_BLADDER_PARAMS.dailyWaterL) &&
                                isApprox(bladderParams.holdingHours, DEFAULT_BLADDER_PARAMS.holdingHours) &&
                                isApprox(bladderParams.stoneUtiLoadPct, DEFAULT_BLADDER_PARAMS.stoneUtiLoadPct)
                            : organ === 'bone'
                              ? isApprox(boneParams.mechanicalLoadPct, DEFAULT_BONE_PARAMS.mechanicalLoadPct) &&
                                isApprox(boneParams.calciumVitDSupplyPct, DEFAULT_BONE_PARAMS.calciumVitDSupplyPct) &&
                                isApprox(boneParams.remodelingImbalancePct, DEFAULT_BONE_PARAMS.remodelingImbalancePct)
                            : organ === 'muscle'
                              ? isApprox(muscleParams.eccentricLoadPct, DEFAULT_MUSCLE_PARAMS.eccentricLoadPct) &&
                                isApprox(muscleParams.hydrationElectrolytePct, DEFAULT_MUSCLE_PARAMS.hydrationElectrolytePct) &&
                                isApprox(muscleParams.acuteCareMistakePct, DEFAULT_MUSCLE_PARAMS.acuteCareMistakePct)
                            : organ === 'pelvis_male'
                              ? isApprox(pelvisMaleParams.torsionAngleDeg, DEFAULT_PELVIS_MALE_PARAMS.torsionAngleDeg) &&
                                isApprox(pelvisMaleParams.elapsedHours, DEFAULT_PELVIS_MALE_PARAMS.elapsedHours) &&
                                isApprox(
                                  pelvisMaleParams.bellClapperLaxity,
                                  DEFAULT_PELVIS_MALE_PARAMS.bellClapperLaxity
                                )
                              : isApprox(pelvisFemaleParams.cycleDay, DEFAULT_PELVIS_FEMALE_PARAMS.cycleDay) &&
                                isApprox(
                                  pelvisFemaleParams.intraAbdominalImpact,
                                  DEFAULT_PELVIS_FEMALE_PARAMS.intraAbdominalImpact
                                ) &&
                                isApprox(
                                  pelvisFemaleParams.delayHours,
                                  DEFAULT_PELVIS_FEMALE_PARAMS.delayHours
                                );

  const handleResetDefaults = () => {
    if (organ === 'alveolus') {
      onChangeAlveolus(DEFAULT_ALVEOLUS_PARAMS);
    } else if (organ === 'nephron') {
      onChangeNephron(DEFAULT_NEPHRON_PARAMS);
    } else if (organ === 'stomach') {
      onChangeStomach(DEFAULT_STOMACH_PARAMS);
    } else if (organ === 'heart') {
      onChangeHeart(DEFAULT_HEART_PARAMS);
    } else if (organ === 'skin') {
      onChangeSkin(DEFAULT_SKIN_PARAMS);
    } else if (organ === 'ear') {
      onChangeEar(DEFAULT_EAR_PARAMS);
    } else if (organ === 'eye') {
      onChangeEye(DEFAULT_EYE_PARAMS);
    } else if (organ === 'liver') {
      onChangeLiver(DEFAULT_LIVER_PARAMS);
    } else if (organ === 'brain') {
      onChangeBrain(DEFAULT_BRAIN_PARAMS);
    } else if (organ === 'immune') {
      onChangeImmune(DEFAULT_IMMUNE_PARAMS);
    } else if (organ === 'airway') {
      onChangeAirway(DEFAULT_AIRWAY_PARAMS);
    } else if (organ === 'vein') {
      onChangeVein(DEFAULT_VEIN_PARAMS);
    } else if (organ === 'spine') {
      onChangeSpine(DEFAULT_SPINE_PARAMS);
    } else if (organ === 'thyroid') {
      onChangeThyroid(DEFAULT_THYROID_PARAMS);
    } else if (organ === 'tooth') {
      onChangeTooth(DEFAULT_TOOTH_PARAMS);
    } else if (organ === 'gallbladder') {
      onChangeGallbladder(DEFAULT_GALLBLADDER_PARAMS);
    } else if (organ === 'tumor') {
      onChangeTumor(DEFAULT_TUMOR_PARAMS);
    } else if (organ === 'pancreas') {
      onChangePancreas(DEFAULT_PANCREAS_PARAMS);
    } else if (organ === 'knee') {
      onChangeKnee(DEFAULT_KNEE_PARAMS);
    } else if (organ === 'colon') {
      onChangeColon(DEFAULT_COLON_PARAMS);
    } else if (organ === 'sinus') {
      onChangeSinus(DEFAULT_SINUS_PARAMS);
    } else if (organ === 'bladder') {
      onChangeBladder(DEFAULT_BLADDER_PARAMS);
    } else if (organ === 'bone') {
      onChangeBone(DEFAULT_BONE_PARAMS);
    } else if (organ === 'muscle') {
      onChangeMuscle(DEFAULT_MUSCLE_PARAMS);
    } else if (organ === 'pelvis_male') {
      onChangePelvisMale(DEFAULT_PELVIS_MALE_PARAMS);
    } else {
      onChangePelvisFemale(DEFAULT_PELVIS_FEMALE_PARAMS);
    }
  };

  const stepShortLabels =
    organ === 'alveolus'
      ? t.alveolusFlow.stepShortLabels
      : organ === 'nephron'
        ? t.nephronFlow.stepShortLabels
        : organ === 'stomach'
          ? t.stomachFlow.stepShortLabels
          : organ === 'heart'
            ? t.heartFlow.stepShortLabels
            : organ === 'skin'
              ? t.skinFlow.stepShortLabels
              : organ === 'ear'
                ? t.earFlow.stepShortLabels
                : organ === 'eye'
                  ? t.eyeFlow.stepShortLabels
                  : organ === 'liver'
                    ? t.liverFlow.stepShortLabels
                    : organ === 'brain'
                      ? t.brainFlow.stepShortLabels
                      : organ === 'immune'
                        ? t.immuneFlow.stepShortLabels
                      : organ === 'airway'
                        ? t.airwayFlow.stepShortLabels
                      : organ === 'vein'
                        ? t.veinFlow.stepShortLabels
                        : organ === 'spine'
                          ? t.spineFlow.stepShortLabels
                          : organ === 'thyroid'
                            ? t.thyroidFlow.stepShortLabels
                            : organ === 'tooth'
                              ? t.toothFlow.stepShortLabels
                            : organ === 'gallbladder'
                              ? t.gallbladderFlow.stepShortLabels
                            : organ === 'tumor'
                              ? t.tumorFlow.stepShortLabels
                            : organ === 'pancreas'
                              ? t.pancreasFlow.stepShortLabels
                            : organ === 'knee'
                              ? t.kneeFlow.stepShortLabels
                            : organ === 'colon'
                              ? t.colonFlow.stepShortLabels
                            : organ === 'sinus'
                              ? t.sinusFlow.stepShortLabels
                            : organ === 'bladder'
                              ? t.bladderFlow.stepShortLabels
                            : organ === 'bone'
                              ? t.boneFlow.stepShortLabels
                            : organ === 'muscle'
                              ? t.muscleFlow.stepShortLabels
                            : organ === 'pelvis_male'
                              ? t.pelvisMaleFlow.stepShortLabels
                              : t.pelvisFemaleFlow.stepShortLabels;

  const outcomeSubtitle =
    organ === 'alveolus'
      ? t.alveolusFlow.outcomeSubtitle
      : organ === 'nephron'
        ? t.nephronFlow.outcomeSubtitle
        : organ === 'stomach'
          ? t.stomachFlow.outcomeSubtitle
          : organ === 'heart'
            ? t.heartFlow.outcomeSubtitle
            : organ === 'skin'
              ? t.skinFlow.outcomeSubtitle
              : organ === 'ear'
                ? t.earFlow.outcomeSubtitle
                : organ === 'eye'
                  ? t.eyeFlow.outcomeSubtitle
                  : organ === 'liver'
                    ? t.liverFlow.outcomeSubtitle
                    : organ === 'brain'
                      ? t.brainFlow.outcomeSubtitle
                      : organ === 'immune'
                        ? t.immuneFlow.outcomeSubtitle
                      : organ === 'airway'
                        ? t.airwayFlow.outcomeSubtitle
                      : organ === 'vein'
                        ? t.veinFlow.outcomeSubtitle
                        : organ === 'spine'
                          ? t.spineFlow.outcomeSubtitle
                          : organ === 'thyroid'
                            ? t.thyroidFlow.outcomeSubtitle
                            : organ === 'tooth'
                              ? t.toothFlow.outcomeSubtitle
                            : organ === 'gallbladder'
                              ? t.gallbladderFlow.outcomeSubtitle
                            : organ === 'tumor'
                              ? t.tumorFlow.outcomeSubtitle
                            : organ === 'pancreas'
                              ? t.pancreasFlow.outcomeSubtitle
                            : organ === 'knee'
                              ? t.kneeFlow.outcomeSubtitle
                            : organ === 'colon'
                              ? t.colonFlow.outcomeSubtitle
                            : organ === 'sinus'
                              ? t.sinusFlow.outcomeSubtitle
                            : organ === 'bladder'
                              ? t.bladderFlow.outcomeSubtitle
                            : organ === 'bone'
                              ? t.boneFlow.outcomeSubtitle
                            : organ === 'muscle'
                              ? t.muscleFlow.outcomeSubtitle
                            : organ === 'pelvis_male'
                              ? t.pelvisMaleFlow.outcomeSubtitle
                              : t.pelvisFemaleFlow.outcomeSubtitle;

  const chartTitle =
    organ === 'alveolus'
      ? t.chartTitleAlveolus
      : organ === 'nephron'
        ? t.chartTitleNephron
        : organ === 'stomach'
          ? t.chartTitleStomach
          : organ === 'heart'
            ? t.chartTitleHeart
            : organ === 'skin'
              ? t.chartTitleSkin
              : organ === 'ear'
                ? t.chartTitleEar
                : organ === 'eye'
                  ? t.chartTitleEye
                  : organ === 'liver'
                    ? t.chartTitleLiver
                    : organ === 'brain'
                      ? t.chartTitleBrain
                      : organ === 'immune'
                        ? t.chartTitleImmune
                      : organ === 'airway'
                        ? t.chartTitleAirway
                      : organ === 'vein'
                        ? t.chartTitleVein
                        : organ === 'spine'
                          ? t.chartTitleSpine
                          : organ === 'thyroid'
                            ? t.chartTitleThyroid
                            : organ === 'tooth'
                              ? t.chartTitleTooth
                            : organ === 'gallbladder'
                              ? t.chartTitleGallbladder
                            : organ === 'tumor'
                              ? t.chartTitleTumor
                            : organ === 'pancreas'
                              ? t.chartTitlePancreas
                            : organ === 'knee'
                              ? t.chartTitleKnee
                            : organ === 'colon'
                              ? t.chartTitleColon
                            : organ === 'sinus'
                              ? t.chartTitleSinus
                            : organ === 'bladder'
                              ? t.chartTitleBladder
                            : organ === 'bone'
                              ? t.chartTitleBone
                            : organ === 'muscle'
                              ? t.chartTitleMuscle
                            : organ === 'pelvis_male'
                              ? t.chartTitlePelvisMale
                              : t.chartTitlePelvisFemale;

  const steps = organCopy.steps; // 01..04
  const clampedStep = Math.max(0, Math.min(4, guidedStep));
  const isOutcomeStep = clampedStep === 4;
  const currentStep = !isOutcomeStep ? steps[clampedStep] : null;
  const focusKey = !isOutcomeStep ? ORGAN_STEP_FOCUS_KEY[organ][clampedStep] : null;
  const focusLabel = focusKey ? organCopy.calloutLabels[focusKey] || focusKey : '';

  const selectStep = (idx: number) => {
    onChangeAlveolusFocusParam(null);
    onChangeGuidedStep(idx);
  };

  const stepOfText = t.guidedUi.stepOf
    .replace('{current}', String(clampedStep + 1))
    .replace('{total}', '5');

  // Derived visual percentages for progress meters & preset shortcuts
  const isEdemaDemo = alveolusParams.membraneThickness >= 1.8;
  const diffusionPct = Math.round(
    Math.min(100, Math.max(8, (alveolusOut.diffusionFluxIndex / 1.15) * 100))
  );
  const co2ClearancePct = Math.round(
    Math.min(180, Math.max(15, alveolusOut.co2ClearanceIndex * 100))
  );
  const step01AlveolusPresets = ALVEOLUS_PRESETS.filter(
    (p) => p.id === 'normal' || p.id === 'altitude' || p.id === 'hypoventilation'
  );

  const nightRefluxPreset = STOMACH_PRESETS.find((p) => p.id === 'night_reflux')!.params;
  const leftReliefPreset = STOMACH_PRESETS.find((p) => p.id === 'left_side_relief')!.params;

  const stableAnginaPreset = HEART_PRESETS.find((p) => p.id === 'stable_angina')!.params;
  const acuteMiPreset = HEART_PRESETS.find((p) => p.id === 'acute_mi')!.params;

  const feverChillPreset = SKIN_PRESETS.find((p) => p.id === 'fever_chill')!.params;
  const feverSweatPreset = SKIN_PRESETS.find((p) => p.id === 'fever_sweat')!.params;
  const heatstrokePreset = SKIN_PRESETS.find((p) => p.id === 'heatstroke')!.params;
  const bedRollPreset = EAR_PRESETS.find((p) => p.id === 'bed_roll_attack')!.params;

  const acuteGlaucomaPreset = EYE_PRESETS.find((p) => p.id === 'acute_glaucoma')!.params;
  const asianFlushPreset = LIVER_PRESETS.find((p) => p.id === 'asian_flush')!.params;
  const alcoholTylenolPreset = LIVER_PRESETS.find((p) => p.id === 'alcohol_plus_tylenol')!.params;
  const lucidBrainPreset = BRAIN_PRESETS.find((p) => p.id === 'lucid_interval')!.params;
  const herniationBrainPreset = BRAIN_PRESETS.find((p) => p.id === 'herniation_emergency')!.params;
  const shockImmunePreset = IMMUNE_PRESETS.find((p) => p.id === 'laryngeal_shock')!.params;
  const epiRescuedImmunePreset = IMMUNE_PRESETS.find((p) => p.id === 'epi_rescued')!.params;
  const safeSwallowAirwayPreset = AIRWAY_PRESETS.find((p) => p.id === 'normal_swallow')!.params;
  const partialCoughAirwayPreset = AIRWAY_PRESETS.find((p) => p.id === 'partial_cough')!.params;
  const waterTrapAirwayPreset = AIRWAY_PRESETS.find((p) => p.id === 'water_push_trap')!.params;
  const heimlichAirwayPreset = AIRWAY_PRESETS.find((p) => p.id === 'heimlich_rescue')!.params;
  const acuteDvtPreset = VEIN_PRESETS.find((p) => p.id === 'acute_dvt')!.params;
  const massagePePreset = VEIN_PRESETS.find((p) => p.id === 'massage_pe_crisis')!.params;
  const geyouSlouchPreset = SPINE_PRESETS.find((p) => p.id === 'geyou_slouch')!.params;
  const hipHingeLiftPreset = SPINE_PRESETS.find((p) => p.id === 'hip_hinge_lift')!.params;
  const straightLegHerniaPreset = SPINE_PRESETS.find((p) => p.id === 'straight_leg_herniation')!.params;
  const hypoThyroidPreset = THYROID_PRESETS.find((p) => p.id === 'hypothyroidism')!.params;
  const hyperThyroidPreset = THYROID_PRESETS.find((p) => p.id === 'hyperthyroidism')!.params;
  const stormThyroidPreset = THYROID_PRESETS.find((p) => p.id === 'thyroid_storm')!.params;
  const sippingToothPreset = TOOTH_PRESETS.find((p) => p.id === 'sipping_acid_bath')!.params;
  const iceToothPreset = TOOTH_PRESETS.find((p) => p.id === 'ice_water_sensitivity')!.params;
  const pulpitisToothPreset = TOOTH_PRESETS.find((p) => p.id === 'acute_pulpitis')!.params;
  const fastingGbPreset = GALLBLADDER_PRESETS.find((p) => p.id === 'fasting_sludge')!.params;
  const colicGbPreset = GALLBLADDER_PRESETS.find((p) => p.id === 'biliary_colic')!.params;
  const cholangitisGbPreset = GALLBLADDER_PRESETS.find((p) => p.id === 'acute_cholangitis')!.params;
  const balancedPancreasPreset = PANCREAS_PRESETS.find((p) => p.id === 'balanced_meal')!.params;
  const rollerPancreasPreset = PANCREAS_PRESETS.find((p) => p.id === 'glucose_rollercoaster')!.params;
  const resistPancreasPreset = PANCREAS_PRESETS.find((p) => p.id === 'insulin_resistance')!.params;
  const acutePancreasPreset = PANCREAS_PRESETS.find((p) => p.id === 'acute_pancreatitis')!.params;

  const dailyKneePreset = KNEE_PRESETS.find((p) => p.id === 'daily_protection')!.params;
  const squatKneePreset = KNEE_PRESETS.find((p) => p.id === 'squat_overload')!.params;
  const goutKneePreset = KNEE_PRESETS.find((p) => p.id === 'acute_gout_flare')!.params;

  const highFiberColonPreset = COLON_PRESETS.find((p) => p.id === 'high_fiber_balance')!.params;
  const constipColonPreset = COLON_PRESETS.find((p) => p.id === 'sedentary_constipation')!.params;
  const diarrheaColonPreset = COLON_PRESETS.find((p) => p.id === 'acute_diarrhea')!.params;
  const adenomaColonPreset = COLON_PRESETS.find((p) => p.id === 'adenoma_screening')!.params;

  const clearSinusPreset = SINUS_PRESETS.find((p) => p.id === 'clear_airway')!.params;
  const pollenSinusPreset = SINUS_PRESETS.find((p) => p.id === 'pollen_allergy')!.params;
  const drySinusPreset = SINUS_PRESETS.find((p) => p.id === 'dry_congestion')!.params;
  const blockSinusPreset = SINUS_PRESETS.find((p) => p.id === 'sinus_ostium_block')!.params;

  const normalBladderPreset = BLADDER_PRESETS.find((p) => p.id === 'normal')!.params;
  const lowWaterBladderPreset = BLADDER_PRESETS.find((p) => p.id === 'low_water_crystals')!.params;
  const holdingUtiBladderPreset = BLADDER_PRESETS.find((p) => p.id === 'holding_uti')!.params;
  const stoneObstructionBladderPreset = BLADDER_PRESETS.find((p) => p.id === 'stone_obstruction')!.params;

  const normalBonePreset = BONE_PRESETS.find((p) => p.id === 'normal')!.params;
  const sedentaryBonePreset = BONE_PRESETS.find((p) => p.id === 'sedentary_low_vitd')!.params;
  const osteoBonePreset = BONE_PRESETS.find((p) => p.id === 'postmenopausal_osteoporosis')!.params;
  const severeBonePreset = BONE_PRESETS.find((p) => p.id === 'severe_fragility')!.params;

  const normalMusclePreset = MUSCLE_PRESETS.find((p) => p.id === 'normal')!.params;
  const domsMusclePreset = MUSCLE_PRESETS.find((p) => p.id === 'heavy_doms')!.params;
  const crampMusclePreset = MUSCLE_PRESETS.find((p) => p.id === 'night_exercise_cramp')!.params;
  const sprainMusclePreset = MUSCLE_PRESETS.find((p) => p.id === 'sprain_wrong_massage')!.params;

  const chartProps = {
    organ,
    lang,
    title: chartTitle,
    compact: true,
    alveolusOut,
    nephronParams,
    nephronOut,
    stomachParams,
    stomachOut,
    heartParams,
    heartOut,
    skinParams,
    skinOut,
    earParams,
    earOut,
    eyeParams,
    eyeOut,
    liverParams,
    liverOut,
    brainParams,
    brainOut,
    immuneParams,
    immuneOut,
    airwayParams,
    airwayOut,
    veinParams,
    veinOut,
    spineParams,
    spineOut,
    thyroidParams,
    thyroidOut,
    toothParams,
    toothOut,
    gallbladderParams,
    gallbladderOut,
    tumorParams,
    tumorOut,
    pancreasParams,
    pancreasOut,
    pelvisMaleParams,
    pelvisMaleOut,
    pelvisFemaleParams,
    pelvisFemaleOut,
    kneeParams,
    kneeOut,
    colonParams,
    colonOut,
    sinusParams,
    sinusOut,
    bladderParams,
    bladderOut,
    boneParams,
    boneOut,
    muscleParams,
    muscleOut,
  };

  const handleChooseOption = (idx: number) => {
    if (!activeChallenge) return;
    setSelectedOption(idx);
    if (idx === activeChallenge.correctIndex) {
      onChallengeCorrect?.(organ, activeChallenge.id);
    }
    onApplyChallenge(activeChallenge.verifyParams, activeChallenge.stepIndex);
  };

  const handleSwitchChallenge = (nextIdx: number) => {
    setChallengeIdx(nextIdx);
    setSelectedOption(null);
  };

  return (
    <aside className="panel-column">
      {/* Unified 5-Step Progress Header Across All 9 Organs */}
      <div className="flow-header-bar">
        <div className="flow-step-pills" role="tablist" aria-label={`${organ} 5-step causal flow`}>
          {STEP_NUMS.map((num, idx) => (
            <button
              key={num}
              type="button"
              role="tab"
              aria-selected={clampedStep === idx}
              className={`flow-step-pill ${clampedStep === idx ? 'active' : ''}`}
              onClick={() => selectStep(idx)}
            >
              <span className="guided-step-pill-num">{num}</span>
              <span className="guided-step-pill-sub">{stepShortLabels[idx]}</span>
              {idx === 4 && severity !== 'normal' && (
                <span
                  className={`step-alert-dot ${severity}`}
                  title={clinicalCopy.badge}
                  aria-label={clinicalCopy.badge}
                />
              )}
            </button>
          ))}
        </div>

        <div className="flow-subtoolbar">
          <div className="guided-nav-group">
            <button
              type="button"
              className="icon-btn"
              style={{ height: 27, padding: '0 8px', fontSize: 11.5 }}
              disabled={clampedStep === 0}
              onClick={() => selectStep(Math.max(0, clampedStep - 1))}
            >
              <ChevronLeft size={13} />
              <span>{t.guidedUi.prev}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ height: 27, padding: '0 8px', fontSize: 11.5 }}
              disabled={clampedStep === 4}
              onClick={() => selectStep(Math.min(4, clampedStep + 1))}
            >
              <span>{t.guidedUi.next}</span>
              <ChevronRight size={13} />
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{
                height: 27,
                padding: '0 9px',
                fontSize: 11.5,
                background: challengeOpen ? 'var(--accent-pine)' : 'var(--accent-pine-soft)',
                borderColor: 'var(--accent-pine)',
                color: challengeOpen ? 'var(--accent-pine-text)' : 'var(--accent-pine)',
              }}
              onClick={() => setChallengeOpen((v) => !v)}
            >
              {challengeOpen ? <X size={12} /> : <ClipboardCheck size={12} />}
              <span>{challengeOpen ? t.challengeUi.closeLabel : t.challengeUi.buttonLabel}</span>
              {!challengeOpen && (masteredChallengeIds?.length ?? 0) > 0 && (
                <span className="mastered-dot filled" aria-hidden="true" />
              )}
            </button>
          </div>

          <button
            type="button"
            className="mini-link-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              opacity: isDefaultParams ? 0.45 : 1,
            }}
            onClick={handleResetDefaults}
          >
            <RotateCcw size={11} />
            <span>{t.resetDefaults}</span>
          </button>
        </div>
      </div>

      <div className="panel-scroll-body">
        {challengeOpen && activeChallenge && activeChallengeCopy && (
          <section className="challenge-panel" aria-label={t.challengeUi.buttonLabel}>
            <div className="challenge-panel-head">
              <div className="challenge-panel-title">
                <ClipboardCheck size={13} />
                <span>{t.challengeUi.buttonLabel}</span>
                {challenges.length > 1 && (
                  <span style={{ opacity: 0.72, fontWeight: 600 }}>
                    {challengeIdx + 1} / {challenges.length}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                {challenges.length > 1 &&
                  challenges.map((ch, i) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={`preset-btn ${i === challengeIdx ? 'active' : ''}`}
                      style={{ padding: '2px 7px', fontSize: 11 }}
                      onClick={() => handleSwitchChallenge(i)}
                    >
                      Q{i + 1}
                    </button>
                  ))}
              </div>
            </div>

            <p className="challenge-scenario">{activeChallengeCopy.scenario}</p>

            <div className="challenge-options">
              {activeChallengeCopy.options.map((opt, idx) => {
                const answered = selectedOption !== null;
                const isChosen = selectedOption === idx;
                const isRight = activeChallenge.correctIndex === idx;
                const stateClass = answered
                  ? isRight
                    ? 'correct'
                    : isChosen
                      ? 'wrong'
                      : ''
                  : '';
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`challenge-opt-btn ${stateClass}`}
                    onClick={() => handleChooseOption(idx)}
                  >
                    <span className="challenge-opt-letter">{String.fromCharCode(65 + idx)}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="challenge-feedback">
                <div className="challenge-feedback-top">
                  <span
                    className={`challenge-badge ${
                      selectedOption === activeChallenge.correctIndex ? 'correct' : 'wrong'
                    }`}
                  >
                    {selectedOption === activeChallenge.correctIndex
                      ? t.challengeUi.correctBadge
                      : t.challengeUi.wrongBadge}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--accent-pine)', fontWeight: 600 }}>
                    ● {t.challengeUi.verify3dHint}
                  </span>
                </div>
                <p className="challenge-explanation">{activeChallengeCopy.explanation}</p>
                <div className="guided-takeaway" style={{ marginTop: 2 }}>
                  <span className="guided-takeaway-label">{t.guidedUi.causalTakeawayLabel}</span>
                  <span className="guided-takeaway-text">{activeChallengeCopy.takeaway}</span>
                </div>
                {challenges.length > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                    <button
                      type="button"
                      className="preset-btn active"
                      onClick={() =>
                        handleSwitchChallenge((challengeIdx + 1) % challenges.length)
                      }
                    >
                      {t.challengeUi.nextQuestion} →
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
        {!isOutcomeStep && currentStep ? (
          <>
            <article className="guided-card">
              <div className="guided-card-top">
                <span className="guided-focus-chip">
                  <span>●</span>
                  <span>
                    {t.guidedUi.focusPart}: {focusLabel}
                  </span>
                </span>
                <span className="guided-step-counter">{stepOfText}</span>
              </div>

              <h3 className="guided-card-title">{currentStep.title}</h3>
              <p className="guided-card-body">{currentStep.body}</p>
              {currentStep.formula && <div className="formula-pill">{currentStep.formula}</div>}

              {/* =============================================================
                  ALVEOLUS STEPS 01 - 04
                 ============================================================= */}
              {organ === 'alveolus' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="preset-row">
                      {step01AlveolusPresets.map((p) => {
                        const active =
                          isApprox(p.params.ventilation, alveolusParams.ventilation) &&
                          isApprox(p.params.inspiredO2Pct, alveolusParams.inspiredO2Pct);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            className={`preset-btn ${active ? 'active' : ''}`}
                            onClick={() =>
                              onChangeAlveolus({
                                ...alveolusParams,
                                ventilation: p.params.ventilation,
                                inspiredO2Pct: p.params.inspiredO2Pct,
                              })
                            }
                          >
                            {t.alveolusControls.presets[p.id]}
                          </button>
                        );
                      })}
                    </div>
                    <div className="slider-stack compact">
                      <div
                        className="slider-item"
                        onMouseEnter={() => onChangeAlveolusFocusParam('ventilation')}
                        onMouseLeave={() => onChangeAlveolusFocusParam(null)}
                      >
                        <div className="slider-head">
                          <span className="slider-label">
                            {t.alveolusControls.ventilation.label}
                          </span>
                          <span className="slider-value">
                            {alveolusParams.ventilation.toFixed(1)}{' '}
                            {t.alveolusControls.ventilation.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(alveolusParams.ventilation, 1.5, 9.0)}
                          type="range"
                          min={1.5}
                          max={9.0}
                          step={0.1}
                          value={alveolusParams.ventilation}
                          onFocus={() => onChangeAlveolusFocusParam('ventilation')}
                          onBlur={() => onChangeAlveolusFocusParam(null)}
                          onChange={(e) =>
                            onChangeAlveolus({
                              ...alveolusParams,
                              ventilation: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div
                        className="slider-item"
                        onMouseEnter={() => onChangeAlveolusFocusParam('inspiredO2Pct')}
                        onMouseLeave={() => onChangeAlveolusFocusParam(null)}
                      >
                        <div className="slider-head">
                          <span className="slider-label">
                            {t.alveolusControls.inspiredO2Pct.label}
                          </span>
                          <span className="slider-value">
                            {alveolusParams.inspiredO2Pct.toFixed(0)}{' '}
                            {t.alveolusControls.inspiredO2Pct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(alveolusParams.inspiredO2Pct, 13, 40)}
                          type="range"
                          min={13}
                          max={40}
                          step={1}
                          value={alveolusParams.inspiredO2Pct}
                          onFocus={() => onChangeAlveolusFocusParam('inspiredO2Pct')}
                          onBlur={() => onChangeAlveolusFocusParam(null)}
                          onChange={(e) =>
                            onChangeAlveolus({
                              ...alveolusParams,
                              inspiredO2Pct: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${alveolusOut.alveolarPO2 < 75 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">PAO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.alveolarPO2}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${alveolusOut.alveolarPCO2 > 48 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">PACO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.alveolarPCO2}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${alveolusOut.saO2 < 93 ? 'alert' : ''}`}>
                        <span className="telemetry-label">SaO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.saO2}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'alveolus' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11.5,
                          fontWeight: 600,
                          color: isEdemaDemo ? 'var(--arterial)' : 'var(--accent-pine)',
                        }}
                      >
                        T = {alveolusParams.membraneThickness.toFixed(1)} μm
                      </span>
                    </div>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${!isEdemaDemo ? 'active' : ''}`}
                        onClick={() =>
                          onChangeAlveolus({ ...alveolusParams, membraneThickness: 0.5 })
                        }
                      >
                        {t.guidedUi.compareNormal}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${isEdemaDemo ? 'active' : ''}`}
                        onClick={() =>
                          onChangeAlveolus({ ...alveolusParams, membraneThickness: 2.3 })
                        }
                      >
                        {t.guidedUi.compareEdema}
                      </button>
                    </div>
                    <div
                      className="slider-item"
                      onMouseEnter={() => onChangeAlveolusFocusParam('membraneThickness')}
                      onMouseLeave={() => onChangeAlveolusFocusParam(null)}
                    >
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.alveolusControls.membraneThickness.label}
                        </span>
                        <span className="slider-value">
                          {alveolusParams.membraneThickness.toFixed(1)}{' '}
                          {t.alveolusControls.membraneThickness.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(alveolusParams.membraneThickness, 0.3, 3.5)}
                        type="range"
                        min={0.3}
                        max={3.5}
                        step={0.1}
                        value={alveolusParams.membraneThickness}
                        onFocus={() => onChangeAlveolusFocusParam('membraneThickness')}
                        onBlur={() => onChangeAlveolusFocusParam(null)}
                        onChange={(e) =>
                          onChangeAlveolus({
                            ...alveolusParams,
                            membraneThickness: Number(e.target.value),
                          })
                        }
                      />
                      <span className="slider-hint">
                        {t.alveolusControls.membraneThickness.hint}
                      </span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {t.alveolusFlow.diffusionRateLabel}: {diffusionPct}%
                      </span>
                    </div>
                    <div className="diffusion-meter-track">
                      <div
                        className={`diffusion-meter-fill ${diffusionPct < 55 ? 'alert' : ''}`}
                        style={{ width: `${diffusionPct}%` }}
                      />
                    </div>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${diffusionPct < 55 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.alveolusFlow.diffusionRateLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{diffusionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${alveolusOut.arterialPO2 < 65 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">PaO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.arterialPO2}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${alveolusOut.saO2 < 93 ? 'alert' : ''}`}>
                        <span className="telemetry-label">SaO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.saO2}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'alveolus' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div
                      className="slider-item"
                      onMouseEnter={() => onChangeAlveolusFocusParam('bloodFlow')}
                      onMouseLeave={() => onChangeAlveolusFocusParam(null)}
                    >
                      <div className="slider-head">
                        <span className="slider-label">{t.alveolusControls.bloodFlow.label}</span>
                        <span className="slider-value">
                          {alveolusParams.bloodFlow.toFixed(1)} {t.alveolusControls.bloodFlow.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(alveolusParams.bloodFlow, 2.0, 8.5)}
                        type="range"
                        min={2.0}
                        max={8.5}
                        step={0.1}
                        value={alveolusParams.bloodFlow}
                        onFocus={() => onChangeAlveolusFocusParam('bloodFlow')}
                        onBlur={() => onChangeAlveolusFocusParam(null)}
                        onChange={(e) =>
                          onChangeAlveolus({
                            ...alveolusParams,
                            bloodFlow: Number(e.target.value),
                          })
                        }
                      />
                      <span className="slider-hint">{t.alveolusControls.bloodFlow.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid cols-4">
                      <div
                        className={`telemetry-cell ${alveolusOut.arterialPO2 < 65 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">PaO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.arterialPO2}</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${alveolusOut.saO2 < 93 ? 'alert' : ''}`}>
                        <span className="telemetry-label">SaO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.saO2}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">V/Q</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.vqRatio}</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.alveolusFlow.transitTimeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {alveolusOut.transitTimeSec.toFixed(2)}
                          </span>
                          <span className="telemetry-unit">s</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'alveolus' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${alveolusParams.ventilation >= 3.5 ? 'active' : ''}`}
                        onClick={() => onChangeAlveolus({ ...alveolusParams, ventilation: 4.2 })}
                      >
                        {lang === 'zh' ? '正常通气 4.2 L/min' : 'Normal 4.2 L/min'}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${alveolusParams.ventilation < 3.0 ? 'active' : ''}`}
                        onClick={() => onChangeAlveolus({ ...alveolusParams, ventilation: 2.0 })}
                      >
                        {lang === 'zh' ? '通气不足 2.0 L/min' : 'Hypovent 2.0 L/min'}
                      </button>
                    </div>
                    <div
                      className="slider-item"
                      onMouseEnter={() => onChangeAlveolusFocusParam('ventilation')}
                      onMouseLeave={() => onChangeAlveolusFocusParam(null)}
                    >
                      <div className="slider-head">
                        <span className="slider-label">{t.alveolusControls.ventilation.label}</span>
                        <span className="slider-value">
                          {alveolusParams.ventilation.toFixed(1)}{' '}
                          {t.alveolusControls.ventilation.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(alveolusParams.ventilation, 1.5, 9.0)}
                        type="range"
                        min={1.5}
                        max={9.0}
                        step={0.1}
                        value={alveolusParams.ventilation}
                        onFocus={() => onChangeAlveolusFocusParam('ventilation')}
                        onBlur={() => onChangeAlveolusFocusParam(null)}
                        onChange={(e) =>
                          onChangeAlveolus({
                            ...alveolusParams,
                            ventilation: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${alveolusOut.alveolarPCO2 >= 50 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">PACO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.alveolarPCO2}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${co2ClearancePct < 65 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.alveolusFlow.co2ClearanceLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{co2ClearancePct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${alveolusOut.saO2 < 93 ? 'alert' : ''}`}>
                        <span className="telemetry-label">SaO₂</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{alveolusOut.saO2}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* =============================================================
                  NEPHRON STEPS 01 - 04
                 ============================================================= */}
              {organ === 'nephron' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="preset-row">
                      <button
                        type="button"
                        className={`preset-btn ${isApprox(nephronParams.glomerularPressure, 55) ? 'active' : ''}`}
                        onClick={() =>
                          onChangeNephron({ ...nephronParams, glomerularPressure: 55 })
                        }
                      >
                        {t.nephronFlow.normal55}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${isApprox(nephronParams.glomerularPressure, 66) ? 'active' : ''}`}
                        onClick={() =>
                          onChangeNephron({ ...nephronParams, glomerularPressure: 66 })
                        }
                      >
                        {t.nephronFlow.high66}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${isApprox(nephronParams.glomerularPressure, 44) ? 'active' : ''}`}
                        onClick={() =>
                          onChangeNephron({ ...nephronParams, glomerularPressure: 44 })
                        }
                      >
                        {t.nephronFlow.low44}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.nephronControls.glomerularPressure.label}
                        </span>
                        <span className="slider-value">
                          {nephronParams.glomerularPressure.toFixed(0)}{' '}
                          {t.nephronControls.glomerularPressure.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(nephronParams.glomerularPressure, 38, 72)}
                        type="range"
                        min={38}
                        max={72}
                        step={1}
                        value={nephronParams.glomerularPressure}
                        onChange={(e) =>
                          onChangeNephron({
                            ...nephronParams,
                            glomerularPressure: Number(e.target.value),
                          })
                        }
                      />
                      <span className="slider-hint">
                        {t.nephronControls.glomerularPressure.hint}
                      </span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 10.5,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {`${nephronParams.glomerularPressure.toFixed(0)} − (15 + ${nephronParams.oncoticPressure.toFixed(0)}) = ${nephronOut.netFiltrationPressure} mmHg`}
                      </span>
                    </div>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${nephronOut.netFiltrationPressure < 5 || nephronOut.netFiltrationPressure > 17 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">NFP</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.netFiltrationPressure}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${nephronOut.gfr < 75 || nephronOut.gfr > 165 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">GFR</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.gfr}</span>
                          <span className="telemetry-unit">mL/min</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">
                          {t.nephronFlow.formulaHint.split('=')[0].trim()}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {nephronParams.glomerularPressure.toFixed(0)}
                          </span>
                          <span className="telemetry-unit">PGC</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'nephron' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${nephronParams.oncoticPressure >= 27 ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...nephronParams, oncoticPressure: 30 })}
                      >
                        {t.nephronFlow.normalProtein}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${nephronParams.oncoticPressure <= 23 ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...nephronParams, oncoticPressure: 21 })}
                      >
                        {t.nephronFlow.lowProtein}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.nephronControls.oncoticPressure.label}
                        </span>
                        <span className="slider-value">
                          {nephronParams.oncoticPressure.toFixed(0)}{' '}
                          {t.nephronControls.oncoticPressure.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(nephronParams.oncoticPressure, 18, 38)}
                        type="range"
                        min={18}
                        max={38}
                        step={1}
                        value={nephronParams.oncoticPressure}
                        onChange={(e) =>
                          onChangeNephron({
                            ...nephronParams,
                            oncoticPressure: Number(e.target.value),
                          })
                        }
                      />
                      <span className="slider-hint">{t.nephronControls.oncoticPressure.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${nephronParams.oncoticPressure < 25 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">πGC</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {nephronParams.oncoticPressure.toFixed(0)}
                          </span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${nephronOut.netFiltrationPressure > 17 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">NFP</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.netFiltrationPressure}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${nephronOut.gfr > 160 ? 'alert' : ''}`}>
                        <span className="telemetry-label">GFR</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.gfr}</span>
                          <span className="telemetry-unit">mL/min</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'nephron' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="preset-row">
                      <button
                        type="button"
                        className={`preset-btn ${isApprox(nephronParams.bloodGlucose, 5.2) ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...nephronParams, bloodGlucose: 5.2 })}
                      >
                        {t.nephronFlow.normalGlucose}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${isApprox(nephronParams.bloodGlucose, 8.6) ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...nephronParams, bloodGlucose: 8.6 })}
                      >
                        {t.nephronFlow.preGlucose}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${isApprox(nephronParams.bloodGlucose, 3.1) ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...nephronParams, bloodGlucose: 3.1 })}
                      >
                        {t.nephronFlow.hypoGlucose}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.nephronControls.bloodGlucose.label}</span>
                        <span className="slider-value">
                          {nephronParams.bloodGlucose.toFixed(1)}{' '}
                          {t.nephronControls.bloodGlucose.unit}{' '}
                          <small style={{ opacity: 0.72, fontWeight: 500 }}>
                            ({nephronOut.glucoseMgDl} mg/dL)
                          </small>
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(nephronParams.bloodGlucose, 2.4, 22.0)}
                        type="range"
                        min={2.4}
                        max={22.0}
                        step={0.2}
                        value={nephronParams.bloodGlucose}
                        onChange={(e) =>
                          onChangeNephron({
                            ...nephronParams,
                            bloodGlucose: Number(e.target.value),
                          })
                        }
                      />
                      <span className="slider-hint">{t.nephronControls.bloodGlucose.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          fontWeight: 600,
                          color:
                            nephronOut.sglt2SaturationPct >= 95
                              ? 'var(--arterial)'
                              : 'var(--accent-pine)',
                        }}
                      >
                        SGLT2 {nephronOut.sglt2SaturationPct}%
                      </span>
                    </div>
                    <div className="diffusion-meter-track">
                      <div
                        className={`diffusion-meter-fill ${nephronOut.sglt2SaturationPct >= 95 ? 'alert' : ''}`}
                        style={{ width: `${Math.min(100, nephronOut.sglt2SaturationPct)}%` }}
                      />
                    </div>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.nephronFlow.filteredLoadLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.filteredGlucoseLoad}</span>
                          <span className="telemetry-unit">mg/m</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.nephronFlow.reabsorbedLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.reabsorbedGlucose}</span>
                          <span className="telemetry-unit">mg/m</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${nephronOut.urineGlucoseExcretion > 5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.nephronControls.metrics.urineGlucose}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.urineGlucosePlus}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'nephron' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${nephronParams.bloodGlucose < 9.5 ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...nephronParams, bloodGlucose: 5.2 })}
                      >
                        {t.nephronFlow.normalGlucose}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${nephronParams.bloodGlucose >= 12.0 ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...nephronParams, bloodGlucose: 15.8 })}
                      >
                        {t.nephronFlow.diabetesGlucose}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.nephronControls.bloodGlucose.label}</span>
                        <span className="slider-value">
                          {nephronParams.bloodGlucose.toFixed(1)}{' '}
                          {t.nephronControls.bloodGlucose.unit}{' '}
                          <small style={{ opacity: 0.72, fontWeight: 500 }}>
                            ({nephronOut.glucoseMgDl} mg/dL)
                          </small>
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(nephronParams.bloodGlucose, 2.4, 22.0)}
                        type="range"
                        min={2.4}
                        max={22.0}
                        step={0.2}
                        value={nephronParams.bloodGlucose}
                        onChange={(e) =>
                          onChangeNephron({
                            ...nephronParams,
                            bloodGlucose: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${nephronOut.urineGlucoseExcretion > 5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.nephronControls.metrics.urineGlucose}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.urineGlucosePlus}</span>
                          <span className="telemetry-unit">
                            {nephronOut.urineGlucoseExcretion}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${nephronOut.estimatedDailyUrineL > 2.5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.nephronControls.metrics.dailyUrine}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.estimatedDailyUrineL}</span>
                          <span className="telemetry-unit">L/d</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${nephronOut.osmoticDiuresisFactor > 1.3 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">SGLT2</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{nephronOut.osmoticDiuresisFactor}×</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* =============================================================
                  STOMACH STEPS 01 - 04
                 ============================================================= */}
              {organ === 'stomach' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${stomachParams.acidLoad <= 5.2 ? 'active' : ''}`}
                        onClick={() => onChangeStomach({ ...stomachParams, acidLoad: 4.0 })}
                      >
                        {t.stomachFlow.normalAcid}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${stomachParams.acidLoad >= 7.0 ? 'active' : ''}`}
                        onClick={() => onChangeStomach({ ...stomachParams, acidLoad: 8.2 })}
                      >
                        {t.stomachFlow.highAcid}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.stomachControls.acidLoad.label}</span>
                        <span className="slider-value">
                          {stomachParams.acidLoad.toFixed(1)} {t.stomachControls.acidLoad.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(stomachParams.acidLoad, 1, 10)}
                        type="range"
                        min={1}
                        max={10}
                        step={0.2}
                        value={stomachParams.acidLoad}
                        onChange={(e) =>
                          onChangeStomach({ ...stomachParams, acidLoad: Number(e.target.value) })
                        }
                      />
                      <span className="slider-hint">{t.stomachControls.acidLoad.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${stomachOut.gastricPh < 1.9 ? 'alert' : ''}`}>
                        <span className="telemetry-label">
                          {t.stomachControls.metrics.gastricPh}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{stomachOut.gastricPh.toFixed(1)}</span>
                          <span className="telemetry-unit">pH</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${stomachOut.mucosaInjuryRiskPct >= 48 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.stomachControls.metrics.mucosaInjury}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{stomachOut.mucosaInjuryRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${stomachOut.netBarrierBalance < 0 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.stomachControls.metrics.barrierBalance}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {stomachOut.netBarrierBalance > 0
                              ? `+${stomachOut.netBarrierBalance}`
                              : stomachOut.netBarrierBalance}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'stomach' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${stomachParams.mucosaBarrier >= 75 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeStomach({
                            ...stomachParams,
                            mucosaBarrier: 92,
                            acidLoad: 4.0,
                          })
                        }
                      >
                        {t.stomachFlow.healthyMucus}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${stomachParams.mucosaBarrier <= 45 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeStomach({
                            ...stomachParams,
                            mucosaBarrier: 32,
                            acidLoad: Math.max(stomachParams.acidLoad, 7.6),
                          })
                        }
                      >
                        {t.stomachFlow.nsaidMucus}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.stomachControls.mucosaBarrier.label}
                        </span>
                        <span className="slider-value">
                          {stomachParams.mucosaBarrier.toFixed(0)}{' '}
                          {t.stomachControls.mucosaBarrier.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(stomachParams.mucosaBarrier, 15, 100)}
                        type="range"
                        min={15}
                        max={100}
                        step={1}
                        value={stomachParams.mucosaBarrier}
                        onChange={(e) =>
                          onChangeStomach({
                            ...stomachParams,
                            mucosaBarrier: Number(e.target.value),
                          })
                        }
                      />
                      <span className="slider-hint">{t.stomachControls.mucosaBarrier.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          fontWeight: 600,
                          color:
                            stomachParams.mucosaBarrier < 55
                              ? 'var(--arterial)'
                              : 'var(--accent-pine)',
                        }}
                      >
                        {stomachParams.mucosaBarrier.toFixed(0)}%
                      </span>
                    </div>
                    <div className="diffusion-meter-track">
                      <div
                        className={`diffusion-meter-fill ${stomachParams.mucosaBarrier < 55 ? 'alert' : ''}`}
                        style={{ width: `${stomachParams.mucosaBarrier}%` }}
                      />
                    </div>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${stomachParams.mucosaBarrier < 55 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.stomachControls.mucosaBarrier.label.split(' ')[0]}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {stomachParams.mucosaBarrier.toFixed(0)}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${stomachOut.mucosaInjuryRiskPct >= 48 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.stomachControls.metrics.mucosaInjury}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{stomachOut.mucosaInjuryRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${stomachOut.netBarrierBalance < 0 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.stomachControls.metrics.barrierBalance}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {stomachOut.netBarrierBalance > 0
                              ? `+${stomachOut.netBarrierBalance}`
                              : stomachOut.netBarrierBalance}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'stomach' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${stomachParams.lesTone >= 16 ? 'active' : ''}`}
                        onClick={() => onChangeStomach({ ...stomachParams, lesTone: 20 })}
                      >
                        {t.stomachFlow.normalLes}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${stomachParams.lesTone <= 11 ? 'active' : ''}`}
                        onClick={() => onChangeStomach({ ...stomachParams, lesTone: 9 })}
                      >
                        {t.stomachFlow.relaxedLes}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.stomachControls.lesTone.label}</span>
                        <span className="slider-value">
                          {stomachParams.lesTone.toFixed(0)} {t.stomachControls.lesTone.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(stomachParams.lesTone, 5, 30)}
                        type="range"
                        min={5}
                        max={30}
                        step={1}
                        value={stomachParams.lesTone}
                        onChange={(e) =>
                          onChangeStomach({ ...stomachParams, lesTone: Number(e.target.value) })
                        }
                      />
                      <span className="slider-hint">{t.stomachControls.lesTone.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${stomachParams.lesTone <= 11 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">LES</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{stomachParams.lesTone.toFixed(0)}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${stomachOut.refluxRiskPct >= 50 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.stomachControls.metrics.refluxRisk}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{stomachOut.refluxRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${stomachOut.gastricPh < 1.9 ? 'alert' : ''}`}>
                        <span className="telemetry-label">
                          {t.stomachControls.metrics.gastricPh}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{stomachOut.gastricPh.toFixed(1)}</span>
                          <span className="telemetry-unit">pH</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'stomach' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${
                          stomachParams.posture === 'flat_right' && stomachParams.lesTone <= 11
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => onChangeStomach({ ...nightRefluxPreset })}
                      >
                        {t.stomachFlow.nightReflux}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn ${
                          stomachParams.posture === 'left_side' && stomachParams.lesTone <= 11
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => onChangeStomach({ ...leftReliefPreset })}
                      >
                        {t.stomachFlow.leftRelief}
                      </button>
                    </div>
                    <div className="posture-group">
                      <div className="slider-head">
                        <span className="slider-label">{t.stomachControls.posture.label}</span>
                        <span className="slider-value">
                          {t.stomachControls.posture.options[stomachParams.posture]}
                        </span>
                      </div>
                      <div
                        className="posture-segment"
                        role="group"
                        aria-label={t.stomachControls.posture.label}
                      >
                        {POSTURE_ORDER.map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            className={`posture-btn ${stomachParams.posture === pos ? 'active' : ''}`}
                            onClick={() => onChangeStomach({ ...stomachParams, posture: pos })}
                          >
                            {t.stomachControls.posture.options[pos]}
                          </button>
                        ))}
                      </div>
                      <span className="slider-hint">{t.stomachControls.posture.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* =============================================================
                  HEART STEPS 01 - 04
                 ============================================================= */}
              {organ === 'heart' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${heartParams.heartRate <= 85 ? 'active' : ''}`}
                        onClick={() => onChangeHeart({ ...heartParams, heartRate: 72 })}
                      >
                        {t.heartFlow.normalHr}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${heartParams.heartRate >= 120 ? 'active' : ''}`}
                        onClick={() => onChangeHeart({ ...heartParams, heartRate: 138 })}
                      >
                        {t.heartFlow.fastHr}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.heartControls.heartRate.label}</span>
                        <span className="slider-value">
                          {heartParams.heartRate.toFixed(0)} {t.heartControls.heartRate.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(heartParams.heartRate, 50, 170)}
                        type="range"
                        min={50}
                        max={170}
                        step={2}
                        value={heartParams.heartRate}
                        onChange={(e) =>
                          onChangeHeart({ ...heartParams, heartRate: Number(e.target.value) })
                        }
                      />
                      <span className="slider-hint">{t.heartControls.heartRate.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${heartOut.diastolicFractionPct < 45 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.heartFlow.diastolicWindowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {heartOut.diastolicFractionPct.toFixed(0)}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">Cycle</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{heartOut.cycleSec.toFixed(2)}</span>
                          <span className="telemetry-unit">s</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${heartOut.supplyDemandRatio < 0.85 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.heartControls.metrics.supplyDemand}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {heartOut.supplyDemandRatio.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'heart' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${heartParams.systolicBp <= 130 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeHeart({ ...heartParams, systolicBp: 118, diastolicBp: 76 })
                        }
                      >
                        {t.heartFlow.restBp}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${heartParams.systolicBp >= 150 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeHeart({ ...heartParams, systolicBp: 164, diastolicBp: 98 })
                        }
                      >
                        {t.heartFlow.highBp}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.heartControls.diastolicBp.label}</span>
                          <span className="slider-value">
                            {heartParams.diastolicBp.toFixed(0)} {t.heartControls.diastolicBp.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(heartParams.diastolicBp, 50, 110)}
                          type="range"
                          min={50}
                          max={110}
                          step={2}
                          value={heartParams.diastolicBp}
                          onChange={(e) =>
                            onChangeHeart({ ...heartParams, diastolicBp: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.heartControls.heartRate.label}</span>
                          <span className="slider-value">
                            {heartParams.heartRate.toFixed(0)} {t.heartControls.heartRate.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(heartParams.heartRate, 50, 170)}
                          type="range"
                          min={50}
                          max={170}
                          step={2}
                          value={heartParams.heartRate}
                          onChange={(e) =>
                            onChangeHeart({ ...heartParams, heartRate: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${heartOut.coronaryPerfusionPressure < 50 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.heartFlow.cppLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {heartOut.coronaryPerfusionPressure}
                          </span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${heartOut.diastolicFractionPct < 45 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.heartFlow.diastolicWindowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {heartOut.diastolicFractionPct.toFixed(0)}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.heartFlow.supplyLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{heartOut.coronarySupplyIndex}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'heart' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="preset-row">
                      <button
                        type="button"
                        className={`preset-btn ${heartParams.plaqueStenosisPct <= 10 ? 'active' : ''}`}
                        onClick={() => onChangeHeart({ ...heartParams, plaqueStenosisPct: 0 })}
                      >
                        {t.heartFlow.cleanVessel}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${
                          heartParams.plaqueStenosisPct >= 60 && heartParams.plaqueStenosisPct < 80
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => onChangeHeart({ ...heartParams, plaqueStenosisPct: 68 })}
                      >
                        {t.heartFlow.plaque68}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${heartParams.plaqueStenosisPct >= 80 ? 'active' : ''}`}
                        onClick={() => onChangeHeart({ ...heartParams, plaqueStenosisPct: 86 })}
                      >
                        {t.heartFlow.plaque86}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.heartControls.plaqueStenosisPct.label}
                        </span>
                        <span className="slider-value">
                          {heartParams.plaqueStenosisPct.toFixed(0)}
                          {t.heartControls.plaqueStenosisPct.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(heartParams.plaqueStenosisPct, 0, 90)}
                        type="range"
                        min={0}
                        max={90}
                        step={2}
                        value={heartParams.plaqueStenosisPct}
                        onChange={(e) =>
                          onChangeHeart({
                            ...heartParams,
                            plaqueStenosisPct: Number(e.target.value),
                          })
                        }
                      />
                      <span className="slider-hint">{t.heartControls.plaqueStenosisPct.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          fontWeight: 600,
                          color:
                            heartParams.plaqueStenosisPct >= 65
                              ? 'var(--arterial)'
                              : 'var(--accent-pine)',
                        }}
                      >
                        {lang === 'zh' ? '管腔通畅度' : 'Lumen Open'}:{' '}
                        {100 - heartParams.plaqueStenosisPct}%
                      </span>
                    </div>
                    <div className="diffusion-meter-track">
                      <div
                        className={`diffusion-meter-fill ${heartParams.plaqueStenosisPct >= 65 ? 'alert' : ''}`}
                        style={{ width: `${Math.max(6, 100 - heartParams.plaqueStenosisPct)}%` }}
                      />
                    </div>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${heartOut.maxCoronaryCapacity < 90 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.heartFlow.supplyLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{heartOut.maxCoronaryCapacity}</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.heartFlow.demandLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{heartOut.myocardialDemandIndex}</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${heartOut.supplyDemandRatio < 0.85 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.heartControls.metrics.supplyDemand}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {heartOut.supplyDemandRatio.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'heart' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${
                          heartOut.stateId === 'exertional_angina' ? 'active' : ''
                        }`}
                        onClick={() => onChangeHeart({ ...stableAnginaPreset })}
                      >
                        {t.heartControls.presets.stable_angina}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${
                          heartOut.stateId === 'acute_ischemia' ? 'active' : ''
                        }`}
                        onClick={() => onChangeHeart({ ...acuteMiPreset })}
                      >
                        {t.heartControls.presets.acute_mi}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.heartControls.heartRate.label}</span>
                          <span className="slider-value">
                            {heartParams.heartRate.toFixed(0)} {t.heartControls.heartRate.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(heartParams.heartRate, 50, 170)}
                          type="range"
                          min={50}
                          max={170}
                          step={2}
                          value={heartParams.heartRate}
                          onChange={(e) =>
                            onChangeHeart({ ...heartParams, heartRate: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.heartControls.systolicBp.label}</span>
                          <span className="slider-value">
                            {heartParams.systolicBp.toFixed(0)} {t.heartControls.systolicBp.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(heartParams.systolicBp, 90, 190)}
                          type="range"
                          min={90}
                          max={190}
                          step={2}
                          value={heartParams.systolicBp}
                          onChange={(e) =>
                            onChangeHeart({ ...heartParams, systolicBp: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.heartFlow.supplyLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{heartOut.maxCoronaryCapacity}</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${heartOut.myocardialDemandIndex > 150 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.heartFlow.demandLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{heartOut.myocardialDemandIndex}</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${heartOut.supplyDemandRatio < 0.85 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.heartControls.metrics.supplyDemand}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {heartOut.supplyDemandRatio.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* =============================================================
                  SKIN STEPS 01 - 04
                 ============================================================= */}
              {organ === 'skin' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="preset-row">
                      <button
                        type="button"
                        className={`preset-btn ${
                          isApprox(skinParams.setPointC, 37.0) &&
                          isApprox(skinParams.coreTempC, 37.0)
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => onChangeSkin({ ...DEFAULT_SKIN_PARAMS })}
                      >
                        {t.skinFlow.normalTemp}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${skinOut.stateId === 'fever_rising_chill' ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...feverChillPreset })}
                      >
                        {t.skinFlow.feverSet39}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${skinOut.stateId === 'fever_defervescence' ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...feverSweatPreset })}
                      >
                        {t.skinFlow.feverBreak}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.skinControls.setPointC.label}</span>
                          <span className="slider-value">
                            {skinParams.setPointC.toFixed(1)} {t.skinControls.setPointC.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(skinParams.setPointC, 36.5, 40.0)}
                          type="range"
                          min={36.5}
                          max={40.0}
                          step={0.1}
                          value={skinParams.setPointC}
                          onChange={(e) =>
                            onChangeSkin({ ...skinParams, setPointC: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.skinControls.coreTempC.label}</span>
                          <span className="slider-value">
                            {skinParams.coreTempC.toFixed(1)} {t.skinControls.coreTempC.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(skinParams.coreTempC, 35.5, 41.5)}
                          type="range"
                          min={35.5}
                          max={41.5}
                          step={0.1}
                          value={skinParams.coreTempC}
                          onChange={(e) =>
                            onChangeSkin({ ...skinParams, coreTempC: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${Math.abs(skinOut.tempErrorC) >= 0.8 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.skinFlow.tempErrorLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {skinOut.tempErrorC > 0 ? `+${skinOut.tempErrorC}` : skinOut.tempErrorC}
                          </span>
                          <span className="telemetry-unit">°C</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">
                          {t.skinControls.metrics.vasodilation}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{skinOut.vasodilationPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{lang === 'zh' ? '排汗驱动' : 'Sweat'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{skinOut.sweatRatePct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'skin' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="preset-row">
                      <button
                        type="button"
                        className={`preset-btn ${skinOut.vasodilationPct <= 25 ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...feverChillPreset })}
                      >
                        {t.skinFlow.feverSet39}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${skinOut.stateId === 'fever_defervescence' ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...feverSweatPreset })}
                      >
                        {t.skinFlow.feverBreak}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${skinParams.ambientTempC >= 36 ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...skinParams, ambientTempC: 38 })}
                      >
                        {t.skinFlow.hotAmbient}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.skinControls.ambientTempC.label}</span>
                        <span className="slider-value">
                          {skinParams.ambientTempC.toFixed(0)} {t.skinControls.ambientTempC.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(skinParams.ambientTempC, 5, 45)}
                        type="range"
                        min={5}
                        max={45}
                        step={1}
                        value={skinParams.ambientTempC}
                        onChange={(e) =>
                          onChangeSkin({ ...skinParams, ambientTempC: Number(e.target.value) })
                        }
                      />
                      <span className="slider-hint">{t.skinControls.ambientTempC.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          fontWeight: 600,
                          color:
                            skinOut.vasodilationPct <= 25
                              ? 'var(--venous)'
                              : skinOut.vasodilationPct >= 80
                                ? 'var(--arterial)'
                                : 'var(--accent-pine)',
                        }}
                      >
                        {t.skinControls.metrics.vasodilation}: {skinOut.vasodilationPct}%
                      </span>
                    </div>
                    <div className="diffusion-meter-track">
                      <div
                        className={`diffusion-meter-fill ${skinOut.vasodilationPct >= 85 ? 'alert' : ''}`}
                        style={{ width: `${skinOut.vasodilationPct}%` }}
                      />
                    </div>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.skinFlow.skinTempLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{skinOut.skinTempC.toFixed(1)}</span>
                          <span className="telemetry-unit">°C</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">
                          {lang === 'zh' ? '辐射/对流' : 'Dry Loss'}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{skinOut.dryHeatLossWatts}</span>
                          <span className="telemetry-unit">W</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${skinOut.piloerectionIntensity > 0.5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{lang === 'zh' ? '竖毛/寒战' : 'Chill'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {Math.round(skinOut.piloerectionIntensity * 100)}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'skin' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${skinParams.humidityPct <= 45 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeSkin({
                            ...skinParams,
                            coreTempC: Math.max(skinParams.coreTempC, 38.6),
                            ambientTempC: Math.max(skinParams.ambientTempC, 34),
                            humidityPct: 35,
                          })
                        }
                      >
                        {t.skinFlow.dryAir}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${skinParams.humidityPct >= 75 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeSkin({
                            ...skinParams,
                            setPointC: 37.0,
                            coreTempC: Math.max(skinParams.coreTempC, 39.6),
                            ambientTempC: Math.max(skinParams.ambientTempC, 37),
                            humidityPct: 86,
                          })
                        }
                      >
                        {t.skinFlow.muggyAir}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.skinControls.humidityPct.label}</span>
                        <span className="slider-value">
                          {skinParams.humidityPct.toFixed(0)}
                          {t.skinControls.humidityPct.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(skinParams.humidityPct, 20, 95)}
                        type="range"
                        min={20}
                        max={95}
                        step={1}
                        value={skinParams.humidityPct}
                        onChange={(e) =>
                          onChangeSkin({ ...skinParams, humidityPct: Number(e.target.value) })
                        }
                      />
                      <span className="slider-hint">{t.skinControls.humidityPct.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          fontWeight: 600,
                          color:
                            skinOut.evapEfficiencyPct < 45
                              ? 'var(--arterial)'
                              : 'var(--accent-pine)',
                        }}
                      >
                        {t.skinFlow.evapEffLabel}: {skinOut.evapEfficiencyPct}%
                      </span>
                    </div>
                    <div className="diffusion-meter-track">
                      <div
                        className={`diffusion-meter-fill ${skinOut.evapEfficiencyPct < 45 ? 'alert' : ''}`}
                        style={{ width: `${skinOut.evapEfficiencyPct}%` }}
                      />
                    </div>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{lang === 'zh' ? '排汗驱动' : 'Sweat'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{skinOut.sweatRatePct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${skinOut.evapEfficiencyPct < 45 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.skinFlow.evapEffLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{skinOut.evapEfficiencyPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.skinFlow.evapPowerLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{skinOut.evapCoolingWatts}</span>
                          <span className="telemetry-unit">W</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'skin' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="preset-row">
                      <button
                        type="button"
                        className={`preset-btn ${skinOut.stateId === 'fever_rising_chill' ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...feverChillPreset })}
                      >
                        {t.skinControls.presets.fever_chill}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${skinOut.stateId === 'fever_defervescence' ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...feverSweatPreset })}
                      >
                        {t.skinControls.presets.fever_sweat}
                      </button>
                      <button
                        type="button"
                        className={`preset-btn ${skinOut.stateId === 'heatstroke_alert' ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...heatstrokePreset })}
                      >
                        {t.skinControls.presets.heatstroke}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.skinControls.humidityPct.label}</span>
                        <span className="slider-value">
                          {skinParams.humidityPct.toFixed(0)}
                          {t.skinControls.humidityPct.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(skinParams.humidityPct, 20, 95)}
                        type="range"
                        min={20}
                        max={95}
                        step={1}
                        value={skinParams.humidityPct}
                        onChange={(e) =>
                          onChangeSkin({ ...skinParams, humidityPct: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* =============================================================
                  EAR STEPS 01 - 04 (BPPV & Epley Maneuver)
                 ============================================================= */}
              {organ === 'ear' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{
                          height: 26,
                          padding: '0 9px',
                          fontSize: 11.5,
                          background: 'var(--accent-pine-soft)',
                          borderColor: 'var(--accent-pine)',
                          color: 'var(--accent-pine)',
                        }}
                        onClick={onTriggerEarTurnPulse}
                      >
                        <Play size={11} />
                        <span>{lang === 'zh' ? '触发一次转头测试' : 'Test Head Turn'}</span>
                      </button>
                    </div>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${earParams.headTurnSpeed <= 0.85 ? 'active' : ''}`}
                        onClick={() => {
                          onChangeEar({ ...earParams, headTurnSpeed: 0.5, epleyStage: 0 });
                          onTriggerEarTurnPulse();
                        }}
                      >
                        {t.earFlow.slowTurn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${earParams.headTurnSpeed >= 1.3 ? 'active' : ''}`}
                        onClick={() => {
                          onChangeEar({ ...earParams, headTurnSpeed: 1.5, epleyStage: 0 });
                          onTriggerEarTurnPulse();
                        }}
                      >
                        {t.earFlow.fastTurn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.earControls.headTurnSpeed.label}</span>
                        <span className="slider-value">
                          {earParams.headTurnSpeed.toFixed(1)} {t.earControls.headTurnSpeed.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(earParams.headTurnSpeed, 0.2, 2.0)}
                        type="range"
                        min={0.2}
                        max={2.0}
                        step={0.1}
                        value={earParams.headTurnSpeed}
                        onChange={(e) =>
                          onChangeEar({
                            ...earParams,
                            headTurnSpeed: Number(e.target.value),
                            epleyStage: 0,
                          })
                        }
                      />
                      <span className="slider-hint">{t.earControls.headTurnSpeed.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.earFlow.healthySwayLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            ±{earOut.healthyGyroAmplitudeDeg.toFixed(1)}
                          </span>
                          <span className="telemetry-unit">°</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${Math.abs(earOut.pathologicalCupulaDeg) >= 15 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.earFlow.cupulaLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {earOut.pathologicalCupulaDeg > 0
                              ? `+${earOut.pathologicalCupulaDeg.toFixed(0)}`
                              : earOut.pathologicalCupulaDeg.toFixed(0)}
                          </span>
                          <span className="telemetry-unit">°</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${earOut.vertigoIntensityPct >= 40 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.earFlow.vertigoLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{earOut.vertigoIntensityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'ear' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${earParams.otolithBurden <= 5 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeEar({ ...earParams, otolithBurden: 0, epleyStage: 0 })
                        }
                      >
                        {t.earFlow.clearUtricle}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${earParams.otolithBurden >= 50 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeEar({
                            ...earParams,
                            otolithBurden: 75,
                            epleyStage: 0,
                          })
                        }
                      >
                        {t.earFlow.dislodge75}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.earControls.otolithBurden.label}</span>
                        <span className="slider-value">
                          {earParams.otolithBurden.toFixed(0)}
                          {t.earControls.otolithBurden.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(earParams.otolithBurden, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={earParams.otolithBurden}
                        onChange={(e) =>
                          onChangeEar({
                            ...earParams,
                            otolithBurden: Number(e.target.value),
                            epleyStage: 0,
                          })
                        }
                      />
                      <span className="slider-hint">{t.earControls.otolithBurden.hint}</span>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          fontWeight: 600,
                          color:
                            earParams.otolithBurden >= 40 ? 'var(--arterial)' : 'var(--accent-pine)',
                        }}
                      >
                        {t.earFlow.stonePosLabel}: {Math.round(earOut.stoneArcPos * 100)}%
                      </span>
                    </div>
                    <div className="diffusion-meter-track">
                      <div
                        className={`diffusion-meter-fill ${earParams.otolithBurden >= 40 ? 'alert' : ''}`}
                        style={{ width: `${Math.max(4, earParams.otolithBurden)}%` }}
                      />
                    </div>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.earFlow.stonePosLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {Math.round(earOut.stoneArcPos * 100)}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${earOut.vertigoIntensityPct >= 40 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.earFlow.vertigoLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{earOut.vertigoIntensityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.earFlow.durationLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{earOut.episodeDurationSec}</span>
                          <span className="telemetry-unit">s</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'ear' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${earParams.headPitchDeg <= 20 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeEar({
                            ...earParams,
                            headPitchDeg: 0,
                            headTurnSpeed: 0.4,
                            epleyStage: 0,
                          })
                        }
                      >
                        {t.earFlow.uprightStill}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${earOut.stateId === 'bppv_acute_attack' ? 'active' : ''}`}
                        onClick={() => onChangeEar({ ...bedRollPreset })}
                      >
                        {t.earFlow.bedRoll108}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.earControls.headPitchDeg.label}</span>
                          <span className="slider-value">
                            {earParams.headPitchDeg.toFixed(0)}
                            {t.earControls.headPitchDeg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(earParams.headPitchDeg, -45, 135)}
                          type="range"
                          min={-45}
                          max={135}
                          step={3}
                          value={earParams.headPitchDeg}
                          onChange={(e) =>
                            onChangeEar({
                              ...earParams,
                              otolithBurden: Math.max(earParams.otolithBurden, 70),
                              headPitchDeg: Number(e.target.value),
                              epleyStage: 0,
                            })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.earControls.headTurnSpeed.label}</span>
                          <span className="slider-value">
                            {earParams.headTurnSpeed.toFixed(1)} {t.earControls.headTurnSpeed.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(earParams.headTurnSpeed, 0.2, 2.0)}
                          type="range"
                          min={0.2}
                          max={2.0}
                          step={0.1}
                          value={earParams.headTurnSpeed}
                          onChange={(e) =>
                            onChangeEar({
                              ...earParams,
                              headTurnSpeed: Number(e.target.value),
                              epleyStage: 0,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${Math.abs(earOut.cupulaDeflectionDeg) >= 15 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.earFlow.cupulaLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {earOut.cupulaDeflectionDeg > 0
                              ? `+${earOut.cupulaDeflectionDeg.toFixed(0)}`
                              : earOut.cupulaDeflectionDeg.toFixed(0)}
                          </span>
                          <span className="telemetry-unit">°</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${earOut.vertigoIntensityPct >= 40 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.earFlow.vertigoLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{earOut.vertigoIntensityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.earFlow.durationLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{earOut.episodeDurationSec}</span>
                          <span className="telemetry-unit">s</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'ear' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.earControls.epleyStage.label}</span>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{
                          height: 26,
                          padding: '0 9px',
                          fontSize: 11.5,
                          background: epleyPlaying ? 'var(--accent-pine)' : 'var(--accent-pine-soft)',
                          borderColor: 'var(--accent-pine)',
                          color: epleyPlaying ? 'var(--accent-pine-text)' : 'var(--accent-pine)',
                        }}
                        onClick={onPlayEpleySequence}
                      >
                        {epleyPlaying ? <Pause size={11} /> : <Play size={11} />}
                        <span>{t.earFlow.playEpleySequence}</span>
                      </button>
                    </div>
                    <div className="preset-row">
                      {EPLEY_STAGES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={`preset-btn ${earParams.epleyStage === st ? 'active' : ''}`}
                          onClick={() =>
                            onChangeEar({
                              ...earParams,
                              otolithBurden: st > 0 ? Math.max(earParams.otolithBurden, 75) : earParams.otolithBurden,
                              epleyStage: st,
                            })
                          }
                        >
                          {t.earControls.epleyStage.stages[st]}
                        </button>
                      ))}
                    </div>
                    <span className="slider-hint">{t.earControls.epleyStage.hint}</span>
                  </div>

                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* =============================================================
                  EYE STEPS 01 - 04
                 ============================================================= */}
              {organ === 'eye' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${eyeParams.aqueousProduction <= 1.1 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeEye({ ...eyeParams, aqueousProduction: 1.0 })
                        }
                      >
                        {t.eyeFlow.normalProd}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${eyeParams.aqueousProduction >= 1.4 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeEye({ ...eyeParams, aqueousProduction: 1.55 })
                        }
                      >
                        {t.eyeFlow.highProd}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.eyeControls.aqueousProduction.label}</span>
                        <span className="slider-value">
                          {eyeParams.aqueousProduction.toFixed(2)} {t.eyeControls.aqueousProduction.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(eyeParams.aqueousProduction, 0.6, 1.8)}
                        type="range"
                        min={0.6}
                        max={1.8}
                        step={0.05}
                        value={eyeParams.aqueousProduction}
                        onChange={(e) =>
                          onChangeEye({ ...eyeParams, aqueousProduction: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.eyeFlow.outflowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.outflowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${eyeOut.iopMmHg >= 22 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.eyeFlow.iopLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.iopMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.eyeFlow.angleLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.effectiveAngleDeg}</span>
                          <span className="telemetry-unit">°</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'eye' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${eyeParams.ambientLightPct >= 50 ? 'active' : ''}`}
                        onClick={() => onChangeEye({ ...eyeParams, ambientLightPct: 75 })}
                      >
                        {t.eyeFlow.brightRoom}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${eyeParams.ambientLightPct <= 15 ? 'active' : ''}`}
                        onClick={() => onChangeEye({ ...eyeParams, ambientLightPct: 5 })}
                      >
                        {t.eyeFlow.darkRoom}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.eyeControls.ambientLightPct.label}</span>
                          <span className="slider-value">
                            {eyeParams.ambientLightPct.toFixed(0)}{t.eyeControls.ambientLightPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(eyeParams.ambientLightPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={eyeParams.ambientLightPct}
                          onChange={(e) =>
                            onChangeEye({ ...eyeParams, ambientLightPct: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.eyeControls.angleWidthDeg.label}</span>
                          <span className="slider-value">
                            {eyeParams.angleWidthDeg.toFixed(0)}{t.eyeControls.angleWidthDeg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(eyeParams.angleWidthDeg, 8, 42)}
                          type="range"
                          min={8}
                          max={42}
                          step={1}
                          value={eyeParams.angleWidthDeg}
                          onChange={(e) =>
                            onChangeEye({ ...eyeParams, angleWidthDeg: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.eyeFlow.pupilLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.pupilDiameterMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${eyeOut.effectiveAngleDeg < 14 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.eyeFlow.angleLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.effectiveAngleDeg}</span>
                          <span className="telemetry-unit">°</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${eyeOut.iopMmHg >= 25 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.eyeFlow.iopLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.iopMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'eye' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${eyeParams.angleWidthDeg >= 28 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeEye({ ...eyeParams, ambientLightPct: 5, angleWidthDeg: 36 })
                        }
                      >
                        {t.eyeFlow.wideAngle}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${eyeParams.angleWidthDeg <= 16 ? 'active' : ''}`}
                        onClick={() => onChangeEye({ ...acuteGlaucomaPreset })}
                      >
                        {t.eyeFlow.narrowAngle}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.eyeControls.angleWidthDeg.label}</span>
                        <span className="slider-value">
                          {eyeParams.angleWidthDeg.toFixed(0)}{t.eyeControls.angleWidthDeg.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(eyeParams.angleWidthDeg, 8, 42)}
                        type="range"
                        min={8}
                        max={42}
                        step={1}
                        value={eyeParams.angleWidthDeg}
                        onChange={(e) =>
                          onChangeEye({ ...eyeParams, angleWidthDeg: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'eye' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.eyeControls.ambientLightPct.label}</span>
                          <span className="slider-value">
                            {eyeParams.ambientLightPct.toFixed(0)}{t.eyeControls.ambientLightPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(eyeParams.ambientLightPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={eyeParams.ambientLightPct}
                          onChange={(e) =>
                            onChangeEye({ ...eyeParams, ambientLightPct: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.eyeControls.angleWidthDeg.label}</span>
                          <span className="slider-value">
                            {eyeParams.angleWidthDeg.toFixed(0)}{t.eyeControls.angleWidthDeg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(eyeParams.angleWidthDeg, 8, 42)}
                          type="range"
                          min={8}
                          max={42}
                          step={1}
                          value={eyeParams.angleWidthDeg}
                          onChange={(e) =>
                            onChangeEye({ ...eyeParams, angleWidthDeg: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${eyeOut.iopMmHg >= 25 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.eyeFlow.iopLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.iopMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${eyeOut.outflowPct < 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.eyeFlow.outflowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.outflowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${eyeOut.opticStressPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.eyeFlow.opticStressLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{eyeOut.opticStressPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* =============================================================
                  LIVER STEPS 01 - 04
                 ============================================================= */}
              {organ === 'liver' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${liverParams.alcoholUnits === 0 && liverParams.acetaminophenMg === 0 ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...DEFAULT_LIVER_PARAMS })}
                      >
                        {t.liverFlow.noAlcohol}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${liverParams.alcoholUnits >= 4 ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...liverParams, alcoholUnits: 5 })}
                      >
                        {t.liverFlow.heavyDrink}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.liverControls.alcoholUnits.label}</span>
                        <span className="slider-value">
                          {liverParams.alcoholUnits.toFixed(0)} {t.liverControls.alcoholUnits.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(liverParams.alcoholUnits, 0, 8)}
                        type="range"
                        min={0}
                        max={8}
                        step={1}
                        value={liverParams.alcoholUnits}
                        onChange={(e) =>
                          onChangeLiver({ ...liverParams, alcoholUnits: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${liverOut.acetaldehydeLoadPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.liverFlow.acetaldehydeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.acetaldehydeLoadPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${liverOut.gshReservePct < 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.liverFlow.gshLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.gshReservePct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${liverOut.zone3NecrosisRiskPct >= 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.liverFlow.necrosisLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.zone3NecrosisRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'liver' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.liverControls.aldh2Deficient.label}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${!liverParams.aldh2Deficient ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...liverParams, aldh2Deficient: false })}
                      >
                        {t.liverFlow.aldhNormal}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${liverParams.aldh2Deficient ? 'active' : ''}`}
                        onClick={() =>
                          onChangeLiver({
                            ...asianFlushPreset,
                            alcoholUnits: Math.max(3, liverParams.alcoholUnits || 4),
                          })
                        }
                      >
                        {t.liverFlow.aldhDeficient}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.liverControls.alcoholUnits.label}</span>
                        <span className="slider-value">
                          {liverParams.alcoholUnits.toFixed(0)} {t.liverControls.alcoholUnits.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(liverParams.alcoholUnits, 0, 8)}
                        type="range"
                        min={0}
                        max={8}
                        step={1}
                        value={liverParams.alcoholUnits}
                        onChange={(e) =>
                          onChangeLiver({ ...liverParams, alcoholUnits: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${liverOut.acetaldehydeLoadPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.liverFlow.acetaldehydeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.acetaldehydeLoadPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.liverFlow.gshLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.gshReservePct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.liverFlow.necrosisLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.zone3NecrosisRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'liver' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${liverParams.acetaminophenMg <= 1500 ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...liverParams, acetaminophenMg: 1000 })}
                      >
                        {t.liverFlow.safeDose}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${liverParams.acetaminophenMg >= 4000 ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...liverParams, acetaminophenMg: 4800 })}
                      >
                        {t.liverFlow.overdoseDose}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.liverControls.acetaminophenMg.label}</span>
                        <span className="slider-value">
                          {liverParams.acetaminophenMg.toFixed(0)} {t.liverControls.acetaminophenMg.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(liverParams.acetaminophenMg, 0, 6000)}
                        type="range"
                        min={0}
                        max={6000}
                        step={250}
                        value={liverParams.acetaminophenMg}
                        onChange={(e) =>
                          onChangeLiver({ ...liverParams, acetaminophenMg: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'liver' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${liverParams.fastingHours <= 6 ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...liverParams, fastingHours: 4 })}
                      >
                        {t.liverFlow.fedState}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${liverParams.fastingHours >= 12 ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...alcoholTylenolPreset })}
                      >
                        {t.liverFlow.fastedState}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.liverControls.fastingHours.label}</span>
                          <span className="slider-value">
                            {liverParams.fastingHours.toFixed(0)} {t.liverControls.fastingHours.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(liverParams.fastingHours, 0, 24)}
                          type="range"
                          min={0}
                          max={24}
                          step={1}
                          value={liverParams.fastingHours}
                          onChange={(e) =>
                            onChangeLiver({ ...liverParams, fastingHours: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.liverControls.acetaminophenMg.label}</span>
                          <span className="slider-value">
                            {liverParams.acetaminophenMg.toFixed(0)} {t.liverControls.acetaminophenMg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(liverParams.acetaminophenMg, 0, 6000)}
                          type="range"
                          min={0}
                          max={6000}
                          step={250}
                          value={liverParams.acetaminophenMg}
                          onChange={(e) =>
                            onChangeLiver({ ...liverParams, acetaminophenMg: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${liverOut.gshReservePct < 35 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.liverFlow.gshLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.gshReservePct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${liverOut.napqiOverflowPct >= 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.liverFlow.napqiLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.napqiOverflowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${liverOut.zone3NecrosisRiskPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.liverFlow.necrosisLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{liverOut.zone3NecrosisRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* =============================================================
                  BRAIN STEPS 01 - 04
                 ============================================================= */}
              {organ === 'brain' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${brainParams.hematomaMl <= 5 ? 'active' : ''}`}
                        onClick={() => onChangeBrain({ ...DEFAULT_BRAIN_PARAMS })}
                      >
                        {t.brainFlow.noBleed}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${brainParams.hematomaMl >= 25 && brainParams.hematomaMl <= 45 ? 'active' : ''}`}
                        onClick={() => onChangeBrain({ ...lucidBrainPreset })}
                      >
                        {t.brainFlow.lucidBleed}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.brainControls.hematomaMl.label}</span>
                        <span className="slider-value">
                          {brainParams.hematomaMl.toFixed(0)} {t.brainControls.hematomaMl.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(brainParams.hematomaMl, 0, 110)}
                        type="range"
                        min={0}
                        max={110}
                        step={2}
                        value={brainParams.hematomaMl}
                        onChange={(e) =>
                          onChangeBrain({ ...brainParams, hematomaMl: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${brainOut.csfBufferRemainingPct < 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.csfBufferLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.csfBufferRemainingPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${brainOut.icpMmHg >= 21 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.icpLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.icpMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${brainOut.cppMmHg < 60 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.cppLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.cppMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'brain' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.brainControls.hematomaMl.label}</span>
                          <span className="slider-value">
                            {brainParams.hematomaMl.toFixed(0)} {t.brainControls.hematomaMl.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(brainParams.hematomaMl, 0, 110)}
                          type="range"
                          min={0}
                          max={110}
                          step={2}
                          value={brainParams.hematomaMl}
                          onChange={(e) =>
                            onChangeBrain({ ...brainParams, hematomaMl: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.brainControls.bleedRateMlPerHr.label}</span>
                          <span className="slider-value">
                            {brainParams.bleedRateMlPerHr.toFixed(0)} {t.brainControls.bleedRateMlPerHr.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(brainParams.bleedRateMlPerHr, 0, 40)}
                          type="range"
                          min={0}
                          max={40}
                          step={2}
                          value={brainParams.bleedRateMlPerHr}
                          onChange={(e) =>
                            onChangeBrain({ ...brainParams, bleedRateMlPerHr: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${brainOut.csfBufferRemainingPct < 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.csfBufferLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.csfBufferRemainingPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${brainOut.icpMmHg >= 21 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.icpLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.icpMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${brainOut.midlineShiftMm >= 5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.midlineShiftLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.midlineShiftMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'brain' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${brainParams.headElevationDeg >= 25 ? 'active' : ''}`}
                        onClick={() => onChangeBrain({ ...brainParams, headElevationDeg: 30 })}
                      >
                        {t.brainFlow.elevated30}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${brainParams.headElevationDeg <= 10 ? 'active' : ''}`}
                        onClick={() => onChangeBrain({ ...brainParams, headElevationDeg: 0 })}
                      >
                        {t.brainFlow.flatHead}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.brainControls.hematomaMl.label}</span>
                        <span className="slider-value">
                          {brainParams.hematomaMl.toFixed(0)} {t.brainControls.hematomaMl.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(brainParams.hematomaMl, 0, 110)}
                        type="range"
                        min={0}
                        max={110}
                        step={2}
                        value={brainParams.hematomaMl}
                        onChange={(e) =>
                          onChangeBrain({ ...brainParams, hematomaMl: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'brain' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${brainParams.hematomaMl <= 40 ? 'active' : ''}`}
                        onClick={() => onChangeBrain({ ...lucidBrainPreset })}
                      >
                        {t.brainFlow.lucidBleed}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${brainParams.hematomaMl >= 70 ? 'active' : ''}`}
                        onClick={() => onChangeBrain({ ...herniationBrainPreset })}
                      >
                        {t.brainFlow.cliffBleed}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.brainControls.hematomaMl.label}</span>
                          <span className="slider-value">
                            {brainParams.hematomaMl.toFixed(0)} {t.brainControls.hematomaMl.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(brainParams.hematomaMl, 0, 110)}
                          type="range"
                          min={0}
                          max={110}
                          step={2}
                          value={brainParams.hematomaMl}
                          onChange={(e) =>
                            onChangeBrain({ ...brainParams, hematomaMl: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.brainControls.headElevationDeg.label}</span>
                          <span className="slider-value">
                            {brainParams.headElevationDeg.toFixed(0)}{t.brainControls.headElevationDeg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(brainParams.headElevationDeg, 0, 45)}
                          type="range"
                          min={0}
                          max={45}
                          step={5}
                          value={brainParams.headElevationDeg}
                          onChange={(e) =>
                            onChangeBrain({ ...brainParams, headElevationDeg: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${brainOut.icpMmHg >= 21 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.icpLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.icpMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${brainOut.midlineShiftMm >= 5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.midlineShiftLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.midlineShiftMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${brainOut.herniationRiskPct >= 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.brainFlow.herniationLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{brainOut.herniationRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ============== IMMUNE (ANAPHYLAXIS & LARYNGEAL EDEMA) STEPS 01-04 ============== */}
              {organ === 'immune' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${immuneParams.allergenLoad <= 5 ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...DEFAULT_IMMUNE_PARAMS })}
                      >
                        {t.immuneFlow.noAllergenBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${immuneParams.allergenLoad >= 75 ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...shockImmunePreset })}
                      >
                        {t.immuneFlow.peanutBurstBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.immuneControls.allergenLoad.label}</span>
                        <span className="slider-value">
                          {immuneParams.allergenLoad.toFixed(0)} {t.immuneControls.allergenLoad.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(immuneParams.allergenLoad, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={immuneParams.allergenLoad}
                        onChange={(e) =>
                          onChangeImmune({
                            ...immuneParams,
                            allergenLoad: Number(e.target.value),
                            minutesElapsed:
                              Number(e.target.value) > 0 && immuneParams.minutesElapsed === 0
                                ? 10
                                : immuneParams.minutesElapsed,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${immuneOut.histamineBurstPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.histamineLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.histamineBurstPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${immuneOut.mapMmHg < 68 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.mapLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.mapMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${immuneOut.airwayOpenPct < 55 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.airwayLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.airwayOpenPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'immune' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${immuneParams.minutesElapsed <= 4 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeImmune({
                            ...immuneParams,
                            allergenLoad: Math.max(immuneParams.allergenLoad, 76),
                            minutesElapsed: 2,
                            epinephrineDoseMg: 0,
                          })
                        }
                      >
                        {t.immuneFlow.earlyMinBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${immuneParams.minutesElapsed >= 12 ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...shockImmunePreset })}
                      >
                        {t.immuneFlow.peakMinBtn}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.immuneControls.minutesElapsed.label}</span>
                          <span className="slider-value">
                            {immuneParams.minutesElapsed.toFixed(0)} {t.immuneControls.minutesElapsed.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(immuneParams.minutesElapsed, 0, 45)}
                          type="range"
                          min={0}
                          max={45}
                          step={1}
                          value={immuneParams.minutesElapsed}
                          onChange={(e) =>
                            onChangeImmune({ ...immuneParams, minutesElapsed: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.immuneControls.allergenLoad.label}</span>
                          <span className="slider-value">
                            {immuneParams.allergenLoad.toFixed(0)} {t.immuneControls.allergenLoad.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(immuneParams.allergenLoad, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={immuneParams.allergenLoad}
                          onChange={(e) =>
                            onChangeImmune({ ...immuneParams, allergenLoad: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${immuneOut.mapMmHg < 68 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.mapLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.mapMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${immuneOut.histamineBurstPct >= 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.histamineLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.histamineBurstPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${immuneOut.anaphylaxisRiskPct >= 55 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.riskLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.anaphylaxisRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'immune' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${immuneParams.allergenLoad <= 10 ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...DEFAULT_IMMUNE_PARAMS })}
                      >
                        {t.immuneFlow.noAllergenBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${immuneParams.allergenLoad >= 75 && immuneParams.epinephrineDoseMg < 0.1 ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...shockImmunePreset })}
                      >
                        {t.immuneFlow.peanutBurstBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.immuneControls.allergenLoad.label}</span>
                        <span className="slider-value">
                          {immuneParams.allergenLoad.toFixed(0)} {t.immuneControls.allergenLoad.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(immuneParams.allergenLoad, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={immuneParams.allergenLoad}
                        onChange={(e) =>
                          onChangeImmune({
                            ...immuneParams,
                            allergenLoad: Number(e.target.value),
                            minutesElapsed: Math.max(immuneParams.minutesElapsed, 12),
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'immune' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${immuneParams.epinephrineDoseMg < 0.1 ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...shockImmunePreset })}
                      >
                        {t.immuneFlow.noEpiBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn ${immuneParams.epinephrineDoseMg >= 0.25 ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...epiRescuedImmunePreset })}
                      >
                        {t.immuneFlow.imEpiBtn}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.immuneControls.epinephrineDoseMg.label}</span>
                          <span className="slider-value">
                            {immuneParams.epinephrineDoseMg.toFixed(1)} {t.immuneControls.epinephrineDoseMg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(immuneParams.epinephrineDoseMg, 0, 0.5)}
                          type="range"
                          min={0}
                          max={0.5}
                          step={0.1}
                          value={immuneParams.epinephrineDoseMg}
                          onChange={(e) =>
                            onChangeImmune({
                              ...immuneParams,
                              allergenLoad: Math.max(immuneParams.allergenLoad, 80),
                              minutesElapsed: Math.max(immuneParams.minutesElapsed, 12),
                              epinephrineDoseMg: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.immuneControls.allergenLoad.label}</span>
                          <span className="slider-value">
                            {immuneParams.allergenLoad.toFixed(0)} {t.immuneControls.allergenLoad.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(immuneParams.allergenLoad, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={immuneParams.allergenLoad}
                          onChange={(e) =>
                            onChangeImmune({ ...immuneParams, allergenLoad: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${immuneOut.mapMmHg < 68 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.mapLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.mapMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${immuneOut.airwayOpenPct < 52 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.airwayLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.airwayOpenPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${immuneOut.airwayResistanceX >= 8 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.immuneFlow.resistanceLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{immuneOut.airwayResistanceX}</span>
                          <span className="telemetry-unit">×</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ============== VEIN (LOWER-LIMB DEEP VEIN VALVE & CALF PUMP) STEPS 01-04 ============== */}
              {organ === 'airway' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${airwayParams.swallowPhasePct < 20 && airwayParams.obstructionPct < 15 ? 'active' : ''}`}
                        onClick={() => onChangeAirway({ ...DEFAULT_AIRWAY_PARAMS })}
                      >
                        {t.airwayFlow.openBreathing}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn ${airwayParams.swallowPhasePct >= 75 && airwayParams.obstructionPct < 15 ? 'active' : ''}`}
                        onClick={() => onChangeAirway({ ...safeSwallowAirwayPreset })}
                      >
                        {t.airwayFlow.safeSwallow}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.airwayControls.swallowPhasePct.label}</span>
                        <span className="slider-value">
                          {airwayParams.swallowPhasePct.toFixed(0)}{t.airwayControls.swallowPhasePct.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(airwayParams.swallowPhasePct, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={airwayParams.swallowPhasePct}
                        onChange={(e) =>
                          onChangeAirway({
                            ...airwayParams,
                            swallowPhasePct: Number(e.target.value),
                            obstructionPct: 0,
                            intervention: 'none',
                            thrustForcePct: 0,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.airwayFlow.epiglottisSealLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.epiglottisSealDeg}</span>
                          <span className="telemetry-unit">°</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.airwayFlow.airflowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.airflowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${airwayOut.effectiveObstructionPct >= 40 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.airwayFlow.obstructionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.effectiveObstructionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'airway' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${airwayParams.intervention === 'encourage_cough' ? 'active' : ''}`}
                        onClick={() => onChangeAirway({ ...partialCoughAirwayPreset })}
                      >
                        {t.airwayFlow.partialCough}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${airwayParams.intervention === 'drink_water_slap' ? 'active' : ''}`}
                        onClick={() => onChangeAirway({ ...waterTrapAirwayPreset })}
                      >
                        {t.airwayFlow.waterSlapTrap}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.airwayControls.obstructionPct.label}</span>
                        <span className="slider-value">
                          {airwayParams.obstructionPct.toFixed(0)}{t.airwayControls.obstructionPct.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(airwayParams.obstructionPct, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={airwayParams.obstructionPct}
                        onChange={(e) =>
                          onChangeAirway({ ...airwayParams, obstructionPct: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${airwayOut.effectiveObstructionPct >= 65 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.airwayFlow.obstructionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.effectiveObstructionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${airwayOut.airflowPct < 25 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.airwayFlow.airflowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.airflowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${airwayOut.expulsionProbabilityPct < 35 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.airwayFlow.expulsionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.expulsionProbabilityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'airway' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${airwayParams.obstructionPct < 65 && airwayParams.intervention === 'encourage_cough' ? 'active' : ''}`}
                        onClick={() => onChangeAirway({ ...partialCoughAirwayPreset })}
                      >
                        {t.airwayFlow.partialCough}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${airwayParams.obstructionPct >= 75 && airwayParams.intervention !== 'heimlich_thrust' ? 'active' : ''}`}
                        onClick={() =>
                          onChangeAirway({
                            swallowPhasePct: 10,
                            obstructionPct: 90,
                            intervention: 'encourage_cough',
                            thrustForcePct: 0,
                          })
                        }
                      >
                        {t.airwayFlow.silentChoking}
                      </button>
                    </div>
                    <div className="posture-toggle-group" role="group" aria-label={t.airwayControls.intervention.label}>
                      {AIRWAY_ACTIONS.map((act) => (
                        <button
                          key={act}
                          type="button"
                          className={`posture-btn ${airwayParams.intervention === act ? 'active' : ''}`}
                          onClick={() =>
                            onChangeAirway({
                              ...airwayParams,
                              obstructionPct: Math.max(airwayParams.obstructionPct, 48),
                              intervention: act,
                              thrustForcePct: act === 'heimlich_thrust' ? Math.max(airwayParams.thrustForcePct, 82) : 0,
                            })
                          }
                        >
                          {t.airwayControls.intervention.options[act]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${airwayOut.effectiveObstructionPct >= 68 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.airwayFlow.obstructionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.effectiveObstructionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.airwayFlow.pressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.airwayPressureCmH2O}</span>
                          <span className="telemetry-unit">cmH₂O</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${airwayOut.expulsionProbabilityPct < 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.airwayFlow.expulsionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{airwayOut.expulsionProbabilityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'airway' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${airwayParams.intervention !== 'heimlich_thrust' ? 'active' : ''}`}
                        onClick={() =>
                          onChangeAirway({
                            swallowPhasePct: 10,
                            obstructionPct: 92,
                            intervention: 'none',
                            thrustForcePct: 0,
                          })
                        }
                      >
                        {t.airwayFlow.silentChoking}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn ${airwayParams.intervention === 'heimlich_thrust' ? 'active' : ''}`}
                        onClick={() => onChangeAirway({ ...heimlichAirwayPreset })}
                      >
                        {t.airwayFlow.heimlichBlast}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.airwayControls.thrustForcePct.label}</span>
                        <span className="slider-value">
                          {airwayParams.thrustForcePct.toFixed(0)}{t.airwayControls.thrustForcePct.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(airwayParams.thrustForcePct, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={airwayParams.thrustForcePct}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          onChangeAirway({
                            ...airwayParams,
                            obstructionPct: Math.max(airwayParams.obstructionPct, 88),
                            intervention: v >= 15 ? 'heimlich_thrust' : 'none',
                            thrustForcePct: v,
                          });
                        }}
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'vein' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${veinParams.anklePumpPerHr >= 20 ? 'active' : ''}`}
                        onClick={() => onChangeVein({ ...veinParams, anklePumpPerHr: 25, calfMassageForce: 0 })}
                      >
                        {t.veinFlow.activePumpBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${veinParams.anklePumpPerHr <= 2 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeVein({
                            sittingHours: Math.max(veinParams.sittingHours, 4.5),
                            anklePumpPerHr: 0,
                            calfMassageForce: 0,
                          })
                        }
                      >
                        {t.veinFlow.immobileSitBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.veinControls.anklePumpPerHr.label}</span>
                        <span className="slider-value">
                          {veinParams.anklePumpPerHr.toFixed(0)} {t.veinControls.anklePumpPerHr.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(veinParams.anklePumpPerHr, 0, 40)}
                        type="range"
                        min={0}
                        max={40}
                        step={1}
                        value={veinParams.anklePumpPerHr}
                        onChange={(e) =>
                          onChangeVein({ ...veinParams, anklePumpPerHr: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${veinOut.venousVelocityCmS < 11 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.velocityLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{veinOut.venousVelocityCmS}</span>
                          <span className="telemetry-unit">cm/s</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${veinOut.hydrostaticPressureMmHg >= 68 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.pressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{veinOut.hydrostaticPressureMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${veinOut.thrombusOcclusionPct >= 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.occlusionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{veinOut.thrombusOcclusionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'vein' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${veinParams.sittingHours <= 1.5 ? 'active' : ''}`}
                        onClick={() => onChangeVein({ sittingHours: 1.0, anklePumpPerHr: 25, calfMassageForce: 0 })}
                      >
                        {t.veinFlow.shortSitBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${veinParams.sittingHours >= 6 ? 'active' : ''}`}
                        onClick={() => onChangeVein({ sittingHours: 8.5, anklePumpPerHr: 0, calfMassageForce: 0 })}
                      >
                        {t.veinFlow.longFlightBtn}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.veinControls.sittingHours.label}</span>
                          <span className="slider-value">
                            {veinParams.sittingHours.toFixed(1)} {t.veinControls.sittingHours.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(veinParams.sittingHours, 0, 12)}
                          type="range"
                          min={0}
                          max={12}
                          step={0.5}
                          value={veinParams.sittingHours}
                          onChange={(e) =>
                            onChangeVein({ ...veinParams, sittingHours: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.veinControls.anklePumpPerHr.label}</span>
                          <span className="slider-value">
                            {veinParams.anklePumpPerHr.toFixed(0)} {t.veinControls.anklePumpPerHr.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(veinParams.anklePumpPerHr, 0, 40)}
                          type="range"
                          min={0}
                          max={40}
                          step={1}
                          value={veinParams.anklePumpPerHr}
                          onChange={(e) =>
                            onChangeVein({ ...veinParams, anklePumpPerHr: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'vein' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${veinParams.anklePumpPerHr >= 20 ? 'active' : ''}`}
                        onClick={() => onChangeVein({ sittingHours: 6.0, anklePumpPerHr: 25, calfMassageForce: 0 })}
                      >
                        {t.veinFlow.activePumpBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${veinOut.thrombusOcclusionPct >= 45 ? 'active' : ''}`}
                        onClick={() => onChangeVein({ ...acuteDvtPreset })}
                      >
                        {t.veinFlow.longFlightBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.veinControls.sittingHours.label}</span>
                        <span className="slider-value">
                          {veinParams.sittingHours.toFixed(1)} {t.veinControls.sittingHours.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(veinParams.sittingHours, 0, 12)}
                        type="range"
                        min={0}
                        max={12}
                        step={0.5}
                        value={veinParams.sittingHours}
                        onChange={(e) =>
                          onChangeVein({ ...veinParams, sittingHours: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${veinOut.thrombusOcclusionPct >= 42 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.occlusionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{veinOut.thrombusOcclusionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${veinOut.calfSwellingDiffCm >= 2.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.swellingLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">+{veinOut.calfSwellingDiffCm}</span>
                          <span className="telemetry-unit">cm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${veinOut.venousVelocityCmS < 8 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.velocityLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{veinOut.venousVelocityCmS}</span>
                          <span className="telemetry-unit">cm/s</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'vein' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${veinParams.calfMassageForce <= 5 ? 'active' : ''}`}
                        onClick={() => onChangeVein({ ...acuteDvtPreset })}
                      >
                        {t.veinFlow.noMassageBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${veinParams.calfMassageForce >= 40 ? 'active' : ''}`}
                        onClick={() => onChangeVein({ ...massagePePreset })}
                      >
                        {t.veinFlow.massageHeatBtn}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.veinControls.calfMassageForce.label}</span>
                          <span className="slider-value">
                            {veinParams.calfMassageForce.toFixed(0)} {t.veinControls.calfMassageForce.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(veinParams.calfMassageForce, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={veinParams.calfMassageForce}
                          onChange={(e) =>
                            onChangeVein({
                              ...veinParams,
                              sittingHours: Math.max(veinParams.sittingHours, 6.5),
                              anklePumpPerHr: Math.min(veinParams.anklePumpPerHr, 4),
                              calfMassageForce: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.veinControls.sittingHours.label}</span>
                          <span className="slider-value">
                            {veinParams.sittingHours.toFixed(1)} {t.veinControls.sittingHours.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(veinParams.sittingHours, 0, 12)}
                          type="range"
                          min={0}
                          max={12}
                          step={0.5}
                          value={veinParams.sittingHours}
                          onChange={(e) =>
                            onChangeVein({ ...veinParams, sittingHours: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${veinOut.peEmbolismRiskPct >= 42 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.peRiskLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{veinOut.peEmbolismRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${veinOut.calfSwellingDiffCm >= 2.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.swellingLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">+{veinOut.calfSwellingDiffCm}</span>
                          <span className="telemetry-unit">cm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${veinOut.thrombusOcclusionPct >= 42 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.veinFlow.occlusionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{veinOut.thrombusOcclusionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ============== SPINE (LUMBAR L4-L5 DISC & NERVE ROOT) STEPS 01-04 ============== */}
              {organ === 'spine' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${spineParams.hipHingeAndBreakPct >= 70 && spineParams.lumbarFlexionDeg <= 10 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...DEFAULT_SPINE_PARAMS })}
                      >
                        {t.spineFlow.neutralPostureBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${spineParams.lumbarFlexionDeg >= 24 && spineParams.hipHingeAndBreakPct <= 25 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...geyouSlouchPreset })}
                      >
                        {t.spineFlow.geyouSlouchBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.spineControls.hipHingeAndBreakPct.label}</span>
                        <span className="slider-value">
                          {spineParams.hipHingeAndBreakPct.toFixed(0)} {t.spineControls.hipHingeAndBreakPct.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(spineParams.hipHingeAndBreakPct, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={spineParams.hipHingeAndBreakPct}
                        onChange={(e) =>
                          onChangeSpine({ ...spineParams, hipHingeAndBreakPct: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${spineOut.spongeNutritionPct < 60 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.spongeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.spongeNutritionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${spineOut.intradiscalPressureMpa >= 1.35 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.pressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.intradiscalPressureMpa.toFixed(2)}</span>
                          <span className="telemetry-unit">MPa</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${spineOut.posteriorBulgeMm >= 2.8 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.bulgeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.posteriorBulgeMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'spine' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${spineParams.lumbarFlexionDeg >= 24 && spineParams.lumbarFlexionDeg <= 38 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...geyouSlouchPreset })}
                      >
                        {t.spineFlow.geyouSlouchBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${spineParams.lumbarFlexionDeg >= 45 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...straightLegHerniaPreset })}
                      >
                        {t.spineFlow.straightBendBtn}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.spineControls.lumbarFlexionDeg.label}</span>
                          <span className="slider-value">
                            {spineParams.lumbarFlexionDeg.toFixed(0)}{t.spineControls.lumbarFlexionDeg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(spineParams.lumbarFlexionDeg, -10, 60)}
                          type="range"
                          min={-10}
                          max={60}
                          step={2}
                          value={spineParams.lumbarFlexionDeg}
                          onChange={(e) =>
                            onChangeSpine({ ...spineParams, lumbarFlexionDeg: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.spineControls.loadAndHoldKg.label}</span>
                          <span className="slider-value">
                            {spineParams.loadAndHoldKg.toFixed(0)} {t.spineControls.loadAndHoldKg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(spineParams.loadAndHoldKg, 0, 30)}
                          type="range"
                          min={0}
                          max={30}
                          step={1}
                          value={spineParams.loadAndHoldKg}
                          onChange={(e) =>
                            onChangeSpine({ ...spineParams, loadAndHoldKg: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'spine' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${spineParams.loadAndHoldKg <= 2 && spineParams.lumbarFlexionDeg <= 10 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...DEFAULT_SPINE_PARAMS })}
                      >
                        {t.spineFlow.lightLoadBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${spineOut.posteriorBulgeMm >= 4.4 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...straightLegHerniaPreset })}
                      >
                        {t.spineFlow.straightBendBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.spineControls.lumbarFlexionDeg.label}</span>
                        <span className="slider-value">
                          {spineParams.lumbarFlexionDeg.toFixed(0)}{t.spineControls.lumbarFlexionDeg.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(spineParams.lumbarFlexionDeg, -10, 60)}
                        type="range"
                        min={-10}
                        max={60}
                        step={2}
                        value={spineParams.lumbarFlexionDeg}
                        onChange={(e) =>
                          onChangeSpine({ ...spineParams, lumbarFlexionDeg: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${spineOut.posteriorBulgeMm >= 2.8 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.bulgeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.posteriorBulgeMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${spineOut.intradiscalPressureMpa >= 1.45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.pressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.intradiscalPressureMpa.toFixed(2)}</span>
                          <span className="telemetry-unit">MPa</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${spineOut.spongeNutritionPct < 55 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.spongeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.spongeNutritionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'spine' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${spineParams.hipHingeAndBreakPct >= 75 && spineParams.loadAndHoldKg >= 12 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...hipHingeLiftPreset })}
                      >
                        {t.spineFlow.hipHingeBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${spineOut.nerveRootCompressionPct >= 50 ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...straightLegHerniaPreset })}
                      >
                        {t.spineFlow.straightBendBtn}
                      </button>
                    </div>
                    <div className="slider-stack compact">
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.spineControls.hipHingeAndBreakPct.label}</span>
                          <span className="slider-value">
                            {spineParams.hipHingeAndBreakPct.toFixed(0)} {t.spineControls.hipHingeAndBreakPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(spineParams.hipHingeAndBreakPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={spineParams.hipHingeAndBreakPct}
                          onChange={(e) =>
                            onChangeSpine({ ...spineParams, hipHingeAndBreakPct: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="slider-item">
                        <div className="slider-head">
                          <span className="slider-label">{t.spineControls.loadAndHoldKg.label}</span>
                          <span className="slider-value">
                            {spineParams.loadAndHoldKg.toFixed(0)} {t.spineControls.loadAndHoldKg.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(spineParams.loadAndHoldKg, 0, 30)}
                          type="range"
                          min={0}
                          max={30}
                          step={1}
                          value={spineParams.loadAndHoldKg}
                          onChange={(e) =>
                            onChangeSpine({ ...spineParams, loadAndHoldKg: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${spineOut.nerveRootCompressionPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.nerveLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.nerveRootCompressionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${spineOut.posteriorBulgeMm >= 3.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.bulgeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.posteriorBulgeMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${spineOut.intradiscalPressureMpa >= 1.45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.spineFlow.pressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{spineOut.intradiscalPressureMpa.toFixed(2)}</span>
                          <span className="telemetry-unit">MPa</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ===================== TUMOR: STEPS 01–04 ===================== */}
              {organ === 'tumor' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorParams.mutationLoadPct <= 24 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ ...DEFAULT_TUMOR_PARAMS, mutationLoadPct: 12 })
                          }
                        >
                          {t.tumorFlow.orderlyBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorParams.mutationLoadPct >= 50 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ ...tumorParams, mutationLoadPct: 60, mmpInvasionPct: 6 })
                          }
                        >
                          {t.tumorFlow.atypiaBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.tumorControls.mutationLoadPct.label}
                          </label>
                          <span className="control-val">
                            {tumorParams.mutationLoadPct.toFixed(0)} {t.tumorControls.mutationLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(tumorParams.mutationLoadPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={tumorParams.mutationLoadPct}
                          onChange={(e) =>
                            onChangeTumor({ ...tumorParams, mutationLoadPct: Number(e.target.value) })
                          }
                        />
                        <p className="control-hint">{t.tumorControls.mutationLoadPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${tumorOut.basementMembraneIntegrityPct < 80 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.bmIntegrityLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.basementMembraneIntegrityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${tumorOut.fiveYearSurvivalPct < 80 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.survivalLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.fiveYearSurvivalPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${tumorOut.metastasisRiskPct >= 20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.metastasisLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.metastasisRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'tumor' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorOut.basementMembraneIntegrityPct >= 88 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ mutationLoadPct: 60, mmpInvasionPct: 6, pdl1EscapePct: 22 })
                          }
                        >
                          {t.tumorFlow.intactBmBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorOut.basementMembraneIntegrityPct < 70 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ mutationLoadPct: 78, mmpInvasionPct: 54, pdl1EscapePct: 48 })
                          }
                        >
                          {t.tumorFlow.breachBmBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.tumorControls.mmpInvasionPct.label}
                          </label>
                          <span className="control-val">
                            {tumorParams.mmpInvasionPct.toFixed(0)} {t.tumorControls.mmpInvasionPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(tumorParams.mmpInvasionPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={tumorParams.mmpInvasionPct}
                          onChange={(e) =>
                            onChangeTumor({
                              ...tumorParams,
                              mutationLoadPct: Math.max(tumorParams.mutationLoadPct, 52),
                              mmpInvasionPct: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.tumorControls.mmpInvasionPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${tumorOut.basementMembraneIntegrityPct < 80 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.bmIntegrityLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.basementMembraneIntegrityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${tumorOut.fiveYearSurvivalPct < 80 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.survivalLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.fiveYearSurvivalPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'tumor' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorOut.angiogenesisIndex < 25 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ mutationLoadPct: 48, mmpInvasionPct: 4, pdl1EscapePct: 18 })
                          }
                        >
                          {t.tumorFlow.lowVegfBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorOut.angiogenesisIndex >= 60 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ mutationLoadPct: 90, mmpInvasionPct: 86, pdl1EscapePct: 68 })
                          }
                        >
                          {t.tumorFlow.highVegfBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.tumorControls.mmpInvasionPct.label}
                          </label>
                          <span className="control-val">
                            {tumorParams.mmpInvasionPct.toFixed(0)} {t.tumorControls.mmpInvasionPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(tumorParams.mmpInvasionPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={tumorParams.mmpInvasionPct}
                          onChange={(e) =>
                            onChangeTumor({
                              ...tumorParams,
                              mutationLoadPct: Math.max(tumorParams.mutationLoadPct, 64),
                              mmpInvasionPct: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.tumorControls.mmpInvasionPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${tumorOut.angiogenesisIndex >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.angioLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.angiogenesisIndex}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${tumorOut.metastasisRiskPct >= 25 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.metastasisLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.metastasisRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${tumorOut.fiveYearSurvivalPct < 75 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.survivalLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.fiveYearSurvivalPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'tumor' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorParams.pdl1EscapePct <= 25 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ ...tumorParams, pdl1EscapePct: 12 })
                          }
                        >
                          {t.tumorFlow.activeTcellBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${tumorParams.pdl1EscapePct >= 70 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeTumor({ mutationLoadPct: 92, mmpInvasionPct: 86, pdl1EscapePct: 88 })
                          }
                        >
                          {t.tumorFlow.pdl1EscapeBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.tumorControls.pdl1EscapePct.label}
                          </label>
                          <span className="control-val">
                            {tumorParams.pdl1EscapePct.toFixed(0)} {t.tumorControls.pdl1EscapePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(tumorParams.pdl1EscapePct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={tumorParams.pdl1EscapePct}
                          onChange={(e) =>
                            onChangeTumor({ ...tumorParams, pdl1EscapePct: Number(e.target.value) })
                          }
                        />
                        <p className="control-hint">{t.tumorControls.pdl1EscapePct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${tumorOut.immuneClearancePct < 55 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.immuneLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.immuneClearancePct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${tumorOut.fiveYearSurvivalPct < 75 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.tumorFlow.survivalLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{tumorOut.fiveYearSurvivalPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* ===================== GALLBLADDER: STEPS 01–04 ===================== */}
              {organ === 'gallbladder' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderParams.fastingHours <= 8 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeGallbladder({ ...DEFAULT_GALLBLADDER_PARAMS })
                          }
                        >
                          {t.gallbladderFlow.regularFastBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderParams.fastingHours >= 15 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeGallbladder({ ...gallbladderParams, fastingHours: 18 })
                          }
                        >
                          {t.gallbladderFlow.skipBreakfastBtn}
                        </button>
                      </div>
                    </div>

                    <div className="control-row">
                      <div className="control-header">
                        <label htmlFor="gb-step1-fast" className="control-label">
                          {t.gallbladderControls.fastingHours.label}
                        </label>
                        <span className="control-value">
                          {gallbladderParams.fastingHours.toFixed(0)}{' '}
                          {t.gallbladderControls.fastingHours.unit}
                        </span>
                      </div>
                      <input
                        id="gb-step1-fast"
                        type="range"
                        className="range-input"
                        style={rangeFillStyle(gallbladderParams.fastingHours, 2, 24)}
                        min={2}
                        max={24}
                        step={1}
                        value={gallbladderParams.fastingHours}
                        onChange={(e) =>
                          onChangeGallbladder({
                            ...gallbladderParams,
                            fastingHours: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.gallbladderControls.fastingHours.hint}</p>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    </div>
                    <div className="telemetry-strip compact-3">
                      <div
                        className={`telemetry-cell ${gallbladderOut.concentrationFold >= 9.5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.gallbladderFlow.concentrationLabel}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{gallbladderOut.concentrationFold}</span>
                          <span className="telemetry-unit">×</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${gallbladderOut.csiIndex >= 1.0 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.gallbladderFlow.csiLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {gallbladderOut.csiIndex.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.gallbladderFlow.efLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {gallbladderOut.ejectionFractionPct}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'gallbladder' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderParams.mealFatGrams <= 4 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeGallbladder({ ...gallbladderParams, mealFatGrams: 0 })
                          }
                        >
                          {t.gallbladderFlow.zeroFatBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderParams.mealFatGrams >= 12 && gallbladderParams.mealFatGrams <= 28 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeGallbladder({ ...gallbladderParams, mealFatGrams: 18 })
                          }
                        >
                          {t.gallbladderFlow.balancedFatBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderParams.mealFatGrams >= 55 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeGallbladder({ ...gallbladderParams, mealFatGrams: 64 })
                          }
                        >
                          {t.gallbladderFlow.greasyFeastBtn}
                        </button>
                      </div>
                    </div>

                    <div className="control-row">
                      <div className="control-header">
                        <label htmlFor="gb-step2-fat" className="control-label">
                          {t.gallbladderControls.mealFatGrams.label}
                        </label>
                        <span className="control-value">
                          {gallbladderParams.mealFatGrams.toFixed(0)}{' '}
                          {t.gallbladderControls.mealFatGrams.unit}
                        </span>
                      </div>
                      <input
                        id="gb-step2-fat"
                        type="range"
                        className="range-input"
                        style={rangeFillStyle(gallbladderParams.mealFatGrams, 0, 75)}
                        min={0}
                        max={75}
                        step={1}
                        value={gallbladderParams.mealFatGrams}
                        onChange={(e) =>
                          onChangeGallbladder({
                            ...gallbladderParams,
                            mealFatGrams: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.gallbladderControls.mealFatGrams.hint}</p>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    </div>
                    <div className="telemetry-strip compact-3">
                      <div
                        className={`telemetry-cell ${gallbladderOut.cckSignalPct < 18 || gallbladderOut.cckSignalPct >= 86 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.gallbladderFlow.cckLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{gallbladderOut.cckSignalPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${gallbladderOut.ejectionFractionPct < 20 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.gallbladderFlow.efLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {gallbladderOut.ejectionFractionPct}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${gallbladderOut.intraluminalPressureMmHg >= 38 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.gallbladderFlow.pressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {gallbladderOut.intraluminalPressureMmHg}
                          </span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'gallbladder' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderOut.csiIndex < 1.0 && gallbladderParams.stoneBurdenPct <= 15 ? 'active' : ''}`}
                          onClick={() => onChangeGallbladder({ ...DEFAULT_GALLBLADDER_PARAMS })}
                        >
                          {t.gallbladderFlow.clearBileBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderOut.csiIndex >= 1.15 ? 'active' : ''}`}
                          onClick={() => onChangeGallbladder({ ...fastingGbPreset })}
                        >
                          {t.gallbladderFlow.crystalStoneBtn}
                        </button>
                      </div>
                    </div>

                    <div className="control-row">
                      <div className="control-header">
                        <label htmlFor="gb-step3-fast" className="control-label">
                          {t.gallbladderControls.fastingHours.label}
                        </label>
                        <span className="control-value">
                          {gallbladderParams.fastingHours.toFixed(0)}{' '}
                          {t.gallbladderControls.fastingHours.unit}
                        </span>
                      </div>
                      <input
                        id="gb-step3-fast"
                        type="range"
                        className="range-input"
                        style={rangeFillStyle(gallbladderParams.fastingHours, 2, 24)}
                        min={2}
                        max={24}
                        step={1}
                        value={gallbladderParams.fastingHours}
                        onChange={(e) =>
                          onChangeGallbladder({
                            ...gallbladderParams,
                            fastingHours: Number(e.target.value),
                          })
                        }
                      />
                    </div>

                    <div className="control-row">
                      <div className="control-header">
                        <label htmlFor="gb-step3-stone" className="control-label">
                          {t.gallbladderControls.stoneBurdenPct.label}
                        </label>
                        <span className="control-value">
                          {gallbladderParams.stoneBurdenPct.toFixed(0)}{' '}
                          {t.gallbladderControls.stoneBurdenPct.unit}
                        </span>
                      </div>
                      <input
                        id="gb-step3-stone"
                        type="range"
                        className="range-input"
                        style={rangeFillStyle(gallbladderParams.stoneBurdenPct, 0, 100)}
                        min={0}
                        max={100}
                        step={1}
                        value={gallbladderParams.stoneBurdenPct}
                        onChange={(e) =>
                          onChangeGallbladder({
                            ...gallbladderParams,
                            stoneBurdenPct: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.gallbladderControls.stoneBurdenPct.hint}</p>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    </div>
                    <div className="telemetry-strip compact-3">
                      <div className={`telemetry-cell ${gallbladderOut.csiIndex >= 1.0 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.gallbladderFlow.csiLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {gallbladderOut.csiIndex.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${gallbladderOut.concentrationFold >= 9.5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {t.gallbladderFlow.concentrationLabel}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{gallbladderOut.concentrationFold}</span>
                          <span className="telemetry-unit">×</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${gallbladderOut.stoneSizeMm >= 5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.gallbladderFlow.stoneSizeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{gallbladderOut.stoneSizeMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'gallbladder' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderOut.stateId === 'normal_emptying' ? 'active' : ''}`}
                          onClick={() => onChangeGallbladder({ ...DEFAULT_GALLBLADDER_PARAMS })}
                        >
                          {t.gallbladderFlow.calmEmptyBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderOut.stateId === 'biliary_colic' ? 'active' : ''}`}
                          onClick={() => onChangeGallbladder({ ...colicGbPreset })}
                        >
                          {t.gallbladderFlow.colicImpactBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${gallbladderOut.stateId === 'acute_cholangitis' ? 'active' : ''}`}
                          onClick={() => onChangeGallbladder({ ...cholangitisGbPreset })}
                        >
                          {t.gallbladderFlow.cholangitisFlagBtn}
                        </button>
                      </div>
                    </div>

                    <div className="control-row">
                      <div className="control-header">
                        <label htmlFor="gb-step4-fat" className="control-label">
                          {t.gallbladderControls.mealFatGrams.label}
                        </label>
                        <span className="control-value">
                          {gallbladderParams.mealFatGrams.toFixed(0)}{' '}
                          {t.gallbladderControls.mealFatGrams.unit}
                        </span>
                      </div>
                      <input
                        id="gb-step4-fat"
                        type="range"
                        className="range-input"
                        style={rangeFillStyle(gallbladderParams.mealFatGrams, 0, 75)}
                        min={0}
                        max={75}
                        step={1}
                        value={gallbladderParams.mealFatGrams}
                        onChange={(e) =>
                          onChangeGallbladder({
                            ...gallbladderParams,
                            mealFatGrams: Number(e.target.value),
                          })
                        }
                      />
                    </div>

                    <div className="control-row">
                      <div className="control-header">
                        <label htmlFor="gb-step4-stone" className="control-label">
                          {t.gallbladderControls.stoneBurdenPct.label}
                        </label>
                        <span className="control-value">
                          {gallbladderParams.stoneBurdenPct.toFixed(0)}{' '}
                          {t.gallbladderControls.stoneBurdenPct.unit}
                        </span>
                      </div>
                      <input
                        id="gb-step4-stone"
                        type="range"
                        className="range-input"
                        style={rangeFillStyle(gallbladderParams.stoneBurdenPct, 0, 100)}
                        min={0}
                        max={100}
                        step={1}
                        value={gallbladderParams.stoneBurdenPct}
                        onChange={(e) =>
                          onChangeGallbladder({
                            ...gallbladderParams,
                            stoneBurdenPct: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.gallbladderControls.stoneBurdenPct.hint}</p>
                    </div>
                  </div>

                  <div className="step-evidence-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    </div>
                    <div className="telemetry-strip compact-3">
                      <div
                        className={`telemetry-cell ${gallbladderOut.intraluminalPressureMmHg >= 38 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.gallbladderFlow.pressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {gallbladderOut.intraluminalPressureMmHg}
                          </span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${gallbladderOut.cckSignalPct >= 75 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.gallbladderFlow.cckLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{gallbladderOut.cckSignalPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${gallbladderOut.stoneSizeMm >= 5 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.gallbladderFlow.stoneSizeLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{gallbladderOut.stoneSizeMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ===================== TOOTH: STEPS 01–04 ===================== */}
              {organ === 'tooth' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${toothParams.sugarExposureFreq <= 4 ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...DEFAULT_TOOTH_PARAMS })}
                      >
                        {t.toothFlow.meals3Btn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${toothParams.sugarExposureFreq >= 9 ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...sippingToothPreset })}
                      >
                        {t.toothFlow.sipping11Btn}
                      </button>
                    </div>
                    <div className="sliders-stack">
                      <div className="control-block">
                        <div className="control-header">
                          <span className="control-label">
                            {t.toothControls.sugarExposureFreq.label}
                          </span>
                          <span className="control-value">
                            {toothParams.sugarExposureFreq.toFixed(0)}{' '}
                            {t.toothControls.sugarExposureFreq.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(toothParams.sugarExposureFreq, 1, 12)}
                          type="range"
                          min={1}
                          max={12}
                          step={1}
                          value={toothParams.sugarExposureFreq}
                          onChange={(e) =>
                            onChangeTooth({
                              ...toothParams,
                              sugarExposureFreq: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.toothControls.sugarExposureFreq.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${toothOut.plaqueMinPh < toothOut.criticalPh ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.plaquePhLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.plaqueMinPh.toFixed(2)}</span>
                          <span className="telemetry-unit">pH</span>
                        </div>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.toothFlow.criticalPhLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.criticalPh.toFixed(2)}</span>
                          <span className="telemetry-unit">pH</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${toothOut.acidBathMinPerDay >= 60 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.acidBathLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.acidBathMinPerDay}</span>
                          <span className="telemetry-unit">min</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'tooth' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${toothParams.sugarExposureFreq <= 4 ? 'active' : ''}`}
                        onClick={() =>
                          onChangeTooth({
                            ...toothParams,
                            sugarExposureFreq: 3,
                            flossFluoridePct: 78,
                          })
                        }
                      >
                        {t.toothFlow.meals3Btn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${toothParams.sugarExposureFreq >= 9 ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...sippingToothPreset })}
                      >
                        {t.toothFlow.sipping11Btn}
                      </button>
                    </div>
                    <div className="sliders-stack">
                      <div className="control-block">
                        <div className="control-header">
                          <span className="control-label">
                            {t.toothControls.sugarExposureFreq.label}
                          </span>
                          <span className="control-value">
                            {toothParams.sugarExposureFreq.toFixed(0)}{' '}
                            {t.toothControls.sugarExposureFreq.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(toothParams.sugarExposureFreq, 1, 12)}
                          type="range"
                          min={1}
                          max={12}
                          step={1}
                          value={toothParams.sugarExposureFreq}
                          onChange={(e) =>
                            onChangeTooth({
                              ...toothParams,
                              sugarExposureFreq: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.toothControls.sugarExposureFreq.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${toothOut.acidBathMinPerDay >= 60 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.acidBathLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.acidBathMinPerDay}</span>
                          <span className="telemetry-unit">min/d</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${toothOut.plaqueMinPh < toothOut.criticalPh ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.plaquePhLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.plaqueMinPh.toFixed(2)}</span>
                          <span className="telemetry-unit">pH</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${toothOut.netMineralBalancePct < 0 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">
                          {lang === 'zh' ? '净矿化平衡' : 'Mineral Net'}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {toothOut.netMineralBalancePct > 0
                              ? `+${toothOut.netMineralBalancePct}`
                              : toothOut.netMineralBalancePct}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'tooth' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${toothParams.thermalStimulus <= 25 ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...DEFAULT_TOOTH_PARAMS })}
                      >
                        {t.toothFlow.mildColdBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${toothParams.thermalStimulus >= 65 && toothOut.stateId !== 'acute_pulpitis' ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...iceToothPreset })}
                      >
                        {t.toothFlow.iceWaterBtn}
                      </button>
                    </div>
                    <div className="sliders-stack">
                      <div className="control-block">
                        <div className="control-header">
                          <span className="control-label">
                            {t.toothControls.thermalStimulus.label}
                          </span>
                          <span className="control-value">
                            {toothParams.thermalStimulus.toFixed(0)}{' '}
                            {t.toothControls.thermalStimulus.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(toothParams.thermalStimulus, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={toothParams.thermalStimulus}
                          onChange={(e) =>
                            onChangeTooth({
                              ...toothParams,
                              thermalStimulus: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.toothControls.thermalStimulus.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${toothOut.tubuleFluidVelUmS >= 1200 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.tubuleFlowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.tubuleFluidVelUmS}</span>
                          <span className="telemetry-unit">μm/s</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${toothOut.pulpPressureMmHg >= 34 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.pulpPressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.pulpPressureMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'tooth' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${toothParams.flossFluoridePct >= 75 && toothOut.stateId === 'healthy_remin' ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...DEFAULT_TOOTH_PARAMS, flossFluoridePct: 84 })}
                      >
                        {t.toothFlow.flossFluorideBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn ${toothParams.flossFluoridePct <= 30 && toothOut.stateId !== 'acute_pulpitis' ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...sippingToothPreset, flossFluoridePct: 18 })}
                      >
                        {t.toothFlow.noFlossBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${toothOut.stateId === 'acute_pulpitis' ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...pulpitisToothPreset })}
                      >
                        {t.toothControls.presets.acute_pulpitis}
                      </button>
                    </div>
                    <div className="sliders-stack">
                      <div className="control-block">
                        <div className="control-header">
                          <span className="control-label">
                            {t.toothControls.flossFluoridePct.label}
                          </span>
                          <span className="control-value">
                            {toothParams.flossFluoridePct.toFixed(0)}{' '}
                            {t.toothControls.flossFluoridePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(toothParams.flossFluoridePct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={toothParams.flossFluoridePct}
                          onChange={(e) =>
                            onChangeTooth({
                              ...toothParams,
                              flossFluoridePct: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.toothControls.flossFluoridePct.hint}</p>
                      </div>
                      <div className="control-block">
                        <div className="control-header">
                          <span className="control-label">
                            {t.toothControls.thermalStimulus.label}
                          </span>
                          <span className="control-value">
                            {toothParams.thermalStimulus.toFixed(0)}{' '}
                            {t.toothControls.thermalStimulus.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(toothParams.thermalStimulus, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={toothParams.thermalStimulus}
                          onChange={(e) =>
                            onChangeTooth({
                              ...toothParams,
                              thermalStimulus: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">{t.toothFlow.criticalPhLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.criticalPh.toFixed(2)}</span>
                          <span className="telemetry-unit">pH</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${toothOut.pulpPressureMmHg >= 34 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.pulpPressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.pulpPressureMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${toothOut.acidBathMinPerDay >= 60 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.toothFlow.acidBathLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{toothOut.acidBathMinPerDay}</span>
                          <span className="telemetry-unit">min</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ===================== THYROID: STEPS 01–04 ===================== */}
              {organ === 'thyroid' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidParams.iodineSupplyPct >= 80 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeThyroid({ ...DEFAULT_THYROID_PARAMS, iodineSupplyPct: 100 })
                          }
                        >
                          {t.thyroidFlow.normalIodineBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidParams.iodineSupplyPct <= 45 ? 'active' : ''}`}
                          onClick={() =>
                            onChangeThyroid({ ...thyroidParams, follicleDrivePct: 48, iodineSupplyPct: 30 })
                          }
                        >
                          {t.thyroidFlow.lowIodineBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.thyroidControls.iodineSupplyPct.label}
                          </label>
                          <span className="control-val">
                            {thyroidParams.iodineSupplyPct.toFixed(0)} {t.thyroidControls.iodineSupplyPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(thyroidParams.iodineSupplyPct, 15, 150)}
                          type="range"
                          min={15}
                          max={150}
                          step={5}
                          value={thyroidParams.iodineSupplyPct}
                          onChange={(e) =>
                            onChangeThyroid({ ...thyroidParams, iodineSupplyPct: Number(e.target.value) })
                          }
                        />
                        <p className="control-hint">{t.thyroidControls.iodineSupplyPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${thyroidOut.ft4PmolL < 12 || thyroidOut.ft4PmolL > 22 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.thyroidFlow.ft4Label}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.ft4PmolL}</span>
                          <span className="telemetry-unit">pmol/L</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${thyroidOut.tshMIUL > 4.2 || thyroidOut.tshMIUL < 0.4 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.thyroidFlow.tshLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.tshMIUL}</span>
                          <span className="telemetry-unit">mIU/L</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${thyroidOut.goiterScale >= 1.15 ? 'alert' : ''}`}>
                        <span className="telemetry-label">
                          {lang === 'zh' ? '腺体肿大倍率' : 'Gland Scale'}
                        </span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.goiterScale.toFixed(2)}</span>
                          <span className="telemetry-unit">×</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'thyroid' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidOut.stateId === 'hypothyroid' ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...hypoThyroidPreset })}
                        >
                          {t.thyroidFlow.hypoDriveBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidOut.stateId === 'euthyroid' ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...DEFAULT_THYROID_PARAMS })}
                        >
                          {t.thyroidFlow.normalDriveBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidOut.stateId === 'hyperthyroid' || thyroidOut.stateId === 'thyroid_storm' ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...hyperThyroidPreset })}
                        >
                          {t.thyroidFlow.hyperDriveBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.thyroidControls.follicleDrivePct.label}
                          </label>
                          <span className="control-val">
                            {thyroidParams.follicleDrivePct.toFixed(0)} {t.thyroidControls.follicleDrivePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(thyroidParams.follicleDrivePct, 5, 100)}
                          type="range"
                          min={5}
                          max={100}
                          step={1}
                          value={thyroidParams.follicleDrivePct}
                          onChange={(e) =>
                            onChangeThyroid({ ...thyroidParams, follicleDrivePct: Number(e.target.value) })
                          }
                        />
                        <p className="control-hint">{t.thyroidControls.follicleDrivePct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${thyroidOut.ft3PmolL < 3.1 || thyroidOut.ft3PmolL > 6.8 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.thyroidFlow.ft3Label}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.ft3PmolL}</span>
                          <span className="telemetry-unit">pmol/L</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${Math.abs(thyroidOut.bmrDeltaPct) >= 18 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.thyroidFlow.bmrLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {thyroidOut.bmrDeltaPct > 0 ? `+${thyroidOut.bmrDeltaPct}` : thyroidOut.bmrDeltaPct}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${thyroidOut.restingHrBpm >= 100 || thyroidOut.restingHrBpm <= 58 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.thyroidFlow.hrLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.restingHrBpm}</span>
                          <span className="telemetry-unit">bpm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'thyroid' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidOut.stateId === 'hypothyroid' ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...hypoThyroidPreset })}
                        >
                          {t.thyroidFlow.hypoDriveBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidOut.stateId === 'euthyroid' ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...DEFAULT_THYROID_PARAMS })}
                        >
                          {t.thyroidFlow.normalDriveBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidOut.stateId === 'hyperthyroid' || thyroidOut.stateId === 'thyroid_storm' ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...hyperThyroidPreset })}
                        >
                          {t.thyroidFlow.hyperDriveBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.thyroidControls.follicleDrivePct.label}
                          </label>
                          <span className="control-val">
                            {thyroidParams.follicleDrivePct.toFixed(0)} {t.thyroidControls.follicleDrivePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(thyroidParams.follicleDrivePct, 5, 100)}
                          type="range"
                          min={5}
                          max={100}
                          step={1}
                          value={thyroidParams.follicleDrivePct}
                          onChange={(e) =>
                            onChangeThyroid({ ...thyroidParams, follicleDrivePct: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div
                        className={`telemetry-cell ${thyroidOut.ft4PmolL < 12 || thyroidOut.ft4PmolL > 22 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.thyroidFlow.ft4Label}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.ft4PmolL}</span>
                          <span className="telemetry-unit">pmol/L</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${thyroidOut.tshMIUL > 4.2 || thyroidOut.tshMIUL < 0.4 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.thyroidFlow.tshLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.tshMIUL}</span>
                          <span className="telemetry-unit">mIU/L</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'thyroid' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidParams.sympatheticStressPct <= 25 && thyroidParams.follicleDrivePct <= 60 ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...DEFAULT_THYROID_PARAMS })}
                        >
                          {t.thyroidFlow.calmStressBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${thyroidOut.stateId === 'thyroid_storm' ? 'active' : ''}`}
                          onClick={() => onChangeThyroid({ ...stormThyroidPreset })}
                        >
                          {t.thyroidFlow.stormStressBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.thyroidControls.sympatheticStressPct.label}
                          </label>
                          <span className="control-val">
                            {thyroidParams.sympatheticStressPct.toFixed(0)}{' '}
                            {t.thyroidControls.sympatheticStressPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(thyroidParams.sympatheticStressPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={thyroidParams.sympatheticStressPct}
                          onChange={(e) =>
                            onChangeThyroid({
                              ...thyroidParams,
                              sympatheticStressPct: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.thyroidControls.sympatheticStressPct.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.thyroidControls.follicleDrivePct.label}
                          </label>
                          <span className="control-val">
                            {thyroidParams.follicleDrivePct.toFixed(0)} {t.thyroidControls.follicleDrivePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(thyroidParams.follicleDrivePct, 5, 100)}
                          type="range"
                          min={5}
                          max={100}
                          step={1}
                          value={thyroidParams.follicleDrivePct}
                          onChange={(e) =>
                            onChangeThyroid({ ...thyroidParams, follicleDrivePct: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${Math.abs(thyroidOut.bmrDeltaPct) >= 20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.thyroidFlow.bmrLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {thyroidOut.bmrDeltaPct > 0 ? `+${thyroidOut.bmrDeltaPct}` : thyroidOut.bmrDeltaPct}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${thyroidOut.restingHrBpm >= 110 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.thyroidFlow.hrLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.restingHrBpm}</span>
                          <span className="telemetry-unit">bpm</span>
                        </div>
                      </div>
                      <div
                        className={`telemetry-cell ${thyroidOut.tshMIUL > 4.2 || thyroidOut.tshMIUL < 0.4 ? 'alert' : ''}`}
                      >
                        <span className="telemetry-label">{t.thyroidFlow.tshLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{thyroidOut.tshMIUL}</span>
                          <span className="telemetry-unit">mIU/L</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ===================== PANCREAS: STEPS 01–04 ===================== */}
              {organ === 'pancreas' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasParams.mealGlycemicLoad <= 48 ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...balancedPancreasPreset })}
                        >
                          {t.pancreasFlow.veggieFirstBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasParams.mealGlycemicLoad >= 80 ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...rollerPancreasPreset })}
                        >
                          {t.pancreasFlow.highGiCarbBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.pancreasControls.mealGlycemicLoad.label}
                          </label>
                          <span className="control-val">
                            {pancreasParams.mealGlycemicLoad.toFixed(0)}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(pancreasParams.mealGlycemicLoad, 15, 100)}
                          type="range"
                          min={15}
                          max={100}
                          step={1}
                          value={pancreasParams.mealGlycemicLoad}
                          onChange={(e) =>
                            onChangePancreas({
                              ...pancreasParams,
                              mealGlycemicLoad: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.pancreasControls.mealGlycemicLoad.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pancreasOut.peakGlucoseMmolL >= 8.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.peakGlucoseLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.peakGlucoseMmolL}</span>
                          <span className="telemetry-unit">mmol/L</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.insulinPeakUml >= 100 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.insulinPeakLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.insulinPeakUml}</span>
                          <span className="telemetry-unit">μU/mL</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.homaIrIndex >= 2.4 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.homaIrLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.homaIrIndex}</span>
                          <span className="telemetry-unit">IR</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pancreas' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasOut.stateId === 'balanced' ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...balancedPancreasPreset })}
                        >
                          {t.pancreasFlow.walkSensitiveBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasOut.stateId === 'glucose_spike' ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...rollerPancreasPreset })}
                        >
                          {t.pancreasFlow.highGiCarbBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasOut.stateId === 'insulin_resistance' ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...resistPancreasPreset })}
                        >
                          {t.pancreasFlow.insulinResistBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.pancreasControls.insulinSensitivityPct.label}
                          </label>
                          <span className="control-val">
                            {pancreasParams.insulinSensitivityPct.toFixed(0)}{' '}
                            {t.pancreasControls.insulinSensitivityPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(pancreasParams.insulinSensitivityPct, 20, 100)}
                          type="range"
                          min={20}
                          max={100}
                          step={2}
                          value={pancreasParams.insulinSensitivityPct}
                          onChange={(e) =>
                            onChangePancreas({
                              ...pancreasParams,
                              insulinSensitivityPct: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.pancreasControls.insulinSensitivityPct.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.pancreasControls.mealGlycemicLoad.label}
                          </label>
                          <span className="control-val">
                            {pancreasParams.mealGlycemicLoad.toFixed(0)}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(pancreasParams.mealGlycemicLoad, 15, 100)}
                          type="range"
                          min={15}
                          max={100}
                          step={1}
                          value={pancreasParams.mealGlycemicLoad}
                          onChange={(e) =>
                            onChangePancreas({
                              ...pancreasParams,
                              mealGlycemicLoad: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pancreasOut.peakGlucoseMmolL >= 8.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.peakGlucoseLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.peakGlucoseMmolL}</span>
                          <span className="telemetry-unit">mmol/L</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.nadirGlucoseMmolL <= 4.0 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.nadirGlucoseLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.nadirGlucoseMmolL}</span>
                          <span className="telemetry-unit">mmol/L</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.homaIrIndex >= 2.4 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.homaIrLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.homaIrIndex}</span>
                          <span className="telemetry-unit">IR</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'pancreas' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasParams.bingeFatAlcoholPct <= 25 ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...balancedPancreasPreset })}
                        >
                          {t.pancreasFlow.safeExocrineBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasParams.bingeFatAlcoholPct >= 70 ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...acutePancreasPreset })}
                        >
                          {t.pancreasFlow.bingeAlcoholBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.pancreasControls.bingeFatAlcoholPct.label}
                          </label>
                          <span className="control-val">
                            {pancreasParams.bingeFatAlcoholPct.toFixed(0)}{' '}
                            {t.pancreasControls.bingeFatAlcoholPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(pancreasParams.bingeFatAlcoholPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={pancreasParams.bingeFatAlcoholPct}
                          onChange={(e) =>
                            onChangePancreas({
                              ...pancreasParams,
                              bingeFatAlcoholPct: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.pancreasControls.bingeFatAlcoholPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pancreasOut.intraductalPressureMmHg >= 35 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.ductPressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.intraductalPressureMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.trypsinAutoActivationPct >= 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.trypsinLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.trypsinAutoActivationPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.serumLipaseUL >= 180 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.lipaseLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.serumLipaseUL}</span>
                          <span className="telemetry-unit">U/L</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pancreas' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasParams.bingeFatAlcoholPct <= 25 ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...balancedPancreasPreset })}
                        >
                          {t.pancreasFlow.safeExocrineBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${pancreasOut.stateId === 'acute_pancreatitis' ? 'active' : ''}`}
                          onClick={() => onChangePancreas({ ...acutePancreasPreset })}
                        >
                          {t.pancreasFlow.bingeAlcoholBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">
                            {t.pancreasControls.bingeFatAlcoholPct.label}
                          </label>
                          <span className="control-val">
                            {pancreasParams.bingeFatAlcoholPct.toFixed(0)}{' '}
                            {t.pancreasControls.bingeFatAlcoholPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(pancreasParams.bingeFatAlcoholPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={pancreasParams.bingeFatAlcoholPct}
                          onChange={(e) =>
                            onChangePancreas({
                              ...pancreasParams,
                              bingeFatAlcoholPct: Number(e.target.value),
                            })
                          }
                        />
                        <p className="control-hint">{t.pancreasControls.bingeFatAlcoholPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pancreasOut.intraductalPressureMmHg >= 35 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.ductPressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.intraductalPressureMmHg}</span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.trypsinAutoActivationPct >= 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.trypsinLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.trypsinAutoActivationPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pancreasOut.serumLipaseUL >= 180 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pancreasFlow.lipaseLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pancreasOut.serumLipaseUL}</span>
                          <span className="telemetry-unit">U/L</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ===================== KNEE: STEPS 01–04 ===================== */}
              {organ === 'knee' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeParams.rehabSupportPct >= 70 ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...dailyKneePreset })}
                        >
                          {t.kneeFlow.strongRehabBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeParams.rehabSupportPct <= 25 ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...kneeParams, rehabSupportPct: 18 })}
                        >
                          {t.kneeFlow.weakColdBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.kneeControls.rehabSupportPct.label}</label>
                          <span className="control-val">
                            {kneeParams.rehabSupportPct.toFixed(0)} {t.kneeControls.rehabSupportPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(kneeParams.rehabSupportPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={kneeParams.rehabSupportPct}
                          onChange={(e) => onChangeKnee({ ...kneeParams, rehabSupportPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.kneeControls.rehabSupportPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${kneeOut.contactStressMPa >= 3.6 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.contactStressLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.contactStressMPa}</span>
                          <span className="telemetry-unit">MPa</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.cartilageThicknessMm <= 2.75 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.cartilageLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.cartilageThicknessMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.synovialEffusionMl >= 20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.effusionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.synovialEffusionMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'knee' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeParams.jointLoadIndex <= 40 ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...dailyKneePreset })}
                        >
                          {t.kneeFlow.dailyWalkBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeParams.jointLoadIndex >= 75 ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...squatKneePreset })}
                        >
                          {t.kneeFlow.deepSquatBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.kneeControls.jointLoadIndex.label}</label>
                          <span className="control-val">{kneeParams.jointLoadIndex.toFixed(0)}</span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(kneeParams.jointLoadIndex, 15, 100)}
                          type="range"
                          min={15}
                          max={100}
                          step={1}
                          value={kneeParams.jointLoadIndex}
                          onChange={(e) => onChangeKnee({ ...kneeParams, jointLoadIndex: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.kneeControls.jointLoadIndex.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.kneeControls.rehabSupportPct.label}</label>
                          <span className="control-val">
                            {kneeParams.rehabSupportPct.toFixed(0)} {t.kneeControls.rehabSupportPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(kneeParams.rehabSupportPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={kneeParams.rehabSupportPct}
                          onChange={(e) => onChangeKnee({ ...kneeParams, rehabSupportPct: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${kneeOut.contactStressMPa >= 3.6 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.contactStressLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.contactStressMPa}</span>
                          <span className="telemetry-unit">MPa</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.cartilageThicknessMm <= 2.75 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.cartilageLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.cartilageThicknessMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.synovialEffusionMl >= 20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.effusionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.synovialEffusionMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'knee' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeParams.serumUricAcidUmolL <= 400 ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...dailyKneePreset })}
                        >
                          {t.kneeFlow.normalUaBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeParams.serumUricAcidUmolL >= 500 ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...goutKneePreset })}
                        >
                          {t.kneeFlow.highUaBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.kneeControls.serumUricAcidUmolL.label}</label>
                          <span className="control-val">
                            {kneeParams.serumUricAcidUmolL.toFixed(0)} {t.kneeControls.serumUricAcidUmolL.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(kneeParams.serumUricAcidUmolL, 220, 680)}
                          type="range"
                          min={220}
                          max={680}
                          step={10}
                          value={kneeParams.serumUricAcidUmolL}
                          onChange={(e) => onChangeKnee({ ...kneeParams, serumUricAcidUmolL: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.kneeControls.serumUricAcidUmolL.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${kneeOut.urateSaturationPct >= 100 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.urateSatLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.urateSaturationPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.synovialEffusionMl >= 20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.effusionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.synovialEffusionMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.contactStressMPa >= 3.6 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.contactStressLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.contactStressMPa}</span>
                          <span className="telemetry-unit">MPa</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'knee' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeOut.stateId === 'healthy_cushion' ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...dailyKneePreset })}
                        >
                          {t.kneeFlow.strongRehabBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${kneeOut.stateId === 'acute_gout' || kneeOut.stateId === 'severe_synovitis' ? 'active' : ''}`}
                          onClick={() => onChangeKnee({ ...goutKneePreset })}
                        >
                          {t.kneeFlow.highUaBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.kneeControls.serumUricAcidUmolL.label}</label>
                          <span className="control-val">
                            {kneeParams.serumUricAcidUmolL.toFixed(0)} {t.kneeControls.serumUricAcidUmolL.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(kneeParams.serumUricAcidUmolL, 220, 680)}
                          type="range"
                          min={220}
                          max={680}
                          step={10}
                          value={kneeParams.serumUricAcidUmolL}
                          onChange={(e) => onChangeKnee({ ...kneeParams, serumUricAcidUmolL: Number(e.target.value) })}
                        />
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.kneeControls.rehabSupportPct.label}</label>
                          <span className="control-val">
                            {kneeParams.rehabSupportPct.toFixed(0)} {t.kneeControls.rehabSupportPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(kneeParams.rehabSupportPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={2}
                          value={kneeParams.rehabSupportPct}
                          onChange={(e) => onChangeKnee({ ...kneeParams, rehabSupportPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.kneeControls.rehabSupportPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${kneeOut.synovialEffusionMl >= 20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.effusionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.synovialEffusionMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.urateSaturationPct >= 100 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.urateSatLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.urateSaturationPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${kneeOut.cartilageThicknessMm <= 2.75 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.kneeFlow.cartilageLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{kneeOut.cartilageThicknessMm}</span>
                          <span className="telemetry-unit">mm</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* ===================== COLON: STEPS 01–04 ===================== */}
              {organ === 'colon' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonParams.transitSpeedPct >= 42 && colonParams.transitSpeedPct <= 62 ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...highFiberColonPreset })}
                        >
                          {t.colonFlow.optimalTransitBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonParams.transitSpeedPct < 30 ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...constipColonPreset })}
                        >
                          {t.colonFlow.slowConstipBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.colonControls.transitSpeedPct.label}</label>
                          <span className="control-val">
                            {colonParams.transitSpeedPct.toFixed(0)} {t.colonControls.transitSpeedPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(colonParams.transitSpeedPct, 15, 100)}
                          type="range"
                          min={15}
                          max={100}
                          step={1}
                          value={colonParams.transitSpeedPct}
                          onChange={(e) => onChangeColon({ ...colonParams, transitSpeedPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.colonControls.transitSpeedPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${colonOut.waterReabsorbedMl > 1455 || colonOut.waterReabsorbedMl < 980 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.waterReabsorbedLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.waterReabsorbedMl}</span>
                          <span className="telemetry-unit">mL/d</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.bristolScale <= 2.3 || colonOut.bristolScale >= 5.8 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.bristolLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.bristolScale}</span>
                          <span className="telemetry-unit">{lang === 'zh' ? '型' : 'Type'}</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.transitHours >= 56 || colonOut.transitHours <= 13 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.transitHoursLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.transitHours}</span>
                          <span className="telemetry-unit">h</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'colon' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonParams.dietaryFiberGrams >= 25 ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...highFiberColonPreset })}
                        >
                          {t.colonFlow.highFiberBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonParams.dietaryFiberGrams <= 14 ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...constipColonPreset })}
                        >
                          {t.colonFlow.lowFiberBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.colonControls.dietaryFiberGrams.label}</label>
                          <span className="control-val">
                            {colonParams.dietaryFiberGrams.toFixed(0)} {t.colonControls.dietaryFiberGrams.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(colonParams.dietaryFiberGrams, 5, 45)}
                          type="range"
                          min={5}
                          max={45}
                          step={1}
                          value={colonParams.dietaryFiberGrams}
                          onChange={(e) => onChangeColon({ ...colonParams, dietaryFiberGrams: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.colonControls.dietaryFiberGrams.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${colonOut.butyrateScfaMm < 10.5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.butyrateLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.butyrateScfaMm}</span>
                          <span className="telemetry-unit">mM</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.barrierIntegrity < 0.6 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.barrierLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{Math.round(colonOut.barrierIntegrity * 100)}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.bristolScale <= 2.3 || colonOut.bristolScale >= 5.8 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.bristolLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.bristolScale}</span>
                          <span className="telemetry-unit">{lang === 'zh' ? '型' : 'Type'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'colon' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonOut.stateId === 'balanced_flora' ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...highFiberColonPreset })}
                        >
                          {t.colonFlow.optimalTransitBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonOut.stateId === 'slow_constipation' ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...constipColonPreset })}
                        >
                          {t.colonFlow.slowConstipBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonOut.stateId === 'osmotic_diarrhea' ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...diarrheaColonPreset })}
                        >
                          {t.colonFlow.fastDiarrheaBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.colonControls.transitSpeedPct.label}</label>
                          <span className="control-val">
                            {colonParams.transitSpeedPct.toFixed(0)} {t.colonControls.transitSpeedPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(colonParams.transitSpeedPct, 15, 100)}
                          type="range"
                          min={15}
                          max={100}
                          step={1}
                          value={colonParams.transitSpeedPct}
                          onChange={(e) => onChangeColon({ ...colonParams, transitSpeedPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.colonControls.transitSpeedPct.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.colonControls.dietaryFiberGrams.label}</label>
                          <span className="control-val">
                            {colonParams.dietaryFiberGrams.toFixed(0)} {t.colonControls.dietaryFiberGrams.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(colonParams.dietaryFiberGrams, 5, 45)}
                          type="range"
                          min={5}
                          max={45}
                          step={1}
                          value={colonParams.dietaryFiberGrams}
                          onChange={(e) => onChangeColon({ ...colonParams, dietaryFiberGrams: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${colonOut.transitHours >= 56 || colonOut.transitHours <= 13 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.transitHoursLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.transitHours}</span>
                          <span className="telemetry-unit">h</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.waterReabsorbedMl > 1455 || colonOut.waterReabsorbedMl < 980 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.waterReabsorbedLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.waterReabsorbedMl}</span>
                          <span className="telemetry-unit">mL/d</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.bristolScale <= 2.3 || colonOut.bristolScale >= 5.8 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.bristolLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.bristolScale}</span>
                          <span className="telemetry-unit">{lang === 'zh' ? '型' : 'Type'}</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'colon' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonParams.mucosaRiskLoadPct <= 25 ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...highFiberColonPreset })}
                        >
                          {t.colonFlow.lowPolypRiskBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${colonParams.mucosaRiskLoadPct >= 65 ? 'active' : ''}`}
                          onClick={() => onChangeColon({ ...adenomaColonPreset })}
                        >
                          {t.colonFlow.highPolypRiskBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.colonControls.mucosaRiskLoadPct.label}</label>
                          <span className="control-val">
                            {colonParams.mucosaRiskLoadPct.toFixed(0)} {t.colonControls.mucosaRiskLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(colonParams.mucosaRiskLoadPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={colonParams.mucosaRiskLoadPct}
                          onChange={(e) => onChangeColon({ ...colonParams, mucosaRiskLoadPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.colonControls.mucosaRiskLoadPct.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.colonControls.dietaryFiberGrams.label}</label>
                          <span className="control-val">
                            {colonParams.dietaryFiberGrams.toFixed(0)} {t.colonControls.dietaryFiberGrams.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(colonParams.dietaryFiberGrams, 5, 45)}
                          type="range"
                          min={5}
                          max={45}
                          step={1}
                          value={colonParams.dietaryFiberGrams}
                          onChange={(e) => onChangeColon({ ...colonParams, dietaryFiberGrams: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${colonOut.polypRiskScore >= 55 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.polypRiskLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.polypRiskScore}</span>
                          <span className="telemetry-unit">/100</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.barrierIntegrity < 0.6 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.barrierLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{Math.round(colonOut.barrierIntegrity * 100)}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${colonOut.butyrateScfaMm < 10.5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.colonFlow.butyrateLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{colonOut.butyrateScfaMm}</span>
                          <span className="telemetry-unit">mM</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ===================== SINUS: STEPS 01–04 ===================== */}
              {organ === 'sinus' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusParams.allergenIrritantLoad <= 25 ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...clearSinusPreset })}
                        >
                          {t.sinusFlow.calmAirBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusParams.allergenIrritantLoad >= 65 ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...pollenSinusPreset })}
                        >
                          {t.sinusFlow.pollenBurstBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.allergenIrritantLoad.label}</label>
                          <span className="control-val">{sinusParams.allergenIrritantLoad.toFixed(0)}</span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.allergenIrritantLoad, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.allergenIrritantLoad}
                          onChange={(e) => onChangeSinus({ ...sinusParams, allergenIrritantLoad: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.sinusControls.allergenIrritantLoad.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.mucosalDrynessColdPct.label}</label>
                          <span className="control-val">
                            {sinusParams.mucosalDrynessColdPct.toFixed(0)} {t.sinusControls.mucosalDrynessColdPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.mucosalDrynessColdPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.mucosalDrynessColdPct}
                          onChange={(e) => onChangeSinus({ ...sinusParams, mucosalDrynessColdPct: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${sinusOut.nasalResistanceKpa >= 0.7 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.nasalResistanceLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.nasalResistanceKpa}</span>
                          <span className="telemetry-unit">kPa</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.ostiumPatencyPct < 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.ostiumPatencyLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.ostiumPatencyPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.ciliaryBeatHz < 6.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.ciliaryBeatLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.ciliaryBeatHz}</span>
                          <span className="telemetry-unit">Hz</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'sinus' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusParams.mucosalDrynessColdPct <= 30 && sinusParams.salineIrrigationPct >= 65 ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...sinusParams, mucosalDrynessColdPct: 20, salineIrrigationPct: 85 })}
                        >
                          {t.sinusFlow.warmSalineBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusParams.mucosalDrynessColdPct >= 75 ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...drySinusPreset })}
                        >
                          {t.sinusFlow.dryColdAirBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.mucosalDrynessColdPct.label}</label>
                          <span className="control-val">
                            {sinusParams.mucosalDrynessColdPct.toFixed(0)} {t.sinusControls.mucosalDrynessColdPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.mucosalDrynessColdPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.mucosalDrynessColdPct}
                          onChange={(e) => onChangeSinus({ ...sinusParams, mucosalDrynessColdPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.sinusControls.mucosalDrynessColdPct.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.salineIrrigationPct.label}</label>
                          <span className="control-val">
                            {sinusParams.salineIrrigationPct.toFixed(0)} {t.sinusControls.salineIrrigationPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.salineIrrigationPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.salineIrrigationPct}
                          onChange={(e) => onChangeSinus({ ...sinusParams, salineIrrigationPct: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${sinusOut.ciliaryBeatHz < 6.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.ciliaryBeatLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.ciliaryBeatHz}</span>
                          <span className="telemetry-unit">Hz</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.ostiumPatencyPct < 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.ostiumPatencyLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.ostiumPatencyPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.sinusPressureMmHg >= 6 || sinusOut.sinusPressureMmHg <= -6 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.sinusPressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {sinusOut.sinusPressureMmHg > 0 ? `+${sinusOut.sinusPressureMmHg}` : sinusOut.sinusPressureMmHg}
                          </span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'sinus' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusOut.stateId === 'clear_drainage' ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...clearSinusPreset })}
                        >
                          {t.sinusFlow.calmAirBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusOut.stateId === 'acute_sinusitis' ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...blockSinusPreset })}
                        >
                          {t.sinusFlow.blockageBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.allergenIrritantLoad.label}</label>
                          <span className="control-val">{sinusParams.allergenIrritantLoad.toFixed(0)}</span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.allergenIrritantLoad, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.allergenIrritantLoad}
                          onChange={(e) => onChangeSinus({ ...sinusParams, allergenIrritantLoad: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.sinusControls.allergenIrritantLoad.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.mucosalDrynessColdPct.label}</label>
                          <span className="control-val">
                            {sinusParams.mucosalDrynessColdPct.toFixed(0)} {t.sinusControls.mucosalDrynessColdPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.mucosalDrynessColdPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.mucosalDrynessColdPct}
                          onChange={(e) => onChangeSinus({ ...sinusParams, mucosalDrynessColdPct: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${sinusOut.ostiumPatencyPct < 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.ostiumPatencyLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.ostiumPatencyPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.sinusPressureMmHg >= 6 || sinusOut.sinusPressureMmHg <= -6 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.sinusPressureLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {sinusOut.sinusPressureMmHg > 0 ? `+${sinusOut.sinusPressureMmHg}` : sinusOut.sinusPressureMmHg}
                          </span>
                          <span className="telemetry-unit">mmHg</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.nasalResistanceKpa >= 0.7 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.nasalResistanceLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.nasalResistanceKpa}</span>
                          <span className="telemetry-unit">kPa</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'sinus' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusParams.salineIrrigationPct >= 75 ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...sinusParams, salineIrrigationPct: 85 })}
                        >
                          {t.sinusFlow.warmSalineBtn}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${sinusParams.salineIrrigationPct <= 20 ? 'active' : ''}`}
                          onClick={() => onChangeSinus({ ...sinusParams, salineIrrigationPct: 10 })}
                        >
                          {t.sinusFlow.noRinseBtn}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.salineIrrigationPct.label}</label>
                          <span className="control-val">
                            {sinusParams.salineIrrigationPct.toFixed(0)} {t.sinusControls.salineIrrigationPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.salineIrrigationPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.salineIrrigationPct}
                          onChange={(e) => onChangeSinus({ ...sinusParams, salineIrrigationPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.sinusControls.salineIrrigationPct.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.sinusControls.allergenIrritantLoad.label}</label>
                          <span className="control-val">{sinusParams.allergenIrritantLoad.toFixed(0)}</span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(sinusParams.allergenIrritantLoad, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={sinusParams.allergenIrritantLoad}
                          onChange={(e) => onChangeSinus({ ...sinusParams, allergenIrritantLoad: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${sinusOut.ostiumPatencyPct < 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.ostiumPatencyLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.ostiumPatencyPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.ciliaryBeatHz < 6.2 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.ciliaryBeatLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.ciliaryBeatHz}</span>
                          <span className="telemetry-unit">Hz</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${sinusOut.nasalResistanceKpa >= 0.7 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.sinusFlow.nasalResistanceLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{sinusOut.nasalResistanceKpa}</span>
                          <span className="telemetry-unit">kPa</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ===================== BLADDER: STEPS 01–04 ===================== */}
              {organ === 'bladder' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderOut.stateId === 'normal_voiding' ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...normalBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderParams.holdingHours >= 6.0 ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...holdingUtiBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.holding_uti}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.holdingHours.label}</label>
                          <span className="control-val">
                            {bladderParams.holdingHours.toFixed(1)} {t.bladderControls.holdingHours.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.holdingHours, 1.0, 8.5)}
                          type="range"
                          min={1.0}
                          max={8.5}
                          step={0.1}
                          value={bladderParams.holdingHours}
                          onChange={(e) => onChangeBladder({ ...bladderParams, holdingHours: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.bladderControls.holdingHours.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.dailyWaterL.label}</label>
                          <span className="control-val">
                            {bladderParams.dailyWaterL.toFixed(2)} {t.bladderControls.dailyWaterL.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.dailyWaterL, 0.5, 3.5)}
                          type="range"
                          min={0.5}
                          max={3.5}
                          step={0.05}
                          value={bladderParams.dailyWaterL}
                          onChange={(e) => onChangeBladder({ ...bladderParams, dailyWaterL: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${bladderOut.bladderVolumeMl >= 450 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{lang === 'zh' ? '充盈容积' : 'Volume'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.bladderVolumeMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.intravesicalPressureCmH2O >= 28 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.intravesicalPressureCmH2O}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.intravesicalPressureCmH2O}</span>
                          <span className="telemetry-unit">cmH₂O</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.residualUrineMl >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{lang === 'zh' ? '残余尿' : 'Residual'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.residualUrineMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'bladder' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderParams.dailyWaterL >= 1.8 ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...normalBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderParams.dailyWaterL <= 1.0 ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...lowWaterBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.low_water_crystals}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.dailyWaterL.label}</label>
                          <span className="control-val">
                            {bladderParams.dailyWaterL.toFixed(2)} {t.bladderControls.dailyWaterL.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.dailyWaterL, 0.5, 3.5)}
                          type="range"
                          min={0.5}
                          max={3.5}
                          step={0.05}
                          value={bladderParams.dailyWaterL}
                          onChange={(e) => onChangeBladder({ ...bladderParams, dailyWaterL: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.bladderControls.dailyWaterL.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.stoneUtiLoadPct.label}</label>
                          <span className="control-val">
                            {bladderParams.stoneUtiLoadPct.toFixed(0)} {t.bladderControls.stoneUtiLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.stoneUtiLoadPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={bladderParams.stoneUtiLoadPct}
                          onChange={(e) => onChangeBladder({ ...bladderParams, stoneUtiLoadPct: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${bladderOut.urineOsmolalityMosm >= 800 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.urineOsmolalityMosm}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.urineOsmolalityMosm}</span>
                          <span className="telemetry-unit">mOsm</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.oxalateSupersatIndex >= 1.05 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.oxalateSupersatIndex}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.oxalateSupersatIndex}</span>
                          <span className="telemetry-unit">RS</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.utiRiskPct >= 56 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.utiRiskPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.utiRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'bladder' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderOut.stateId === 'normal_voiding' ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...normalBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderOut.stateId === 'acute_cystitis_spasm' ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...holdingUtiBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.holding_uti}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.holdingHours.label}</label>
                          <span className="control-val">
                            {bladderParams.holdingHours.toFixed(1)} {t.bladderControls.holdingHours.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.holdingHours, 1.0, 8.5)}
                          type="range"
                          min={1.0}
                          max={8.5}
                          step={0.1}
                          value={bladderParams.holdingHours}
                          onChange={(e) => onChangeBladder({ ...bladderParams, holdingHours: Number(e.target.value) })}
                        />
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.stoneUtiLoadPct.label}</label>
                          <span className="control-val">
                            {bladderParams.stoneUtiLoadPct.toFixed(0)} {t.bladderControls.stoneUtiLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.stoneUtiLoadPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={bladderParams.stoneUtiLoadPct}
                          onChange={(e) => onChangeBladder({ ...bladderParams, stoneUtiLoadPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.bladderControls.stoneUtiLoadPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${bladderOut.utiRiskPct >= 56 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.utiRiskPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.utiRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.residualUrineMl >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{lang === 'zh' ? '残余尿' : 'Residual'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.residualUrineMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.intravesicalPressureCmH2O >= 28 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.intravesicalPressureCmH2O}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.intravesicalPressureCmH2O}</span>
                          <span className="telemetry-unit">cmH₂O</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'bladder' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderOut.stateId === 'normal_voiding' ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...normalBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${bladderOut.stateId === 'stone_obstruction_pyelo' ? 'active' : ''}`}
                          onClick={() => onChangeBladder({ ...stoneObstructionBladderPreset })}
                        >
                          {t.bladderFlow.quickButtons.stone_obstruction}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.stoneUtiLoadPct.label}</label>
                          <span className="control-val">
                            {bladderParams.stoneUtiLoadPct.toFixed(0)} {t.bladderControls.stoneUtiLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.stoneUtiLoadPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={bladderParams.stoneUtiLoadPct}
                          onChange={(e) => onChangeBladder({ ...bladderParams, stoneUtiLoadPct: Number(e.target.value) })}
                        />
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.bladderControls.dailyWaterL.label}</label>
                          <span className="control-val">
                            {bladderParams.dailyWaterL.toFixed(2)} {t.bladderControls.dailyWaterL.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(bladderParams.dailyWaterL, 0.5, 3.5)}
                          type="range"
                          min={0.5}
                          max={3.5}
                          step={0.05}
                          value={bladderParams.dailyWaterL}
                          onChange={(e) => onChangeBladder({ ...bladderParams, dailyWaterL: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${bladderOut.intravesicalPressureCmH2O >= 28 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.intravesicalPressureCmH2O}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.intravesicalPressureCmH2O}</span>
                          <span className="telemetry-unit">cmH₂O</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.oxalateSupersatIndex >= 1.65 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.bladderControls.metrics.oxalateSupersatIndex}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.oxalateSupersatIndex}</span>
                          <span className="telemetry-unit">RS</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${bladderOut.residualUrineMl >= 60 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{lang === 'zh' ? '残余尿' : 'Residual'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{bladderOut.residualUrineMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* ===================== BONE: STEPS 01–04 ===================== */}
              {organ === 'bone' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneOut.stateId === 'robust_remodeling' ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...normalBonePreset })}
                        >
                          {t.boneFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneParams.mechanicalLoadPct <= 35 ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...sedentaryBonePreset })}
                        >
                          {t.boneFlow.quickButtons.sedentary_low_vitd}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.boneControls.mechanicalLoadPct.label}</label>
                          <span className="control-val">
                            {boneParams.mechanicalLoadPct.toFixed(0)} {t.boneControls.mechanicalLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(boneParams.mechanicalLoadPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={boneParams.mechanicalLoadPct}
                          onChange={(e) => onChangeBone({ ...boneParams, mechanicalLoadPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.boneControls.mechanicalLoadPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${boneOut.osteoblastRate < 75 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{lang === 'zh' ? '成骨速率' : 'Osteoblast'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.osteoblastRate}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.bmdTScore < -1.0 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.bmdTScore}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {boneOut.bmdTScore > 0 ? `+${boneOut.bmdTScore}` : boneOut.bmdTScore}
                          </span>
                          <span className="telemetry-unit">SD</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.compressiveStrengthPct < 65 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.compressiveStrengthPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.compressiveStrengthPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'bone' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneParams.calciumVitDSupplyPct >= 75 ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...normalBonePreset })}
                        >
                          {t.boneFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneParams.calciumVitDSupplyPct <= 55 ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...sedentaryBonePreset })}
                        >
                          {t.boneFlow.quickButtons.sedentary_low_vitd}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.boneControls.calciumVitDSupplyPct.label}</label>
                          <span className="control-val">
                            {boneParams.calciumVitDSupplyPct.toFixed(0)} {t.boneControls.calciumVitDSupplyPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(boneParams.calciumVitDSupplyPct, 15, 100)}
                          type="range"
                          min={15}
                          max={100}
                          step={1}
                          value={boneParams.calciumVitDSupplyPct}
                          onChange={(e) => onChangeBone({ ...boneParams, calciumVitDSupplyPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.boneControls.calciumVitDSupplyPct.hint}</p>
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.boneControls.mechanicalLoadPct.label}</label>
                          <span className="control-val">
                            {boneParams.mechanicalLoadPct.toFixed(0)} {t.boneControls.mechanicalLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(boneParams.mechanicalLoadPct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={boneParams.mechanicalLoadPct}
                          onChange={(e) => onChangeBone({ ...boneParams, mechanicalLoadPct: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${boneOut.osteoclastRate >= 115 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{lang === 'zh' ? '破骨速率' : 'Osteoclast'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.osteoclastRate}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.netRemodelingBalance < -20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{lang === 'zh' ? '净重塑平衡' : 'Net Balance'}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {boneOut.netRemodelingBalance > 0 ? `+${boneOut.netRemodelingBalance}` : boneOut.netRemodelingBalance}
                          </span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.bmdTScore < -1.0 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.bmdTScore}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {boneOut.bmdTScore > 0 ? `+${boneOut.bmdTScore}` : boneOut.bmdTScore}
                          </span>
                          <span className="telemetry-unit">SD</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'bone' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneOut.stateId === 'robust_remodeling' ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...normalBonePreset })}
                        >
                          {t.boneFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneOut.stateId === 'osteoporosis_thinning' ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...osteoBonePreset })}
                        >
                          {t.boneFlow.quickButtons.postmenopausal_osteoporosis}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.boneControls.remodelingImbalancePct.label}</label>
                          <span className="control-val">
                            {boneParams.remodelingImbalancePct.toFixed(0)} {t.boneControls.remodelingImbalancePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(boneParams.remodelingImbalancePct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={boneParams.remodelingImbalancePct}
                          onChange={(e) => onChangeBone({ ...boneParams, remodelingImbalancePct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.boneControls.remodelingImbalancePct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${boneOut.trabecularPorosityPct >= 75 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.trabecularPorosityPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.trabecularPorosityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.bmdTScore <= -2.5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.bmdTScore}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">
                            {boneOut.bmdTScore > 0 ? `+${boneOut.bmdTScore}` : boneOut.bmdTScore}
                          </span>
                          <span className="telemetry-unit">SD</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.compressiveStrengthPct <= 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.compressiveStrengthPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.compressiveStrengthPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'bone' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneOut.stateId === 'osteoporosis_thinning' ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...osteoBonePreset })}
                        >
                          {t.boneFlow.quickButtons.postmenopausal_osteoporosis}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${boneOut.stateId === 'fragility_fracture_risk' ? 'active' : ''}`}
                          onClick={() => onChangeBone({ ...severeBonePreset })}
                        >
                          {t.boneFlow.quickButtons.severe_fragility}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.boneControls.remodelingImbalancePct.label}</label>
                          <span className="control-val">
                            {boneParams.remodelingImbalancePct.toFixed(0)} {t.boneControls.remodelingImbalancePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(boneParams.remodelingImbalancePct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={boneParams.remodelingImbalancePct}
                          onChange={(e) => onChangeBone({ ...boneParams, remodelingImbalancePct: Number(e.target.value) })}
                        />
                      </div>
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.boneControls.calciumVitDSupplyPct.label}</label>
                          <span className="control-val">
                            {boneParams.calciumVitDSupplyPct.toFixed(0)} {t.boneControls.calciumVitDSupplyPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(boneParams.calciumVitDSupplyPct, 15, 100)}
                          type="range"
                          min={15}
                          max={100}
                          step={1}
                          value={boneParams.calciumVitDSupplyPct}
                          onChange={(e) => onChangeBone({ ...boneParams, calciumVitDSupplyPct: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${boneOut.compressiveStrengthPct <= 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.compressiveStrengthPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.compressiveStrengthPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.trabecularPorosityPct >= 78 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.trabecularPorosityPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.trabecularPorosityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${boneOut.fractureRiskPct >= 20 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.boneControls.metrics.fractureRiskPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{boneOut.fractureRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* ===================== MUSCLE: STEPS 01–04 ===================== */}
              {organ === 'muscle' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleOut.stateId === 'adaptive_remodeling' ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...normalMusclePreset })}
                        >
                          {t.muscleFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleOut.stateId === 'doms_microtear' ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...domsMusclePreset })}
                        >
                          {t.muscleFlow.quickButtons.heavy_doms}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.muscleControls.eccentricLoadPct.label}</label>
                          <span className="control-val">
                            {muscleParams.eccentricLoadPct.toFixed(0)} {t.muscleControls.eccentricLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(muscleParams.eccentricLoadPct, 10, 100)}
                          type="range"
                          min={10}
                          max={100}
                          step={1}
                          value={muscleParams.eccentricLoadPct}
                          onChange={(e) => onChangeMuscle({ ...muscleParams, eccentricLoadPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.muscleControls.eccentricLoadPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${muscleOut.zLineMicrotearPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.zLineMicrotearPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.zLineMicrotearPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.supercompScore < 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.supercompScore}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.supercompScore}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.recoveryDays >= 5.5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.recoveryDays}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.recoveryDays}</span>
                          <span className="telemetry-unit">{lang === 'zh' ? '天' : 'd'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'muscle' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleParams.eccentricLoadPct <= 55 ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...normalMusclePreset })}
                        >
                          {t.muscleFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleParams.eccentricLoadPct >= 75 ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...domsMusclePreset })}
                        >
                          {t.muscleFlow.quickButtons.heavy_doms}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.muscleControls.eccentricLoadPct.label}</label>
                          <span className="control-val">
                            {muscleParams.eccentricLoadPct.toFixed(0)} {t.muscleControls.eccentricLoadPct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(muscleParams.eccentricLoadPct, 10, 100)}
                          type="range"
                          min={10}
                          max={100}
                          step={1}
                          value={muscleParams.eccentricLoadPct}
                          onChange={(e) => onChangeMuscle({ ...muscleParams, eccentricLoadPct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.muscleControls.eccentricLoadPct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${muscleOut.zLineMicrotearPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.zLineMicrotearPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.zLineMicrotearPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.edemaIndexPct >= 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.edemaIndexPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.edemaIndexPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.recoveryDays >= 5.5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.recoveryDays}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.recoveryDays}</span>
                          <span className="telemetry-unit">{lang === 'zh' ? '天' : 'd'}</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {organ === 'muscle' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleParams.hydrationElectrolytePct >= 75 ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...normalMusclePreset })}
                        >
                          {t.muscleFlow.quickButtons.normal}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleOut.stateId === 'neurogenic_cramp' ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...crampMusclePreset })}
                        >
                          {t.muscleFlow.quickButtons.night_exercise_cramp}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.muscleControls.hydrationElectrolytePct.label}</label>
                          <span className="control-val">
                            {muscleParams.hydrationElectrolytePct.toFixed(0)} {t.muscleControls.hydrationElectrolytePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(muscleParams.hydrationElectrolytePct, 20, 100)}
                          type="range"
                          min={20}
                          max={100}
                          step={1}
                          value={muscleParams.hydrationElectrolytePct}
                          onChange={(e) => onChangeMuscle({ ...muscleParams, hydrationElectrolytePct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.muscleControls.hydrationElectrolytePct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${muscleOut.crampRiskPct >= 62 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.crampRiskPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.crampRiskPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.zLineMicrotearPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.zLineMicrotearPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.zLineMicrotearPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.supercompScore < 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.supercompScore}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.supercompScore}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'muscle' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <div className="step-sub-head">
                      <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                      <div className="step-mini-compare">
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleParams.acuteCareMistakePct <= 20 ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...muscleParams, acuteCareMistakePct: 0 })}
                        >
                          {lang === 'zh' ? 'PEACE & LOVE 0%' : 'PEACE & LOVE 0%'}
                        </button>
                        <button
                          type="button"
                          className={`guided-compare-btn ${muscleOut.stateId === 'acute_sprain_hematoma' ? 'active' : ''}`}
                          onClick={() => onChangeMuscle({ ...sprainMusclePreset })}
                        >
                          {t.muscleFlow.quickButtons.sprain_wrong_massage}
                        </button>
                      </div>
                    </div>
                    <div className="control-list">
                      <div className="control-item">
                        <div className="control-top">
                          <label className="control-label">{t.muscleControls.acuteCareMistakePct.label}</label>
                          <span className="control-val">
                            {muscleParams.acuteCareMistakePct.toFixed(0)} {t.muscleControls.acuteCareMistakePct.unit}
                          </span>
                        </div>
                        <input
                          className="atlas-range"
                          style={rangeFillStyle(muscleParams.acuteCareMistakePct, 0, 100)}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={muscleParams.acuteCareMistakePct}
                          onChange={(e) => onChangeMuscle({ ...muscleParams, acuteCareMistakePct: Number(e.target.value) })}
                        />
                        <p className="control-hint">{t.muscleControls.acuteCareMistakePct.hint}</p>
                      </div>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${muscleOut.edemaIndexPct >= 66 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.edemaIndexPct}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.edemaIndexPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.recoveryDays >= 6.5 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.recoveryDays}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.recoveryDays}</span>
                          <span className="telemetry-unit">{lang === 'zh' ? '天' : 'd'}</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${muscleOut.supercompScore < 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.muscleControls.metrics.supercompScore}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{muscleOut.supercompScore}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* ===================== PELVIS MALE: STEPS 01–04 ===================== */}
              {organ === 'pelvis_male' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisMaleParams.bellClapperLaxity <= 30 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({ ...DEFAULT_PELVIS_MALE_PARAMS, bellClapperLaxity: 20 })
                        }
                      >
                        {t.pelvisMaleFlow.normal0Btn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisMaleParams.bellClapperLaxity >= 70 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            bellClapperLaxity: 82,
                            torsionAngleDeg: Math.max(pelvisMaleParams.torsionAngleDeg, 180),
                          })
                        }
                      >
                        {t.pelvisMaleFlow.twist180Btn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.pelvisMaleControls.bellClapperLaxity.label}
                        </span>
                        <span className="slider-value">
                          {pelvisMaleParams.bellClapperLaxity.toFixed(0)}
                          {t.pelvisMaleControls.bellClapperLaxity.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisMaleParams.bellClapperLaxity, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={pelvisMaleParams.bellClapperLaxity}
                        onChange={(e) =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            bellClapperLaxity: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.pelvisMaleControls.bellClapperLaxity.hint}</p>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pelvisMaleOut.arterialFlowPct < 60 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisMaleFlow.arterialFlowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisMaleOut.arterialFlowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pelvisMaleOut.venousCongestionPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisMaleFlow.venousCongestionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisMaleOut.venousCongestionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pelvis_male' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisMaleParams.torsionAngleDeg < 90 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({ ...pelvisMaleParams, torsionAngleDeg: 0, elapsedHours: 0 })
                        }
                      >
                        {t.pelvisMaleFlow.normal0Btn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisMaleParams.torsionAngleDeg >= 150 && pelvisMaleParams.torsionAngleDeg < 300 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            torsionAngleDeg: 180,
                            elapsedHours: Math.max(2, pelvisMaleParams.elapsedHours),
                          })
                        }
                      >
                        {t.pelvisMaleFlow.twist180Btn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.pelvisMaleControls.torsionAngleDeg.label}
                        </span>
                        <span className="slider-value">
                          {pelvisMaleParams.torsionAngleDeg.toFixed(0)}
                          {t.pelvisMaleControls.torsionAngleDeg.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisMaleParams.torsionAngleDeg, 0, 720)}
                        type="range"
                        min={0}
                        max={720}
                        step={30}
                        value={pelvisMaleParams.torsionAngleDeg}
                        onChange={(e) =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            torsionAngleDeg: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.pelvisMaleControls.torsionAngleDeg.hint}</p>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pelvisMaleOut.venousCongestionPct >= 45 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisMaleFlow.venousCongestionLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisMaleOut.venousCongestionPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pelvisMaleOut.arterialFlowPct <= 50 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisMaleFlow.arterialFlowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisMaleOut.arterialFlowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pelvis_male' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisMaleParams.torsionAngleDeg <= 90 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({ ...pelvisMaleParams, torsionAngleDeg: 0, elapsedHours: 0 })
                        }
                      >
                        {t.pelvisMaleFlow.normal0Btn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisMaleParams.torsionAngleDeg >= 360 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            torsionAngleDeg: 360,
                            elapsedHours: Math.max(3, pelvisMaleParams.elapsedHours),
                          })
                        }
                      >
                        {t.pelvisMaleFlow.twist360Btn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisMaleParams.torsionAngleDeg >= 540 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            torsionAngleDeg: 540,
                            elapsedHours: Math.max(4, pelvisMaleParams.elapsedHours),
                          })
                        }
                      >
                        {t.pelvisMaleFlow.twist540Btn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.pelvisMaleControls.torsionAngleDeg.label}
                        </span>
                        <span className="slider-value">
                          {pelvisMaleParams.torsionAngleDeg.toFixed(0)}
                          {t.pelvisMaleControls.torsionAngleDeg.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisMaleParams.torsionAngleDeg, 0, 720)}
                        type="range"
                        min={0}
                        max={720}
                        step={30}
                        value={pelvisMaleParams.torsionAngleDeg}
                        onChange={(e) =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            torsionAngleDeg: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pelvisMaleOut.arterialFlowPct <= 30 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisMaleFlow.arterialFlowLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisMaleOut.arterialFlowPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pelvisMaleOut.dopplerSignal !== 'normal' ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisMaleFlow.dopplerLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num" style={{ fontSize: 13 }}>
                            {pelvisMaleOut.dopplerSignal === 'absent'
                              ? t.pelvisMaleFlow.dopplerAbsent
                              : pelvisMaleOut.dopplerSignal === 'reduced'
                                ? t.pelvisMaleFlow.dopplerReduced
                                : t.pelvisMaleFlow.dopplerNormal}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pelvis_male' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisMaleParams.elapsedHours <= 5 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            torsionAngleDeg: Math.max(360, pelvisMaleParams.torsionAngleDeg),
                            elapsedHours: 3.5,
                          })
                        }
                      >
                        {t.pelvisMaleFlow.golden3hBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisMaleParams.elapsedHours >= 12 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            torsionAngleDeg: Math.max(540, pelvisMaleParams.torsionAngleDeg),
                            elapsedHours: 14,
                          })
                        }
                      >
                        {t.pelvisMaleFlow.delayed14hBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.pelvisMaleControls.elapsedHours.label}
                        </span>
                        <span className="slider-value">
                          {pelvisMaleParams.elapsedHours.toFixed(1)}{' '}
                          {t.pelvisMaleControls.elapsedHours.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisMaleParams.elapsedHours, 0, 24)}
                        type="range"
                        min={0}
                        max={24}
                        step={0.5}
                        value={pelvisMaleParams.elapsedHours}
                        onChange={(e) =>
                          onChangePelvisMale({
                            ...pelvisMaleParams,
                            elapsedHours: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.pelvisMaleControls.elapsedHours.hint}</p>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* ===================== PELVIS FEMALE: STEPS 01–04 ===================== */}
              {organ === 'pelvis_female' && clampedStep === 0 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisFemaleParams.cycleDay <= 14 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 9,
                            intraAbdominalImpact: 20,
                            delayHours: 0,
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.follicularBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisFemaleParams.cycleDay >= 19 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 23,
                            intraAbdominalImpact: 25,
                            delayHours: 0,
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.lutealPeakBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">{t.pelvisFemaleControls.cycleDay.label}</span>
                        <span className="slider-value">
                          {pelvisFemaleParams.cycleDay.toFixed(0)}{' '}
                          {t.pelvisFemaleControls.cycleDay.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisFemaleParams.cycleDay, 1, 28)}
                        type="range"
                        min={1}
                        max={28}
                        step={1}
                        value={pelvisFemaleParams.cycleDay}
                        onChange={(e) =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.pelvisFemaleControls.cycleDay.hint}</p>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pelvisFemaleOut.lutealVascularityPct >= 65 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisFemaleFlow.vascularityLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisFemaleOut.lutealVascularityPct}</span>
                          <span className="telemetry-unit">%</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pelvisFemaleOut.bleedingRateMlPerHr > 0 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisFemaleFlow.bleedRateLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisFemaleOut.bleedingRateMlPerHr}</span>
                          <span className="telemetry-unit">mL/h</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pelvis_female' && clampedStep === 1 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisFemaleParams.intraAbdominalImpact <= 30 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 22,
                            intraAbdominalImpact: 15,
                            delayHours: 0,
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.gentleImpactBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisFemaleParams.intraAbdominalImpact >= 65 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 23,
                            intraAbdominalImpact: 78,
                            delayHours: Math.max(1.5, pelvisFemaleParams.delayHours),
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.sharpImpactBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.pelvisFemaleControls.intraAbdominalImpact.label}
                        </span>
                        <span className="slider-value">
                          {pelvisFemaleParams.intraAbdominalImpact.toFixed(0)}
                          {t.pelvisFemaleControls.intraAbdominalImpact.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisFemaleParams.intraAbdominalImpact, 0, 100)}
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={pelvisFemaleParams.intraAbdominalImpact}
                        onChange={(e) =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            intraAbdominalImpact: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">
                        {t.pelvisFemaleControls.intraAbdominalImpact.hint}
                      </p>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pelvisFemaleOut.bleedingRateMlPerHr > 0 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisFemaleFlow.bleedRateLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisFemaleOut.bleedingRateMlPerHr}</span>
                          <span className="telemetry-unit">mL/h</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pelvisFemaleOut.hemoperitoneumMl >= 300 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisFemaleFlow.hemoperitoneumLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisFemaleOut.hemoperitoneumMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pelvis_female' && clampedStep === 2 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisFemaleParams.delayHours <= 1 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 23,
                            intraAbdominalImpact: 72,
                            delayHours: 0.5,
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.immediate0hBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisFemaleParams.delayHours >= 4 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 23,
                            intraAbdominalImpact: 82,
                            delayHours: 6,
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.maskedDelay6hBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.pelvisFemaleControls.delayHours.label}
                        </span>
                        <span className="slider-value">
                          {pelvisFemaleParams.delayHours.toFixed(1)}{' '}
                          {t.pelvisFemaleControls.delayHours.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisFemaleParams.delayHours, 0, 12)}
                        type="range"
                        min={0}
                        max={12}
                        step={0.5}
                        value={pelvisFemaleParams.delayHours}
                        onChange={(e) =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            delayHours: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <div className="mini-telemetry-grid">
                      <div className={`telemetry-cell ${pelvisFemaleOut.hemoperitoneumMl >= 400 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisFemaleFlow.hemoperitoneumLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisFemaleOut.hemoperitoneumMl}</span>
                          <span className="telemetry-unit">mL</span>
                        </div>
                      </div>
                      <div className={`telemetry-cell ${pelvisFemaleOut.shockIndex >= 0.9 ? 'alert' : ''}`}>
                        <span className="telemetry-label">{t.pelvisFemaleFlow.shockIndexLabel}</span>
                        <div className="telemetry-val-row">
                          <span className="telemetry-num">{pelvisFemaleOut.shockIndex}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {organ === 'pelvis_female' && clampedStep === 3 && (
                <>
                  <div className="step-cause-box">
                    <span className="step-sub-tag">{t.alveolusFlow.causeTag}</span>
                    <div className="guided-compare-row">
                      <button
                        type="button"
                        className={`guided-compare-btn ${pelvisFemaleParams.delayHours <= 1.5 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 23,
                            intraAbdominalImpact: 72,
                            delayHours: 0.5,
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.immediate0hBtn}
                      </button>
                      <button
                        type="button"
                        className={`guided-compare-btn edema ${pelvisFemaleParams.delayHours >= 5 ? 'active' : ''}`}
                        onClick={() =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            cycleDay: 24,
                            intraAbdominalImpact: 88,
                            delayHours: 6.5,
                          })
                        }
                      >
                        {t.pelvisFemaleFlow.maskedDelay6hBtn}
                      </button>
                    </div>
                    <div className="slider-item">
                      <div className="slider-head">
                        <span className="slider-label">
                          {t.pelvisFemaleControls.delayHours.label}
                        </span>
                        <span className="slider-value">
                          {pelvisFemaleParams.delayHours.toFixed(1)}{' '}
                          {t.pelvisFemaleControls.delayHours.unit}
                        </span>
                      </div>
                      <input
                        className="atlas-range"
                        style={rangeFillStyle(pelvisFemaleParams.delayHours, 0, 12)}
                        type="range"
                        min={0}
                        max={12}
                        step={0.5}
                        value={pelvisFemaleParams.delayHours}
                        onChange={(e) =>
                          onChangePelvisFemale({
                            ...pelvisFemaleParams,
                            delayHours: Number(e.target.value),
                          })
                        }
                      />
                      <p className="control-hint">{t.pelvisFemaleControls.delayHours.hint}</p>
                    </div>
                  </div>
                  <div className="step-evidence-box">
                    <span className="step-sub-tag">{t.alveolusFlow.evidenceTag}</span>
                    <PhysiologyChart {...chartProps} />
                  </div>
                </>
              )}

              {/* Live Imbalance Symptom & Lab-Signal Card whenever parameters leave homeostasis */}
              {severity !== 'normal' && (
                <div className={`imbalance-symptom-card severity-${severity}`} role="status">
                  <div className="imbalance-symptom-head">
                    <span className={`imbalance-severity-pill ${severity}`}>
                      ● {clinicalCopy.badge}
                    </span>
                    <button
                      type="button"
                      className="mini-link-btn"
                      onClick={() => selectStep(4)}
                      style={{ fontSize: 11 }}
                    >
                      {lang === 'zh' ? '完整果与策与红旗 →' : 'Full Outcome & Red Flags →'}
                    </button>
                  </div>

                  <div className="imbalance-symptom-title">{clinicalCopy.title}</div>

                  {clinicalCopy.symptoms.length > 0 && (
                    <div className="imbalance-symptom-body">
                      <div className="imbalance-sub-label">
                        <Stethoscope size={11.5} />
                        <span>
                          {lang === 'zh'
                            ? '当前失衡 / 指标异常时的典型病症表现'
                            : 'Typical Manifestations in This Imbalance State'}
                        </span>
                      </div>
                      <ul className="imbalance-symptom-list">
                        {clinicalCopy.symptoms.slice(0, 3).map((sym, idx) => (
                          <li key={idx}>{sym}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {relatedLabIndicators.length > 0 && (
                    <div className="imbalance-lab-row">
                      <span className="imbalance-lab-label">
                        <FlaskConical size={11} />
                        <span>{lang === 'zh' ? '牵动体检指标：' : 'Linked Lab Markers:'}</span>
                      </span>
                      <div className="imbalance-lab-chips">
                        {relatedLabIndicators.map((lab) => (
                          <button
                            key={lab.id}
                            type="button"
                            className="organ-lab-chip"
                            onClick={() => onOpenLabIndicator?.(lab.id)}
                            title={
                              lang === 'zh'
                                ? `查看 ${lab.nameZh} 偏高/偏低机制与参考区间`
                                : `Inspect ${lab.nameEn} high/low mechanics`
                            }
                          >
                            {lab.shortCode}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Everyday Causal Action Takeaway */}
              {currentStep.takeaway && (
                <div className="guided-takeaway">
                  <span className="guided-takeaway-label">{t.guidedUi.causalTakeawayLabel}</span>
                  <span className="guided-takeaway-text">{currentStep.takeaway}</span>
                </div>
              )}
            </article>

            {/* Step 04 Primary CTA into Step 05; subtle jump shortcut on Steps 01-03 */}
            {clampedStep === 3 ? (
              <button type="button" className="guided-cta-btn" onClick={() => selectStep(4)}>
                <span>{t.alveolusFlow.viewOutcomeCta}</span>
              </button>
            ) : (
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {severity !== 'normal' ? `● ${clinicalCopy.badge}` : ''}
                </span>
                <button type="button" className="mini-link-btn" onClick={() => selectStep(4)}>
                  {t.alveolusFlow.viewOutcomeCta}
                </button>
              </div>
            )}

            <ScienceBasisDrawer organ={organ} lang={lang} />

            <div className="disclaimer-box">
              <div>{organCopy.simplificationNote}</div>
              <div style={{ marginTop: 5 }}>{organCopy.references}</div>
            </div>
          </>
        ) : (
          /* =================================================================
             STEP 05: UNIFIED OUTCOME & ACTION (果与策 · 综合外显与应对决策)
             ================================================================= */
          <>
            {/* Quick Full-Scenario Presets inside Step 05 */}
            <div className="step-cause-box">
              <div className="step-sub-head">
                <span className="step-sub-tag">{t.presetsLabel}</span>
                <span className="guided-step-counter">{stepOfText}</span>
              </div>

              {organ === 'alveolus' && (
                <div className="preset-row">
                  {ALVEOLUS_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.ventilation, alveolusParams.ventilation) &&
                      isApprox(p.params.membraneThickness, alveolusParams.membraneThickness) &&
                      isApprox(p.params.inspiredO2Pct, alveolusParams.inspiredO2Pct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeAlveolus({ ...p.params })}
                      >
                        {t.alveolusControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'nephron' && (
                <div className="preset-row">
                  {NEPHRON_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.bloodGlucose, nephronParams.bloodGlucose) &&
                      isApprox(p.params.glomerularPressure, nephronParams.glomerularPressure) &&
                      isApprox(p.params.oncoticPressure, nephronParams.oncoticPressure);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeNephron({ ...p.params })}
                      >
                        {t.nephronControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'stomach' && (
                <div className="preset-row">
                  {STOMACH_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.acidLoad, stomachParams.acidLoad) &&
                      isApprox(p.params.lesTone, stomachParams.lesTone) &&
                      isApprox(p.params.mucosaBarrier, stomachParams.mucosaBarrier) &&
                      p.params.posture === stomachParams.posture;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeStomach({ ...p.params })}
                      >
                        {t.stomachControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'heart' && (
                <div className="preset-row">
                  {HEART_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.heartRate, heartParams.heartRate) &&
                      isApprox(p.params.plaqueStenosisPct, heartParams.plaqueStenosisPct) &&
                      isApprox(p.params.systolicBp, heartParams.systolicBp);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeHeart({ ...p.params })}
                      >
                        {t.heartControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'skin' && (
                <div className="preset-row">
                  {SKIN_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.setPointC, skinParams.setPointC) &&
                      isApprox(p.params.coreTempC, skinParams.coreTempC) &&
                      isApprox(p.params.humidityPct, skinParams.humidityPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeSkin({ ...p.params })}
                      >
                        {t.skinControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'ear' && (
                <div className="preset-row">
                  {EAR_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.otolithBurden, earParams.otolithBurden) &&
                      p.params.epleyStage === earParams.epleyStage &&
                      isApprox(p.params.headPitchDeg, earParams.headPitchDeg);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeEar({ ...p.params })}
                      >
                        {t.earControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'eye' && (
                <div className="preset-row">
                  {EYE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.ambientLightPct, eyeParams.ambientLightPct) &&
                      isApprox(p.params.angleWidthDeg, eyeParams.angleWidthDeg);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeEye({ ...p.params })}
                      >
                        {t.eyeControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'liver' && (
                <div className="preset-row">
                  {LIVER_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.alcoholUnits, liverParams.alcoholUnits) &&
                      p.params.aldh2Deficient === liverParams.aldh2Deficient &&
                      isApprox(p.params.acetaminophenMg, liverParams.acetaminophenMg);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeLiver({ ...p.params })}
                      >
                        {t.liverControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'brain' && (
                <div className="preset-row">
                  {BRAIN_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.hematomaMl, brainParams.hematomaMl) &&
                      isApprox(p.params.headElevationDeg, brainParams.headElevationDeg);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeBrain({ ...p.params })}
                      >
                        {t.brainControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'immune' && (
                <div className="preset-row">
                  {IMMUNE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.allergenLoad, immuneParams.allergenLoad) &&
                      isApprox(p.params.epinephrineDoseMg, immuneParams.epinephrineDoseMg);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeImmune({ ...p.params })}
                      >
                        {t.immuneControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'airway' && (
                <div className="preset-row">
                  {AIRWAY_PRESETS.map((p) => {
                    const active =
                      p.params.intervention === airwayParams.intervention &&
                      isApprox(p.params.obstructionPct, airwayParams.obstructionPct) &&
                      isApprox(p.params.swallowPhasePct, airwayParams.swallowPhasePct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeAirway({ ...p.params })}
                      >
                        {t.airwayControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'vein' && (
                <div className="preset-row">
                  {VEIN_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.sittingHours, veinParams.sittingHours) &&
                      isApprox(p.params.anklePumpPerHr, veinParams.anklePumpPerHr) &&
                      isApprox(p.params.calfMassageForce, veinParams.calfMassageForce);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeVein({ ...p.params })}
                      >
                        {t.veinControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'spine' && (
                <div className="preset-row">
                  {SPINE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.lumbarFlexionDeg, spineParams.lumbarFlexionDeg) &&
                      isApprox(p.params.loadAndHoldKg, spineParams.loadAndHoldKg) &&
                      isApprox(p.params.hipHingeAndBreakPct, spineParams.hipHingeAndBreakPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeSpine({ ...p.params })}
                      >
                        {t.spineControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'tumor' && (
                <div className="preset-row">
                  {TUMOR_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.mutationLoadPct, tumorParams.mutationLoadPct) &&
                      isApprox(p.params.mmpInvasionPct, tumorParams.mmpInvasionPct) &&
                      isApprox(p.params.pdl1EscapePct, tumorParams.pdl1EscapePct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeTumor({ ...p.params })}
                      >
                        {t.tumorControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'gallbladder' && (
                <div className="preset-row">
                  {GALLBLADDER_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.fastingHours, gallbladderParams.fastingHours) &&
                      isApprox(p.params.mealFatGrams, gallbladderParams.mealFatGrams) &&
                      isApprox(p.params.stoneBurdenPct, gallbladderParams.stoneBurdenPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeGallbladder({ ...p.params })}
                      >
                        {t.gallbladderControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'tooth' && (
                <div className="preset-row">
                  {TOOTH_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.sugarExposureFreq, toothParams.sugarExposureFreq) &&
                      isApprox(p.params.flossFluoridePct, toothParams.flossFluoridePct) &&
                      isApprox(p.params.thermalStimulus, toothParams.thermalStimulus);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeTooth({ ...p.params })}
                      >
                        {t.toothControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'thyroid' && (
                <div className="preset-row">
                  {THYROID_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.follicleDrivePct, thyroidParams.follicleDrivePct) &&
                      isApprox(p.params.iodineSupplyPct, thyroidParams.iodineSupplyPct) &&
                      isApprox(p.params.sympatheticStressPct, thyroidParams.sympatheticStressPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeThyroid({ ...p.params })}
                      >
                        {t.thyroidControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'pancreas' && (
                <div className="preset-row">
                  {PANCREAS_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.mealGlycemicLoad, pancreasParams.mealGlycemicLoad) &&
                      isApprox(p.params.insulinSensitivityPct, pancreasParams.insulinSensitivityPct) &&
                      isApprox(p.params.bingeFatAlcoholPct, pancreasParams.bingeFatAlcoholPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangePancreas({ ...p.params })}
                      >
                        {t.pancreasControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'knee' && (
                <div className="preset-row">
                  {KNEE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.jointLoadIndex, kneeParams.jointLoadIndex) &&
                      isApprox(p.params.serumUricAcidUmolL, kneeParams.serumUricAcidUmolL) &&
                      isApprox(p.params.rehabSupportPct, kneeParams.rehabSupportPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeKnee({ ...p.params })}
                      >
                        {t.kneeControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'colon' && (
                <div className="preset-row">
                  {COLON_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.dietaryFiberGrams, colonParams.dietaryFiberGrams) &&
                      isApprox(p.params.transitSpeedPct, colonParams.transitSpeedPct) &&
                      isApprox(p.params.mucosaRiskLoadPct, colonParams.mucosaRiskLoadPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeColon({ ...p.params })}
                      >
                        {t.colonControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'sinus' && (
                <div className="preset-row">
                  {SINUS_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.allergenIrritantLoad, sinusParams.allergenIrritantLoad) &&
                      isApprox(p.params.mucosalDrynessColdPct, sinusParams.mucosalDrynessColdPct) &&
                      isApprox(p.params.salineIrrigationPct, sinusParams.salineIrrigationPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeSinus({ ...p.params })}
                      >
                        {t.sinusControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'bladder' && (
                <div className="preset-row">
                  {BLADDER_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.dailyWaterL, bladderParams.dailyWaterL) &&
                      isApprox(p.params.holdingHours, bladderParams.holdingHours) &&
                      isApprox(p.params.stoneUtiLoadPct, bladderParams.stoneUtiLoadPct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeBladder({ ...p.params })}
                      >
                        {t.bladderControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'bone' && (
                <div className="preset-row">
                  {BONE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.mechanicalLoadPct, boneParams.mechanicalLoadPct) &&
                      isApprox(p.params.calciumVitDSupplyPct, boneParams.calciumVitDSupplyPct) &&
                      isApprox(p.params.remodelingImbalancePct, boneParams.remodelingImbalancePct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeBone({ ...p.params })}
                      >
                        {t.boneControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'muscle' && (
                <div className="preset-row">
                  {MUSCLE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.eccentricLoadPct, muscleParams.eccentricLoadPct) &&
                      isApprox(p.params.hydrationElectrolytePct, muscleParams.hydrationElectrolytePct) &&
                      isApprox(p.params.acuteCareMistakePct, muscleParams.acuteCareMistakePct);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangeMuscle({ ...p.params })}
                      >
                        {t.muscleControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'pelvis_male' && (
                <div className="preset-row">
                  {PELVIS_MALE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.torsionAngleDeg, pelvisMaleParams.torsionAngleDeg) &&
                      isApprox(p.params.elapsedHours, pelvisMaleParams.elapsedHours);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangePelvisMale({ ...p.params })}
                      >
                        {t.pelvisMaleControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}

              {organ === 'pelvis_female' && (
                <div className="preset-row">
                  {PELVIS_FEMALE_PRESETS.map((p) => {
                    const active =
                      isApprox(p.params.cycleDay, pelvisFemaleParams.cycleDay) &&
                      isApprox(p.params.intraAbdominalImpact, pelvisFemaleParams.intraAbdominalImpact) &&
                      isApprox(p.params.delayHours, pelvisFemaleParams.delayHours);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`preset-btn ${active ? 'active' : ''}`}
                        onClick={() => onChangePelvisFemale({ ...p.params })}
                      >
                        {t.pelvisFemaleControls.presets[p.id]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Global Evidence: 4-in-1 Telemetry Strip + Live Scientific Chart */}
            <section className="causal-section">
              <div className="causal-section-header">
                <p className="causal-section-title">
                  <span>{t.alveolusFlow.evidenceTag}</span>
                </p>
                <span
                  className={`severity-badge ${severity}`}
                  style={{ padding: '2px 9px', fontSize: 11 }}
                >
                  {clinicalCopy.badge}
                </span>
              </div>

              {organ === 'alveolus' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${alveolusOut.arterialPO2 < 65 ? 'alert' : ''}`}>
                    <span className="telemetry-label">PaO₂</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{alveolusOut.arterialPO2}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${alveolusOut.saO2 < 93 ? 'alert' : ''}`}>
                    <span className="telemetry-label">SaO₂</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{alveolusOut.saO2}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${alveolusOut.alveolarPCO2 > 48 ? 'alert' : ''}`}>
                    <span className="telemetry-label">PACO₂</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{alveolusOut.alveolarPCO2}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">V/Q</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{alveolusOut.vqRatio}</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'nephron' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${nephronOut.urineGlucoseExcretion > 5 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.nephronControls.metrics.urineGlucose}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{nephronOut.urineGlucosePlus}</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${nephronOut.estimatedDailyUrineL > 2.5 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.nephronControls.metrics.dailyUrine}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{nephronOut.estimatedDailyUrineL}</span>
                      <span className="telemetry-unit">L/d</span>
                    </div>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">NFP</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{nephronOut.netFiltrationPressure}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">GFR</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{nephronOut.gfr}</span>
                      <span className="telemetry-unit">mL</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'stomach' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${stomachOut.gastricPh < 1.9 ? 'alert' : ''}`}>
                    <span className="telemetry-label">pH</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{stomachOut.gastricPh.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${stomachOut.refluxRiskPct >= 50 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.stomachControls.metrics.refluxRisk}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{stomachOut.refluxRiskPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${stomachOut.mucosaInjuryRiskPct >= 48 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">
                      {t.stomachControls.metrics.mucosaInjury}
                    </span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{stomachOut.mucosaInjuryRiskPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${stomachOut.netBarrierBalance < 0 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">
                      {t.stomachControls.metrics.barrierBalance}
                    </span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {stomachOut.netBarrierBalance > 0
                          ? `+${stomachOut.netBarrierBalance}`
                          : stomachOut.netBarrierBalance}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'heart' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${heartOut.diastolicFractionPct < 45 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.heartControls.metrics.diastolicFrac}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {heartOut.diastolicFractionPct.toFixed(0)}
                      </span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${heartOut.coronaryPerfusionPressure < 50 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.heartControls.metrics.cpp}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{heartOut.coronaryPerfusionPressure}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${heartOut.supplyDemandRatio < 0.85 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.heartControls.metrics.supplyDemand}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{heartOut.supplyDemandRatio.toFixed(2)}</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${heartOut.myocardialDemandIndex > 155 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.heartControls.metrics.demand}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{heartOut.myocardialDemandIndex}</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'skin' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${Math.abs(skinOut.tempErrorC) >= 0.8 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.skinControls.metrics.tempError}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {skinOut.tempErrorC > 0 ? `+${skinOut.tempErrorC}` : skinOut.tempErrorC}
                      </span>
                      <span className="telemetry-unit">°C</span>
                    </div>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">{t.skinControls.metrics.vasodilation}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{skinOut.vasodilationPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${skinOut.evapEfficiencyPct < 45 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.skinControls.metrics.evapCooling}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{skinOut.evapCoolingWatts}</span>
                      <span className="telemetry-unit">W</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${skinOut.netHeatBalanceW > 35 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.skinControls.metrics.netHeat}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {skinOut.netHeatBalanceW > 0
                          ? `+${skinOut.netHeatBalanceW}`
                          : skinOut.netHeatBalanceW}
                      </span>
                      <span className="telemetry-unit">W</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'ear' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${Math.abs(earOut.cupulaDeflectionDeg) >= 15 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.earControls.metrics.cupulaDeflection}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {earOut.cupulaDeflectionDeg > 0
                          ? `+${earOut.cupulaDeflectionDeg.toFixed(0)}`
                          : earOut.cupulaDeflectionDeg.toFixed(0)}
                      </span>
                      <span className="telemetry-unit">°</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${earOut.vertigoIntensityPct >= 40 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.earControls.metrics.vertigoIntensity}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{earOut.vertigoIntensityPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${earOut.nystagmusRateHz >= 1.5 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.earControls.metrics.nystagmus}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{earOut.nystagmusRateHz.toFixed(1)}</span>
                      <span className="telemetry-unit">Hz</span>
                    </div>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">{t.earControls.metrics.duration}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{earOut.episodeDurationSec}</span>
                      <span className="telemetry-unit">s</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'eye' && (
                <div className="telemetry-strip">
                  <div className="telemetry-cell">
                    <span className="telemetry-label">{t.eyeControls.metrics.pupil}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{eyeOut.pupilDiameterMm}</span>
                      <span className="telemetry-unit">mm</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${eyeOut.effectiveAngleDeg < 14 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.eyeControls.metrics.angle}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{eyeOut.effectiveAngleDeg}</span>
                      <span className="telemetry-unit">°</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${eyeOut.outflowPct < 45 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.eyeControls.metrics.outflow}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{eyeOut.outflowPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${eyeOut.iopMmHg >= 25 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.eyeControls.metrics.iop}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{eyeOut.iopMmHg}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'liver' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${liverOut.acetaldehydeLoadPct >= 45 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.liverControls.metrics.acetaldehyde}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{liverOut.acetaldehydeLoadPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${liverOut.gshReservePct < 35 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.liverControls.metrics.gsh}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{liverOut.gshReservePct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${liverOut.napqiOverflowPct >= 30 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.liverControls.metrics.napqi}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{liverOut.napqiOverflowPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${liverOut.zone3NecrosisRiskPct >= 45 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.liverControls.metrics.necrosis}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{liverOut.zone3NecrosisRiskPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'brain' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${brainOut.csfBufferRemainingPct < 30 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.brainControls.metrics.csfBuffer}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{brainOut.csfBufferRemainingPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${brainOut.icpMmHg >= 21 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.brainControls.metrics.icp}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{brainOut.icpMmHg}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${brainOut.cppMmHg < 60 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.brainControls.metrics.cpp}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{brainOut.cppMmHg}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${brainOut.midlineShiftMm >= 5 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.brainControls.metrics.shift}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{brainOut.midlineShiftMm}</span>
                      <span className="telemetry-unit">mm</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'immune' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${immuneOut.histamineBurstPct >= 50 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.immuneControls.metrics.histamine}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{immuneOut.histamineBurstPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${immuneOut.mapMmHg < 68 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.immuneControls.metrics.map}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{immuneOut.mapMmHg}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${immuneOut.airwayOpenPct < 52 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.immuneControls.metrics.airway}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{immuneOut.airwayOpenPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${immuneOut.airwayResistanceX >= 8 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.immuneControls.metrics.resistance}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{immuneOut.airwayResistanceX}</span>
                      <span className="telemetry-unit">×</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'airway' && (
                <div className="telemetry-strip">
                  <div className="telemetry-cell">
                    <span className="telemetry-label">{t.airwayControls.metrics.epiglottisSeal}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{airwayOut.epiglottisSealDeg}</span>
                      <span className="telemetry-unit">°</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${airwayOut.effectiveObstructionPct >= 65 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.airwayControls.metrics.effectiveObstruction}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{airwayOut.effectiveObstructionPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">{t.airwayControls.metrics.airwayPressure}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{airwayOut.airwayPressureCmH2O}</span>
                      <span className="telemetry-unit">cmH₂O</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${airwayOut.expulsionProbabilityPct < 45 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.airwayControls.metrics.expulsionProb}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{airwayOut.expulsionProbabilityPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'vein' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${veinOut.venousVelocityCmS < 11 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.veinControls.metrics.velocity}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{veinOut.venousVelocityCmS}</span>
                      <span className="telemetry-unit">cm/s</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${veinOut.hydrostaticPressureMmHg >= 68 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.veinControls.metrics.pressure}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{veinOut.hydrostaticPressureMmHg}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${veinOut.thrombusOcclusionPct >= 42 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.veinControls.metrics.occlusion}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{veinOut.thrombusOcclusionPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${veinOut.peEmbolismRiskPct >= 42 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.veinControls.metrics.peRisk}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{veinOut.peEmbolismRiskPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'spine' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${spineOut.intradiscalPressureMpa >= 1.45 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.spineControls.metrics.pressure}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{spineOut.intradiscalPressureMpa.toFixed(2)}</span>
                      <span className="telemetry-unit">MPa</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${spineOut.spongeNutritionPct < 58 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.spineControls.metrics.sponge}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{spineOut.spongeNutritionPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${spineOut.posteriorBulgeMm >= 2.8 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.spineControls.metrics.bulge}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{spineOut.posteriorBulgeMm}</span>
                      <span className="telemetry-unit">mm</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${spineOut.nerveRootCompressionPct >= 45 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.spineControls.metrics.nerve}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{spineOut.nerveRootCompressionPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'tumor' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${tumorOut.basementMembraneIntegrityPct < 80 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.tumorControls.metrics.bmIntegrity}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{tumorOut.basementMembraneIntegrityPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${tumorOut.fiveYearSurvivalPct < 75 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.tumorControls.metrics.survival5y}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{tumorOut.fiveYearSurvivalPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${tumorOut.angiogenesisIndex >= 45 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.tumorControls.metrics.angiogenesis}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{tumorOut.angiogenesisIndex}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${tumorOut.immuneClearancePct < 55 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.tumorControls.metrics.immuneClearance}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{tumorOut.immuneClearancePct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'gallbladder' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${gallbladderOut.csiIndex >= 1.0 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.gallbladderControls.metrics.csi}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{gallbladderOut.csiIndex.toFixed(2)}</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${gallbladderOut.concentrationFold >= 9.5 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">
                      {t.gallbladderControls.metrics.concentration}
                    </span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{gallbladderOut.concentrationFold}</span>
                      <span className="telemetry-unit">×</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${gallbladderOut.intraluminalPressureMmHg >= 38 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">
                      {t.gallbladderControls.metrics.pressure}
                    </span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {gallbladderOut.intraluminalPressureMmHg}
                      </span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${gallbladderOut.stoneSizeMm >= 5 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">
                      {t.gallbladderControls.metrics.stoneSize}
                    </span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{gallbladderOut.stoneSizeMm}</span>
                      <span className="telemetry-unit">mm</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'tooth' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${toothOut.plaqueMinPh < toothOut.criticalPh ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.toothControls.metrics.plaquePh}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{toothOut.plaqueMinPh.toFixed(2)}</span>
                      <span className="telemetry-unit">pH</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${toothOut.acidBathMinPerDay >= 60 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.toothControls.metrics.acidBath}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{toothOut.acidBathMinPerDay}</span>
                      <span className="telemetry-unit">min/d</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${toothOut.tubuleFluidVelUmS >= 1200 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.toothControls.metrics.tubuleFlow}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{toothOut.tubuleFluidVelUmS}</span>
                      <span className="telemetry-unit">μm/s</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${toothOut.pulpPressureMmHg >= 34 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.toothControls.metrics.pulpPressure}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{toothOut.pulpPressureMmHg}</span>
                      <span className="telemetry-unit">mmHg</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'thyroid' && (
                <div className="telemetry-strip">
                  <div
                    className={`telemetry-cell ${thyroidOut.ft4PmolL < 12 || thyroidOut.ft4PmolL > 22 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.thyroidControls.metrics.ft4}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{thyroidOut.ft4PmolL}</span>
                      <span className="telemetry-unit">pmol/L</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${thyroidOut.tshMIUL > 4.2 || thyroidOut.tshMIUL < 0.4 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.thyroidControls.metrics.tsh}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{thyroidOut.tshMIUL}</span>
                      <span className="telemetry-unit">mIU/L</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${Math.abs(thyroidOut.bmrDeltaPct) >= 18 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.thyroidControls.metrics.bmr}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {thyroidOut.bmrDeltaPct > 0 ? `+${thyroidOut.bmrDeltaPct}` : thyroidOut.bmrDeltaPct}
                      </span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div
                    className={`telemetry-cell ${thyroidOut.restingHrBpm >= 100 || thyroidOut.restingHrBpm <= 58 ? 'alert' : ''}`}
                  >
                    <span className="telemetry-label">{t.thyroidControls.metrics.hr}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{thyroidOut.restingHrBpm}</span>
                      <span className="telemetry-unit">bpm</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'pancreas' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${pancreasOut.peakGlucoseMmolL >= 8.2 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pancreasControls.metrics.peakGlucose}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pancreasOut.peakGlucoseMmolL}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mmol/L</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pancreasOut.nadirGlucoseMmolL <= 4.0 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pancreasControls.metrics.nadirGlucose}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pancreasOut.nadirGlucoseMmolL}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mmol/L</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pancreasOut.intraductalPressureMmHg >= 35 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pancreasControls.metrics.ductPressure}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pancreasOut.intraductalPressureMmHg}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mmHg</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pancreasOut.serumLipaseUL >= 180 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pancreasControls.metrics.lipase}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pancreasOut.serumLipaseUL}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>U/L</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'knee' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${kneeOut.contactStressMPa >= 3.6 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.kneeControls.metrics.contactStress}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{kneeOut.contactStressMPa}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>MPa</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${kneeOut.cartilageThicknessMm <= 2.75 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.kneeControls.metrics.cartilage}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{kneeOut.cartilageThicknessMm}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mm</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${kneeOut.urateSaturationPct >= 100 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.kneeControls.metrics.urateSat}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{kneeOut.urateSaturationPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${kneeOut.synovialEffusionMl >= 20 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.kneeControls.metrics.effusion}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{kneeOut.synovialEffusionMl}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mL</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'colon' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${colonOut.waterReabsorbedMl > 1455 || colonOut.waterReabsorbedMl < 980 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.colonControls.metrics.waterReabsorbed}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{colonOut.waterReabsorbedMl}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mL/d</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${colonOut.bristolScale <= 2.3 || colonOut.bristolScale >= 5.8 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.colonControls.metrics.bristolScale}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{colonOut.bristolScale}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>{lang === 'zh' ? '型' : 'Type'}</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${colonOut.butyrateScfaMm < 10.5 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.colonControls.metrics.butyrateScfa}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{colonOut.butyrateScfaMm}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mM</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${colonOut.polypRiskScore >= 55 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.colonControls.metrics.polypRisk}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{colonOut.polypRiskScore}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>/100</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'sinus' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${sinusOut.ostiumPatencyPct < 30 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.sinusControls.metrics.ostiumPatency}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{sinusOut.ostiumPatencyPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${sinusOut.nasalResistanceKpa >= 0.7 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.sinusControls.metrics.nasalResistance}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{sinusOut.nasalResistanceKpa}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>kPa/L/s</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${sinusOut.ciliaryBeatHz < 6.2 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.sinusControls.metrics.ciliaryBeat}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{sinusOut.ciliaryBeatHz}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>Hz</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${sinusOut.sinusPressureMmHg >= 6 || sinusOut.sinusPressureMmHg <= -6 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.sinusControls.metrics.sinusPressure}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {sinusOut.sinusPressureMmHg > 0 ? `+${sinusOut.sinusPressureMmHg}` : sinusOut.sinusPressureMmHg}
                      </span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mmHg</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'bladder' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${bladderOut.urineOsmolalityMosm >= 800 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.bladderControls.metrics.urineOsmolalityMosm}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{bladderOut.urineOsmolalityMosm}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>mOsm</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${bladderOut.intravesicalPressureCmH2O >= 28 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.bladderControls.metrics.intravesicalPressureCmH2O}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{bladderOut.intravesicalPressureCmH2O}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>cmH₂O</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${bladderOut.oxalateSupersatIndex >= 1.05 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.bladderControls.metrics.oxalateSupersatIndex}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{bladderOut.oxalateSupersatIndex}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>RS</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${bladderOut.utiRiskPct >= 56 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.bladderControls.metrics.utiRiskPct}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{bladderOut.utiRiskPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'bone' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${boneOut.bmdTScore < -1.0 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.boneControls.metrics.bmdTScore}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">
                        {boneOut.bmdTScore > 0 ? `+${boneOut.bmdTScore}` : boneOut.bmdTScore}
                      </span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>SD</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${boneOut.compressiveStrengthPct <= 55 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.boneControls.metrics.compressiveStrengthPct}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{boneOut.compressiveStrengthPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${boneOut.trabecularPorosityPct >= 76 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.boneControls.metrics.trabecularPorosityPct}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{boneOut.trabecularPorosityPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${boneOut.fractureRiskPct >= 20 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.boneControls.metrics.fractureRiskPct}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{boneOut.fractureRiskPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'muscle' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${muscleOut.zLineMicrotearPct >= 45 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.muscleControls.metrics.zLineMicrotearPct}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{muscleOut.zLineMicrotearPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${muscleOut.edemaIndexPct >= 66 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.muscleControls.metrics.edemaIndexPct}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{muscleOut.edemaIndexPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${muscleOut.crampRiskPct >= 62 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.muscleControls.metrics.crampRiskPct}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{muscleOut.crampRiskPct}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${muscleOut.recoveryDays >= 6.0 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.muscleControls.metrics.recoveryDays}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{muscleOut.recoveryDays}</span>
                      <span className="telemetry-unit" style={{ fontSize: '0.62rem' }}>{lang === 'zh' ? '天' : 'd'}</span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'pelvis_male' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${pelvisMaleOut.arterialFlowPct <= 50 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisMaleControls.metrics.arterialFlow}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pelvisMaleOut.arterialFlowPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pelvisMaleOut.venousCongestionPct >= 45 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisMaleControls.metrics.venousCongestion}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pelvisMaleOut.venousCongestionPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pelvisMaleOut.salvageRatePct < 60 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisMaleControls.metrics.salvageRate}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pelvisMaleOut.salvageRatePct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pelvisMaleOut.dopplerSignal !== 'normal' ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisMaleControls.metrics.doppler}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num" style={{ fontSize: 12.5 }}>
                        {pelvisMaleOut.dopplerSignal === 'absent'
                          ? t.pelvisMaleFlow.dopplerAbsent
                          : pelvisMaleOut.dopplerSignal === 'reduced'
                            ? t.pelvisMaleFlow.dopplerReduced
                            : t.pelvisMaleFlow.dopplerNormal}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {organ === 'pelvis_female' && (
                <div className="telemetry-strip">
                  <div className={`telemetry-cell ${pelvisFemaleOut.lutealVascularityPct >= 65 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisFemaleControls.metrics.vascularity}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pelvisFemaleOut.lutealVascularityPct}</span>
                      <span className="telemetry-unit">%</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pelvisFemaleOut.hemoperitoneumMl >= 350 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisFemaleControls.metrics.hemoperitoneum}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pelvisFemaleOut.hemoperitoneumMl}</span>
                      <span className="telemetry-unit">mL</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pelvisFemaleOut.shockIndex >= 0.9 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisFemaleControls.metrics.shockIndex}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">{pelvisFemaleOut.shockIndex}</span>
                    </div>
                  </div>
                  <div className={`telemetry-cell ${pelvisFemaleOut.hemoglobinDropGdl >= 1.5 ? 'alert' : ''}`}>
                    <span className="telemetry-label">{t.pelvisFemaleControls.metrics.hbDrop}</span>
                    <div className="telemetry-val-row">
                      <span className="telemetry-num">-{pelvisFemaleOut.hemoglobinDropGdl}</span>
                      <span className="telemetry-unit">g/dL</span>
                    </div>
                  </div>
                </div>
              )}

              <PhysiologyChart {...chartProps} />
            </section>

            {/* Holistic Outcome & Action Synthesis */}
            <section className="causal-section">
              <div className="clinical-hero">
                <span className="section-label" style={{ margin: 0, color: 'var(--accent-pine)' }}>
                  05 · {t.alveolusFlow.outcomeTitle}
                </span>
                <h3 className="clinical-hero-title">{clinicalCopy.title}</h3>
                <p className="clinical-hero-brief">{clinicalCopy.mechanismBrief}</p>
                <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {outcomeSubtitle}
                </p>
              </div>

              <div className="clinical-block">
                <p
                  className="section-label"
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Stethoscope size={13} />
                  {t.clinicalSections.symptoms}
                </p>
                <ul className="clinical-list">
                  {clinicalCopy.symptoms.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                {relatedLabIndicators.length > 0 && (
                  <div className="imbalance-lab-row" style={{ marginTop: 8, paddingTop: 8 }}>
                    <span className="imbalance-lab-label">
                      <FlaskConical size={11} />
                      <span>
                        {lang === 'zh'
                          ? '本器官关联体检指标（点击查偏高/偏低）：'
                          : 'Linked Lab Markers (click to inspect High/Low):'}
                      </span>
                    </span>
                    <div className="imbalance-lab-chips">
                      {relatedLabIndicators.map((lab) => (
                        <button
                          key={lab.id}
                          type="button"
                          className="organ-lab-chip"
                          onClick={() => onOpenLabIndicator?.(lab.id)}
                        >
                          {lab.shortCode} · {lang === 'zh' ? lab.nameZh : lab.nameEn}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {organ === 'tumor' && (
                <div className="screening-table-card">
                  <div>
                    <p
                      className="section-label"
                      style={{ color: 'var(--accent-pine)', marginBottom: 2 }}
                    >
                      {t.tumorFlow.screeningTitle}
                    </p>
                    <p style={{ fontSize: 11.2, color: 'var(--text-muted)', margin: 0 }}>
                      {t.tumorFlow.screeningSubtitle}
                    </p>
                  </div>
                  <table className="screening-table">
                    <thead>
                      <tr>
                        <th>{t.tumorFlow.screeningColCancer}</th>
                        <th>{t.tumorFlow.screeningColMethod}</th>
                        <th>{t.tumorFlow.screeningColWho}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.tumorFlow.screeningRows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="screening-cancer-cell">{row.cancer}</td>
                          <td className="screening-method-cell">{row.method}</td>
                          <td>{row.criteria}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="screening-guard-note">{t.tumorFlow.screeningGuardNote}</div>
                </div>
              )}

              {clinicalCopy.principleToAction.length > 0 && (
                <div className="clinical-block principle-accent">
                  <p
                    className="section-label"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      color: 'var(--accent-pine)',
                    }}
                  >
                    <Compass size={13} />
                    {t.clinicalSections.principleToAction}
                  </p>
                  <div className="why-action-list">
                    {clinicalCopy.principleToAction.map((item, i) => (
                      <div key={i} className="why-action-item">
                        <div className="why-clause">
                          <span className="why-tag">{t.clinicalSections.principleLabel}</span>
                          {item.principle}
                        </div>
                        <div className="action-clause">
                          <strong style={{ color: 'var(--accent-pine)', marginRight: 5 }}>
                            → {t.clinicalSections.actionLabel}:
                          </strong>
                          {item.action}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="clinical-block">
                <p className="section-label">{t.clinicalSections.conditions}</p>
                <ul className="clinical-list">
                  {clinicalCopy.possibleConditions.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="clinical-block red-flag">
                <p
                  className="section-label"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: 'var(--arterial)',
                  }}
                >
                  <ShieldAlert size={13} />
                  {t.clinicalSections.redFlags}
                </p>
                <ul className="clinical-list">
                  {clinicalCopy.redFlags.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {clinicalCopy.commonMyths.length > 0 && (
                <div className="quiet-accordion">
                  <button
                    type="button"
                    className="quiet-accordion-trigger"
                    aria-expanded={mythsOpen}
                    onClick={() => setMythsOpen((v) => !v)}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: 'var(--gold)',
                      }}
                    >
                      <ShieldX size={13} />
                      <span>
                        {t.clinicalSections.commonMyths} ({clinicalCopy.commonMyths.length})
                      </span>
                    </span>
                    {mythsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {mythsOpen && (
                    <div className="quiet-accordion-body">
                      <div className="myth-list">
                        {clinicalCopy.commonMyths.map((item, i) => (
                          <div key={i} className="myth-card">
                            <div className="myth-wrong">
                              <span className="myth-marker">✘</span>
                              <span>
                                {t.clinicalSections.mythLabel}: {item.myth}
                              </span>
                            </div>
                            <div className="myth-right">
                              <span className="myth-marker good">✔</span>
                              <span>
                                {t.clinicalSections.realityLabel}: {item.reality}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <ScienceBasisDrawer organ={organ} lang={lang} />

              <div className="quiet-accordion">
                <button
                  type="button"
                  className="quiet-accordion-trigger"
                  aria-expanded={notesOpen}
                  onClick={() => setNotesOpen((v) => !v)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ArrowRight size={13} />
                    <span>
                      {t.causalSectionLabels.notesDrawerToggle}
                      {notes.length > 0 ? ` (${notes.length})` : ''}
                    </span>
                  </span>
                  {notesOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {notesOpen && (
                  <div className="quiet-accordion-body">
                    <LocalNotesCard
                      t={t}
                      online={online}
                      notes={notes}
                      onSaveNote={onSaveNote}
                      onDeleteNote={onDeleteNote}
                      onApplyParams={onApplyNoteParams}
                    />
                  </div>
                )}
              </div>

              <div className="disclaimer-box">
                <div>{t.clinicalSections.disclaimer}</div>
                <div style={{ marginTop: 5 }}>{organCopy.references}</div>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
};
