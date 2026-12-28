import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AiSettingsModal } from './components/AiSettingsModal';
import { BodyAtlasHome } from './components/BodyAtlasHome';
import { ControlPanel } from './components/ControlPanel';
import { Header, type AppView } from './components/Header';
import { OrganViewport, type AlveolusFocusParam } from './components/OrganViewport';
import { SelectionExplainer } from './components/SelectionExplainer';
import {
  DEFAULT_AIRWAY_PARAMS,
  simulateAirway,
  type AirwayIntervention,
  type AirwayParams,
} from './engines/airway';
import {
  DEFAULT_ALVEOLUS_PARAMS,
  simulateAlveolus,
  type AlveolusParams,
} from './engines/alveolus';
import {
  DEFAULT_BRAIN_PARAMS,
  simulateBrain,
  type BrainParams,
} from './engines/brain';
import {
  DEFAULT_IMMUNE_PARAMS,
  simulateImmune,
  type ImmuneParams,
} from './engines/immune';
import {
  DEFAULT_EAR_PARAMS,
  simulateEar,
  type EarParams,
  type EpleyStage,
} from './engines/ear';
import {
  DEFAULT_EYE_PARAMS,
  simulateEye,
  type EyeParams,
} from './engines/eye';
import {
  DEFAULT_HEART_PARAMS,
  simulateHeart,
  type HeartParams,
} from './engines/heart';
import {
  DEFAULT_LIVER_PARAMS,
  simulateLiver,
  type LiverParams,
} from './engines/liver';
import {
  DEFAULT_NEPHRON_PARAMS,
  simulateNephron,
  type NephronParams,
} from './engines/nephron';
import {
  DEFAULT_SKIN_PARAMS,
  simulateSkin,
  type SkinParams,
} from './engines/skin';
import {
  DEFAULT_STOMACH_PARAMS,
  simulateStomach,
  type StomachParams,
  type StomachPosture,
} from './engines/stomach';
import {
  DEFAULT_VEIN_PARAMS,
  simulateVein,
  type VeinParams,
} from './engines/vein';
import {
  DEFAULT_SPINE_PARAMS,
  simulateSpine,
  type SpineParams,
} from './engines/spine';
import {
  DEFAULT_THYROID_PARAMS,
  simulateThyroid,
  type ThyroidParams,
} from './engines/thyroid';
import {
  DEFAULT_TOOTH_PARAMS,
  simulateTooth,
  type ToothParams,
} from './engines/tooth';
import {
  DEFAULT_GALLBLADDER_PARAMS,
  simulateGallbladder,
  type GallbladderParams,
} from './engines/gallbladder';
import {
  DEFAULT_TUMOR_PARAMS,
  simulateTumor,
  type TumorParams,
} from './engines/tumor';
import {
  DEFAULT_PANCREAS_PARAMS,
  simulatePancreas,
  type PancreasParams,
} from './engines/pancreas';
import {
  DEFAULT_PELVIS_MALE_PARAMS,
  simulatePelvisMale,
  type PelvisMaleParams,
} from './engines/pelvisMale';
import {
  DEFAULT_PELVIS_FEMALE_PARAMS,
  simulatePelvisFemale,
  type PelvisFemaleParams,
} from './engines/pelvisFemale';
import { TRANSLATIONS, type Lang, type OrganId } from './i18n/translations';
import {
  createNote,
  fetchNotes,
  probeLocalAssistant,
  removeNote,
  triggerBlenderRebuild,
  type LocalAssistantStatus,
  type StudyNote,
} from './services/localAssistant';

const POSTURE_TO_CODE: Record<StomachPosture, number> = {
  upright: 0,
  left_side: 1,
  flat_right: 2,
};

const AIRWAY_ACTION_TO_CODE: Record<AirwayIntervention, number> = {
  none: 0,
  encourage_cough: 1,
  drink_water_slap: 2,
  heimlich_thrust: 3,
};

function decodeAirwayIntervention(val: unknown): AirwayIntervention {
  if (
    val === 'none' ||
    val === 'encourage_cough' ||
    val === 'drink_water_slap' ||
    val === 'heimlich_thrust'
  ) {
    return val;
  }
  if (val === 1) return 'encourage_cough';
  if (val === 2) return 'drink_water_slap';
  if (val === 3) return 'heimlich_thrust';
  return 'none';
}

function decodePosture(val: unknown): StomachPosture {
  if (val === 'upright' || val === 'left_side' || val === 'flat_right') return val;
  if (val === 1) return 'left_side';
  if (val === 2) return 'flat_right';
  return 'upright';
}

