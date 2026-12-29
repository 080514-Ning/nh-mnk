import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BodyAtlasHome } from './components/BodyAtlasHome';
import { Header, type AppView } from './components/Header';
import type { ActiveViewportProp, AlveolusFocusParam } from './components/OrganViewport';
import { ViewportErrorBoundary } from './components/ViewportErrorBoundary';
import type {
  PracticalFinderTab,
  PresetJumpOrigin,
} from './components/PracticalFinderModal';
import type { StoryboardDrawerTab } from './components/StoryboardDrawer';
import type { StoryboardSession } from './components/StoryboardHud';
import type { PresetParamsOverride } from './data/labIndicators';
import type {
  FishbonePropSpec,
  LifeChain,
  MythLab,
  MythStance,
  StoryboardParamMap,
} from './data/storyboards';

const OrganViewport = lazy(() =>
  import('./components/OrganViewport').then((m) => ({ default: m.OrganViewport }))
);
const ControlPanel = lazy(() =>
  import('./components/ControlPanel').then((m) => ({ default: m.ControlPanel }))
);
const PracticalFinderModal = lazy(() =>
  import('./components/PracticalFinderModal').then((m) => ({ default: m.PracticalFinderModal }))
);
const SelectionExplainer = lazy(() =>
  import('./components/SelectionExplainer').then((m) => ({ default: m.SelectionExplainer }))
);
const AiSettingsModal = lazy(() =>
  import('./components/AiSettingsModal').then((m) => ({ default: m.AiSettingsModal }))
);
const StoryboardDrawer = lazy(() =>
  import('./components/StoryboardDrawer').then((m) => ({ default: m.StoryboardDrawer }))
);
const StoryboardHud = lazy(() =>
  import('./components/StoryboardHud').then((m) => ({ default: m.StoryboardHud }))
);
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
import {
  DEFAULT_KNEE_PARAMS,
  simulateKnee,
  type KneeParams,
} from './engines/knee';
import {
  DEFAULT_COLON_PARAMS,
  simulateColon,
  type ColonParams,
} from './engines/colon';
import {
  DEFAULT_SINUS_PARAMS,
  simulateSinus,
  type SinusParams,
} from './engines/sinus';
import {
  DEFAULT_BLADDER_PARAMS,
  simulateBladder,
  type BladderParams,
} from './engines/bladder';
import {
  DEFAULT_BONE_PARAMS,
  simulateBone,
  type BoneParams,
} from './engines/bone';
import {
  DEFAULT_MUSCLE_PARAMS,
  simulateMuscle,
  type MuscleParams,
} from './engines/muscle';
import {
  ZH_TRANSLATION,
  loadTranslationBundle,
  type Lang,
  type OrganId,
  type TranslationBundle,
} from './i18n/translations';
import {
  loadMasteredProgress,
  recordMasteredChallenge,
  type MasteredProgressMap,
} from './services/learningProgress';
import { buildHashRoute, parseHashRoute } from './services/urlRouter';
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

const STORYBOARD_TWEEN_DURATION_MS = 1800;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getDefaultParamsForOrgan(targetOrgan: OrganId): PresetParamsOverride {
  const defaultsByOrgan: Record<OrganId, PresetParamsOverride> = {
    alveolus: { ...DEFAULT_ALVEOLUS_PARAMS },
    nephron: { ...DEFAULT_NEPHRON_PARAMS },
    stomach: { ...DEFAULT_STOMACH_PARAMS },
    heart: { ...DEFAULT_HEART_PARAMS },
    skin: { ...DEFAULT_SKIN_PARAMS },
    ear: { ...DEFAULT_EAR_PARAMS },
    eye: { ...DEFAULT_EYE_PARAMS },
    liver: { ...DEFAULT_LIVER_PARAMS },
    brain: { ...DEFAULT_BRAIN_PARAMS },
    immune: { ...DEFAULT_IMMUNE_PARAMS },
    airway: { ...DEFAULT_AIRWAY_PARAMS },
    vein: { ...DEFAULT_VEIN_PARAMS },
    spine: { ...DEFAULT_SPINE_PARAMS },
    thyroid: { ...DEFAULT_THYROID_PARAMS },
    tooth: { ...DEFAULT_TOOTH_PARAMS },
    gallbladder: { ...DEFAULT_GALLBLADDER_PARAMS },
    tumor: { ...DEFAULT_TUMOR_PARAMS },
    pancreas: { ...DEFAULT_PANCREAS_PARAMS },
    pelvis_male: { ...DEFAULT_PELVIS_MALE_PARAMS },
    pelvis_female: { ...DEFAULT_PELVIS_FEMALE_PARAMS },
    knee: { ...DEFAULT_KNEE_PARAMS },
    colon: { ...DEFAULT_COLON_PARAMS },
    sinus: { ...DEFAULT_SINUS_PARAMS },
    bladder: { ...DEFAULT_BLADDER_PARAMS },
    bone: { ...DEFAULT_BONE_PARAMS },
    muscle: { ...DEFAULT_MUSCLE_PARAMS },
  };
  return defaultsByOrgan[targetOrgan];
}