export const App: React.FC = () => {
  const [lang, setLang] = useState<Lang>('zh');
  // Default to Style A Warm Paper Light Theme (#F6F5F0 + Pine Ink Green); toggleable via header
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Concept 1 Classic Wall-Chart Atlas as default landing homepage
  const [view, setView] = useState<AppView>('atlas');
  const [selectedAtlasOrgan, setSelectedAtlasOrgan] = useState<OrganId>('heart');
  const [organ, setOrgan] = useState<OrganId>('heart');

  // Unified 5-step causal walkthrough state across all 9 organs (0..3 = mechanism+cause+evidence, 4 = Step 05 Outcome)
  const [guidedStep, setGuidedStep] = useState<number>(0);
  const [alveolusFocusParam, setAlveolusFocusParam] = useState<AlveolusFocusParam | null>(null);

  // Inner Ear Epley 4-step cascade + one-shot head-turn pulse
  const [epleyPlaying, setEpleyPlaying] = useState(false);
  const [earTurnPulseId, setEarTurnPulseId] = useState(0);

  // Floating AI Selection Explainer & API Config Modal
  const [aiOpenNonce, setAiOpenNonce] = useState(0);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);

  const [alveolusParams, setAlveolusParams] = useState<AlveolusParams>(DEFAULT_ALVEOLUS_PARAMS);
  const [nephronParams, setNephronParams] = useState<NephronParams>(DEFAULT_NEPHRON_PARAMS);
  const [stomachParams, setStomachParams] = useState<StomachParams>(DEFAULT_STOMACH_PARAMS);
  const [heartParams, setHeartParams] = useState<HeartParams>(DEFAULT_HEART_PARAMS);
  const [skinParams, setSkinParams] = useState<SkinParams>(DEFAULT_SKIN_PARAMS);
  const [earParams, setEarParams] = useState<EarParams>(DEFAULT_EAR_PARAMS);
  const [eyeParams, setEyeParams] = useState<EyeParams>(DEFAULT_EYE_PARAMS);
  const [liverParams, setLiverParams] = useState<LiverParams>(DEFAULT_LIVER_PARAMS);
  const [brainParams, setBrainParams] = useState<BrainParams>(DEFAULT_BRAIN_PARAMS);
  const [immuneParams, setImmuneParams] = useState<ImmuneParams>(DEFAULT_IMMUNE_PARAMS);
  const [airwayParams, setAirwayParams] = useState<AirwayParams>(DEFAULT_AIRWAY_PARAMS);
  const [veinParams, setVeinParams] = useState<VeinParams>(DEFAULT_VEIN_PARAMS);
  const [spineParams, setSpineParams] = useState<SpineParams>(DEFAULT_SPINE_PARAMS);
  const [thyroidParams, setThyroidParams] = useState<ThyroidParams>(DEFAULT_THYROID_PARAMS);
  const [toothParams, setToothParams] = useState<ToothParams>(DEFAULT_TOOTH_PARAMS);
  const [gallbladderParams, setGallbladderParams] = useState<GallbladderParams>(
    DEFAULT_GALLBLADDER_PARAMS
  );
  const [tumorParams, setTumorParams] = useState<TumorParams>(DEFAULT_TUMOR_PARAMS);
  const [pancreasParams, setPancreasParams] = useState<PancreasParams>(DEFAULT_PANCREAS_PARAMS);
  const [pelvisMaleParams, setPelvisMaleParams] = useState<PelvisMaleParams>(
    DEFAULT_PELVIS_MALE_PARAMS
  );
  const [pelvisFemaleParams, setPelvisFemaleParams] = useState<PelvisFemaleParams>(
    DEFAULT_PELVIS_FEMALE_PARAMS
  );

  const [assistant, setAssistant] = useState<LocalAssistantStatus>({
    online: false,
    blenderAvailable: false,
  });
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [rebuilding, setRebuilding] = useState(false);
  const [modelVersion, setModelVersion] = useState(() => Date.now());

  const t = TRANSLATIONS[lang];

  const stopEpley = useCallback(() => {
    setEpleyPlaying(false);
  }, []);

  const handleManualAlveolus = useCallback(
    (next: AlveolusParams) => {
      stopEpley();
      setAlveolusParams(next);
    },
    [stopEpley]
  );
  const handleManualNephron = useCallback(
    (next: NephronParams) => {
      stopEpley();
      setNephronParams(next);
    },
    [stopEpley]
  );
  const handleManualStomach = useCallback(
    (next: StomachParams) => {
      stopEpley();
      setStomachParams(next);
    },
    [stopEpley]
  );
  const handleManualHeart = useCallback(
    (next: HeartParams) => {
      stopEpley();
      setHeartParams(next);
    },
    [stopEpley]
  );
  const handleManualSkin = useCallback(
    (next: SkinParams) => {
      stopEpley();
      setSkinParams(next);
    },
    [stopEpley]
  );
  const handleManualEar = useCallback(
    (next: EarParams) => {
      stopEpley();
      setEarParams(next);
    },
    [stopEpley]
  );
  const handleManualEye = useCallback(
    (next: EyeParams) => {
      stopEpley();
      setEyeParams(next);
    },
    [stopEpley]
  );
  const handleManualLiver = useCallback(
    (next: LiverParams) => {
      stopEpley();
      setLiverParams(next);
    },
    [stopEpley]
  );
  const handleManualBrain = useCallback(
    (next: BrainParams) => {
      stopEpley();
      setBrainParams(next);
    },
    [stopEpley]
  );
  const handleManualImmune = useCallback(
    (next: ImmuneParams) => {
      stopEpley();
      setImmuneParams(next);
    },
    [stopEpley]
  );
  const handleManualAirway = useCallback(
    (next: AirwayParams) => {
      stopEpley();
      setAirwayParams(next);
    },
    [stopEpley]
  );
  const handleManualVein = useCallback(
    (next: VeinParams) => {
      stopEpley();
      setVeinParams(next);
    },
    [stopEpley]
  );
  const handleManualSpine = useCallback(
    (next: SpineParams) => {
      stopEpley();
      setSpineParams(next);
    },
    [stopEpley]
  );
  const handleManualThyroid = useCallback(
    (next: ThyroidParams) => {
      stopEpley();
      setThyroidParams(next);
    },
    [stopEpley]
  );
  const handleManualTooth = useCallback(
    (next: ToothParams) => {
      stopEpley();
      setToothParams(next);
    },
    [stopEpley]
  );
  const handleManualGallbladder = useCallback(
    (next: GallbladderParams) => {
      stopEpley();
      setGallbladderParams(next);
    },
    [stopEpley]
  );
  const handleManualTumor = useCallback(
    (next: TumorParams) => {
      stopEpley();
      setTumorParams(next);
    },
    [stopEpley]
  );
  const handleManualPancreas = useCallback(
    (next: PancreasParams) => {
      stopEpley();
      setPancreasParams(next);
    },
    [stopEpley]
  );
  const handleManualPelvisMale = useCallback(
    (next: PelvisMaleParams) => {
      stopEpley();
      setPelvisMaleParams(next);
    },
    [stopEpley]
  );
  const handleManualPelvisFemale = useCallback(
    (next: PelvisFemaleParams) => {
      stopEpley();
      setPelvisFemaleParams(next);
    },
    [stopEpley]
  );

  // One-click 4-Step Epley Sequence Cascade inside Inner Ear Step 04
  useEffect(() => {
    if (!epleyPlaying || organ !== 'ear' || view !== 'organ') return;
    let stage: EpleyStage = 1;
    setEarParams((prev) => ({
      ...prev,
      otolithBurden: Math.max(prev.otolithBurden, 75),
      epleyStage: 1,
    }));
    const timer = window.setInterval(() => {
      if (stage >= 4) {
        setEpleyPlaying(false);
        return;
      }
      stage = (stage + 1) as EpleyStage;
      setEarParams((prev) => ({
        ...prev,
        otolithBurden: Math.max(prev.otolithBurden, 75),
        epleyStage: stage,
      }));
      if (stage >= 4) {
        window.setTimeout(() => setEpleyPlaying(false), 1200);
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [epleyPlaying, organ, view]);

  const handleTriggerEarTurnPulse = useCallback(() => {
    setEpleyPlaying(false);
    setEarTurnPulseId((id) => id + 1);
  }, []);

  const handlePlayEpleySequence = useCallback(() => {
    setGuidedStep(3);
    setEpleyPlaying((prev) => !prev);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title =
      lang === 'zh' ? 'NH MNK · 基础医学机制与常识图谱' : 'NH MNK · Medical Normal Knowledge';
  }, [lang]);

  // Probe optional local Python assistant (Mode 3 dual-mode architecture)
  useEffect(() => {
    let active = true;
    probeLocalAssistant().then((status) => {
      if (active) setAssistant(status);
    });
    return () => {
      active = false;
    };
  }, []);

  // Load notes from SQLite (if local assistant online) or browser localStorage
  useEffect(() => {
    let active = true;
    fetchNotes(organ, assistant.online).then((list) => {
      if (active) setNotes(list);
    });
    return () => {
      active = false;
    };
  }, [organ, assistant.online]);

  const alveolusOut = useMemo(() => simulateAlveolus(alveolusParams), [alveolusParams]);
  const nephronOut = useMemo(() => simulateNephron(nephronParams), [nephronParams]);
  const stomachOut = useMemo(() => simulateStomach(stomachParams), [stomachParams]);
  const heartOut = useMemo(() => simulateHeart(heartParams), [heartParams]);
  const skinOut = useMemo(() => simulateSkin(skinParams), [skinParams]);
  const earOut = useMemo(() => simulateEar(earParams), [earParams]);
  const eyeOut = useMemo(() => simulateEye(eyeParams), [eyeParams]);
  const liverOut = useMemo(() => simulateLiver(liverParams), [liverParams]);
  const brainOut = useMemo(() => simulateBrain(brainParams), [brainParams]);
  const immuneOut = useMemo(() => simulateImmune(immuneParams), [immuneParams]);
  const airwayOut = useMemo(() => simulateAirway(airwayParams), [airwayParams]);
  const veinOut = useMemo(() => simulateVein(veinParams), [veinParams]);
  const spineOut = useMemo(() => simulateSpine(spineParams), [spineParams]);
  const thyroidOut = useMemo(() => simulateThyroid(thyroidParams), [thyroidParams]);
  const toothOut = useMemo(() => simulateTooth(toothParams), [toothParams]);
  const gallbladderOut = useMemo(
    () => simulateGallbladder(gallbladderParams),
    [gallbladderParams]
  );
  const tumorOut = useMemo(() => simulateTumor(tumorParams), [tumorParams]);
  const pancreasOut = useMemo(() => simulatePancreas(pancreasParams), [pancreasParams]);
  const pelvisMaleOut = useMemo(
    () => simulatePelvisMale(pelvisMaleParams),
    [pelvisMaleParams]
  );
  const pelvisFemaleOut = useMemo(
    () => simulatePelvisFemale(pelvisFemaleParams),
    [pelvisFemaleParams]
  );

  const handleSelectOrgan = useCallback(
    (nextOrgan: OrganId) => {
      stopEpley();
      setOrgan(nextOrgan);
      setSelectedAtlasOrgan(nextOrgan);
      setGuidedStep(0);
      setAlveolusFocusParam(null);
      setView('organ');
    },
    [stopEpley]
  );

  const handleBackToAtlas = useCallback(() => {
    stopEpley();
    setSelectedAtlasOrgan(organ);
    setAlveolusFocusParam(null);
    setView('atlas');
  }, [organ, stopEpley]);

  const handleChangeGuidedStep = useCallback(
    (step: number) => {
      stopEpley();
      setGuidedStep(step);
    },
    [stopEpley]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Apply Clinical Challenge verifyParams directly to the 3D organ & jump camera to proof step
  const handleApplyChallenge = useCallback(
    (verifyParams: Record<string, number | string | boolean>, stepIndex: number) => {
      stopEpley();
      const num = (k: string, fallback: number) =>
        typeof verifyParams[k] === 'number' ? (verifyParams[k] as number) : fallback;

      if (organ === 'alveolus') {
        setAlveolusParams((prev) => ({
          ventilation: num('ventilation', prev.ventilation),
          membraneThickness: num('membraneThickness', prev.membraneThickness),
          bloodFlow: num('bloodFlow', prev.bloodFlow),
          inspiredO2Pct: num('inspiredO2Pct', prev.inspiredO2Pct),
        }));
      } else if (organ === 'nephron') {
        setNephronParams((prev) => ({
          bloodGlucose: num('bloodGlucose', prev.bloodGlucose),
          glomerularPressure: num('glomerularPressure', prev.glomerularPressure),
          oncoticPressure: num('oncoticPressure', prev.oncoticPressure),
        }));
      } else if (organ === 'stomach') {
        setStomachParams((prev) => ({
          acidLoad: num('acidLoad', prev.acidLoad),
          lesTone: num('lesTone', prev.lesTone),
          mucosaBarrier: num('mucosaBarrier', prev.mucosaBarrier),
          posture:
            verifyParams.posture !== undefined ? decodePosture(verifyParams.posture) : prev.posture,
        }));
      } else if (organ === 'heart') {
        setHeartParams((prev) => ({
          heartRate: num('heartRate', prev.heartRate),
          plaqueStenosisPct: num('plaqueStenosisPct', prev.plaqueStenosisPct),
          systolicBp: num('systolicBp', prev.systolicBp),
          diastolicBp: num('diastolicBp', prev.diastolicBp),
        }));
      } else if (organ === 'skin') {
        setSkinParams((prev) => ({
          setPointC: num('setPointC', prev.setPointC),
          coreTempC: num('coreTempC', prev.coreTempC),
          ambientTempC: num('ambientTempC', prev.ambientTempC),
          humidityPct: num('humidityPct', prev.humidityPct),
        }));
      } else if (organ === 'ear') {
        const rawStage = num('epleyStage', earParams.epleyStage);
        const safeStage = ([0, 1, 2, 3, 4].includes(rawStage) ? rawStage : 0) as EpleyStage;
        setEarParams((prev) => ({
          otolithBurden: num('otolithBurden', prev.otolithBurden),
          headPitchDeg: num('headPitchDeg', prev.headPitchDeg),
          headTurnSpeed: num('headTurnSpeed', prev.headTurnSpeed),
          epleyStage: safeStage,
        }));
      } else if (organ === 'eye') {
        setEyeParams((prev) => ({
          ambientLightPct: num('ambientLightPct', prev.ambientLightPct),
          angleWidthDeg: num('angleWidthDeg', prev.angleWidthDeg),
          aqueousProduction: num('aqueousProduction', prev.aqueousProduction),
        }));
      } else if (organ === 'liver') {
        setLiverParams((prev) => ({
          alcoholUnits: num('alcoholUnits', prev.alcoholUnits),
          aldh2Deficient:
            typeof verifyParams.aldh2Deficient === 'boolean'
              ? verifyParams.aldh2Deficient
              : prev.aldh2Deficient,
          acetaminophenMg: num('acetaminophenMg', prev.acetaminophenMg),
          fastingHours: num('fastingHours', prev.fastingHours),
        }));
      } else if (organ === 'brain') {
        setBrainParams((prev) => ({
          hematomaMl: num('hematomaMl', prev.hematomaMl),
          bleedRateMlPerHr: num('bleedRateMlPerHr', prev.bleedRateMlPerHr),
          headElevationDeg: num('headElevationDeg', prev.headElevationDeg),
        }));
      } else if (organ === 'immune') {
        setImmuneParams((prev) => ({
          allergenLoad: num('allergenLoad', prev.allergenLoad),
          minutesElapsed: num('minutesElapsed', prev.minutesElapsed),
          epinephrineDoseMg: num('epinephrineDoseMg', prev.epinephrineDoseMg),
        }));
      } else if (organ === 'airway') {
        setAirwayParams((prev) => ({
          swallowPhasePct: num('swallowPhasePct', prev.swallowPhasePct),
          obstructionPct: num('obstructionPct', prev.obstructionPct),
          intervention:
            verifyParams.intervention !== undefined
              ? decodeAirwayIntervention(verifyParams.intervention)
              : prev.intervention,
          thrustForcePct: num('thrustForcePct', prev.thrustForcePct),
        }));
      } else if (organ === 'vein') {
        setVeinParams((prev) => ({
          sittingHours: num('sittingHours', prev.sittingHours),
          anklePumpPerHr: num('anklePumpPerHr', prev.anklePumpPerHr),
          calfMassageForce: num('calfMassageForce', prev.calfMassageForce),
        }));
      } else if (organ === 'spine') {
        setSpineParams((prev) => ({
          lumbarFlexionDeg: num('lumbarFlexionDeg', prev.lumbarFlexionDeg),
          loadAndHoldKg: num('loadAndHoldKg', prev.loadAndHoldKg),
          hipHingeAndBreakPct: num('hipHingeAndBreakPct', prev.hipHingeAndBreakPct),
        }));
      } else if (organ === 'thyroid') {
        setThyroidParams((prev) => ({
          follicleDrivePct: num('follicleDrivePct', prev.follicleDrivePct),
          iodineSupplyPct: num('iodineSupplyPct', prev.iodineSupplyPct),
          sympatheticStressPct: num('sympatheticStressPct', prev.sympatheticStressPct),
        }));
      } else if (organ === 'tooth') {
        setToothParams((prev) => ({
          sugarExposureFreq: num('sugarExposureFreq', prev.sugarExposureFreq),
          flossFluoridePct: num('flossFluoridePct', prev.flossFluoridePct),
          thermalStimulus: num('thermalStimulus', prev.thermalStimulus),
        }));
      } else if (organ === 'gallbladder') {
        setGallbladderParams((prev) => ({
          fastingHours: num('fastingHours', prev.fastingHours),
          mealFatGrams: num('mealFatGrams', prev.mealFatGrams),
          stoneBurdenPct: num('stoneBurdenPct', prev.stoneBurdenPct),
        }));
      } else if (organ === 'tumor') {
        setTumorParams((prev) => ({
          mutationLoadPct: num('mutationLoadPct', prev.mutationLoadPct),
          mmpInvasionPct: num('mmpInvasionPct', prev.mmpInvasionPct),
          pdl1EscapePct: num('pdl1EscapePct', prev.pdl1EscapePct),
        }));
      } else if (organ === 'pancreas') {
        setPancreasParams((prev) => ({
          mealGlycemicLoad: num('mealGlycemicLoad', prev.mealGlycemicLoad),
          insulinSensitivityPct: num('insulinSensitivityPct', prev.insulinSensitivityPct),
          bingeFatAlcoholPct: num('bingeFatAlcoholPct', prev.bingeFatAlcoholPct),
        }));
      } else if (organ === 'pelvis_male') {
        setPelvisMaleParams((prev) => ({
          torsionAngleDeg: num('torsionAngleDeg', prev.torsionAngleDeg),
          elapsedHours: num('elapsedHours', prev.elapsedHours),
          bellClapperLaxity: num('bellClapperLaxity', prev.bellClapperLaxity),
        }));
      } else if (organ === 'pelvis_female') {
        setPelvisFemaleParams((prev) => ({
          cycleDay: num('cycleDay', prev.cycleDay),
          intraAbdominalImpact: num('intraAbdominalImpact', prev.intraAbdominalImpact),
          delayHours: num('delayHours', prev.delayHours),
        }));
      }
      setGuidedStep(Math.max(0, Math.min(4, stepIndex)));
    },
    [organ, earParams.epleyStage, stopEpley]
  );

  const handleSaveNote = useCallback(
    async (text: string) => {
      const paramsSnapshot: Record<string, number> =
        organ === 'alveolus'
          ? { ...alveolusParams }
          : organ === 'nephron'
            ? { ...nephronParams }
            : organ === 'stomach'
              ? {
                  acidLoad: stomachParams.acidLoad,
                  lesTone: stomachParams.lesTone,
                  mucosaBarrier: stomachParams.mucosaBarrier,
                  postureCode: POSTURE_TO_CODE[stomachParams.posture],
                }
              : organ === 'heart'
                ? { ...heartParams }
                : organ === 'skin'
                  ? { ...skinParams }
                  : organ === 'ear'
                    ? { ...earParams }
                    : organ === 'eye'
                      ? { ...eyeParams }
                      : organ === 'liver'
                        ? {
                            alcoholUnits: liverParams.alcoholUnits,
                            aldh2Deficient: liverParams.aldh2Deficient ? 1 : 0,
                            acetaminophenMg: liverParams.acetaminophenMg,
                            fastingHours: liverParams.fastingHours,
                          }
                        : organ === 'brain'
                          ? { ...brainParams }
                          : organ === 'immune'
                            ? { ...immuneParams }
                          : organ === 'airway'
                            ? {
                                swallowPhasePct: airwayParams.swallowPhasePct,
                                obstructionPct: airwayParams.obstructionPct,
                                interventionCode: AIRWAY_ACTION_TO_CODE[airwayParams.intervention],
                                thrustForcePct: airwayParams.thrustForcePct,
                              }
                          : organ === 'vein'
                            ? { ...veinParams }
                            : organ === 'spine'
                              ? { ...spineParams }
                              : organ === 'thyroid'
                                ? { ...thyroidParams }
                                : organ === 'tooth'
                                  ? { ...toothParams }
                                : organ === 'gallbladder'
                                  ? { ...gallbladderParams }
                                : organ === 'tumor'
                                  ? { ...tumorParams }
                                : organ === 'pancreas'
                                  ? { ...pancreasParams }
                                : organ === 'pelvis_male'
                                  ? { ...pelvisMaleParams }
                                  : { ...pelvisFemaleParams };
      const saved = await createNote(organ, text, paramsSnapshot, assistant.online);
      setNotes((prev) => [saved, ...prev]);
    },
    [
      organ,
      alveolusParams,
      nephronParams,
      stomachParams,
      heartParams,
      skinParams,
      earParams,
      eyeParams,
      liverParams,
      brainParams,
      immuneParams,
      airwayParams,
      veinParams,
      spineParams,
      thyroidParams,
      toothParams,
      gallbladderParams,
      tumorParams,
      pancreasParams,
      pelvisMaleParams,
      pelvisFemaleParams,
      assistant.online,
    ]
  );

  const handleDeleteNote = useCallback(
    async (id: string) => {
      await removeNote(id, assistant.online);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    },
    [assistant.online]
  );

  const handleApplyNoteParams = useCallback(
    (params: Record<string, number>) => {
      stopEpley();
      if (organ === 'alveolus') {
        setAlveolusParams({
          ventilation: params.ventilation ?? DEFAULT_ALVEOLUS_PARAMS.ventilation,
          membraneThickness: params.membraneThickness ?? DEFAULT_ALVEOLUS_PARAMS.membraneThickness,
          bloodFlow: params.bloodFlow ?? DEFAULT_ALVEOLUS_PARAMS.bloodFlow,
          inspiredO2Pct: params.inspiredO2Pct ?? DEFAULT_ALVEOLUS_PARAMS.inspiredO2Pct,
        });
      } else if (organ === 'nephron') {
        setNephronParams({
          bloodGlucose: params.bloodGlucose ?? DEFAULT_NEPHRON_PARAMS.bloodGlucose,
          glomerularPressure:
            params.glomerularPressure ?? DEFAULT_NEPHRON_PARAMS.glomerularPressure,
          oncoticPressure: params.oncoticPressure ?? DEFAULT_NEPHRON_PARAMS.oncoticPressure,
        });
      } else if (organ === 'stomach') {
        setStomachParams({
          acidLoad: params.acidLoad ?? DEFAULT_STOMACH_PARAMS.acidLoad,
          lesTone: params.lesTone ?? DEFAULT_STOMACH_PARAMS.lesTone,
          mucosaBarrier: params.mucosaBarrier ?? DEFAULT_STOMACH_PARAMS.mucosaBarrier,
          posture: decodePosture(
            (params as Record<string, unknown>).posture ?? params.postureCode
          ),
        });
      } else if (organ === 'heart') {
        setHeartParams({
          heartRate: params.heartRate ?? DEFAULT_HEART_PARAMS.heartRate,
          plaqueStenosisPct: params.plaqueStenosisPct ?? DEFAULT_HEART_PARAMS.plaqueStenosisPct,
          systolicBp: params.systolicBp ?? DEFAULT_HEART_PARAMS.systolicBp,
          diastolicBp: params.diastolicBp ?? DEFAULT_HEART_PARAMS.diastolicBp,
        });
      } else if (organ === 'skin') {
        setSkinParams({
          setPointC: params.setPointC ?? DEFAULT_SKIN_PARAMS.setPointC,
          coreTempC: params.coreTempC ?? DEFAULT_SKIN_PARAMS.coreTempC,
          ambientTempC: params.ambientTempC ?? DEFAULT_SKIN_PARAMS.ambientTempC,
          humidityPct: params.humidityPct ?? DEFAULT_SKIN_PARAMS.humidityPct,
        });
      } else if (organ === 'ear') {
        const rawStage = params.epleyStage ?? DEFAULT_EAR_PARAMS.epleyStage;
        const safeStage = ([0, 1, 2, 3, 4].includes(rawStage) ? rawStage : 0) as EpleyStage;
        setEarParams({
          otolithBurden: params.otolithBurden ?? DEFAULT_EAR_PARAMS.otolithBurden,
          headPitchDeg: params.headPitchDeg ?? DEFAULT_EAR_PARAMS.headPitchDeg,
          headTurnSpeed: params.headTurnSpeed ?? DEFAULT_EAR_PARAMS.headTurnSpeed,
          epleyStage: safeStage,
        });
      } else if (organ === 'eye') {
        setEyeParams({
          ambientLightPct: params.ambientLightPct ?? DEFAULT_EYE_PARAMS.ambientLightPct,
          angleWidthDeg: params.angleWidthDeg ?? DEFAULT_EYE_PARAMS.angleWidthDeg,
          aqueousProduction: params.aqueousProduction ?? DEFAULT_EYE_PARAMS.aqueousProduction,
        });
      } else if (organ === 'liver') {
        setLiverParams({
          alcoholUnits: params.alcoholUnits ?? DEFAULT_LIVER_PARAMS.alcoholUnits,
          aldh2Deficient: Boolean(params.aldh2Deficient),
          acetaminophenMg: params.acetaminophenMg ?? DEFAULT_LIVER_PARAMS.acetaminophenMg,
          fastingHours: params.fastingHours ?? DEFAULT_LIVER_PARAMS.fastingHours,
        });
      } else if (organ === 'brain') {
        setBrainParams({
          hematomaMl: params.hematomaMl ?? DEFAULT_BRAIN_PARAMS.hematomaMl,
          bleedRateMlPerHr: params.bleedRateMlPerHr ?? DEFAULT_BRAIN_PARAMS.bleedRateMlPerHr,
          headElevationDeg: params.headElevationDeg ?? DEFAULT_BRAIN_PARAMS.headElevationDeg,
        });
      } else if (organ === 'immune') {
        setImmuneParams({
          allergenLoad: params.allergenLoad ?? DEFAULT_IMMUNE_PARAMS.allergenLoad,
          minutesElapsed: params.minutesElapsed ?? DEFAULT_IMMUNE_PARAMS.minutesElapsed,
          epinephrineDoseMg: params.epinephrineDoseMg ?? DEFAULT_IMMUNE_PARAMS.epinephrineDoseMg,
        });
      } else if (organ === 'airway') {
        setAirwayParams({
          swallowPhasePct: params.swallowPhasePct ?? DEFAULT_AIRWAY_PARAMS.swallowPhasePct,
          obstructionPct: params.obstructionPct ?? DEFAULT_AIRWAY_PARAMS.obstructionPct,
          intervention: decodeAirwayIntervention(
            (params as Record<string, unknown>).intervention ?? params.interventionCode
          ),
          thrustForcePct: params.thrustForcePct ?? DEFAULT_AIRWAY_PARAMS.thrustForcePct,
        });
      } else if (organ === 'vein') {
        setVeinParams({
          sittingHours: params.sittingHours ?? DEFAULT_VEIN_PARAMS.sittingHours,
          anklePumpPerHr: params.anklePumpPerHr ?? DEFAULT_VEIN_PARAMS.anklePumpPerHr,
          calfMassageForce: params.calfMassageForce ?? DEFAULT_VEIN_PARAMS.calfMassageForce,
        });
      } else if (organ === 'spine') {
        setSpineParams({
          lumbarFlexionDeg: params.lumbarFlexionDeg ?? DEFAULT_SPINE_PARAMS.lumbarFlexionDeg,
          loadAndHoldKg: params.loadAndHoldKg ?? DEFAULT_SPINE_PARAMS.loadAndHoldKg,
          hipHingeAndBreakPct:
            params.hipHingeAndBreakPct ?? DEFAULT_SPINE_PARAMS.hipHingeAndBreakPct,
        });
      } else if (organ === 'thyroid') {
        setThyroidParams({
          follicleDrivePct: params.follicleDrivePct ?? DEFAULT_THYROID_PARAMS.follicleDrivePct,
          iodineSupplyPct: params.iodineSupplyPct ?? DEFAULT_THYROID_PARAMS.iodineSupplyPct,
          sympatheticStressPct:
            params.sympatheticStressPct ?? DEFAULT_THYROID_PARAMS.sympatheticStressPct,
        });
      } else if (organ === 'tooth') {
        setToothParams({
          sugarExposureFreq: params.sugarExposureFreq ?? DEFAULT_TOOTH_PARAMS.sugarExposureFreq,
          flossFluoridePct: params.flossFluoridePct ?? DEFAULT_TOOTH_PARAMS.flossFluoridePct,
          thermalStimulus: params.thermalStimulus ?? DEFAULT_TOOTH_PARAMS.thermalStimulus,
        });
      } else if (organ === 'gallbladder') {
        setGallbladderParams({
          fastingHours: params.fastingHours ?? DEFAULT_GALLBLADDER_PARAMS.fastingHours,
          mealFatGrams: params.mealFatGrams ?? DEFAULT_GALLBLADDER_PARAMS.mealFatGrams,
          stoneBurdenPct: params.stoneBurdenPct ?? DEFAULT_GALLBLADDER_PARAMS.stoneBurdenPct,
        });
      } else if (organ === 'tumor') {
        setTumorParams({
          mutationLoadPct: params.mutationLoadPct ?? DEFAULT_TUMOR_PARAMS.mutationLoadPct,
          mmpInvasionPct: params.mmpInvasionPct ?? DEFAULT_TUMOR_PARAMS.mmpInvasionPct,
          pdl1EscapePct: params.pdl1EscapePct ?? DEFAULT_TUMOR_PARAMS.pdl1EscapePct,
        });
      } else if (organ === 'pancreas') {
        setPancreasParams({
          mealGlycemicLoad: params.mealGlycemicLoad ?? DEFAULT_PANCREAS_PARAMS.mealGlycemicLoad,
          insulinSensitivityPct:
            params.insulinSensitivityPct ?? DEFAULT_PANCREAS_PARAMS.insulinSensitivityPct,
          bingeFatAlcoholPct:
            params.bingeFatAlcoholPct ?? DEFAULT_PANCREAS_PARAMS.bingeFatAlcoholPct,
        });
      } else if (organ === 'pelvis_male') {
        setPelvisMaleParams({
          torsionAngleDeg: params.torsionAngleDeg ?? DEFAULT_PELVIS_MALE_PARAMS.torsionAngleDeg,
          elapsedHours: params.elapsedHours ?? DEFAULT_PELVIS_MALE_PARAMS.elapsedHours,
          bellClapperLaxity:
            params.bellClapperLaxity ?? DEFAULT_PELVIS_MALE_PARAMS.bellClapperLaxity,
        });
      } else {
        setPelvisFemaleParams({
          cycleDay: params.cycleDay ?? DEFAULT_PELVIS_FEMALE_PARAMS.cycleDay,
          intraAbdominalImpact:
            params.intraAbdominalImpact ?? DEFAULT_PELVIS_FEMALE_PARAMS.intraAbdominalImpact,
          delayHours: params.delayHours ?? DEFAULT_PELVIS_FEMALE_PARAMS.delayHours,
        });
      }
      setGuidedStep(4);
    },
    [organ, stopEpley]
  );

  const handleRebuildModel = useCallback(async () => {
    if (rebuilding) return;
    setRebuilding(true);
    try {
      const res = await triggerBlenderRebuild(organ);
      if (res.ok) {
        setModelVersion((v) => v + 1);
      }
    } finally {
      setRebuilding(false);
    }
  }, [organ, rebuilding]);

  const activeOrgan = view === 'atlas' ? selectedAtlasOrgan : organ;
  const activeStepTitle =
    view === 'atlas'
      ? t.bodyAtlas.headerBadge
      : guidedStep < t.organs[organ].steps.length
        ? `${t.organs[organ].steps[guidedStep].step} · ${t.organs[organ].steps[guidedStep].title}`
        : `05 · ${t.alveolusFlow.outcomeTitle}`;

  return (
    <div className="app-shell">
      <Header
        t={t}
        lang={lang}
        view={view}
        organ={organ}
        theme={theme}
        assistant={assistant}
        rebuilding={rebuilding}
        onBackToAtlas={handleBackToAtlas}
        onSelectOrgan={handleSelectOrgan}
        onToggleLang={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
        onToggleTheme={handleToggleTheme}
        onRebuildModel={handleRebuildModel}
        onOpenAiExplainer={() => setAiOpenNonce((n) => n + 1)}
      />

      {view === 'atlas' ? (
        <BodyAtlasHome
          t={t}
          theme={theme}
          selectedOrgan={selectedAtlasOrgan}
          onSelectOrgan={setSelectedAtlasOrgan}
          onEnterOrgan={handleSelectOrgan}
        />
      ) : (
        <main className="workspace-main">
          <OrganViewport
            t={t}
            organ={organ}
            theme={theme}
            modelVersion={modelVersion}
            guidedStep={guidedStep}
            alveolusParams={alveolusParams}
            alveolusOut={alveolusOut}
            alveolusFocusParam={organ === 'alveolus' ? alveolusFocusParam : null}
            nephronParams={nephronParams}
            nephronOut={nephronOut}
            stomachParams={stomachParams}
            stomachOut={stomachOut}
            heartParams={heartParams}
            heartOut={heartOut}
            skinParams={skinParams}
            skinOut={skinOut}
            earParams={earParams}
            earOut={earOut}
            earTurnPulseId={earTurnPulseId}
            eyeParams={eyeParams}
            eyeOut={eyeOut}
            liverParams={liverParams}
            liverOut={liverOut}
            brainParams={brainParams}
            brainOut={brainOut}
            immuneParams={immuneParams}
            immuneOut={immuneOut}
            airwayParams={airwayParams}
            airwayOut={airwayOut}
            veinParams={veinParams}
            veinOut={veinOut}
            spineParams={spineParams}
            spineOut={spineOut}
            thyroidParams={thyroidParams}
            thyroidOut={thyroidOut}
            toothParams={toothParams}
            toothOut={toothOut}
            gallbladderParams={gallbladderParams}
            gallbladderOut={gallbladderOut}
            tumorParams={tumorParams}
            tumorOut={tumorOut}
            pancreasParams={pancreasParams}
            pancreasOut={pancreasOut}
            pelvisMaleParams={pelvisMaleParams}
            pelvisMaleOut={pelvisMaleOut}
            pelvisFemaleParams={pelvisFemaleParams}
            pelvisFemaleOut={pelvisFemaleOut}
          />

          <ControlPanel
            t={t}
            lang={lang}
            organ={organ}
            guidedStep={guidedStep}
            epleyPlaying={epleyPlaying}
            onPlayEpleySequence={handlePlayEpleySequence}
            onTriggerEarTurnPulse={handleTriggerEarTurnPulse}
            onChangeGuidedStep={handleChangeGuidedStep}
            onChangeAlveolusFocusParam={setAlveolusFocusParam}
            onApplyChallenge={handleApplyChallenge}
            alveolusParams={alveolusParams}
            alveolusOut={alveolusOut}
            onChangeAlveolus={handleManualAlveolus}
            nephronParams={nephronParams}
            nephronOut={nephronOut}
            onChangeNephron={handleManualNephron}
            stomachParams={stomachParams}
            stomachOut={stomachOut}
            onChangeStomach={handleManualStomach}
            heartParams={heartParams}
            heartOut={heartOut}
            onChangeHeart={handleManualHeart}
            skinParams={skinParams}
            skinOut={skinOut}
            onChangeSkin={handleManualSkin}
            earParams={earParams}
            earOut={earOut}
            onChangeEar={handleManualEar}
            eyeParams={eyeParams}
            eyeOut={eyeOut}
            onChangeEye={handleManualEye}
            liverParams={liverParams}
            liverOut={liverOut}
            onChangeLiver={handleManualLiver}
            brainParams={brainParams}
            brainOut={brainOut}
            immuneParams={immuneParams}
            immuneOut={immuneOut}
            onChangeImmune={handleManualImmune}
            airwayParams={airwayParams}
            airwayOut={airwayOut}
            onChangeBrain={handleManualBrain}
            onChangeAirway={handleManualAirway}
            veinParams={veinParams}
            veinOut={veinOut}
            onChangeVein={handleManualVein}
            spineParams={spineParams}
            spineOut={spineOut}
            onChangeSpine={handleManualSpine}
            thyroidParams={thyroidParams}
            thyroidOut={thyroidOut}
            toothParams={toothParams}
            toothOut={toothOut}
            gallbladderParams={gallbladderParams}
            gallbladderOut={gallbladderOut}
            onChangeThyroid={handleManualThyroid}
            onChangeTooth={handleManualTooth}
            onChangeGallbladder={handleManualGallbladder}
            tumorParams={tumorParams}
            tumorOut={tumorOut}
            onChangeTumor={handleManualTumor}
            pancreasParams={pancreasParams}
            pancreasOut={pancreasOut}
            onChangePancreas={handleManualPancreas}
            pelvisMaleParams={pelvisMaleParams}
            pelvisMaleOut={pelvisMaleOut}
            onChangePelvisMale={handleManualPelvisMale}
            pelvisFemaleParams={pelvisFemaleParams}
            pelvisFemaleOut={pelvisFemaleOut}
            onChangePelvisFemale={handleManualPelvisFemale}
            online={assistant.online}
            notes={notes}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
            onApplyNoteParams={handleApplyNoteParams}
          />
        </main>
      )}

      <SelectionExplainer
        t={t}
        lang={lang}
        organ={activeOrgan}
        stepTitle={activeStepTitle}
        online={assistant.online}
        externalOpenNonce={aiOpenNonce}
        onOpenSettings={() => setAiSettingsOpen(true)}
      />

      <AiSettingsModal
        open={aiSettingsOpen}
        lang={lang}
        online={assistant.online}
        onClose={() => setAiSettingsOpen(false)}
      />
    </div>
  );
};

export default App;