export const App: React.FC = () => {
  const initialRoute = useMemo(
    () => (typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { view: 'atlas' as const }),
    []
  );

  const [lang, setLang] = useState<Lang>(initialRoute.lang ?? 'zh');
  // Default to Style A Warm Paper Light Theme (#F6F5F0 + Pine Ink Green); toggleable via header
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Concept 1 Classic Wall-Chart Atlas as default landing homepage (or deep-linked organ from URL hash)
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [selectedAtlasOrgan, setSelectedAtlasOrgan] = useState<OrganId>(
    initialRoute.organ ?? 'heart'
  );
  const [organ, setOrgan] = useState<OrganId>(initialRoute.organ ?? 'heart');

  // Unified 5-step causal walkthrough state across all 26 organs (0..3 = mechanism+cause+evidence, 4 = Step 05 Outcome)
  const [guidedStep, setGuidedStep] = useState<number>(initialRoute.step ?? 0);
  const [alveolusFocusParam, setAlveolusFocusParam] = useState<AlveolusFocusParam | null>(null);
  const lastWrittenHashRef = useRef<string>(
    typeof window !== 'undefined' ? window.location.hash : ''
  );
  const prevNavKeyRef = useRef<string>(
    initialRoute.storyChainId
      ? `story:${initialRoute.storyChainId}:${initialRoute.storySceneIndex ?? 0}`
      : initialRoute.mythId
        ? `myth:${initialRoute.mythId}`
        : `${initialRoute.view}:${initialRoute.organ ?? 'heart'}`
  );
  const initialParamsAppliedRef = useRef<boolean>(false);
  const pendingStoryboardHydrationRef = useRef<boolean>(
    Boolean(initialRoute.storyChainId || initialRoute.mythId)
  );

  // Unified Storyboard Player state (shared by Life Chains & Myth Lab)
  const [storyboardDrawerOpen, setStoryboardDrawerOpen] = useState(false);
  const [storyboardDrawerTab, setStoryboardDrawerTab] = useState<StoryboardDrawerTab>('chains');
  const [storyboard, setStoryboard] = useState<StoryboardSession | null>(null);
  const [tweenProgress, setTweenProgress] = useState<number>(1);
  const [isTweening, setIsTweening] = useState<boolean>(false);
  const [userTookControl, setUserTookControl] = useState<boolean>(false);
  const [viewportTransitioning, setViewportTransitioning] = useState<boolean>(false);
  const [fishbonePropSpec, setFishbonePropSpec] = useState<FishbonePropSpec | null>(null);

  const tweenRafRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const prefetchedGlbUrlsRef = useRef<Set<string>>(new Set());
  const organRef = useRef<OrganId>(organ);
  organRef.current = organ;
  const storyboardRef = useRef<StoryboardSession | null>(storyboard);
  storyboardRef.current = storyboard;

  // Inner Ear Epley 4-step cascade + one-shot head-turn pulse
  const [epleyPlaying, setEpleyPlaying] = useState(false);
  const [earTurnPulseId, setEarTurnPulseId] = useState(0);

  // Floating AI Selection Explainer & API Config Modal
  const [aiOpenNonce, setAiOpenNonce] = useState(0);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);

  // Practical Finder Workbench (2B) & Preset Origin Banner + Mastered Progress
  const [finderOpen, setFinderOpen] = useState(false);
  const [finderTab, setFinderTab] = useState<PracticalFinderTab>('lab');
  const [finderLabId, setFinderLabId] = useState<string | null>(null);
  const [presetOriginBanner, setPresetOriginBanner] = useState<PresetJumpOrigin | null>(null);
  const [masteredProgress, setMasteredProgress] = useState<MasteredProgressMap>(() =>
    loadMasteredProgress()
  );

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
  const [kneeParams, setKneeParams] = useState<KneeParams>(DEFAULT_KNEE_PARAMS);
  const [colonParams, setColonParams] = useState<ColonParams>(DEFAULT_COLON_PARAMS);
  const [sinusParams, setSinusParams] = useState<SinusParams>(DEFAULT_SINUS_PARAMS);
  const [bladderParams, setBladderParams] = useState<BladderParams>(DEFAULT_BLADDER_PARAMS);
  const [boneParams, setBoneParams] = useState<BoneParams>(DEFAULT_BONE_PARAMS);
  const [muscleParams, setMuscleParams] = useState<MuscleParams>(DEFAULT_MUSCLE_PARAMS);

  const [assistant, setAssistant] = useState<LocalAssistantStatus>({
    online: false,
    blenderAvailable: false,
  });
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [rebuilding, setRebuilding] = useState(false);
  const [modelVersion, setModelVersion] = useState(() => Date.now());

  const [t, setT] = useState<TranslationBundle>(ZH_TRANSLATION);

  useEffect(() => {
    let active = true;
    if (lang === 'zh') {
      setT(ZH_TRANSLATION);
      return;
    }
    loadTranslationBundle(lang).then((bundle) => {
      if (active) setT(bundle);
    });
    return () => {
      active = false;
    };
  }, [lang]);

  const cancelStoryboardTween = useCallback((markManualControl = false) => {
    if (tweenRafRef.current !== null) {
      cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = null;
    }
    setIsTweening(false);
    if (markManualControl && storyboardRef.current) {
      setUserTookControl(true);
    }
  }, []);

  const stopEpley = useCallback(() => {
    setEpleyPlaying(false);
  }, []);

  const stopInteractiveModes = useCallback(() => {
    stopEpley();
    cancelStoryboardTween(true);
  }, [stopEpley, cancelStoryboardTween]);

  useEffect(() => {
    return () => {
      if (tweenRafRef.current !== null) {
        cancelAnimationFrame(tweenRafRef.current);
        tweenRafRef.current = null;
      }
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };
  }, []);

  const handleManualAlveolus = useCallback(
    (next: AlveolusParams) => {
      stopInteractiveModes();
      setAlveolusParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualNephron = useCallback(
    (next: NephronParams) => {
      stopInteractiveModes();
      setNephronParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualStomach = useCallback(
    (next: StomachParams) => {
      stopInteractiveModes();
      setStomachParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualHeart = useCallback(
    (next: HeartParams) => {
      stopInteractiveModes();
      setHeartParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualSkin = useCallback(
    (next: SkinParams) => {
      stopInteractiveModes();
      setSkinParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualEar = useCallback(
    (next: EarParams) => {
      stopInteractiveModes();
      setEarParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualEye = useCallback(
    (next: EyeParams) => {
      stopInteractiveModes();
      setEyeParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualLiver = useCallback(
    (next: LiverParams) => {
      stopInteractiveModes();
      setLiverParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualBrain = useCallback(
    (next: BrainParams) => {
      stopInteractiveModes();
      setBrainParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualImmune = useCallback(
    (next: ImmuneParams) => {
      stopInteractiveModes();
      setImmuneParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualAirway = useCallback(
    (next: AirwayParams) => {
      stopInteractiveModes();
      setAirwayParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualVein = useCallback(
    (next: VeinParams) => {
      stopInteractiveModes();
      setVeinParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualSpine = useCallback(
    (next: SpineParams) => {
      stopInteractiveModes();
      setSpineParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualThyroid = useCallback(
    (next: ThyroidParams) => {
      stopInteractiveModes();
      setThyroidParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualTooth = useCallback(
    (next: ToothParams) => {
      stopInteractiveModes();
      setToothParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualGallbladder = useCallback(
    (next: GallbladderParams) => {
      stopInteractiveModes();
      setGallbladderParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualTumor = useCallback(
    (next: TumorParams) => {
      stopInteractiveModes();
      setTumorParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualPancreas = useCallback(
    (next: PancreasParams) => {
      stopInteractiveModes();
      setPancreasParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualPelvisMale = useCallback(
    (next: PelvisMaleParams) => {
      stopInteractiveModes();
      setPelvisMaleParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualPelvisFemale = useCallback(
    (next: PelvisFemaleParams) => {
      stopInteractiveModes();
      setPelvisFemaleParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualKnee = useCallback(
    (next: KneeParams) => {
      stopInteractiveModes();
      setKneeParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualColon = useCallback(
    (next: ColonParams) => {
      stopInteractiveModes();
      setColonParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualSinus = useCallback(
    (next: SinusParams) => {
      stopInteractiveModes();
      setSinusParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualBladder = useCallback(
    (next: BladderParams) => {
      stopInteractiveModes();
      setBladderParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualBone = useCallback(
    (next: BoneParams) => {
      stopInteractiveModes();
      setBoneParams(next);
    },
    [stopInteractiveModes]
  );
  const handleManualMuscle = useCallback(
    (next: MuscleParams) => {
      stopInteractiveModes();
      setMuscleParams(next);
    },
    [stopInteractiveModes]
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

  // Keyboard shortcuts on desktop organ workbench (ArrowLeft/Right and 1..5 switch steps)
  useEffect(() => {
    if (view !== 'organ' || finderOpen || aiSettingsOpen || storyboardDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopInteractiveModes();
        setGuidedStep((s) => Math.max(0, s - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopInteractiveModes();
        setGuidedStep((s) => Math.min(4, s + 1));
      } else if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        stopInteractiveModes();
        setGuidedStep(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, finderOpen, aiSettingsOpen, storyboardDrawerOpen, stopInteractiveModes]);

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
  const kneeOut = useMemo(() => simulateKnee(kneeParams), [kneeParams]);
  const colonOut = useMemo(() => simulateColon(colonParams), [colonParams]);
  const sinusOut = useMemo(() => simulateSinus(sinusParams), [sinusParams]);
  const bladderOut = useMemo(() => simulateBladder(bladderParams), [bladderParams]);
  const boneOut = useMemo(() => simulateBone(boneParams), [boneParams]);
  const muscleOut = useMemo(() => simulateMuscle(muscleParams), [muscleParams]);

  const handleSelectOrgan = useCallback(
    (nextOrgan: OrganId) => {
      stopEpley();
      cancelStoryboardTween(false);
      setStoryboard(null);
      setOrgan(nextOrgan);
      setSelectedAtlasOrgan(nextOrgan);
      setGuidedStep(0);
      setAlveolusFocusParam(null);
      setPresetOriginBanner(null);
      setView('organ');
    },
    [stopEpley, cancelStoryboardTween]
  );

  const handleBackToAtlas = useCallback(() => {
    stopEpley();
    cancelStoryboardTween(false);
    setStoryboard(null);
    setSelectedAtlasOrgan(organ);
    setAlveolusFocusParam(null);
    setPresetOriginBanner(null);
    setView('atlas');
  }, [organ, stopEpley, cancelStoryboardTween]);

  const handleOpenFinder = useCallback((tab: PracticalFinderTab = 'lab', labId?: string) => {
    setFinderTab(tab);
    setFinderLabId(labId ?? null);
    setFinderOpen(true);
  }, []);

  const handleOpenStoryboardDrawer = useCallback((tab: StoryboardDrawerTab = 'chains') => {
    setStoryboardDrawerTab(tab);
    setStoryboardDrawerOpen(true);
  }, []);

  const handleChallengeCorrect = useCallback((targetOrgan: OrganId, challengeId: string) => {
    setMasteredProgress((prev) => recordMasteredChallenge(prev, targetOrgan, challengeId));
  }, []);

  const handleChangeGuidedStep = useCallback(
    (step: number) => {
      stopInteractiveModes();
      setGuidedStep(step);
    },
    [stopInteractiveModes]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Unified engine parameter override helper shared by Challenges & Practical Finder presets
  const applyParamsToOrgan = useCallback(
    (targetOrgan: OrganId, override: PresetParamsOverride) => {
      const num = (k: string, fallback: number) =>
        typeof override[k] === 'number' ? (override[k] as number) : fallback;

      if (targetOrgan === 'alveolus') {
        setAlveolusParams((prev) => ({
          ventilation: num('ventilation', prev.ventilation),
          membraneThickness: num('membraneThickness', prev.membraneThickness),
          bloodFlow: num('bloodFlow', prev.bloodFlow),
          inspiredO2Pct: num('inspiredO2Pct', prev.inspiredO2Pct),
        }));
      } else if (targetOrgan === 'nephron') {
        setNephronParams((prev) => ({
          bloodGlucose: num('bloodGlucose', prev.bloodGlucose),
          glomerularPressure: num('glomerularPressure', prev.glomerularPressure),
          oncoticPressure: num('oncoticPressure', prev.oncoticPressure),
        }));
      } else if (targetOrgan === 'stomach') {
        setStomachParams((prev) => ({
          acidLoad: num('acidLoad', prev.acidLoad),
          lesTone: num('lesTone', prev.lesTone),
          mucosaBarrier: num('mucosaBarrier', prev.mucosaBarrier),
          posture: override.posture !== undefined ? decodePosture(override.posture) : prev.posture,
        }));
      } else if (targetOrgan === 'heart') {
        setHeartParams((prev) => ({
          heartRate: num('heartRate', prev.heartRate),
          plaqueStenosisPct: num('plaqueStenosisPct', prev.plaqueStenosisPct),
          systolicBp: num('systolicBp', prev.systolicBp),
          diastolicBp: num('diastolicBp', prev.diastolicBp),
        }));
      } else if (targetOrgan === 'skin') {
        setSkinParams((prev) => ({
          setPointC: num('setPointC', prev.setPointC),
          coreTempC: num('coreTempC', prev.coreTempC),
          ambientTempC: num('ambientTempC', prev.ambientTempC),
          humidityPct: num('humidityPct', prev.humidityPct),
        }));
      } else if (targetOrgan === 'ear') {
        setEarParams((prev) => {
          const rawStage = num('epleyStage', prev.epleyStage);
          const safeStage = ([0, 1, 2, 3, 4].includes(rawStage) ? rawStage : 0) as EpleyStage;
          return {
            otolithBurden: num('otolithBurden', prev.otolithBurden),
            headPitchDeg: num('headPitchDeg', prev.headPitchDeg),
            headTurnSpeed: num('headTurnSpeed', prev.headTurnSpeed),
            epleyStage: safeStage,
          };
        });
      } else if (targetOrgan === 'eye') {
        setEyeParams((prev) => ({
          ambientLightPct: num('ambientLightPct', prev.ambientLightPct),
          angleWidthDeg: num('angleWidthDeg', prev.angleWidthDeg),
          aqueousProduction: num('aqueousProduction', prev.aqueousProduction),
        }));
      } else if (targetOrgan === 'liver') {
        setLiverParams((prev) => ({
          alcoholUnits: num('alcoholUnits', prev.alcoholUnits),
          aldh2Deficient:
            typeof override.aldh2Deficient === 'boolean'
              ? override.aldh2Deficient
              : prev.aldh2Deficient,
          acetaminophenMg: num('acetaminophenMg', prev.acetaminophenMg),
          fastingHours: num('fastingHours', prev.fastingHours),
        }));
      } else if (targetOrgan === 'brain') {
        setBrainParams((prev) => ({
          hematomaMl: num('hematomaMl', prev.hematomaMl),
          bleedRateMlPerHr: num('bleedRateMlPerHr', prev.bleedRateMlPerHr),
          headElevationDeg: num('headElevationDeg', prev.headElevationDeg),
        }));
      } else if (targetOrgan === 'immune') {
        setImmuneParams((prev) => ({
          allergenLoad: num('allergenLoad', prev.allergenLoad),
          minutesElapsed: num('minutesElapsed', prev.minutesElapsed),
          epinephrineDoseMg: num('epinephrineDoseMg', prev.epinephrineDoseMg),
        }));
      } else if (targetOrgan === 'airway') {
        setAirwayParams((prev) => ({
          swallowPhasePct: num('swallowPhasePct', prev.swallowPhasePct),
          obstructionPct: num('obstructionPct', prev.obstructionPct),
          intervention:
            override.intervention !== undefined
              ? decodeAirwayIntervention(override.intervention)
              : prev.intervention,
          thrustForcePct: num('thrustForcePct', prev.thrustForcePct),
        }));
      } else if (targetOrgan === 'vein') {
        setVeinParams((prev) => ({
          sittingHours: num('sittingHours', prev.sittingHours),
          anklePumpPerHr: num('anklePumpPerHr', prev.anklePumpPerHr),
          calfMassageForce: num('calfMassageForce', prev.calfMassageForce),
        }));
      } else if (targetOrgan === 'spine') {
        setSpineParams((prev) => ({
          lumbarFlexionDeg: num('lumbarFlexionDeg', prev.lumbarFlexionDeg),
          loadAndHoldKg: num('loadAndHoldKg', prev.loadAndHoldKg),
          hipHingeAndBreakPct: num('hipHingeAndBreakPct', prev.hipHingeAndBreakPct),
        }));
      } else if (targetOrgan === 'thyroid') {
        setThyroidParams((prev) => ({
          follicleDrivePct: num('follicleDrivePct', prev.follicleDrivePct),
          iodineSupplyPct: num('iodineSupplyPct', prev.iodineSupplyPct),
          sympatheticStressPct: num('sympatheticStressPct', prev.sympatheticStressPct),
        }));
      } else if (targetOrgan === 'tooth') {
        setToothParams((prev) => ({
          sugarExposureFreq: num('sugarExposureFreq', prev.sugarExposureFreq),
          flossFluoridePct: num('flossFluoridePct', prev.flossFluoridePct),
          thermalStimulus: num('thermalStimulus', prev.thermalStimulus),
        }));
      } else if (targetOrgan === 'gallbladder') {
        setGallbladderParams((prev) => ({
          fastingHours: num('fastingHours', prev.fastingHours),
          mealFatGrams: num('mealFatGrams', prev.mealFatGrams),
          stoneBurdenPct: num('stoneBurdenPct', prev.stoneBurdenPct),
        }));
      } else if (targetOrgan === 'tumor') {
        setTumorParams((prev) => ({
          mutationLoadPct: num('mutationLoadPct', prev.mutationLoadPct),
          mmpInvasionPct: num('mmpInvasionPct', prev.mmpInvasionPct),
          pdl1EscapePct: num('pdl1EscapePct', prev.pdl1EscapePct),
        }));
      } else if (targetOrgan === 'pancreas') {
        setPancreasParams((prev) => ({
          mealGlycemicLoad: num('mealGlycemicLoad', prev.mealGlycemicLoad),
          insulinSensitivityPct: num('insulinSensitivityPct', prev.insulinSensitivityPct),
          bingeFatAlcoholPct: num('bingeFatAlcoholPct', prev.bingeFatAlcoholPct),
        }));
      } else if (targetOrgan === 'pelvis_male') {
        setPelvisMaleParams((prev) => ({
          torsionAngleDeg: num('torsionAngleDeg', prev.torsionAngleDeg),
          elapsedHours: num('elapsedHours', prev.elapsedHours),
          bellClapperLaxity: num('bellClapperLaxity', prev.bellClapperLaxity),
        }));
      } else if (targetOrgan === 'pelvis_female') {
        setPelvisFemaleParams((prev) => ({
          cycleDay: num('cycleDay', prev.cycleDay),
          intraAbdominalImpact: num('intraAbdominalImpact', prev.intraAbdominalImpact),
          delayHours: num('delayHours', prev.delayHours),
        }));
      } else if (targetOrgan === 'knee') {
        setKneeParams((prev) => ({
          jointLoadIndex: num('jointLoadIndex', prev.jointLoadIndex),
          serumUricAcidUmolL: num('serumUricAcidUmolL', prev.serumUricAcidUmolL),
          rehabSupportPct: num('rehabSupportPct', prev.rehabSupportPct),
        }));
      } else if (targetOrgan === 'colon') {
        setColonParams((prev) => ({
          dietaryFiberGrams: num('dietaryFiberGrams', prev.dietaryFiberGrams),
          transitSpeedPct: num('transitSpeedPct', prev.transitSpeedPct),
          mucosaRiskLoadPct: num('mucosaRiskLoadPct', prev.mucosaRiskLoadPct),
        }));
      } else if (targetOrgan === 'sinus') {
        setSinusParams((prev) => ({
          allergenIrritantLoad: num('allergenIrritantLoad', prev.allergenIrritantLoad),
          mucosalDrynessColdPct: num('mucosalDrynessColdPct', prev.mucosalDrynessColdPct),
          salineIrrigationPct: num('salineIrrigationPct', prev.salineIrrigationPct),
        }));
      } else if (targetOrgan === 'bladder') {
        setBladderParams((prev) => ({
          dailyWaterL: num('dailyWaterL', prev.dailyWaterL),
          holdingHours: num('holdingHours', prev.holdingHours),
          stoneUtiLoadPct: num('stoneUtiLoadPct', prev.stoneUtiLoadPct),
        }));
      } else if (targetOrgan === 'bone') {
        setBoneParams((prev) => ({
          mechanicalLoadPct: num('mechanicalLoadPct', prev.mechanicalLoadPct),
          calciumVitDSupplyPct: num('calciumVitDSupplyPct', prev.calciumVitDSupplyPct),
          remodelingImbalancePct: num('remodelingImbalancePct', prev.remodelingImbalancePct),
        }));
      } else if (targetOrgan === 'muscle') {
        setMuscleParams((prev) => ({
          eccentricLoadPct: num('eccentricLoadPct', prev.eccentricLoadPct),
          hydrationElectrolytePct: num('hydrationElectrolytePct', prev.hydrationElectrolytePct),
          acuteCareMistakePct: num('acuteCareMistakePct', prev.acuteCareMistakePct),
        }));
      }
    },
    []
  );

  // Global Preset Jump from Practical Finder Workbench (Lab / Symptom / Red-Flag -> 3D Sandbox)
  const handleJumpToOrganPreset = useCallback(
    (
      organId: OrganId,
      step: number,
      paramsOverride?: PresetParamsOverride,
      origin?: PresetJumpOrigin
    ) => {
      stopEpley();
      cancelStoryboardTween(false);
      setStoryboard(null);
      setOrgan(organId);
      setSelectedAtlasOrgan(organId);
      setAlveolusFocusParam(null);
      if (paramsOverride) {
        applyParamsToOrgan(organId, paramsOverride);
      }
      setGuidedStep(Math.max(0, Math.min(4, step)));
      setView('organ');
      setFinderOpen(false);
      setPresetOriginBanner(origin ?? null);
    },
    [applyParamsToOrgan, stopEpley, cancelStoryboardTween]
  );

  const handleResetActiveOrgan = useCallback(() => {
    stopInteractiveModes();
    applyParamsToOrgan(organ, getDefaultParamsForOrgan(organ));
    setPresetOriginBanner(null);
  }, [applyParamsToOrgan, organ, stopInteractiveModes]);

  // Unified Storyboard Player Engine: controlled single-run 1.8s easeInOutCubic tween (never loops)
  const triggerCrossOrganFade = useCallback((prevOrganId: OrganId, nextOrganId: OrganId) => {
    if (prevOrganId === nextOrganId) return;
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
    }
    setViewportTransitioning(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setViewportTransitioning(false);
      fadeTimerRef.current = null;
    }, 200);
  }, []);

  const startStoryboardTween = useCallback(
    (targetOrgan: OrganId, fromParams: StoryboardParamMap, toParams: StoryboardParamMap) => {
      cancelStoryboardTween(false);
      const baseDefaults = getDefaultParamsForOrgan(targetOrgan);
      const startSnapshot: PresetParamsOverride = { ...baseDefaults, ...fromParams };
      const endSnapshot: PresetParamsOverride = { ...baseDefaults, ...toParams };

      // Snap cleanly to start frame before animating
      applyParamsToOrgan(targetOrgan, startSnapshot);
      setUserTookControl(false);
      setTweenProgress(0);
      setIsTweening(true);

      const keys = Object.keys(endSnapshot);
      const startTime = performance.now();

      const tick = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / STORYBOARD_TWEEN_DURATION_MS);
        const eased = easeInOutCubic(rawT);
        const frameParams: PresetParamsOverride = {};

        for (const key of keys) {
          const sv = startSnapshot[key];
          const ev = endSnapshot[key];
          if (typeof sv === 'number' && typeof ev === 'number') {
            frameParams[key] = sv + (ev - sv) * eased;
          } else {
            frameParams[key] = rawT >= 0.5 ? ev : sv;
          }
        }

        applyParamsToOrgan(targetOrgan, frameParams);
        setTweenProgress(eased);

        if (rawT < 1) {
          tweenRafRef.current = requestAnimationFrame(tick);
        } else {
          tweenRafRef.current = null;
          setTweenProgress(1);
          setIsTweening(false);
        }
      };

      tweenRafRef.current = requestAnimationFrame(tick);
    },
    [applyParamsToOrgan, cancelStoryboardTween]
  );

  const launchLifeChainScene = useCallback(
    (chain: LifeChain, rawSceneIndex = 0) => {
      const safeIdx = Math.max(0, Math.min(chain.scenes.length - 1, rawSceneIndex));
      const scene = chain.scenes[safeIdx];
      stopEpley();
      triggerCrossOrganFade(organRef.current, scene.organId);
      setOrgan(scene.organId);
      setSelectedAtlasOrgan(scene.organId);
      setGuidedStep(Math.max(0, Math.min(4, scene.step - 1)));
      setAlveolusFocusParam(null);
      setPresetOriginBanner(null);
      setView('organ');
      setStoryboardDrawerOpen(false);
      setStoryboard({ mode: 'story', chain, sceneIndex: safeIdx });
      startStoryboardTween(scene.organId, scene.fromParams, scene.toParams);
    },
    [stopEpley, triggerCrossOrganFade, startStoryboardTween]
  );

  const launchMythLab = useCallback(
    (myth: MythLab, stance: MythStance = 'wrong') => {
      const scene = stance === 'right' ? myth.right : myth.wrong;
      stopEpley();
      triggerCrossOrganFade(organRef.current, myth.organId);
      if (myth.propId === 'fishbone_bolus' && !fishbonePropSpec) {
        import('./data/storyboards').then((m) => setFishbonePropSpec(m.FISHBONE_PROP_SPEC));
      }
      setOrgan(myth.organId);
      setSelectedAtlasOrgan(myth.organId);
      setGuidedStep(Math.max(0, Math.min(4, scene.step - 1)));
      setAlveolusFocusParam(null);
      setPresetOriginBanner(null);
      setView('organ');
      setStoryboardDrawerOpen(false);
      setStoryboard({ mode: 'myth', myth, stance });
      startStoryboardTween(myth.organId, scene.fromParams, scene.toParams);
    },
    [stopEpley, triggerCrossOrganFade, startStoryboardTween, fishbonePropSpec]
  );

  const handleReplayStoryboard = useCallback(() => {
    const active = storyboardRef.current;
    if (!active) return;
    if (active.mode === 'story') {
      const scene = active.chain.scenes[active.sceneIndex];
      if (!scene) return;
      setGuidedStep(Math.max(0, Math.min(4, scene.step - 1)));
      startStoryboardTween(scene.organId, scene.fromParams, scene.toParams);
    } else {
      const scene = active.stance === 'right' ? active.myth.right : active.myth.wrong;
      setGuidedStep(Math.max(0, Math.min(4, scene.step - 1)));
      startStoryboardTween(active.myth.organId, scene.fromParams, scene.toParams);
    }
  }, [startStoryboardTween]);

  const handleJumpLifeChainScene = useCallback(
    (nextIndex: number) => {
      const active = storyboardRef.current;
      if (!active || active.mode !== 'story') return;
      launchLifeChainScene(active.chain, nextIndex);
    },
    [launchLifeChainScene]
  );

  const handleChangeMythStance = useCallback(
    (nextStance: MythStance) => {
      const active = storyboardRef.current;
      if (!active || active.mode !== 'myth') return;
      launchMythLab(active.myth, nextStance);
    },
    [launchMythLab]
  );

  const handleExitStoryboardToSandbox = useCallback(() => {
    cancelStoryboardTween(false);
    setStoryboard(null);
    setUserTookControl(false);
  }, [cancelStoryboardTween]);

  const handleUserCameraInteract = useCallback(() => {
    cancelStoryboardTween(true);
  }, [cancelStoryboardTween]);

  // Zero-wait cross-scene GLB prefetch for the upcoming organ in a Life Chain
  useEffect(() => {
    if (!storyboard || storyboard.mode !== 'story') return;
    const nextScene = storyboard.chain.scenes[storyboard.sceneIndex + 1];
    if (!nextScene) return;
    const url = `./models/${nextScene.organId}.glb?v=${modelVersion}`;
    if (prefetchedGlbUrlsRef.current.has(url)) return;
    prefetchedGlbUrlsRef.current.add(url);
    fetch(url).catch(() => {
      prefetchedGlbUrlsRef.current.delete(url);
    });
  }, [storyboard, modelVersion]);

  // Apply Clinical Challenge verifyParams directly to the 3D organ & jump camera to proof step
  const handleApplyChallenge = useCallback(
    (verifyParams: Record<string, number | string | boolean>, stepIndex: number) => {
      stopInteractiveModes();
      applyParamsToOrgan(organ, verifyParams);
      setGuidedStep(Math.max(0, Math.min(4, stepIndex)));
    },
    [applyParamsToOrgan, organ, stopInteractiveModes]
  );

  // Lookup active organ's current & default params for URL hash deep-link serialization
  const activeOrganParamPair = useMemo((): {
    current: Record<string, unknown>;
    defaults: Record<string, unknown>;
  } => {
    const map: Record<OrganId, { current: Record<string, unknown>; defaults: Record<string, unknown> }> = {
      alveolus: { current: { ...alveolusParams }, defaults: { ...DEFAULT_ALVEOLUS_PARAMS } },
      nephron: { current: { ...nephronParams }, defaults: { ...DEFAULT_NEPHRON_PARAMS } },
      stomach: { current: { ...stomachParams }, defaults: { ...DEFAULT_STOMACH_PARAMS } },
      heart: { current: { ...heartParams }, defaults: { ...DEFAULT_HEART_PARAMS } },
      skin: { current: { ...skinParams }, defaults: { ...DEFAULT_SKIN_PARAMS } },
      ear: { current: { ...earParams }, defaults: { ...DEFAULT_EAR_PARAMS } },
      eye: { current: { ...eyeParams }, defaults: { ...DEFAULT_EYE_PARAMS } },
      liver: { current: { ...liverParams }, defaults: { ...DEFAULT_LIVER_PARAMS } },
      brain: { current: { ...brainParams }, defaults: { ...DEFAULT_BRAIN_PARAMS } },
      immune: { current: { ...immuneParams }, defaults: { ...DEFAULT_IMMUNE_PARAMS } },
      airway: { current: { ...airwayParams }, defaults: { ...DEFAULT_AIRWAY_PARAMS } },
      vein: { current: { ...veinParams }, defaults: { ...DEFAULT_VEIN_PARAMS } },
      spine: { current: { ...spineParams }, defaults: { ...DEFAULT_SPINE_PARAMS } },
      thyroid: { current: { ...thyroidParams }, defaults: { ...DEFAULT_THYROID_PARAMS } },
      tooth: { current: { ...toothParams }, defaults: { ...DEFAULT_TOOTH_PARAMS } },
      gallbladder: { current: { ...gallbladderParams }, defaults: { ...DEFAULT_GALLBLADDER_PARAMS } },
      tumor: { current: { ...tumorParams }, defaults: { ...DEFAULT_TUMOR_PARAMS } },
      pancreas: { current: { ...pancreasParams }, defaults: { ...DEFAULT_PANCREAS_PARAMS } },
      pelvis_male: { current: { ...pelvisMaleParams }, defaults: { ...DEFAULT_PELVIS_MALE_PARAMS } },
      pelvis_female: {
        current: { ...pelvisFemaleParams },
        defaults: { ...DEFAULT_PELVIS_FEMALE_PARAMS },
      },
      knee: { current: { ...kneeParams }, defaults: { ...DEFAULT_KNEE_PARAMS } },
      colon: { current: { ...colonParams }, defaults: { ...DEFAULT_COLON_PARAMS } },
      sinus: { current: { ...sinusParams }, defaults: { ...DEFAULT_SINUS_PARAMS } },
      bladder: { current: { ...bladderParams }, defaults: { ...DEFAULT_BLADDER_PARAMS } },
      bone: { current: { ...boneParams }, defaults: { ...DEFAULT_BONE_PARAMS } },
      muscle: { current: { ...muscleParams }, defaults: { ...DEFAULT_MUSCLE_PARAMS } },
    };
    return map[organ];
  }, [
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
    kneeParams,
    colonParams,
    sinusParams,
    bladderParams,
    boneParams,
    muscleParams,
  ]);

  // Apply deep-linked params or hydrate deep-linked Life Chain / Myth Lab route on initial mount
  useEffect(() => {
    if (initialParamsAppliedRef.current) return;
    initialParamsAppliedRef.current = true;
    if (initialRoute.storyChainId || initialRoute.mythId) {
      let active = true;
      import('./data/storyboards')
        .then(({ LIFE_CHAINS, MYTH_LABS, FISHBONE_PROP_SPEC }) => {
          if (!active) return;
          if (initialRoute.storyChainId) {
            const chain = LIFE_CHAINS.find((c) => c.id === initialRoute.storyChainId);
            if (chain) {
              const safeIdx = Math.max(
                0,
                Math.min(chain.scenes.length - 1, initialRoute.storySceneIndex ?? 0)
              );
              prevNavKeyRef.current = `story:${chain.id}:${safeIdx}`;
              pendingStoryboardHydrationRef.current = false;
              launchLifeChainScene(chain, safeIdx);
              return;
            }
          } else if (initialRoute.mythId) {
            const myth = MYTH_LABS.find((m) => m.id === initialRoute.mythId);
            if (myth) {
              if (myth.propId === 'fishbone_bolus') {
                setFishbonePropSpec(FISHBONE_PROP_SPEC);
              }
              prevNavKeyRef.current = `myth:${myth.id}`;
              pendingStoryboardHydrationRef.current = false;
              launchMythLab(myth, initialRoute.mythMode ?? 'wrong');
              return;
            }
          }
          pendingStoryboardHydrationRef.current = false;
          setStoryboard(null);
          setView('atlas');
        })
        .catch(() => {
          if (!active) return;
          pendingStoryboardHydrationRef.current = false;
          setStoryboard(null);
          setView('atlas');
        });
      return () => {
        active = false;
      };
    }

    if (initialRoute.view === 'organ' && initialRoute.organ && initialRoute.paramsOverride) {
      applyParamsToOrgan(initialRoute.organ, initialRoute.paramsOverride);
    }
  }, [initialRoute, applyParamsToOrgan, launchLifeChainScene, launchMythLab]);

  // Sync React state -> browser Hash URL (pushState on view/organ/scene switches, replaceState on step/slider/lang)
  useEffect(() => {
    if (pendingStoryboardHydrationRef.current) return;

    const storyRoute =
      storyboard?.mode === 'story'
        ? { chainId: storyboard.chain.id, sceneIndex: storyboard.sceneIndex }
        : null;
    const mythRoute =
      storyboard?.mode === 'myth'
        ? { mythId: storyboard.myth.id, mode: storyboard.stance }
        : null;

    const nextHash = buildHashRoute({
      view,
      organ,
      step: guidedStep,
      lang,
      currentParams: view === 'organ' && !storyboard ? activeOrganParamPair.current : undefined,
      defaultParams: view === 'organ' && !storyboard ? activeOrganParamPair.defaults : undefined,
      story: storyRoute,
      myth: mythRoute,
    });
    const navKey = storyRoute
      ? `story:${storyRoute.chainId}:${storyRoute.sceneIndex}`
      : mythRoute
        ? `myth:${mythRoute.mythId}`
        : `${view}:${organ}`;
    if (window.location.hash !== nextHash) {
      lastWrittenHashRef.current = nextHash;
      if (prevNavKeyRef.current !== navKey) {
        window.history.pushState(null, '', nextHash);
      } else {
        window.history.replaceState(null, '', nextHash);
      }
    }
    prevNavKeyRef.current = navKey;
  }, [view, organ, guidedStep, lang, activeOrganParamPair, storyboard]);

  // Listen to browser Back / Forward navigation via hashchange & popstate
  useEffect(() => {
    const syncFromHash = () => {
      const currentHash = window.location.hash;
      if (currentHash === lastWrittenHashRef.current) return;
      lastWrittenHashRef.current = currentHash;
      const parsed = parseHashRoute(currentHash);
      stopEpley();
      if (parsed.lang) {
        setLang(parsed.lang);
      }

      if (parsed.storyChainId || parsed.mythId) {
        import('./data/storyboards').then(({ LIFE_CHAINS, MYTH_LABS, FISHBONE_PROP_SPEC }) => {
          if (parsed.storyChainId) {
            const chain = LIFE_CHAINS.find((c) => c.id === parsed.storyChainId);
            if (chain) {
              const safeIdx = Math.max(
                0,
                Math.min(chain.scenes.length - 1, parsed.storySceneIndex ?? 0)
              );
              prevNavKeyRef.current = `story:${chain.id}:${safeIdx}`;
              launchLifeChainScene(chain, safeIdx);
              return;
            }
          } else if (parsed.mythId) {
            const myth = MYTH_LABS.find((m) => m.id === parsed.mythId);
            if (myth) {
              if (myth.propId === 'fishbone_bolus') {
                setFishbonePropSpec(FISHBONE_PROP_SPEC);
              }
              prevNavKeyRef.current = `myth:${myth.id}`;
              launchMythLab(myth, parsed.mythMode ?? 'wrong');
              return;
            }
          }
          cancelStoryboardTween(false);
          setStoryboard(null);
          prevNavKeyRef.current = `atlas:${organRef.current}`;
          setView('atlas');
        });
        return;
      }

      cancelStoryboardTween(false);
      setStoryboard(null);

      if (parsed.view === 'organ' && parsed.organ) {
        prevNavKeyRef.current = `organ:${parsed.organ}`;
        setOrgan(parsed.organ);
        setSelectedAtlasOrgan(parsed.organ);
        setGuidedStep(parsed.step ?? 0);
        setAlveolusFocusParam(null);
        if (parsed.paramsOverride) {
          applyParamsToOrgan(parsed.organ, parsed.paramsOverride);
        }
        setView('organ');
      } else {
        prevNavKeyRef.current = `atlas:${organRef.current}`;
        setPresetOriginBanner(null);
        setAlveolusFocusParam(null);
        setView('atlas');
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [
    applyParamsToOrgan,
    stopEpley,
    cancelStoryboardTween,
    launchLifeChainScene,
    launchMythLab,
  ]);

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
                                : organ === 'knee'
                                  ? { ...kneeParams }
                                : organ === 'colon'
                                  ? { ...colonParams }
                                : organ === 'sinus'
                                  ? { ...sinusParams }
                                : organ === 'bladder'
                                  ? { ...bladderParams }
                                : organ === 'bone'
                                  ? { ...boneParams }
                                : organ === 'muscle'
                                  ? { ...muscleParams }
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
      kneeParams,
      colonParams,
      sinusParams,
      bladderParams,
      boneParams,
      muscleParams,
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
      } else if (organ === 'knee') {
        setKneeParams({
          jointLoadIndex: params.jointLoadIndex ?? DEFAULT_KNEE_PARAMS.jointLoadIndex,
          serumUricAcidUmolL: params.serumUricAcidUmolL ?? DEFAULT_KNEE_PARAMS.serumUricAcidUmolL,
          rehabSupportPct: params.rehabSupportPct ?? DEFAULT_KNEE_PARAMS.rehabSupportPct,
        });
      } else if (organ === 'colon') {
        setColonParams({
          dietaryFiberGrams: params.dietaryFiberGrams ?? DEFAULT_COLON_PARAMS.dietaryFiberGrams,
          transitSpeedPct: params.transitSpeedPct ?? DEFAULT_COLON_PARAMS.transitSpeedPct,
          mucosaRiskLoadPct: params.mucosaRiskLoadPct ?? DEFAULT_COLON_PARAMS.mucosaRiskLoadPct,
        });
      } else if (organ === 'sinus') {
        setSinusParams({
          allergenIrritantLoad:
            params.allergenIrritantLoad ?? DEFAULT_SINUS_PARAMS.allergenIrritantLoad,
          mucosalDrynessColdPct:
            params.mucosalDrynessColdPct ?? DEFAULT_SINUS_PARAMS.mucosalDrynessColdPct,
          salineIrrigationPct:
            params.salineIrrigationPct ?? DEFAULT_SINUS_PARAMS.salineIrrigationPct,
        });
      } else if (organ === 'bladder') {
        setBladderParams({
          dailyWaterL: params.dailyWaterL ?? DEFAULT_BLADDER_PARAMS.dailyWaterL,
          holdingHours: params.holdingHours ?? DEFAULT_BLADDER_PARAMS.holdingHours,
          stoneUtiLoadPct: params.stoneUtiLoadPct ?? DEFAULT_BLADDER_PARAMS.stoneUtiLoadPct,
        });
      } else if (organ === 'bone') {
        setBoneParams({
          mechanicalLoadPct: params.mechanicalLoadPct ?? DEFAULT_BONE_PARAMS.mechanicalLoadPct,
          calciumVitDSupplyPct:
            params.calciumVitDSupplyPct ?? DEFAULT_BONE_PARAMS.calciumVitDSupplyPct,
          remodelingImbalancePct:
            params.remodelingImbalancePct ?? DEFAULT_BONE_PARAMS.remodelingImbalancePct,
        });
      } else if (organ === 'muscle') {
        setMuscleParams({
          eccentricLoadPct: params.eccentricLoadPct ?? DEFAULT_MUSCLE_PARAMS.eccentricLoadPct,
          hydrationElectrolytePct:
            params.hydrationElectrolytePct ?? DEFAULT_MUSCLE_PARAMS.hydrationElectrolytePct,
          acuteCareMistakePct:
            params.acuteCareMistakePct ?? DEFAULT_MUSCLE_PARAMS.acuteCareMistakePct,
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

  const activeViewportProp = useMemo<ActiveViewportProp | null>(() => {
    if (
      storyboard?.mode === 'myth' &&
      storyboard.myth.propId === 'fishbone_bolus' &&
      organ === 'airway'
    ) {
      return {
        propId: 'fishbone_bolus',
        mode: storyboard.stance,
        progress: tweenProgress,
        spec: fishbonePropSpec ?? undefined,
      };
    }
    return null;
  }, [storyboard, organ, tweenProgress, fishbonePropSpec]);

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
        onOpenFinder={handleOpenFinder}
        onOpenStoryboardDrawer={handleOpenStoryboardDrawer}
        activeStoryboardMode={storyboard?.mode ?? null}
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
          masteredProgress={masteredProgress}
          onSelectOrgan={setSelectedAtlasOrgan}
          onEnterOrgan={handleSelectOrgan}
          onOpenFinder={handleOpenFinder}
          onOpenStoryboardDrawer={handleOpenStoryboardDrawer}
        />
      ) : (
        <main className="workspace-main">
          <ViewportErrorBoundary lang={lang} resetKey={`${organ}:${modelVersion}`}>
            <Suspense
              fallback={
                <section className="viewport-column lazy-stage-fallback" aria-busy="true">
                  <div className="viewport-loading-card">
                    <div className="viewport-loading-label">
                      <span>
                        {lang === 'zh' ? '正在载入 3D 解剖工作台…' : 'Loading 3D Anatomical Stage…'}
                      </span>
                    </div>
                    <div className="viewport-loading-track">
                      <div className="viewport-loading-fill indeterminate" />
                    </div>
                  </div>
                </section>
              }
            >
              <OrganViewport
              t={t}
              lang={lang}
              organ={organ}
              theme={theme}
              modelVersion={modelVersion}
              guidedStep={guidedStep}
              presetOriginBanner={presetOriginBanner}
              onDismissPresetBanner={() => setPresetOriginBanner(null)}
              onResetFromBanner={handleResetActiveOrgan}
              activeProp={activeViewportProp}
              onUserCameraInteract={handleUserCameraInteract}
              viewportTransitioning={viewportTransitioning}
              storyboardFooterSlot={
                storyboard ? (
                  <Suspense fallback={null}>
                    <StoryboardHud
                      session={storyboard}
                      lang={lang}
                      progress={tweenProgress}
                      isTweening={isTweening}
                      userTookControl={userTookControl}
                      onReplay={handleReplayStoryboard}
                      onJumpScene={handleJumpLifeChainScene}
                      onChangeMythStance={handleChangeMythStance}
                      onEnterFreeSandbox={handleExitStoryboardToSandbox}
                      onOpenDrawer={handleOpenStoryboardDrawer}
                      onClose={handleExitStoryboardToSandbox}
                    />
                  </Suspense>
                ) : null
              }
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
              kneeParams={kneeParams}
              kneeOut={kneeOut}
              colonParams={colonParams}
              colonOut={colonOut}
              sinusParams={sinusParams}
              sinusOut={sinusOut}
              bladderParams={bladderParams}
              bladderOut={bladderOut}
              boneParams={boneParams}
              boneOut={boneOut}
              muscleParams={muscleParams}
              muscleOut={muscleOut}
            />
            </Suspense>
          </ViewportErrorBoundary>

          <Suspense
            fallback={
              <aside className="panel-column lazy-stage-fallback" aria-busy="true">
                <div className="viewport-loading-card">
                  <div className="viewport-loading-label">
                    <span>
                      {lang === 'zh' ? '正在载入生理因果面板…' : 'Loading Physiology Panel…'}
                    </span>
                  </div>
                  <div className="viewport-loading-track">
                    <div className="viewport-loading-fill indeterminate" />
                  </div>
                </div>
              </aside>
            }
          >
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
              onChallengeCorrect={handleChallengeCorrect}
              masteredChallengeIds={masteredProgress[organ]}
              onOpenLabIndicator={(labId) => handleOpenFinder('lab', labId)}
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
              kneeParams={kneeParams}
              kneeOut={kneeOut}
              onChangeKnee={handleManualKnee}
              colonParams={colonParams}
              colonOut={colonOut}
              onChangeColon={handleManualColon}
              sinusParams={sinusParams}
              sinusOut={sinusOut}
              onChangeSinus={handleManualSinus}
              bladderParams={bladderParams}
              bladderOut={bladderOut}
              onChangeBladder={handleManualBladder}
              boneParams={boneParams}
              boneOut={boneOut}
              onChangeBone={handleManualBone}
              muscleParams={muscleParams}
              muscleOut={muscleOut}
              onChangeMuscle={handleManualMuscle}
              online={assistant.online}
              notes={notes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onApplyNoteParams={handleApplyNoteParams}
            />
          </Suspense>
        </main>
      )}

      <Suspense fallback={null}>
        <SelectionExplainer
          t={t}
          lang={lang}
          organ={activeOrgan}
          stepTitle={activeStepTitle}
          online={assistant.online}
          externalOpenNonce={aiOpenNonce}
          onOpenSettings={() => setAiSettingsOpen(true)}
        />
      </Suspense>

      {aiSettingsOpen && (
        <Suspense fallback={null}>
          <AiSettingsModal
            open={aiSettingsOpen}
            lang={lang}
            online={assistant.online}
            onClose={() => setAiSettingsOpen(false)}
          />
        </Suspense>
      )}

      {finderOpen && (
        <Suspense fallback={null}>
          <PracticalFinderModal
            open={finderOpen}
            initialTab={finderTab}
            initialLabId={finderLabId}
            lang={lang}
            t={t}
            onClose={() => setFinderOpen(false)}
            onJumpToOrganPreset={handleJumpToOrganPreset}
          />
        </Suspense>
      )}

      {storyboardDrawerOpen && (
        <Suspense fallback={null}>
          <StoryboardDrawer
            open={storyboardDrawerOpen}
            initialTab={storyboardDrawerTab}
            lang={lang}
            activeChainId={storyboard?.mode === 'story' ? storyboard.chain.id : null}
            activeMythId={storyboard?.mode === 'myth' ? storyboard.myth.id : null}
            onClose={() => setStoryboardDrawerOpen(false)}
            onSelectLifeChain={launchLifeChainScene}
            onSelectMythLab={launchMythLab}
          />
        </Suspense>
      )}
    </div>
  );
};

export default App;
