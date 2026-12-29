import type { AirwayIntervention, AirwayPresetId, AirwayStateId } from '../engines/airway';
import type { AlveolusStateId } from '../engines/alveolus';
import type { BrainPresetId, BrainStateId } from '../engines/brain';
import type { ImmunePresetId, ImmuneStateId } from '../engines/immune';
import type { VeinPresetId, VeinStateId } from '../engines/vein';
import type { SpinePresetId, SpineStateId } from '../engines/spine';
import type { ThyroidPresetId, ThyroidStateId } from '../engines/thyroid';
import type { ToothPresetId, ToothStateId } from '../engines/tooth';
import type { TumorPresetId, TumorStateId } from '../engines/tumor';
import type { PancreasPresetId, PancreasStateId } from '../engines/pancreas';
import type { PelvisMalePresetId, PelvisMaleStateId } from '../engines/pelvisMale';
import type { PelvisFemalePresetId, PelvisFemaleStateId } from '../engines/pelvisFemale';
import type { GallbladderPresetId, GallbladderStateId } from '../engines/gallbladder';
import type { KneePresetId, KneeStateId } from '../engines/knee';
import type { ColonPresetId, ColonStateId } from '../engines/colon';
import type { SinusPresetId, SinusStateId } from '../engines/sinus';
import type { BladderPresetId, BladderStateId } from '../engines/bladder';
import type { BonePresetId, BoneStateId } from '../engines/bone';
import type { MusclePresetId, MuscleStateId } from '../engines/muscle';
import type { EarPresetId, EarStateId, EpleyStage } from '../engines/ear';
import type { EyePresetId, EyeStateId } from '../engines/eye';
import type { HeartPresetId, HeartStateId } from '../engines/heart';
import type { LiverPresetId, LiverStateId } from '../engines/liver';
import type { NephronStateId } from '../engines/nephron';
import type { SkinPresetId, SkinStateId } from '../engines/skin';
import type { StomachPosture, StomachPresetId, StomachStateId } from '../engines/stomach';

export type Lang = 'zh' | 'en';
export type OrganId =
  | 'alveolus'
  | 'nephron'
  | 'stomach'
  | 'heart'
  | 'skin'
  | 'ear'
  | 'eye'
  | 'liver'
  | 'brain'
  | 'immune'
  | 'airway'
  | 'vein'
  | 'spine'
  | 'thyroid'
  | 'tooth'
  | 'tumor'
  | 'pelvis_male'
  | 'pelvis_female'
  | 'pancreas'
  | 'gallbladder'
  | 'knee'
  | 'colon'
  | 'sinus'
  | 'bladder'
  | 'bone'
  | 'muscle';

export interface PrincipleActionItem {
  principle: string;
  action: string;
}

export interface CommonMythItem {
  myth: string;
  reality: string;
}

export interface ClinicalCardCopy {
  badge: string;
  title: string;
  mechanismBrief: string;
  symptoms: string[];
  possibleConditions: string[];
  temporaryActions: string[];
  redFlags: string[];
  principleToAction: PrincipleActionItem[];
  commonMyths: CommonMythItem[];
}

export interface MechanismStep {
  step: string;
  title: string;
  body: string;
  formula?: string;
  takeaway?: string;
}

export interface OrganMetaCopy {
  shortName: string;
  title: string;
  subtitle: string;
  unitTag: string;
  calloutLabels: Record<string, string>;
  legendItems: { key: string; label: string; color: string }[];
  steps: MechanismStep[];
  references: string;
  simplificationNote: string;
}

export interface TranslationBundle {
  brandTitle: string;
  brandSubtitle: string;
  langToggle: string;
  themeAutoHint: string;
  localOnline: string;
  localOffline: string;
  rebuildModel: string;
  rebuilding: string;
  resetDefaults: string;
  toggleLabels: string;
  toggleMotion: string;
  tabs: {
    mechanism: string;
    sandbox: string;
    clinical: string;
  };
  alveolusModes: {
    guided: string;
    causalLab: string;
  };
  guidedUi: {
    prev: string;
    next: string;
    autoPlay: string;
    pausePlay: string;
    stepOf: string;
    focusPart: string;
    compareNormal: string;
    compareEdema: string;
    tryItHint: string;
    causalTakeawayLabel: string;
  };
  causalSectionLabels: {
    cause: string;
    evidence: string;
    effectAndAction: string;
    notesDrawerToggle: string;
  };
  alveolusFlow: {
    stepShortLabels: [string, string, string, string, string];
    causeTag: string;
    evidenceTag: string;
    outcomeTitle: string;
    outcomeSubtitle: string;
    diffusionRateLabel: string;
    co2ClearanceLabel: string;
    transitTimeLabel: string;
    viewOutcomeCta: string;
  };
  nephronFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    filteredLoadLabel: string;
    reabsorbedLabel: string;
    formulaHint: string;
    normal55: string;
    high66: string;
    low44: string;
    normalProtein: string;
    lowProtein: string;
    normalGlucose: string;
    preGlucose: string;
    hypoGlucose: string;
    diabetesGlucose: string;
  };
  stomachFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    normalAcid: string;
    highAcid: string;
    healthyMucus: string;
    nsaidMucus: string;
    normalLes: string;
    relaxedLes: string;
    nightReflux: string;
    leftRelief: string;
  };
  heartFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    diastolicWindowLabel: string;
    cppLabel: string;
    supplyLabel: string;
    demandLabel: string;
    normalHr: string;
    fastHr: string;
    cleanVessel: string;
    plaque68: string;
    plaque86: string;
    restBp: string;
    highBp: string;
  };
  skinFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    tempErrorLabel: string;
    skinTempLabel: string;
    evapEffLabel: string;
    evapPowerLabel: string;
    netHeatLabel: string;
    normalTemp: string;
    feverSet39: string;
    feverBreak: string;
    dryAir: string;
    muggyAir: string;
    hotAmbient: string;
  };
  earFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    stonePosLabel: string;
    cupulaLabel: string;
    vertigoLabel: string;
    durationLabel: string;
    nystagmusLabel: string;
    healthySwayLabel: string;
    playEpleySequence: string;
    clearUtricle: string;
    dislodge75: string;
    uprightStill: string;
    bedRoll108: string;
    slowTurn: string;
    fastTurn: string;
  };
  autoDemoCaptions: Record<OrganId, string[]>;
  challengeUi: {
    buttonLabel: string;
    closeLabel: string;
    correctBadge: string;
    wrongBadge: string;
    nextQuestion: string;
    verify3dHint: string;
  };
  aiUi: {
    askTooltip: string;
    panelTitle: string;
    settingsTitle: string;
    askPlaceholder: string;
    sendBtn: string;
    offlineBadge: string;
    liveBadge: string;
    configBtn: string;
  };
  eyeFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    pupilLabel: string;
    angleLabel: string;
    outflowLabel: string;
    iopLabel: string;
    opticStressLabel: string;
    brightRoom: string;
    darkRoom: string;
    wideAngle: string;
    narrowAngle: string;
    normalProd: string;
    highProd: string;
  };
  liverFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    acetaldehydeLabel: string;
    gshLabel: string;
    napqiLabel: string;
    necrosisLabel: string;
    noAlcohol: string;
    heavyDrink: string;
    aldhNormal: string;
    aldhDeficient: string;
    safeDose: string;
    overdoseDose: string;
    fedState: string;
    fastedState: string;
  };
  brainFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    csfBufferLabel: string;
    icpLabel: string;
    cppLabel: string;
    midlineShiftLabel: string;
    herniationLabel: string;
    noBleed: string;
    lucidBleed: string;
    cliffBleed: string;
    flatHead: string;
    elevated30: string;
  };
  immuneFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    histamineLabel: string;
    mapLabel: string;
    edemaLabel: string;
    airwayLabel: string;
    resistanceLabel: string;
    riskLabel: string;
    noAllergenBtn: string;
    peanutBurstBtn: string;
    earlyMinBtn: string;
    peakMinBtn: string;
    noEpiBtn: string;
    imEpiBtn: string;
  };
  airwayFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    epiglottisSealLabel: string;
    obstructionLabel: string;
    airflowLabel: string;
    pressureLabel: string;
    diaphragmLiftLabel: string;
    expulsionLabel: string;
    openBreathing: string;
    safeSwallow: string;
    partialCough: string;
    waterSlapTrap: string;
    silentChoking: string;
    heimlichBlast: string;
  };
  veinFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    velocityLabel: string;
    pressureLabel: string;
    occlusionLabel: string;
    swellingLabel: string;
    peRiskLabel: string;
    activePumpBtn: string;
    immobileSitBtn: string;
    shortSitBtn: string;
    longFlightBtn: string;
    noMassageBtn: string;
    massageHeatBtn: string;
  };
  spineFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    pressureLabel: string;
    spongeLabel: string;
    bulgeLabel: string;
    nerveLabel: string;
    neutralPostureBtn: string;
    geyouSlouchBtn: string;
    straightBendBtn: string;
    hipHingeBtn: string;
    lightLoadBtn: string;
    heavyBoxBtn: string;
  };
  tumorFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    bmIntegrityLabel: string;
    survivalLabel: string;
    angioLabel: string;
    immuneLabel: string;
    metastasisLabel: string;
    orderlyBtn: string;
    atypiaBtn: string;
    intactBmBtn: string;
    breachBmBtn: string;
    lowVegfBtn: string;
    highVegfBtn: string;
    activeTcellBtn: string;
    pdl1EscapeBtn: string;
    screeningTitle: string;
    screeningSubtitle: string;
    screeningColCancer: string;
    screeningColMethod: string;
    screeningColWho: string;
    screeningRows: { cancer: string; method: string; criteria: string }[];
    screeningGuardNote: string;
  };
  toothFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    plaquePhLabel: string;
    criticalPhLabel: string;
    acidBathLabel: string;
    tubuleFlowLabel: string;
    pulpPressureLabel: string;
    meals3Btn: string;
    sipping11Btn: string;
    mildColdBtn: string;
    iceWaterBtn: string;
    noFlossBtn: string;
    flossFluorideBtn: string;
  };
  thyroidFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    ft4Label: string;
    ft3Label: string;
    tshLabel: string;
    bmrLabel: string;
    hrLabel: string;
    normalIodineBtn: string;
    lowIodineBtn: string;
    hypoDriveBtn: string;
    normalDriveBtn: string;
    hyperDriveBtn: string;
    calmStressBtn: string;
    stormStressBtn: string;
  };
  gallbladderFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    concentrationLabel: string;
    cckLabel: string;
    csiLabel: string;
    efLabel: string;
    pressureLabel: string;
    stoneSizeLabel: string;
    regularFastBtn: string;
    skipBreakfastBtn: string;
    zeroFatBtn: string;
    balancedFatBtn: string;
    greasyFeastBtn: string;
    clearBileBtn: string;
    crystalStoneBtn: string;
    calmEmptyBtn: string;
    colicImpactBtn: string;
    cholangitisFlagBtn: string;
  };
  pancreasFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    peakGlucoseLabel: string;
    nadirGlucoseLabel: string;
    insulinPeakLabel: string;
    homaIrLabel: string;
    ductPressureLabel: string;
    trypsinLabel: string;
    lipaseLabel: string;
    veggieFirstBtn: string;
    highGiCarbBtn: string;
    walkSensitiveBtn: string;
    insulinResistBtn: string;
    safeExocrineBtn: string;
    bingeAlcoholBtn: string;
  };
  pelvisMaleFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    arterialFlowLabel: string;
    venousCongestionLabel: string;
    salvageRateLabel: string;
    dopplerLabel: string;
    dopplerNormal: string;
    dopplerReduced: string;
    dopplerAbsent: string;
    normal0Btn: string;
    twist180Btn: string;
    twist360Btn: string;
    twist540Btn: string;
    golden3hBtn: string;
    delayed14hBtn: string;
  };
  pelvisFemaleFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    vascularityLabel: string;
    bleedRateLabel: string;
    hemoperitoneumLabel: string;
    shockIndexLabel: string;
    follicularBtn: string;
    lutealPeakBtn: string;
    gentleImpactBtn: string;
    sharpImpactBtn: string;
    immediate0hBtn: string;
    maskedDelay6hBtn: string;
  };
  kneeFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    contactStressLabel: string;
    cartilageLabel: string;
    urateSatLabel: string;
    effusionLabel: string;
    dailyWalkBtn: string;
    deepSquatBtn: string;
    normalUaBtn: string;
    highUaBtn: string;
    strongRehabBtn: string;
    weakColdBtn: string;
  };
  colonFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    waterReabsorbedLabel: string;
    bristolLabel: string;
    butyrateLabel: string;
    transitHoursLabel: string;
    barrierLabel: string;
    polypRiskLabel: string;
    highFiberBtn: string;
    lowFiberBtn: string;
    optimalTransitBtn: string;
    slowConstipBtn: string;
    fastDiarrheaBtn: string;
    lowPolypRiskBtn: string;
    highPolypRiskBtn: string;
  };
  sinusFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    ostiumPatencyLabel: string;
    nasalResistanceLabel: string;
    ciliaryBeatLabel: string;
    sinusPressureLabel: string;
    calmAirBtn: string;
    pollenBurstBtn: string;
    dryColdAirBtn: string;
    warmSalineBtn: string;
    noRinseBtn: string;
    blockageBtn: string;
  };
  bladderFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    quickButtons: Record<BladderPresetId, string>;
  };
  boneFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    quickButtons: Record<BonePresetId, string>;
  };
  muscleFlow: {
    stepShortLabels: [string, string, string, string, string];
    outcomeSubtitle: string;
    quickButtons: Record<MusclePresetId, string>;
  };
  presetsLabel: string;
  metricsSection: string;
  chartTitleAlveolus: string;
  chartTitleNephron: string;
  chartTitleStomach: string;
  chartTitleHeart: string;
  chartTitleSkin: string;
  chartTitleEar: string;
  chartTitleEye: string;
  chartTitleLiver: string;
  chartTitleBrain: string;
  chartTitleImmune: string;
  chartTitleAirway: string;
  chartTitleVein: string;
  chartTitleSpine: string;
  chartTitleTooth: string;
  chartTitleThyroid: string;
  chartTitleGallbladder: string;
  chartTitleTumor: string;
  chartTitlePancreas: string;
  chartTitlePelvisMale: string;
  chartTitlePelvisFemale: string;
  chartTitleKnee: string;
  chartTitleColon: string;
  chartTitleSinus: string;
  chartTitleBladder: string;
  chartTitleBone: string;
  chartTitleMuscle: string;
  clinicalSections: {
    symptoms: string;
    conditions: string;
    actions: string;
    redFlags: string;
    principleToAction: string;
    commonMyths: string;
    principleLabel: string;
    actionLabel: string;
    mythLabel: string;
    realityLabel: string;
    disclaimer: string;
  };
  notes: {
    title: string;
    storageSqlite: string;
    storageBrowser: string;
    placeholder: string;
    saveSnapshot: string;
    savedToast: string;
    empty: string;
    delete: string;
    applyParams: string;
  };
  alveolusControls: {
    ventilation: { label: string; unit: string; hint: string };
    membraneThickness: { label: string; unit: string; hint: string };
    bloodFlow: { label: string; unit: string; hint: string };
    inspiredO2Pct: { label: string; unit: string; hint: string };
    presets: Record<'normal' | 'altitude' | 'edema' | 'hypoventilation', string>;
    metrics: {
      pao2: string;
      sao2: string;
      paco2: string;
      vq: string;
    };
  };
  nephronControls: {
    bloodGlucose: { label: string; unit: string; hint: string };
    glomerularPressure: { label: string; unit: string; hint: string };
    oncoticPressure: { label: string; unit: string; hint: string };
    presets: Record<'normal' | 'prediabetes' | 'diabetes' | 'hypoglycemia' | 'low_protein', string>;
    metrics: {
      nfp: string;
      gfr: string;
      urineGlucose: string;
      dailyUrine: string;
      sglt2Load: string;
    };
  };
  stomachControls: {
    acidLoad: { label: string; unit: string; hint: string };
    lesTone: { label: string; unit: string; hint: string };
    mucosaBarrier: { label: string; unit: string; hint: string };
    posture: {
      label: string;
      hint: string;
      options: Record<StomachPosture, string>;
    };
    presets: Record<StomachPresetId, string>;
    metrics: {
      gastricPh: string;
      refluxRisk: string;
      mucosaInjury: string;
      barrierBalance: string;
    };
  };
  heartControls: {
    heartRate: { label: string; unit: string; hint: string };
    plaqueStenosisPct: { label: string; unit: string; hint: string };
    systolicBp: { label: string; unit: string; hint: string };
    diastolicBp: { label: string; unit: string; hint: string };
    presets: Record<HeartPresetId, string>;
    metrics: {
      diastolicFrac: string;
      cpp: string;
      supplyDemand: string;
      demand: string;
    };
  };
  skinControls: {
    setPointC: { label: string; unit: string; hint: string };
    coreTempC: { label: string; unit: string; hint: string };
    ambientTempC: { label: string; unit: string; hint: string };
    humidityPct: { label: string; unit: string; hint: string };
    presets: Record<SkinPresetId, string>;
    metrics: {
      tempError: string;
      vasodilation: string;
      evapCooling: string;
      netHeat: string;
    };
  };
  earControls: {
    otolithBurden: { label: string; unit: string; hint: string };
    headPitchDeg: { label: string; unit: string; hint: string };
    headTurnSpeed: { label: string; unit: string; hint: string };
    epleyStage: {
      label: string;
      hint: string;
      stages: Record<EpleyStage, string>;
    };
    presets: Record<EarPresetId, string>;
    metrics: {
      cupulaDeflection: string;
      vertigoIntensity: string;
      nystagmus: string;
      duration: string;
    };
  };
  eyeControls: {
    ambientLightPct: { label: string; unit: string; hint: string };
    angleWidthDeg: { label: string; unit: string; hint: string };
    aqueousProduction: { label: string; unit: string; hint: string };
    presets: Record<EyePresetId, string>;
    metrics: {
      pupil: string;
      angle: string;
      outflow: string;
      iop: string;
    };
  };
  liverControls: {
    alcoholUnits: { label: string; unit: string; hint: string };
    aldh2Deficient: { label: string; hint: string };
    acetaminophenMg: { label: string; unit: string; hint: string };
    fastingHours: { label: string; unit: string; hint: string };
    presets: Record<LiverPresetId, string>;
    metrics: {
      acetaldehyde: string;
      gsh: string;
      napqi: string;
      necrosis: string;
    };
  };
  brainControls: {
    hematomaMl: { label: string; unit: string; hint: string };
    bleedRateMlPerHr: { label: string; unit: string; hint: string };
    headElevationDeg: { label: string; unit: string; hint: string };
    presets: Record<BrainPresetId, string>;
    metrics: {
      csfBuffer: string;
      icp: string;
      cpp: string;
      shift: string;
    };
  };
  immuneControls: {
    allergenLoad: { label: string; unit: string; hint: string };
    minutesElapsed: { label: string; unit: string; hint: string };
    epinephrineDoseMg: { label: string; unit: string; hint: string };
    presets: Record<ImmunePresetId, string>;
    metrics: {
      histamine: string;
      map: string;
      airway: string;
      resistance: string;
    };
  };
  airwayControls: {
    swallowPhasePct: { label: string; unit: string; hint: string };
    obstructionPct: { label: string; unit: string; hint: string };
    intervention: {
      label: string;
      hint: string;
      options: Record<AirwayIntervention, string>;
    };
    thrustForcePct: { label: string; unit: string; hint: string };
    presets: Record<AirwayPresetId, string>;
    metrics: {
      epiglottisSeal: string;
      effectiveObstruction: string;
      airwayPressure: string;
      expulsionProb: string;
    };
  };
  veinControls: {
    sittingHours: { label: string; unit: string; hint: string };
    anklePumpPerHr: { label: string; unit: string; hint: string };
    calfMassageForce: { label: string; unit: string; hint: string };
    presets: Record<VeinPresetId, string>;
    metrics: {
      velocity: string;
      pressure: string;
      occlusion: string;
      peRisk: string;
    };
  };
  spineControls: {
    lumbarFlexionDeg: { label: string; unit: string; hint: string };
    loadAndHoldKg: { label: string; unit: string; hint: string };
    hipHingeAndBreakPct: { label: string; unit: string; hint: string };
    presets: Record<SpinePresetId, string>;
    metrics: {
      pressure: string;
      sponge: string;
      bulge: string;
      nerve: string;
    };
  };
  tumorControls: {
    mutationLoadPct: { label: string; unit: string; hint: string };
    mmpInvasionPct: { label: string; unit: string; hint: string };
    pdl1EscapePct: { label: string; unit: string; hint: string };
    presets: Record<TumorPresetId, string>;
    metrics: {
      bmIntegrity: string;
      survival5y: string;
      angiogenesis: string;
      immuneClearance: string;
    };
  };
  toothControls: {
    sugarExposureFreq: { label: string; unit: string; hint: string };
    flossFluoridePct: { label: string; unit: string; hint: string };
    thermalStimulus: { label: string; unit: string; hint: string };
    presets: Record<ToothPresetId, string>;
    metrics: {
      plaquePh: string;
      acidBath: string;
      tubuleFlow: string;
      pulpPressure: string;
    };
  };
  thyroidControls: {
    follicleDrivePct: { label: string; unit: string; hint: string };
    iodineSupplyPct: { label: string; unit: string; hint: string };
    sympatheticStressPct: { label: string; unit: string; hint: string };
    presets: Record<ThyroidPresetId, string>;
    metrics: {
      ft4: string;
      tsh: string;
      bmr: string;
      hr: string;
    };
  };
  gallbladderControls: {
    fastingHours: { label: string; unit: string; hint: string };
    mealFatGrams: { label: string; unit: string; hint: string };
    stoneBurdenPct: { label: string; unit: string; hint: string };
    presets: Record<GallbladderPresetId, string>;
    metrics: {
      csi: string;
      concentration: string;
      pressure: string;
      stoneSize: string;
    };
  };
  pancreasControls: {
    mealGlycemicLoad: { label: string; unit: string; hint: string };
    insulinSensitivityPct: { label: string; unit: string; hint: string };
    bingeFatAlcoholPct: { label: string; unit: string; hint: string };
    presets: Record<PancreasPresetId, string>;
    metrics: {
      peakGlucose: string;
      nadirGlucose: string;
      ductPressure: string;
      lipase: string;
    };
  };
  pelvisMaleControls: {
    torsionAngleDeg: { label: string; unit: string; hint: string };
    elapsedHours: { label: string; unit: string; hint: string };
    bellClapperLaxity: { label: string; unit: string; hint: string };
    presets: Record<PelvisMalePresetId, string>;
    metrics: {
      arterialFlow: string;
      venousCongestion: string;
      salvageRate: string;
      doppler: string;
    };
  };
  pelvisFemaleControls: {
    cycleDay: { label: string; unit: string; hint: string };
    intraAbdominalImpact: { label: string; unit: string; hint: string };
    delayHours: { label: string; unit: string; hint: string };
    presets: Record<PelvisFemalePresetId, string>;
    metrics: {
      vascularity: string;
      hemoperitoneum: string;
      shockIndex: string;
      hbDrop: string;
    };
  };
  kneeControls: {
    jointLoadIndex: { label: string; unit: string; hint: string };
    serumUricAcidUmolL: { label: string; unit: string; hint: string };
    rehabSupportPct: { label: string; unit: string; hint: string };
    presets: Record<KneePresetId, string>;
    metrics: {
      contactStress: string;
      cartilage: string;
      urateSat: string;
      effusion: string;
    };
  };
  colonControls: {
    dietaryFiberGrams: { label: string; unit: string; hint: string };
    transitSpeedPct: { label: string; unit: string; hint: string };
    mucosaRiskLoadPct: { label: string; unit: string; hint: string };
    presets: Record<ColonPresetId, string>;
    metrics: {
      waterReabsorbed: string;
      bristolScale: string;
      butyrateScfa: string;
      polypRisk: string;
    };
  };
  sinusControls: {
    allergenIrritantLoad: { label: string; unit: string; hint: string };
    mucosalDrynessColdPct: { label: string; unit: string; hint: string };
    salineIrrigationPct: { label: string; unit: string; hint: string };
    presets: Record<SinusPresetId, string>;
    metrics: {
      ostiumPatency: string;
      nasalResistance: string;
      ciliaryBeat: string;
      sinusPressure: string;
    };
  };
  bladderControls: {
    dailyWaterL: { label: string; unit: string; hint: string };
    holdingHours: { label: string; unit: string; hint: string };
    stoneUtiLoadPct: { label: string; unit: string; hint: string };
    presets: Record<BladderPresetId, string>;
    metrics: {
      urineOsmolalityMosm: string;
      intravesicalPressureCmH2O: string;
      oxalateSupersatIndex: string;
      utiRiskPct: string;
    };
  };
  boneControls: {
    mechanicalLoadPct: { label: string; unit: string; hint: string };
    calciumVitDSupplyPct: { label: string; unit: string; hint: string };
    remodelingImbalancePct: { label: string; unit: string; hint: string };
    presets: Record<BonePresetId, string>;
    metrics: {
      bmdTScore: string;
      compressiveStrengthPct: string;
      trabecularPorosityPct: string;
      fractureRiskPct: string;
    };
  };
  muscleControls: {
    eccentricLoadPct: { label: string; unit: string; hint: string };
    hydrationElectrolytePct: { label: string; unit: string; hint: string };
    acuteCareMistakePct: { label: string; unit: string; hint: string };
    presets: Record<MusclePresetId, string>;
    metrics: {
      zLineMicrotearPct: string;
      edemaIndexPct: string;
      crampRiskPct: string;
      recoveryDays: string;
      supercompScore: string;
    };
  };
  bodyAtlas: {
    backToAtlas: string;
    headerBadge: string;
    plateTag: string;
    male: string;
    female: string;
    layerOrgans: string;
    layerSurface: string;
    unlockedBadge: string;
    enterCta: string;
    modulesHeading: string;
    legendActive: string;
    legendPlanned: string;
    genderNoteMale: string;
    genderNoteFemale: string;
    plannedBrain: string;
    plannedLiver: string;
    plannedMalePelvis: string;
    plannedFemalePelvis: string;
    organCards: Record<OrganId, { summary: string; triggers: [string, string, string] }>;
  };
  organs: Record<OrganId, OrganMetaCopy>;
  alveolusStates: Record<AlveolusStateId, ClinicalCardCopy>;
  nephronStates: Record<NephronStateId, ClinicalCardCopy>;
  stomachStates: Record<StomachStateId, ClinicalCardCopy>;
  heartStates: Record<HeartStateId, ClinicalCardCopy>;
  skinStates: Record<SkinStateId, ClinicalCardCopy>;
  earStates: Record<EarStateId, ClinicalCardCopy>;
  eyeStates: Record<EyeStateId, ClinicalCardCopy>;
  liverStates: Record<LiverStateId, ClinicalCardCopy>;
  brainStates: Record<BrainStateId, ClinicalCardCopy>;
  immuneStates: Record<ImmuneStateId, ClinicalCardCopy>;
  airwayStates: Record<AirwayStateId, ClinicalCardCopy>;
  veinStates: Record<VeinStateId, ClinicalCardCopy>;
  spineStates: Record<SpineStateId, ClinicalCardCopy>;
  toothStates: Record<ToothStateId, ClinicalCardCopy>;
  thyroidStates: Record<ThyroidStateId, ClinicalCardCopy>;
  gallbladderStates: Record<GallbladderStateId, ClinicalCardCopy>;
  tumorStates: Record<TumorStateId, ClinicalCardCopy>;
  pancreasStates: Record<PancreasStateId, ClinicalCardCopy>;
  pelvisMaleStates: Record<PelvisMaleStateId, ClinicalCardCopy>;
  pelvisFemaleStates: Record<PelvisFemaleStateId, ClinicalCardCopy>;
  kneeStates: Record<KneeStateId, ClinicalCardCopy>;
  colonStates: Record<ColonStateId, ClinicalCardCopy>;
  sinusStates: Record<SinusStateId, ClinicalCardCopy>;
  bladderStates: Record<BladderStateId, ClinicalCardCopy>;
  boneStates: Record<BoneStateId, ClinicalCardCopy>;
  muscleStates: Record<MuscleStateId, ClinicalCardCopy>;
}

export const TRANSLATIONS: Record<Lang, TranslationBundle> = {
  zh: {
    brandTitle: 'NH MNK',
    brandSubtitle: '基础医学机制与常识图谱',
    langToggle: 'EN',
    themeAutoHint: '切换明暗主题',
    localOnline: '本地助手已连接 · SQLite',
    localOffline: '纯静态模式 · 浏览器本地存储',
    rebuildModel: 'Blender 重建模型',
    rebuilding: '正在调用 Blender...',
    resetDefaults: '恢复正常稳态',
    toggleLabels: '解剖标注',
    toggleMotion: '暂停/继续动态',
    tabs: {
      mechanism: '机制拆解',
      sandbox: '参数沙盒',
      clinical: '外显与应对',
    },
    alveolusModes: {
      guided: '机制动态导览',
      causalLab: '因果实验室',
    },
    guidedUi: {
      prev: '上一步',
      next: '下一步',
      autoPlay: '自动演示',
      pausePlay: '暂停演示',
      stepOf: '步骤 {current} / {total}',
      focusPart: '当前聚焦结构',
      compareNormal: '正常 0.5 μm',
      compareEdema: '肺水肿 2.3 μm',
      tryItHint: '进入因果实验室自由调参 →',
      causalTakeawayLabel: '日常行动因果提示',
    },
    causalSectionLabels: {
      cause: '因 · 生理扰动',
      evidence: '证 · 实时数据与氧离曲线',
      effectAndAction: '果与策 · 外显症状与行动推导',
      notesDrawerToggle: '学习笔记与参数快照',
    },
    alveolusFlow: {
      stepShortLabels: ['通气', '屏障', '氧合', '排碳', '果与策'],
      causeTag: '因 · 手动调节',
      evidenceTag: '证 · 实时反馈',
      outcomeTitle: '综合外显与应对决策',
      outcomeSubtitle: '基于你在第 01–04 步调出的实时生理参数，观察身体会呈现的外显体征与推导对策',
      diffusionRateLabel: '相对弥散通量',
      co2ClearanceLabel: 'CO₂ 清除速率',
      transitTimeLabel: '红细胞停留时间',
      viewOutcomeCta: '查看第 05 步：外显症状与应对 →',
    },
    nephronFlow: {
      stepShortLabels: ['滤过压', '超滤过', '重吸收', '肾糖阈', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的实时血压、蛋白与血糖参数，观察外显体征与应对方案',
      filteredLoadLabel: '滤过糖负荷',
      reabsorbedLabel: 'SGLT2 重吸收',
      formulaHint: 'NFP = PGC − (PBS 15 + πGC)',
      normal55: '正常 55',
      high66: '高压 66',
      low44: '低灌注 44',
      normalProtein: '正常蛋白 30',
      lowProtein: '低蛋白水肿 21',
      normalGlucose: '正常 5.2',
      preGlucose: '高血糖预警 8.6',
      hypoGlucose: '急性低血糖 3.1',
      diabetesGlucose: '糖尿病溢出 15.8',
    },
    stomachFlow: {
      stepShortLabels: ['酸负荷', '黏液盾', '阀门', '体位', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的酸负荷、黏液防线、阀门张力与体位，查看外显症状与应对方案',
      normalAcid: '正常 4.0',
      highAcid: '高酸 8.2',
      healthyMucus: '健康防线 92%',
      nsaidMucus: '空腹布洛芬 32%',
      normalLes: '正常紧闭 20',
      relaxedLes: '宵夜松弛 9',
      nightReflux: '夜间平躺反酸',
      leftRelief: '左侧卧缓解',
    },
    heartFlow: {
      stepShortLabels: ['瓣膜泵血', '舒张供血', '斑块狭窄', '供需失衡', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的心率、血压与冠脉狭窄度，观察心肌缺血外显与应对方案',
      diastolicWindowLabel: '舒张期占比',
      cppLabel: '冠脉灌注压 CPP',
      supplyLabel: '冠脉供氧指数',
      demandLabel: '心肌耗氧指数',
      normalHr: '静息 72',
      fastHr: '心动过速 145',
      cleanVessel: '通畅 0%',
      plaque68: '中重度斑块 68%',
      plaque86: '极重度狭窄 86%',
      restBp: '正常 118/76',
      highBp: '高压 168/98',
    },
    skinFlow: {
      stepShortLabels: ['调定点', '血管阀', '蒸发散热', '热平衡', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的下丘脑调定点、核心体温与温湿度，区分发热与中暑并推导对策',
      tempErrorLabel: '体温误差 (核心−调定点)',
      skinTempLabel: '体表皮温',
      evapEffLabel: '蒸发效率',
      evapPowerLabel: '蒸发散热功率',
      netHeatLabel: '净产热平衡',
      normalTemp: '正常 37.0°C',
      feverSet39: '寒战升温期',
      feverBreak: '退热出汗期',
      dryAir: '干爽 45% RH',
      muggyAir: '闷湿 86% RH',
      hotAmbient: '高温 38°C',
    },
    earFlow: {
      stepShortLabels: ['正常陀螺仪', '耳石脱落', '假旋转', '手法复位', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的耳石负荷、头位角度与 Epley 复位进度，区分良性耳石症与中枢卒中',
      stonePosLabel: '耳石管腔位置',
      cupulaLabel: '壶腹嵴帽偏斜',
      vertigoLabel: '眩晕强度',
      durationLabel: '单次持续时长',
      nystagmusLabel: '眼震频率',
      healthySwayLabel: '瞬时角速度感应',
      playEpleySequence: '一键连播 4 步复位',
      clearUtricle: '稳固归位 0%',
      dislodge75: '脱落入管 75%',
      uprightStill: '直立静止 0°',
      bedRoll108: '躺平翻身 108°',
      slowTurn: '缓慢转头',
      fastTurn: '猛然翻身',
    },
    autoDemoCaptions: {
      alveolus: [
        '正在演示：通气量骤降 → 肺泡氧分压随吸气减少而跌落',
        '正在演示：血气屏障 0.5 → 2.4 μm 肺水肿增厚，氧气弥散锐减',
        '正在演示：毛细血管血流变化与血红蛋白氧离曲线实时联动',
        '正在演示：通气不足引发 CO₂ 潴留与逆向清除受阻',
        '正在演示：汇总肺水肿失衡下的外显体征与原理应对策略',
      ],
      nephron: [
        '正在演示：肾小球血压 PGC 波动驱动净滤过压与 GFR 变化',
        '正在演示：低蛋白血症拉低胶体渗透压，打破 Starling 滤过平衡',
        '正在演示：血糖升至 9.4 mmol/L，近曲小管 SGLT2 逼近满负荷',
        '正在演示：血糖冲破 10 mmol/L 肾糖阈，尿糖溢出并触发渗透性利尿',
        '正在演示：汇总糖尿病高血糖溢出状态下的多尿口渴机制与对策',
      ],
      stomach: [
        '正在演示：空腹胃酸负荷飙升，胃腔 pH 跌向 1.4 强酸区',
        '正在演示：空腹服布洛芬削薄黏液-碳酸氢盐盾，胃黏膜充血受损',
        '正在演示：宵夜高脂与酒精松弛 LES 阀门，抗反流屏障洞开',
        '正在演示：平躺/右侧卧胃酸直冲食管 → 切换左侧卧借重力瞬间止反流',
        '正在演示：汇总夜间胃食管反流的外显烧心与左侧卧应对方案',
      ],
      heart: [
        '正在演示：心率飙升至 145 bpm，冠脉舒张期灌注窗口从 67% 急剧压缩',
        '正在演示：舒张压下滑削弱冠脉灌注压 CPP，心肌供血驱动减弱',
        '正在演示：左前降支脂质斑块生长至 78%，按泊肃叶定律截断血流',
        '正在演示：狭窄叠加高耗氧触发供需失衡，下游心肌呈现缺血变色',
        '正在演示：汇总劳力性心绞痛的外显压榨痛、红旗与急救对策',
      ],
      skin: [
        '正在演示：感染上调下丘脑调定点至 39.2°C，血管收缩、寒战起鸡皮疙瘩',
        '正在演示：调定点回落进入退热期，皮肤血管充分扩张泛红并排汗散热',
        '正在演示：气温 37°C 叠加 88% 高湿闷热，汗珠滞留汗孔而蒸发散热崩溃',
        '正在演示：核心体温冲破 40.3°C 且净产热持续为正，滑向致命热射病',
        '正在演示：汇总“发热 vs 中暑”机制分界与快速物理降温救命原则',
      ],
      ear: [
        '正在演示：健康内耳陀螺仪随转头产生瞬时内淋巴惯性摆动，头停即止',
        '正在演示：耳石从椭圆囊耳石膜松脱，顺重力坠入最低垂的后半规管',
        '正在演示：躺平翻身让脱落耳石像活塞拖拽内淋巴，顶弯嵴帽触发 84% 假旋转',
        '正在演示：Epley 4 步重力复位，引导耳石翻过总脚滚回椭圆囊，眩晕归零',
        '正在演示：汇总耳石症发作体征、BE FAST 中风鉴别与手法复位对策',
      ],
      eye: [
        '正在演示：房水由睫状体持续分泌，绕过晶状体经瞳孔流入前房并从小梁网排出',
        '正在演示：关灯暗环境使瞳孔散大，虹膜向周边堆叠收窄浅前房房角',
        '正在演示：狭小房角被散大虹膜堵死，房水外流骤降、眼压飙升至 50+ mmHg',
        '正在演示：持续高眼压压迫视神经乳头，诱发虹视、眼胀剧痛与恶心呕吐',
        '正在演示：汇总急性闭角型青光眼急救红旗与暗处用眼防病策略',
      ],
      liver: [
        '正在演示：门静脉富营养与药物血液经肝血窦流向中央静脉，第 3 区代谢酶最密集',
        '正在演示：ALDH2 缺陷者饮酒后乙醛无法及时清除，迅速引发“上脸”毒害',
        '正在演示：超量对乙酰氨基酚叠加饮酒与空腹，飞速耗干第 3 区谷胱甘肽护盾',
        '正在演示：GSH 枯竭后毒性代谢物 NAPQI 溢出，直接攻击中央静脉周肝细胞',
        '正在演示：汇总酒精脸红真相与感冒药叠加致急性肝损伤避坑对策',
      ],
      brain: [
        '正在演示：刚性颅骨内脑组织、血液与脑脊液总容积恒定（Monro-Kellie 定律）',
        '正在演示：早期硬膜外出血被挤出脑脊液缓冲，颅压看似正常——高危“中间清醒期”',
        '正在演示：血肿超 48 mL 耗尽代偿空间，颅内压沿指数曲线断崖飙升、中线右移',
        '正在演示：高颅压压迫脑干生命中枢，触发剧烈呕吐、嗜睡与单侧瞳孔散大',
        '正在演示：汇总头部外伤 24–48 小时监护清单与脑疝急诊红旗',
      ],
      immune: [
        '正在演示：过敏原桥联肥大细胞表面 IgE 受体，瞬间引爆脱颗粒并向微血管倾泻组胺',
        '正在演示：组胺风暴令全身小动脉暴扩并撕开内皮间隙致血浆外渗，血压（MAP）坠入休克',
        '正在演示：渗漏血浆涌入疏松的声门与声带黏膜下层，声门裂急剧肿闭触发吸气喘鸣与窒息',
        '正在演示：大腿前外侧肌注 0.3 mg 肾上腺素，α₁ 强效缩血管消肿 + β₂ 舒张支气管快速逆转危象',
        '正在演示：汇总过敏声嘶/喉紧/喘鸣急救清单、肌注肾上腺素铁律与防范双相反应反弹策略',
      ],
      airway: [
        '正在演示：咽喉十字路口——吞咽瞬间弹性会厌翻盖严密盖住气管，食物安全滑入后方食管',
        '正在演示：异物卡在声门裂——喝水、吞饭团或直立乱拍背只会顺势把异物怼得更紧更深',
        '正在演示：关键分界——能大力咳嗽出声时切勿干预，站旁守护鼓励继续咳嗽排异',
        '正在演示：完全失声窒息——上腹内上冲击顶升膈肌压缩肺内残气，按波义耳定律把肺变成高压气枪',
        '正在演示：汇总有效咳嗽与沉默窒息分界、海姆立克定位及婴幼儿/孕妇/昏迷急救红旗',
      ],
      vein: [
        '正在演示：小腿肌肉泵规律挤压深静脉，单向双叶瓣膜接力送血回心',
        '正在演示：连续久坐不动致肌肉泵停摆，瓣窦口袋形成低氧涡流瘀滞',
        '正在演示：瓣窦内红细胞与纤维蛋白凝结蔓延成深静脉血栓（DVT），引发单侧小腿肿痛',
        '正在演示：不当热敷扩管与揉按挤压令血栓脱落，直冲右心与肺动脉诱发致命肺栓塞',
        '正在演示：汇总每小时踝泵运动预防方案与单侧小腿肿痛急诊避坑红旗',
      ],
      spine: [
        '正在演示：同心层状纤维环包裹富水髓核，靠软骨终板“受压排废—减压吸水”海绵效应交换营养',
        '正在演示：葛优躺塌腰与直腿弯腰使上位椎体前倾楔形夹压，椎间盘内压骤升并锁死海绵换水',
        '正在演示：前侧高压把凝胶状髓核挤向较薄的后外侧纤维环薄弱口，形成膨出与突出',
        '正在演示：后外侧突出髓核直接顶压椎间孔出口神经根与背根神经节，触发坐骨神经放射麻痛',
        '正在演示：对比直腿弯腰与屈髋屈膝搬重物，汇总日常护腰机制与马尾综合征急诊红旗',
      ],
      tumor: [
        '正在演示：正常上皮细胞单层齐整排列，抑癌基因 p53 定期巡检修复或启动凋亡，维持稳定更新',
        '正在演示：突变累积导致刹车失灵、细胞核增大深染并向上堆叠（原位癌），但下方金色基底膜仍完整',
        '正在演示：癌细胞分泌蛋白酶 MMP 溶解基底膜向下浸润，同时释放 VEGF 劫持血管长出新生分支并借血流转移',
        '正在演示：肿瘤表面高表达 PD-L1 伪装“免检通行证”，令巡逻 CD8+ T 细胞耗竭失能、肿瘤加速扩张',
        '正在演示：汇总基底膜分界、五年生存率窗口反差、结节/肿瘤标志物避坑与分人群早筛金标准',
      ],
      tooth: [
        '正在演示：磨牙珍珠牙釉质表层在牙菌斑产酸攻击下压破 pH 5.5 临界线，钙磷离子持续溶出脱矿',
        '正在演示：“全天小口慢抿甜饮”令 Stephan pH 曲线锯齿状死锁在酸海下方，牙齿全天无暇再矿化',
        '正在演示：Brännström 流体力学效应——冰水触发暴露牙本质小管内液体瞬间流动，拉扯髓角三叉神经末梢',
        '正在演示：每日牙线清除邻面盲区菌斑、含氟牙膏少漱口构建氟磷灰石护盾，并识别急性牙髓炎夜间平躺跳痛红旗',
        '正在演示：综合评估 Stephan 酸蚀时长、牙本质流体敏感与牙髓腔高压风险，输出科学防龋与就医分界',
      ],
      thyroid: [
        '正在演示：颈前蝴蝶形甲状腺包绕气管，微观滤泡上皮摄碘合成甲状腺球蛋白储于琥珀胶质腔',
        '正在演示：T3/T4 随血液进入全身细胞充当代谢油门，直接调控基础代谢率、产热与心肌交感兴奋',
        '正在演示：下丘脑-垂体 TSH 对数负反馈轴反向调节——甲减 FT4↓ 时 TSH 飙高，甲亢 FT4↑ 时 TSH 压零',
        '正在演示：未控甲亢叠加感染剧烈应激触发甲状腺危象，识别异常情绪与体征背后的甲功五项线索',
        '正在演示：汇总甲减 vs 甲亢体检单反向读法、日常症状排查与甲状腺危象急诊红旗',
      ],
      gallbladder: [
        '正在演示：肝脏持续分泌稀薄肝胆汁，梨形胆囊借蜂窝黏膜主动吸水浓缩 5–10 倍并暂存',
        '正在演示：含适量油脂的食物抵达十二指肠触发胆囊收缩素（CCK），推动胆囊收缩并舒张 Oddi 括约肌排空乳化脂肪',
        '正在演示：长期不吃早饭/极端零脂致空腹 >12–16 小时，过度浓缩使胆固醇过饱和（CSI > 1.0）析出结晶滚成结石',
        '正在演示：油腻大餐引发 CCK 猛缩将结石卡死在狭窄胆囊颈（Murphy 征），若合并高热寒战黄疸（Charcot 三联征）立即急诊',
        '正在演示：汇总规律吃早饭留适量好油、防空腹析石机制、餐后胆绞痛应对与急性化脓性胆管炎急诊红旗',
      ],
      pancreas: [
        '正在演示：胰腺头体尾剖面揭示“98% 外分泌腺泡 + 2% 胰岛 β 细胞”双面工厂，β 细胞分泌胰岛素开锁降糖',
        '正在演示：高 GI 精制碳水让血糖垂直冲峰迫使胰岛素超调，引发餐后犯困、反应性低血糖与胰岛素抵抗',
        '正在演示：外分泌消化酶平时锁定为未激活酶原，沿主胰管经十二指肠 Vater 壶腹共同通道排入才解锁',
        '正在演示：暴饮暴食叠加高脂与烈酒致 Vater 壶腹痉挛或胆石堵口，胰蛋白酶管内提前激活“自我消化”引爆急性胰腺炎',
        '正在演示：汇总先菜肉后主食 + 餐后散步 15 分钟稳糖法，以及大油大酒后束带状刀割痛急诊红旗',
      ],
      pelvis_male: [
        '正在演示：高位鞘膜附着（钟摆畸形）令睾丸悬空，精索承载唯一睾丸动脉与蔓状静脉丛',
        '正在演示：提睾肌痉挛带动精索绕轴拧转，低压蔓状静脉率先受压淤血、坚韧白膜内压暴涨',
        '正在演示：扭转跨过 360° 切断睾丸动脉血供，实质转向缺血紫绀，阴囊彩超血流信号消失',
        '正在演示：追踪黄金 6 小时保睾时间窗——6 小时内手术复位存活率极高，硬扛到天亮断崖坏死',
        '正在演示：汇总精索扭转与附睾炎鉴别、托举不缓解红旗与立刻急诊彩超的保睾底线',
      ],
      pelvis_female: [
        '正在演示：排卵后第 18–26 天形成成熟黄体，囊壁布满缺乏弹力肌层的脆弱新生毛细血管网',
        '正在演示：经前期剧烈运动或外力撞击令黄体囊壁撕裂，活动性出血瞬间涌入盆腔',
        '正在演示：游离血液受重力汇集于直肠子宫陷凹（道格拉斯窝），压迫直肠引发肛门坠胀感',
        '正在演示：自行服止痛药掩盖剧痛延误就医，休克指数悄然飙升；急诊超声 + hCG 同步排除异位妊娠',
        '正在演示：汇总经前单侧下腹撕裂痛识别、肛门坠胀/头晕冷汗红旗与急诊超声排查流程',
      ],
      knee: [
        "正在演示：股骨髁-胫骨平台光滑透明软骨、C 形楔状半月板与交叉韧带协同减震稳态",
        "正在演示：反复深蹲/爬楼冲击推高接触应力，挤压磨损半月板与透明软骨（软骨变薄）",
        "正在演示：血尿酸跨过 420 μmol/L 溶解阈值形成过饱和，滑膜缘析出针状尿酸盐（MSU）结晶",
        "正在演示：针状结晶引爆滑膜急性充血与关节积液；强健股四头肌、护膝与饮水保暖可显著减负",
        "正在演示：汇总膝关节减震保护习惯、血尿酸 420 警戒线、日常误区与关节红肿高热/交锁急诊红旗",
      ],
      colon: [
        "正在演示：每天约 1500 mL 液态食糜进入盲肠，结肠袋逐段主动回收钠与约 1350 mL 水分，把稀粥塑形为柔软成形便",
        "正在演示：膳食纤维躲过小肠消化直抵结肠，喂养共生菌群发酵产丁酸（SCFA），滋养隐窝上皮并加固双层黏液屏障",
        "正在演示：结肠传输速度决定吸水时间窗——过慢（>65 h）过度抽干致硬结便秘，过快（<10 h）来不及吸水致水样腹泻与脱水",
        "正在演示：长期低纤维与慢性黏膜刺激可促发腺瘤性息肉，但从息肉到癌变往往历经 5–10 年，使 45 岁起肠镜早筛极具拦截价值",
        "正在演示：汇总高纤维饮食+饮水运动稳态、便秘/腹泻力学应对、45 岁起结肠镜筛查窗口与便血/排便突变红旗",
      ],
      sinus: [
        "正在演示：三对卷曲鼻甲借丰富静脉海绵体为吸入空气加温加湿，前下鼻中隔利特尔区血管黏膜菲薄",
        "正在演示：放大呼吸上皮黏液-纤毛扶梯——12–15 Hz 纤毛在水样溶胶层中划动，逆重力推送顶层黏液毯清运灰尘",
        "正在演示：2–4 mm 窦口鼻道复合体（OMC）遵循泊肃叶 r⁴ 定律，黏膜稍肿即触发引流断崖与上颌窦积液",
        "正在演示：经鼻咽侧壁咽鼓管解剖路径对比——双侧猛擤易致中耳反流，张嘴前倾 37℃ 等渗盐水轻柔冲洗更安全",
        "正在演示：汇总过敏性鼻炎、干冷阻塞与急性鼻窦积液机制差异、安全洗鼻动作与单侧血涕/眶周肿胀就医红旗",
      ],
      bladder: [
        "第一步观察正常膀胱：三层交错的逼尿肌与内壁 3D 黏膜皱襞在 100–380 mL 区间保持拉普拉斯低压平台，后下壁光滑的膀胱三角区衔接双侧斜穿抗反流的输尿管口。",
        "第二步调低饮水量：尿液渗透压迅速升破 950 mOsm/kg，清淡尿液变为深琥珀色，草酸钙过饱和度跨过 1.0 成核线，膀胱底部析出清晰的多面体微结晶。",
        "第三步拉长憋尿时长并提高菌群负荷：膀胱充盈越过 400 mL 测压曲线拐点，内压陡升、残余尿蓄积，机械冲刷中断使上行菌群沿三角区定植并引发痉挛。",
        "第四步进入结石嵌顿急诊态：棘状草酸钙结石下移卡死漏斗形膀胱颈/尿道内口，残余尿超 100 mL、内压冲顶，高压随时可能突破抗反流防线逆行上冲肾盂。",
        "汇总当前工况下的生理结局、循证自护边界、常见误区与明确就医红旗。"
      ],
      bone: [
        "【1/4 稳健重塑】观察股骨近端纵剖：主压与主张骨小梁沿 Wolff 应力轨迹致密互连，红陶破骨与松绿成骨保持动态平衡，T 值正常。",
        "【2/4 久坐缺维D】下调负重刺激并降低钙与维生素 D 供给：继发 PTH 上调促使净重塑转负，T 值跌入 -1.0 ~ -2.5 骨量减少黄线区间。",
        "【3/4 绝经后疏松】拉高破骨亢进失衡度：破骨吸收窝扩大，次级横向细骨小梁明显变细淡出，T 值跌破 -2.5 红线，抗压强度按平方律腰斩。",
        "【4/4 重度高脆性】当力学废用、营养缺口与破骨亢进叠加，松质骨网架空洞化、抗压强度跌至三成以下——提醒及早防跌倒并完成专科骨密度评估。",
        "汇总当前工况下的生理结局、循证自护边界、常见误区与明确就医红旗。"
      ],
      muscle: [
        "先看全貌：骨骼肌像精密套筒般从肌外膜、肌束逐级抽拉出单根肌原纤维，表面凹凸分明的暗带（A 带）与浅带（I 带）正是肌丝滑行的微观现场。",
        "拉高离心负荷：下坡跑或大重量慢放时，肌节 Z 线承受极高剪切力并出现金色锯齿微撕裂，右侧曲线清晰显示酸痛在 24–72 小时达峰，与所谓“乳酸残留”无关。",
        "压低水分与电解质储备：运动终板（NMJ）高频异常放电、肌束强直收紧，直观还原脱水疲劳诱发痛性抽筋的脊髓神经机制。",
        "最后把急性期误区度推高：对比实线与虚线，伤后 48 小时内误揉热敷会令微血管水肿成倍飙升并显著拖长恢复周期——这就是现代 PEACE & LOVE 指南反复强调急性期严禁猛揉热敷的底层逻辑。",
        "汇总当前工况下的生理结局、循证自护边界、常见误区与明确就医红旗。"
      ],
    },
    challengeUi: {
      buttonLabel: '情境自测',
      closeLabel: '返回 5 步学习',
      correctBadge: '✓ 判断正确',
      wrongBadge: '✕ 易踩误区',
      nextQuestion: '下一情境',
      verify3dHint: '左侧 3D 模型已自动切至该情境，直观验证生理原因',
    },
    aiUi: {
      askTooltip: '✦ 解释术语/公式',
      panelTitle: '划词术语与公式解释',
      settingsTitle: 'AI 解释引擎设置',
      askPlaceholder: '针对该术语继续追问一句…',
      sendBtn: '追问',
      offlineBadge: '离线医学词库 · 可点设置接入 Gemini',
      liveBadge: '实时 AI 解释',
      configBtn: 'AI 设置',
    },
    eyeFlow: {
      stepShortLabels: ['房水循环', '暗处散瞳', '房角堵塞', '视神经压', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的环境亮度、前房角宽度与房水生成速率，评估急性闭角型青光眼风险',
      pupilLabel: '瞳孔直径',
      angleLabel: '有效开放房角',
      outflowLabel: '小梁网外流率',
      iopLabel: '眼内压 IOP',
      opticStressLabel: '视神经受压负荷',
      brightRoom: '开灯 75%',
      darkRoom: '关灯摸黑 4%',
      wideAngle: '正常宽角 34°',
      narrowAngle: '先天浅前房 13°',
      normalProd: '正常分泌 1.0×',
      highProd: '分泌偏高 1.4×',
    },
    liverFlow: {
      stepShortLabels: ['肝小叶带', '乙醛上脸', 'GSH 护盾', '第3区坏死', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的饮酒量、ALDH2 基因型、对乙酰氨基酚剂量与空腹时长，评估急性肝损伤风险',
      acetaldehydeLabel: '乙醛蓄积负荷',
      gshLabel: '谷胱甘肽 GSH 储备',
      napqiLabel: 'NAPQI 毒性溢出',
      necrosisLabel: '第 3 区坏死风险',
      noAlcohol: '滴酒未沾 0',
      heavyDrink: '饮酒 4 标准杯',
      aldhNormal: 'ALDH2 正常',
      aldhDeficient: 'ALDH2 缺陷（喝酒脸红）',
      safeDose: '安全剂量 1000 mg',
      overdoseDose: '感冒药叠加 4800 mg',
      fedState: '正常进食 4h',
      fastedState: '久饿空腹 16h',
    },
    brainFlow: {
      stepShortLabels: ['刚性颅腔', '清醒陷阱', '指数陡崖', '脑干脑疝', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的硬膜外血肿体积、出血速率与床头抬高角度，识别颅内压飙升与脑疝红旗',
      csfBufferLabel: '脑脊液代偿余量',
      icpLabel: '颅内压 ICP',
      cppLabel: '脑灌注压 CPP',
      midlineShiftLabel: '中线偏移',
      herniationLabel: '脑疝风险',
      noBleed: '无出血 0 mL',
      lucidBleed: '中间清醒期 34 mL',
      cliffBleed: '失代偿陡崖 84 mL',
      flatHead: '平躺 0°',
      elevated30: '抬高床头 30°',
    },
    immuneFlow: {
      stepShortLabels: ['肥大脱颗粒', '血管暴扩', '喉头水肿', '肾上腺素', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的过敏原触发强度、暴露时长与肌注肾上腺素剂量，识别休克窒息红旗与急救时序',
      histamineLabel: '组胺释放强度',
      mapLabel: '平均动脉压 MAP',
      edemaLabel: '喉黏膜水肿厚度',
      airwayLabel: '声门气道开放度',
      resistanceLabel: '上气道阻力倍率',
      riskLabel: '休克/窒息危象',
      noAllergenBtn: '无过敏原 0%',
      peanutBurstBtn: '误食花生/海鲜 88%',
      earlyMinBtn: '刚暴露 2 min',
      peakMinBtn: '急速进展 14 min',
      noEpiBtn: '未用肾上腺素 0 mg',
      imEpiBtn: '大腿肌注 0.3 mg',
    },
    airwayFlow: {
      stepShortLabels: ['会厌翻盖', '怼深误区', '能咳别拍', '肺变气枪', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的吞咽相位、声门阻塞度、现场动作与上腹冲击力度，判断排异策略与窒息红旗',
      epiglottisSealLabel: '会厌盖合角',
      obstructionLabel: '有效阻塞度',
      airflowLabel: '剩余通气流',
      pressureLabel: '声门下气压',
      diaphragmLiftLabel: '膈肌上顶',
      expulsionLabel: '排异成功率',
      openBreathing: '呼吸敞开 0%',
      safeSwallow: '吞咽盖严 92%',
      partialCough: '鼓励大力咳嗽',
      waterSlapTrap: '喝水 / 直立拍背',
      silentChoking: '完全失声窒息',
      heimlichBlast: '海姆立克强冲击',
    },
    veinFlow: {
      stepShortLabels: ['肌肉泵阀', '久坐瘀滞', 'DVT 血栓', '严禁揉热', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的连续久坐时长、每小时踝泵频率与是否热敷按摩，评估下肢 DVT 与肺栓塞风险',
      velocityLabel: '深静脉峰流速',
      pressureLabel: '踝部静脉静水压',
      occlusionLabel: '瓣窦血栓堵塞度',
      swellingLabel: '单侧小腿增粗差',
      peRiskLabel: '肺栓塞脱落风险',
      activePumpBtn: '每小时踝泵 25 次',
      immobileSitBtn: '久坐不动 0 次',
      shortSitBtn: '短坐 1h',
      longFlightBtn: '长途久坐 8.5h',
      noMassageBtn: '制动就医 0%',
      massageHeatBtn: '热敷用力揉按 78%',
    },
    spineFlow: {
      stepShortLabels: ['海绵营养', '塌腰楔压', '后外突出', '压神经根', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的腰椎前屈塌腰角、手持负重与屈髋屈膝护腰程度，评估椎间盘内压、突出与神经根受压风险',
      pressureLabel: 'L4–L5 椎间盘内压',
      spongeLabel: '海绵效应营养灌注',
      bulgeLabel: '髓核后外侧突出',
      nerveLabel: '神经根受压度',
      neutralPostureBtn: '直立中立 0°',
      geyouSlouchBtn: '葛优躺塌腰 32°',
      straightBendBtn: '直腿弯腰 52°',
      hipHingeBtn: '屈髋屈膝 92%',
      lightLoadBtn: '空手 0 kg',
      heavyBoxBtn: '搬重箱 20 kg',
    },
    tumorFlow: {
      stepShortLabels: ['有序与刹车', '基底膜分界', '破膜与血管', '免疫逃逸', '早筛与策'],
      outcomeSubtitle: '基于第 01–04 步的突变负荷、基底膜完整度与免疫逃逸推演分期生存窗口，并附分人群科学早筛金标准对照表',
      bmIntegrityLabel: '基底膜完整度',
      survivalLabel: '5 年相对生存窗',
      angioLabel: 'VEGF 血管劫持',
      immuneLabel: 'T 细胞清除率',
      metastasisLabel: '远端转移风险',
      orderlyBtn: '正常有序 12%',
      atypiaBtn: 'p53 失灵 60%',
      intactBmBtn: '原位癌 · 膜完整',
      breachBmBtn: 'MMP 破膜浸润',
      lowVegfBtn: '静止微血管',
      highVegfBtn: 'VEGF 劫持转移',
      activeTcellBtn: 'T 细胞正常清除',
      pdl1EscapeBtn: 'PD-L1 伪装免检',
      screeningTitle: '分人群循证早筛金标准对照表',
      screeningSubtitle: '严格按起始年龄与高危条件匹配，绝不建议健康年轻人盲目刷全套检查',
      screeningColCancer: '癌种',
      screeningColMethod: '推荐金标准',
      screeningColWho: '起始年龄与高危条件',
      screeningRows: [
        {
          cancer: '肺癌',
          method: '低剂量胸部 CT (LDCT)',
          criteria: '45–50 岁以上 + 重度吸烟史(≥20 包·年)、二手烟/职业暴露或一级亲属肺癌史',
        },
        {
          cancer: '胃癌 / 肠癌',
          method: '胃肠镜（可同期切息肉）',
          criteria: '一般人群 40–45 岁起首次筛查；有家族史、便血、幽门螺杆菌感染或重盐腌制饮食者遵医嘱提前',
        },
        {
          cancer: '宫颈癌',
          method: 'HPV 检测 + TCT 细胞学',
          criteria: '有性生活女性 25–30 岁起按指南定期联合筛查，配合适龄接种 HPV 疫苗',
        },
        {
          cancer: '乳腺癌',
          method: '乳腺超声 + 钼靶 X 线',
          criteria: '一般风险女性 40 岁起定期筛查（致密型乳腺常联用超声）；BRCA 突变或家族早发史提前评估',
        },
        {
          cancer: '肝癌',
          method: '肝脏超声 + 甲胎蛋白 AFP',
          criteria: '仅限高危人群（慢性乙肝/丙肝、肝硬化、肝癌家族史）每 6 个月复查；健康人无需常规查 AFP',
        },
      ],
      screeningGuardNote:
        '防过度体检底线：年轻、无症状且无上述高危暴露/家族史者，无需自费做 PET-CT 或“抽一管血查 20 项肿瘤标志物”套餐；戒烟限酒、接种乙肝/HPV 疫苗、根除幽门螺杆菌才是最低成本的源头防癌。',
    },
    toothFlow: {
      stepShortLabels: ['pH 5.5 脱矿', '慢抿酸海', '小管流体', '牙线与牙髓', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步设定的进糖频次、牙线含氟护齿与冷热负荷，综合评估脱矿酸蚀、敏感度与牙髓炎风险',
      plaquePhLabel: '牙面谷底 pH',
      criticalPhLabel: '临界脱矿 pH',
      acidBathLabel: '日泡酸时长',
      tubuleFlowLabel: '小管流体速',
      pulpPressureLabel: '牙髓腔内压',
      meals3Btn: '三餐集中 3次',
      sipping11Btn: '全天慢抿 11次',
      mildColdBtn: '常温静息 14%',
      iceWaterBtn: '冰水刺激 76%',
      noFlossBtn: '疏于护齿 18%',
      flossFluorideBtn: '牙线+留氟 84%',
    },
    thyroidFlow: {
      stepShortLabels: ['滤泡工厂', '代谢油门', 'TSH 反向轴', '危象排查', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的滤泡分泌驱动、碘原料供给与交感应激负荷，读懂甲功五项反向规律与甲减/甲亢应对策略',
      ft4Label: '游离甲状腺素 FT4',
      ft3Label: '游离活性 T3 (FT3)',
      tshLabel: '垂体催促声 TSH',
      bmrLabel: '基础代谢率 BMR',
      hrLabel: '静息心率',
      normalIodineBtn: '正常碘摄入 100%',
      lowIodineBtn: '长期严重缺碘 30%',
      hypoDriveBtn: '模拟甲减 (FT4↓ TSH↑)',
      normalDriveBtn: '正常稳态 50%',
      hyperDriveBtn: '模拟甲亢 (FT4↑ TSH↓)',
      calmStressBtn: '静息平稳 15%',
      stormStressBtn: '感染/剧烈应激 92%',
    },
    gallbladderFlow: {
      stepShortLabels: ['吸水浓缩', '油脂CCK', '空腹析石', '卡石绞痛', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步设定的空腹时长、单餐油脂量与胆囊结石负荷，综合评估浓缩过饱和析晶、胆囊颈嵌顿绞痛与胆管炎风险',
      concentrationLabel: '胆汁浓缩倍数',
      cckLabel: 'CCK 收缩信号',
      csiLabel: '胆固醇饱和 CSI',
      efLabel: '胆囊有效排空率',
      pressureLabel: '胆囊腔内压',
      stoneSizeLabel: '估算结石直径',
      regularFastBtn: '规律三餐 6h',
      skipBreakfastBtn: '不吃早饭 18h',
      zeroFatBtn: '极端零脂 0g',
      balancedFatBtn: '均衡早餐 18g',
      greasyFeastBtn: '油腻大餐 64g',
      clearBileBtn: '清澈胆汁 CSI<0.9',
      crystalStoneBtn: '过饱和析石 18h',
      calmEmptyBtn: '温和排空',
      colicImpactBtn: '油餐卡石绞痛',
      cholangitisFlagBtn: '化脓梗阻红旗',
    },
    pancreasFlow: {
      stepShortLabels: ['胰岛开锁', '血糖过山车', '壶腹保险', '自我消化', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步调出的升糖负荷、外周胰岛素敏感性与大油大酒堵口压力，评估稳糖策略与急性胰腺炎急诊风险',
      peakGlucoseLabel: '餐后峰值血糖',
      nadirGlucoseLabel: '2.5h 谷值血糖',
      insulinPeakLabel: '胰岛素峰值',
      homaIrLabel: '抵抗指数 HOMA-IR',
      ductPressureLabel: '主胰管内压',
      trypsinLabel: '管内提前激活率',
      lipaseLabel: '血清脂肪酶',
      veggieFirstBtn: '先菜肉后主食 36',
      highGiCarbBtn: '奶茶+精白米 92',
      walkSensitiveBtn: '餐后散步15分 95%',
      insulinResistBtn: '久坐胰岛素抵抗 28%',
      safeExocrineBtn: '清淡通畅 8%',
      bingeAlcoholBtn: '大油大酒堵口 94%',
    },
    pelvisMaleFlow: {
      stepShortLabels: ['精索悬垂', '静脉先淤', '动脉断流', '6小时窗', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步设定的精索扭转角度与延误小时数，评估睾丸动脉血供、彩超信号与黄金保睾概率',
      arterialFlowLabel: '睾丸动脉血供',
      venousCongestionLabel: '蔓状静脉淤血',
      salvageRateLabel: '保睾存活率',
      dopplerLabel: '急诊彩超信号',
      dopplerNormal: '血供正常',
      dopplerReduced: '血流锐减',
      dopplerAbsent: '血流消失',
      normal0Btn: '解剖复位 0°',
      twist180Btn: '早期拧转 180°',
      twist360Btn: '完全绞窄 360°',
      twist540Btn: '重度断流 540°',
      golden3hBtn: '及时急诊 3.5h',
      delayed14hBtn: '硬扛天亮 14h',
    },
    pelvisFemaleFlow: {
      stepShortLabels: ['黄体血管', '压力撕裂', '盆腔积血', '超声排查', '果与策'],
      outcomeSubtitle: '基于你在第 01–04 步设定的月经周期天数、腹压撞击与延误小时数，评估盆腔内出血量与休克风险',
      vascularityLabel: '黄体充血度',
      bleedRateLabel: '活动出血速',
      hemoperitoneumLabel: '盆腔积血量',
      shockIndexLabel: '休克指数 SI',
      follicularBtn: '卵泡期 第9天',
      lutealPeakBtn: '黄体高峰 第23天',
      gentleImpactBtn: '平稳日常 15%',
      sharpImpactBtn: '剧烈撞击 78%',
      immediate0hBtn: '立刻急诊 0.5h',
      maskedDelay6hBtn: '吃止痛药拖 6h',
    },
    kneeFlow: {
      stepShortLabels: ["软骨半月板", "过载剪切", "420 析晶", "积液与护膝", "果与策"],
      outcomeSubtitle: "基于你在第 01–04 步调出的关节负荷、血尿酸浓度与肌力/护膝/饮水保暖支持度，综合评估半月板软骨磨损、痛风析晶与滑膜炎风险",
      contactStressLabel: "关节接触应力",
      cartilageLabel: "透明软骨厚度",
      urateSatLabel: "尿酸饱和度",
      effusionLabel: "关节腔积液量",
      dailyWalkBtn: "平路步行 32",
      deepSquatBtn: "深蹲冲击 88",
      normalUaBtn: "血尿酸正常 340",
      highUaBtn: "过饱和析晶 580",
      strongRehabBtn: "强肌保暖 80%",
      weakColdBtn: "缺肌受凉 18%",
    },
    colonFlow: {
      stepShortLabels: ["吸水塑形", "菌群丁酸", "便秘腹泻", "息肉早筛", "果与策"],
      outcomeSubtitle: "基于你在第 01–04 步设定的膳食纤维、结肠传输速度与黏膜慢性风险负荷，评估水电解质回收、黏液屏障与肠镜筛查优先级",
      waterReabsorbedLabel: "日均回吸收水量",
      bristolLabel: "布里斯托分型",
      butyrateLabel: "丁酸 SCFA 浓度",
      transitHoursLabel: "结肠传输时长",
      barrierLabel: "黏液屏障完整度",
      polypRiskLabel: "息肉风险评分",
      highFiberBtn: "高纤维滋养 30g",
      lowFiberBtn: "低纤维饥饿 10g",
      optimalTransitBtn: "理想节律 52%",
      slowConstipBtn: "久坐滞留 20%",
      fastDiarrheaBtn: "渗透急泻 90%",
      lowPolypRiskBtn: "低风险稳态 12%",
      highPolypRiskBtn: "高龄/高负荷 86%",
    },
    sinusFlow: {
      stepShortLabels: ["鼻甲温湿", "纤毛扶梯", "r⁴ 窦口崖", "洗鼻与耳", "果与策"],
      outcomeSubtitle: "基于你在第 01–04 步调出的过敏/炎症刺激、空气干冷负荷与温热等渗盐水护理，评估窦口通畅率、鼻腔阻力与纤毛清运状态",
      ostiumPatencyLabel: "OMC 窦口导通率",
      nasalResistanceLabel: "鼻腔气流阻力",
      ciliaryBeatLabel: "纤毛摆动频率",
      sinusPressureLabel: "上颌窦腔气压",
      calmAirBtn: "清润通畅 15/20",
      pollenBurstBtn: "花粉刺激 78",
      dryColdAirBtn: "干冷抽湿 86%",
      warmSalineBtn: "温盐水护理 85%",
      noRinseBtn: "缺乏湿化 10%",
      blockageBtn: "重度堵口 92/78",
    },
    bladderFlow: {
      "stepShortLabels": [
        "低压储尿",
        "浓缩析晶",
        "冲刷失衡",
        "梗阻痉挛",
        "果与策"
      ],
      "outcomeSubtitle": "查看当前工况下的生理结局、安全自护边界与急诊红旗",
      "quickButtons": {
        "normal": "恢复稳态",
        "low_water_crystals": "模拟少喝水",
        "holding_uti": "模拟久憋尿",
        "stone_obstruction": "模拟结石嵌顿"
      }
    },
    boneFlow: {
      "stepShortLabels": [
        "力学负荷",
        "钙维D轴",
        "破骨成骨",
        "脆性断崖",
        "果与策"
      ],
      "outcomeSubtitle": "依据当前力学、营养与重塑平衡推演骨微结构状态与防护建议",
      "quickButtons": {
        "normal": "恢复均衡重塑",
        "sedentary_low_vitd": "体验久坐低维D",
        "postmenopausal_osteoporosis": "模拟绝经后疏松",
        "severe_fragility": "观察重度脆性"
      }
    },
    muscleFlow: {
      "stepShortLabels": [
        "肌节架构",
        "离心DOMS",
        "终板抽筋",
        "水肿处置",
        "果与策"
      ],
      "outcomeSubtitle": "拖动滑块或切换下方场景，观察肌节 Z 线微撕裂、NMJ 放电、水肿曲线与修复周期的实时联动",
      "quickButtons": {
        "normal": "切回良性适应",
        "heavy_doms": "模拟下坡跑 DOMS",
        "night_exercise_cramp": "模拟疲劳脱水抽筋",
        "sprain_wrong_massage": "模拟扭伤后误热敷猛揉"
      }
    },
    presetsLabel: '典型生理/病理情境',
    metricsSection: '实时稳态读数',
    chartTitleAlveolus: '血红蛋白氧离曲线（Hill 近似）',
    chartTitleNephron: '肾糖阈与葡萄糖重吸收曲线（TmG 模型）',
    chartTitleStomach: '黏膜攻防平衡与体位反流风险对比',
    chartTitleHeart: '冠脉狭窄与心肌供需平衡曲线（Poiseuille 模型）',
    chartTitleSkin: '相对湿度与蒸发散热功率曲线（热平衡模型）',
    chartTitleEar: 'Epley 手法复位耳石轨迹与眩晕衰减曲线',
    chartTitleEye: '环境亮度、瞳孔散大与眼内压曲线（Goldmann 模型）',
    chartTitleLiver: '对乙酰氨基酚剂量与 GSH 枯竭 / 肝损曲线',
    chartTitleBrain: 'Monro-Kellie 颅内压-容积指数陡崖曲线',
    chartTitleImmune: '组胺脱颗粒负荷与血压塌方 / 声门开放曲线（肌注肾上腺素对照）',
    chartTitleAirway: '波义耳气枪冲击压与异物冲出阈值曲线（P₁V₁ = P₂V₂）',
    chartTitleVein: '久坐时长与瓣窦血栓堵塞曲线（踝泵保护对照）',
    chartTitleSpine: '腰椎前屈角与椎间盘内压曲线（直腿弯腰 vs 屈髋屈膝对照）',
    chartTitleTooth: 'Stephan pH 曲线：牙面酸碱度轨迹与 pH 5.5 临界脱矿线（单餐 vs 慢抿对照）',
    chartTitleThyroid: 'HPT 负反馈轴：FT4 与垂体 TSH 对数倒置曲线',
    chartTitleGallbladder: '空腹时长与胆汁胆固醇饱和指数（CSI 析晶阈值 = 1.0）曲线',
    chartTitleTumor: '组织学进展与 5 年生存率窗口曲线（基底膜分界线）',
    chartTitlePancreas: '餐后 4 小时血糖过山车与胰岛素脉冲曲线（对比 7.8 / 3.9 警戒线）',
    chartTitlePelvisMale: '精索扭转“黄金 6 小时”保睾存活率时间窗曲线',
    chartTitlePelvisFemale: '黄体破裂盆腔累计内出血量（mL）与休克指数时间曲线',
    chartTitleKnee: "血尿酸过饱和析晶曲线（420 μmol/L 溶解阈值与滑膜炎暴发）",
    chartTitleColon: "结肠传输时长（6–96 h）与水分回吸收 / 布里斯托大便分型曲线",
    chartTitleSinus: "窦口黏膜水肿与泊肃叶 r⁴ 引流导通曲线（对比 28% 堵塞拐点）",
    chartTitleBladder: "膀胱测压曲线（Cystometrogram · 容积 vs 内压）",
    chartTitleBone: "骨密度 T 值 vs 骨骼抗压强度非线性陡降曲线",
    chartTitleMuscle: "0–120 h 局部水肿与酸痛演变：当前处置（实线）vs 科学 PEACE & LOVE（虚线）",
    clinicalSections: {
      symptoms: '可能外显体征与主观症状',
      conditions: '常见关联情况 / 疾病谱',
      actions: '现场临时应对策略（非药物常识）',
      redFlags: '明确就医 / 急诊红旗指征',
      principleToAction: '原理推导 → 应对行动',
      commonMyths: '日常误区避坑',
      principleLabel: '机制',
      actionLabel: '推导出行动',
      mythLabel: '常见误区',
      realityLabel: '生理真相',
      disclaimer:
        '声明：本工作台基于教学级集总参数生理模型（参考《Guyton & Hall 医学生理学》与人卫版《生理学》），仅用于机制理解与健康常识普及，不构成个体化临床诊断或用药处方。',
    },
    notes: {
      title: '学习笔记与参数快照',
      storageSqlite: '存储于本地 SQLite',
      storageBrowser: '存储于浏览器 localStorage',
      placeholder: '记录你对当前生理状态或化验指标的理解（将自动附带当前参数快照）…',
      saveSnapshot: '保存笔记与快照',
      savedToast: '已保存',
      empty: '尚未记录笔记。可调整左侧参数至某种失衡状态后保存快照，方便日后复盘。',
      delete: '删除',
      applyParams: '还原参数',
    },
    alveolusControls: {
      ventilation: {
        label: '肺泡通气量 (V̇A)',
        unit: 'L/min',
        hint: '正常静息约 4.2 L/min；通气不足导致 CO₂ 潴留与肺泡氧分压下降',
      },
      membraneThickness: {
        label: '血气屏障厚度 (T)',
        unit: 'μm',
        hint: '正常约 0.5 μm；肺水肿或纤维化时增厚，按 Fick 定律直接削弱弥散',
      },
      bloodFlow: {
        label: '毛细血管血流 (Q̇)',
        unit: 'L/min',
        hint: '决定红细胞停留时间（正常 ~0.75 s）与通气/血流比值 (V/Q)',
      },
      inspiredO2Pct: {
        label: '吸入氧浓度 (FiO₂)',
        unit: '%',
        hint: '海平面空气 21%；高原环境等效氧分压下降，约等效于 14%–16%',
      },
      presets: {
        normal: '正常静息',
        altitude: '高原低氧',
        edema: '肺水肿增厚',
        hypoventilation: '通气不足',
      },
      metrics: {
        pao2: '动脉氧分压 PaO₂',
        sao2: '血氧饱和度 SaO₂',
        paco2: '肺泡 PACO₂',
        vq: '通气/血流 V/Q',
      },
    },
    nephronControls: {
      bloodGlucose: {
        label: '血浆葡萄糖浓度',
        unit: 'mmol/L',
        hint: '正常空腹 3.9–6.1 mmol/L；超过肾糖阈 (~10.0 mmol/L) 出现尿糖与渗透性利尿',
      },
      glomerularPressure: {
        label: '肾小球毛细血管血压 (PGC)',
        unit: 'mmHg',
        hint: '正常约 55 mmHg，依赖“入球粗、出球细”维持；是滤过的主要动力',
      },
      oncoticPressure: {
        label: '血浆胶体渗透压 (πGC)',
        unit: 'mmHg',
        hint: '主要由血浆白蛋白维持（正常 ~30 mmHg）；低蛋白血症时明显下降',
      },
      presets: {
        normal: '正常稳态',
        prediabetes: '高血糖预警',
        diabetes: '糖尿病·尿糖溢出',
        hypoglycemia: '急性低血糖',
        low_protein: '低蛋白水肿',
      },
      metrics: {
        nfp: '净滤过压 NFP',
        gfr: '估算 GFR',
        urineGlucose: '终尿尿糖',
        dailyUrine: '估算日尿量',
        sglt2Load: 'SGLT2 转运负载',
      },
    },
    stomachControls: {
      acidLoad: {
        label: '胃酸分泌与空腹酸负荷',
        unit: '指数',
        hint: '正常约 4.0；空腹浓咖啡、暴食辛辣、长期熬夜应激会推高胃酸与胃蛋白酶活性',
      },
      lesTone: {
        label: '食管下括约肌张力 (LES)',
        unit: 'mmHg',
        hint: '正常静息约 15–25 mmHg；宵夜过饱、高脂餐、酒精、吸烟与咖啡因会使其松弛',
      },
      mucosaBarrier: {
        label: '黏液-碳酸氢盐屏障完整度',
        unit: '%',
        hint: '正常约 92%；空腹服布洛芬/阿司匹林（抑制前列腺素）或幽门螺杆菌会明显削薄此层',
      },
      posture: {
        label: '当前体位与重力分布',
        hint: '胃底偏向人体左侧：左侧卧时胃底低于贲门形成天然“储酸袋”，平躺或右侧卧则让胃酸直冲 LES',
        options: {
          upright: '直立 / 坐姿',
          left_side: '左侧卧位',
          flat_right: '平躺 / 右侧卧',
        },
      },
      presets: {
        normal: '正常稳态',
        night_reflux: '夜间平躺反酸',
        nsaid_empty: '空腹服布洛芬伤胃',
        left_side_relief: '左侧卧缓解',
      },
      metrics: {
        gastricPh: '胃腔酸度 pH',
        refluxRisk: '反流风险',
        mucosaInjury: '黏膜损伤风险',
        barrierBalance: '攻防净余量',
      },
    },
    heartControls: {
      heartRate: {
        label: '心率 (HR)',
        unit: 'bpm',
        hint: '正常静息 60–100 bpm；心率飙升会优先压缩舒张期，同时推高心肌耗氧',
      },
      plaqueStenosisPct: {
        label: '冠脉前降支斑块狭窄度',
        unit: '%',
        hint: '按泊肃叶定律阻力 ∝ 1/r⁴：超过 50–70% 后血流量呈断崖式塌陷',
      },
      systolicBp: {
        label: '收缩压 (SBP)',
        unit: 'mmHg',
        hint: '决定左心室射血后负荷与心肌耗氧乘积（HR × SBP）；正常 < 120 mmHg',
      },
      diastolicBp: {
        label: '舒张压 (DBP)',
        unit: 'mmHg',
        hint: '冠脉主要在舒张期靠舒张压驱动灌注（CPP ≈ DBP − 10 mmHg）；过低会削弱冠脉供血',
      },
      presets: {
        normal: '正常稳态',
        palpitation: '心慌心动过速',
        stable_angina: '劳力性心绞痛',
        acute_mi: '急性心肌缺血',
      },
      metrics: {
        diastolicFrac: '舒张期占比',
        cpp: '冠脉灌注压',
        supplyDemand: '供需比值',
        demand: '心肌耗氧',
      },
    },
    skinControls: {
      setPointC: {
        label: '下丘脑体温调定点',
        unit: '°C',
        hint: '正常 37.0°C；感染致热原会调高调定点引发发热，中暑时调定点仍维持在 37.0°C',
      },
      coreTempC: {
        label: '核心体温',
        unit: '°C',
        hint: '核心低于调定点 → 寒战产热；核心高于调定点 → 扩血管出汗散热；≥ 40°C 危及脑器官',
      },
      ambientTempC: {
        label: '环境气温',
        unit: '°C',
        hint: '舒适约 22–26°C；气温逼近或高于皮温（~35°C）时，干热辐射对流散热基本失效',
      },
      humidityPct: {
        label: '环境相对湿度 (RH)',
        unit: '%',
        hint: '湿度 > 70%–85% 时汗液难以蒸发带走汽化热，是“桑拿天”极易中暑的物理根源',
      },
      presets: {
        normal: '正常热平衡',
        fever_chill: '发热·寒战升温期',
        fever_sweat: '发热·退热出汗期',
        heatstroke: '高温高湿·中暑',
      },
      metrics: {
        tempError: '体温误差',
        vasodilation: '皮肤血管扩张',
        evapCooling: '蒸发散热',
        netHeat: '净热平衡',
      },
    },
    earControls: {
      otolithBurden: {
        label: '后半规管脱落耳石负荷',
        unit: '%',
        hint: '正常 0%（耳石安稳黏附于椭圆囊耳石膜）；脱落入后半规管后随重力翻滚拖拽内淋巴',
      },
      headPitchDeg: {
        label: '头部仰俯/躺倒倾角',
        unit: '°',
        hint: '0° 为直立；95°–120° 仰卧躺倒或床上翻身最易诱发后半规管耳石顺重力下滑',
      },
      headTurnSpeed: {
        label: '转头/翻身角速度',
        unit: '×',
        hint: '猛然翻身或骤然抬头会放大内淋巴拖拽峰度，令短暂天旋地转更加剧烈',
      },
      epleyStage: {
        label: 'Epley 手法复位分步',
        hint: '按重力几何轨迹分 4 步慢转头位，每步停留约 30 秒，让耳石沿总脚安全滚回椭圆囊',
        stages: {
          0: '自由体位',
          1: '① 诱发',
          2: '② 转头',
          3: '③ 侧卧',
          4: '④ 坐起归位',
        },
      },
      presets: {
        normal: '正常稳态',
        bed_roll_attack: '翻身急性眩晕',
        epley_step2: 'Epley 第②步复位中',
        epley_cleared: 'Epley 复位归位',
      },
      metrics: {
        cupulaDeflection: '嵴帽偏斜角',
        vertigoIntensity: '眩晕强度',
        nystagmus: '眼震频率',
        duration: '单次持续',
      },
    },
    eyeControls: {
      ambientLightPct: {
        label: '环境光照亮度',
        unit: '%',
        hint: '室内明亮约 75%；关灯刷手机（4%–8%）令瞳孔散大至 7 mm+，虹膜向周边堆积',
      },
      angleWidthDeg: {
        label: '基础前房角宽度',
        unit: '°',
        hint: '正常宽房角约 30°–40°；先天浅前房/远视或白内障膨胀者常 < 20°，极易被散大虹膜堵死',
      },
      aqueousProduction: {
        label: '睫状体房水生成率',
        unit: '×',
        hint: '正常 1.0×；情绪激动、交感兴奋或饮水过猛可轻度推高房水生成负荷',
      },
      presets: {
        normal: '明亮正常',
        dark_phone_narrow: '关灯玩手机·浅前房预警',
        acute_glaucoma: '急性闭角型青光眼',
        wide_angle_dark: '正常宽角·关灯对照',
      },
      metrics: {
        pupil: '瞳孔直径',
        angle: '有效房角',
        outflow: '外流通畅度',
        iop: '眼内压 IOP',
      },
    },
    liverControls: {
      alcoholUnits: {
        label: '饮酒量（标准杯）',
        unit: '杯',
        hint: '1 标准杯约含 14 g 纯酒精（~350 mL 啤酒或 40 mL 烈酒）；酒精同时诱导 CYP2E1 放大药物肝毒',
      },
      aldh2Deficient: {
        label: 'ALDH2 基因缺陷（一喝就脸红）',
        hint: '东亚人群约 35%–45% 携带此变异：乙醛脱氢酶活性骤降，剧毒乙醛迅速蓄积而非“越练越能喝”',
      },
      acetaminophenMg: {
        label: '24 小时对乙酰氨基酚总量',
        unit: 'mg',
        hint: '成人单日安全上限通常 ≤ 3000–4000 mg；多种复方感冒药叠加极易悄无声息突破红线',
      },
      fastingHours: {
        label: '空腹未进食时长',
        unit: 'h',
        hint: '久饿空腹 > 12 小时或营养不良会拉低肝脏谷胱甘肽（GSH）储备，大幅降低解毒缓冲力',
      },
      presets: {
        normal: '正常解毒稳态',
        asian_flush: 'ALDH2 喝酒脸红',
        cold_med_stack: '感冒药叠加超量',
        alcohol_plus_tylenol: '饮酒+泰诺+空腹',
      },
      metrics: {
        acetaldehyde: '乙醛负荷',
        gsh: 'GSH 护盾',
        napqi: 'NAPQI 溢出',
        necrosis: '第3区损伤',
      },
    },
    brainControls: {
      hematomaMl: {
        label: '硬膜外血肿体积',
        unit: 'mL',
        hint: '0–42 mL 被挤出脑脊液掩盖（中间清醒期）；超过 ~48 mL 后颅内压呈指数断崖飙升',
      },
      bleedRateMlPerHr: {
        label: '脑膜中动脉出血速率',
        unit: 'mL/h',
        hint: '动脉性出血推进迅速，哪怕伤后当下清醒也必须在 24–48 小时内严密观察',
      },
      headElevationDeg: {
        label: '头部/床头抬高角度',
        unit: '°',
        hint: '颈椎安全前提下抬高床头约 30° 有助颈静脉回流，温和减轻颅内淤血压力',
      },
      presets: {
        normal: '正常颅压稳态',
        lucid_interval: '危险“中间清醒期”',
        decompensating: '颅压失代偿攀升',
        herniation_emergency: '脑疝急症危象',
      },
      metrics: {
        csfBuffer: 'CSF 缓冲余量',
        icp: '颅内压 ICP',
        cpp: '脑灌注压 CPP',
        shift: '中线偏移',
      },
    },
    immuneControls: {
      allergenLoad: {
        label: '过敏原暴露 / IgE 交联强度',
        unit: '%',
        hint: '花生、海鲜、青霉素、蜂毒等过敏原桥联肥大细胞表面 IgE，超过 ~45% 即触发全身脱颗粒风暴',
      },
      minutesElapsed: {
        label: '过敏原暴露后进展时长',
        unit: 'min',
        hint: '致命性严重过敏可在短短 5–20 分钟内从皮肤风团极速演变为喉头水肿窒息与分布性休克',
      },
      epinephrineDoseMg: {
        label: '大腿外侧肌注肾上腺素',
        unit: 'mg',
        hint: '成人一线急救剂量为 0.3–0.5 mg 大腿前外侧肌注：α₁ 缩血管升压消肿 + β₂ 扩支气管并稳住肥大细胞',
      },
      presets: {
        normal: '免疫稳态正常',
        mild_hives: '局限轻度风团',
        laryngeal_shock: '喉头水肿+休克危象',
        epi_rescued: '肌注肾上腺素逆转',
      },
      metrics: {
        histamine: '组胺爆发',
        map: '平均动脉压',
        airway: '声门开放度',
        resistance: '气道阻力',
      },
    },
    airwayControls: {
      swallowPhasePct: {
        label: '吞咽反射进度（会厌下翻）',
        unit: '%',
        hint: '0% 为呼吸敞开；推向 90%+ 会厌向下盖严气管喉口，将食团导流滑入后方食管',
      },
      obstructionPct: {
        label: '声门异物阻塞程度',
        unit: '%',
        hint: '30%–65% 为不完全梗阻（尚能大力咳嗽）；≥70% 进入沉默完全梗阻窒息',
      },
      intervention: {
        label: '现场处置动作',
        hint: '对比“鼓励大力咳嗽”“喝水/乱拍背”与“海姆立克上腹冲击”对阻塞深度和冲出气压的截然不同后果',
        options: {
          none: '暂未处置',
          encourage_cough: '鼓励大力咳嗽',
          drink_water_slap: '喝水/直立拍背',
          heimlich_thrust: '海姆立克冲击',
        },
      },
      thrustForcePct: {
        label: '上腹内上冲击力度（顶升膈肌）',
        unit: '%',
        hint: '拳眼抵肚脐上方两横指向内上方发力，顶升膈肌压缩肺内 2.3 L 残气产生向上气压炮',
      },
      presets: {
        normal_swallow: '正常吞咽 · 会厌盖严',
        partial_cough: '不完全卡喉 · 大力咳嗽',
        water_push_trap: '误区 · 喝水拍背怼深',
        heimlich_rescue: '完全窒息 · 海姆立克冲出',
      },
      metrics: {
        epiglottisSeal: '会厌盖合角',
        effectiveObstruction: '有效阻塞度',
        airwayPressure: '声门下气压',
        expulsionProb: '异物冲出率',
      },
    },
    veinControls: {
      sittingHours: {
        label: '连续久坐不动时长',
        unit: 'h',
        hint: '连续端坐超过 2–4 小时且缺乏小腿收缩时，深静脉瓣窦内血流急剧瘀滞，DVT 风险陡增',
      },
      anklePumpPerHr: {
        label: '每小时踝泵运动次数',
        unit: '次/h',
        hint: '每小时做 20–30 次“勾脚背→绷脚尖”可周期性激活小腿肌肉泵，将踝部静水压从 ~90 降至 ~25 mmHg',
      },
      calfMassageForce: {
        label: '单侧肿痛后不当热敷 / 按摩力度',
        unit: '%',
        hint: '危险模拟：已形成深静脉血栓时严禁热敷扩管或揉捏推拿，否则血栓极易整块脱落直冲肺动脉！',
      },
      presets: {
        normal: '规律踝泵稳态',
        prolonged_sitting: '久坐瘀滞预警',
        acute_dvt: '深静脉血栓 DVT',
        massage_pe_crisis: '揉热致肺栓塞危象',
      },
      metrics: {
        velocity: '深静脉流速',
        pressure: '踝静脉静水压',
        occlusion: '血栓堵塞度',
        peRisk: '肺栓塞风险',
      },
    },
    spineControls: {
      lumbarFlexionDeg: {
        label: '腰椎前屈 / 塌腰角度',
        unit: '°',
        hint: '0° 为健康腰椎微前凸中立位；30° 对应葛优躺塌腰反弓，50°+ 对应直腿弯腰剧烈前屈',
      },
      loadAndHoldKg: {
        label: '手持负重 / 静态负荷',
        unit: 'kg',
        hint: '手持重物或长力臂端提会经腰背杠杆把 L4–L5 椎间盘内压放大数倍',
      },
      hipHingeAndBreakPct: {
        label: '屈髋屈膝护腰 & 间歇起身',
        unit: '%',
        hint: '越高代表搬物时屈髋屈膝缩力臂、且久坐时每 45 分钟起身激活海绵换水；0% 为直腿硬弯或死坐不动',
      },
      presets: {
        normal: '直立海绵回弹',
        geyou_slouch: '葛优躺 / 塌腰久坐',
        hip_hinge_lift: '屈髋屈膝搬 20 kg',
        straight_leg_herniation: '直腿弯腰突压神经',
      },
      metrics: {
        pressure: '椎间盘内压',
        sponge: '海绵营养灌注',
        bulge: '后外侧突出',
        nerve: '神经根受压',
      },
    },
    tumorControls: {
      mutationLoadPct: {
        label: '突变累积 / p53 刹车失灵',
        unit: '%',
        hint: '12% 为正常有序更新；>35% 细胞核增大深染、无序堆叠（异型增生→原位癌），但本身尚未突破基底膜',
      },
      mmpInvasionPct: {
        label: 'MMP 破膜浸润与 VEGF 血管劫持',
        unit: '%',
        hint: '0–10% 基底膜平整完整（原位安全窗）；>20% 蛋白酶溶解基底膜向下浸润并诱发新生血管，转移风险陡升',
      },
      pdl1EscapePct: {
        label: 'PD-L1 免疫伪装（逃逸 T 细胞）',
        unit: '%',
        hint: '10% 时 CD8+ T 细胞正常巡逻清扫；>60% 肿瘤披上 PD-L1“免检斗篷”令 T 细胞耗竭失效',
      },
      presets: {
        normal: '正常有序上皮',
        carcinoma_in_situ: '原位癌 (膜完整)',
        early_invasive: '破膜早期浸润',
        metastatic_advanced: '血管劫持与逃逸',
      },
      metrics: {
        bmIntegrity: '基底膜完整度',
        survival5y: '5 年相对生存窗',
        angiogenesis: '新生血管指数',
        immuneClearance: 'T 细胞清除率',
      },
    },
    toothControls: {
      sugarExposureFreq: {
        label: '每日进糖 / 酸蚀频次',
        unit: '次/日',
        hint: '3 次对应正常三餐集中吃完；10–12 次对应把奶茶/甜饮放手边一整天小口慢抿，牙面全天泡在酸海无暇再矿化',
      },
      flossFluoridePct: {
        label: '邻面牙线与含氟留氟护齿',
        unit: '%',
        hint: '高值代表每日用牙线清邻面菌斑 + 含氟牙膏刷完少漱口留住 F⁻ 离子，将临界脱矿 pH 从 5.5 强化压低至 ~4.8',
      },
      thermalStimulus: {
        label: '冷热甜酸刺激 / 龋深神经负荷',
        unit: '%',
        hint: '调高模拟喝冰水/深龋刺激：触发牙本质小管内液体瞬间流动（Brännström 敏感），极端深龋则引爆封闭牙髓腔高压',
      },
      presets: {
        normal: '健康再矿化稳态',
        sipping_acid_bath: '全天慢抿甜饮·酸海',
        ice_water_sensitivity: '冰水酸倒牙·流体敏感',
        acute_pulpitis: '深龋夜间跳痛·牙髓炎',
      },
      metrics: {
        plaquePh: '牙面谷底 pH',
        acidBath: '日泡酸海时长',
        tubuleFlow: '小管流体速度',
        pulpPressure: '牙髓腔内压',
      },
    },
    thyroidControls: {
      follicleDrivePct: {
        label: '甲状腺滤泡分泌驱动',
        unit: '%',
        hint: '50% 为正常稳态；<32% 模拟桥本氏甲状腺炎/术后甲减（FT4↓），>68% 模拟 Graves 病 TRAb 抗体刺激甲亢（FT4↑）',
      },
      iodineSupplyPct: {
        label: '饮食碘原料供给',
        unit: '%',
        hint: '100% 为均衡碘摄入；长期 <45% 使 T4 原料不足，垂体狂飙 TSH 刺激甲状腺滤泡代偿性肿大（大脖子病）',
      },
      sympatheticStressPct: {
        label: '交感应激 / 感染诱因',
        unit: '%',
        hint: '15% 为日常静息态；在甲亢高 T3 放大心肌 β₁ 受体敏感度的基础上，感染或剧烈应激极易引爆甲状腺危象',
      },
      presets: {
        normal: '正常负反馈稳态',
        hypothyroidism: '典型甲减 (FT4↓ TSH↑)',
        hyperthyroidism: '典型甲亢 (FT4↑ TSH↓)',
        thyroid_storm: '甲亢危象 (高热心飙)',
      },
      metrics: {
        ft4: '游离 T4 (FT4)',
        tsh: '垂体 TSH',
        bmr: '基础代谢 BMR',
        hr: '静息心率',
      },
    },
    gallbladderControls: {
      fastingHours: {
        label: '空腹滞留时长',
        unit: '小时',
        hint: '4–8 h 为正常规律进餐间隔；长期不吃早饭空腹 >12–16 h 令胆汁过度浓缩，CSI 突破 1.0 析出胆固醇结晶',
      },
      mealFatGrams: {
        label: '单餐油脂摄入',
        unit: 'g',
        hint: '0 g 极端零脂不触发 CCK 致胆囊“只进不出”；12–25 g 均衡油脂温和排空；>55 g 油腻大餐易猛缩把结石卡进胆囊颈',
      },
      stoneBurdenPct: {
        label: '囊内结晶 / 结石负荷',
        unit: '%',
        hint: '反映胆泥与胆固醇结石累积程度；>45% 时若叠加高油大餐 CCK 猛缩，极易在狭窄胆囊颈嵌顿引发剧烈胆绞痛',
      },
      presets: {
        normal: '规律进餐 · 温和排空',
        fasting_sludge: '长期不吃早饭 / 零脂析石',
        biliary_colic: '油腻大餐 · 胆囊颈卡石绞痛',
        acute_cholangitis: '化脓梗阻 · Charcot 急诊',
      },
      metrics: {
        csi: '胆固醇饱和 CSI',
        concentration: '胆汁浓缩倍数',
        pressure: '胆囊腔内压',
        stoneSize: '估算结石直径',
      },
    },
    pancreasControls: {
      mealGlycemicLoad: {
        label: '餐食升糖负荷 (GI 冲击)',
        unit: '',
        hint: '35 左右＝先菜肉再杂粮平缓升糖；>85＝空腹甜饮料/精白米面垂直飙升，迫使 β 细胞胰岛素超调引发晕碳低谷',
      },
      insulinSensitivityPct: {
        label: '外周胰岛素敏感性 (锁芯顺滑度)',
        unit: '%',
        hint: '92%＝餐后散步 15 分钟、肌肝钥匙一插即开；<35%＝久坐内脏脂肪致受体“生锈”，胰岛素抵抗拖垮 β 细胞',
      },
      bingeFatAlcoholPct: {
        label: '暴食高脂 / 烈酒与壶腹梗阻',
        unit: '%',
        hint: '10%＝清淡排泌通畅；>70%＝暴食大油大酒诱发 Oddi 括约肌痉挛或胆石堵口，消化酶管内提前激活自我消化',
      },
      presets: {
        balanced_meal: '菜肉打底+散步稳糖',
        glucose_rollercoaster: '高GI过山车(晕碳)',
        insulin_resistance: '长期过劳胰岛素抵抗',
        acute_pancreatitis: '大油大酒急性胰腺炎',
      },
      metrics: {
        peakGlucose: '餐后峰值血糖',
        nadirGlucose: '2.5h 谷值血糖',
        ductPressure: '主胰管内压',
        lipase: '血清脂肪酶',
      },
    },
    pelvisMaleControls: {
      torsionAngleDeg: {
        label: '精索扭转角度',
        unit: '°',
        hint: '180° 时低压静脉率先淤血肿胀；≥360° 睾丸动脉瞬间绞窄断流，540° 以上完全无血流',
      },
      elapsedHours: {
        label: '发病后延误时间',
        unit: '小时',
        hint: '黄金保睾窗口仅 6 小时（保睾率 90%–100%）；拖延至 12 小时以上保睾率跌破 20%',
      },
      bellClapperLaxity: {
        label: '高位鞘膜悬垂度',
        unit: '%',
        hint: '钟摆畸形（Bell-clapper）使睾丸缺乏后壁固定，夜间低温或剧烈活动诱发提睾肌痉挛即易旋转',
      },
      presets: {
        normal: '解剖稳态',
        early_twist_180: '早期 180° 淤血',
        golden_4h_360: '4h 黄金窗急诊',
        delayed_14h_540: '14h 硬扛坏死',
      },
      metrics: {
        arterialFlow: '动脉供血',
        venousCongestion: '静脉淤血',
        salvageRate: '保睾存活率',
        doppler: '彩超血流',
      },
    },
    pelvisFemaleControls: {
      cycleDay: {
        label: '月经周期天数',
        unit: '天',
        hint: '排卵后第 18–26 天为黄体充血高峰期，新生毛细血管最丰富、囊壁张力最高',
      },
      intraAbdominalImpact: {
        label: '腹压骤升 / 外力撞击',
        unit: '%',
        hint: '剧烈跑跳、腹部撞击、用力排便或同房等外力可瞬间撕裂脆弱黄体血管壁',
      },
      delayHours: {
        label: '服止痛药硬忍延误',
        unit: '小时',
        hint: '止痛药仅掩盖腹痛却止不住内出血；血液持续积聚在道格拉斯窝数小时内即可诱发休克',
      },
      presets: {
        follicular_safe: '卵泡期稳态',
        luteal_peak_intact: '经前黄体饱满',
        acute_rupture_bleed: '急性黄体破裂',
        delayed_shock_crisis: '延误内出血休克',
      },
      metrics: {
        vascularity: '黄体充血',
        hemoperitoneum: '盆腔积血',
        shockIndex: '休克指数',
        hbDrop: '血红蛋白降幅',
      },
    },
    kneeControls: {
      jointLoadIndex: {
        label: "关节机械压缩与剪切负荷",
        unit: "",
        hint: "32 左右＝平路步行与日常稳态；>80＝频繁深蹲、负重爬楼或急停扭转，胫股接触应力飙破 4.5 MPa",
      },
      serumUricAcidUmolL: {
        label: "血尿酸浓度",
        unit: "μmol/L",
        hint: "生理溶解上限约 420 μmol/L；一旦持续超过 420 且叠加受凉、饮酒或高嘌呤大餐，滑膜缘即析出针状尿酸盐结晶",
      },
      rehabSupportPct: {
        label: "股四头肌稳定 / 护膝保暖与饮水",
        unit: "%",
        hint: "80%＝腿部肌力分担冲击 + 充足饮水保暖；<25%＝肌肉薄弱、关节受凉脱水，磨损与析晶双重放大",
      },
      presets: {
        daily_protection: "日常减震稳态",
        squat_overload: "深蹲爬楼过载",
        acute_gout_flare: "急性痛风析晶",
        combined_degeneration: "磨损叠加滑膜炎",
      },
      metrics: {
        contactStress: "接触应力",
        cartilage: "软骨厚度",
        urateSat: "尿酸饱和度",
        effusion: "滑膜积液",
      },
    },
    colonControls: {
      dietaryFiberGrams: {
        label: "每日膳食纤维与益生元摄入",
        unit: "g/天",
        hint: "25–35 g/天＝全谷蔬果豆类喂饱有益菌，稳定产出 15–25 mM 丁酸护黏膜；<12 g＝菌群“挨饿”反向啃噬内层黏液屏障",
      },
      transitSpeedPct: {
        label: "结肠蠕动 / 渗透传输速度",
        unit: "%",
        hint: "45%–60%＝理想 24–36 h 窗口（Bristol 4 软香蕉便）；<30%＝滞留超 65 h 过度抽干便秘；>78%＝冲刷 <10 h 引发水样腹泻",
      },
      mucosaRiskLoadPct: {
        label: "慢性黏膜炎症 / 年龄息肉风险负荷",
        unit: "%",
        hint: "综合反映年龄 ≥45 岁、长期低纤维高加工红肉、吸烟饮酒或家族史等累积刺激；负荷升高会推动降结肠黏膜腺瘤息肉生长",
      },
      presets: {
        high_fiber_balance: "高纤稳态(Bristol 4)",
        sedentary_constipation: "久坐低纤慢传输便秘",
        acute_diarrhea: "急性渗透/感染性腹泻",
        adenoma_screening: "腺瘤息肉早筛预警",
      },
      metrics: {
        waterReabsorbed: "水分回吸收",
        bristolScale: "布里斯托分型",
        butyrateScfa: "丁酸 SCFA",
        polypRisk: "息肉风险",
      },
    },
    sinusControls: {
      allergenIrritantLoad: {
        label: "过敏原 / 病毒黏膜刺激负荷",
        unit: "",
        hint: "15 左右＝清静低刺激；>70＝花粉/尘螨 IgE 或急性病毒诱发鼻甲静脉充血与 OMC 黏膜水肿",
      },
      mucosalDrynessColdPct: {
        label: "干冷空气 / 黏膜脱水负荷",
        unit: "%",
        hint: "20%＝温润舒适；>75%＝冬季干冷或空调暖气抽干水样溶胶层，纤毛摆频跌破 6 Hz 黏液变稠",
      },
      salineIrrigationPct: {
        label: "温热等渗盐水冲洗与湿化护理",
        unit: "%",
        hint: "70%＝保持温润湿化或温和等渗洗鼻，物理冲走过敏原并恢复纤毛水样润滑层",
      },
      presets: {
        clear_airway: "清润通畅稳态",
        pollen_allergy: "花粉尘螨过敏充血",
        dry_congestion: "干冷脱水窦口受阻",
        sinus_ostium_block: "OMC 闭塞窦腔积液",
      },
      metrics: {
        ostiumPatency: "OMC 窦口导通",
        nasalResistance: "鼻腔阻力",
        ciliaryBeat: "纤毛摆频",
        sinusPressure: "鼻窦腔气压",
      },
    },
    bladderControls: {
      "dailyWaterL": {
        "label": "每日饮水量",
        "unit": "L/天",
        "hint": "正常约 1.8–2.4 L/天；低于 1.0 L 尿液高度浓缩、渗透压与析晶风险急升"
      },
      "holdingHours": {
        "label": "单次憋尿时长",
        "unit": "小时",
        "hint": "正常 2.0–3.5 小时排尿一次；超过 5 小时逼尿肌过度牵拉、残余尿与菌群增殖上升"
      },
      "stoneUtiLoadPct": {
        "label": "高草酸/上行菌群负荷",
        "unit": "%",
        "hint": "正常 <15%；叠加高草酸高盐饮食或会阴部上行菌群负荷时，结石与膀胱炎风险放大"
      },
      "presets": {
        "normal": "充足饮水规律排尿",
        "low_water_crystals": "少喝水浓缩析晶",
        "holding_uti": "久憋尿急性膀胱炎",
        "stone_obstruction": "结石嵌顿/逆行红旗"
      },
      "metrics": {
        "urineOsmolalityMosm": "尿液渗透压",
        "intravesicalPressureCmH2O": "膀胱内压",
        "oxalateSupersatIndex": "草酸钙过饱和度",
        "utiRiskPct": "上行感染风险"
      }
    },
    boneControls: {
      "mechanicalLoadPct": {
        "label": "负重与抗阻力学刺激",
        "unit": "%",
        "hint": "正常 55–80%；模拟快走、力量训练对骨小梁的压电与剪切力刺激"
      },
      "calciumVitDSupplyPct": {
        "label": "钙与维生素 D 供给",
        "unit": "%",
        "hint": "正常 75–100%；不足时继发 PTH 升高，被动拆骨维持血钙"
      },
      "remodelingImbalancePct": {
        "label": "破骨亢进失衡度",
        "unit": "%",
        "hint": "正常 10–25%；反映绝经后雌激素下降、衰老或糖皮质激素所致的 RANKL/OPG 失衡"
      },
      "presets": {
        "normal": "稳健重塑",
        "sedentary_low_vitd": "久坐缺维D",
        "postmenopausal_osteoporosis": "绝经后骨质疏松",
        "severe_fragility": "重度高脆性"
      },
      "metrics": {
        "bmdTScore": "骨密度 T 值",
        "compressiveStrengthPct": "相对抗压强度",
        "trabecularPorosityPct": "骨小梁孔隙率",
        "fractureRiskPct": "10年脆性骨折风险"
      }
    },
    muscleControls: {
      "eccentricLoadPct": {
        "label": "离心负荷 / 运动强度突增",
        "unit": "%",
        "hint": "正常适度训练 35–60%；下坡跑、大重量慢放或久未运动后突增至 >75% 会显著放大 Z 线剪切力"
      },
      "hydrationElectrolytePct": {
        "label": "水分电解质与恢复储备",
        "unit": "%",
        "hint": "正常 75–100%；高温大量出汗、睡眠不足或电解质流失低于 45% 时易触发神经肌肉抽筋"
      },
      "acuteCareMistakePct": {
        "label": "急性期处置误区度",
        "unit": "%",
        "hint": "0% = 科学 PEACE & LOVE（保护/抬高/适度加压）；100% = 伤后 48h 内大力揉搓、热敷、涂活血酒或强行拉伸"
      },
      "presets": {
        "normal": "适度训练 · 超量恢复",
        "heavy_doms": "离心超负荷 · 延迟酸痛",
        "night_exercise_cramp": "脱水疲劳 · 痛性抽筋",
        "sprain_wrong_massage": "急性扭伤 + 误揉热敷"
      },
      "metrics": {
        "zLineMicrotearPct": "Z 线微撕裂度",
        "edemaIndexPct": "微血管水肿指数",
        "crampRiskPct": "运动终板抽筋风险",
        "recoveryDays": "预计功能恢复",
        "supercompScore": "超量恢复效率"
      }
    },
    bodyAtlas: {
      backToAtlas: '人体总览',
      headerBadge: '人体解剖挂图',
      plateTag: 'PLATE 00 · HUMAN ANATOMICAL CHART',
      male: '男性',
      female: '女性',
      layerOrgans: '内脏',
      layerSurface: '体表',
      unlockedBadge: '已就绪 · 5 步 3D',
      enterCta: '进入 5 步 3D 机制探索 →',
      modulesHeading: '已开放解剖模块',
      legendActive: '● 实色脉冲：可点击进入 5 步 3D 探索',
      legendPlanned: '◌ 淡线结构：后续规划（脑 / 肝 / 性别专属）',
      genderNoteMale: '当前为男性解剖参考（已点亮男性专属盆腔：精索与睾丸扭转）',
      genderNoteFemale: '当前为女性解剖参考（已点亮女性专属盆腔：卵巢黄体破裂急症）',
      plannedBrain: '大脑（规划）',
      plannedLiver: '肝脏（P2 规划）',
      plannedMalePelvis: '前列腺（规划）',
      plannedFemalePelvis: '子宫卵巢（规划）',
      organCards: {
        alveolus: {
          summary: '跨越 0.5 μm 血气屏障的分压弥散与血红蛋白 S 型氧合曲线，看懂高原低氧、肺水肿与慢阻肺吸氧边界。',
          triggers: ['高原气短', '平躺憋醒', '血氧波动'],
        },
        nephron: {
          summary: 'Starling 滤过压、近曲小管 SGLT2 糖回收上限与渗透性利尿，串联高血压、低蛋白水肿与糖尿病多尿口渴。',
          triggers: ['泡沫尿水肿', '血糖超阈', '低血糖急救'],
        },
        stomach: {
          summary: '强酸腔内的黏液-碳酸氢盐防线、LES 单向阀与 J 形胃底重力分布，秒懂左侧卧止反流与空腹止痛药伤胃。',
          triggers: ['夜间烧心', '空腹布洛芬', '左侧卧缓解'],
        },
        heart: {
          summary: '二尖瓣/主动脉瓣交替泵血、舒张期冠脉灌注窗口与泊肃叶 1/r⁴ 斑块阻力，理清心慌、劳力心绞痛与心梗红旗。',
          triggers: ['熬夜心悸', '劳力胸闷', '冠脉斑块'],
        },
        skin: {
          summary: '下丘脑调定点、真皮血管阀与高湿蒸发散热物理，彻底分清“发热寒战”与“高温高湿热射病”的应对分界。',
          triggers: ['发热寒战', '捂汗误区', '桑拿天中暑'],
        },
        ear: {
          summary: '三维半规管陀螺仪、后半规管耳石脱落诱发的短暂视物旋转，以及借重力引导耳石归位的 Epley 手法复位。',
          triggers: ['翻身天旋地转', '短暂<1分钟', '手法复位'],
        },
        eye: {
          summary: '前房房水生成与小梁网外流平衡、暗处散瞳堵死浅前房角引发眼压飙升，看清急性闭角型青光眼虹视红旗。',
          triggers: ['关灯刷手机', '看灯有彩虹圈', '眼胀头痛呕吐'],
        },
        liver: {
          summary: '六边形肝小叶第 3 区代谢解毒、ALDH2 喝酒脸红的乙醛毒害，以及感冒药叠加+饮酒耗竭 GSH 护盾的致命机制。',
          triggers: ['喝酒上脸', '感冒药叠加', '饮酒吃退烧药'],
        },
        brain: {
          summary: '刚性颅骨 Monro-Kellie 容积守恒、硬膜外血肿早期脑脊液代偿制造的“中间清醒期”，以及失代偿后的指数脑疝悬崖。',
          triggers: ['撞头后清醒', '剧烈喷射呕吐', '瞳孔不等大'],
        },
        immune: {
          summary: '肥大细胞 IgE 交联脱颗粒释组胺，同时引爆全身血管暴扩休克与喉头声门水肿窒息，讲透声嘶/喉紧/喘鸣立刻肌注肾上腺素的救命逻辑。',
          triggers: ['声嘶喉紧喘鸣', '过敏性休克', '肌注肾上腺素'],
        },
        airway: {
          summary: '咽喉气食十字路口的会厌翻盖机制、喝水拍背把异物怼深的物理陷阱、能大力咳嗽别干预分界，以及海姆立克顶膈把肺变气枪。',
          triggers: ['呛咳别喝水', '能咳别乱拍', '海姆立克气枪'],
        },
        vein: {
          summary: '小腿肌肉泵与单向双叶静脉瓣膜抗重力回流机制，看懂久坐血栓 DVT、每小时踝泵护腿以及单侧肿痛严禁热敷按摩防肺栓塞。',
          triggers: ['久坐小腿肿痛', '严禁热敷按摩', '每小时踝泵'],
        },
        spine: {
          summary: '同心纤维环包裹髓核与软骨终板海绵效应营养交换，拆解葛优躺与直腿弯腰如何把髓核挤向后外侧压迫神经根，以及屈髋屈膝护腰力学。',
          triggers: ['葛优躺伤腰', '直腿弯腰突出', '屈髋屈膝搬物'],
        },
        tumor: {
          summary: '跨器官微观机制专题：拆解抑癌刹车 p53 失灵、良恶性分界线「基底膜」、MMP 破膜与 VEGF 血管劫持、PD-L1 免疫逃逸，破除结节恐慌与“一管血查癌”误区并给出分人群早筛金标准。',
          triggers: ['基底膜分界', '结节≠癌症', '早筛金标准'],
        },
        tooth: {
          summary: '下颌磨牙纵剖（牙釉质/牙本质小管/牙髓神经腔与邻面蚀洞）：看清 Stephan pH 5.5 脱矿线、全天慢抿甜饮毁牙真相、冰水酸倒牙流体力学与急性牙髓炎夜间跳痛分界。',
          triggers: ['慢抿奶茶毁牙', '喝冰水酸倒牙', '夜间平躺跳痛'],
        },
        thyroid: {
          summary: '蝴蝶形甲状腺滤泡胶质腔合成 T3/T4 掌控全身代谢油门，彻底理清“甲减 TSH 飙高、甲亢 TSH 压零”的体检单反向陷阱与甲功五项排查。',
          triggers: ['TSH 高低看反', '暴躁手抖怕热', '嗜睡抑郁浮肿'],
        },
        gallbladder: {
          summary: '肝脏造胆汁、胆囊吸水浓缩 5–10 倍；拆解长期不吃早饭与极端零脂为何让胆固醇过饱和析出结石，以及油腻大餐卡石胆绞痛与 Charcot 三联征急诊红旗。',
          triggers: ['不吃早饭长结石', '油餐右上腹绞痛', '高热黄疸急诊'],
        },
        pancreas: {
          summary: '2% 胰岛 β 细胞分泌胰岛素“开锁”控糖 vs 98% 外分泌腺泡消化酶保险阀：看清高 GI 餐后晕碳、胰岛素抵抗，以及大油大酒堵死 Vater 壶腹引爆“自我消化”急性胰腺炎。',
          triggers: ['餐后犯困晕碳', '先菜肉+散步15分', '大油大酒刀割背痛'],
        },
        pelvis_male: {
          summary: '男性专属时间窗急症：精索绕轴拧紧瞬间切断睾丸动脉供血，黄金保睾窗口仅 6 小时；夜间单侧阴囊剧痛绝不害羞硬扛，立刻急诊彩超。',
          triggers: ['夜间痛醒', '黄金 6 小时', '托起不缓解'],
        },
        pelvis_female: {
          summary: '女性专属盆腔血管急症：经前期排卵黄体毛细血管极脆，外力撕裂可致腹腔内出血；突发单侧下腹撕裂痛伴肛门坠胀绝不吃止痛药硬忍，立刻急诊超声并排查异位妊娠。',
          triggers: ['经前撕裂剧痛', '肛门坠胀头晕', '急诊超声查hCG'],
        },
        knee: {
          summary: "透明软骨 + C 形楔状半月板 + 交叉韧带的精密减震结构，结合血尿酸 420 μmol/L 过饱和析出针状痛风结晶机制，看懂深蹲爬楼伤膝、痛风滑膜积液与护膝边界。",
          triggers: ["下蹲爬楼弹响痛", "尿酸 >420 析晶", "红肿滚烫伴发热"],
        },
        colon: {
          summary: "每天把 1500 mL 液态食糜回收 1350 mL 水分塑形排便，更是万亿肠道菌群发酵膳食纤维产丁酸护黏膜的主场；拆解便秘与腹泻的吸水时间力学，以及息肉 5–10 年慢演变下的肠镜早筛窗口。",
          triggers: ["布里斯托分型", "膳食纤维产丁酸", "45岁肠镜早筛"],
        },
        sinus: {
          summary: "三对卷曲鼻甲加温加湿、12–15 Hz 纤毛逆重力清运与 2–4 mm 窦口鼻道复合体（OMC）泊肃叶 r⁴ 堵塞拐点：看清科学洗鼻、双侧猛擤伤咽鼓管原理与单侧血涕/眶周肿胀红旗。",
          triggers: ["r⁴ 窦口堵塞", "37℃ 等渗洗鼻", "忌双侧猛擤"],
        },
        bladder: {
          "summary": "以顺应性平台低压储尿，靠规律排尿完成冲刷与排空；少饮水浓缩析晶与长期憋尿会同时撬动结石与上行感染。",
          "triggers": [
            "全天饮水偏少",
            "久坐高频憋尿",
            "高草酸高盐饮食"
          ]
        },
        bone: {
          "summary": "骨骼并非死板的支架，而是由力学负荷、钙维D供应与破骨/成骨偶联共同驱动的活体动态重塑网架。",
          "triggers": [
            "长期久坐缺负重",
            "日照不足与钙维D缺口",
            "绝经后或激素致破骨亢进"
          ]
        },
        muscle: {
          "summary": "从肌外膜、肌束到肌原纤维与肌节 Z 线，拆解离心负荷微撕裂（DOMS）、抽筋的神经肌肉异常放电，以及急性扭伤误揉热敷为何加重水肿。",
          "triggers": [
            "下坡跑或久未练腿后 24–72 小时延迟酸痛",
            "大量出汗疲劳或夜间小腿突发性痛性抽筋",
            "运动扭伤拉伤后 48 小时内大力揉搓或热敷"
          ]
        },
      },
    },
    organs: {
      tumor: {
        shortName: '细胞癌变与早筛',
        title: '上皮细胞癌变、基底膜分界与科学早筛',
        subtitle: '微观跨器官专题 · 原位癌边界、血管劫持、免疫逃逸与分人群早筛',
        unitTag: 'SPECIAL · ONCOLOGY & SCREENING',
        calloutLabels: {
          normalEpi: '正常有序上皮细胞',
          atypia: '异型增生 / 原位癌巢',
          basementMembrane: '基底膜（良恶性核心分界）',
          invasion: 'MMP 破膜浸润前沿',
          angiogenesis: 'VEGF 劫持新生血管',
          capillary: '深层毛细血管 / 淋巴管',
          tcell: '巡逻 CD8+ 免疫 T 细胞',
          pdl1: 'PD-L1 免疫免检伪装',
        },
        legendItems: [
          { key: 'bm', label: '基底膜（良恶性分界线）', color: '#D49B2A' },
          { key: 'tumor', label: '异型增生 / 浸润癌细胞', color: '#B54846' },
          { key: 'vegf', label: 'VEGF 劫持新生血管', color: '#C94632' },
          { key: 'tcell', label: 'CD8+ 巡逻免疫 T 细胞', color: '#266E5E' },
        ],
        steps: [
          {
            step: '01',
            title: '秩序与刹车：正常上皮更新与 p53 分子质检',
            body: '人体胃肠、肺、乳腺、皮肤等表面都覆着排列整齐的上皮细胞。每次分裂复制 DNA 都可能出现零星错字，但细胞内装有抑癌基因（如 p53）充当“质检刹车”：能修则停下来修复，修不好就启动凋亡自毁。只有当吸烟、慢性炎症、病毒感染或年龄导致“油门卡死 + 刹车失灵”多年累积后，细胞才会核大深染、无序堆叠。',
            formula: '稳态更新 = 增殖信号(原癌基因) ⇌ 质检刹车(p53 修复 / 凋亡)',
            takeaway: '癌变通常是多年多步突变累积的结果；戒烟限酒、接种 HPV/乙肝疫苗、根除幽门螺杆菌就是在源头减慢 DNA 受损。',
          },
          {
            step: '02',
            title: '良恶性核心分界线：金色「基底膜」与原位癌',
            body: '上皮细胞下方铺着一层致密的金色「基底膜（IV 型胶原）」，它把上方无血管的上皮层与下方富含血管/淋巴管的结缔组织彻底隔开。只要异常增生的细胞还没有冲破这层基底膜（原位癌 / 0 期，或良性腺瘤息肉），它就没有途径远端转移——内镜或手术完整切除即可接近临床治愈，五年生存率可达 95%–99%！',
            formula: '原位癌 (Stage 0) = 细胞异型堆叠 + 基底膜 100% 完整 → 几乎无转移路径',
            takeaway: '体检发现微小肺结节、甲状腺结节或息肉绝不等于癌；早筛的意义就是把真正高危病变拦截在基底膜破口之前。',
          },
          {
            step: '03',
            title: '为何拖到晚期极难治：MMP 破膜、VEGF 抢营养与转移',
            body: '一旦癌细胞获得分泌基质金属蛋白酶（MMP）的能力，就会像“酸蚀钻头”溶解基底膜向下浸润。长到 1–2 mm 缺氧时，它会释放 VEGF 劫持下方正常毛细血管长出歪扭渗漏的新生血管网——既疯狂抢夺营养，又为癌细胞钻入血管和淋巴管（远端转移）打开高速公路，此时单靠局部切除已难彻底清零。',
            formula: '浸润转移三连 = MMP 溶解基底膜 → VEGF 新生血管供养 → 血行 / 淋巴远端播散',
            takeaway: '跨过基底膜并接通血管后，五年生存率会出现断崖式下滑——早发现与晚发现的差距本质上是“局部切净”与“全身围剿”的物理难度差。',
          },
          {
            step: '04',
            title: '免疫逃逸：PD-L1“伪装免检”令 T 细胞熄火',
            body: '下方结缔组织里常年有 CD8+ 杀伤性 T 细胞巡逻清扫异常细胞。但进展期癌细胞会在表面高表达 PD-L1 蛋白，与 T 细胞表面的 PD-1 刹车受体握手，发出“我是自己人，免检放行”的虚假信号，把巡逻 T 细胞催眠耗竭。现代免疫检查点抑制剂（PD-1/PD-L1 单抗）正是靠撕掉这张伪装牌重新唤醒免疫攻击。',
            formula: 'PD-L1(肿瘤) + PD-1(T 细胞) → 免疫刹车锁定 → CD8+ 清除率骤降',
            takeaway: '别迷信“抽一管肿瘤标志物查遍全身癌”，更不必在年轻低危时做无指征 PET-CT；对照第 05 步分人群金标准才是真正有效的早筛。',
          },
        ],
        references: '依据：Hanahan & Weinberg《Hallmarks of Cancer》、Robbins《病理学基础》、国家癌症中心及 USPSTF/NCCN 循证癌症早筛指南。',
        simplificationNote: '简化说明：以典型上皮组织剖面耦合突变失控度、MMP 基底膜溶解/VEGF 新生血管与 PD-L1 免疫逃逸三项参数，直观呈现原位癌与浸润转移的组织学分界及生存率窗口反差（具体个体筛查间隔请遵专科医师评估）。',
      },
      alveolus: {
        shortName: '肺泡',
        title: '肺泡与毛细血管气体交换',
        subtitle: '呼吸单元 · 血气屏障弥散与氧合稳态',
        unitTag: 'UNIT 01 · RESPIRATION',
        calloutLabels: {
          sac: '肺泡囊腔 (PAO₂)',
          barrier: '血气屏障 (0.5 μm)',
          venous: '肺动脉端 (脱氧血)',
          arterial: '肺静脉端 (氧合血)',
        },
        legendItems: [
          { key: 'o2', label: 'O₂ 跨膜弥散', color: '#D49A3A' },
          { key: 'co2', label: 'CO₂ 排出入腔', color: '#4B8EA3' },
          { key: 'rbc', label: '红细胞 (随 SaO₂ 变色)', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '节律通气与分压差建立',
            body: '吸气将新鲜空气送入肺泡囊，使肺泡内氧分压维持在约 100 mmHg，远高于流经毛细血管的静脉血（约 40 mmHg），形成天然的扩散驱动力。',
            formula: 'PAO₂ = PiO₂ − PACO₂ / R',
            takeaway: '闷热密闭头晕时先开窗通风并做深慢呼吸，直接拉高肺泡内氧分压源头。',
          },
          {
            step: '02',
            title: '跨越 0.5 微米血气屏障',
            body: '氧气无需消耗 ATP，仅靠分压梯度即可自由穿透表面活性物质层、肺泡上皮与毛细血管内皮。一旦发生肺水肿或间质纤维化，屏障增厚，弥散速率呈反比锐减。',
            formula: 'V̇gas ∝ D · A · (PA − Pc) / T',
            takeaway: '肺淤血或水肿时平躺会加重间质渗液增厚屏障，端坐并双腿下垂是最直接的物理减负。',
          },
          {
            step: '03',
            title: '血红蛋白 S 型曲线结合',
            body: '进入血液的氧气迅速与红细胞内血红蛋白结合，动脉端血色由暗青紫转为鲜明动脉红。氧离曲线的“平台段”使轻度氧分压波动时 SaO₂ 仍能维持在 95% 以上，但跌破 60 mmHg 后饱和度会陡崖式坠落。',
            takeaway: '指脉氧 95% 以上有平台缓冲，一旦跌破 92% 已逼近陡崖边缘，切勿走动硬扛或观望。',
          },
          {
            step: '04',
            title: '二氧化碳的高效逆向清除',
            body: 'CO₂ 在水与脂质中的弥散能力约为氧气的 20 倍，只要肺泡通气量足够，仅需极小分压差即可迅速排入肺泡呼出。因此临床上 CO₂ 潴留往往首先提示“通气泵动力不足”。',
            takeaway: '慢阻肺或气道受限时，用“缩唇慢呼”延长呼气时间，比拼命大口吸气更能排空滞留 CO₂。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 40–41 章）、人民卫生出版社《生理学》（呼吸篇）。',
        simplificationNote: '简化说明：本模型假设肺泡均一分布、固定呼吸商 R=0.8 与静息代谢率，用于直观呈现分压差与屏障厚度的因果规律。',
      },
      nephron: {
        shortName: '肾单位',
        title: '肾单位滤过与血糖重吸收',
        subtitle: '泌尿单元 · Starling 滤过压、肾糖阈与渗透性利尿',
        unitTag: 'UNIT 02 · RENAL FILTRATION',
        calloutLabels: {
          afferent: '入球小动脉 (PGC)',
          glomerulus: '肾小球毛细血管球',
          capsule: '肾小囊腔 (原尿)',
          tubule: '近曲小管 (SGLT2 重吸收)',
          peritubular: '管周毛细血管',
        },
        legendItems: [
          { key: 'glucose', label: '葡萄糖分子', color: '#D99B26' },
          { key: 'water', label: '原尿水分 / 终尿流', color: '#4B8EA3' },
          { key: 'reabsorb', label: 'SGLT2 主动重吸收', color: '#2B6E5B' },
        ],
        steps: [
          {
            step: '01',
            title: '“入粗出细”铸就高滤过压',
            body: '进入肾小球的入球小动脉比离开的出球小动脉更粗，使毛细血管球内静水压高达约 55 mmHg。扣除血浆蛋白的胶体渗透压（~30 mmHg）与囊内压（~15 mmHg），净滤过压约 10 mmHg，每天滤出近 180 升原尿。',
            formula: 'NFP = PGC − (PBS + πGC)',
            takeaway: '长期高血压会悄悄牵拉损伤滤过膜，规律测血压、控盐与查尿微量白蛋白（UACR）比等腰疼更早护肾。',
          },
          {
            step: '02',
            title: '分子筛选择性超滤过',
            body: '水、钠离子与葡萄糖等小分子自由滤入肾小囊成为原尿；而血细胞与白蛋白等大分子被滤过膜拦截留在血管内。若白蛋白严重丢失，胶体渗透压下降，水分易漏向组织间隙引起水肿。',
            takeaway: '血浆白蛋白是把水留在血管里的“吸盘”，若出现久置不散的细密泡沫尿或晨起眼睑浮肿，应查尿常规而非自行吃利尿药。',
          },
          {
            step: '03',
            title: '近曲小管 SGLT2 回收葡萄糖',
            body: '健康状态下，原尿里的葡萄糖会在近曲小管前段通过 SGLT2 协同转运体被 100% 回收进管周毛细血管，因此正常终尿中不应检出葡萄糖（尿糖阴性）。',
            formula: '正常血糖 < 10.0 mmol/L → 重吸收率 100%',
            takeaway: '血糖 7.0–10.0 mmol/L 时 SGLT2 仍在满负荷代偿，尿糖虽为阴性却已有隐性血管负担；餐后 20 分钟快走能帮骨骼肌直接降糖。',
          },
          {
            step: '04',
            title: '突破肾糖阈与“多尿口渴”闭环',
            body: '转运体数量有上限（TmG）。当血糖超过约 10.0 mmol/L（180 mg/dL），SGLT2 彻底饱和，多余葡萄糖滞留管腔形成尿糖，并靠渗透压“锁住”大量水分一同排出——这就是糖尿病早期多尿、进而口渴多饮的底层物理原因。',
            takeaway: '血糖突破 10.0 mmol/L 后尿糖拖着水分排出导致多尿口渴，此时只能补纯水或无糖电解质水，喝含糖饮品只会雪上加霜。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 27–28 章）、人民卫生出版社《生理学》（尿的生成与排出）。',
        simplificationNote: '简化说明：固定囊内压 PBS=15 mmHg、滤过系数 Kf=12.5，以连续 splay 曲线模拟近曲小管 SGLT2 饱和与渗透性利尿趋势。',
      },
      stomach: {
        shortName: '胃黏膜',
        title: '胃黏膜屏障与食管抗反流机制',
        subtitle: '消化单元 · 黏液-碳酸氢盐防线、LES 阀门与体位重力',
        unitTag: 'UNIT 03 · GASTRIC BARRIER',
        calloutLabels: {
          esophagus: '食管下段',
          les: '食管下括约肌 (LES)',
          fundus: '胃底（左侧卧储酸袋）',
          mucus: '黏液-碳酸氢盐屏障',
          acid: '胃酸池 (HCl / 胃蛋白酶)',
          pylorus: '幽门与十二指肠',
        },
        legendItems: [
          { key: 'acid', label: '胃酸与反流液 (HCl)', color: '#D49A3A' },
          { key: 'mucus', label: '黏液-碳酸氢盐防线', color: '#2B6E5B' },
          { key: 'les', label: 'LES 抗反流阀门', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '胃壁为何不被自己的强酸消化？',
            body: '壁细胞分泌的盐酸可让胃腔 pH 跌至 1.5 左右，足以激活胃蛋白酶分解肉类。胃自身安然无恙，全靠上皮表面一层连续的“黏液-碳酸氢盐凝胶”，在紧贴胃壁处把局部 pH 中和回接近中性的 7.0。',
            formula: '胃腔 pH ~1.5  vs  黏膜表面 pH ~7.0',
            takeaway: '空腹灌浓咖啡、烈酒或长期熬夜会推高胃酸且失去食物缓冲，规律进食、少空腹刺激是最直接的减酸方式。',
          },
          {
            step: '02',
            title: '前列腺素是黏液防线的“后勤总管”',
            body: '环氧合酶 COX-1 持续合成前列腺素 E₂，维持黏液分泌与黏膜微循环供血。空腹服用布洛芬、阿司匹林等 NSAIDs 止痛药会抑制 COX-1，等同于拆掉防酸涂层，让高酸直接逆向弥散灼伤胃壁。',
            takeaway: '布洛芬、阿司匹林等 NSAIDs 会抑制前列腺素削薄黏液盾，务必餐后服用且不叠加混吃多种止痛药。',
          },
          {
            step: '03',
            title: '食管没有防酸层，全靠 LES 单向阀',
            body: '与胃不同，食管黏膜几乎没有黏液-碳酸氢盐凝胶保护，只能靠食管下括约肌（LES，正常静息压 ~20 mmHg）充当单向门。高脂大餐、酒精、咖啡因与烟草都会让这扇门松弛漏酸，产生胸骨后烧心。',
            formula: 'LES 静息压 ~15–25 mmHg → 单向阻酸',
            takeaway: '睡前高脂饱餐、酒精与尼古丁会直接松弛食管下括约肌，睡前 2–3 小时停止进食是最稳妥的物理抗反流。',
          },
          {
            step: '04',
            title: '胃的 J 形不对称决定“左侧卧止反流”',
            body: '胃并非左右对称：膨大的胃底偏在人体左侧。平躺或右侧卧时，贲门浸在胃酸池下方，重力把酸推向食管；换作左侧卧时，胃底自然垂到贲门之下形成储酸袋，仅靠物理重力就能显著压低夜间反流。',
            takeaway: '胃底偏人体左侧，夜间烧心反酸时改左侧卧或垫高上半身 15–20 cm，可直接借重力把胃酸兜在胃底下方。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 64–66 章）、人民卫生出版社《生理学》（消化与吸收）。',
        simplificationNote: '简化说明：以攻防平衡模型综合酸负荷、LES 静息压、黏液屏障与体位静水压，直观区分“食管反流”与“胃壁黏膜侵蚀”两类不同机制。',
      },
      heart: {
        shortName: '心脏冠脉',
        title: '心脏瓣膜泵血与冠状动脉供需',
        subtitle: '循环单元 · 舒张期冠脉灌注、泊肃叶阻力与心肌缺血',
        unitTag: 'UNIT 04 · CORONARY & VALVES',
        calloutLabels: {
          aorta: '主动脉弓 (体循环出口)',
          aorticValve: '主动脉瓣 (收缩期开放)',
          mitralValve: '二尖瓣 (舒张期充盈)',
          coronary: '左前降支冠脉 (LAD)',
          plaque: '动脉粥样硬化斑块',
          myocardium: '左室前壁心肌',
        },
        legendItems: [
          { key: 'aortic', label: '左室射血与冠脉供血', color: '#B84A39' },
          { key: 'plaque', label: '脂质斑块狭窄', color: '#D9A438' },
          { key: 'ischemia', label: '缺血风险心肌区', color: '#5A5573' },
        ],
        steps: [
          {
            step: '01',
            title: '瓣膜单向交替与左室强力泵血',
            body: '左心室心肌厚度约为右心室的 3 倍，依靠二尖瓣与主动脉瓣严格交替开闭保证血液单向泵入主动脉。心率越快、收缩压越高，心肌每次搏动消耗的氧量（HR × SBP）就成倍攀升。',
            formula: '心肌耗氧 ∝ HR × SBP',
            takeaway: '静息心率长期偏快或血压失控都在让左室“超载加班”，规范监测早晚血压与控盐减压是源头减负。',
          },
          {
            step: '02',
            title: '心脏自己在“舒张期”才能吃上血',
            body: '收缩期左室心肌剧烈挤压，会把穿行其中的冠脉微血管压扁；因此左室心肌约 75%–80% 的供血只能在“舒张期”靠主动脉舒张压反灌完成。心率从 72 飙到 150 bpm 时，舒张期占比会从 67% 骤缩到 35% 左右。',
            formula: 'CPP ≈ DBP − LVEDP',
            takeaway: '突发心慌胸闷时立刻停下活动静坐深慢呼吸，把心率降下来，等于直接把冠脉“供血窗口”重新拉宽。',
          },
          {
            step: '03',
            title: '泊肃叶定律：70% 狭窄后的断崖崩塌',
            body: '血管阻力与内径的四次方成反比（R ∝ 1/r⁴）。斑块狭窄 < 50% 时靠下游微血管扩张代偿几乎毫无症状；一旦突破 70%–85%，哪怕只再增厚一点或斑块破裂长出血栓，冠脉血流就会断崖式中断。',
            formula: '血流量 Q ∝ ΔP · r⁴',
            takeaway: '日常没有胸痛绝不等于冠脉干净；控好 LDL-C、戒烟与控糖血糖，就是在阻止斑块跨越 70% 的悬崖线。',
          },
          {
            step: '04',
            title: '供需剪刀差：稳定心绞痛 vs 急性心梗',
            body: '中重度狭窄者在静息时供需尚可勉强打平，一旦快走、迎冷风或情绪激动拉高耗氧，便触发胸骨后压榨闷痛（停下数分钟可缓解）；若斑块突然破裂完全堵死血管，静息下也会持续剧痛伴大汗，即为急性心梗。',
            takeaway: '活动诱发胸骨后压榨闷痛须立刻原地停止活动；若静息痛超 15 分钟伴大汗或放射痛，直接拨打 120 切勿硬扛。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 9、21 章）、人民卫生出版社《生理学》（血液循环）。',
        simplificationNote: '简化说明：以左前降支单支冠脉集总模型结合舒张期占比、泊肃叶四次方阻力与心率-收缩压乘积呈现核心供需因果。',
      },
      skin: {
        shortName: '皮肤体温',
        title: '皮肤微循环、汗腺与体温调节',
        subtitle: '体表单元 · 下丘脑调定点、血管阀与湿热蒸发物理',
        unitTag: 'UNIT 05 · THERMOREGULATION',
        calloutLabels: {
          epidermis: '表皮角质层',
          dermis: '真皮层',
          capillary: '真皮乳头毛细血管袢',
          sweatGland: '外泌汗腺盘曲部',
          pore: '汗孔与蒸发界面',
          fat: '皮下脂肪隔热层',
        },
        legendItems: [
          { key: 'vessel', label: '真皮血管扩张/收缩', color: '#B84A39' },
          { key: 'sweat', label: '汗液分泌与蒸发散热', color: '#3B7A6C' },
          { key: 'heat', label: '体表汽化散热流', color: '#D49A3A' },
        ],
        steps: [
          {
            step: '01',
            title: '下丘脑调定点：发热与中暑的根本分水岭',
            body: '下丘脑视前区像房间空调温控器（默认 37.0°C）。感染发热时致热原把“设定温度”调高到 39°C，大脑误以为太冷于是打寒战产热；而中暑时设定温度仍在 37.0°C，是外界太热导致被动失控升温。',
            formula: '误差 ΔT = 核心体温 − 调定点',
            takeaway: '发烧是调定点被上调（退烧药能把设定值拨回 37°C）；中暑是散热彻底崩溃，吃布洛芬毫无用处且可能伤肾。',
          },
          {
            step: '02',
            title: '真皮血管阀与立毛肌：保温或放热的开关',
            body: '当核心体温低于调定点（寒战升温期），真皮毛细血管剧烈收缩、手脚冰凉发白，立毛肌拉起鸡皮疙瘩减少散热；进入退热期或高温环境时，皮肤血管充分扩张泛红，把核心热量源源不断送到体表。',
            takeaway: '高烧发冷打寒战时适度保暖防剧烈抖动耗力，切勿厚被硬捂；一旦手脚转暖出汗进入退热期，马上减衣散热。',
          },
          {
            step: '03',
            title: '高湿闷热下的“假出汗”物理陷阱',
            body: '当环境气温逼近甚至超过体表皮温（~35°C）时，靠空气对流与辐射已几乎无法散热，人体只剩“汗液蒸发吸热”这最后一条路。但若相对湿度飙升至 80% 以上，空气水汽趋近饱和，汗珠只能挂在脸上滴落而无法汽化带走热量。',
            formula: '仅“蒸发掉的汗”才散热，滴落的汗不降温',
            takeaway: '桑拿天哪怕大汗淋漓体温仍会飙升；移到阴凉通风处、用凉湿毛巾擦拭并配合电扇吹风，能立刻重建蒸发散热。',
          },
          {
            step: '04',
            title: '热平衡失守：从热衰竭滑向致命热射病',
            body: '当产热持续大于干热+蒸发散热总和，核心体温会迅速冲破 40°C，蛋白质变性并触发中枢神经损伤（意识模糊、抽搐、昏迷）与多器官衰竭——热射病的抢救核心是“先快速降温、后转运”。',
            takeaway: '高温作业或运动后若出现头晕恶心立刻停下补电解质水降温；一旦出现胡言乱语或晕厥，立即冰敷大动脉并呼救 120。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 74 章）、人民卫生出版社《生理学》（能量代谢与体温）。',
        simplificationNote: '简化说明：以静息代谢产热结合寒战产热、皮肤血流量干热交换与高湿衰减蒸发模型，突出“发热”与“中暑”的底层机制分歧。',
      },
      ear: {
        shortName: '内耳前庭',
        title: '内耳半规管、耳石与手法复位',
        subtitle: '平衡单元 · 三维陀螺仪、良性阵发性位置性眩晕与 Epley 归位',
        unitTag: 'UNIT 06 · VESTIBULAR SYSTEM',
        calloutLabels: {
          cochlea: '耳蜗（听觉螺旋）',
          utricle: '椭圆囊与球囊（耳石归宿）',
          posteriorCanal: '后半规管（最常掉入通道）',
          orthoCanals: '上半规管 / 外半规管',
          cupula: '壶腹嵴帽（毛细胞感应帆）',
          otoliths: '碳酸钙耳石结晶',
        },
        legendItems: [
          { key: 'otolith', label: '碳酸钙耳石结晶', color: '#D9A438' },
          { key: 'cupula', label: '壶腹嵴帽偏斜（假旋转）', color: '#B84A39' },
          { key: 'endolymph', label: '内淋巴液与复位流向', color: '#4B8EA3' },
        ],
        steps: [
          {
            step: '01',
            title: '正常陀螺仪：头转液滞，头停即止',
            body: '每侧内耳有三根互相垂直的半规管感知三维旋转，椭圆囊则用“凝胶胶水”牢牢粘住碳酸钙耳石感知重力。健康人转头时，管内内淋巴液因惯性短暂滞后、轻推壶腹嵴帽发信号；只要头一停，液体与嵴帽瞬间回正，完全不会晕。',
            formula: '头转 → 惯性轻推嵴帽 → 头停即回正（0 眩晕）',
            takeaway: '内耳把“平衡（前庭）”与“听力（耳蜗）”分室管理；单纯耳石症只引发短暂旋转，通常不伴耳聋或肢体无力。',
          },
          {
            step: '02',
            title: '耳石为何脱落：胶水松动、坠入后半规管',
            body: '随着自然老化、钙质与维生素 D 不足、长期熬夜劳累、头部轻微磕碰或久卧不动，椭圆囊黏附耳石的凝胶层变脆松动。较重的碳酸钙结晶剥落后，顺重力滚进位置最低垂的后半规管（约占耳石症的 85%）。只要头保持静止，结晶沉底不动，此刻通常不晕。',
            takeaway: '耳石症的铁律是“体位触发、静止平息”——一旦翻身突发眩晕，立刻扶稳停住头位，别慌着挣扎乱动。',
          },
          {
            step: '03',
            title: '翻身为何天旋地转：头已停，石还在滚',
            body: '和正常陀螺仪截然不同：当你躺平或床上翻身，头其实已经停下来了，但松脱的沉重耳石仍在弯曲的后半规管里顺重力继续滑滚 20–45 秒！它们像针筒活塞一样拖着内淋巴持续压弯嵴帽，让大脑误判“头正在疯狂旋转”，直到耳石落底停住眩晕才骤然消退。',
            formula: '头停石不停 → 持续假旋转信号（经典 < 60 秒）',
            takeaway: '牢记“1 分钟分水岭”：翻身诱发、几十秒自停多为耳石症；若静卧也持续数小时剧晕且伴复视/言语含糊/走路偏斜，立刻按中风急诊。',
          },
          {
            step: '04',
            title: 'Epley 重力归位：把物理石头滚回椭圆囊',
            body: '脱落的耳石是固态无机碳酸钙结晶，吃药或“活血输液”既进不去半规管也融化不了它。医生查明左/右侧患耳后，按 Epley 4 个精准重力倾角每步静候 30 秒，让耳石翻过总脚最高点安全落回宽敞的椭圆囊，被暗细胞逐步吸收或重新黏附。',
            takeaway: '疑似耳石症优先去耳鼻喉/神经内科确认患侧并由专业人员手法复位，切忌在不知左右侧时盲目猛甩头。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 56 章）、AAO-HNS《良性阵发性位置性眩晕临床实践指南》。',
        simplificationNote: '简化说明：聚焦占比约 85% 的后半规管管结石症（PC-BPPV）演示重力滚石、嵴帽偏斜与 Epley 4 步归位物理过程。',
      },
      eye: {
        shortName: '眼球房水',
        title: '眼球前房水循环与急性青光眼',
        subtitle: '视觉单元 · 瞳孔散大、房角关闭与 Goldmann 眼压飙升',
        unitTag: 'UNIT 07 · OCULAR PRESSURE',
        calloutLabels: {
          cornea: '角膜穹顶（前房顶壁）',
          iris: '虹膜（瞳孔括约肌）',
          lens: '晶状体',
          drainAngle: '房角小梁网 / Schlemm 管',
          ciliary: '睫状体（房水生成源）',
          opticNerve: '视神经乳头（高压受压区）',
        },
        legendItems: [
          { key: 'aqueous', label: '房水循环与外流通道', color: '#4B8EA3' },
          { key: 'drain', label: '房角小梁网（通畅/阻塞）', color: '#2B6E5B' },
          { key: 'stress', label: '高眼压视神经受压', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '进水与排水：眼球如何维持 10–21 mmHg 眼压',
            body: '睫状体像永不关闭的小水龙头持续分泌透明房水，绕过晶状体穿过瞳孔流进前房，再经虹膜与角膜夹角处的“小梁网（排水口）”流回静脉。正常情况下进水等于排水，眼压稳定在 10–21 mmHg。',
            formula: 'IOP = Pv + F / C（Goldmann 方程）',
            takeaway: '青光眼损伤不可逆；40 岁以上、有家族史或远视浅前房人群，年度体检加查一次眼压与眼底极具性价比。',
          },
          {
            step: '02',
            title: '关灯摸黑看屏幕：瞳孔散大把虹膜挤向排水口',
            body: '在漆黑房间刷手机时，周边环境极暗促使瞳孔反射性散大（从 3 mm 扩到 7 mm+），原本舒展的虹膜像拉开的窗帘一样向周边堆叠增厚。正常宽房角（34°）仍有空间，但先天浅前房/狭角（< 20°）者排水口会被瞬间顶窄。',
            takeaway: '夜间看手机务必开一盏柔和背景灯，既缓解视疲劳，也能防止瞳孔过度散大诱发狭角堵塞。',
          },
          {
            step: '03',
            title: '房角彻底堵死：眼压暴涨与“彩虹光圈（虹视）”',
            body: '一旦散大增厚的虹膜贴死小梁网（同时瞳孔阻滞让后房房水把虹膜往前顶），排水口流量骤降 80% 以上而水龙头仍在出水，眼压几小时内冲上 45–60 mmHg！高压挤水进入角膜引发角膜水肿，看白炽灯会出现彩虹般光圈（虹视）。',
            formula: '外流通畅度 C 暴跌 → IOP 飙升 > 45 mmHg',
            takeaway: '关灯后突发眼胀、雾视、看灯光出现彩虹圈，立刻开灯让瞳孔回缩，若 15–30 分钟不退立即眼科急诊。',
          },
          {
            step: '04',
            title: '高压压迫视神经：剧痛呕吐易误当“胃肠炎/偏头痛”',
            body: '眼球壁坚韧，暴涨的眼压只能向最薄弱的后端视神经乳头挤压，数小时即可造成永久性视野缺损甚至失明。且强烈三叉-迷走反射常引发剧烈偏头痛与恶心呕吐，极易被误以为吃坏肚子而延误抢救。',
            takeaway: '单侧眼胀发硬伴同侧头痛、恶心呕吐时，切忌只吃止痛药或按胃病拖到天亮——急性闭角型青光眼必须连夜眼科急诊降眼压！',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 50 章）、AAO《原发性闭角型疾病临床指南》。',
        simplificationNote: '简化说明：基于 Goldmann 稳态方程呈现暗室散瞳对浅前房角与宽房角的迥异影响，解释为何并非所有人关灯玩手机都会发作。',
      },
      liver: {
        shortName: '肝小叶',
        title: '肝小叶代谢解毒与药物酒精肝损',
        subtitle: '代谢单元 · 第 3 区酶带、ALDH2 脸红与 GSH 护盾枯竭',
        unitTag: 'UNIT 08 · HEPATIC LOBULE',
        calloutLabels: {
          portalTriad: '门管区三联管（门静脉/肝动脉/胆管）',
          sinusoid: '肝血窦（径向血流通道）',
          hepatocytes: '肝细胞索（代谢主体）',
          centralVein: '中央静脉（汇出血管）',
          zone3: '第 3 区中央静脉周带（高危区）',
          gshShield: '谷胱甘肽 GSH 抗氧化护盾',
        },
        legendItems: [
          { key: 'gsh', label: '谷胱甘肽 GSH 护盾', color: '#2B6E5B' },
          { key: 'acetaldehyde', label: '乙醛蓄积（ALDH2 缺陷）', color: '#D99B26' },
          { key: 'napqi', label: 'NAPQI 毒性溢出（第3区坏死）', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '六边形肝小叶：从门管区流向中央静脉的“化工厂”',
            body: '肠道吸收的酒精与口服药物经门静脉涌入六边形肝小叶外角，沿着肝血窦向中心的中央静脉流动。靠近中心的“第 3 区”虽然血氧最低，却富集了最高的 CYP2E1 代谢酶，因此最先承受毒素冲击。',
            formula: '门管区（1 区） → 血窦 → 中央静脉周（3 区高危）',
            takeaway: '肝脏内部几乎没有痛觉神经，早期药物或酒精肝损往往“不痛不痒”，只能靠源头控量与体检肝功（ALT/AST）防患未然。',
          },
          {
            step: '02',
            title: '喝酒上脸真相：不是能喝，是 ALDH2 缺陷致乙醛中毒',
            body: '酒精先被乙醇脱氢酶变为一级致癌物“乙醛”，再靠乙醛脱氢酶（ALDH2）清除。约四成东亚人天生 ALDH2 活性残缺，一喝酒乙醛就飙升扩张面部血管并引发心悸——酒量“练”不出缺损基因，只会成倍抬高食管癌与肝损伤风险。',
            formula: '乙醇 → [剧毒乙醛蓄积] ✕ ALDH2 缺陷',
            takeaway: '一喝酒就脸红心跳的人，最稳妥的保护就是直接拒酒或严控近零，绝不信“多喝几次就能练出来”。',
          },
          {
            step: '03',
            title: '退烧/感冒药红线：对乙酰氨基酚与 GSH 护盾',
            body: '正常剂量下，对乙酰氨基酚（扑热息痛/泰诺等核心成分）主要走安全结合途径，仅少量经 CYP2E1 生成剧毒中间体 NAPQI，并立刻被肝细胞内的谷胱甘肽（GSH）护盾中和。但同时吃两种复方感冒药很容易不知不觉超过单日 3000–4000 mg 上限。',
            formula: '安全结合饱和 → NAPQI 暴增 → 消耗 GSH 护盾',
            takeaway: '吃退烧或感冒药前必核对成分表里的“对乙酰氨基酚”，同一天绝不同时混吃多种含相同成分的复方感冒药。',
          },
          {
            step: '04',
            title: '酒+药+空腹“致命三重奏”：第 3 区坏死',
            body: '饮酒会强力诱导 CYP2E1 酶把更多对乙酰氨基酚转成剧毒 NAPQI，而久饿空腹又提前削弱了 GSH 储备。一旦 GSH 跌破 ~25%，NAPQI 直接撕裂第 3 区肝细胞线粒体，触发暴发性急性肝衰竭（前 24 小时常仅感轻微恶心，极易麻痹大意）。',
            takeaway: '服含对乙酰氨基酚药物期间严格戒酒且规律进食；一旦误服超量，务必携带药盒尽快急诊评估特异性解毒剂（N-乙酰半胱氨酸 NAC）。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 71 章）、《Goodman & Gilman 治疗学的药理学基础》。',
        simplificationNote: '简化说明：以单肝小叶第 3 区集总模型呈现乙醛蓄积、CYP2E1 诱导与 GSH 耗竭阈值，突出“感冒药叠加+饮酒”的隐蔽风险。',
      },
      brain: {
        shortName: '颅腔脑压',
        title: '刚性颅腔 Monro-Kellie 与脑压悬崖',
        subtitle: '神经单元 · 脑脊液缓冲、中间清醒期与脑疝急症',
        unitTag: 'UNIT 09 · INTRACRANIAL PRESSURE',
        calloutLabels: {
          skull: '刚性颅骨（不可扩张骨盒）',
          hematoma: '硬膜外血肿（双凸透镜状）',
          csf: '脑脊液脑室缓冲池 (CSF)',
          cortex: '大脑半球（受压中线移位）',
          artery: '脑膜中动脉（常见出血源）',
          brainstem: '脑干与枕骨大孔（脑疝通道）',
        },
        legendItems: [
          { key: 'csf', label: '脑脊液缓冲池 (CSF)', color: '#4B8EA3' },
          { key: 'hematoma', label: '硬膜外动脉血肿', color: '#B84A39' },
          { key: 'brainstem', label: '脑干受压 / 脑疝风险', color: '#5A5573' },
        ],
        steps: [
          {
            step: '01',
            title: 'Monro-Kellie 定律：密封刚性骨盒的零和博弈',
            body: '成年人颅骨是一只完全不可扩张的密封硬盒，里面只装着三样东西：脑组织（~80%）、血液（~10%）与脑脊液（~10%）。三者总容积恒定——一旦颅内多出一团出血血肿，就必须挤走等量的脑脊液或静脉血，否则压力会骤然飙升。',
            formula: 'V脑 + V血 + V脑脊液 + V血肿 = 恒定',
            takeaway: '颅腔没有“留白胀大”的余地，任何头部撞击后的迟发异常都绝不可掉以轻心。',
          },
          {
            step: '02',
            title: '最危险的伪装：脑脊液缓冲制造“中间清醒期”',
            body: '颞部磕碰撕裂脑膜中动脉后，起初 0–42 mL 的出血会通过把脑脊液挤向椎管来“代偿腾地”，此时颅内压（ICP）仅温和徘徊在 10–17 mmHg！伤者能正常说话走路、自称“我没事”，却不知颅内血肿仍在滴答扩大。',
            takeaway: '头部撞击后即使当下完全清醒，也必须由家人连续监护 24–48 小时（不要独自反锁房门蒙头大睡），一有头痛加剧或呕吐立刻急诊做头颅 CT。',
          },
          {
            step: '03',
            title: '指数合规陡崖：代偿耗尽后颅压断崖飙升',
            body: '一旦血肿突破 ~48 mL，脑脊液缓冲池彻底被挤干，颅内压-容积曲线瞬间拐入垂直指数陡崖！每多漏几毫升动脉血，ICP 就会猛冲 30–60+ mmHg，脑灌注压（CPP = MAP − ICP）坍塌，大脑中线被推向对侧。',
            formula: 'CPP = MAP − ICP（ICP > 25 mmHg 进入陡崖）',
            takeaway: '在颈椎确认安全前不要乱搬动伤者颈部；若无颈椎伤且等待急救时，可保持呼吸道通畅并将头部适度抬高约 30° 助静脉回流。',
          },
          {
            step: '04',
            title: '脑疝危象：喷射呕吐、昏睡与单侧瞳孔散大',
            body: '无处可逃的大脑组织被迫向下挤过小脑幕切迹或枕骨大孔，直接压迫动眼神经与脑干呼吸心跳中枢——临床表现为剧烈喷射性呕吐、急速昏睡叫不醒、伤侧瞳孔突然散大对光迟钝，几十分钟内即可危及生命。',
            takeaway: '头部外伤后出现反复呕吐、愈发嗜睡难唤醒、胡言乱语、抽搐或两侧瞳孔一大一小，是最高级急症信号——立即拨打 120 急诊 CT 与神经外科抢救！',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 62 章）、ATLS《高级创伤生命支持指南》。',
        simplificationNote: '简化说明：采用经典 Monro-Kellie 指数顺应性曲线模拟急性硬膜外血肿（EDH）的代偿平台与失代偿脑疝过程。',
      },
      immune: {
        shortName: '过敏喉水肿',
        title: '严重过敏反应 · 肥大细胞风暴与喉头水肿',
        subtitle: '免疫急症 · 组胺血管暴扩休克、声门水肿窒息与肾上腺素急救',
        unitTag: 'UNIT 10 · ANAPHYLAXIS & AIRWAY',
        calloutLabels: {
          mastCell: '肥大细胞（IgE 交联脱颗粒）',
          capillary: '黏膜下毛细血管（暴扩渗漏）',
          vocalCords: '声带与室带（疏松黏膜水肿）',
          glottis: '声门气道裂隙（1/r⁴ 阻力喉颈）',
          epiglottis: '会厌软骨（喉入口门户）',
          smoothMuscle: '气管平滑肌（痉挛 / β₂ 舒张）',
        },
        legendItems: [
          { key: 'histamine', label: '肥大细胞组胺颗粒', color: '#D68F22' },
          { key: 'capillary', label: '暴扩渗漏微血管', color: '#C44234' },
          { key: 'airway', label: '声门吸气气流通道', color: '#3E8DA0' },
        ],
        steps: [
          {
            step: '01',
            title: '引爆扳机：IgE 交联触发肥大细胞瞬间脱颗粒',
            body: '在喉黏膜与微血管四周，密布着表面插满 Y 形 IgE 抗体的“免疫手雷”——肥大细胞。一旦已致敏者再次接触花生、海鲜、青霉素或蜂毒，过敏原像钥匙同时桥联相邻两个 IgE，几秒内引爆钙离子内流，把细胞内预存的海量组胺、类胰蛋白酶与白三烯倾泻进周围组织。',
            formula: '过敏原 + 双 IgE 桥联 FcεRI → 肥大细胞暴发脱颗粒',
            takeaway: '既往有过严重过敏史的人，外出用餐必须严查配料表与交叉污染，并随身备齐医嘱急救肾上腺素自动注射笔。',
          },
          {
            step: '02',
            title: '血管暴扩与渗漏：为什么过敏几分钟就能休克？',
            body: '喷涌而出的组胺猛烈激活血管内皮 H1 受体：一方面释放一氧化氮让全身小动脉瞬间松弛暴扩（外周阻力 SVR 塌方），另一方面拉裂内皮连接间隙，使高达 30%–40% 的血浆在短时间内渗出到血管外！血管变宽、血液变少双重夹击，平均动脉压（MAP）直线坠破 65 mmHg，大脑立刻缺血发黑晕厥。',
            formula: 'MAP ≈ CO × SVR（组胺 → SVR 暴跌 + 血浆外渗 → 分布性休克）',
            takeaway: '过敏者若突然面色苍白、头晕眼前发黑或冷汗心悸，说明血压已塌方：立刻呼叫急救，并在呼吸允许时让其平躺垫高双腿，切忌强行扶起站立！',
          },
          {
            step: '03',
            title: '致命喉头水肿：疏松声门黏膜按 1/r⁴ 锁死气道',
            body: '喉部会厌、室带与真声带（Reinke 间隙）的黏膜下层极其疏松，渗出的血浆像海绵吸水一样在几分钟内把声带撑成发亮的“水枕”，向中央声门急剧膨隆。按泊肃叶定律，气道半径哪怕只缩窄一半，气流阻力就会暴涨 16 倍——气流挤过窄缝发出刺耳吸气哨音（喘鸣），再拖几分钟便彻底封死窒息。',
            formula: '上气道阻力 R ∝ 1 / r⁴（声门半径减半 → 阻力 ×16 → 吸气喘鸣窒息）',
            takeaway: '过敏后哪怕只出现一丝声音嘶哑、喉咙发紧、频繁清嗓、吞咽困难或吸气带哨音（喘鸣），都是喉头水肿最高危信号——零犹豫立刻急救！',
          },
          {
            step: '04',
            title: '唯一救命解药：大腿前外侧肌注肾上腺素（而非先吃抗过敏药）',
            body: '口服抗组胺药（如氯雷他定）起效需 30–60 分钟且只能缓解皮疹瘙痒，救不了休克也消不了喉水肿！唯有第一时间在大腿前外侧肌肉注射肾上腺素（成人常用 0.3–0.5 mg）：其 α₁ 效应强力收缩暴扩血管、立刻把血压拉回安全线并快速给喉黏膜消肿；β₂ 效应同步舒张痉挛支气管、并升高 cAMP 锁死肥大细胞不再继续脱颗粒。',
            formula: '肌注肾上腺素：α₁ 缩血管升压消喉肿 + β₂ 扩支气管稳肥大细胞',
            takeaway: '出现声嘶/喉紧/喘鸣/休克迹象，首选立刻大腿外侧肌注肾上腺素并呼叫 120；哪怕打完 5 分钟症状好转也必须去急诊留观 4–6 小时，严防“双相反应”二次反弹！',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 35 章）、WAO（世界过敏组织）2020 严重过敏反应指南、中国《严重过敏反应急救指南》。',
        simplificationNote: '简化说明：集总模型耦合 IgE 脱颗粒动力学、全身阻力-血浆外渗降压方程、喉声门泊肃叶 1/r⁴ 阻力与肌注肾上腺素 α₁/β₂ 逆转药效，用于直观教学与急救决策训练。',
      },
      airway: {
        shortName: '气道会厌',
        title: '咽喉气道会厌与海姆立克物理机制',
        subtitle: '急救单元 · 会厌翻盖、能咳别拍与波义耳肺气枪',
        unitTag: 'UNIT 10 · AIRWAY & HEIMLICH',
        calloutLabels: {
          epiglottis: '会厌软骨（吞咽翻盖）',
          glottis: '声门裂（异物最易卡点）',
          trachea: '前方气管（C 形软骨环）',
          esophagus: '后方食管（肌性通道）',
          lungBellows: '双肺气囊（~2.3L 残气）',
          diaphragm: '横膈膜穹窿（上顶活塞）',
        },
        legendItems: [
          { key: 'epiglottis', label: '会厌弹性软骨瓣膜', color: '#C8922E' },
          { key: 'bolus', label: '食团 / 声门卡喉异物', color: '#B84A39' },
          { key: 'airjet', label: '波义耳高压冲击气流', color: '#2F6E60' },
        ],
        steps: [
          {
            step: '01',
            title: '咽喉十字路口：吞咽时会厌严密盖住气管',
            body: '咽部是空气和食物共用的交叉口——前方是带 C 形软骨环撑开的气管，后方是平时柔软闭合的食管。平时呼吸时会厌直立敞开；吞咽瞬间喉头上提、树叶状会厌软骨向后下方翻盖严密封住喉口，把食团精准滑入后方食管。',
            formula: '吞咽反射 (< 1 s)：喉上提 + 会厌下翻 + 声带紧闭',
            takeaway: '吃年糕、汤圆、坚果或大块肉时切忌边吃边大笑、急说话，避免打乱会厌闭合节拍引发误吸。',
          },
          {
            step: '02',
            title: '异物卡喉：为什么喝水、吞饭团和直立乱拍背会怼得更深？',
            body: '一旦异物躲过会厌卡在最狭窄的声门裂，气管开口就在食管正前方——此时喝水、吞馒头或让患者直立拍背，液体重力与机械推力不仅冲不走异物，反而会顺势把它往下怼入更窄的声门下气管，甚至灌满仅剩缝隙，瞬间把部分梗阻变成致命窒息！',
            formula: '向下重力 / 流体推力 → 嵌顿加深 → 冲出阈值气压暴涨',
            takeaway: '无论噎住食物还是卡鱼刺，严禁喝水顺、严禁吞饭团、严禁伸手深咽盲抠，也不要让直立者被乱拍背。',
          },
          {
            step: '03',
            title: '黄金判断分界：能大力咳嗽时绝别乱拍背或乱按肚子',
            body: '能否有效咳嗽是气道急救的生死分水岭！只要伤者还能响亮地用力咳嗽、能出声吸气，说明气道仍有缝隙（不完全梗阻），人体自主深吸气后的爆发式咳嗽气压高达 65–95 cmH₂O，排异力远胜徒手外力。外力乱拍反而打断咳嗽节律甚至震落异物卡死！',
            formula: '自主有力咳嗽峰压 65–95 cmH₂O > 徒手轻拍',
            takeaway: '能用力咳嗽、能发声 = 绝不拍背、绝不喂水、绝不强行腹部冲击！身旁守护并鼓励其微前倾继续用力咳。',
          },
          {
            step: '04',
            title: '海姆立克物理本质：上腹冲击顶升膈肌，把肺变成高压气枪',
            body: '一旦伤者发不出声、双手掐脖（海姆立克征）、想咳却毫无气流，即进入沉默完全窒息（黄金窗 ~4 分钟）。此时从背后环抱，拳眼顶在肚脐上方两横指、胸骨剑突下方，向内上方快速冲击——顶升横膈膜猛压肺内约 2.3 L 功能残气量，按波义耳定律瞬间造出向上爆破气流，把异物像木塞一样顶出！',
            formula: 'P₁·V₁ = P₂·V₂（顶膈压缩 ΔV → 声门下气压骤冲 50–100 cmH₂O）',
            takeaway: '清醒成人沉默窒息 = 肚脐上两指内上冲击；1 岁以下婴儿严禁按腹（改 5 次头低拍背+5 次压胸）；孕妇/肥胖改胸部冲击；昏迷倒地立刻转 CPR 并打 120。',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 38、64 章）、AHA / ERC 气道异物梗阻（FBAO）急救指南。',
        simplificationNote: '简化说明：以理想气体波义耳定律结合胸廓顺应性折减系数估算海姆立克声门下冲击气压，突出“能咳不干预、沉默速顶膈、绝不喝水怼深”的核心物理因果。',
      },
      vein: {
        shortName: '下肢静脉',
        title: '下肢深静脉瓣膜与小腿肌肉泵',
        subtitle: '外周循环 · 抗重力单向阀、久坐 DVT 血栓与肺栓塞避坑',
        unitTag: 'UNIT 10 · VENOUS RETURN & DVT',
        calloutLabels: {
          muscle: '小腿肌肉泵（比目鱼肌 / 腓肠肌）',
          valve: '双叶半月形静脉瓣膜（单向防反流）',
          thrombus: '瓣窦涡流瘀滞与深静脉血栓 (DVT)',
          embolus: '脱落游离栓子（直奔右心→肺动脉）',
          wall: '下肢深静脉三层管壁与静水压柱',
        },
        legendItems: [
          { key: 'muscle', label: '小腿肌肉泵（第二心脏）', color: '#B35B52' },
          { key: 'valve', label: '深静脉单向双叶瓣膜', color: '#3A6B7C' },
          { key: 'thrombus', label: '瓣窦 DVT 血栓 / 脱落栓子', color: '#962328' },
        ],
        steps: [
          {
            step: '01',
            title: '“第二心脏”：小腿肌肉泵与单向双叶瓣膜',
            body: '端坐或站立时，脚踝深静脉要顶着约 1.2 米高、近 90 mmHg 的血液重力柱往心脏爬坡。好在深静脉埋在比目鱼肌与腓肠肌之间，且管腔内置一对对单向双叶瓣膜：肌肉一收缩就把静脉血向上挤出，肌肉一放松瓣膜立刻合拢兜住血柱不让倒流，可将踝部静水压骤降至 ~25 mmHg。',
            formula: '踝泵收缩 → 深静脉流速 ×3–5，静水压 90 → 25 mmHg',
            takeaway: '久坐办公或乘长途车机时，每小时做 20–30 次“勾脚背→绷脚尖”全幅度踝泵运动，就能坐在原位持续启动小腿肌肉泵。',
          },
          {
            step: '02',
            title: '久坐停泵：瓣窦口袋陷入低氧涡流瘀滞',
            body: '一旦连续久坐数小时纹丝不动，小腿肌肉泵彻底停摆，整段静脉静水压高企、血流跌至蜗牛爬速。双叶瓣膜背面的壶腹状“瓣窦口袋”变成局部低氧涡流盲区——活化的凝血因子和血小板无法被新鲜血流冲走，精准点燃 Virchow 三联征中的“血流瘀滞”。',
            formula: 'Virchow 三联征 = 血流瘀滞 + 内皮损伤 + 血液高凝',
            takeaway: '久坐别翘二郎腿（会直接压扁膝窝腘静脉），每 1–2 小时起身走动或做踝泵并适量喝水，避免血液浓缩叠加瘀滞。',
          },
          {
            step: '03',
            title: '深静脉血栓（DVT）：红血栓蔓延与单侧小腿肿痛',
            body: '若持续瘀滞 6–8 小时以上，红细胞与纤维蛋白丝在瓣窦口袋内交织凝结成暗红色血栓并向上蔓延堵塞管腔。下游静脉回流受阻、组织液被迫渗出，外显为极具特征的“单侧小腿突发粗肿、发紧压痛、皮温略高”，左右腿周径差常超过 3 cm。',
            takeaway: '久坐、长途飞行或术后突然出现“单侧小腿比另一侧明显粗肿发痛”，首要怀疑深静脉血栓（DVT），切忌当成普通肌肉劳损或抽筋！',
          },
          {
            step: '04',
            title: '致命红线：严禁热敷按摩，防血栓脱落酿肺栓塞（PE）',
            body: '刚形成的深静脉红血栓质地极脆，仅靠脆弱的纤维蛋白丝挂在瓣窦内。若误以为受凉抽筋去“热水泡脚、热敷扩张血管”或“用力按摩推拿揉散”，外力剪切会瞬间把血栓整块挤脱——下肢静脉直通下腔静脉与右心，毫无阻拦地冲入肺动脉主干，引发致死性急性肺栓塞（PE）！',
            formula: '下肢深静脉 → 下腔静脉 → 右心室 → 肺动脉主干（致命 PE）',
            takeaway: '单侧小腿突发肿痛铁律：绝不热敷、绝不按摩推拿、绝不剧烈奔跑；立即制动减少患肢活动并尽快医院做下肢静脉彩超；若伴胸痛气短咯血立刻拨打 120！',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 15 章静脉瓣膜与骨骼肌泵）、《外科学》深静脉血栓（DVT）与肺栓塞防治指南。',
        simplificationNote: '简化说明：以单段股/腘深静脉双级瓣窦与比目鱼肌肌肉泵的集总动力学模型，演示久坐瘀滞、每小时踝泵卸压及外力挤压致血栓脱落的因果链。',
      },
      spine: {
        shortName: '脊柱椎间盘',
        title: '腰椎间盘力学与神经根压迫',
        subtitle: '运动与神经 · 纤维环海绵效应、后外侧突出与屈髋屈膝护腰',
        unitTag: 'UNIT 11 · LUMBAR DISC & NERVE ROOT',
        calloutLabels: {
          vertebra: 'L4–L5 椎体剖面（骨皮质 + 骨松质）',
          annulus: '同心层状纤维环（交叉 ±30° 胶原环）',
          nucleus: '富水髓核凝胶（海绵效应核心）',
          herniation: '后外侧薄弱区突出髓核（避开后纵韧带）',
          nerve: '椎间孔出口神经根 & 背根神经节（DRG）',
        },
        legendItems: [
          { key: 'annulus', label: '同心纤维环 / 软骨终板', color: '#D8C6A8' },
          { key: 'nucleus', label: '富水髓核（海绵渗透）', color: '#4CA2B6' },
          { key: 'nerve', label: '突出压迫神经根 & DRG', color: '#D4684B' },
        ],
        steps: [
          {
            step: '01',
            title: '纤维环包裹髓核，靠“海绵效应”交换营养',
            body: '腰椎间盘就像一只高承重液压垫：外层由多层 ±30° 交叉编织的坚韧纤维环牢牢箍住，内芯是含水 ~80% 的蛋白聚糖凝胶髓核。成年人椎间盘几乎没有血管，全靠日常行走与姿势切换时的“受压挤出代谢废物 → 减压回弹经多孔软骨终板吸入水分与葡萄糖”——这就是海绵效应。',
            formula: '无血管椎间盘营养 ∝ 周期性“受压—减压”软骨终板渗透循环',
            takeaway: '久坐比适度走动更伤椎间盘：每坐 40–50 分钟起身走动 2 分钟，才能让这只“海绵垫”完成一次回弹换水。',
          },
          {
            step: '02',
            title: '葛优躺与直腿弯腰：前侧楔形夹压 + 杠杆倍增',
            body: '半瘫在沙发上“葛优躺”或双腿打直直接弯腰时，腰椎生理前凸消失甚至反弓，上位 L4 椎体前缘向下倾压，把椎间盘前侧压成窄缝、后侧撑开成楔形开口。更糟的是，直腿弯腰搬重物会把上半身与重物的外力臂拉长数倍，L4–L5 内压从直立的 ~0.5 MPa 暴涨至 2.2+ MPa，同时静态高压彻底锁死海绵营养交换。',
            formula: 'L4–L5 内压：直立 ~0.5 MPa → 葛优躺 ~1.1 MPa → 直腿弯腰提重 ~2.3 MPa',
            takeaway: '觉得“瘫着最省力”只是肌肉放松的错觉，腰椎间盘此刻正承受近 2 倍静压——坐姿应垫实腰托保持微前凸，绝不直腿硬弯拎重物。',
          },
          {
            step: '03',
            title: '后外侧薄弱区：髓核被挤向后外侧冲破纤维环',
            body: '在持续前屈楔压下，像被捏扁前缘的灌汤包一样，富水髓核被迫向后方挤压。由于正后方有纵贯脊柱的后纵韧带（PLL）居中顶住，而左右两侧的后外侧纤维环天生较薄且缺少韧带加固，髓核便沿着阻力最小的后外侧裂缝向外膨出，甚至撕裂外层纤维环形成突出。',
            formula: '前缘楔形高压 + 后纵韧带居中收窄 → 髓核定向挤向后外侧薄弱口',
            takeaway: '“弯腰 + 拧腰”是撕裂后外侧纤维环最致命的组合动作：转身拿重物时务必先挪动双脚转向，不要固定双脚单拧腰。',
          },
          {
            step: '04',
            title: '压迫神经根与坐骨神经痛，以及屈髋屈膝护腰解药',
            body: '椎间盘后外侧紧贴椎间孔出口——腰神经根与背根神经节（DRG）正从这里穿出向下汇入坐骨神经。突出髓核一旦顶压神经根并引发化学性炎症，就会放出沿臀部→大腿后外侧→小腿脚背窜行的电击样麻痛。而搬重物时改用“贴近身体 + 屈髋屈膝 + 收紧核心挺直腰背”，可瞬间消除前屈楔角、把力臂砍半，让椎间盘内压腰斩并稳稳护住神经根！',
            formula: '屈髋屈膝 + 贴身发力 → 外力臂减半，椎间盘内压骤降 ~45%–50%',
            takeaway: '搬重物铁律：贴近箱子、屈髋屈膝、腰背打直、臀腿垂直发力；若伴随会阴麻木、大小便障碍或脚背勾不起来（足下垂），立刻急诊排查马尾综合征！',
          },
        ],
        references: '依据：Nachemson (1976) & Wilke (1999) 活体腰椎间盘内压实测、Urban & Roberts 软骨终板海绵渗透营养机制、人卫版《外科学》腰椎间盘突出症章节。',
        simplificationNote: '简化说明：以 L4–L5 运动节段集总生物力学模型量化腰椎前屈角、手持负重力臂与屈髋屈膝代偿对椎间盘内压、海绵灌注、后外侧突出及神经根压迫的实时影响。',
      },
      tooth: {
        shortName: '牙齿',
        title: '磨牙釉质脱矿、牙本质流体与防龋机制',
        subtitle: '口腔硬组织 · Stephan pH 5.5 曲线、Brännström 流体力学与牙髓炎分界',
        unitTag: 'UNIT 17 · DENTAL CARIES',
        calloutLabels: {
          enamel: '珍珠牙釉质冠层 (pH 5.5 临界防线)',
          cariesPit: '邻面牙缝菌斑与脱矿蚀洞 (+X 盲区)',
          dentinTubules: '淡金牙本质小管层 (Brännström 流体通道)',
          pulpNerve: '鲜红牙髓腔与三叉神经末梢',
        },
        legendItems: [
          { key: 'enamel', label: '珍珠牙釉质 / 氟磷灰石护盾', color: '#4BA38E' },
          { key: 'caries', label: '邻面菌斑生物膜与酸蚀脱矿洞', color: '#9A6E1E' },
          { key: 'tubules', label: '牙本质微米小管液体流动', color: '#3C92B8' },
          { key: 'pulp', label: '鲜红牙髓神经腔与痛觉传导', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '蛀牙本质：牙菌斑产酸压破 pH 5.5 临界脱矿线',
            body: '并非糖直接“腐蚀”牙齿，而是附着在牙面（尤其右侧邻面牙缝）的牙菌斑细菌在进糖后几分钟内发酵产酸，将牙面 pH 迅速压低至 5.5 临界线以下。普通牙釉质羟磷灰石晶体在此酸度下开始失稳，钙（Ca²⁺）与磷酸根离子持续溶出形成微孔脱矿；随后须靠唾液碳酸氢盐缓慢中和 30–40 分钟才能拉回安全区启动再矿化。',
            formula: '羟磷灰石脱矿阈值：pH < 5.5  |  Ca₁₀(PO₄)₆(OH)₂ + 8H⁺ ⇌ 10Ca²⁺ + 6HPO₄²⁻ + 2H₂O',
            takeaway: '蛀牙是“脱矿 > 再矿化”的日积月累；进食后立刻喝几口白开水漱口，能大幅加速唾液冲酸。',
          },
          {
            step: '02',
            title: '为什么“一整天小口慢抿甜饮”比一次吃完更毁牙？',
            body: '决定蛀牙速度的往往不是单次吃糖的总克数，而是牙面全天停留在 pH < 5.5 酸海里的累计分钟数。对照下方 Stephan pH 曲线：若随午饭 15 分钟集中喝完一杯奶茶，牙齿仅短暂酸蚀 30 分钟后就能迎来数小时再矿化修复；若把同一杯甜饮放桌上每 20 分钟抿一口，唾液刚要把 pH 拉起又被一巴掌按回 4.6 酸海，牙齿全天零修复、邻面蚀洞飞速向牙本质推进！',
            formula: '日净脱矿损伤 ∝ Σ(时间 | 牙面 pH < 临界 pH)  （频次 >> 单次总量）',
            takeaway: '想喝甜饮或吃零食请尽量随正餐一次吃完，戒掉“把奶茶/可乐放手边慢抿一整天”的习惯。',
          },
          {
            step: '03',
            title: '喝冰水“酸倒牙”真相：Brännström 牙本质小管流体力学',
            body: '当酸蚀、邻面龋洞或横刷牙楔状缺损磨破牙釉质后，下方淡金色牙本质暴露出来。每平方毫米牙本质内密布 2–5 万根直通牙髓腔的微米级充满液体的小管。喝冰水、吃甜酸或吸冷风时，小管内液体因热缩或渗透压骤变瞬间高速外流，像微型液压活塞一样机械拉扯髓角处的三叉神经 A-δ 末梢——瞬间引发尖锐“酸倒牙”！特征是刺激一撤走、几秒内即止。',
            formula: 'Brännström 理论：ΔT / ΔΠ → 小管液流速骤增 (v > 1200 μm/s) → 牵拉髓角 A-δ 神经',
            takeaway: '冷热刺激“一走就停”多属牙本质敏感或浅中龋——尽早改巴氏软毛刷牙、用含氟/抗敏感牙膏并及时补牙，别拖成牙神经痛。',
          },
          {
            step: '04',
            title: '日常防龋两招（牙线+留氟）与急性牙髓炎急诊分界',
            body: '牙刷刷毛根本进不去紧密贴合的邻面牙缝（约占牙面 40% 盲区），必须每天睡前用牙线 C 字贴壁刮净邻面菌斑；刷牙用含氟牙膏（1000–1450 ppm）且刷完吐净泡沫尽量少漱口，留住氟离子将表面转化为耐酸的氟磷灰石（临界 pH 压低到 ~4.8）。一旦龋洞穿透至封闭硬壳内的鲜红牙髓腔引发急性牙髓炎，炎性充血无处膨胀，尤其夜间平躺头部血流增加导致腔内高压剧烈跳痛——此时刺激撤去后仍持续痛，绝非抗敏感牙膏或消炎药能治，必须规范口腔科治疗！',
            formula: '氟磷灰石强化：pH 临界 5.5 → ~4.8  |  牙髓炎铁证：刺激后持续跳痛 + 夜间平躺剧烈加剧',
            takeaway: '防龋双核心＝每日牙线清牙缝 + 含氟牙膏刷完少漱口；一旦出现冷热后持续跳痛或夜间平躺痛醒，立即挂口腔科行规范牙髓治疗。',
          },
        ],
        references: '依据：Fejerskov & Kidd《Dental Caries: The Disease and Its Clinical Management》、Stephan (1940) 菌斑 pH 曲线、Brännström 牙本质流体力学理论与中华口腔医学会龋病防治指南。',
        simplificationNote: '简化说明：耦合进糖频次（120 分钟 Stephan 动力学窗口外推至全天泡酸时长）、牙线/含氟临界 pH 下移效应、牙本质小管流速与封闭牙髓腔内压，直观呈现脱矿、敏感与牙髓炎分界。',
      },
      thyroid: {
        shortName: '甲状腺',
        title: '甲状腺滤泡与垂体 TSH 负反馈轴',
        subtitle: '内分泌稳态 · T3/T4 全身代谢油门、胶质储备与 HPT 反向调节',
        unitTag: 'UNIT 12 · ENDOCRINE & HPT AXIS',
        calloutLabels: {
          pituitary: '下丘脑-垂体前叶（TSH 司令部）',
          gland: '蝴蝶形甲状腺（包绕颈前气管）',
          follicle: '放大滤泡上皮细胞环（摄碘合成工厂）',
          colloid: '琥珀胶质腔（甲状腺球蛋白仓库）',
          tshAxis: '下行 TSH 催促信号流（垂体 → 甲状腺）',
          t4Axis: '上行 T3/T4 负反馈抑制流（甲状腺 → 垂体）',
        },
        legendItems: [
          { key: 'colloid', label: '滤泡胶质腔 / T3·T4 代谢激素', color: '#E2A83B' },
          { key: 'tsh', label: '垂体 TSH 反向催促信号', color: '#2F6E60' },
          { key: 'gland', label: '甲状腺实质与血供网', color: '#C46350' },
        ],
        steps: [
          {
            step: '01',
            title: '颈前蝴蝶与滤泡工厂：摄碘合成并储备胶质激素',
            body: '甲状腺形似一只紧贴喉结下方、包绕气管软骨环的红褐色蝴蝶（左右两叶 + 中央峡部）。剖开腺体放大来看，它由数百万个微小球状“滤泡”组成：外圈单层立方形滤泡上皮细胞主动泵入血液中的碘离子，合成甲状腺球蛋白并储存在中央琥珀色胶质腔（Colloid）中，可为人体储备长达 2–3 个月的激素库存。',
            formula: '饮食碘 (I⁻) + 酪氨酸 → 甲状腺球蛋白储存于滤泡胶质腔 → T4 / T3',
            takeaway: '缺碘会导致原料断供、垂体狂催甲状腺代偿增生肿大（“大脖子病”）；日常使用正规加碘盐即可稳稳满足成人约 120–150 μg/日需求，无需盲目大补海带紫菜。',
          },
          {
            step: '02',
            title: 'T3/T4 全身代谢油门：产热、心率与交感兴奋开关',
            body: '受刺激后，滤泡吞饮胶质并把 T4（产量多、长效储备）与高活性 T3 释放入血。进入全身细胞后，T3 直接钻进细胞核上调线粒体产热和细胞膜 Na⁺/K⁺ 泵耗能，把基础代谢率（BMR）推高；同时在心脏上调心肌 β₁ 肾上腺素能受体密度，让心脏对肾上腺素极度敏感——油门踩太深就会怕热大汗、手抖心悸、暴躁失眠、吃多反瘦；油门熄火则怕冷嗜睡、情绪低落、浮肿变胖、心率缓慢。',
            formula: 'T3 核受体激活 → 线粒体耗氧产热↑ + 心肌 β₁ 受体密度↑ → BMR & 心率同步联动',
            takeaway: '长期不明原因的“脾气变爆、手抖心慌暴瘦”或“持续嗜睡抑郁、怕冷脸肿变胖”，别先给自己贴“性格差”或“懒惰矫情”标签——抽一管血查甲功五项就能排除器质性内分泌失衡！',
          },
          {
            step: '03',
            title: '体检单最大误区：垂体 TSH 是反向调节的“司令部催促声”',
            body: '下丘脑（TRH）与腺垂体（TSH）像极其敏感的恒温司令部，通过血液中游离 FT4/FT3 的“对数-线性负反馈”调控甲状腺：一旦甲状腺罢工、血中 FT4 稍一掉头（甲减），垂体立刻拉响警报疯狂喊“快干活！”，把 TSH 推高几倍甚至几十倍；反之若甲状腺失控狂飙、血中 FT4 爆表（甲亢），垂体拼命刹车直接噤声，把 TSH 压到接近 0（<0.01 mIU/L）！',
            formula: 'log₁₀(TSH) ≈ 0.27 − 0.145 × (FT4 − 16.5)  ⇒  甲减 FT4↓·TSH↑↑；甲亢 FT4↑·TSH→0',
            takeaway: '看体检单死记一条口诀：“TSH 是司令部的催促声，永远与甲功高低反着来”——TSH 箭头向上（↑）多提示甲减，TSH 箭头向下（↓）多提示甲亢，千万别把方向读反！',
          },
          {
            step: '04',
            title: '失衡危象与甲功五项：精准排查与急诊红旗',
            body: '因为负反馈的对数放大效应，TSH 往往比 FT3/FT4 更早发出预警（亚临床甲减/甲亢阶段仅 TSH 率先越线）。若重度甲亢长期未控，一旦叠加感冒感染、手术或剧烈熬夜情绪应激，过量 T3 与交感儿茶酚胺形成致命共振，可瞬间爆发“甲状腺危象”——高热 >39°C、心率狂飙 >140 次/分甚至房颤心衰、大汗谵妄；反之极端甲减也可滑向低体温黏液性水肿昏迷。',
            formula: '排查金标准：甲功五项（TSH + FT3 + FT4 + TT3 + TT4）± 抗体（TPOAb / TRAb）',
            takeaway: '甲减和甲亢大多能通过规范用药（如左甲状腺素替代或抗甲状腺药物）控制极佳；若甲亢患者突发高热、心跳过快、剧烈烦躁或意识模糊，必须立刻急诊抢救！',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 77 章甲状腺代谢激素）、人卫版《生理学》内分泌章、ATA 甲状腺疾病诊疗指南。',
        simplificationNote: '简化说明：以经典 HPT 轴对数-线性负反馈公式耦合滤泡分泌驱动、碘原料供给与交感应激，实时模拟 FT4/FT3、垂体 TSH、基础代谢率与静息心率。',
      },
      pancreas: {
        shortName: '胰腺',
        title: '胰腺胰岛 β 细胞、胰岛素抵抗与急性胰腺炎',
        subtitle: '双面生命腺 · 餐后血糖过山车与外分泌自我消化陷阱',
        unitTag: 'UNIT 15 · ENDOCRINE & EXOCRINE PANCREAS',
        calloutLabels: {
          islet: '放大 Langerhans 胰岛（β 细胞开锁控糖）',
          parenchyma: '胰腺头-体-尾外分泌腺泡（98% 消化酶工厂）',
          duct: '主胰管 Wirsung 管（运送未激活酶原）',
          vater: 'Vater 壶腹 / Oddi 括约肌（胆胰共同出口）',
          bile: '胆总管与胆囊颈（与胰管汇合）',
          duodenum: '十二指肠 C 形襻（安全解锁消化腔）',
        },
        legendItems: [
          { key: 'insulin', label: '胰岛 β 细胞 / 胰岛素开锁钥匙', color: '#E2A83B' },
          { key: 'zymogen', label: '主胰管未激活消化酶原', color: '#6AA7AF' },
          { key: 'autodigest', label: '壶腹堵口 / 提前激活自我消化', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '2% 胰岛 β 细胞：分泌胰岛素充当细胞“开锁钥匙”',
            body: '横卧在上腹偏左、紧贴胃后方的胰腺身兼两大绝活：98% 是分泌消化液的外分泌腺泡，而散落其间仅占 2% 体积的 Langerhans 胰岛则是全身血糖总控台。进餐后血糖升高，胰岛中央的 β 细胞立刻向微血管脉冲释放胰岛素——它就像一把精密钥匙，插进骨骼肌和肝脏细胞表面的受体，推动 GLUT4 葡萄糖大门敞开，把血糖安全搬进细胞供能或存为糖原。',
            formula: '血糖↑ → 胰岛 β 细胞释放胰岛素（钥匙） → 肌/肝 GLUT4 通道开门 → 血糖平稳回落',
            takeaway: '肌肉是全身最大的血糖“海绵仓库”：保持规律进食顺序与基础肌肉活动，能让胰岛素钥匙事半功倍。',
          },
          {
            step: '02',
            title: '高 GI 血糖过山车与胰岛素抵抗：餐后晕碳到 β 细胞过劳',
            body: '空腹狂喝含糖奶茶或单吃一大碗精白米面时，葡萄糖在 45 分钟内垂直冲顶（>10 mmol/L），迫使 β 细胞紧急超量喷出胰岛素“灭火”；过量的胰岛素持续作用，反而会在餐后 2–3 小时把血糖猛砸进低谷（<3.9 mmol/L 反应性低血糖）——这就是为什么高碳午饭后极易昏沉犯困、随后又心慌手抖想找甜食！若长年反复冲峰叠加久坐与内脏脂肪，细胞受体“锁芯生锈”形成胰岛素抵抗，β 细胞被迫拼命加倍产钥匙直至过劳衰竭。',
            formula: '高 GI 精制碳水 → 血糖垂直飙升 → 胰岛素超调 → 餐后低谷犯困；长期过劳 → 胰岛素抵抗',
            takeaway: '同一顿饭改掉顺序就能削平血糖尖峰：先吃一碗蔬菜 + 蛋肉蛋白垫底，最后吃主食，并在餐后散步 15 分钟！',
          },
          {
            step: '03',
            title: '外分泌致命陷阱：98% 强效消化酶平时锁在“未激活保险态”',
            body: '胰腺另外 98% 的外分泌腺泡每天制造约 1.5 升富含胰蛋白酶、脂肪酶与淀粉酶的强效消化液，足以瞬间分解肉类脂肪。为了防止把自己的血肉消化掉，胰腺自带严格的物理与生化“双保险”：所有蛋白酶出厂时都处于未激活的“酶原”保险态，经鱼骨状分支汇入主胰管（Wirsung 管），再与胆总管在十二指肠壁的 Vater 壶腹（Oddi 括约肌）汇合排入肠腔，遇到肠激酶后才安全解锁！',
            formula: '腺泡制造未激活酶原（保险锁定） → 主胰管 → 经 Vater 壶腹入十二指肠 → 肠激酶解锁',
            takeaway: '胆总管与主胰管共享 Vater 壶腹这扇狭小闸门——只要闸门通畅，消化酶绝不会伤到胰腺自身。',
          },
          {
            step: '04',
            title: '大油大酒堵口引爆“自我消化”：坏死性急性胰腺炎红旗',
            body: '暴饮暴食叠加高脂油腻与烈酒时，双杀瞬间合拢：高脂疯狂刺激胆囊剧烈收缩与胰液暴增，而烈酒直接诱发 Oddi 括约肌痉挛水肿，或把微小结石/高脂胆泥推进狭窄的 Vater 壶腹彻底堵死出口！主胰管内压飙破 45–65 mmHg，胆汁与高压胰液倒灌回冲，冲破酶原保险使胰蛋白酶在胰腺内部提前激活，级联引爆脂肪酶直接“自我消化”腺体——短短数小时即可恶化为坏死性急性胰腺炎、休克与多器官衰竭！',
            formula: '大油大酒 → 壶腹痉挛 / 胆石堵口 → 胰管高压返流 → 胰蛋白酶提前激活 → 自我消化坏死',
            takeaway: '聚餐大油大酒后突发持续剧烈中上腹刀割痛、向腰背呈束带状放射且前倾弯腰稍缓：绝不吃止痛药、绝不喝水硬扛，立刻急诊查血清淀粉酶/脂肪酶与腹部 CT！',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 65 章胰腺外分泌、第 79 章胰岛素与代谢）、人卫版《内科学》与修订版亚特兰大急性胰腺炎分级标准。',
        simplificationNote: '简化说明：耦合餐后 4 小时血糖-胰岛素动力学（含反应性低血糖超调与 HOMA-IR 抵抗）及主胰管-Vater 壶腹流体压力与酶原提前激活模型，呈现内/外分泌双轴因果。',
      },
      knee: {
        shortName: "膝关节",
        title: "膝关节半月板、透明软骨与痛风结晶",
        subtitle: "承重精密铰链 · 软骨半月板减震与 420 μmol/L 析晶阈值",
        unitTag: "UNIT 16 · KNEE JOINT, MENISCUS & GOUT",
        calloutLabels: {
          cartilage: "股骨/胫骨透明软骨（光滑低摩擦承重层）",
          meniscus: "C 形楔状半月板（纤维软骨环向分散压力）",
          cruciate: "前后交叉韧带 ACL / PCL（防前后错位锁扣）",
          synovium: "关节囊与滑膜（分泌润滑液 / 炎症积液源）",
          urateTophi: "针状尿酸盐结晶 MSU（血尿酸 >420 析出）",
          patellaRef: "侧掀髌骨与股四头肌腱（杠杆发力与卸荷）",
        },
        legendItems: [
          {
            key: "cartilage",
            label: "透明软骨 / 滑液润滑循环",
            color: "#3A6B7C",
          },
          {
            key: "load",
            label: "机械承重应力与半月板缓冲",
            color: "#1E3A34",
          },
          {
            key: "urate",
            label: "尿酸盐针状结晶 / 痛风滑膜炎",
            color: "#B88220",
          },
        ],
        steps: [
          {
            step: "01",
            title: "精密减震架构：透明软骨、C 形半月板与交叉韧带",
            body: "膝关节是人体最大、承重结构最精巧的滑膜关节：股骨远端双髁与胫骨平台表面覆有 3.2–3.6 mm 光滑如冰面的透明软骨，其间垫着内外侧两枚楔形 C 状纤维软骨「半月板」。半月板外厚内薄，能把垂直体重转化为环向张力（增大接触面积、把峰值压强压低近一半）；中央呈 X 形交叉的前后交叉韧带（ACL/PCL）与两侧副韧带像缆绳一样锁住关节，防止骨骼错位摩擦。",
            formula: "接触应力 σ = 负荷 F / 接触面积 A；半月板增大 A → 显著降低软骨峰值压强",
            takeaway: "透明软骨内部几乎没有血管，全靠关节适度活动时“挤压-回弹”吸收滑液营养——久坐不动与过度猛练同样伤软骨。",
          },
          {
            step: "02",
            title: "过载剪切与半月板磨损：为什么深蹲扭转最耗软骨",
            body: "平路步行时膝关节仅承受约 1.5–2 倍体重；但下楼梯、频繁全深蹲或屈膝位急停扭转时，胫股与髌股接触应力可瞬间冲上 4.5–7 MPa。若大腿股四头肌与臀中肌力量薄弱、肌肉来不及吸收冲击，压力便直接硬砸在半月板后角与内侧透明软骨上。长期微裂累积会导致半月板退变撕裂、软骨从 3.5 mm 逐步磨薄至 1.5 mm，出现上下楼隐痛、弹响甚至“卡壳交锁”。",
            formula: "深蹲/急停扭转 + 肌力不足 → 接触应力 >4.5 MPa → 半月板剪切伤与软骨变薄",
            takeaway: "省膝不是彻底卧床，而是减少反复全深蹲与硬落地，把股四头肌练强，让肌肉替半月板和软骨扛走冲击！",
          },
          {
            step: "03",
            title: "血尿酸 420 μmol/L 过饱和线：针状尿酸盐结晶如何析出",
            body: "正常体温（37℃）下，血液与关节滑液中单钠尿酸盐（MSU）的物理溶解上限约为 420 μmol/L（约 7.0 mg/dL）。当高嘌呤海鲜内脏、果糖甜饮、酒精叠加饮水不足使血尿酸持续跨过 420 μmol/L，滑液便进入“过饱和态”；尤其当夜间或吹空调导致膝关节局部温度略降、或软骨表面已有磨损微裂时，尿酸盐就会在滑膜缘与软骨边缘迅速析出大量尖锐如细针的 MSU 结晶！",
            formula: "血尿酸 >420 μmol/L + 局部受凉/脱水 → 过饱和析出针状 MSU 结晶",
            takeaway: "把血尿酸长期稳在溶解阈值以下、保证每日足量白水并避免关节吹风受凉，才能从物理源头阻止针状结晶析出。",
          },
          {
            step: "04",
            title: "急性痛风滑膜炎与科学护膝：积液肿胀与卸荷逻辑",
            body: "尖锐的尿酸盐结晶或机械磨损碎屑一旦刺激滑膜内的巨噬细胞，会瞬间激活 NLRP3 炎症小体、释放大量 IL-1β 炎性因子，令滑膜毛细血管剧烈充血渗液——关节腔滑液从正常的 2–4 mL 暴涨至 30–60 mL，出现剧痛、肿胀发亮与皮温升高。日常中，通过静蹲/直腿抬高强化股四头肌、运动时使用合适护膝提供本体感觉稳定、以及足量饮水保暖，能同步降低机械负荷与析晶诱因。",
            formula: "MSU 结晶 / 软骨碎屑 → 滑膜炎性渗液 (2→50 mL) → 肿胀剧痛；强肌+保暖+饮水 → 双重护膝",
            takeaway: "护膝的本质是“辅助稳定与保暖”而非替代肌肉；一旦出现单关节突发剧痛红肿伴发热，切勿热敷按摩，需尽快规范就医！",
          },
        ],
        references: "依据：《Guyton & Hall 医学生理学》（嘌呤与尿酸代谢）、人卫版《外科学》骨关节生物力学与《中国高尿酸血症与痛风诊疗指南》科普原则。",
        simplificationNote: "简化说明：教学级集总参数模型，耦合胫股接触应力-半月板卸荷系数与 420 μmol/L 单钠尿酸盐溶解度阈值、滑膜渗液反应，仅用于机制理解，不替代临床诊疗。",
      },
      colon: {
        shortName: "结直肠",
        title: "结直肠水分回收、肠道菌群与息肉早筛",
        subtitle: "生命最后一道回收站 · 丁酸黏液屏障与 5–10 年腺瘤拦截窗",
        unitTag: "UNIT 18 · COLON, MICROBIOTA & POLYPS",
        calloutLabels: {
          haustra: "结肠袋与结肠带（节段分节搅拌推进）",
          mucosa: "结肠半月襞黏膜（主动吸钠吸水表层）",
          vessels: "肠系膜边缘血管弓（运走回吸收水分与营养）",
          mucus: "双层黏液与有益菌群（发酵纤维产丁酸）",
          bolus: "肠腔食糜/粪柱（随吸水逐步由稀变软成形）",
          polyp: "有蒂与无蒂腺瘤性息肉（降结肠内镜拦截目标）",
          crypt: "放大结肠隐窝 Lieberkühn（杯状细胞与双层黏液屏障）",
        },
        legendItems: [
          {
            key: "water",
            label: "水分经肠壁向肠系膜静脉回吸收",
            color: "#3A6B7C",
          },
          {
            key: "scfa",
            label: "菌群发酵纤维产生丁酸（SCFA）",
            color: "#E2AB3A",
          },
          {
            key: "polyp",
            label: "腺瘤性息肉增生 / 筛查警报",
            color: "#B84A39",
          },
        ],
        steps: [
          {
            step: "01",
            title: "每天 1500 mL → 150 mL：结肠是精密的水电解质回收站",
            body: "小肠完成营养吸收后，每天仍有约 1500 mL 稀粥状液态食糜经回盲瓣涌入升结肠。结肠壁上的半月襞黏膜与结肠袋像柔和的搅拌干燥室：上皮细胞主动把钠离子泵回血液，氯离子与水分随之经渗透压回流进肠系膜静脉弓。正常 24–36 小时传输窗内，结肠精准收回约 1350 mL 水分，只留 150 mL 水塑造出柔软光滑的布里斯托 4 型（香蕉状）成形便。",
            formula: "1500 mL 液态食糜 → 主动吸 Na⁺/Cl⁻ + 渗透回吸 ~1350 mL 水 → 150 mL 柔软成形便（Bristol 4）",
            takeaway: "大便干稀的核心杠杆是“水分回收量”——足够饮水搭配规律如厕节律，才能维持舒适的布里斯托 3.5–4.5 型。",
          },
          {
            step: "02",
            title: "膳食纤维喂养万亿菌群：丁酸（SCFA）与隐窝双层黏液墙",
            body: "放大右上角结肠隐窝（Lieberkühn 隐窝）可见：结肠并非无菌管道，而是栖息着万亿共生菌的发酵工坊。人类酶无法消化的蔬菜、全谷与豆类膳食纤维抵达结肠后，被有益厌氧菌发酵产生短链脂肪酸——尤其是丁酸（Butyrate），它直接供应结肠上皮细胞约 70% 的能量，并刺激杯状细胞分泌厚实的“双层黏液屏障”（内层致密无菌隔离墙 + 外层菌群栖息带）。一旦长期不吃纤维，挨饿的菌群被迫反向啃噬宿主黏液层，令黏膜赤裸暴露于慢性炎症！",
            formula: "膳食纤维 (25–35 g/d) + 共生菌 → 丁酸 SCFA (15–25 mM) → 供能隐窝细胞 + 加厚双层黏液屏障",
            takeaway: "吃蔬菜、全谷物与豆类不只是“通便”，更是每天给结肠黏液保护墙投喂“丁酸砖瓦”。",
          },
          {
            step: "03",
            title: "传输时间力学：过慢抽成干球便秘 vs 过快冲出腹泻脱水",
            body: "结肠吸收水分高度依赖“停留时间”。当久坐、饮水少、低纤维或长期憋便让传输速度跌破 30%（停留 >65 小时），结肠黏膜持续抽水超过 1460 mL，粪块被压榨成布里斯托 1–2 型羊粪干硬球，排便费力甚至划伤肛管；相反，当感染毒素、乳糖/高渗负荷或肠易激让蠕动飙升超过 78%（停留 <10 小时），食糜来不及吸水便倾泻而出，回吸收骤降到 <850 mL 形成水样腹泻，极易快速丢失水分与钠钾电解质！",
            formula: "停留 >65 h → 回吸水 >1460 mL → 干硬便秘；停留 <10 h → 回吸水 <850 mL → 水样腹泻与电解质流失",
            takeaway: "便秘靠“水 + 纤维 + 规律晨起胃结肠反射”温和提速；急性腹泻的首要底线是及时补充口服补液盐（ORS）防脱水。",
          },
          {
            step: "04",
            title: "腺瘤息肉的 5–10 年慢窗口：为什么 45 岁起肠镜早筛最值钱",
            body: "在长期低纤维、黏液屏障削弱、加工红肉刺激及年龄增长叠加下，结肠隐窝底部的干细胞可能出现增殖失控，向肠腔隆起形成带细茎的“有蒂息肉”或宽基底的“无蒂腺瘤”。绝大多数结直肠癌并非一夜爆发，而是沿着“正常黏膜 → 小腺瘤 → 进展期腺瘤 → 浸润癌”缓慢走过 5–10 年以上！早期息肉几乎毫无痛感，但一旦在常规筛查肠镜下发现即可当场微创切除，直接把癌变链条扼杀在摇篮里。",
            formula: "正常隐窝 → 腺瘤性息肉（无症状慢潜伏 5–10 年） → 常规肠镜发现即切除 → 阻断癌变路径",
            takeaway: "别等肚子疼或便血才做检查：一般风险人群从 45 岁起（有直系亲属肠癌史更早）定期做结肠镜，是最具性价比的防癌体检！",
          },
        ],
        references: "依据：《Guyton & Hall 医学生理学》（第 64、66 章结肠运动与水电解质吸收）、人卫版《生理学》消化与吸收章、USPSTF 与中国结直肠癌筛查指南（一般风险 45 岁起筛查）。",
        simplificationNote: "简化说明：以教学级集总参数模型耦合回盲部 1500 mL/d 食糜水分指数回吸收、布里斯托分型映射、纤维-丁酸-黏液屏障动力学及慢性息肉风险负荷，仅用于生理机制科普，不构成临床诊断或用药处方。",
      },
      sinus: {
        shortName: "鼻腔与鼻窦",
        title: "鼻腔鼻甲、鼻窦窦口复合体与黏液纤毛清运",
        subtitle: "上呼吸道温湿滤清站 · 泊肃叶 r⁴ 窦口瓶颈与科学洗鼻",
        unitTag: "UNIT 21 · NASAL CAVITY & PARANASAL SINUSES",
        calloutLabels: {
          frontal: "额窦（眉弓上方含气腔）",
          ethmoid: "筛窦气房（眶鼻间蜂窝气室）",
          maxillary: "上颌窦（高位自然开口，靠纤毛逆重力排液）",
          omc: "窦口鼻道复合体 OMC（2–4 mm 关键瓶颈）",
          turbinates: "上/中/下鼻甲卷曲结构（加温加湿与阻流阀）",
          kiesselbach: "利特尔区 Kiesselbach 动脉丛（鼻出血高发区）",
          eustachian: "咽鼓管咽口（用力双侧擤鼻易向中耳反流）",
          ciliaInset: "放大黏液-纤毛扶梯（12–15 Hz 双层清运）",
        },
        legendItems: [
          {
            key: "airway",
            label: "吸入气流 / 温湿调节路径",
            color: "#5A99A1",
          },
          {
            key: "mucus",
            label: "上颌窦黏液积聚 / OMC 引流",
            color: "#C99636",
          },
          {
            key: "vascular",
            label: "利特尔动脉丛 / 鼻甲静脉海绵体",
            color: "#B84A39",
          },
        ],
        steps: [
          {
            step: "01",
            title: "三对卷曲鼻甲：把冰冷干燥空气变成 37℃ 饱和湿润气流",
            body: "鼻腔绝不是一根光秃秃的直管：两侧壁伸出上、中、下三对像海螺一样向内卷曲的鼻甲（Conchae），将有效黏膜面积放大数倍并激起柔和湍流。下鼻甲内部藏有丰富的静脉海绵体丛，能随冷热刺激或双侧“鼻周期”交替充血微调口径；空气只要经过鼻甲短短几厘米，就能被加热到接近体温、加湿到近 100% 相对湿度并粘附大颗粒灰尘。鼻中隔前下方的 Kiesselbach 动脉丛黏膜极薄，过度干燥或揉抠最易破损出血。",
            formula: "卷曲鼻甲表面积↑ + 静脉海绵体加温加湿 → 37℃ 饱和湿气保护下呼吸道",
            takeaway: "冬季干冷或暖气房里尽量保持室内湿度 45%–55%，减少口呼吸与揉抠鼻中隔前下方，能同步保护鼻甲黏膜与利特尔区血管。",
          },
          {
            step: "02",
            title: "黏液-纤毛扶梯：每秒 12–15 次节律摆动的“逆重力清道夫”",
            body: "注意看上颌窦的解剖“反直觉”设计：它的自然排水口并不长在窦腔最低的底部，反而开在内侧壁的高处！正因无法靠重力自然流干，整个鼻窦与鼻腔表面铺满由假复层纤毛上皮组成的“黏液-纤毛扶梯”：底层是清亮稀薄的水样溶胶层（Sol），让数亿根纤毛能以 12–15 Hz 自由划水；顶层是带黏性的凝胶毯（Gel），牢牢粘住花粉、粉尘与病原体，沿固定方向逆重力匀速推向窦口再滑入鼻咽部吞咽清除。一旦干冷空气抽干水样层，纤毛就会被厚痰黏住，摆频跌破 6 Hz 陷入瘫痪。",
            formula: "水样溶胶层（润滑） + 纤毛 12–15 Hz 节律摆动 → 推动顶层黏液毯逆重力清运出窦",
            takeaway: "护鼻的核心不是“把鼻涕擤干”，而是保住纤毛脚下那层水样润滑液——多饮温水、温湿蒸汽与温热生理盐水可迅速唤醒慢下来的纤毛。",
          },
          {
            step: "03",
            title: "窦口鼻道复合体（OMC）：泊肃叶 r⁴ 定律下的微毫米堵塞陡崖",
            body: "额窦、前组筛窦与上颌窦的引流通道共同汇集在中鼻甲外下方一处仅 2–4 毫米宽的狭小立交桥——窦口鼻道复合体（OMC）。根据流体力学泊肃叶定律，管腔通气与引流导通率与半径的四次方（r⁴）成正比：花粉过敏 IgE 诱发组胺渗出或病毒刺激，哪怕只让 OMC 黏膜向内增厚不到一半，有效通气导通率就会断崖暴跌至 28% 以下！窦口一旦封死，早期窦内氧气被吸收形成负压真空胀痛（-6 至 -11 mmHg），继而滞留黏液滋生炎症转为正压脓液蓄积（+10 至 +18 mmHg），低头弯腰时脸颊与眉心胀痛瞬间加重。",
            formula: "泊肃叶导通率 G ∝ r⁴ → 窦口黏膜轻度肿胀 → 通气引流断崖塌方 → 负压/积液胀痛",
            takeaway: "过敏季或感冒初期刚出现鼻塞闷胀时，尽早用温热生理盐水冲洗冲走表面过敏原与炎性介质，把水肿压在 r⁴ 陡崖之前最省力。",
          },
          {
            step: "04",
            title: "科学洗鼻 vs 用力双侧擤鼻：别把高压鼻涕反向冲进咽鼓管",
            body: "鼻腔最深处的鼻咽侧壁开着通往中耳的咽鼓管咽口。当你双侧同时捏死鼻翼使劲猛擤鼻涕时，鼻咽部瞬间憋出极高正压，不仅排不出已经水肿卡在 OMC 里的黏液，反而像高压水枪一样把带菌分泌物冲进咽鼓管诱发中耳闷胀与渗液！正确护理解法是：低头微张嘴、身体前倾，用接近体温（约 37℃）的等渗生理盐水轻柔单侧流洗，或轮流轻压一侧鼻翼、温和呼气清洁另一侧，严禁用自来水直接灌洗。",
            formula: "双侧紧捏猛擤 → 鼻咽高压 → 咽鼓管逆流伤中耳；张嘴前倾 + 37℃ 等渗盐水 → 安全减负清运",
            takeaway: "安全清鼻三守则：张嘴微低头、37℃ 煮沸放凉水/无菌水配等渗生理盐水轻柔冲洗、单侧交替轻擤绝不双侧猛力憋气！",
          },
        ],
        references: "依据：《Guyton & Hall 医学生理学》（第 38 章上呼吸道加温加湿与鼻阻力）、人卫版《生理学》与《耳鼻咽喉头颈外科学》（鼻窦窦口鼻道复合体解剖与黏液纤毛清运）。",
        simplificationNote: "简化说明：本教学模型以泊肃叶 r⁴ 导通关系、黏液-纤毛摆动频率（Hz）与封闭窦腔气压/积液演化模拟稳态与堵塞拐点，仅用于理解生理物理机制，不作为临床诊断或用药依据。",
      },
      bladder: {
        "shortName": "膀胱",
        "title": "膀胱顺应性、泌尿结石与上行感染",
        "subtitle": "从拉普拉斯低压储尿平台到草酸钙过饱和析晶、憋尿细菌增殖与内口结石嵌顿",
        "unitTag": "UNIT 24 · URINARY BLADDER & LUTS",
        "calloutLabels": {
          "detrusorRugae": "逼尿肌壁与黏膜皱襞",
          "ureteralOrificeRight": "右输尿管开口乳头",
          "ureteralOrificeLeft": "左输尿管开口乳头",
          "trigonePlate": "光滑膀胱三角区",
          "urineMeniscus": "腔内尿液弯月面",
          "oxalateCrystals": "草酸钙微结晶沉积",
          "bladderNeckCalculus": "膀胱颈棘状结石",
          "internalSphincter": "尿道内括约肌（平滑肌）",
          "externalSphincter": "尿道外括约肌（骨骼肌）"
        },
        "legendItems": [
          {
            "key": "detrusor",
            "label": "逼尿肌与黏膜皱襞",
            "color": "#C2766A"
          },
          {
            "key": "trigone",
            "label": "光滑膀胱三角区",
            "color": "#E6B09E"
          },
          {
            "key": "urine",
            "label": "腔内尿液与过饱和度",
            "color": "#D9B85B"
          },
          {
            "key": "calculus",
            "label": "草酸钙微晶 / 颈部结石",
            "color": "#B87A24"
          },
          {
            "key": "vessels",
            "label": "膀胱动静脉丛",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "逼尿肌顺应性与拉普拉斯低压储尿",
            "body": "膀胱壁由纵、环、斜三层交错平滑肌（逼尿肌）与富于伸缩性的黏膜皱襞构成。在 100–380 mL 充盈区间内，逼尿肌通过拉普拉斯调节（壁张力与半径同步匹配）维持仅 8–15 cmH₂O 的平坦低压平台，让你不必时刻跑厕所。",
            "formula": "P = 2T / r （正常平台期 ΔV ↑ 300 mL，ΔP 仅 +4~6 cmH₂O）",
            "takeaway": "150–250 mL 出现初尿意，350–450 mL 触发强烈排尿反射，超过 500 mL 则进入高压牵拉区。"
          },
          {
            "step": "02",
            "title": "少饮水浓缩与草酸钙过饱和析晶",
            "body": "全天饮水不足时，抗利尿激素（ADH）促使肾髓质强力浓缩尿液，渗透压飙升至 900–1180 mOsm/kg。草酸与钙离子活度积越过溶解度极限（相对过饱和指数 >1.0）后，尿液底部先析出多面体微晶，滞留叠加高草酸/高盐饮食则继续聚集成石。",
            "formula": "RS(CaOx) > 1.0 → 微晶成核；RS > 1.65 → 聚集长大",
            "takeaway": "尿液颜色持续深琥珀黄，本质是溶质过饱和的直观信号，稀释尿液是打断成核的第一杠杆。"
          },
          {
            "step": "03",
            "title": "膀胱三角区、机械冲刷与上行感染",
            "body": "后下壁光滑无皱襞的膀胱三角区衔接双侧斜穿肌壁的输尿管口（壁内抗反流活瓣）与尿道内口。规律排尿像定时高压水流将附着尿道口的菌群冲出；一旦长时间憋尿加上残余尿增加，滞留尿液便成细菌培养基，引发三角区充血痉挛甚至沿输尿管逆行上冲肾盂。",
            "formula": "定植风险 ∝ 菌群负荷 × 排尿间隔 × 残余尿留存",
            "takeaway": "憋尿同时伤害两道防线：中断机械冲刷，并令高压破坏输尿管壁内段的单向抗反流机制。"
          },
          {
            "step": "04",
            "title": "颈部结石嵌顿与括约肌排空梗阻",
            "body": "当底部聚集的棘状草酸钙结石随尿流滑落并卡入漏斗形膀胱颈/尿道内口时，排尿瞬间中断，逼尿肌对抗出口梗阻发生剧烈等长痉挛，膀胱内压陡升至 45–58 cmH₂O，残余尿骤增至 100 mL 以上；若合并感染逆行，可迅速演变为急诊高热腰痛或急性尿潴留。",
            "formula": "出口梗阻 → 残余尿 ↑↑ + 内压飙升 + 逆行感染红旗",
            "takeaway": "突发排尿中断伴下腹胀痛、肉眼血尿或寒战高热腰痛，属于明确急诊红旗，不可硬扛。"
          }
        ],
        "references": "参考：Guyton & Hall《医学生理学》(Ch. 26 排尿与肾脏调节、Ch. 31 尿液浓缩稀释)；人卫《生理学》尿的生成与排出；EAU 泌尿系结石与尿路感染指南（科普机制化呈现）。",
        "simplificationNote": "本模型为教学用集总参数机理模拟器，将肾脏浓缩、膀胱测压顺应性、结晶过饱和度与菌群冲刷动力学抽象为可交互因果链，不替代临床尿检、超声影像或个体化诊疗。"
      },
      bone: {
        "shortName": "骨骼与重塑",
        "title": "骨骼重塑与骨质疏松",
        "subtitle": "从 Wolff 力学轨迹、钙维D-PTH 轴到骨小梁网架断裂的脆性演化",
        "unitTag": "UNIT 25 · BONE REMODELING & OSTEOPOROSIS",
        "calloutLabels": {
          "femoralHeadArc": "股骨头主压应力弓",
          "trabecularCore": "松质骨小梁 3D 网架",
          "corticalCalcar": "致密皮质骨与股骨距",
          "osteoclastSite": "破骨细胞与吸收陷窝",
          "osteoblastRim": "成骨修复带与类骨质",
          "marrowSinusoids": "髓腔微血管与血窦"
        },
        "legendItems": [
          {
            "key": "cortical",
            "label": "致密皮质骨壳",
            "color": "#E6DEC8"
          },
          {
            "key": "trabecular",
            "label": "3D 骨小梁网架",
            "color": "#EFE7D3"
          },
          {
            "key": "osteoclast",
            "label": "破骨细胞吸收窝",
            "color": "#B85A4A"
          },
          {
            "key": "osteoblast",
            "label": "成骨修复与类骨质",
            "color": "#4A8B7A"
          },
          {
            "key": "vessels",
            "label": "骨髓动脉/血窦",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "Wolff 定律：力学负荷雕刻骨小梁走向",
            "body": "股骨近端并非实心死块，而是由外层厚皮质与内部 3D 海绵状骨小梁共同承重。日常步行、跳跃与抗阻训练产生骨小管流体剪切力，唤醒骨细胞抑制硬化素（Sclerostin），定向加固主压与主张应力弓。",
            "formula": "力学刺激 ↑ → 骨细胞 Sclerostin ↓ → Wnt/β-catenin ↑ → 成骨加固",
            "takeaway": "骨头「用进废退」：缺乏负重刺激时，即便补再多钙也难以有效沉积到承力骨小梁上。"
          },
          {
            "step": "02",
            "title": "钙维D-PTH 轴：血钙优先于骨库",
            "body": "人体必须严守血钙稳定以维持神经肌肉与心肌电活动。当膳食钙摄入或日照合成活性维生素 D（骨化三醇）长期不足，肠道钙吸收下降，甲状旁腺素（PTH）随即代偿升高，被迫激活破骨细胞「拆骨补血钙」。",
            "formula": "Ca/VitD ↓ → 肠道吸钙 ↓ → 继发 PTH ↑ → 破骨拆骨释钙",
            "takeaway": "血钙化验正常不等于骨头不缺钙——身体会悄悄拆掉松质骨小梁来填补血钙缺口。"
          },
          {
            "step": "03",
            "title": "BMU 偶联失衡：破骨挖坑快于成骨填新",
            "body": "健康骨组织依赖基本多细胞单位（BMU）精准偶联：破骨细胞先在旧骨表面溶出浅吸收陷窝（Howship 陷窝），随后成骨细胞铺设类骨质并矿化。绝经后雌激素骤降或长期糖皮质激素会拉高 RANKL/OPG 比值，令破骨挖坑过深而新骨填补滞后。",
            "formula": "净骨重塑平衡 = 成骨速率 − 破骨速率（持续 < 0 → 骨量递减）",
            "takeaway": "破骨与成骨之间只要出现持续赤字，次级横向细骨小梁便会率先变细、穿孔并断裂。"
          },
          {
            "step": "04",
            "title": "平方律断崖：微小骨量丢失诱发高脆性骨折",
            "body": "松质骨属于多孔蜂窝固体，依据 Gibson-Ashby 力学平方律，抗压强度近似与表观骨密度的平方成正比。当横向连结小梁断裂、孔隙率突破 78% 且骨密度 T 值跌破 -2.5 SD 时，抗压强度已腰斩大半，轻度跌倒或弯腰提物即可引发髋部或椎体压缩骨折。",
            "formula": "σ_抗压 ∝ ρ_表观² ；WHO：T ≥ -1.0 正常 | -1.0~-2.5 骨量减少 | ≤ -2.5 骨质疏松",
            "takeaway": "骨量减少 25%，抗压强度可暴跌近一半——守住骨小梁三维连通性比事后补救更关键。"
          }
        ],
        "references": "Guyton & Hall《医学生理学》第 80 章（甲状旁腺素、降钙素、钙磷代谢、维生素 D 与骨重塑）；WHO DXA 骨密度 T 值分层标准；Wolff 骨力学适应定律与 Gibson-Ashby 多孔固体力学模型。",
        "simplificationNote": "本模型将慢性骨重塑动态与皮质/松质骨复合结构简化为稳态集总参数方程，用于直观展示力学刺激、钙维D营养与破骨/成骨失衡的因果耦合；不可替代医院双能 X 线骨密度（DXA）检查或专科诊疗。"
      },
      muscle: {
        "shortName": "骨骼肌",
        "title": "骨骼肌微撕裂、抽筋与急性扭伤",
        "subtitle": "肌节 Z 线剪切、运动终板高频放电与 PEACE & LOVE 软组织修复",
        "unitTag": "UNIT 26 · SKELETAL MUSCLE & RECOVERY",
        "calloutLabels": {
          "tendonAttachment": "胶原肌腱衔接端",
          "fascicleBelly": "肌外膜与肌纤维束",
          "myofibrilCore": "抽出肌原纤维（A带/I带）",
          "zLineMicrotear": "肌节 Z 线微撕裂区",
          "edemaZone": "微血管渗出与水肿晕",
          "motorNerveNmj": "运动神经与运动终板（NMJ）",
          "capillaryArcade": "伴行微动脉 / 微静脉网"
        },
        "legendItems": [
          {
            "key": "fascicle",
            "label": "骨骼肌纤维束",
            "color": "#B85A4D"
          },
          {
            "key": "zline",
            "label": "肌节 Z 线微撕裂带",
            "color": "#D49E3A"
          },
          {
            "key": "nmj",
            "label": "运动神经终板 (NMJ)",
            "color": "#D9AE4E"
          },
          {
            "key": "edema",
            "label": "组织间液水肿渗出",
            "color": "#C85A48"
          },
          {
            "key": "vessels",
            "label": "微动脉 / 微静脉袢",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "阶梯解剖与肌丝滑行",
            "body": "骨骼肌由外到内按「肌外膜 → 肌束 → 单根肌纤维 → 肌原纤维 → 肌节」逐级套叠。收缩时，粗肌丝（肌球蛋白，A 带）拉动细肌丝（肌动蛋白，I 带）向中央滑行，牵拉两侧 Z 线彼此靠拢，把化学能转化为机械张力。",
            "formula": "F_muscle ∝ N_crossbridge × ATP_cycling（粗细肌丝滑行）",
            "takeaway": "肌肉不是均质橡皮筋，而是成千上万个微米级肌节串联而成的精密传动阵列。"
          },
          {
            "step": "02",
            "title": "离心超负荷与 24–72h DOMS",
            "body": "下坡跑、大重量慢放等「离心收缩」时，肌纤维一边发力一边被迫拉长，少数较弱肌节承受超高剪切力，导致 Z 线出现锯齿状微撕裂（Z-line streaming）。随后 24–72 小时内免疫细胞清理碎片并释放炎性介质，引发延迟性肌肉酸痛（DOMS），绝非网传的「乳酸堆积」（乳酸通常在运动后 1 小时内即已清除）。",
            "formula": "离心张力峰值 > 向心张力 → Z 线微撕裂 → 24–72 h 炎性酸痛峰",
            "takeaway": "次日才开始越发酸痛的元凶是肌节 Z 线微损伤与修复炎症，不是残留乳酸。"
          },
          {
            "step": "03",
            "title": "脱水疲劳与运动终板抽筋",
            "body": "当肌纤维处于严重疲劳、脱水或电解质失衡状态时，感受拉伸的肌梭（Ia 传入）兴奋性异常飙升，而负责刹车保护的高尔基腱器官（Ib 抑制）信号减弱。脊髓 α 运动神经元失去制动后高频持续放电，在运动终板（NMJ）诱发剧烈、不受控的强直痉挛（抽筋）。",
            "formula": "Ia 兴奋↑ + Ib 抑制↓ → α 运动神经元高频放电 → 痛性痉挛",
            "takeaway": "抽筋时轻柔、缓慢地反向拉伸受累肌群，可重新激活高尔基腱器官的抑制反射，让痉挛熄火。"
          },
          {
            "step": "04",
            "title": "急性扭伤水肿：PEACE & LOVE 原则",
            "body": "急性扭伤或拉伤后 24–48 小时内，局部微血管处于破裂与初步凝血窗口期。若此时大力揉搓、热敷、涂抹活血酒或强行拉伸，会使血管扩张、冲散脆弱血栓，导致二次出血与血肿成倍扩大。现代软组织指南（BJSM 2020）提倡急性期 PEACE（保护、抬高、慎用过早强抗炎、适度加压、科普认知）与亚急性期 LOVE（渐进负荷、积极心态、促进血运与主动锻炼）。",
            "formula": "早期热敷 / 猛揉 → 微血管扩张 + 血栓破裂 → 渗出水肿↑↑、病程拉长",
            "takeaway": "伤后头 48 小时先保护、抬高、控肿，把热敷与深层按摩留到肿胀稳定之后。"
          }
        ],
        "references": "Guyton & Hall《医学生理学》Ch. 6 & 7（骨骼肌收缩与神经肌肉传递）；人民卫生出版社《生理学》第 9 版；Dubois & Esculier, Br J Sports Med (2020) Soft-tissue injuries simply need PEACE and LOVE.",
        "simplificationNote": "本模型为教学级集总参数仿真：将肌节力学微撕裂、间质渗出动力学与脊髓运动神经元兴奋性抽象为连续耦合指标，旨在直观展示生理因果趋势，不用于替代个体临床影像或伤情分级评估。"
      },
      pelvis_male: {
        shortName: '精索睾丸',
        title: '精索与睾丸扭转（男性专属）',
        subtitle: '男性盆腔时间窗急症 · 黄金 6 小时保睾与急诊彩超',
        unitTag: 'MALE PELVIS · 6-HOUR EMERGENCY',
        calloutLabels: {
          cord: '精索与提睾肌',
          artery: '睾丸动脉（唯一血供）',
          vein: '蔓状静脉丛',
          torsionAxis: '精索绕轴绞窄点',
          testis: '睾丸实质与白膜',
          epididymis: '附睾与高位鞘膜',
        },
        legendItems: [
          { key: 'art', label: '睾丸动脉供血', color: '#B84A39' },
          { key: 'vein', label: '蔓状静脉丛回流', color: '#3A6B7C' },
          { key: 'twist', label: '精索扭转绞窄环', color: '#B88220' },
        ],
        steps: [
          {
            step: '01',
            title: '精索是唯一生命索：高位鞘膜埋下“钟摆”隐患',
            body: '睾丸的全部动脉血供和静脉回流都集中走在上方细长的精索内。正常睾丸后缘稳稳固定在阴囊后壁；但部分青少年天生鞘膜附着过高（钟摆畸形 Bell-clapper），把精索上方包成宽松套囊，使睾丸像钟锤一样悬空——一旦夜间受凉或剧烈运动诱发螺旋状提睾肌突然痉挛，极易把精索整个拧转。',
            formula: '钟摆畸形（无后壁固定） + 提睾肌骤缩  ⇒  精索绕纵轴旋转 180°–720°',
            takeaway: '精索扭转最常发生在 12–25 岁青少年与青年男性，且常在深夜睡梦中或剧烈运动后毫无征兆地突然发作。',
          },
          {
            step: '02',
            title: '静脉先勒扁、白膜内高压：180° 就已钻心剧痛',
            body: '精索刚拧转 180°–270° 时，管壁薄、压力低的蔓状静脉丛最先被压瘪；此时压力较高的睾丸动脉仍把血不断泵进去，却回流不出去！血液和组织液被死死锁在坚韧无弹性的睾丸白膜内，内部压力暴涨，迅速引发单侧阴囊突发钻心剧痛、迅速红肿，并常伴同侧下腹牵扯痛、恶心呕吐。',
            formula: '180° 扭转 ⇒ 蔓状静脉先闭塞 ⇒ 白膜内高压肿胀 ⇒ 突发单侧剧痛 + 恶心呕吐',
            takeaway: '扭转早期常常牵扯同侧下腹痛与恶心，切勿误当“吃坏肚子”或“普通发炎”，突发单侧阴囊剧痛必须立刻排查！',
          },
          {
            step: '03',
            title: '扭转 ≥360° 动脉瞬间断流：托起不缓解的致命红旗',
            body: '当精索绕轴拧紧达到 360°–540°，睾丸动脉管腔彻底绞窄闭锁，血供在几秒内归零。因为这是纯粹的机械断流而非普通感染发炎，用手托起阴囊不仅不能减轻疼痛，反而可能加重精索牵拉（Prehn 征阴性）；同时患侧睾丸因精索缩短而被拉向高位甚至呈横位。急诊阴囊彩色多普勒超声可几分钟内直接看到睾丸血流信号骤减或完全消失。',
            formula: 'θ ≥ 360°  ⇒  睾丸动脉血供 → 0%  |  阴囊彩超（Color Doppler）= 急诊确诊金标准',
            takeaway: '突发单侧阴囊剧痛且“托起不缓解”与普通附睾炎截然不同——绝不热敷、绝不揉按，立刻做急诊阴囊彩超！',
          },
          {
            step: '04',
            title: '黄金保睾窗口仅 6 小时：硬扛到天亮 = 不可逆坏死',
            body: '生精上皮对缺氧极度敏感：发病 6 小时内手术复位固定，保睾存活率高达 90%–100%；拖到 6–12 小时存活率断崖跌至 50% 以下；一旦因害羞或误判硬扛超过 12–24 小时，睾丸实质大面积紫绀坏死、保睾率跌破 10%–20%，被迫切除！更危险的是，坏死后期痛觉神经同步死亡会制造“好像没那么痛了”的致命假象。',
            formula: '< 6 h 复位：存活 ~90%–100%  |  6–12 h：急剧下滑  |  > 12–24 h：多不可逆坏死',
            takeaway: '时间就是睾丸！哪怕是凌晨两点痛醒，也绝不要因为害羞或怕麻烦家人而硬扛到天亮，立刻直奔急诊泌尿外科！',
          },
        ],
        references: '依据：《Campbell-Walsh-Wein Urology》睾丸扭转章节、人卫版《外科学》泌尿急症章、EAU 急性阴囊急症指南。',
        simplificationNote: '简化说明：耦合精索扭转角对蔓状静脉/睾丸动脉的非线性绞窄与经典 6 小时 Sigmoid 缺血存活曲线，实时呈现彩超血流信号、缺血紫绀与预计保睾率。',
      },
      pelvis_female: {
        shortName: '卵巢黄体',
        title: '卵巢黄体破裂与盆腔血管急症（女性专属）',
        subtitle: '女性盆腔血管急症 · 腹腔内出血、肛门坠胀与急诊超声',
        unitTag: 'FEMALE PELVIS · INTERNAL BLEED ALERT',
        calloutLabels: {
          uterus: '子宫与卵巢固有韧带',
          tube: '输卵管与伞端',
          ovary: '卵巢皮质剖面',
          corpusLuteum: '成熟黄体与毛细血管网',
          ruptureSite: '黄体撕裂出血口',
          douglasPouch: '直肠子宫陷凹积血',
        },
        legendItems: [
          { key: 'lut', label: '排卵后成熟黄体', color: '#D89A2E' },
          { key: 'cap', label: '脆弱新生毛细血管', color: '#B84A39' },
          { key: 'pool', label: '道格拉斯窝盆腔积血', color: '#9E251D' },
        ],
        steps: [
          {
            step: '01',
            title: '经前黄体期（第 18–26 天）：血管极度丰富且缺乏弹力层',
            body: '女性每月排卵后，排空卵子的卵泡迅速塌陷并增生血管，长成直径 2–3 cm、金黄色的成熟黄体（持续至月经来潮前）。为了高速分泌孕激素，黄体壁长满密集的新生毛细血管——这些血管壁极薄且缺乏结实的平滑肌层，使经前一周成为黄体张力与脆性的最高峰。',
            formula: '周期第 18–26 天（黄体高峰）  ⇒  新生毛细血管高度充血、囊壁脆性飙升',
            takeaway: '月经来潮前 7–10 天是黄体破裂最高发窗口期，这个阶段如突发单侧下腹剧痛，切勿简单当成“提前痛经”。',
          },
          {
            step: '02',
            title: '腹压骤升或外力撞击：薄壁血管撕裂引发持续内出血',
            body: '在黄体充血饱满的经前期，剧烈跳绳跑步、腹部受外力撞击、用力排便或同房引起的腹盆腔压力骤升，都可能把脆弱的黄体包膜瞬间撑裂。与皮肤擦伤不同，卵巢表面裂口直接敞开在腹腔内，且缺乏周围致密组织压迫止血，出血可持续向盆腔渗涌，触发典型的突发单侧下腹撕裂样剧痛。',
            formula: '黄体高张力 × 突发腹压/外力  ⇒  包膜毛细血管撕裂  ⇒  持续性腹腔内出血',
            takeaway: '经前期运动或活动后突发一侧下腹“像被撕开一样”剧痛，应立刻停止一切活动并平卧观察，严禁揉腹或热敷！',
          },
          {
            step: '03',
            title: '血液下沉道格拉斯窝：为什么会出现“肛门坠胀感”？',
            body: '腹腔内出血看不见摸不着，却有极其关键的体征线索：血液顺重力流向女性盆腔最低凹槽——直肠子宫陷凹（道格拉斯窝 Pouch of Douglas），直接浸泡并压迫紧邻其后的直肠前壁，让人产生强烈的“总想解大便却解不出”的肛门坠胀感。积血超过 200–400 mL 时，急诊盆腔超声可清晰扫出液性暗区。',
            formula: '游离出血下沉直肠子宫陷凹  ⇒  刺激直肠前壁（肛门坠胀） + 盆腔超声液性暗区',
            takeaway: '单侧下腹撕裂痛一旦叠加“肛门坠胀感”，几乎就是盆腔积血的直白信号，必须立刻前往急诊做盆腔超声！',
          },
          {
            step: '04',
            title: '绝不吃止痛药硬忍：警惕休克代偿与异位妊娠双排查',
            body: '年轻女性血管弹性好，腹腔内失血 500–800 mL 时血压仍可能勉强稳住，但心跳已悄悄飙升（休克指数 SI = HR/SBP > 0.9–1.0），表现为头晕、出冷汗、起身眼前发黑。自行服布洛芬等止痛药只会掩盖腹痛却止不住内出血！此外，异位妊娠（宫外孕）破裂症状与黄体破裂几乎一致且同样致命，急诊必须同步查超声与血/尿 hCG。',
            formula: '休克指数 SI = HR / SBP（>0.9 隐匿失血，≥1.0 休克红旗）  |  急诊底线：超声 + hCG',
            takeaway: '突发单侧下腹剧痛伴肛门坠胀/头晕冷汗：绝不吃止痛药硬扛、绝不热敷，立刻平卧送医行急诊超声与 hCG 排查！',
          },
        ],
        references: '依据：《Williams Gynecology》急腹症与附件出血章节、人卫版《妇产科学》卵巢黄体破裂与异位妊娠急诊鉴别规范。',
        simplificationNote: '简化说明：耦合月经周期黄体新生血管脆性、腹压撞击阈值与延误出血速率，实时推演道格拉斯窝盆腔积血量、休克指数（HR/SBP）与血红蛋白下降趋势。',
      },
      gallbladder: {
        shortName: '胆囊',
        title: '胆囊浓缩胆汁、胆固醇结石与餐后胆绞痛',
        subtitle: '肝胆消化单元 · 吸水浓缩、CCK 排空、过饱和析石与急诊红旗',
        unitTag: 'UNIT 16 · BILIARY SYSTEM',
        calloutLabels: {
          liverBed: '肝脏下缘（持续造胆汁）',
          mucosa: '胆囊蜂窝黏膜（吸水浓缩 5–10×）',
          fundusStones: '胆囊底胆固醇结晶/结石',
          cysticNeck: '胆囊颈与 Heister 螺旋瓣（易卡石）',
          cbd: '胆总管（CBD）',
          oddi: '十二指肠与 Oddi 括约肌（CCK 开关）',
        },
        legendItems: [
          { key: 'bile', label: '浓缩胆汁（随 CSI 变稠深）', color: '#7FA338' },
          { key: 'stone', label: '胆固醇析出结石 / 颈部嵌顿', color: '#D69A32' },
          { key: 'cck', label: '十二指肠 CCK 收缩信号', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '肝脏造胆汁，胆囊负责“吸水浓缩 5–10 倍”',
            body: '很多人误以为胆汁是胆囊造的——其实肝细胞每天 24 小时持续制造 600–1000 mL 稀薄的肝胆汁。空腹时十二指肠出口的 Oddi 括约肌关闭，胆汁顺胆囊管折返存入紧贴肝下缘的梨形胆囊。胆囊内壁布满蜂窝状黏膜皱襞，通过主动泵出 Na⁺ 与水分，把胆汁高效浓缩 5–10 倍，变成浓稠的翠绿/琥珀色储液。',
            formula: '肝细胞持续泌胆  ⇒  胆囊黏膜重吸收 Na⁺/H₂O  ⇒  浓缩 5–10 倍暂存（30–50 mL）',
            takeaway: '胆囊是“脱水浓缩仓库”而非制造工厂；正因为它一直在吸水浓缩，如果长时间空腹不排空，囊内胆汁就会越熬越稠。',
          },
          {
            step: '02',
            title: '进食适量油脂触发 CCK：规律排空乳化脂肪',
            body: '当你吃下含有适量油脂和蛋白质的食物，食糜进入十二指肠后立刻唤醒肠壁 I 细胞分泌“胆囊收缩素（CCK）”。CCK 像一把精准的双联动钥匙：一方面推动胆囊平滑肌有力收缩，另一方面同步舒张出口的 Oddi 括约肌，将浓缩胆汁经胆囊管与胆总管注入肠道，把大块脂肪乳化成微滴以便消化吸收。',
            formula: '膳食油脂进入十二指肠  ⇒  释放 CCK  ⇒  胆囊收缩 + Oddi 括约肌舒张  ⇒  规律排空',
            takeaway: '健康减脂千万别走“极端零脂”路线：早餐保留一颗鸡蛋、几颗坚果或少量好油，就能温和触发 CCK 给胆囊定时“换水”。',
          },
          {
            step: '03',
            title: '长期不吃早饭 / 极端零脂：空腹 >12–16h 胆固醇过饱和析石',
            body: '胆固醇本身不溶于水，全靠胆汁盐与卵磷脂组成“微胶粒”包裹悬浮。如果长期不吃早饭或极端零脂节食，空腹滞留超过 12–16 小时，胆囊长期不排空且持续过度吸水浓缩，胆固醇饱和指数（CSI）突破 1.0 进入过饱和区——多余胆固醇析出一水胆固醇微晶，黏附黏蛋白凝胶，在胆囊底部像滚雪球一样逐年长成胆固醇结石。',
            formula: '空腹 >12–16h / 零脂滞留  ⇒  CSI > 1.0 过饱和  ⇒  胆固醇结晶析出滚雪球成石',
            takeaway: '不吃早饭与极速节食暴瘦是最常见的“养石习惯”；坚持吃早饭、三餐规律、温和减重，就能把 CSI 稳压在安全溶解区。',
          },
          {
            step: '04',
            title: '油腻大餐卡石胆绞痛（Murphy 征）与 Charcot 急诊红旗',
            body: '当胆囊里已经藏着结石，若突然饱餐红烧肉、火锅或深夜烧烤，暴涨的 CCK 会命令胆囊猛烈收缩，一把将结石推进狭窄且带螺旋瓣的胆囊颈（哈特曼袋）死死卡住！出口堵死而囊壁仍在死命收缩，腔内压暴涨引爆持续剧烈的右上腹绞痛（常向右肩背放射，深吸气按压右上腹痛得屏气＝Murphy 征）。若梗阻超过 6 小时并继发胆道化脓感染，叠加高热寒战、皮肤眼白发黄（Charcot 三联征），即为危及生命的急性化脓性胆管炎！',
            formula: '油腻大餐 → CCK 猛缩 → 胆囊颈嵌顿（压 >50 mmHg 胆绞痛）  |  痛 + 热 + 黄 ＝ Charcot 三联征',
            takeaway: '油腻餐后右上腹绞痛严禁喝油排石或盲目吃止痛药硬扛；疼痛持续 >6 小时，或出现高热寒战、皮肤眼白发黄，立刻急诊！',
          },
        ],
        references: '依据：《Guyton & Hall 医学生理学》（第 65 章 肝胆分泌与胆汁浓缩）、人卫版《生理学》与东京指南（TG18）急性胆囊炎/胆管炎分级标准。',
        simplificationNote: '简化说明：以空腹时长驱动胆汁浓缩倍数与 Admirand-Small 胆固醇饱和指数（CSI），耦合餐后油脂触发的 CCK 收缩信号与结石负荷，实时模拟囊底析晶长大、胆囊颈卡石嵌顿高压与急性胆管炎风险。',
      },
    },
    tumorStates: {
      normal_epithelium: {
        badge: '稳态 · 有序上皮',
        title: '上皮排列整齐 · p53 质检正常 · 基底膜完整',
        mechanismBrief: '上皮细胞保持单层极性与均匀核质比，偶发 DNA 拷贝错误由 p53 等抑癌基因及时修复或凋亡清除，金色基底膜平整坚固，下方 CD8+ T 细胞正常巡逻。',
        symptoms: ['组织微环境完全平稳，无异常占位或侵袭体征', '日常体检偶见微小陈旧炎性肺结节、良性甲状腺结节或增生性息肉，绝不等同于恶性肿瘤'],
        possibleConditions: ['健康正常上皮组织更新', '良性炎性瘢痕 / 增生性小结节（非癌）'],
        temporaryActions: [
          '源头一级预防胜过一切昂贵体检：戒烟及远离二手烟、限制酒精、控制体重、规律作息',
          '按适龄接种乙肝疫苗与 HPV 疫苗，家庭共餐分餐并在高危感染时遵医嘱规范评估幽门螺杆菌',
          '年轻且无家族史/高危暴露的健康人群，切勿因焦虑盲目加购全套肿瘤标志物或 PET-CT',
        ],
        redFlags: [
          '若出现无诱因体重短期骤降（半年内 >5%–10%）、持续数周不愈的痰中带血/便血/无痛性血尿/吞咽梗阻、或迅速增大质硬固定肿块，应及时去相应专科明确排查。',
        ],
        principleToAction: [
          {
            principle: '癌变是多年 DNA 损伤与抑癌刹车失效逐步累积的结果，而非一夜之间凭空冒出。',
            action: '减少烟草、烈酒、持续慢性炎症与高危病毒暴露，就是直接给 DNA 突变降速。',
          },
          {
            principle: '高分辨率 CT/超声在健康人中检出微小良性结节极为常见，90% 以上并非癌症。',
            action: '体检报出 3–5 mm 小结节先别恐慌，携原片找专科按指南分级随访，不乱买“散结保健品”。',
          },
        ],
        commonMyths: [
          {
            myth: '“体检报告写着肺结节 / 甲状腺结节 / 息肉，就等于得了早期癌！”',
            reality: '大错特错！结节和息肉只是形态描述词，绝大多数是陈旧炎症、淋巴结或良性增生，需结合大小、边界、分级和动态复查由专科判断。',
          },
          {
            myth: '“每年花几千元抽一管‘肿瘤标志物全套’或做全身 PET-CT，就能把所有早期癌一网打尽。”',
            reality: '误区极深！常规肿瘤标志物对早期癌敏感度低（极易漏诊），且炎症熬夜常致假阳性徒增恐慌；PET-CT 辐射高、费用贵，严禁用于健康人常规体检。',
          },
        ],
      },
      carcinoma_in_situ: {
        badge: '黄金拦截窗 · 原位癌 (0 期)',
        title: '细胞异型堆叠 · 但基底膜 100% 完整（可近乎治愈窗口）',
        mechanismBrief: 'p53 分子刹车失灵后，局部上皮细胞核增大深染、无序堆叠隆起，但尚未分泌足够 MMP 溶破下方金色基底膜——癌细胞被死死锁在无血管的上皮层内，几乎无远端转移风险！',
        symptoms: ['极早期与癌前病变（如腺瘤性息肉、宫颈高级别病变、原位腺癌）通常【完全没有任何疼痛或不适症状】', '往往只能依靠适龄规范早筛（胃肠镜、HPV+TCT、高危 LDCT 等）主动发现'],
        possibleConditions: ['高级别上皮内瘤变 / 腺瘤性息肉', '原位癌（Stage 0 / CIS，如原位宫颈癌、黏膜内早期胃肠癌、原位肺腺癌）'],
        temporaryActions: [
          '高度重视并遵专科安排内镜下微创切除（如 ESD/EMR）或规范局灶微创手术，完整切净即大概率接近临床治愈',
          '切勿因为“不痛不痒”而拖延数年，错过基底膜尚未被突破的黄金拦截窗',
          '父母或本人达到下表对应起始年龄及高危条件时，优先把预算投入胃肠镜等循证金标准项目',
        ],
        redFlags: [
          '内镜或病理提示高级别上皮内瘤变 / 原位癌时，务必在专科指导下及时规范处理并建立术后随访计划，绝不轻信偏方拖成浸润癌。',
        ],
        principleToAction: [
          {
            principle: '上皮层内没有血管和淋巴管，只要基底膜完整，异常细胞就缺乏向全身播散的物理通道。',
            action: '在 40–45+ 适龄做一次规范胃肠镜直接切掉腺瘤息肉，是在源头阻断结直肠癌最划算的投资。',
          },
        ],
        commonMyths: [
          {
            myth: '“我能吃能睡、一点都不痛，肯定没长癌，等有不舒服再去查也不迟。”',
            reality: '最致命的错觉！原位癌和大多数 I 期早期癌几乎全无症状，等到出现持续剧痛、梗阻或消瘦时往往已跨过基底膜进入中晚期。',
          },
        ],
      },
      early_invasive: {
        badge: '警戒 · 基底膜破口浸润 (I–II 期)',
        title: 'MMP 溶解基底膜破口 · 癌细胞向间质浅层浸润与血管芽生',
        mechanismBrief: '癌细胞分泌基质金属蛋白酶（MMP）在金色基底膜上蚀出破口，开始向下钻入结缔组织，同时释放 VEGF 诱导毛细血管向上长出新生分支。仍属可争取根治的早期浸润窗口，但每延误一步转移风险都在累积。',
        symptoms: ['早期仍可能症状轻微或隐匿', '部分部位可能开始出现无痛性便血/排便习惯改变、接触性阴道出血、刺激性干咳痰丝、或乳房无痛质硬包块'],
        possibleConditions: ['早期浸润性上皮癌（Stage I–II，如浸润性肺/胃肠/乳腺/宫颈癌）'],
        temporaryActions: [
          '一旦影像或内镜高度怀疑浸润性病变，尽快在正规三甲医院对应专科完成穿刺/病理活检确诊与规范分期（病理是诊断金标准）',
          '配合多学科团队（MDT）制定规范手术、局部治疗或辅助治疗方案，不要四处搜罗偏方耽误数月宝贵窗口',
        ],
        redFlags: [
          '持续 >2–4 周的便血/黑便、声音嘶哑、无痛血尿、绝经后或接触性出血、不明原因进行性消瘦：必须立即前往正规专科排查，绝不自行当成“上火或痔疮”拖延。',
        ],
        principleToAction: [
          {
            principle: '基底膜一旦出现破口，浸润前沿距深层毛细血管与淋巴管仅咫尺之遥，越早手术清扫，远端播散概率越低。',
            action: '用病理活检快速定性、规范分期并及时介入，远比反复犹豫观望或轻信“饿死癌细胞”偏方安全得多。',
          },
        ],
        commonMyths: [
          {
            myth: '“穿刺活检会把癌细胞捅破导致全身扩散，千万不能做活检！”',
            reality: '无稽之谈！现代细针/空芯针穿刺针道种植概率极低，而没有病理分型与基因检测就根本无法精准手术、靶向或免疫治疗，拒绝活检才会真正延误救治。',
          },
        ],
      },
      metastatic_advanced: {
        badge: '高危 · 血管劫持与免疫逃逸 (III–IV 期)',
        title: '深层浸润 + VEGF 血管高速路 + PD-L1 免疫免检伪装',
        mechanismBrief: '基底膜大面积溃破，VEGF 驱动丰富的渗漏新生血管深入瘤巢抢夺营养并成为血行/淋巴远端转移通道，同时肿瘤披上 PD-L1 伪装令巡逻 CD8+ T 细胞耗竭失效——单一局部手术已难以根除。',
        symptoms: ['可能出现明显消耗症状：进行性消瘦乏力、持续贫血、反复低热或局部压迫梗阻痛', '远端转移受累器官表现（如骨痛、咯血气促、黄疸腹水或淋巴结无痛肿大）'],
        possibleConditions: ['局部进展期或远端转移性恶性肿瘤（Stage III–IV）'],
        temporaryActions: [
          '在大型肿瘤中心通过多学科会诊（MDT）完成病理+分子基因检测（如驱动基因、PD-L1 表达），评估靶向治疗、免疫检查点抑制剂、放化疗及姑息支持等规范综合方案',
          '切勿轻信“纯饥饿疗法饿死肿瘤”导致严重营养不良，合理蛋白质营养支持与疼痛管理同样显著改善生存质量',
        ],
        redFlags: [
          '肿瘤患者若突发剧烈胸痛气促、大咯血、呕血黑便、剧烈头痛伴呕吐或高热寒战（粒缺发热），属肿瘤急症需立刻急诊处置。',
        ],
        principleToAction: [
          {
            principle: '晚期肿瘤已借新生血管与 PD-L1 逃逸形成全身系统性病变，治疗核心转向系统控瘤（靶向/免疫/化疗）与生活质量维护。',
            action: '这也反过来印证了普通人最大的防癌杠杆永远在“第 01 步源头减风险 + 第 02 步适龄早筛拦截在基底膜破口前”。',
          },
        ],
        commonMyths: [
          {
            myth: '“少吃肉、喝清水就能把癌细胞活活饿死。”',
            reality: '极其危险！癌细胞会优先掠夺宿主体内肌肉与蛋白储备，盲目节食饿垮的是正常免疫细胞与体力，反而令患者无法耐受正规抗肿瘤治疗。',
          },
        ],
      },
    },
    alveolusStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '气体交换与氧合处于正常稳态',
        mechanismBrief: '肺泡通气与毛细血管血流匹配良好，0.5 μm 呼吸膜通畅，红细胞流经前 1/3 程即已完成充分氧合。',
        symptoms: ['呼吸平稳无费力感（静息频率约 12–20 次/分）', '口唇与甲床红润，日常指脉氧稳定在 95%–99%'],
        possibleConditions: ['健康静息状态'],
        temporaryActions: [
          '保持规律有氧运动以维持肺泡弹性与毛细血管储备面积',
          '避免长期二手烟与高浓度颗粒物暴露，保护脆弱的血气屏障',
        ],
        redFlags: ['静息状态下若指脉氧无故持续低于 93%，或突然出现胸痛、咯血、呼吸困难，应及时就医排查。'],
        principleToAction: [
          {
            principle: '红细胞在 0.75 s 停留时间内，前 0.25 s 就已完成氧合，留有近 3 倍时间储备。',
            action: '日常适度有氧锻炼可保持毛细血管床开放，让运动时血流加快依然来得及充分载氧。',
          },
          {
            principle: '血气屏障厚度仅 0.5 μm（约红细胞直径的 1/15），对慢性烟尘与细颗粒物极为敏感。',
            action: '远离二手烟并在重污染日佩戴过滤口罩，是在源头守住弥散效率最直接的方式。',
          },
        ],
        commonMyths: [
          {
            myth: '“健康人平时吸吸便携纯氧能提神养生。”',
            reality: '正常血红蛋白饱和度已在 97%–99% 的平台顶端，多余氧气几乎无法多装载，长期无指征高浓度吸氧反而增加氧自由基与肺泡损伤风险。',
          },
        ],
      },
      mild_hypoxia: {
        badge: '代偿 · 轻度偏离',
        title: '轻度低氧倾向 / 生理代偿启动',
        mechanismBrief: '肺泡氧分压轻度下降或呼吸膜阻力初显，外周化学感受器正通过加快加深呼吸与提升心率维持供氧。',
        symptoms: ['快走或登楼时较平时容易气短', '静息心率轻度偏快、轻微头昏或胸闷感', '指脉氧落在 90%–94% 区间'],
        possibleConditions: ['初入高海拔地区（轻度高原反应）', '轻度呼吸道感染、哮喘前兆或密闭缺氧环境'],
        temporaryActions: [
          '立即停止体力消耗，坐下休息并解开紧束衣领',
          '移步空气流通处，尝试缓慢深长的“缩唇呼吸”（鼻吸 2 秒、缩唇慢呼 4 秒）',
          '每隔 10–15 分钟复测指脉氧，观察是否回升至 95% 以上',
        ],
        redFlags: ['休息 15 分钟后指脉氧仍不回升或继续跌破 92%、伴随持续胸闷或头痛加剧，需尽快就医评估。'],
        principleToAction: [
          {
            principle: '氧离曲线在 SaO₂ 90%（PaO₂ ≈ 60 mmHg）处即到达“陡崖拐点”，再往下掉一点饱和度就会骤降。',
            action: '看到指脉氧跌至 91%–93% 时立刻停下活动静坐，降低肌群耗氧并拉长红细胞在肺毛细血管内的载氧时间。',
          },
          {
            principle: '浅快喘息主要在反复换气死腔，真正到达肺泡的有效通气量反而偏低。',
            action: '改用“鼻吸 2 秒、缩唇慢呼 4 秒”的深慢呼吸，把新鲜空气压入肺泡并防止小气道过早塌陷。',
          },
        ],
        commonMyths: [
          {
            myth: '“血氧 91% 跟 96% 只差 5 个点，稍微走动散散气就好。”',
            reality: '氧离曲线不是直线：96% 对应 PaO₂ 约 85 mmHg，而 91% 已逼近 60 mmHg 悬崖边缘；硬撑走动会加速血流缩短弥散时间，反而让血氧掉得更快。',
          },
        ],
      },
      diffusion_impairment: {
        badge: '警示 · 弥散受阻',
        title: '血气屏障增厚 · 弥散功能障碍',
        mechanismBrief: '肺泡与毛细血管间质液积聚或纤维增厚，氧气跨膜路程成倍拉长，红细胞尚未充分结合氧气便已离开肺毛细血管。',
        symptoms: ['明显气促，尤其在平躺时喘憋加重、被迫坐起（端坐呼吸）', '可能伴随干咳、夜间阵发性憋醒，严重肺水肿时可咳粉红色泡沫痰'],
        possibleConditions: ['心源性或高原性肺水肿', '重症肺炎 / 间质性肺纤维化'],
        temporaryActions: [
          '立即采取端坐位或半卧位、双腿自然下垂，利用重力减轻肺淤血（切忌强行平躺）',
          '保持情绪镇定，减少说话与任何额外耗氧动作；有家用制氧机时可先低中流量吸氧过渡',
          '尽快联系家属陪同前往医院急诊，避免独自驾车',
        ],
        redFlags: ['平躺即憋醒、咳泡沫痰、指脉氧 < 92% 或伴大汗淋漓/胸痛，属于高危急症信号，请直接拨打急救电话。'],
        principleToAction: [
          {
            principle: '按 Fick 定律，弥散速率与屏障厚度 T 成反比；平躺会让下肢静脉血回流肺循环，加重肺间质水肿变厚。',
            action: '立刻改端坐位并将双腿垂在床边，靠重力把部分血容量留在下肢，直接给肺毛细血管减压、减薄水肿层。',
          },
          {
            principle: '提高肺泡内氧分压 PAO₂ 能扩大跨膜梯度 (PA − Pc)，部分抵消屏障增厚带来的阻力。',
            action: '在等待急救或送医途中减少一切说话走动，有条件时规范吸氧以提高肺泡氧分压过渡。',
          },
        ],
        commonMyths: [
          {
            myth: '“喘得难受就应该平躺闭眼多睡一会儿。”',
            reality: '肺水肿或心衰患者平躺会迅速增加回心血量，让肺泡间质渗液更重、更窒息；被迫垫高枕头或坐起（端坐呼吸）正是身体发出的肺淤血警报。',
          },
        ],
      },
      hypercapnia: {
        badge: '警示 · 通气不足',
        title: '肺泡通气量不足 · CO₂ 潴留倾向',
        mechanismBrief: '每分钟进入肺泡的新鲜空气过少，代谢产生的二氧化碳排不出去而在肺泡与血液中蓄积，挤压氧气空间并可能诱发呼吸性酸中毒。',
        symptoms: ['呼吸表浅费力或频率异常缓慢', '昏沉嗜睡、晨起搏动性头痛、皮肤温暖潮红或手部扑翼样震颤'],
        possibleConditions: ['慢性阻塞性肺疾病（COPD）急性加重', '重度支气管痉挛、呼吸肌疲劳或镇静药物过量'],
        temporaryActions: [
          '保持气道通畅，采取前倾坐姿（双手撑膝或趴桌）辅助呼吸肌发力',
          '配合慢节奏缩唇呼气延长呼气时间，帮助肺内滞留废气排空',
          '特别提醒：确诊慢阻肺患者切勿自行调高纯氧流量，过度高浓度吸氧可能反而抑制呼吸中枢驱动',
        ],
        redFlags: ['出现明显嗜睡、呼之不易醒、语无伦次或呼吸愈发微弱，提示二氧化碳麻醉风险，立即急救。'],
        principleToAction: [
          {
            principle: 'CO₂ 清除几乎完全取决于肺泡通气量 V̇A；呼气不充分会把废气困在肺泡里，直接顶走氧气的分压空间。',
            action: '采用双手撑膝的前倾坐姿配合缩唇慢呼，在气道内维持轻微正压，撑开塌陷小气道把陈旧 CO₂ 排出去。',
          },
          {
            principle: '慢性高碳酸血症患者的中枢已对高 CO₂ 麻木，主要靠“轻度低氧”维持呼吸驱动。',
            action: '已知 COPD 患者居家氧疗须严守医生设定的低流量与目标血氧（通常 88%–92%），不可擅自拧到最大档。',
          },
        ],
        commonMyths: [
          {
            myth: '“老慢支/慢阻肺喘不上气，把制氧机开到最大流量吸纯氧最管用。”',
            reality: '盲目高流量纯氧会打消外周低氧呼吸驱动并加重 V/Q 失调，导致 CO₂ 越积越高、患者越吸越昏睡，甚至诱发肺性脑病（二氧化碳麻醉）。',
          },
        ],
      },
      severe_hypoxia: {
        badge: '高危 · 显著低氧',
        title: '显著低氧血症 · 氧离曲线陡降区',
        mechanismBrief: '动脉血氧分压已跌入氧离曲线陡直段，血红蛋白携氧量断崖式滑坡，大脑与心肌面临急性缺氧风险。',
        symptoms: ['口唇、耳垂或指甲床出现明显青紫色（发绀）', '明显呼吸困难、鼻翼煽动、心跳急促', '烦躁不安、注意力涣散甚至意识模糊'],
        possibleConditions: ['急性呼吸衰竭、重症肺炎、肺栓塞、重度哮喘持续状态或严重高原肺水肿'],
        temporaryActions: [
          '这是明确急症：立即拨打当地急救电话（120），清晰告知呼吸困难与发绀表现',
          '让患者保持最省力的半坐位，松解衣领与腰带，确保周围空气畅通',
          '如身边有正规医用氧源可立即吸氧等待救援，切勿喂水喂药以防呛咳窒息',
        ],
        redFlags: ['指脉氧持续 < 90% 伴发绀、说话不成句或意识改变，不可观望等待，必须即刻急诊救治。'],
        principleToAction: [
          {
            principle: '当 PaO₂ 跌入陡降区时，大脑皮层与心肌耐受缺氧的时间以分钟计，每多一分挣扎都会急剧放大耗氧缺口。',
            action: '第一时间呼叫 120，让患者安静半坐减少耗氧，不要试图自行步行或“扛过去”。',
          },
          {
            principle: '严重气促或意识模糊时，会厌保护反射大幅减弱，吞咽液体极易直接呛入气管造成二度窒息。',
            action: '等待急救期间严禁喂水、喂红糖水或塞药片，专注保持口鼻气道通畅。',
          },
        ],
        commonMyths: [
          {
            myth: '“胸闷嘴唇发紫可能是累的，自己走去楼下透透气、喝点热水缓一缓。”',
            reality: '发绀和说话断续意味着已进入严重低氧血症，走动会瞬间耗尽残余氧储备，可能引发室颤或呼吸心跳骤停，必须原地静坐并立刻急救。',
          },
        ],
      },
    },
    nephronStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '滤过压与血糖重吸收处于正常稳态',
        mechanismBrief: '净滤过压维持在约 10 mmHg，原尿中的葡萄糖在近曲小管被 SGLT2 全数回收，终尿不含糖、尿量平稳。',
        symptoms: ['日尿量平稳在 1.2–2.0 L，尿色淡黄清亮，无异常泡沫', '无无故口渴、眼睑水肿或精力骤降'],
        possibleConditions: ['健康肾脏滤过与糖代谢稳态'],
        temporaryActions: [
          '保持每日均匀饮水（约 1.5–1.8 L），避免长期憋尿与高盐高糖饮食',
          '年度体检关注三项基础读数：空腹血糖、血肌酐（估算 eGFR）与尿常规（尿糖/尿蛋白）',
        ],
        redFlags: ['若常规体检首次发现尿糖阳性、持续性细密泡沫尿不散或空腹血糖 ≥ 7.0 mmol/L，建议内分泌/肾内科复核。'],
        principleToAction: [
          {
            principle: '肾小球每日滤出约 180 L 原尿并由肾小管回收 99%，滤过膜既怕长期高血压冲击，也怕脱水低灌注。',
            action: '日常分次均匀饮水而非口渴才猛灌，把食盐控制在每日 5 g 以内，同时保护血压与肾小球血流稳定。',
          },
        ],
        commonMyths: [
          {
            myth: '“不腰疼就说明肾脏完全健康，没必要查尿常规。”',
            reality: '肾小球与肾小管内部没有痛觉神经，早期蛋白尿和血糖伤肾几乎无痛感；最便宜的尿常规和空腹血糖才是捕捉早期异常的窗口。',
          },
        ],
      },
      hypoglycemia: {
        badge: '高危 · 急性低血糖',
        title: '血浆葡萄糖过低 · 交感警示与神经缺糖',
        mechanismBrief: '血糖跌破 3.9 mmol/L，肾小球滤过糖量骤减；更重要的是大脑几乎完全依赖葡萄糖供能，此时机体紧急释放肾上腺素报警。',
        symptoms: ['早期交感表现：心慌手抖、突发冷汗、面色苍白、强烈饥饿感', '进展期神经缺糖：头晕目眩、反应迟钝、口齿不清、步态不稳甚至昏迷'],
        possibleConditions: ['降糖药/胰岛素剂量偏大或注射后未按时进食', '空腹高强度运动、空腹饮酒或长时间极低热量节食'],
        temporaryActions: [
          '意识清醒时立即执行「15-15 法则」：口服约 15 克快速升糖碳水（如 3–4 颗葡萄糖片、半杯含糖果汁/可乐或 1 大勺白糖冲水；不要吃巧克力/坚果，脂肪会拖慢吸收）',
          '静坐休息 15 分钟后复测血糖；若仍 < 3.9 mmol/L，再重复补充 15 克快速碳水',
          '症状缓解后若距下一餐超过 1 小时，补吃一小份慢碳水（如几片全麦饼干或半个馒头）防再次跌落',
        ],
        redFlags: ['若已出现意识模糊、抽搐或昏迷，严禁往嘴里强行灌糖水/食物（极易窒息），立即侧卧并拨打急救电话。'],
        principleToAction: [
          {
            principle: '大脑几乎不能储存糖原也无法直接用脂肪应急，血糖低于 3.9 mmol/L 时需要单糖在 10–15 分钟内迅速入血。',
            action: '随身备葡萄糖片或含糖果汁，发作且清醒时严格按「15-15 法则」先补 15 g 纯快速碳水，15 分钟后复测再决定是否追加。',
          },
          {
            principle: '酒精会阻断肝脏糖异生（空腹产糖的最后防线），空腹喝酒极易诱发迟发性重度低血糖。',
            action: '切忌空腹饮酒，尤其使用胰岛素或磺脲类降糖药者饮酒前必须先垫主食。',
          },
        ],
        commonMyths: [
          {
            myth: '“低血糖头晕手抖时，赶紧吃块黑巧克力、坚果或喝杯纯牛奶最管用。”',
            reality: '巧克力与坚果含大量脂肪，会显著延缓胃排空、拖慢糖分吸收速度，错失黄金纠糖窗口；急性低血糖应优先用葡萄糖片、白糖水或含糖果汁，缓解后再补慢碳水。',
          },
        ],
      },
      prediabetes_alert: {
        badge: '预警 · 静默代偿',
        title: '高血糖预警 · 近曲小管满负荷代偿',
        mechanismBrief: '血糖处于 7.0–10.0 mmol/L 区间，尚未冲破肾糖阈，SGLT2 正加班把多余葡萄糖拉回血液，因此尿糖化验仍可能显示阴性，极易让人误以为“没事”。',
        symptoms: ['绝大多数人早期几乎无明显不适（高度隐匿的静默窗口）', '部分人表现为餐后明显困倦、轻度口干或易疲劳'],
        possibleConditions: ['空腹血糖受损 / 糖耐量异常（糖尿病前期）', '早期 2 型糖尿病或高碳水大餐后一过性血糖高峰'],
        temporaryActions: [
          '餐后 20–30 分钟进行 15–20 分钟快走，借骨骼肌非胰岛素依赖途径直接消耗血糖',
          '调整进食顺序：先吃蔬菜与蛋白质，最后吃精制主食；暂停含糖饮料与果汁',
          '建议近期做一次规范的空腹静脉血糖 + 糖化血红蛋白（HbA1c）评估近 3 个月平均血糖',
        ],
        redFlags: ['非同日两次空腹静脉血糖 ≥ 7.0 mmol/L 或随机血糖 ≥ 11.1 mmol/L 伴口渴多尿，需至内分泌科规范建档管理。'],
        principleToAction: [
          {
            principle: '肌肉收缩会激活不依赖胰岛素的 GLUT4 通道，把餐后飙升的葡萄糖直接拉进肌细胞消耗。',
            action: '餐后 20–30 分钟散步或快走 15 分钟，并把吃饭顺序改为“蔬菜 → 蛋白 → 主食”，可直观削平餐后血糖尖峰。',
          },
          {
            principle: '在血糖 7.0–10.0 mmol/L 期间 SGLT2 仍能 100% 回收原尿里的糖，尿检因此呈“假安宁”。',
            action: '判断血糖是否超标必须查空腹静脉血糖与 HbA1c，绝不能拿“尿糖阴性”当免检金牌。',
          },
        ],
        commonMyths: [
          {
            myth: '“体检尿糖是阴性（-），肯定没有高血糖或糖尿病。”',
            reality: '只有血糖冲破约 10.0 mmol/L 肾糖阈时尿里才会漏糖；在 7.0–9.9 mmol/L 之间尿糖往往仍是阴性，但微血管损伤其实已经悄悄启动。',
          },
        ],
      },
      diabetic_glycosuria: {
        badge: '警示 · 肾糖阈突破',
        title: '尿糖阳性与渗透性利尿（糖尿病典型失衡）',
        mechanismBrief: '血糖突破约 10.0 mmol/L 肾糖阈，近曲小管 SGLT2 转运体彻底饱和，大量葡萄糖溢出至终尿，靠高渗透压拖走水分导致多尿与脱水。',
        symptoms: ['典型“三多一少”链条：尿量显著增多、夜尿频次增加 → 口干剧烈多饮 → 细胞用糖障碍导致易饿、疲乏、体重不明原因下降', '晶状体渗透压波动可引起一过性视物模糊；反复皮肤瘙痒或泌尿/生殖道感染'],
        possibleConditions: ['未控制的 1 型或 2 型糖尿病', '严重感染/外伤引发的应激性高血糖、糖皮质激素相关高血糖'],
        temporaryActions: [
          '立即足量饮用白开水或无糖淡盐水弥补渗透性利尿丢失的水分，严禁喝含糖饮料解渴',
          '暂停精制高糖饮食；在未查明酮体情况前，血糖 > 13.9 mmol/L 时不要盲目剧烈运动（反而可能加重升糖激素分泌与酮症）',
          '切勿未经医生指导自行加倍吞服降糖药或追加胰岛素，以免引发危险的反跳性低血糖',
        ],
        redFlags: ['高度警惕糖尿病酮症酸中毒（DKA）：若伴随恶心呕吐、腹痛、深大呼吸（呼气带烂苹果味）、极度乏力或意识淡漠，立即前往医院急诊！'],
        principleToAction: [
          {
            principle: '管腔内未被吸收的葡萄糖像海绵一样靠渗透压带走大量水分，多尿是“因”，剧烈口渴和血液浓缩是“果”。',
            action: '立即用白开水或无糖电解质水足量补液防脱水，同时尽快查血/尿酮体并联系医生调整方案。',
          },
          {
            principle: '胰岛素严重缺乏时，剧烈运动不仅无法把糖送进肌肉，还会激发肾上腺素与胰高血糖素，推动脂肪分解产酮。',
            action: '血糖 > 13.9 mmol/L 且未排除酮症前暂停高强度运动，优先补液和医疗评估。',
          },
        ],
        commonMyths: [
          {
            myth: '“口渴尿多就少喝点水，这样尿就能少一点；或者去猛跑几公里把血糖降下来。”',
            reality: '强行限水会迅速导致高渗性脱水与血栓/休克风险；而在高血糖缺胰岛素状态下猛烈运动反而可能诱发致命的酮症酸中毒（DKA）。',
          },
        ],
      },
      hyperfiltration: {
        badge: '注意 · 高压高滤过',
        title: '肾小球囊内高压 · 早期高滤过负荷',
        mechanismBrief: '入球小动脉压力长期偏高，推高净滤过压与 GFR；短期看似滤得更快，但长期机械牵拉会损伤足细胞与基底膜，导致蛋白漏出与肾小球硬化。',
        symptoms: ['早期通常无疼痛感（高血压与肾损害多为“沉默杀手”）', '偶见头胀、颈项紧绷；一旦滤过膜受损，尿液静置后可出现持久不散的细密泡沫'],
        possibleConditions: ['未控高血压相关早期肾负荷', '早期糖尿病肾病高滤过期'],
        temporaryActions: [
          '静坐 5 分钟规范测量上臂血压，连续记录早晚血压曲线',
          '严格控盐（每日食盐 < 5 g），避免高钠外卖与熬夜刺激交感升压',
          '体检时加查尿微量白蛋白/肌酐比值（UACR），比常规尿检更早捕捉滤过膜损伤',
        ],
        redFlags: ['血压飙升 ≥ 180/120 mmHg 伴剧烈头痛、视物模糊、胸痛或少尿，立即急诊处理。'],
        principleToAction: [
          {
            principle: '肾小球滤过膜像精密滤纸，长期高压高滤过会撑大足细胞裂孔，最早漏出来的正是微量白蛋白。',
            action: '规律监测家庭血压、控盐并加做尿微量白蛋白/肌酐比值（UACR），在肾功能不可逆下降前截停损伤。',
          },
        ],
        commonMyths: [
          {
            myth: '“体检报告上估算肾小球滤过率（GFR）偏高，说明肾脏功能超强。”',
            reality: '早期高血压或糖尿病肾病常先出现代偿性“高滤过”，本质是肾小球在超压透支，必须结合血压、血糖和 UACR 综合评估。',
          },
        ],
      },
      low_oncotic_edema: {
        badge: '警示 · 低胶体渗透压',
        title: '血浆胶体渗透压下降 · 水肿高发倾向',
        mechanismBrief: '血浆白蛋白不足导致“把水留在血管里的吸力”变弱：在肾小球端表现为滤过压虚高，而在全身毛细血管端则表现为水分持续渗入皮下组织间隙。',
        symptoms: ['晨起双侧眼睑浮肿，下午至傍晚双脚踝与小腿前侧出现“一按一个坑”的凹陷性水肿', '若源于肾脏漏蛋白，尿液往往出现大量细腻且久置不消的泡沫'],
        possibleConditions: ['肾病综合征 / 大量蛋白尿', '严重肝功能减退（合成蛋白减少）或重度营养不良'],
        temporaryActions: [
          '短期适当限制钠盐与过量饮水，休息时抬高下肢减轻局部胀痛',
          '切勿盲目自行购买利尿药消肿（易引发电解质紊乱与血栓风险）',
          '尽快去医院查尿常规、24 小时尿蛋白定量与肝肾功能/血白蛋白',
        ],
        redFlags: ['水肿迅速蔓延至全身、伴随平躺气短（胸腔积液）、尿量锐减或单侧小腿突发肿痛（警惕深静脉血栓），需立即就医。'],
        principleToAction: [
          {
            principle: '血浆白蛋白像海绵拉住血管内的水分；白蛋白流失后，多余盐分和水分只会直接漏到眼睑与小腿组织间隙里。',
            action: '立刻控盐、休息时抬高下肢，并尽快查尿蛋白与血白蛋白，先找到“是肾漏了还是肝没合成”再对因治疗。',
          },
        ],
        commonMyths: [
          {
            myth: '“脚肿眼皮肿，去药店自己买点利尿药吃，把水排掉就好了。”',
            reality: '低蛋白水肿患者的有效血管内容量本就不足，盲目强力利尿会抽干血管里的血容量，极易诱发低钾、急性肾损伤和下肢深静脉血栓。',
          },
        ],
      },
      hypoperfusion: {
        badge: '高危 · 滤过骤降',
        title: '有效滤过压塌陷 · 肾灌注不足倾向',
        mechanismBrief: '肾小球毛细血管血压跌落过多，净滤过压逼近零，原尿生成骤减，代谢废物（肌酐、尿素、钾离子）无法有效排出体外。',
        symptoms: ['尿量明显减少甚至无尿（每日 < 400 mL）、尿色深浓', '站起时眼前发黑（体位性低血压）、口唇干裂、极度倦怠或心率加快'],
        possibleConditions: ['重度脱水（剧烈呕吐、腹泻、高温大汗未补液）', '失血、感染性休克或急性肾前性肾损伤'],
        temporaryActions: [
          '若是轻中度胃肠丢液且意识清醒，分次小口口服补液盐（ORS），不要一次性猛灌纯白水',
          '立即停止可能伤肾或降压的药物（如非甾体止痛药布洛芬等）并尽快咨询医生',
          '平卧略抬高双腿维持核心脏器供血，监测尿量变化',
        ],
        redFlags: ['超过 8–12 小时几乎无尿、伴随持续头晕冷汗、血压偏低或呕吐无法进水，属于急性肾损伤/休克高危信号，立即急诊静脉补液评估。'],
        principleToAction: [
          {
            principle: '脱水时肾脏靠前列腺素扩张入球小动脉，拼命保住最后一点滤过压；此时吃 NSAIDs 会瞬间掐断入球血流。',
            action: '严重吐泻、高热大汗脱水期间暂停布洛芬等非甾体止痛药，并用口服补液盐（ORS）分次补回水与钠钾。',
          },
        ],
        commonMyths: [
          {
            myth: '“腹泻脱水又发烧浑身痛，赶紧空腹吃颗布洛芬再猛灌一大壶白开水。”',
            reality: '脱水叠加布洛芬极易直接诱发急性肾损伤（AKI），而大量纯水不含电解质容易引起低钠；应优先少量多次补 ORS 补液盐，无法进水时及时急诊输液。',
          },
        ],
      },
    },
    stomachStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '胃黏膜防御与 LES 抗反流处于正常稳态',
        mechanismBrief: '黏液-碳酸氢盐凝胶把胃壁表面维持在近中性环境，同时约 20 mmHg 的 LES 静息压把胃酸牢牢锁在胃腔内。',
        symptoms: ['餐后无明显反酸、烧心或上腹灼痛', '夜间平睡安稳，无咽喉异物感或酸水上涌'],
        possibleConditions: ['健康上消化道稳态'],
        temporaryActions: [
          '晚餐与入睡之间预留至少 2–3 小时，让胃基本排空后再躺下',
          '需要服用布洛芬、阿司匹林等止痛药时尽量安排在餐后，减少对空腹胃黏膜的直接冲击',
        ],
        redFlags: ['若持续出现黑便（柏油样）、呕血、吞咽哽噎感或不明原因消瘦贫血，应尽早就医行胃镜检查。'],
        principleToAction: [
          {
            principle: '食物排空通常需要 2–4 小时；餐后过早平躺既增加胃内压，又让胃酸直接漫过贲门。',
            action: '把晚餐安排在睡前 3 小时之前，餐后保持直立或缓步活动，是零成本预防反流的最有效习惯。',
          },
        ],
        commonMyths: [
          {
            myth: '“胃酸越少越好，平时没事吃点苏打饼干或抑酸药可以养胃。”',
            reality: '正常胃酸负责杀灭随食物进入的细菌并帮助吸收铁、钙与维生素 B₁₂，无需无症状长期抑酸；真正护胃的关键是规律进餐、不空腹滥用止痛药与戒烟限酒。',
          },
        ],
      },
      mild_dyspepsia: {
        badge: '轻度失衡 · 可控预警',
        title: '轻度胃酸刺激或残余反流倾向',
        mechanismBrief: '胃腔酸度偏高，或 LES 虽偏松弛但靠直立/左侧卧体位借助重力压低了反流接触面，黏膜尚在可代偿区间。',
        symptoms: ['偶发轻度嗳气、上腹轻微饱胀或隐约泛酸', '左侧卧或坐直后不适感往往明显减轻'],
        possibleConditions: ['轻度功能性消化不良 / 一过性胃酸过多', '高酸饮食后经体位调整获得缓解的轻度反流'],
        temporaryActions: [
          '保持直立坐姿或采取左侧卧位休息，避免弯腰紧勒腰带增加腹压',
          '暂停浓咖啡、浓茶、碳酸饮料与高脂油炸食物，小口喝温开水冲洗食管下段',
          '接下来 1–2 餐改吃温热清淡、少量多次的易消化食物，给黏膜修复时间',
        ],
        redFlags: ['若反酸烧心每周超过 2 次、持续数周不缓解，或夜间反复痛醒，建议消化内科评估幽门螺杆菌或反流性食管炎。'],
        principleToAction: [
          {
            principle: '左侧卧让胃底低于贲门，把同一池胃酸“沉”在左侧储酸袋里，仅改变体位就能把反流暴露压低一半以上。',
            action: '刚吃完宵夜或略有泛酸必须休息时，优先左侧卧并将上半身垫高 15–20 cm，立竿见影减少酸液上涌。',
          },
          {
            principle: '小口温开水可以机械冲刷附着在食管下段的残余胃酸，并借重力重新送回胃内。',
            action: '感轻微泛酸时慢咽几口温水并咀嚼无糖口香糖（促唾液碳酸氢盐中和），比猛灌牛奶或浓茶更安全有效。',
          },
        ],
        commonMyths: [
          {
            myth: '“有点反酸不舒服，喝一大杯浓茶解腻，或者猛灌热牛奶中和胃酸。”',
            reality: '浓茶里的咖啡因会松弛 LES 阀门；而牛奶里的蛋白质与钙虽然短暂缓冲胃酸，随后却会强烈刺激胃泌素分泌，引发更猛烈的“反跳性产酸”。',
          },
        ],
      },
      acid_reflux: {
        badge: '警示 · 胃食管反流',
        title: 'LES 松弛叠加体位不利 · 胃酸反流灼伤食管',
        mechanismBrief: '高脂/饱餐或酒精咖啡因压低了 LES 张力，而平躺或右侧卧又使胃酸池直接顶在贲门口，高酸胃液逆流进入毫无黏液保护的食管下段。',
        symptoms: ['胸骨后烧灼感（烧心）、酸苦液体反流至咽喉或口腔', '平躺或弯腰时立刻加重，夜间易因呛咳、清嗓或胸闷惊醒'],
        possibleConditions: ['胃食管反流病（GERD） / 反流性食管炎', '宵夜过饱或饮酒后急性夜间反流'],
        temporaryActions: [
          '立刻起身坐直；若必须睡眠，马上翻为「左侧卧位」并用楔形枕整体抬高床头/上半身 15–20 cm（不是只垫高脖子）',
          '松开过紧的皮带与睡衣腰部，小口饮温水冲刷食管，可短暂咀嚼无糖口香糖促碱性唾液中和',
          '切忌继续进食夜宵、酒精、薄荷、巧克力或浓咖啡；反复发作者可咨询医生规范使用抗酸剂/海藻酸盐或抑酸药',
        ],
        redFlags: ['特别警惕：中老年人或有心血管风险者突发“胸骨后烧灼压榨感”并伴左肩背放射痛、大汗或气短，必须优先按心绞痛/心梗排查，切勿一律当作普通烧心！'],
        principleToAction: [
          {
            principle: '胃底在人体左侧：平躺/右侧卧让胃酸漫过贲门直接灌进食管，切换左侧卧则利用解剖高低差截断反流通道。',
            action: '夜间烧心惊醒时立刻由平躺/右侧卧转为左侧卧，并抬高整个上身斜面，同时今后睡前 3 小时严格禁食。',
          },
          {
            principle: '高脂肪食物延缓胃排空且促进胆囊收缩素释放，直接松弛 LES 括约肌；紧腰带则抬高腹内压把酸挤上去。',
            action: '反流高发期晚餐减油减量、戒掉睡前酒和巧克力，坐卧时松解腹部束缚。',
          },
        ],
        commonMyths: [
          {
            myth: '“半夜烧心反酸，喝一大杯热牛奶垫垫胃，再多垫两个枕头仰躺着睡就好。”',
            reality: '大杯牛奶会增加胃容量并触发反跳性胃酸分泌；只垫高颈部反而让腹部折叠增压、越垫越反酸！正确做法是整段抬高上半身并切换左侧卧。',
          },
          {
            myth: '“反酸是消化不良，喝点陈醋或浓柠檬水助消化。”',
            reality: '酸性饮品会直接灼伤已经充血受损的食管黏膜，让胸骨后烧灼痛雪上加霜。',
          },
        ],
      },
      nsaid_erosion: {
        badge: '警示 · 黏膜防线受损',
        title: '黏液-碳酸氢盐屏障崩塌 · 黏膜侵蚀高危',
        mechanismBrief: '空腹服用非甾体抗炎药（如布洛芬、阿司匹林）抑制 COX-1 与前列腺素合成，黏液保护层急剧变薄，强酸（pH ~1.5）与胃蛋白酶直接侵蚀胃上皮细胞。',
        symptoms: ['空腹或餐后上腹正中隐痛、灼痛或饥饿痛', '恶心、反胃、食欲下降，严重糜烂出血时可出现黑便或呕咖啡渣样物'],
        possibleConditions: ['NSAIDs 相关性急性胃黏膜病变 / 药物性胃炎', '幽门螺杆菌感染合并消化性溃疡前兆'],
        temporaryActions: [
          '立即暂停非必要的空腹 NSAIDs 止痛药（如确因发热/慢性病需用药，请咨询医生换用对胃刺激更小方案或评估联合护胃药）',
          '避免饮酒、浓咖啡与辛辣刺激食物；以温和少渣的温热食物适度垫胃中和游离酸',
          '密切观察随后 2–3 天大便颜色，确认无柏油样黑便或头晕乏力',
        ],
        redFlags: ['一旦出现呕血、呕咖啡色液体、解柏油样黑便、上腹突发刀割样剧痛或头晕冷汗，提示上消化道出血或穿孔，立即急诊！'],
        principleToAction: [
          {
            principle: 'NSAIDs 会同时从局部刺激与全身抑制前列腺素双路径削薄黏液防线，而空腹时胃腔没有食物缓冲，酸度最强。',
            action: '日常服用布洛芬、双氯芬酸或阿司匹林务必安排在餐后，避免叠加饮酒，也不要同时混吃多种含 NSAIDs 的感冒/止痛药。',
          },
          {
            principle: '黏膜破损后少量慢渗血经胃酸氧化会把大便染成发亮的柏油黑色（黑便），往往比腹痛更早提示出血。',
            action: '服止痛药期间养成观察大便颜色的习惯，发现异常黑便（排除吃猪血/铁剂/铋剂后）立刻就医。',
          },
        ],
        commonMyths: [
          {
            myth: '“发烧或痛经时，空腹吃布洛芬起效更快，或者叠加两种退烧/止痛药好得快。”',
            reality: '空腹吃 NSAIDs 等于在 pH 1.5 的强酸环境里当场扒掉胃的防酸盾，极易引发胃糜烂甚至急性出血；叠加同类止痛药更是成倍放大胃肾毒副作用。',
          },
        ],
      },
      combined_ulcer_risk: {
        badge: '高危 · 双重失守',
        title: '食管反流与胃黏膜侵蚀并存 · 溃疡出血高风险',
        mechanismBrief: '高酸负荷同时叠加 LES 失守与黏液防线崩塌：上端胃酸持续灼伤食管，下端胃壁失去前列腺素保护面临深度糜烂与溃疡风险。',
        symptoms: ['胸骨后剧烈烧灼感合并上腹持续啃咬样/灼烧样疼痛', '夜间痛醒或反酸呛醒，伴明显恶心、泛苦水、乏力'],
        possibleConditions: ['重度反流性食管炎合并药物性/幽门螺杆菌相关消化性溃疡', '急性出血性糜烂性胃炎高危状态'],
        temporaryActions: [
          '立刻停用一切非必需的 NSAIDs 止痛药、酒精、烟草与咖啡因饮品',
          '保持坐直或左侧卧抬高上半身，以少量温水与温和流质过渡，切勿再暴食或硬扛',
          '尽快前往消化内科规范就诊，必要时完善幽门螺杆菌检测或胃镜明确黏膜损伤深度',
        ],
        redFlags: ['出现呕血/咖啡渣样呕吐物、柏油样黑便、突发全腹板状剧痛、头晕眼前发黑或胸痛放射至左臂，必须即刻急诊！'],
        principleToAction: [
          {
            principle: '当“黏液防线塌陷 + LES 松弛 + 强酸持续冲击”三者重叠时，单靠扛痛无法让黏膜在强酸环境下自愈。',
            action: '立刻撤掉全部伤胃诱因（NSAIDs/酒/熬夜宵夜），短期借左侧卧与抬高上身减负，并及时就医规范评估抑酸与护膜治疗。',
          },
        ],
        commonMyths: [
          {
            myth: '“老胃病痛一痛忍过去就好，拿点止痛片把胃痛压下去。”',
            reality: '拿布洛芬/去痛片等 NSAIDs 止“胃痛”是极其危险的火上浇油——痛觉暂时被麻痹，胃黏膜却在悄无声息地加深溃疡甚至穿孔出血！',
          },
        ],
      },
    },
    heartStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '瓣膜节律与冠脉供需处于正常稳态',
        mechanismBrief: '静息心率约 72 bpm 留出充裕的 67% 舒张期供血窗口，冠脉管腔通畅，心肌供氧量留有充足储备。',
        symptoms: ['静息脉搏平稳有力（60–100 次/分），快走或爬楼无胸骨后闷痛', '日常上臂血压稳定在 < 120/80 mmHg 理想区间'],
        possibleConditions: ['健康心血管静息状态'],
        temporaryActions: [
          '保持每周累计 150 分钟中等强度有氧运动，增强心肌泵血效率与冠脉微循环储备',
          '定期关注血压、空腹血糖与低密度脂蛋白胆固醇（LDL-C），戒烟限酒',
        ],
        redFlags: ['首次出现活动后胸骨后压榨闷痛、莫名心悸黑矇或静息血压反复 ≥ 140/90 mmHg，应尽早心内科评估。'],
        principleToAction: [
          {
            principle: '冠脉内皮长期暴露在高压血流冲击、烟草毒素与高 LDL-C 环境下才会逐步沉积脂质斑块。',
            action: '在尚无症状的黄金期把控盐、控脂、戒烟与规律有氧落到日常，是性价比最高的护心投入。',
          },
        ],
        commonMyths: [
          {
            myth: '“每年心电图正常、平时也不胸痛，说明冠状动脉里肯定没有斑块。”',
            reality: '静息心电图对 < 70% 的未发作冠脉斑块常呈完全正常；血脂（LDL-C）、血压与血糖才是提前十几年预警斑块风险的关键指标。',
          },
        ],
      },
      tachycardia_strain: {
        badge: '注意 · 舒张期压缩',
        title: '心动过速负荷 · 冠脉舒张灌注窗口收窄',
        mechanismBrief: '心率明显偏快导致每次心动周期中的舒张期比例大幅缩水，心肌耗氧成倍增加而冠脉灌注时间被挤压。',
        symptoms: ['明显心慌、自觉心跳又快又重、轻微气短或头晕乏力', '熬夜、过量咖啡因、发热或情绪紧张后更易出现'],
        possibleConditions: ['窦性心动过速（应激、咖啡因、脱水、贫血、甲亢）', '阵发性室上性心动过速或房颤初发'],
        temporaryActions: [
          '立刻停止体力活动并坐下或半卧休息，暂停浓咖啡、功能饮料与酒精',
          '尝试缓慢深长呼吸（吸气 4 秒、呼气 6 秒）激活迷走神经帮助平稳心率，同时测血压与脉搏',
          '若因发热或腹泻脱水引起，先适量补充温水或口服补液盐',
        ],
        redFlags: ['静息心率持续 > 130–150 次/分、伴随胸痛、眼前发黑、冷汗或呼吸困难，立即前往医院急诊行心电图检查。'],
        principleToAction: [
          {
            principle: '心率越快，舒张期压缩得比收缩期剧烈得多——把心率降下来能同时做到“降耗氧 + 拓宽冠脉灌注窗”。',
            action: '突发心慌时先静坐停止一切刺激源，用慢呼气调节自主神经，并记录持续时间与心率数值供医生判断。',
          },
        ],
        commonMyths: [
          {
            myth: '“心慌跳得快肯定是缺乏锻炼，去跑两圈顺顺气就好了。”',
            reality: '在不明原因心动过速时强行运动会进一步压缩舒张期、诱发恶性心律失常或晕厥；应先静坐评估并查清诱因。',
          },
        ],
      },
      hypertensive_overload: {
        badge: '注意 · 高压后负荷',
        title: '动脉高压后负荷 · 左心室做功与耗氧攀升',
        mechanismBrief: '收缩压显著升高迫使左心室克服更大阻力射血，心肌耗氧（HR × SBP）大幅上扬，长期将诱发左室肥厚与动脉内皮损伤。',
        symptoms: ['早期多无明显痛感，偶见后脑勺发紧、头胀、耳鸣或劳累后心悸', '长期失控会悄悄加速冠脉斑块形成与心肾损伤'],
        possibleConditions: ['原发性高血压未达标 / 情绪或高盐诱发的血压波动', '高血压性心脏负荷早期'],
        temporaryActions: [
          '在安静环境中靠背静坐 5 分钟后规范复测上臂血压，避免刚运动完或憋尿时测血压',
          '当下减少情绪激动与体力负荷，严格控制当日钠盐、浓茶与熬夜',
          '已确诊高血压者切勿自行随意停药或临时加倍猛吞降压药，带血压记录复诊微调方案',
        ],
        redFlags: ['血压 ≥ 180/120 mmHg 且伴剧烈头痛、胸痛、视物模糊、说话不清或肢体无力，属于高血压急症，立即拨打 120。'],
        principleToAction: [
          {
            principle: '心肌耗氧直接正比于 HR × SBP；把过高的收缩压稳步拉回目标区间，可显著减轻左心室壁张力与耗氧。',
            action: '建立早晚规范家庭血压记录，配合低钠饮食与规律遵医嘱用药，避免血压大起大落。',
          },
        ],
        commonMyths: [
          {
            myth: '“血压高一点只要头不晕就不用管，等晕了再吃两片降压药压下去。”',
            reality: '血管内皮和左心室的机械磨损是静默累积的；临时猛降压反而可能让舒张压骤降导致脑或冠脉低灌注，必须平稳长期管理。',
          },
        ],
      },
      exertional_angina: {
        badge: '警示 · 劳力性缺血',
        title: '冠脉储备耗竭 · 劳力性心肌缺血（心绞痛）',
        mechanismBrief: '冠脉存在中重度斑块狭窄，静息尚能代偿，但心率与血压上升后心肌耗氧冲破泊肃叶血流天花板，下游心肌进入缺氧预警。',
        symptoms: ['活动、上楼、饱餐或迎冷风时出现胸骨后或心前区巴掌大小的压榨、闷紧或窒息感', '可向左肩、左臂内侧、下颌或上腹放射，通常停止活动休息 3–5 分钟后逐渐缓解'],
        possibleConditions: ['稳定性劳力型心绞痛（冠状动脉粥样硬化性心脏病）', '微血管性心绞痛或严重贫血合并冠脉狭窄'],
        temporaryActions: [
          '第一时间原地停下所有活动并安静坐下（切忌继续步行“走通它”），解开领口保持呼吸平缓',
          '若医生既往明确开具过硝酸甘油，须先确认自己未头晕且坐卧位、收缩压不低（≥ 90 mmHg）且 24–48 小时内未服西地那非类药物后，才可按医嘱舌下含服',
          '若休息 5–10 分钟仍未完全缓解，或发作越来越频繁/轻微活动即痛，须直接按急症就医排查',
        ],
        redFlags: ['胸闷压榨感在休息状态下发作、持续超过 15 分钟不缓解，或伴随冷汗淋漓、恶心呕吐、濒死感，高度警惕急性心梗，立即拨打 120！'],
        principleToAction: [
          {
            principle: '劳力性心绞痛的本质是“耗氧暂时超过狭窄冠脉的最大供氧”——停下活动能让 HR 和 SBP 在几分钟内回落，迅速把需求拉回供氧线下方。',
            action: '发作时立刻原地静坐止动；冬季出门护好口鼻防冷空气诱发冠脉痉挛，并尽早至心内科评估冠脉影像与规范用药。',
          },
        ],
        commonMyths: [
          {
            myth: '“胸口发闷发紧，猛拍打胳膊肘内侧或忍着走几步就能把血管‘拍通’。”',
            reality: '拍打肘窝无法溶解冠脉里的动脉硬化斑块，反而可能因疼痛刺激交感神经拉高心率与血压，直接加重心肌缺血甚至诱发斑块破裂！',
          },
          {
            myth: '“只要胸口痛，不管血压高低、也不管吃过什么药，赶紧先含几片硝酸甘油。”',
            reality: '硝酸甘油强力扩张血管会拉低血压，若本身低血压、下壁/右室心梗或近期服过 PDE5 抑制剂（如西地那非），盲目含服可致致命性休克！',
          },
        ],
      },
      acute_ischemia: {
        badge: '高危 · 急性缺血',
        title: '冠脉血流断崖受阻 · 急性心肌梗死高危警报',
        mechanismBrief: '冠脉高度狭窄或斑块破裂并发血栓，供需比值跌破危急阈值，下游心肌正面临不可逆缺血坏死与恶性心律失常风险。',
        symptoms: ['胸骨后剧烈、持续的压榨感、憋闷感或濒死感（常持续 > 15 分钟且休息无法缓解）', '常伴全身大汗湿透、面色苍白、恶心呕吐、呼吸困难，部分人表现为剧烈牙痛、背痛或上腹痛'],
        possibleConditions: ['急性心肌梗死（STEMI / NSTEMI）', '不稳定型心绞痛 / 急性冠脉综合征（ACS）'],
        temporaryActions: [
          '黄金铁律：立刻拨打急救电话（120），明确告知“疑似急性心梗”，绝对不要自行步行、骑车或开车去医院！',
          '让患者原地安静半卧或平躺，绝对制动以压低每一分心肌耗氧，松开衣领保持通风并提前打开家门方便急救人员进入',
          '切勿在未测量血压、无专业指导下盲目连含硝酸甘油或强行灌水；等待急救车期间密切观察意识与呼吸，如发生心跳骤停立即开始胸外按压（CPR）并使用 AED',
        ],
        redFlags: ['时间就是心肌！持续胸痛/大汗 > 15 分钟即属最高优先级急症，务必搭乘配备除颤仪的 120 急救车直奔具备急诊介入（胸痛中心）资质的医院。'],
        principleToAction: [
          {
            principle: '急性冠脉闭塞后心肌细胞按分钟成片坏死，且最致命的是途中突发室颤——只有配备除颤仪与溶栓/介入绿道的 120 才能保命。',
            action: '原地静卧减少耗氧 + 立刻呼叫 120 走胸痛中心绿色通道，切忌犹豫观望、拍打偏方或自行驾车就医。',
          },
        ],
        commonMyths: [
          {
            myth: '“大半夜胸痛冒冷汗，先忍到天亮看看，或者自己开车去医院比等 120 快。”',
            reality: '急性心梗最易在发病早期突发室颤猝死：硬忍到天亮会错失心肌再灌注黄金窗，自己开车更可能在半路晕厥酿成双重悲剧，必须第一时间呼叫 120！',
          },
        ],
      },
    },
    skinStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '下丘脑调定点与体表热平衡处于正常稳态',
        mechanismBrief: '核心体温与 37.0°C 调定点重合，真皮毛细血管适度舒张，静息产热与干热+不显性蒸发散热刚好抵消。',
        symptoms: ['体温稳定在 36.2–37.2°C，皮肤温润干爽，既无畏寒也无异常大汗', '精力与意识清晰平稳'],
        possibleConditions: ['健康热平衡稳态'],
        temporaryActions: [
          '根据环境温湿度合理增减透气衣物，高温高湿天气提前关注体感温度与补水',
          '日常运动后循序降温并补足含少量电解质的水分',
        ],
        redFlags: ['无故持续高热 > 3 天、或高温暴露后体温急升伴头晕神志改变，应及时评估排查原因。'],
        principleToAction: [
          {
            principle: '体表 70% 以上散热依赖皮肤血流辐射对流与汗液蒸发，衣物是否透气直接决定散热上限。',
            action: '闷热天气穿浅色宽松速干衣物，在口渴之前分次饮水，提前留出热平衡安全余量。',
          },
        ],
        commonMyths: [
          {
            myth: '“正常体温必须严格等于 37.0°C，37.2°C 就是发低烧了。”',
            reality: '健康人体温受昼夜节律、运动和进食影响，在 36.0–37.3°C 间自然波动（下午略高于清晨），单次 37.2°C 且无不适属正常生理波动。',
          },
        ],
      },
      fever_rising_chill: {
        badge: '发热 · 寒战升温期',
        title: '调定点被上调 · 血管收缩寒战产热中',
        mechanismBrief: '感染等致热原把下丘脑调定点上调至 39°C 附近，此时核心体温滞后于设定值，大脑发出“太冷”警报：真皮血管强烈收缩、手脚冰凉、立毛肌竖起并寒战产热。',
        symptoms: ['明显怕冷、打寒战、起鸡皮疙瘩、手脚末梢冰凉发白，但腋温/耳温正在迅速攀升', '常伴全身肌肉酸痛、乏力或头痛'],
        possibleConditions: ['病毒或细菌感染早期（流感、肺炎、急性胃肠炎、尿路感染等）', '免疫接种后一过性发热反应'],
        temporaryActions: [
          '寒战明显时可适当盖一条轻薄被毯保暖、喝温水以减轻寒战耗力与不适，但切忌里三层外三层死捂发汗',
          '持续监测体温与精神状态；若体温持续攀升 ≥ 38.5°C 且明显不适，可遵说明书规范使用单成分退热药（如对乙酰氨基酚或布洛芬）把调定点重新拨回正常',
          '切勿在寒战期用冰水猛浇或酒精擦身（皮肤冷刺激会加重血管收缩与寒战）',
        ],
        redFlags: ['持续高热 > 39.5°C 退热效果差、伴颈项强直、剧烈头痛呕吐、呼吸急促、意识淡漠、皮疹出血点，或 3 个月以下婴儿发热，须立即就医！'],
        principleToAction: [
          {
            principle: '寒战期手脚冰凉不是“真的受冻”，而是核心体温正在追赶被上调的 39°C 调定点——退烧药通过抑制中枢前列腺素把调定点拨回 37°C 才是治本。',
            action: '适度轻暖缓解发抖、足量补温水，待手脚转热进入出汗退热期后立即撤掉盖被帮身体散热。',
          },
        ],
        commonMyths: [
          {
            myth: '“发烧发冷时裹两床厚棉被‘捂出一身大汗’，烧就自然退了！”',
            reality: '捂被子根本降不了下丘脑调定点，只会堵死皮肤散热通道把核心体温推向 40°C+，在儿童和老人身上极易诱发高热惊厥或致命的“捂热综合征”！',
          },
          {
            myth: '“用高度白酒或医用酒精全身擦浴退烧最快。”',
            reality: '酒精挥发虽带走表面热量，却会经扩张毛细血管或呼吸道迅速吸收引发酒精中毒（尤其对儿童极危险），且剧烈冰冷刺激反而诱发寒战升温。',
          },
        ],
      },
      fever_defervescence: {
        badge: '发热 · 退热散热期',
        title: '调定点回落 · 血管扩张出汗散热中',
        mechanismBrief: '下丘脑调定点已开始回落至正常附近，此时核心体温高于设定值，皮肤毛细血管充分扩张泛红、汗腺大量泌汗，正高效把多余热量排出体外。',
        symptoms: ['全身发热发烫、面色潮红、手脚温暖并开始大量出汗', '随着汗液蒸发，体温逐步回落、酸痛不适随之减轻'],
        possibleConditions: ['退热药起效后或感染发热自然退热期'],
        temporaryActions: [
          '立刻减少盖被与厚重衣物，保持室温舒适（约 24–26°C）与空气流通，让汗液顺利蒸发降温',
          '用温湿毛巾轻拭额头、颈部、腋窝与腹股沟，及时擦干大汗并更换干爽透气棉衣防着凉',
          '大汗会丢失大量水分与钠钾：分次饮用温白开水或口服补液盐（ORS）防脱水乏力',
        ],
        redFlags: ['大汗后若出现极度虚弱、头晕眼前发黑（脱水低血压）、尿量锐减，或高热反复超过 3 天未缓解，应及时就医。'],
        principleToAction: [
          {
            principle: '退热期散热全靠真皮扩血管与汗液蒸发，此时每减少一层闷热包裹、多一份干爽空气对流，体温回落就越平顺。',
            action: '果断撤掉厚被、换干爽衣服并用温水擦拭协助蒸发，同时把出汗丢掉的水和电解质补回来。',
          },
        ],
        commonMyths: [
          {
            myth: '“发烧退热期绝对不能开空调或脱衣，吹一点风就会落病根。”',
            reality: '闷热密闭环境会直接卡死汗液蒸发散热；只要不让冷风直吹湿透的身体，把室温调在舒适的 24–26°C 反而让退热更安全舒适。',
          },
        ],
      },
      heat_exhaustion: {
        badge: '警示 · 热负荷失衡',
        title: '湿热散热受阻 · 先兆中暑 / 热衰竭倾向',
        mechanismBrief: '下丘脑调定点仍在正常 37.0°C，但高气温压低干热散失、高湿度又大幅削弱汗液蒸发，皮肤拼命出汗却散不掉热量，血容量随大汗不断流失。',
        symptoms: ['大汗淋漓但依然觉得闷热难耐、面色潮红或渐转苍白', '头昏眼花、口渴乏力、恶心、注意力不集中或小腿肌肉痉挛（热痉挛）'],
        possibleConditions: ['先兆中暑 / 轻症中暑（热衰竭）', '高温高湿户外作业或闷热环境剧烈运动'],
        temporaryActions: [
          '立即停止户外活动或劳动，迅速转移到空调房或阴凉通风处，解开领口与紧身衣物',
          '主动制造蒸发散热：用凉湿毛巾冷敷颈侧、腋下与腹股沟，同时用风扇/扇子持续吹风加速体表水汽蒸发',
          '意识清醒者分次小口饮用凉的淡盐水或口服补液盐（ORS），切勿一次性猛灌冰水或含酒精/高咖啡因饮料',
        ],
        redFlags: ['降温休息 30 分钟后头晕呕吐仍不缓解、体温持续攀升 ≥ 39.5°C，或开始出现烦躁、口齿不清、步态不稳，提示正向热射病恶化，立即急救！'],
        principleToAction: [
          {
            principle: '高湿闷热时空气已经吸不动水汽，“光出汗不蒸发”只会白白脱水；把人移入低湿凉风环境能立刻重启蒸发散热曲线。',
            action: '迅速转入空调/阴凉处 + 凉水喷洒体表配合持续吹风 + 补含钠钾电解质水，三管齐下逆转热失衡。',
          },
        ],
        commonMyths: [
          {
            myth: '“中暑发烧到 39°C，赶紧吃一颗布洛芬或泰诺退烧药降降温！”',
            reality: '中暑时下丘脑调定点本来就在 37.0°C，退烧药对中暑毫无降温作用！而且脱水状态下吃布洛芬极易直接触发急性肾损伤和胃黏膜出血。',
          },
        ],
      },
      heatstroke_alert: {
        badge: '高危 · 热射病警报',
        title: '蒸发散热彻底崩溃 · 核心高温危及中枢器官',
        mechanismBrief: '调定点正常（37.0°C）但高温高湿使干热与蒸发散热双双失灵，产热持续压过散热，核心体温冲破 40°C，正引发脑水肿、凝血障碍与多器官热损伤。',
        symptoms: ['核心体温常 ≥ 40°C，皮肤灼热发红（劳力型仍可大汗淋漓，经典型则可干热无汗）', '最关键的红旗标志：中枢神经障碍——胡言乱语、极度烦躁、抽搐、意识模糊甚至昏迷'],
        possibleConditions: ['热射病（重症中暑——劳力型或经典型）'],
        temporaryActions: [
          '最高级别急症：立即拨打 120，同时牢记救命铁律——“先迅速物理降温，再转运”！',
          '立刻脱去外衣移至阴凉处，尽一切可能快速大面积强力降温：冷水持续淋身/冷水浸浴（护住口鼻）、或用冰袋/冰水浸湿的毛巾包裹颈部、腋窝、腹股沟并配合强力风扇猛吹，争取 30 分钟内把核心体温拉至 39°C 以下',
          '若患者已意识模糊或呕吐，严禁往嘴里灌水或喂任何“防暑药/退烧药”，将其侧卧防窒息直至急救接管',
        ],
        redFlags: ['高热合并任何意识改变、抽搐或晕厥即高度疑似热射病，死亡率与高温持续分钟数直接挂钩，现场每一秒强力物理降温都在抢救大脑与器官！'],
        principleToAction: [
          {
            principle: '热射病是纯粹的“热力学过载”：在 40.5°C+ 下细胞膜与凝血系统迅速崩溃，退烧药完全无效，唯有强力物理导热/蒸发才能瞬间拽低核心体温。',
            action: '边打 120 边立刻用大量凉水/冰水擦淋全身加大风吹，切忌等待救护车干等或喂退烧药耽误黄金 30 分钟。',
          },
        ],
        commonMyths: [
          {
            myth: '“只要还在出汗就一定不是热射病；或者吃颗布洛芬/藿香正气水就能扛过去。”',
            reality: '劳力型热射病（如高温跑步、军训、户外劳动）患者往往全程大汗淋漓！只要核心高热伴意识模糊/昏倒就是热射病，退烧药无效且有害，必须立即强力冷水物理降温并送急救。',
          },
        ],
      },
      hypothermia_risk: {
        badge: '警示 · 低体温风险',
        title: '核心体温跌破 36°C · 产热不足与失温倾向',
        mechanismBrief: '寒冷暴露或热量散失过快超过了血管收缩与寒战产热代偿，核心体温持续下滑，代谢与神经传导速度开始减慢。',
        symptoms: ['剧烈颤抖、皮肤冰冷苍白或口唇发绀、手指僵硬不灵活', '进展期反常出现寒战减弱消失、反应迟钝、口齿不清、极度嗜睡（重度失温危险信号）'],
        possibleConditions: ['寒冷潮湿环境暴露 / 户外失温', '高龄体弱散热过快或低血糖/醉酒合并冷暴露'],
        temporaryActions: [
          '立即脱离寒冷大风环境，迅速脱掉潮湿衣物换上干燥保暖衣物，特别护住头部、颈部与躯干核心区',
          '采用温和渐进复温（裹保温毯、在腋窝/胸腹隔衣放置温热暖水袋），意识清醒时可小口喝温热含糖饮品补充热量',
          '切勿直接用滚烫热水浸泡四肢、猛烈揉搓冰冷皮肤或饮酒“暖身”',
        ],
        redFlags: ['若寒战突然停止、意识模糊、言语含糊或核心体温 < 35°C，属于重度失温急症，动作须轻柔防诱发心律失常并立即拨打 120！'],
        principleToAction: [
          {
            principle: '潮湿衣物导热率是干燥空气的 20 倍以上，且酒精会强行扩张体表血管把残余核心热量白白放掉。',
            action: '先避风脱湿衣保暖核心躯干，清醒时补温糖水提供产热燃料，严禁喝酒暖身或揉搓冻伤四肢。',
          },
        ],
        commonMyths: [
          {
            myth: '“冻得发抖快失温了，喝两口高度白酒暖暖身子，再拿热水泡手泡脚最舒服。”',
            reality: '酒精扩张皮肤血管只会制造“假暖”同时加速核心热量流失；而直接热水泡四肢会把冰冷外周血瞬间冲回心脏，引发危险的“复温后降”与室颤！',
          },
        ],
      },
    },
    earStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '半规管洁净 · 前庭平衡处于正常稳态',
        mechanismBrief: '碳酸钙耳石稳固黏附于椭圆囊耳石膜上，后半规管内淋巴清澈无异物，壶腹嵴帽仅随真实头部转动产生准确信号。',
        symptoms: ['翻身、低头、仰望均无视物旋转或恶心感', '步态稳健，视线在转头时清晰锁定目标'],
        possibleConditions: ['健康内耳前庭稳态'],
        temporaryActions: [
          '保持规律睡眠、适度补充维生素 D 与钙质，避免长期熬夜过劳与突发剧烈甩头',
          '中老年人夜间起床遵循“慢坐 30 秒再站立”的习惯，兼顾前庭适应与防跌倒',
        ],
        redFlags: ['任何突发持续性剧烈眩晕合并吐字不清、看东西重影、面部歪斜或单侧手脚麻木无力，必须按脑卒中急救处理。'],
        principleToAction: [
          {
            principle: '耳石本质是附着在凝胶膜上的碳酸钙微晶，骨质代谢异常、长期缺觉和头部外伤都会降低黏附稳定性。',
            action: '维持良好作息、防骨质疏松与头外伤，是预防中老年反复耳石脱落的基础功。',
          },
        ],
        commonMyths: [
          {
            myth: '“只要头晕就是脑供血不足或颈椎病，拍个颈椎片、输两天活血液就行。”',
            reality: '临床上最常见的“天旋地转式眩晕”其实是内耳耳石症（BPPV），与颈椎骨刺无关，靠精准体位检查与手法复位往往几分钟见效。',
          },
        ],
      },
      otolith_dislodged_rest: {
        badge: '代偿 · 管内静息',
        title: '后半规管已有脱落耳石 · 头位静止暂不发作',
        mechanismBrief: '耳石已掉入后半规管但当前头位保持静止，结晶沉在管腔低处不再拖拽内淋巴，壶腹嵴帽回到中立位，因此此刻几乎不晕。',
        symptoms: ['保持头正坐直时仅感轻微头重脚轻或完全无不适', '一旦快速躺平、翻身、低头系鞋带或仰头取物，会瞬间触发剧烈旋转感'],
        possibleConditions: ['后半规管耳石症（BPPV）发作间歇期'],
        temporaryActions: [
          '在完成专业检查复位前，动作放慢：避免快速仰头、急转身或独自登高/驾驶',
          '夜间睡觉可暂时垫高枕头并避开容易诱发眩晕的一侧卧位',
          '尽快预约耳鼻喉科或神经内科眩晕门诊，通过 Dix-Hallpike 试验确认左右侧并规范复位',
        ],
        redFlags: ['若静止不动时眩晕依然持续数小时不减，或伴耳鸣耳聋、剧烈头痛、复视、说话含糊、走路像踩棉花偏倒，切勿当作普通耳石症，立即急诊！'],
        principleToAction: [
          {
            principle: '耳石只有在“随重力沿管道滑动”的那几十秒里才会拉弯嵴帽致晕；只要头部保持平稳，内淋巴就不动。',
            action: '就医前放慢一切起身和转头动作防二次跌倒，并预约门诊行精准定位复位，彻底把耳石请回椭圆囊。',
          },
        ],
        commonMyths: [
          {
            myth: '“既然坐着不晕，就自己在家使劲左右狂甩头，把耳石甩回去。”',
            reality: '不知道是左耳还是右耳、也不知道掉进哪根半规管时盲目猛甩头，不仅无法复位，反而可能把耳石甩进更难处理的外半规管，或伤及颈椎血管！',
          },
        ],
      },
      bppv_acute_attack: {
        badge: '警示 · 急性体位眩晕',
        title: '耳石顺重力滚落 · 急性 BPPV 假旋转发作',
        mechanismBrief: '躺倒或快速翻身令后半规管耳石迅速下滑，拖拽内淋巴压弯壶腹嵴帽，向大脑发出强烈假角速度信号，触发剧烈天旋地转与短暂眼震。',
        symptoms: ['翻身或躺下后潜伏 2–5 秒突然爆发剧烈天旋地转（视物旋转），常伴恶心、冷汗', '关键特征：保持头位不动后，剧烈旋转通常在 20–45 秒（< 1 分钟）内自行平息，且无耳鸣耳聋或肢体偏瘫'],
        possibleConditions: ['良性阵发性位置性眩晕（后半规管 BPPV 急性发作）', '鉴别要点：须严格排除小脑/脑干卒中（中枢性眩晕）与前庭神经炎'],
        temporaryActions: [
          '立刻扶住床沿或坐稳，闭眼或凝视固定一点并保持头部完全静止 1 分钟，等待耳石落底后旋转自然消退',
          '立刻做「BE FAST」快速中枢红旗自查：平衡丧失无法站立（B）、复视/视物缺损（E）、口角歪斜（F）、单侧手脚无力（A）、说话大舌头（S）——有任何一项即刻拨打 120（T）！',
          '若确无中枢红旗且旋转 1 分钟内消退，待恶心平复后由家人陪同至耳鼻喉/神经内科行规范定位与 Epley 手法复位',
        ],
        redFlags: ['【中风鉴别红旗 · BE FAST】持续超过数分钟甚至数小时不缓解的眩晕，或合并复视、言语不清、吞咽呛咳、面瘫、单侧肢体麻木无力、无法独立坐稳或剧烈后枕头痛，高度警惕后循环脑卒中，立即拨打 120！'],
        principleToAction: [
          {
            principle: '耳石滚到管底只需几十秒——猛然挣扎坐起或乱转头只会让结晶来回冲刷嵴帽，把 30 秒的发作拖成持续呕吐。',
            action: '发作瞬间立刻稳住身体静止 60 秒，先核对 BE FAST 排除中风，再安排专业手法复位。',
          },
          {
            principle: '耳石是无机碳酸钙晶体，输液活血药既进不去内淋巴腔也融化不了结晶。',
            action: '不要迷信“输液通血管”拖延，规范的体位定位 + Epley 重力复位才是国际指南一线首选。',
          },
        ],
        commonMyths: [
          {
            myth: '“翻身天旋地转一定是脑血管堵了，赶紧去诊所挂几天活血化瘀吊瓶把耳石融化掉。”',
            reality: '静脉活血输液无法溶解内耳耳石，对 BPPV 毫无根治作用；而若是真正的脑干/小脑中风，拖延输偏方液更会错失黄金溶栓取栓时间窗！',
          },
          {
            myth: '“只要头晕恶心就都当耳石症忍一忍，等它自己好。”',
            reality: '后循环脑梗死早期也常以突发眩晕恶心起病——一旦出现持续不缓解、看重影、说话含糊或站立偏倒，绝不是耳石症，必须立刻急诊！',
          },
        ],
      },
      epley_maneuver_active: {
        badge: '复位中 · 重力引导',
        title: 'Epley 手法复位进行中 · 耳石沿管弧推进',
        mechanismBrief: '按序转动头位让重力牵引耳石团块从后半规管低点爬向总脚方向；推进过程中出现短暂、渐弱的轻中度眩晕属于耳石正在正确移动的预期物理反应。',
        symptoms: ['转换到第 ①–③ 步后的前 10–30 秒可出现短暂、逐级减弱的旋转感', '每步静止维持 30–60 秒后，眩晕感即随耳石暂稳而回落'],
        possibleConditions: ['后半规管 BPPV 规范 Epley 手法复位过程'],
        temporaryActions: [
          '严格遵循每一步骤“动作平稳、到位后静候 30–60 秒（至少待眩晕完全消失后再多等 15 秒）”的节奏，切勿操之过急',
          '确保已在医生或规范评估下明确患侧（左耳或右耳）；若复位中出现颈部剧痛、黑矇或肢体麻木，立即停止并就医',
          '有严重颈椎病、颈动脉重度狭窄或视网膜脱离病史者，务必在专科医生监护下进行改良复位',
        ],
        redFlags: ['操作中若出现持续不退的剧烈眩晕、视物重影、言语障碍、剧烈颈痛或意识不清，立即停止操作并急诊评估。'],
        principleToAction: [
          {
            principle: '耳石颗粒在黏滞内淋巴中沉降需要 15–30 秒——转得太快没等结晶滑过弯道，耳石就会原地滑回起点导致复位失败。',
            action: '每一步转到位后耐心静等至少 30 秒，让重力稳稳把整簇结晶送过总脚顶点。',
          },
        ],
        commonMyths: [
          {
            myth: '“做手法复位时只要一觉得有点晕，说明做错了赶紧立刻爬起来。”',
            reality: '第 ①–③ 步出现短暂且逐渐减轻的眩晕，恰恰说明耳石正在按重力方向移动推进；关键是先确认患侧正确、每步稳住 30 秒再进下一步。',
          },
        ],
      },
      epley_cleared: {
        badge: '归位 · 复位成功',
        title: '耳石已通过总脚落回椭圆囊 · 眩晕解除',
        mechanismBrief: '完成第 ④ 步缓慢坐起后，脱落耳石已离开后半规管落回宽敞的椭圆囊内（随后由暗细胞逐步吸收），壶腹嵴帽恢复平直，体位诱发旋转终止。',
        symptoms: ['缓慢坐起后不再出现剧烈天旋地转，仅少数人 1–2 天内残留轻微“踩棉花感”或头晕晃动感（残余头晕）', '日常转头与行走逐步恢复平稳'],
        possibleConditions: ['BPPV 手法复位成功（耳石归位）'],
        temporaryActions: [
          '坐起后先在床边静坐 2–3 分钟防一过性失衡跌倒，当天避免猛然低头、剧烈仰头或剧烈跳跃运动',
          '若 1–2 天内仍有轻微头沉/发飘（非剧烈旋转），多为前庭中枢重新校准期的残余头晕，保持温和日常散步有助于加速代偿',
          '若数日后翻身再次出现经典短暂天旋地转，可复诊复核是否需要二次巩固复位',
        ],
        redFlags: ['复位后若新出现持续不缓解的眩晕、复视、听力骤降或行走明显向一侧倾倒，需及时复诊排除其他前庭或中枢问题。'],
        principleToAction: [
          {
            principle: '耳石刚落回椭圆囊时尚未完全重新黏固或吸收，短时间内剧烈颠簸甩头可能令其再次滑入管口。',
            action: '复位后当天动作轻缓、避免猛烈仰头翻滚，同时无需整周僵硬卧床不动（适度平稳活动反而助前庭再校准）。',
          },
        ],
        commonMyths: [
          {
            myth: '“复位成功回家后还有点轻微发飘，说明没治好或者落下了脑梗后遗症。”',
            reality: '约三成患者在耳石彻底归位后会有几天轻微非旋转性发飘（残余头晕），与大脑前庭适应重置有关，只要不再出现体位性天旋地转，通常很快自行恢复。',
          },
        ],
      },
    },
    eyeStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '房水生成与小梁网外流处于正常稳态',
        mechanismBrief: '前房角宽敞开放，睫状体分泌的房水经小梁网顺畅回流静脉，眼内压维持在 10–21 mmHg 安全区间，视神经无压迫负荷。',
        symptoms: ['视物清晰无雾感，看灯光周围无彩虹光圈', '眼球触感柔软有弹性，无胀痛或同侧头痛'],
        possibleConditions: ['健康眼压稳态（含正常宽角在暗室下的安全状态）'],
        temporaryActions: [
          '夜间看电子屏幕保持柔和环境背景光，遵循 20-20-20 护眼节律减少视疲劳',
          '40 岁以上或有青光眼家族史者，建议每年体检做一次眼压与眼底/前房深度评估',
        ],
        redFlags: ['任何突发单侧眼胀剧痛、雾视虹视、伴同侧头痛或恶心呕吐，必须连夜至眼科急诊测眼压。'],
        principleToAction: [
          {
            principle: '开灯保持适度背景亮度能维持瞳孔处于生理中等偏小直径，让周边虹膜舒展、远离小梁网排水口。',
            action: '睡前刷手机不要关掉所有灯，留一盏柔和床头灯，既护眼又消除浅前房人群的暗室诱因。',
          },
        ],
        commonMyths: [
          {
            myth: '“只有年轻人长时间看手机才会青光眼，中老年人不玩手机就不会眼压高。”',
            reality: '随年龄增长晶状体逐渐变厚前移，中老年远视与浅前房人群才是最易在暗处（看电影、关灯看电视或情绪激动）突发急性闭角型青光眼的高危群体！',
          },
        ],
      },
      narrow_angle_watch: {
        badge: '注意 · 浅前房风险',
        title: '解剖性窄房角 · 暗室散瞳高危人群',
        mechanismBrief: '基础前房角偏窄（≤ 20°），目前光照充足或眼压尚在临界边缘，但一旦进入暗环境散瞳或误用散瞳/抗胆碱药物，排水口极易被虹膜贴闭。',
        symptoms: ['平时白天往往无明显不适，偶在傍晚或看电影后感轻微眼胀、鼻根酸胀', '眼压可能处于正常高值（18–23 mmHg）'],
        possibleConditions: ['原发性房角关闭嫌疑（PACS）/ 先天浅前房 / 远视眼或膨胀期白内障'],
        temporaryActions: [
          '避免长时间在黑暗环境低头玩手机、关灯看电视或长时间暗室用眼',
          '就医开药前主动告知医生自己有“浅前房/青光眼风险”，谨慎使用含散瞳/抗胆碱成分的感冒药、止咳药或胃肠解痉药',
          '建议至眼科做房角镜或前节 OCT 评估，必要时医生可通过门诊无痛激光虹膜周切术（LPI）提前建立安全溢流孔',
        ],
        redFlags: ['若傍晚或暗处出现一过性雾视、看灯光出现彩虹光圈（虹视）并伴眉弓胀痛，提示小发作先兆，尽快眼科就诊。'],
        principleToAction: [
          {
            principle: '窄房角就像门缝本就很窄的排水口——暗室散瞳或散瞳成分药物会把虹膜推向门缝，瞬间诱发急性关门。',
            action: '保持夜间背景照明、慎用散瞳成分药物，并在眼科明确是否需要预防性激光周切解除隐患。',
          },
        ],
        commonMyths: [
          {
            myth: '“晚上眼睛有点发胀，滴几滴清凉网红眼药水、闭眼在黑屋子里睡一觉就好。”',
            reality: '部分复方眼药水含扩瞳/缩血管成分，且继续待在黑屋子会让瞳孔散得更大，可能直接把轻度预警推成急性青光眼大发作！',
          },
        ],
      },
      subacute_halo_warning: {
        badge: '警示 · 房角受阻先兆',
        title: '房角部分拥堵 · 眼压升高与虹视预警',
        mechanismBrief: '暗室散大增厚的虹膜已显著挤占窄房角，小梁网外流大幅受阻，眼压升至 25–37 mmHg 区间，角膜开始轻度水肿并压迫视神经。',
        symptoms: ['看白炽灯或路灯周围出现红绿相间的“彩虹光圈（虹视）”与轻度雾视', '单侧或双侧眼球发胀、眉弓或额颞部隐隐胀痛'],
        possibleConditions: ['亚急性/间歇性闭角型青光眼发作（大发作前的黄金预警）'],
        temporaryActions: [
          '立刻打开室内明亮灯光并停止暗处低头看屏幕，借光反射促瞳孔回缩、尝试拉开被挤住的房角',
          '保持安静坐位、避免一次性猛灌大量水（短时豪饮会增加房水负荷），不要自行滴成分不明的眼药水',
          '即便开灯后雾视暂时消退，也务必在 24 小时内至眼科测眼压与查房角，切勿拖成不可逆大发作',
        ],
        redFlags: ['若开灯休息 20–30 分钟后眼胀雾视仍不消退，或迅速加重为剧烈眼痛、头痛、恶心呕吐，立即前往眼科急诊！'],
        principleToAction: [
          {
            principle: '瞳孔对光反射受副交感神经支配——立刻开亮灯光能让瞳孔缩小、把堆在周边房角的虹膜拉平，是最快的一线非药物物理干预。',
            action: '立即开灯平视远处，同时尽快安排眼科测眼压与房角评估，不要把反复虹视当成普通视疲劳。',
          },
        ],
        commonMyths: [
          {
            myth: '“看灯有彩虹圈是最近太累了散光加深，早点关灯蒙头睡觉明早就好了。”',
            reality: '虹视是高眼压导致角膜上皮水肿的经典警报；继续关灯会让瞳孔散大加剧房角关闭，往往在后半夜演变成剧痛失明的急性大发作。',
          },
        ],
      },
      acute_angle_closure: {
        badge: '高危 · 急性闭角急症',
        title: '房角彻底闭锁 · 急性闭角型青光眼危象',
        mechanismBrief: '散大虹膜与瞳孔阻滞把狭小房角彻底贴死，外流骤降而房水仍在持续分泌，眼压飙升至 40–65 mmHg，视神经纤维正按小时遭受不可逆压迫缺血。',
        symptoms: ['突发剧烈眼胀痛、眼球硬如石块、视力骤降伴明显雾视与彩虹光圈（虹视）、结膜充血发红', '常伴剧烈同侧偏头痛、恶心、反复呕吐（极易被误诊为急性胃肠炎或脑卒中）'],
        possibleConditions: ['急性原发性闭角型青光眼（眼科最高级别急症之一）'],
        temporaryActions: [
          '这是保卫视力的眼科绝对急症：立即前往设有 24 小时眼科急诊的医院测眼压并接受规范降眼压治疗，切忌忍到天亮！',
          '前往医院途中保持环境明亮（不要捂黑眼睛），切勿猛喝大量水，也绝对不要自行滴任何散瞳类或网红清凉眼药水',
          '如伴有剧烈呕吐或高血压，及时告知急诊医生你的眼睛也在发硬胀痛、视力模糊，避免被误分诊到消化科延误眼压抢救',
        ],
        redFlags: ['急性高眼压持续超过数小时至 24–48 小时即可造成永久性视神经萎缩与失明——时间就是视力，立刻急诊降眼压！'],
        principleToAction: [
          {
            principle: '此时小梁网已被机械贴死，止痛片与胃药降不了 1 mmHg 眼压；只有眼科急诊缩瞳、抑制房水生成及高渗脱水才能在视神经坏死前打开通道。',
            action: '连夜直奔眼科急诊，明确主诉“眼痛视物模糊+呕吐”，切忌在家吃止痛片硬扛或按胃病挂水。',
          },
        ],
        commonMyths: [
          {
            myth: '“半夜头疼呕吐加眼睛发花，肯定是吃坏肚子或偏头痛，先吃片止痛药睡到天亮再说。”',
            reality: '急性闭角型青光眼因三叉-迷走反射常以剧烈头痛呕吐掩盖眼痛；拖到天亮可能已酿成永久失明，只要伴随眼胀发硬或看灯有光圈必须即刻眼科急诊！',
          },
        ],
      },
    },
    liverStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '肝小叶代谢与 GSH 抗氧化护盾处于稳态',
        mechanismBrief: '第 3 区谷胱甘肽（GSH）储备充盈，无显著乙醛或毒性药物中间体 NAPQI 蓄积，肝细胞线粒体处于安全代谢区间。',
        symptoms: ['消化与精力平稳，无酒后面部潮红心悸、无右上腹闷胀或恶心厌油'],
        possibleConditions: ['健康肝脏代谢稳态'],
        temporaryActions: [
          '任何含对乙酰氨基酚的退烧/感冒药均严格按单成分核对剂量（成人每日 ≤ 3000–4000 mg）',
          '服药期间严格滴酒不沾，保持规律进食维持充足谷胱甘肽储备',
        ],
        redFlags: ['误服超量对乙酰氨基酚后即便前 24 小时毫无不适，也必须带药盒立即急诊，切勿等到皮肤发黄才就医。'],
        principleToAction: [
          {
            principle: '绝大多数急性药物性肝衰竭源自“无意叠加复方感冒药”或“服药期间饮酒”，完全可从源头 100% 避免。',
            action: '看清每一盒感冒/止痛药背面成分表，凡见“对乙酰氨基酚 / 扑热息痛”只吃一种且绝不碰酒。',
          },
        ],
        commonMyths: [
          {
            myth: '“非处方感冒药很温和，中成药加西药感冒片一起吃好得更快。”',
            reality: '许多常见复方中成感冒药（如维 C 银翘片、感冒灵颗粒等）同样含有西药对乙酰氨基酚，混吃极易在不知情下翻倍超标！',
          },
        ],
      },
      aldh2_flush_toxicity: {
        badge: '警示 · 乙醛蓄积毒害',
        title: 'ALDH2 缺陷饮酒 · 剧毒乙醛蓄积（“上脸”警报）',
        mechanismBrief: '乙醇迅速转化为一级致癌物乙醛，却因 ALDH2 酶活性缺损卡在半路，乙醛飙升扩张面部血管、刺激交感心悸并直接损伤细胞 DNA。',
        symptoms: ['饮酒少量即面颈潮红发烫、心跳加速（心悸）、头胀搏动或恶心不适'],
        possibleConditions: ['遗传性 ALDH2 缺陷酒精不耐受（“亚洲红脸”）'],
        temporaryActions: [
          '立刻停止继续饮酒，多喝白开水稀释并促进排泄，静坐休息监测心率',
          '绝不要用含对乙酰氨基酚的感冒/止痛药来“缓解酒后头痛”（饮酒叠加扑热息痛会直接引爆肝毒！）',
          '若伴剧烈呕吐、呼吸困难或胸闷冷汗，立即就医',
        ],
        redFlags: ['酒后突发剧烈胸痛、呼吸急促、意识模糊或持续呕血，立即急诊；长期脸红仍坚持饮酒者食管癌风险成倍升高。'],
        principleToAction: [
          {
            principle: '“上脸”是乙醛在血液里拉响的化学中毒警报——基因决定的酶缺损不可能通过多喝“练出酒量”。',
            action: '坦然以体质原因为由拒酒，且酒后头痛切勿吞服对乙酰氨基酚类止痛药。',
          },
        ],
        commonMyths: [
          {
            myth: '“喝酒脸红说明血液循环好、代谢快，多喝几次把酒量练出来就好了。”',
            reality: '恰恰相反！脸红正是乙醛脱氢酶缺损导致致癌物乙醛堆积的铁证，强行“练酒量”只是麻痹了主观不适，食管癌与肝损伤风险却在直线飙升。',
          },
        ],
      },
      gsh_depleting: {
        badge: '警示 · GSH 护盾告急',
        title: '谷胱甘肽储备急剧消耗 · 第 3 区肝损逼近阈值',
        mechanismBrief: '偏高剂量对乙酰氨基酚叠加饮酒（诱导 CYP2E1）或久饿空腹，正在快速耗竭第 3 区肝细胞内唯一的解毒护盾 GSH，距离 NAPQI 毒性溢出仅一步之遥。',
        symptoms: ['早期高度隐匿：往往几乎无痛感，仅偶见轻度恶心、乏力、食欲减退或上腹隐胀'],
        possibleConditions: ['对乙酰氨基酚临界超量 / 饮酒叠加服药早期肝代谢过载'],
        temporaryActions: [
          '立即核对过去 24 小时所有吃过的退烧药、复方感冒药与止痛药包装，累加“对乙酰氨基酚”总毫克数，并立刻停用一切含该成分药物与酒精',
          '若怀疑单次摄入 ≥ 4–6 g（或 24 小时超 4 g 叠加饮酒/空腹），切勿在家观望，携带全部药盒立即至急诊抽血评估血药浓度与肝酶',
          '适当进食易消化碳水与蛋白质补充营养，严禁再饮酒',
        ],
        redFlags: ['服药过量后前 24 小时常无明显黄疸或剧痛，但肝细胞损伤已在倒计时——疑似超量务必在黄金 8 小时内急诊评估 NAC 解毒治疗！'],
        principleToAction: [
          {
            principle: '只要 GSH 还未跌穿 ~25% 底线，及时停药停酒并在急诊必要时补充 NAC（谷胱甘肽前体）即可几乎完全逆转损伤。',
            action: '立刻清点 24 小时总毫克数、彻底停药停酒，疑似超标直接带药盒急诊，绝不等到“肚子痛或脸黄”。',
          },
        ],
        commonMyths: [
          {
            myth: '“昨天喝酒后吃了两三种感冒退烧药，今天除了有点恶心也没觉得肝疼，应该没事。”',
            reality: '对乙酰氨基酚肝毒在头 24 小时几乎无症状，第 2–3 天才暴发转氨酶飙升与黄疸肝衰竭；等到症状明显时往往已错过 NAC 最佳抢救窗！',
          },
        ],
      },
      acute_liver_injury: {
        badge: '高危 · 急性肝损危机',
        title: 'GSH 护盾枯竭 · 第 3 区 NAPQI 毒性坏死高危',
        mechanismBrief: '谷胱甘肽储备已跌穿安全底线，CYP2E1 产生的大量毒性代谢物 NAPQI 无法被中和，正直接共价结合并摧毁中央静脉周围（第 3 区）肝细胞。',
        symptoms: ['早期（0–24h）：恶心、呕吐、出汗乏力（极易被误以为普通感冒加重）', '进展期（24–72h）：右上腹压痛、皮肤及眼白发黄（黄疸）、尿色深如浓茶、凝血异常或意识淡漠（肝性脑病）'],
        possibleConditions: ['药物性急性肝损伤（DILI）/ 对乙酰氨基酚中毒性暴发性肝衰竭高危'],
        temporaryActions: [
          '最高优先级急症：立即前往医院急诊科，务必带齐过去 24–48 小时服用过的所有药盒、感冒药袋与饮酒记录，精确告知服药时间与总量！',
          '在医院可及时启动特效解毒剂 N-乙酰半胱氨酸（NAC）重建肝内 GSH 护盾——越早用药（尤其 8 小时内）保肝成功率越高',
          '绝对禁止继续服用任何感冒药、止痛药、不明“保肝偏方”或含酒精饮品',
        ],
        redFlags: ['确认超量摄入对乙酰氨基酚（或饮酒+多药叠加后出现持续呕吐、右上腹痛、眼黄尿黄、精神萎靡）必须即刻急诊，切勿在家等待观察！'],
        principleToAction: [
          {
            principle: '特效解毒剂 NAC 正是谷胱甘肽（GSH）的直接合成前体，能迅速重建第 3 区解毒护盾拦截 NAPQI，但疗效高度依赖“早到医院”。',
            action: '立刻带药盒急诊并如实说明每一种复方药与饮酒量，抢在暴发性坏死前启动医学救治。',
          },
        ],
        commonMyths: [
          {
            myth: '“吃多了退烧药多喝点蜂蜜水、睡一觉发发汗就能把药排出去。”',
            reality: '喝水发汗无法补充肝细胞内耗竭的谷胱甘肽，拖延 24–48 小时可能演变为需要肝移植的致命急性肝衰竭——唯有及时急诊评估 NAC 解毒才能保命！',
          },
        ],
      },
    },
    brainStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '刚性颅腔容积与脑压处于正常稳态',
        mechanismBrief: '无颅内占位出血，脑脊液缓冲池充盈（100%），颅内压稳定在 7–15 mmHg，大脑灌注压充足且中线居中。',
        symptoms: ['神志清亮、反应灵敏、无剧烈头痛或喷射性呕吐', '双侧瞳孔等大等圆、对光反射灵敏'],
        possibleConditions: ['健康颅内压稳态'],
        temporaryActions: [
          '骑行电动车/自行车、滑板及高空作业时规范佩戴合格头盔，在源头阻断颞部硬膜外出血风险',
          '家中有老人或服用抗凝药（华法林、阿司匹林、利伐沙班等）者，跌倒撞头后哪怕无外伤也应高度警惕迟发颅内出血',
        ],
        redFlags: ['任何头部撞击后出现短暂昏迷、失忆、反复呕吐、头痛持续加剧或嗜睡，必须立刻医院行头颅 CT 排查。'],
        principleToAction: [
          {
            principle: '颞部颅骨较薄且内面紧贴脑膜中动脉，一次看似不重的侧方摔撞就可能撕裂动脉引发致命硬膜外血肿。',
            action: '骑行规范系好头盔扣带，跌倒撞头后牢记 24–48 小时有人陪护观察原则。',
          },
        ],
        commonMyths: [
          {
            myth: '“撞到头只要头皮没流血、也没当场晕倒，就肯定伤不到里面的脑子。”',
            reality: '许多致命的硬膜外血肿头皮表面几乎完好无损，颅骨内面的动脉却已在缓慢渗血；头皮有没有破口绝不能代表颅内是否安全。',
          },
        ],
      },
      lucid_interval_trap: {
        badge: '高危预警 · 中间清醒期',
        title: '脑脊液正在代偿腾空间 · 极具欺骗性的“中间清醒期”',
        mechanismBrief: '血肿尚在 15–45 mL 区间，颅内正通过把脑脊液挤出颅腔来强行压住颅内压（ICP ~12–18 mmHg），因此患者表面清醒能交谈，但代偿缓冲池正在飞速见底！',
        symptoms: ['伤后可能曾短暂晕眩几秒随后完全清醒，能正常对答、自述“只是头有点隐隐发胀，想回家睡一觉”', '易被忽视的细微苗头：头痛逐步加重、轻度恶心、情绪烦躁或比平时困倦'],
        possibleConditions: ['急性硬膜外血肿（EDH）早期代偿期 / 颅脑外伤高危观察窗'],
        temporaryActions: [
          '铁律：头部撞击后 24–48 小时内绝不可让伤者独自反锁房门睡觉！家人须每隔 2 小时轻唤确认神志清醒、对答切题',
          '只要出现过哪怕数秒意识丧失、遗忘撞击经过、服抗凝药，或头痛渐重/呕吐，立即前往急诊行头颅 CT（CT 几分钟即可明确诊断）',
          '切忌擅自吃强效止痛药或安眠药（会掩盖头痛与嗜睡的救命警报！）',
        ],
        redFlags: ['清醒后再度出现嗜睡难唤醒、反复呕吐、剧烈头痛加剧、言语含糊、单侧手脚无力或瞳孔大小不一，立即拨打 120 急诊手术评估！'],
        principleToAction: [
          {
            principle: '中间清醒期正是脑脊液被一点点挤干的窗口——此时做头颅 CT 发现并干预，预后极好；一旦拖到代偿耗尽滑入陡崖，几十分钟内即可致命。',
            action: '拒绝“没事回家蒙头睡”的侥幸心理，坚持 24–48 小时清醒陪护，稍有红旗立刻急诊 CT。',
          },
        ],
        commonMyths: [
          {
            myth: '“摔了一跤撞到头，现在能走能聊完全清醒，回家躺着睡一觉就好，不用小题大做拍 CT。”',
            reality: '“摔伤 → 正常清醒 → 几小时后一睡不醒”正是硬膜外血肿最经典的致命悲剧！在代偿耗尽前及时 CT 排查才能把人从悬崖边拉回来。',
          },
        ],
      },
      icp_rising: {
        badge: '警示 · 颅压陡崖攀升',
        title: '脑脊液代偿耗尽 · 颅内压失代偿飙升与中线偏移',
        mechanismBrief: '血肿已突破 ~48 mL，脑脊液缓冲池逼近枯竭，颅内压沿 Monro-Kellie 指数曲线急剧飙升（> 21 mmHg），大脑中线开始被推向对侧、脑灌注压明显下跌。',
        symptoms: ['剧烈且持续加重的炸裂样头痛、反复喷射性呕吐（不伴明显反胃前兆）', '明显嗜睡、反应迟钝、烦躁不安、视物模糊或对侧肢体逐渐乏力'],
        possibleConditions: ['失代偿期急性硬膜外/硬膜下血肿 / 急性高颅压危象'],
        temporaryActions: [
          '立即拨打 120 急诊转运至具备神经外科急诊开颅资质的医院，分秒必争！',
          '等待急救车时让伤者保持气道通畅（若呕吐则整体轴线侧翻防误吸，怀疑颈椎伤时切忌扭转脖子）；无颈椎伤风险时略抬高床头约 30° 助静脉回流',
          '严禁喂水、喂食或喂任何止痛/镇静药，持续记录意识清醒度与双侧瞳孔是否等大',
        ],
        redFlags: ['喷射呕吐 + 持续嗜睡 + 剧烈头痛意味着颅压已跨入指数陡崖，随时可能突发脑疝，一刻不可耽搁！'],
        principleToAction: [
          {
            principle: '一旦进入指数陡崖，每增加几毫升出血就会让 ICP 暴涨数十 mmHg——唯有医院急诊脱水降颅压与神经外科清除血肿能根本解压。',
            action: '立刻呼救 120 走创伤/神外绿色通道，现场只做保气道、防误吸与禁食水。',
          },
        ],
        commonMyths: [
          {
            myth: '“撞头后一直吐，是不是伤着胃了，先喂点温糖水吃片止痛药歇歇？”',
            reality: '高颅压引起的喷射性呕吐来自脑干呕吐中枢受压，绝不是胃病！喂水极易呛入肺部窒息，还会耽误急诊麻醉手术，必须立即禁食水并呼叫 120。',
          },
        ],
      },
      brain_herniation_alert: {
        badge: '高危 · 脑疝生命危象',
        title: '严重中线移位与脑干受压 · 脑疝最高级急症',
        mechanismBrief: '颅内压飙升至 35–70 mmHg，脑灌注压塌陷，大脑半球被迫向下挤压脑干生命中枢与动眼神经，随时可能发生呼吸心跳骤停。',
        symptoms: ['深度昏迷或呼之不应、血肿同侧瞳孔显著散大且对光反射消失（双侧瞳孔明显不等大）', '血压骤升伴脉搏缓慢且呼吸节律紊乱（Cushing 三联征）、肢体异常强直抽搐'],
        possibleConditions: ['小脑幕切迹疝 / 枕骨大孔疝（最高级别神经外科急症）'],
        temporaryActions: [
          '立即拨打 120 明确报告“头部外伤后昏迷/瞳孔不等大，疑似脑疝”，请求最高优先级急救车直奔有神经外科急诊手术能力的医院！',
          '保持呼吸道绝对畅通（清理口腔呕吐物，避免头颈过度屈曲压迫颈静脉），切勿强行掐人中、剧烈摇晃头部或喂任何液体药物',
          '密切守候呼吸与心跳，一旦发生心跳呼吸骤停立即实施规范心肺复苏（CPR）直至急救接管',
        ],
        redFlags: ['昏迷 + 单侧瞳孔散大 + 呼吸异常属于生死倒计时级急症，唯有院前保气道 + 院内紧急甘露醇脱水与神经外科开颅减压可以抢回生命！'],
        principleToAction: [
          {
            principle: '刚性颅腔内的致命高压只有靠紧急减压解除机械压迫才能救回脑干；任何摇晃、灌水或延误送医都会加速呼吸中枢不可逆衰竭。',
            action: '零延迟呼叫 120、稳妥开放气道防误吸、静待专业急救接管直奔神经外科。',
          },
        ],
        commonMyths: [
          {
            myth: '“昏迷叫不醒，赶紧用力摇醒他、掐人中并灌点热糖水提神。”',
            reality: '剧烈摇晃会加重颅内出血与脑干嵌顿，昏迷灌水则会立刻导致致命误吸窒息——此时唯一正确做法是稳住头颈保气道畅通并立刻急救！',
          },
        ],
      },
    },
    immuneStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '肥大细胞静息 · 声门气道通畅与血压稳态',
        mechanismBrief: '无过敏原触发 IgE 交联，喉黏膜下毛细血管壁致密无渗漏，声带菲薄锐利、声门完全开放（100%），平均动脉压平稳在 ~92 mmHg。',
        symptoms: ['发声清亮、呼吸顺畅无任何喉紧或吸气哨音', '皮肤无风团潮红，血压与心率平稳'],
        possibleConditions: ['健康免疫静息状态'],
        temporaryActions: [
          '已知对食物（花生、坚果、甲壳海鲜）、药物（青霉素等）或蜂毒严重过敏者，外出就餐务必核对成分并告知餐厅',
          '遵医嘱随身携带两支有效期内肾上腺素自动注射笔（并让身边家人朋友知道放置位置与大腿外侧注射法）',
        ],
        redFlags: ['一旦接触可疑过敏原后出现任何声嘶、喉紧、喘鸣、呼吸困难、头晕眼黑或呕吐腹痛，按严重过敏反应立即启动急救。'],
        principleToAction: [
          {
            principle: '严重过敏进展以分钟计，从轻度皮肤发痒到声门水肿封死往往不足 10–15 分钟，等救护车到达前每一分钟都决定缺氧结局。',
            action: '高危过敏人群把“识别声嘶/喉紧红旗 + 随身备肾上腺素笔 + 立即拨打 120”做成肌肉记忆。',
          },
        ],
        commonMyths: [
          {
            myth: '“以前吃海鲜/花生只是起了点疹子，说明我对它只是轻度过敏，以后顶多也只是起疹子。”',
            reality: '免疫致敏后再次接触的严重程度不可预测，前一次轻度风团完全可能在下一次突发致命喉头水肿与过敏性休克。',
          },
        ],
      },
      mild_allergy: {
        badge: '预警 · 局限轻度过敏',
        title: '肥大细胞轻度脱颗粒 · 皮肤风团与早期警觉窗',
        mechanismBrief: '局灶性组胺释放引起轻度毛细血管通透性上升，目前声门仍基本开放（>65%）且平均动脉压尚稳（>75 mmHg），但须高度警惕在接下来 15–30 分钟内升级为全身反应！',
        symptoms: ['皮肤散在瘙痒风团（荨麻疹）、局部潮红或轻度鼻痒打喷嚏', '目前发声清亮、无喉咙发紧、无喘息且无头晕乏力'],
        possibleConditions: ['急性轻度荨麻疹 / 局限性 I 型过敏反应早期'],
        temporaryActions: [
          '立即停止并远离可疑食物、药物或叮咬源（切勿继续“再尝一口看看”）',
          '保持有人陪同密切观察至少 1–2 小时，反复确认发声是否变哑、吞咽是否发紧、有无胸闷气短或头晕',
          '可在医生或药师指导下按规范使用口服抗组胺药缓解皮肤瘙痒，但切记它不能阻断可能升级的喉头水肿',
        ],
        redFlags: ['观察期间只要新出现“声音变哑、喉咙发紧、吸气哨音、剧烈咳嗽喘息、反复呕吐腹绞痛或头晕眼花”任何一项，说明已跨越轻度边界——立刻按严重过敏急救！'],
        principleToAction: [
          {
            principle: '肥大细胞脱颗粒具有级联放大效应，早期看似仅累及皮肤的反应，数分钟后可能迅速波及喉黏膜与全身血管。',
            action: '立即脱离过敏原并持续有人陪护盯紧声音与呼吸，绝不吃片过敏药就独自回房锁门睡觉。',
          },
        ],
        commonMyths: [
          {
            myth: '“身上起了风团吃片氯雷他定就能万事大吉，安心回屋睡一觉就行。”',
            reality: '口服抗组胺药起效慢且无法对抗喉头水肿与休克；若独自睡着，一旦半小时内进展为声门水肿将彻底错过自救与呼救时机。',
          },
        ],
      },
      anaphylaxis_airway_shock: {
        badge: '高危 · 喉头水肿 / 休克危象',
        title: '组胺风暴引爆分布性休克与喉头水肿窒息危象',
        mechanismBrief: '肥大细胞大规模脱颗粒使全身小动脉暴扩、大量血浆外渗，平均动脉压跌破休克线，同时疏松的声门黏膜剧烈水肿令气道阻力按 1/r⁴ 暴涨数十倍，濒临窒息与循环衰竭！',
        symptoms: ['声音突然嘶哑、喉咙像被攥紧/异物感、吸气时发出高调刺耳哨音（吸气性喘鸣）、呼吸极度费力或犬吠样咳', '面色苍白大汗、头晕眼前发黑、脉搏细速、意识模糊，可伴全身大片风团、口唇眼睑肿胀或剧烈腹痛呕吐'],
        possibleConditions: ['严重过敏反应（Anaphylaxis）/ 急性喉头水肿 / 过敏性休克（最高级别致命急症）'],
        temporaryActions: [
          '第一秒：立刻拨打 120 明确报告“严重过敏、喉咙发紧喘鸣/休克”，并立即在【大腿前外侧】肌肉注射肾上腺素（成人常用 0.3–0.5 mg，可隔薄衣直接按压注射）！',
          '体位铁律：若以头晕低血压为主，让患者平躺并轻垫高双腿以保回心血量；若呼吸极度困难无法平躺可取舒适半坐位，但严禁强行搀扶站立或走路！',
          '迅速清除身边过敏原（如拔除蜂刺、停掉输液），松解衣领保持气道通畅；若 5–15 分钟症状未缓解或复发，按急救指导重复肌注肾上腺素；一旦呼吸心跳骤停立刻实施 CPR',
        ],
        redFlags: ['【最高级生死红旗】声嘶 + 喉紧 + 吸气喘鸣 + 头晕眼前发黑 = 几分钟内即可窒息或休克骤停！立即呼叫 120 + 第一时间大腿外侧肌注肾上腺素，每一分钟延迟都显著推高死亡率！'],
        principleToAction: [
          {
            principle: '只有肾上腺素能同时激动 α₁（强力收缩暴扩血管、迅速拉高 MAP 并消除喉黏膜水肿）与 β₂（舒张支气管、抑制肥大细胞继续脱颗粒）。',
            action: '别等“观察十分钟”，也别指望口服抗过敏药或喝温水顺气——立刻肌注肾上腺素并呼叫救护车！',
          },
          {
            principle: '血管暴扩时大量血液淤积在下肢静脉，突然把休克患者扶起来站立会瞬间抽空右心室回血，引发“空心室综合征”心跳骤停。',
            action: '原地平躺垫腿等待急救转运，绝对禁止让患者自己走去医院或扶起来走动。',
          },
        ],
        commonMyths: [
          {
            myth: '“过敏嗓子紧、喘不上气，先吃两片氯雷他定、喝几口热水缓一缓，不行再去医院。”',
            reality: '致命延误！氯雷他定需 30–60 分钟起效且完全无法缩血管消喉肿，声门水肿时强行喂水更易引发剧烈呛咳与喉痉挛窒息——唯有立即肌注肾上腺素 + 120 能救命。',
          },
        ],
      },
      epinephrine_rescue: {
        badge: '逆转中 · 肾上腺素起效',
        title: '肌注肾上腺素正在强效升压消肿 · 严防双相反应反弹',
        mechanismBrief: '大腿外侧肌注 0.3 mg 肾上腺素经 α₁ 受体收缩暴扩微血管、显著回升血压并消退喉头水肿，同时经 β₂ 受体舒张气管平滑肌并稳住肥大细胞——但药效代谢极快，危机尚未彻底结束！',
        symptoms: ['喉紧感与吸气喘鸣明显缓解、发声逐渐恢复、头晕眼黑减轻', '可能出现短暂心慌手抖、心跳偏快（属肾上腺素正常药理反应，无需恐慌）'],
        possibleConditions: ['严重过敏肌注肾上腺素后缓解期 / 双相过敏反应高危观察窗'],
        temporaryActions: [
          '绝对不要以为“好了就回家”！必须继续等待救护车或由专业急救转运至急诊科规范留观（通常至少 4–6 小时，重症需更久）',
          '继续保持平卧或半卧休息，切忌因感觉舒服就猛然起身站立走动',
          '完整记录过敏原、发作时间及肾上腺素注射时间与剂量（留好已用注射笔外壳交接急诊医生），防范 1–12 小时内的二次“双相反应”反弹',
        ],
        redFlags: ['留观途中若再次出现声音发哑、喉咙发紧、胸闷喘鸣、风团复发或头晕，立即告知急救人员准备追加肾上腺素与院内气道/补液支持！'],
        principleToAction: [
          {
            principle: '肾上腺素体内半衰期仅数分钟，而肥大细胞新合成的白三烯与迟发炎症因子可能在 1–12 小时后卷土重来引发第二次喉水肿与休克（双相反应）。',
            action: '凡使用过肾上腺素一律直奔急诊留观，并由医生评估后续补液、糖皮质激素、抗组胺药及长期过敏专科随访。',
          },
        ],
        commonMyths: [
          {
            myth: '“打完肾上腺素 5 分钟喉咙完全通了、也不晕了，省得折腾去医院了，站起来回家歇着吧。”',
            reality: '大忌！高达 10%–20% 的严重过敏会出现致命的“双相二次反弹”，且刚从血管暴扩中拉回血压时猛然站立极易再次晕厥骤停——必须平卧转运急诊留观。',
          },
        ],
      },
    },
    airwayStates: {
      normal_breathing: {
        badge: '稳态 · 呼吸通畅',
        title: '会厌竖直敞开 · 气管通气顺畅无阻',
        mechanismBrief: '静息呼吸时会厌软骨自然直立，喉口与声门裂完全开放，空气顺畅经带 C 形软骨环的前方气管直达双肺。',
        symptoms: ['呼吸安静平顺、发声清晰无嘶哑', '吞咽与呼吸节拍互不干扰'],
        possibleConditions: ['健康静息通气状态'],
        temporaryActions: [
          '进食年糕、汤圆、果冻、整颗坚果或大块牛排时细嚼慢咽，切忌口含食物大笑或急促说话',
          '为婴幼儿与吞咽功能减弱的老人将葡萄、圣女果、丸子等圆形光滑食物切碎后再食用',
        ],
        redFlags: ['进食后突然出现不能发声、双手紧掐脖子或面唇迅速发青，须分秒必争识别为完全气道梗阻。'],
        principleToAction: [
          {
            principle: '咽喉部气道在前、食道在后共用入口，会厌翻盖与呼吸中枢的毫秒级协调一旦被打断就会发生误吸。',
            action: '养成“嘴里嚼完咽下再开口笑谈”的习惯，是最简单高效的防卡喉护盾。',
          },
        ],
        commonMyths: [
          {
            myth: '“只有小孩才会吃东西噎住窒息，成年人喉咙粗不怕。”',
            reality: '成人声门裂依然非常狭小，聚餐饮酒后反应迟钝、大块吞咽年糕/肉块或边吃边笑，同样高发致命气道梗阻。',
          },
        ],
      },
      safe_swallowing: {
        badge: '稳态 · 吞咽保护',
        title: '吞咽反射触发 · 会厌严密盖住气管喉口',
        mechanismBrief: '喉头上提配合会厌向后下方翻盖严密封住喉口，同时声带紧闭，形成光滑斜坡将食团精准导流滑入后方肌性食管。',
        symptoms: ['吞咽瞬间呼吸自动短暂暂停约 0.5–1 秒', '食团顺利滑入食管，无呛咳感'],
        possibleConditions: ['正常吞咽反射与会厌保护机制'],
        temporaryActions: [
          '吞咽时头部保持自然微低（收下巴），能进一步缩小喉口暴露、增强会厌密闭度',
          '避免仰头灌水或躺着进食，减少重力把食团提前拉向未闭合喉口的风险',
        ],
        redFlags: ['若老人频繁出现喝水呛咳、吞咽后声音湿润嘶哑，提示吞咽反射减退或隐性误吸风险，建议康复/耳鼻喉评估。'],
        principleToAction: [
          {
            principle: '吞咽时微微低头收下巴（Chin-tuck）在解剖上能拉近会厌与喉口距离，扩大食管入口通道。',
            action: '吞药或喝汤容易呛到的人，切忌仰脖子猛灌，改为含一口后微微低头再吞咽。',
          },
        ],
        commonMyths: [
          {
            myth: '“吃药丸卡嗓子时，应该仰起大脖子狠狠往后甩头吞。”',
            reality: '仰头会拉直并敞开气管入口、让会厌更难盖严，反而更容易把药片和水呛进气管！微微低头吞咽才更安全。',
          },
        ],
      },
      partial_coughable: {
        badge: '警戒 · 不完全梗阻（能大力咳嗽）',
        title: '声门部分受阻但尚能大力咳嗽 · 严禁乱拍背与喂水',
        mechanismBrief: '异物占据部分喉口但仍留有通气缝隙，伤者能深吸气并爆发出 65–95 cmH₂O 自主咳嗽射流——这是人体自带最强排异力量。',
        symptoms: ['剧烈且响亮的咳嗽声、面部涨红、咳嗽间隙仍能吸进空气或断续说出字句', '喉部强烈异物感与流泪，但意识清醒无青紫'],
        possibleConditions: ['不完全气道异物梗阻（有效咳嗽阶段）'],
        temporaryActions: [
          '黄金原则：切忌拍背！切忌喂水！切忌吞饭团或伸手盲抠！',
          '站在伤者身旁安抚情绪，鼓励其身体略向前倾、持续用力咳嗽，让高速咳嗽气流自行把异物喷出',
          '眼睛紧盯呼吸与发声状态：随时准备在咳嗽变弱无声时无缝切换海姆立克急救',
        ],
        redFlags: ['一旦咳嗽声突然变弱/完全发不出声、吸气发出尖锐鸡鸣音、或伤者双手掐脖面唇发紫，说明已恶化为完全梗阻——立即启动海姆立克并呼叫 120！'],
        principleToAction: [
          {
            principle: '有效咳嗽能产生远超徒手外力的声门下气压与流速，且不引入向下的重力冲击；此时拍背反而可能打断吸气并震落异物。',
            action: '忍住“帮他顺顺背、递口水”的冲动，身旁守护 + 鼓励大力咳嗽就是最专业的院前处置。',
          },
        ],
        commonMyths: [
          {
            myth: '“看他咳得面红耳赤太难受了，赶紧拍拍后背、递杯温水帮他顺一顺！”',
            reality: '能咳出声恰恰说明气道还没堵死！直立拍背与喝水是最常把“能自己咳出来”生生变成“完全窒息”的好心办坏事动作。',
          },
        ],
      },
      worsened_by_water: {
        badge: '高危误区 · 异物被怼深加重',
        title: '喝水/直立拍背导致异物下移嵌顿 · 阻塞率与冲出阈值暴涨',
        mechanismBrief: '液体与向下重力拍击把原本卡在喉口上缘的异物推入更窄的声门下裂隙，残留缝隙被液体封堵，所需冲出气压骤升，极易瞬间跌入完全窒息！',
        symptoms: ['原本还能响亮咳嗽，喝水或拍背后突然咳声变闷、吸气费力甚至出现高调喘鸣', '恐惧感剧增、下意识抓挠颈部、发声困难'],
        possibleConditions: ['不当处置诱发的梗阻加重 / 濒临完全窒息'],
        temporaryActions: [
          '立刻停止一切喂水、吞饭、直立拍背与手指盲抠！',
          '立即确认能否发声咳嗽：若还能用力咳则立刻改为身体微前倾鼓励咳嗽；若已发不出声或呼吸极度困难，立即从背后实施海姆立克上腹冲击并呼人拨打 120！',
        ],
        redFlags: ['发声消失、无法换气、口唇青紫或意识开始模糊属于最高危窒息红旗——零延迟启动海姆立克冲击，昏迷立刻转心肺复苏 CPR！'],
        principleToAction: [
          {
            principle: '气管在食管正前方，喝水无法绕开卡在声门的异物，只会叠加向下流体静压并堵死气隙、抬高排异所需临界气压。',
            action: '牢记“卡喉绝不喝水吞饭”，一旦误操作加重且失声，立刻切换海姆立克顶升膈肌自下而上反冲。',
          },
        ],
        commonMyths: [
          {
            myth: '“噎着了大口喝水或吞个大馒头，顺着喉咙一冲就下去了。”',
            reality: '只有滑入后方食管的食物才可能被水冲下；一旦卡在前方气管/声门，喝水只会火上浇油导致呛水窒息！',
          },
        ],
      },
      complete_choking_alert: {
        badge: '紧急 · 沉默完全梗阻（黄金 4 分钟）',
        title: '声门完全封死 · 失声掐脖窒息危象（立即海姆立克）',
        mechanismBrief: '气道被异物彻底塞紧，通气气流归零，伤者无法吸气也无法形成有效咳嗽；脑组织耐受完全缺氧仅约 4 分钟，必须立刻借外力顶升膈肌制造气枪射流！',
        symptoms: ['经典的国际通用“海姆立克征”：双手下意识紧掐脖子、眼神极度惊恐', '完全发不出声、张嘴做咳嗽动作却毫无声音和气流、迅速出现口唇与甲床青紫'],
        possibleConditions: ['完全气道异物梗阻（危及生命的最高级现场急症）'],
        temporaryActions: [
          '立即大声指派旁人拨打 120，同时站到清醒伤者背后，一脚插进其双脚间站稳防跌倒',
          '双臂环抱其腰部，一手握空心拳将拇指侧（拳眼）精准抵在肚脐上方两横指、胸骨剑突下方软区，另一手包紧拳头',
          '快速、有力地向内上方（约 45°）连续冲击上腹，每次冲击干净利落直到异物喷出；若为 1 岁以下婴儿严禁按腹（改头低 5 次拍背 + 5 次压胸）；孕妇/极度肥胖改胸部中下段冲击',
        ],
        redFlags: ['一旦伤者缺氧瘫软失去意识倒地，立即停止站立冲击，将其平稳放平在硬地面，立刻开始标准心肺复苏（30 次胸外按压 + 开放气道查看口腔，仅当清晰看见异物时才取出，切忌盲抠）直至 120 接管！'],
        principleToAction: [
          {
            principle: '完全梗阻者无法吸气咳嗽，但双肺仍天然留存 ~2.3 L 功能残气量；唯有上腹内上冲击顶升膈肌才能按波义耳定律瞬间压出 50–100 cmH₂O 向上气柱。',
            action: '见到“发不出声 + 双手掐脖”立刻零犹豫上腹内上冲击（肚脐上两指），绝不浪费秒数拍背或喂水。',
          },
        ],
        commonMyths: [
          {
            myth: '“窒息者昏迷倒地了，说明没力气了，赶紧把他架起来继续做海姆立克。”',
            reality: '一旦失去意识倒地，必须立刻平放硬地转标准心肺复苏 CPR！胸外按压本身既能产生强力胸内压冲松异物，又能为大脑续命。',
          },
        ],
      },
      heimlich_expelling: {
        badge: '急救生效 · 波义耳气枪冲出',
        title: '上腹内上冲击顶升膈肌 · 声门下高压射流冲破嵌顿阈值',
        mechanismBrief: '上腹冲击将横膈膜大幅向上顶升，瞬间压缩肺内残余空气容积（P₁V₁ = P₂V₂），声门下气压飙升突破异物嵌顿阻力，自下而上将异物冲离声门！',
        symptoms: ['伴随有力冲击，卡喉异物随高压气流猛然吐出或咳出', '伤者迅速恢复大口喘气与咳嗽发声，青紫逐渐褪去'],
        possibleConditions: ['海姆立克有效排异过程'],
        temporaryActions: [
          '异物排出并恢复呼吸后，立即让伤者坐下休息并清理口腔残渣，避免再次误吸',
          '强烈建议所有接受过海姆立克腹部冲击的伤者事后前往医院检查，排查隐匿的腹腔脏器挫伤或肋骨/剑突损伤',
          '若排出后仍持续喘鸣、胸痛或呼吸困难，立即前往急诊排查气道残留碎片或喉头水肿',
        ],
        redFlags: ['腹部冲击后若出现持续腹痛、头晕冷汗、心率增快（警惕隐匿内出血）或再次呼吸困难，立即急诊就医。'],
        principleToAction: [
          {
            principle: '精准抵在“肚脐上两指、剑突下软区”向内上方冲击，既把力量最大化传给横膈膜压缩肺容积，又避开脆弱的剑突与肋弓。',
            action: '冲出异物后别忘了事后就医复查腹部与气道，确保彻底无后患。',
          },
        ],
        commonMyths: [
          {
            myth: '“既然东西已经吐出来能喘气了，就彻底没事了，不用去医院检查。”',
            reality: '急救时强有力的上腹冲击偶可引起胃壁、肝脾包膜挫伤或残留微小碎屑滑入支气管，专业急救指南均建议脱险后就医评估。',
          },
        ],
      },
    },
    veinStates: {
      normal: {
        badge: '稳态 · 正常',
        title: '小腿肌肉泵高效运转 · 深静脉瓣膜单向通畅',
        mechanismBrief: '规律活动或每小时踝泵运动持续挤压深静脉，瓣膜开合灵敏，踝部静水压被卸压至 ~25–38 mmHg，瓣窦口袋无血流瘀滞。',
        symptoms: ['双侧小腿周径对称、松软无压痛，久坐后无明显坠胀发紧', '足背及脚踝无单侧凹陷性水肿或皮肤发红发热'],
        possibleConditions: ['健康下肢静脉回流稳态'],
        temporaryActions: [
          '坚持每小时起身走动 2–3 分钟；无法离座（高铁/航班/加班）时，每小时做 20–30 次“用力勾脚背 3 秒 → 用力绷脚尖 3 秒”完整踝泵运动',
          '保持少量多次饮水（防止长途干燥机舱内血液浓缩粘稠），坐姿自然双脚着地，避免长时间翘二郎腿压迫腘静脉',
        ],
        redFlags: ['日后若在长途出行、久坐熬夜或手术卧床后突发单侧小腿肿痛发硬，切勿揉按热敷，应尽快医院查下肢静脉超声。'],
        principleToAction: [
          {
            principle: '比目鱼肌周期性收缩配合单向双叶瓣膜能将下肢静脉静水压压低约 70%，把瓣窦盲区内的凝血因子不断冲走。',
            action: '把“每小时 20–30 次全幅度踝泵 + 适量喝水 + 不翘二郎腿”变成久坐与长途出行的肌肉记忆。',
          },
        ],
        commonMyths: [
          {
            myth: '“深静脉血栓是老年人才会得的病，年轻人熬夜打游戏、坐长途飞机不会得。”',
            reality: '只要连续静坐 6–8 小时不动叠加脱水少喝水，年轻人同样会在深静脉瓣窦内长出致命血栓（“经济舱综合征 / 电竞血栓”在青壮年中屡见不鲜）。',
          },
        ],
      },
      venous_stasis: {
        badge: '预警 · 久坐瘀滞',
        title: '小腿肌肉泵停摆 · 瓣窦血流瘀滞进入血栓萌芽期',
        mechanismBrief: '连续久坐且缺乏踝泵收缩，踝部深静脉承受 ~70–90 mmHg 完整血柱静水压，流速骤降，瓣窦口袋内已形成低氧涡流瘀滞。',
        symptoms: ['双小腿发沉、发紧、酸胀，脚踝袜口勒痕明显加深', '刚站起来时小腿微胀发木，但尚未出现明显的单侧剧烈肿痛'],
        possibleConditions: ['久坐性静脉瘀滞 / 早期经济舱综合征高危窗'],
        temporaryActions: [
          '立刻停止继续僵坐！在确认尚无“单侧小腿明显粗肿与剧烈压痛”的前提下，马上做 30 次慢节奏全幅度踝泵运动并起身缓步走动 3–5 分钟',
          '立即补充 200–300 mL 温水稀释血液粘稠度，松开紧勒腿弯的裤袜或搁脚压迫，切忌继续翘二郎腿',
          '若需长途飞行且属高危人群（肥胖、孕产、服避孕药、既往血栓史），出行前可咨询医生选用医用梯度弹力袜',
        ],
        redFlags: ['如果已发现一侧小腿比另一侧明显增粗、深压胀痛或皮温升高，请立即停止走动与按摩，直接就医排查 DVT！'],
        principleToAction: [
          {
            principle: '在纤维蛋白尚未交联成大块血栓的早期瘀滞窗口，主动踝泵收缩可立刻恢复 3–5 倍深静脉峰流速并清空瓣窦涡流。',
            action: '每满 1 小时用 1 分钟完成 25 次勾绷脚踝，趁血栓未成气候就地冲散瘀滞。',
          },
        ],
        commonMyths: [
          {
            myth: '“坐长途飞机少喝水就能少跑厕所，忍一忍到了目的地再活动。”',
            reality: '机舱干燥 + 刻意少喝水会让血液浓缩粘稠度飙升，再叠加数小时不动，恰好集齐血栓最危险的双重推手——宁可多起身去洗手间，顺路正好激活肌肉泵！',
          },
        ],
      },
      acute_dvt: {
        badge: '警示 · 深静脉血栓 DVT',
        title: '瓣窦暗红血栓阻塞深静脉 · 单侧小腿肿痛高危态',
        mechanismBrief: '瓣窦内形成的红血栓已向上蔓延并堵塞大片深静脉管腔，远端静脉压飙升迫使组织液渗出，导致典型单侧小腿粗肿压痛，且血栓头部游离脆弱。',
        symptoms: ['单侧小腿（多见左侧）突发明显增粗（周径常比健侧粗 ≥ 3 cm）、皮肤紧绷发亮且微温', '小腿肚深部持续酸胀压痛，脚尖被动向上勾时小腿后侧牵拉痛加重'],
        possibleConditions: ['急性下肢深静脉血栓形成（DVT）'],
        temporaryActions: [
          '最高红线禁忌：严禁热敷、严禁热水泡脚、严禁按摩推拿或用力拍打小腿！也不要再去猛跑或用力甩腿！',
          '立即让患肢相对制动、平放或略微垫高（约 15–20 cm 高于心脏水平助轻柔消肿），避免挤压小腿肚',
          '尽快前往医院血管外科或急诊科行“下肢深静脉加压超声 + D-二聚体”检查，由医生评估规范抗凝治疗',
        ],
        redFlags: ['一旦在腿肿基础上突发胸闷气短、吸气时锐性胸痛、心跳骤快、咳血丝痰或眼前发黑晕厥，提示血栓已脱落致肺栓塞——立即原地静卧并拨打 120！'],
        principleToAction: [
          {
            principle: '新鲜深静脉血栓仅松散附着在瓣窦内壁；热敷扩管与按摩挤压都会直接把栓子送进下腔静脉直冲肺动脉。',
            action: '守住“不热敷、不按摩、不剧烈活动”三原则，第一时间赴院做无创静脉超声确诊。',
          },
        ],
        commonMyths: [
          {
            myth: '“久坐后一条腿肿了痛了，肯定是受凉淤血或肌肉拉伤，热水泡脚加用力推拿揉一揉就通了。”',
            reality: '这正是临床上最痛心、也最常见的肺栓塞诱因！把 DVT 当抽筋去按摩热敷，相当于亲手把血栓推进肺动脉，单侧突发小腿肿痛必须先排雷再谈理疗。',
          },
        ],
      },
      pe_embolism_alert: {
        badge: '高危 · 血栓脱落 / 肺栓塞危象',
        title: '外力揉热诱发血栓撕裂脱落 · 急性肺栓塞（PE）生命警报',
        mechanismBrief: '不当热敷扩管与按摩剪切力已使脆弱的深静脉血栓发生撕裂脱落，游离栓子正沿股静脉 → 下腔静脉 → 右心室直冲肺动脉主干，随时引发致命肺循环阻断！',
        symptoms: ['突发不明原因呼吸困难、气促喘不上气（血氧骤降）或吸气时胸口针刺样剧痛', '突发心率飙升、面色苍白大汗、咯血丝痰，严重者突发晕厥、血压暴跌甚至猝死'],
        possibleConditions: ['急性肺血栓栓塞症（PE）— 最高优先级心肺急症'],
        temporaryActions: [
          '立刻停止任何按摩、热敷与走动！让患者就地绝对静卧休息（半卧位更利呼吸），切忌自行步行或骑车去医院！',
          '立即拨打 120 明确告知“疑似下肢深静脉血栓脱落合并突发胸痛/气短（疑似急性肺栓塞）”，等待急救人员吸氧监护并直接转运急诊！',
          '解开衣领保持呼吸道畅通，安抚情绪避免剧烈挣扎耗氧，切勿擅自吞服来路不明的活血偏方',
        ],
        redFlags: ['单侧腿肿史 + 突发呼吸困难 / 胸痛 / 晕厥 / 咯血 = 急性肺栓塞生死急症，分秒必争呼叫 120 行急诊肺动脉 CTA 与溶栓/抗凝抢救！'],
        principleToAction: [
          {
            principle: '脱落栓子一旦堵死肺动脉主干，右心室后负荷瞬间爆表、肺换气中断——任何继续走动或揉腿都会进一步加重缺氧与继发栓子脱落。',
            action: '即刻停手、绝对静卧、零延迟呼叫 120，切勿自行活动前往医院。',
          },
        ],
        commonMyths: [
          {
            myth: '“揉完小腿突然喘不上气、胸口闷，可能是太累低血糖了，先喝口糖水自己走去医院看看。”',
            reality: '在单侧腿肿/按摩后突发的喘憋胸痛极可能是致命肺栓塞！此时自行步行上下楼极易诱发第二波血栓脱落和心跳骤停，必须绝对静卧等 120 担架转运。',
          },
        ],
      },
    },
    spineStates: {
      normal: {
        badge: '稳态 · 正常中立位',
        title: '腰椎中立位 · 纤维环受力均匀、海绵效应通畅',
        mechanismBrief: 'L4–L5 保持健康生理微前凸，垂直压力均匀分散至同心纤维环，髓核稳居中心；配合日常行走与间歇起身，软骨终板“受压—减压”海绵营养交换高效运转。',
        symptoms: ['腰部轻松有力，久站或步行后无单侧臀腿放射麻木', '晨起与日常活动腰椎伸展顺畅，无僵硬卡顿感'],
        possibleConditions: ['健康脊柱生物力学稳态'],
        temporaryActions: [
          '伏案或用电脑时每隔 40–50 分钟起身走动 2 分钟，维持椎间盘海绵换水节奏',
          '座椅下方加适度腰枕填实腰部空隙，避免不自觉滑成“葛优躺”塌腰',
          '日常坚持游泳、散步或平板支撑/鸟狗式等核心稳定训练，帮腰椎分担压力',
        ],
        redFlags: ['若未来出现从臀部一路窜向小腿/足底的电击样放射痛、下肢麻木无力，或马尾红旗症状，应及时骨科/脊柱外科评估。'],
        principleToAction: [
          {
            principle: '成人椎间盘无直接血管供血，需靠姿势切换与步行的交替负荷经软骨终板吸水汲取葡萄糖。',
            action: '哪怕坐姿很端正也别一坐 3 小时不动：设个 45 分钟闹钟起身倒水伸展，胜过昂贵护腰带。',
          },
          {
            principle: '同心 ±30° 胶原纤维环在中立位时 360° 均匀分担髓核液压，后外侧薄弱区几乎无剪切应力。',
            action: '电脑屏幕上缘与视线齐平、腰后有支撑，让脊柱自然停在省力的中立弧度。',
          },
        ],
        commonMyths: [
          {
            myth: '“护腰就是能躺着绝不站着、能坐着绝不走动，越少动椎间盘磨损越少。”',
            reality: '适度步行时的轻柔交替负荷正是椎间盘的“营养泵”；长期不动和塌腰静坐反而会饿干椎间盘、加速纤维环老化开裂。',
          },
        ],
      },
      hip_hinge_protected: {
        badge: '典范 · 屈髋屈膝护腰',
        title: '高负重下屈髋屈膝发力 · 椎间盘内压腰斩、神经根安全',
        mechanismBrief: '虽手持 10–25 kg 重物，但因重物贴紧躯干、折叠髋膝下蹲并收紧核心锁住腰椎中立位，消除了前屈楔形挤压且大幅缩短外力臂——L4–L5 内压比直腿弯腰骤降近半，髓核稳居中央！',
        symptoms: ['发力感集中在臀大肌与大腿股四头肌，腰背仅感稳定紧绷而非锐痛', '起身平稳，无后侧椎间盘刺痛或下肢放射异感'],
        possibleConditions: ['标准人体工学负重姿态（Hip-Hinge 屈髋屈膝护腰典范）'],
        temporaryActions: [
          '保持“双脚分开与肩同宽、重物紧贴腹部、臀腿垂直蹬起”的发力节奏',
          '需要转向放置重物时，用双脚碎步转动整个身体，绝不在负重状态下拧转腰椎',
          '搬完重物后可轻柔站立后仰伸展数秒，帮助纤维环恢复中立张力',
        ],
        redFlags: ['即使姿势规范，单次强行硬拉远超自身力量极限的巨重物体仍可能诱发终板微骨折，重物务必分段搬运或找人协力。'],
        principleToAction: [
          {
            principle: '力矩 = 重量 × 水平力臂；把 20 kg 箱子贴紧身体并屈髋屈膝，可将腰椎前侧力臂从 ~40 cm 压短至 ~15 cm。',
            action: '先靠近再下蹲，把重物抱在胸腹前侧再起身，不要站在半米外弯腰伸手够。',
          },
        ],
        commonMyths: [
          {
            myth: '“搬重物蹲下来太伤膝盖了，直接弯腰一把拎起来又快又省膝盖。”',
            reality: '强壮的髋关节与股四头肌天生就是用来扛重力的，而腰椎后外侧纤维环极其怕前屈剪切——直腿弯腰省了 2 秒钟，换来的可能是压迫坐骨神经数月的急性椎间盘突出。',
          },
        ],
      },
      slouch_sponge_starved: {
        badge: '注意 · 塌腰与海绵缺养',
        title: '葛优躺 / 久坐塌腰反弓 · 海绵换水停滞与后侧劳损',
        mechanismBrief: '腰椎长期处于 20°–35° 前屈塌腰态且缺乏起身减压，椎间盘内压持续停留在 ~1.0–1.3 MPa，软骨终板渗透通道被静态高压“拧干”，髓核脱水并开始缓慢向后外侧偏倚。',
        symptoms: ['久坐起身瞬间下腰发僵、直不起腰，活动几分钟后略微缓解', '腰骶部酸胀发沉，偶有单侧臀部深处隐隐发紧'],
        possibleConditions: ['腰椎间盘慢性脱水退变早期', '腰肌静力性劳损与后纵韧带牵拉痛'],
        temporaryActions: [
          '立刻结束“葛优躺”与塌腰伏案，起身缓慢散步 3–5 分钟，重启软骨终板海绵回弹',
          '双脚平放地面、坐骨坐实椅面并在腰后垫一个拳头厚的腰靠，恢复轻度腰椎前凸',
          '做 5–8 次温和的站立双手叉腰轻度后仰伸展（无痛范围内），把偏后的髓核轻柔送回中心',
        ],
        redFlags: ['若下腰僵痛逐渐演变为向臀部、大腿后外侧或小腿放射的麻木/电击痛，提示纤维环已进入膨出/突出阶段，应尽早就医。'],
        principleToAction: [
          {
            principle: '葛优躺时腰椎悬空反弓，虽然背肌没怎么用力，但重力全压在后方韧带与前屈楔压的椎间盘上。',
            action: '沙发追剧时屁股坐到最里面并用靠垫顶住下腰，或者干脆平躺垫高膝下，绝不半坐半躺悬空腰部。',
          },
        ],
        commonMyths: [
          {
            myth: '“工作一天太累了，窝在软沙发上葛优躺玩手机最解乏护腰。”',
            reality: '软沙发葛优躺实测腰椎间盘压力是直立时的近 2 倍，且持续把髓核往后挤——躺着不累只是肌肉偷懒，椎间盘正在默默抗议。',
          },
        ],
      },
      annular_bulge_warning: {
        badge: '预警 · 纤维环后外侧膨出',
        title: '后外侧纤维环过载膨出 · 逼近神经根安全边界',
        mechanismBrief: '显著前屈楔压叠加高负荷使椎间盘内压突破 ~1.4–1.9 MPa，髓核沿薄弱的后外侧纤维环鼓出 2.8–4.4 mm，已逼近椎间孔内神经根边缘并开始刺激窦椎神经。',
        symptoms: ['下腰部深层锐痛或掣痛，弯腰穿袜、咳嗽打喷嚏时痛感明显加剧', '单侧臀部至大腿后侧出现间歇性酸胀、发紧或隐约窜麻'],
        possibleConditions: ['L4–L5 / L5–S1 椎间盘膨出或轻中度突出', '急性纤维环外层微撕裂（盘源性腰痛）'],
        temporaryActions: [
          '立即停止所有弯腰提重、仰卧起坐、深前屈拉伸（如坐位体前屈硬压腿）等加重前屈楔压的动作',
          '急性胀痛期可短时仰卧并在双膝下方垫高枕头（或屈膝侧卧双腿夹枕），降低腰椎间盘压力',
          '切勿盲目找非专业人员暴力踩背、硬掰正骨或重手法推拿，建议至骨科/康复医学科评估',
        ],
        redFlags: ['疼痛向小腿或足部放射持续加重、麻木范围扩大或走路跛行，需及时行腰椎 MRI 明确突出程度。'],
        principleToAction: [
          {
            principle: '咳嗽、打喷嚏或弯腰压腿会瞬间推高腹压与椎间盘前侧楔压，把濒临破裂的纤维环进一步撑开。',
            action: '腰疼时打喷嚏可略微抬头挺胸微仰，日常拾物一律改用单膝跪地或屈髋屈膝。',
          },
        ],
        commonMyths: [
          {
            myth: '“腰越僵越要拼命弯腰压腿、做仰卧起坐把筋拉开。”',
            reality: '反复大力前屈正是把髓核往后外侧神经根方向推的“帮凶”！椎间盘膨出期应优先维持脊柱中立与温和伸展，严禁暴力前屈压筋。',
          },
        ],
      },
      nerve_root_impingement: {
        badge: '危象 · 突出压迫神经根',
        title: '髓核后外侧突出顶压神经根 · 急性坐骨神经痛警报',
        mechanismBrief: '直腿弯腰叠加高负重令 L4–L5 椎间盘内压飙破 2.0–2.5 MPa，髓核冲破后外侧纤维环突出 >4.5 mm，直接压迫椎间孔出口神经根与背根神经节（DRG），引爆剧烈放射痛与神经根炎！',
        symptoms: ['从下腰/臀部沿大腿后外侧直窜小腿外侧或足背/足底的电击样、刀割样剧痛或麻木（典型坐骨神经痛）', '直腿抬高受限（抬腿不足 40° 即引发剧烈放散痛），咳嗽用力痛感爆表，严重者出现脚背勾不起或足下垂'],
        possibleConditions: ['急性腰椎间盘突出症伴神经根受压', '高度警惕巨大中央型突出致马尾综合征'],
        temporaryActions: [
          '立即停止负重与弯腰扭转！采用无痛中立卧姿制动休息（仰卧膝下垫枕或健侧卧屈膝夹枕），避免硬扛继续搬物',
          '严禁暴力推拿、踩背、强行掰腰复位——此时外力极易将突出物彻底挤入椎管中央压毁马尾神经！',
          '尽快前往骨科/脊柱外科行体格检查与腰椎 MRI；若触发下方任一马尾红旗，立即急诊！',
        ],
        redFlags: [
          '【最高级脊柱急诊红旗 · 马尾综合征】：突发会阴/骑跨区（鞍区）麻木、排尿困难/尿潴留或大小便失禁、双下肢进行性无力或单足“足下垂”（脚尖勾不起来）——必须立刻急诊手术减压，拖延数小时至数十小时可致永久瘫痪或二便失禁！',
        ],
        principleToAction: [
          {
            principle: '游离或巨大突出髓核已紧贴脆弱神经根与马尾束，暴力正骨施加的瞬间旋转剪切力可能把突出块彻底压碎挤向椎管中央。',
            action: '出现串腿放射麻痛时坚决拒绝路边暴力踩背正骨，先规范医学影像（MRI）看清突出位置与大小。',
          },
          {
            principle: '马尾神经支配盆底括约肌与下肢运动，持续受压缺血超过黄金减压窗将导致不可逆神经坏死。',
            action: '牢记“鞍区麻木 + 二便异常 + 足下垂”三大急诊红旗，出现即刻直奔急诊脊柱外科。',
          },
        ],
        commonMyths: [
          {
            myth: '“腰突压迫神经找个力气大的师傅咔咔正骨按回去就好了。”',
            reality: '已经撕裂突出到椎管里的髓核根本不可能靠手从体外“按回去”！盲目暴力掰腰踩背是临床最常见的把轻中度突出按成急性马尾瘫痪的悲剧诱因。',
          },
        ],
      },
    },
    toothStates: {
      healthy_remin: {
        badge: '稳态 · 再矿化占优',
        title: '牙面 pH 缓冲良好 · 氟磷灰石护盾在线',
        mechanismBrief: '每日进糖频次克制，唾液碳酸氢盐有充足时间把牙面 pH 维持在临界线之上；每日牙线清净邻面菌斑配合留氟护齿，把微孔再矿化牢牢压过脱矿。',
        symptoms: ['冷热酸甜饮食均无明显酸软刺痛', '邻面牙缝清洁无异味，牙龈粉红紧致无自发出血'],
        possibleConditions: ['健康牙釉质再矿化平衡态'],
        temporaryActions: [
          '继续保持正餐集中进食、餐后喝白开水漱口的好习惯',
          '坚持每天睡前用牙线清理全部邻面牙缝，早晚用含氟牙膏巴氏刷牙 2 分钟，刷完吐净泡沫尽量少漱口',
          '每 6–12 个月做一次常规口腔检查与洁牙，早期拦截隐蔽邻面微龋',
        ],
        redFlags: ['若发现牙面出现不透明粉笔样“白斑”或牙缝勾挂食物纤维，说明早期脱矿/邻面龋已萌芽，应尽早请牙医检查。'],
        principleToAction: [
          {
            principle: '氟离子嵌入牙釉质表层生成氟磷灰石，把临界脱矿线从 pH 5.5 压低至 ~4.8，耐酸能力倍增。',
            action: '刷完含氟牙膏后吐掉多余泡沫、别用大量清水反复狂漱（Spit, don’t rinse），让微量氟整夜停留在牙面修复微孔。',
          },
          {
            principle: '牙刷毛仅能清洁约 60% 牙面，两颗牙相贴的邻面牙缝是天然刷毛盲区。',
            action: '睡前花 1 分钟用牙线 C 字贴紧两侧牙面上下轻刮，物理端掉邻面菌斑窝点。',
          },
        ],
        commonMyths: [
          {
            myth: '“天天用牙线会把牙缝越拉越大、越用越漏风。”',
            reality: '恰恰相反！正确贴牙面滑动的牙线比牙缝自然生理间隙细得多，不会撑大牙缝；真正让牙缝变大变黑的是长期不剔菌斑引发的牙周炎牙龈萎缩和邻面蛀洞。',
          },
        ],
      },
      acid_demineralization: {
        badge: '警示 · 酸海净脱矿',
        title: '高频进糖泡在酸海 · 牙釉质持续失矿蚀洞形成',
        mechanismBrief: '牙面反复被菌斑产酸压破临界 pH 线，全天累计脱矿时长远超唾液再矿化修复窗口，邻面盲区牙釉质钙磷加速溶出、形成粉笔样脱矿白斑乃至浅中龋蚀洞。',
        symptoms: ['早期多无明显剧痛（极易被忽视！），仅偶见牙面发涩、邻面塞牙或出现白垩斑/黑线', '吃甜食或酸饮后偶有轻微隐约发酸'],
        possibleConditions: ['牙釉质早期脱矿（白垩斑）', '隐匿性邻面浅龋 / 窝沟浅龋'],
        temporaryActions: [
          '立刻戒掉“把奶茶/可乐/咖啡/零食放在手边每隔 20 分钟抿一口”的习惯，改在正餐集中吃完并清水漱口',
          '睡前务必加用牙线清理全部邻面，换用含氟牙膏（1000–1450 ppm）且刷完吐沫少漱口，帮助早期未成洞白斑逆转再矿化',
          '预约口腔科拍咬翼片检查隐蔽邻面龋——越早微创树脂充填，花钱越少、保留的健康牙体越多',
        ],
        redFlags: ['注意：浅中龋早期往往不痛！不要等到“牙痛得受不了”才去医院，那时往往已烂穿牙本质直逼牙髓。'],
        principleToAction: [
          {
            principle: '每次啜饮含糖饮料都会重新触发 30–40 分钟的 Stephan pH 骤降，频次比单次总糖量更毁牙。',
            action: '两餐之间尽量只喝白开水、纯茶或无糖苏打水，给唾液留出连续数小时的再矿化空窗期。',
          },
          {
            principle: '刚喝完碳酸饮料或柠檬水时牙釉质处于酸软化高峰，立刻大力刷牙会把软化表层直接刷掉（酸蚀磨损）。',
            action: '喝酸饮后先用清水漱口，等待 30 分钟待唾液中和回硬后再刷牙。',
          },
        ],
        commonMyths: [
          {
            myth: '“喝无糖碳酸饮料或纯鲜榨柠檬汁不含蔗糖，全天慢抿就不会伤牙。”',
            reality: '大错！碳酸饮料、柠檬水、醋饮本身自带 pH 2.5–3.5 的强酸性，绕过细菌产酸直接把牙釉质泡进酸海造成酸蚀症；同样不可整天小口慢抿。',
          },
        ],
      },
      dentin_hypersensitivity: {
        badge: '中度警报 · 流体敏感',
        title: '牙本质小管暴露 · 冰水瞬间流体拉扯引发“酸倒牙”',
        mechanismBrief: '牙釉质因酸蚀、邻面龋洞或横刷楔状缺损破损后，下方数万根通向牙髓的微米牙本质小管暴露；冷热甜酸刺激引发小管内液体高速流动（Brännström 效应），机械拉扯髓角 A-δ 神经产生尖锐刺痛。',
        symptoms: ['喝冰水、吸冷风、吃甜食或刷牙触碰牙颈部时瞬间“咯噔”尖锐酸痛', '核心特征：只要把冰水吐掉或避开刺激，酸痛在数秒内迅速完全消失，平时不自发痛'],
        possibleConditions: ['牙本质过敏症（牙颈部楔状缺损 / 酸蚀磨损）', '中龋（龋洞已突破釉质进入牙本质层）', '牙隐裂早期表现'],
        temporaryActions: [
          '立即停止横着大力“拉锯式”刷牙，改用软毛牙刷轻柔巴氏刷牙法；短期改用温水刷牙',
          '选用含氟化物（或硝酸钾、生物活性玻璃/精氨酸封闭小管）的抗敏感牙膏，刷完少漱口甚至睡前可取绿豆大膏体轻涂敏感牙面',
          '尽快去口腔科排查是否有已成洞的邻面中龋或楔状缺损——若已成洞必须尽早补牙封住小管，单靠牙膏无法把洞长回来',
        ],
        redFlags: ['密切观察疼痛时长：一旦从“刺激一走就停”变成“冰水吐掉后仍持续闷痛/跳痛超过几十秒”，说明牙髓已卷入炎症，必须尽快就医！'],
        principleToAction: [
          {
            principle: '小管内液体移动速度越快，对牙髓神经末梢的机械牵拉越强；封闭暴露管口即可切断液压传导。',
            action: '坚持抗敏感含氟牙膏 + 尽早让牙医用树脂充填龋洞/楔状缺损，从物理上把开放小管重新盖严。',
          },
        ],
        commonMyths: [
          {
            myth: '“喝冰水酸倒牙忍忍习惯就好了，或者只用抗敏感牙膏就能治好蛀洞。”',
            reality: '抗敏感牙膏仅对单纯牙釉质磨薄/楔状缺损有效；如果背后藏着已经突破牙本质的邻面蛀洞，拖延不补会很快烂穿到牙髓，花小钱补牙拖成做根管！',
          },
        ],
      },
      acute_pulpitis: {
        badge: '急诊分界 · 急性牙髓炎',
        title: '闭腔牙髓高压充血 · 夜间平躺剧烈跳痛！立即规范牙科治疗',
        mechanismBrief: '深龋细菌已突破牙本质防线侵入被坚硬牙体严密封闭的牙髓腔，炎性渗出与血管充血无处膨胀，腔内压飙升死死压迫三叉神经；夜间平躺头部静脉回流压力升高，导致剧烈搏动性自发跳痛！',
        symptoms: ['冷热刺激撤去后剧痛仍持续数分钟甚至十几分钟不退（化脓期甚至“热痛冷缓解”）', '自发阵发性剧烈跳痛，夜间平躺上床后显著加剧、常常痛醒难以入睡', '疼痛常沿三叉神经放射至同侧太阳穴、耳前或上下颌，患者有时甚至分不清究竟是哪一颗牙在痛'],
        possibleConditions: ['不可逆性急性牙髓炎（闭锁性高压期）', '急性根尖周炎早期（若出现咬合浮出感、一碰就痛）'],
        temporaryActions: [
          '尽快挂口腔科（牙体牙髓科/口腔急诊）！开髓引流减压瞬间即可解除闭腔高压，随后完成规范根管治疗保住患牙',
          '等待就诊期间夜间尽量垫高枕头半卧位（减轻头部充血缓解跳痛），避免冷热过激食物和患侧咀嚼',
          '若痛剧难忍且无药物禁忌，可短期遵说明书服用常规非甾体止痛药（如布洛芬）过渡至天亮看牙医，切忌在患牙洞里乱塞偏方或酒精/花椒烧伤牙龈',
        ],
        redFlags: [
          '【口腔科尽快就诊红旗】：冷热刺激后持续剧痛 + 夜间平躺剧烈跳痛 = 不可逆牙髓炎，抗敏感牙膏和吃消炎药绝对治不好！',
          '【立刻急诊抢救红旗】：若同时出现同侧面颊/下巴迅速红肿、张口受限、吞咽或呼吸困难、高热，提示感染扩散至颌面间隙（间隙感染/蜂窝织炎），必须立刻急诊抗感染切开引流！',
        ],
        principleToAction: [
          {
            principle: '牙髓被极度坚硬的牙本质死死锁在密闭腔内，口服抗生素极难穿透根尖微孔送达高浓药效，更无法降低腔内机械高压。',
            action: '别再买头孢配甲硝唑硬扛！只有牙医钻开髓腔释放高压、彻底清理感染根管，才能真正终结剧痛并保住牙齿。',
          },
        ],
        commonMyths: [
          {
            myth: '“牙痛吃几天消炎药硬扛过去，等过几天不痛了就说明自己好了。”',
            reality: '大错特错！硬扛几天后突然“不痛了”，往往不是好了，而是牙髓神经在高压缺血下彻底烂死了——细菌正悄悄顺着根管冲出根尖孔，准备在颌骨里酝酿根尖囊肿和半边脸肿大的大脓包！',
          },
        ],
      },
    },
    thyroidStates: {
      euthyroid: {
        badge: '稳态 · 甲状腺功能正常',
        title: 'HPT 负反馈轴精准平衡 · 代谢油门处于舒适巡航区',
        mechanismBrief: '滤泡上皮按需摄碘并匀速释放 T4/T3（FT4 12–22 pmol/L），腺垂体接收到恰到好处的负反馈信号，将 TSH 稳在 0.4–4.2 mIU/L，基础代谢率与静息心率平和稳定。',
        symptoms: ['精力充沛、睡眠平稳、对冷热耐受正常', '静息心率平稳（~60–85 次/分），体重与情绪保持稳定'],
        possibleConditions: ['健康内分泌稳态'],
        temporaryActions: [
          '日常保持均衡饮食与正规加碘盐摄入，维持约 120–150 μg/日碘供给',
          '规律作息减少长期极端熬夜应激，女性备孕期或有家族史者体检可顺带查一次甲功',
        ],
        redFlags: ['颈前突然摸到迅速增大的无痛硬结、声音持续嘶哑或吞咽压迫感时，应及时做甲状腺超声评估。'],
        principleToAction: [
          {
            principle: '甲状腺滤泡利用碘原料合成 T3/T4 并储存在胶质腔，维持长达数周的稳定释放缓冲。',
            action: '正常饮食配合加碘盐即可稳住原料，不必迷信极端无碘或盲目狂吃高碘补品。',
          },
          {
            principle: 'TSH 对 FT4 变化呈对数级放大敏感，常比外周症状更早发出偏移信号。',
            action: '年度常规体检或长期不明原因疲劳、情绪剧变时，花一管血查甲功五项是极高性价比的排查。',
          },
        ],
        commonMyths: [
          {
            myth: '“体检查出甲状腺小结节就一定等于甲亢、甲减或甲状腺癌。”',
            reality: '结构（超声结节）与功能（抽血甲功五项）是两回事！大多数良性甲状腺小结节的激素分泌完全正常，只需按 TI-RADS 分级定期随访超声即可。',
          },
        ],
      },
      hypothyroid: {
        badge: '警示 · 甲状腺功能减退 (甲减)',
        title: '代谢油门熄火 · FT4 偏低引爆垂体 TSH 反向飙高',
        mechanismBrief: '因滤泡受损（如桥本氏甲状腺炎）或严重缺碘，血液 FT4/FT3 跌破参考下限；下丘脑-垂体拉响警报疯狂分泌 TSH 催促腺体干活，导致体检单呈现经典的“FT4 ↓、TSH ↑↑”倒置组合，全身产热与代谢大幅降速。',
        symptoms: ['持续嗜睡疲乏、记忆力减退、反应变慢、情绪持续低落（极易被误诊为抑郁或懒惰）', '明显怕冷、面部与眼睑或胫前非凹陷性浮肿、吃得不多却体重上升、皮肤干燥脱发、便秘、心率偏慢'],
        possibleConditions: ['自身免疫性甲状腺炎（桥本氏病）所致原发性甲减', '长期严重缺碘性甲状腺肿伴甲减', '甲状腺术后 / 碘-131 治疗后甲减'],
        temporaryActions: [
          '切勿把持续嗜睡和情绪低落一味归咎于“意志力差”或硬扛——尽快到内分泌科空腹抽血查甲功五项 + 抗甲状腺过氧化物酶抗体（TPOAb）',
          '若确诊甲减，医生开具的左甲状腺素（优甲乐）本质是精准补足人体自身缺乏的 T4 生理激素，需清晨空腹固定时间服用并按医嘱定期复查调量',
          '注意保暖防感染，避免擅自停药或轻信偏方盲目狂补高碘（桥本甲减过量补碘反而可能加重自身免疫攻击）',
        ],
        redFlags: [
          '【黏液性水肿昏迷急诊红旗】：严重甲减患者若出现明显低体温（<35.5°C）、极度嗜睡呼之难醒、呼吸变浅变慢或心动过缓低血压，属危及生命的急症，必须立即急诊抢救！',
        ],
        principleToAction: [
          {
            principle: '垂体通过负反馈感应到血液 FT4 不足，只能拼命拉高 TSH“喊甲状腺加班”，所以甲减反而表现为 TSH 升高。',
            action: '看到体检单上 TSH 箭号向上（↑）时，立刻对照 FT4 看是否偏低，切勿误以为是甲亢而忌碘停药！',
          },
          {
            principle: 'T3 缺乏直接降低全身细胞线粒体产热和神经递质代谢活力，让人从生理层面陷入“低电量慢动作”。',
            action: '遇到长期难以解释的抑郁乏力、怕冷发胖，优先抽一管甲功排查器质性原因，再联合心理或生活方式干预。',
          },
        ],
        commonMyths: [
          {
            myth: '“体检单上 TSH 高出正常值好几倍，肯定就是甲亢！”',
            reality: '完全说反了！TSH 是垂体发出的“催促声”，正是因为甲状腺偷懒/受损导致激素不够（甲减），垂体才急得把 TSH 飙到极高。',
          },
          {
            myth: '“老是犯困、提不起劲、长胖，肯定是自己太懒或者单纯抑郁症。”',
            reality: '甲减是最擅长伪装成“抑郁症”和“亚健康懒散”的内分泌疾病，一管几十块钱的甲功抽血就能避免数年误诊与自我内耗。',
          },
        ],
      },
      hyperthyroid: {
        badge: '警示 · 甲状腺功能亢进 (甲亢)',
        title: '代谢油门卡死狂飙 · FT4 爆表把垂体 TSH 压至接近零',
        mechanismBrief: '在 Graves 病（TRAb 抗体冒充 TSH 持续刺激滤泡）或高功能结节驱动下，大量 T3/T4 涌入血液拉高全身产热与心肌 β₁ 受体敏感度；腺垂体收到极强负反馈抑制而彻底噤声，体检单呈现经典的“FT4/FT3 ↑↑、TSH ↓（常 <0.01）”倒置格局。',
        symptoms: ['不明原因心悸手抖（双手平举细微震颤）、静息心率持续 >100 次/分', '情绪暴躁易怒、焦虑失眠、怕热多汗、胃口大开却体重明显下降、大便次数增多，部分伴眼球突出或颈前肿大'],
        possibleConditions: ['弥漫性毒性甲状腺肿（Graves 病）', '自主高功能甲状腺结节 / 甲状腺炎一过性毒症期'],
        temporaryActions: [
          '尽快前往内分泌科完善甲功五项 + TRAb 抗体 + 甲状腺超声，明确是真性亢进还是甲状腺炎破坏释放',
          '排查确诊期间严控“高碘 + 强交感刺激”：改用无碘盐、暂避海带/紫菜/海鱼等高碘食物，停喝浓咖啡、浓茶与功能饮料以免叠加拉爆心率',
          '暂停剧烈竞技运动与通宵熬夜，防高代谢心脏超负荷诱发房颤或周期性低钾麻痹',
        ],
        redFlags: [
          '【甲亢危象与心脏红旗】：静息心率飙破 130–140 次/分、突发心律严重不齐（房颤）、高热大汗、剧烈吐泻、躁动谵妄，或晨起突发双下肢软瘫无力（甲亢性低钾周期性麻痹），立即急诊！',
        ],
        principleToAction: [
          {
            principle: '外周血液中爆表的 T3/T4 强力压制腺垂体，使垂体彻底停止发出催促信号，TSH 被压到检测试剂下限（<0.01）。',
            action: '看到体检单 TSH 箭头向下（↓）甚至接近零，切莫当成“偏低=甲减”！这恰恰是甲状腺激素过量（甲亢）的最灵敏警报。',
          },
          {
            principle: 'T3 会大幅上调心肌 β₁ 受体密度，让心脏对咖啡因和熬夜肾上腺素产生数倍放大反应。',
            action: '疑似或确诊甲亢期间立即戒断浓咖啡与能量饮料、保证充足休息，能立竿见影减轻心悸手抖并保护心肌。',
          },
        ],
        commonMyths: [
          {
            myth: '“TSH 指标低得快没了，是不是说明我缺甲状腺激素（甲减）？”',
            reality: '刚好相反！TSH 接近零说明血里的 T3/T4 已经多到把垂体“捂嘴噤声”了，绝大多数情况是甲亢，绝不能自己乱买优甲乐或海带补碘！',
          },
          {
            myth: '“最近特别容易发火、睡不着、瘦了十几斤，只是工作压力大脾气差。”',
            reality: '过量 T3 会直接拉高交感神经兴奋度与基础代谢率，把脾气、心率和体重一起推失控——出现手抖怕热消瘦时务必先查甲功五项。',
          },
        ],
      },
      thyroid_storm: {
        badge: '危象 · 甲状腺危象急诊警报',
        title: '高 T3 叠加交感应激共振 · 全身代谢与心脏失代偿风暴',
        mechanismBrief: '极高水平 FT3/FT4 叠加急性感染、外伤、停药或剧烈交感应激，基础代谢率飙破 +60% 以上、心肌 β₁ 受体极度超敏导致静息心率狂飙 >140 次/分，引发致命高热、循环衰竭与中枢谵妄！',
        symptoms: ['突发高热（常 >39°C）伴大汗淋漓、脱水', '心动过速常超过 140 次/分或突发房颤心衰、呼吸急促、剧烈恶心呕吐腹泻、极度烦躁谵妄甚至昏迷'],
        possibleConditions: ['甲状腺危象（Thyroid Storm / 甲状腺毒症危象）'],
        temporaryActions: [
          '立即拨打急救电话送往有急诊/ICU 条件的医院，绝不能在家吃退烧药或喝水硬扛！',
          '等待急救期间保持患者绝对静卧、解开衣领散热（可用温水擦浴物理辅助降温），严禁给予阿司匹林退烧（阿司匹林会竞争置换血浆结合蛋白，瞬间释放更多游离 T4/T3 使危象雪上加霜！）',
          '清晰告知急救医生患者的甲亢病史、近期用药/停药史以及诱发感染或应激经过',
        ],
        redFlags: [
          '【最高级内分泌急诊 · 甲状腺危象】：高热 >39°C + 心率 >140 次/分或房颤 + 大汗呕吐 + 烦躁谵妄/意识障碍，未经及时抢救死亡率极高，必须争分夺秒急诊综合阻断激素合成、释放与 β 受体风暴！',
        ],
        principleToAction: [
          {
            principle: '阿司匹林等水杨酸类药物会把原本结合在血浆转运蛋白上的 T4/T3 挤出来，瞬间放大血液中游离活性激素浓度。',
            action: '甲亢高热疑似危象时严禁自行吞服阿司匹林退烧，应立即急诊采用对乙酰氨基酚、物理降温及规范抗甲状腺+β阻滞剂联合抢救。',
          },
          {
            principle: '未控甲亢患者在感染、手术或擅自停药时最易在数小时内滑向甲状腺危象。',
            action: '确诊甲亢务必遵医嘱规律服药不擅自骤停；遭遇高烧感染或计划手术前必须提前告知医生调整甲功方案。',
          },
        ],
        commonMyths: [
          {
            myth: '“甲亢发高烧、心跳快，吃片阿司匹林退烧睡一觉就能扛过去。”',
            reality: '致命误区！阿司匹林会置换出更多游离甲状腺激素火上浇油，且甲状腺危象进展极快，必须立即送急诊抢救。',
          },
        ],
      },
    },
    pancreasStates: {
      balanced: {
        badge: '稳态 · 血糖平缓且胰管通畅',
        title: '菜肉打底 + 餐后轻活动 · 胰岛从容开锁且酶原安全入肠',
        mechanismBrief: '膳食纤维与蛋白质延缓胃排空，餐后峰值血糖稳在 7.8 mmol/L 以内，胰岛 β 细胞温和脉冲释放胰岛素；同时外分泌腺泡未激活酶原经畅通主胰管与 Vater 壶腹平稳排入十二指肠解锁。',
        symptoms: ['餐后头脑清醒、精力持续平稳，不会出现突发性犯困“晕碳”', '上腹轻松舒适，无饭后剧烈胀痛或饥饿心慌波动'],
        possibleConditions: ['健康内分泌与外分泌双轴稳态'],
        temporaryActions: [
          '继续保持“先蔬菜 → 再蛋白（蛋/鱼/肉/豆）→ 最后主食”的进食顺序，天然削平血糖尖峰',
          '饭后 15–30 分钟起身散步 15 分钟，让骨骼肌收缩直接分担葡萄糖摄取，给胰岛 β 细胞减负',
          '聚餐保持七八分饱、避免一次性叠加高脂油腻与高度烈酒',
        ],
        redFlags: ['若有胆囊结石、高甘油三酯（>5.6 mmol/L）或家族糖尿病史，建议每年体检关注空腹/餐后血糖、HbA1c 与肝胆胰超声。'],
        principleToAction: [
          {
            principle: '餐后 15 分钟骨骼肌轻度收缩通过 AMPK 通路直接把 GLUT4 通道推上细胞膜，不完全依赖胰岛素即可清糖。',
            action: '午饭晚饭后别立刻瘫坐刷手机，起身缓步走 15 分钟是最零成本的护胰岛习惯。',
          },
          {
            principle: '先吃蔬菜和蛋白质可在肠道形成黏稠纤维网并刺激 GLP-1，大幅放慢后续淀粉吸收速度。',
            action: '不用痛苦绝食碳水，仅仅调整同一盘菜的入口顺序就能让血糖曲线从悬崖变成缓坡。',
          },
        ],
        commonMyths: [
          {
            myth: '“为了保护胰岛，必须彻底戒断所有主食碳水一点不吃。”',
            reality: '完全没必要！问题出在“空腹单灌精制糖与高 GI 白米面”引发的垂直尖峰，配合蔬菜蛋白垫底、杂粮替代部分精米白面并餐后散步即可稳住血糖。',
          },
        ],
      },
      glucose_spike: {
        badge: '提醒 · 高 GI 血糖过山车（餐后晕碳）',
        title: '精制碳水垂直冲顶 · 胰岛素超调引发反应性低血糖低谷',
        mechanismBrief: '高升糖负荷精制碳水让餐后 45 分钟血糖冲破 9.5–10.5 mmol/L，胰岛 β 细胞被迫超调狂喷胰岛素紧急降糖，滞后效应在餐后 2–3 小时把血糖拉穿至 <3.9 mmol/L，触发脑能量骤降与交感求糖反跳。',
        symptoms: ['饭后 40–90 分钟眼皮发沉、昏沉想睡、注意力断崖（典型“晕碳”）', '餐后 2–3 小时突然心慌手抖、冒虚汗、饥饿焦躁，强烈想再喝奶茶或吃甜点'],
        possibleConditions: ['高 GI 餐后血糖剧烈波动', '餐后反应性低血糖（早期高胰岛素血症超调表现）'],
        temporaryActions: [
          '下一餐立刻实践“先菜肉、后主食”：先吃够一掌心蛋白质与一盘绿叶菜，主食减精增粗并放最后吃',
          '饭后 15 分钟去楼下或走廊轻快散步 15 分钟，避免吃完立刻坐着或趴桌午睡',
          '戒掉空腹喝全糖奶茶、果汁或甜面包当正餐的习惯，防止 β 细胞每天承受数次过山车冲击',
        ],
        redFlags: ['若反复出现餐前/餐后心慌冷汗发晕且测指尖血糖 <3.9 mmol/L，或伴有明显口渴多尿、体重异常下降，应到内分泌科查 OGTT 与胰岛素释放试验。'],
        principleToAction: [
          {
            principle: '“餐后犯困 + 3 小时后饿到发抖”本质是高 GI 冲峰引爆的胰岛素超调反应，而非身体真的缺糖。',
            action: '饿得发抖时别再猛灌甜饮料开启下一轮过山车，先补充一小把原味坚果、酸奶或水煮蛋稳住曲线。',
          },
        ],
        commonMyths: [
          {
            myth: '“午饭吃完特别困，说明大脑缺血、消化把血全抢走了，多吃两碗米饭补能量就好。”',
            reality: '吃更多精白米面只会把血糖峰和胰岛素超调推得更猛、困得更沉！削减精制碳水占比 + 菜肉先行 + 散步 15 分钟才能真正摆脱午后昏沉。',
          },
        ],
      },
      insulin_resistance: {
        badge: '警示 · 胰岛素抵抗与 β 细胞过劳',
        title: '外周细胞“锁芯生锈” · 高胰岛素仍压不住餐后高血糖平台',
        mechanismBrief: '长期高糖过山车、久坐与内脏脂肪堆积使骨骼肌与肝脏的胰岛素受体脱敏（HOMA-IR 明显升高）；即便 β 细胞拼命超量分泌 2–3 倍胰岛素，葡萄糖依然滞留血液（峰值 >11–13 mmol/L），正加速消耗 β 细胞储备。',
        symptoms: ['餐后持续疲倦口干、午后精力垮塌、腹型肥胖腰围增粗、颈后/腋下皮肤粗糙发黑（黑棘皮征）', '体检可见空腹血糖受损、糖化血红蛋白（HbA1c）逼近或超过 5.7%–6.5%，伴甘油三酯偏高与脂肪肝'],
        possibleConditions: ['外周胰岛素抵抗 / 糖尿病前期（IGT/IFG）', '代谢综合征 / 早期 2 型糖尿病风险'],
        temporaryActions: [
          '抓住可逆黄金期：每周坚持 150 分钟有氧 + 2 次大肌群抗阻训练，重新唤醒骨骼肌 GLUT4 受体敏感度',
          '每餐严格执行“先蔬菜蛋白再主食”+ 餐后散步 15 分钟，把精制甜饮料与宵夜清零',
          '尽快去医院检测空腹血糖、餐后 2 小时血糖、糖化血红蛋白（HbA1c）与血脂肝功，切勿只看单一空腹血糖',
        ],
        redFlags: ['若出现明显“三多一少”（口渴多饮、多尿、多食但消瘦）、视物模糊、伤口难愈，或自测随机血糖 ≥11.1 mmol/L，务必及时内分泌科规范诊治。'],
        principleToAction: [
          {
            principle: '胰岛素抵抗早期，β 细胞靠加倍加班勉强把“空腹血糖”压在正常线内，但餐后血糖和血胰岛素早已爆表。',
            action: '高危人群（腹型肥胖、脂肪肝、家族史、黑棘皮）体检别只查空腹血糖，应加测餐后 2 小时血糖与 HbA1c！',
          },
          {
            principle: '骨骼肌抗阻增肌与减掉内脏脂肪可直接清除肌细胞内异位脂滴，从分子层面给生锈的受体“除锈”。',
            action: '把每周力量训练和每日餐后 15 分钟步行落成固定日程，多数早期胰岛素抵抗完全可逆！',
          },
        ],
        commonMyths: [
          {
            myth: '“体检空腹血糖 5.8 没超标，说明我的胰岛完全健康，喝奶茶熬夜没关系。”',
            reality: '高危盲区！很多胰岛素抵抗者在空腹血糖升高前 5–10 年，餐后血糖与胰岛素负荷早已严重超标，等空腹超标时 β 细胞功能往往已损失近半。',
          },
        ],
      },
      acute_pancreatitis: {
        badge: '急诊危象 · 急性坏死性胰腺炎警报',
        title: 'Vater 壶腹痉挛/胆石堵口 · 消化酶管内提前激活“自我消化”',
        mechanismBrief: '暴饮暴食叠加高脂与烈酒使主胰管内压飙破 45–65 mmHg，Vater 壶腹出口闭塞令强效胰蛋白酶在腺体内提前解锁并级联引爆脂肪酶“自我消化”，血清脂肪酶/淀粉酶暴涨 >3 倍上限，伴剧烈炎症渗漏与休克风险！',
        symptoms: ['大油大酒聚餐后突发持续、剧烈的中上腹“刀割样”或钻痛，绝非一阵一阵的轻微胃痛', '疼痛典型呈“束带状”向两侧腰背部放射，前倾弯腰抱膝姿势稍可减轻，伴反复剧烈恶心呕吐（吐后腹痛仍不缓解）、腹胀发热甚至冷汗休克'],
        possibleConditions: ['胆源性 / 高脂血症性 / 酒精性急性胰腺炎（重症可进展为坏死性胰腺炎与多器官衰竭）'],
        temporaryActions: [
          '【绝对禁食、绝对禁水】：哪怕喝一小口温水或吃一口清粥，都会通过神经激素反射刺激胰腺继续喷出消化酶，直接加重自我消化！',
          '【绝不自行吃止痛药硬扛】：止痛药止不住胰腺坏死和腹腔内渗液休克，反而会掩盖腹膜刺激征与病情恶化信号！',
          '立即拨打 120 或由家人直送急诊，第一时间查血清淀粉酶/脂肪酶（常飙升至正常上限 3 倍以上）及腹部增强 CT，尽快接受静脉补液、抑酶与监护抢救！',
        ],
        redFlags: [
          '【致命急诊红旗 · 立即就医】：大油大酒或胆结石病史者突发持续剧烈中上腹刀割痛、向腰背呈束带状放射且弯腰稍缓，伴反复呕吐、心率增快、呼吸急促、少尿冷汗或腰肋/脐周青紫淤斑（Grey-Turner/Cullen 征），分秒必争立即急诊抢救！',
        ],
        principleToAction: [
          {
            principle: '经口摄入任何食物或水都会经十二指肠分泌促胰液素与 CCK，强行命令发炎坏死的胰腺继续释放消化酶。',
            action: '一旦怀疑急性胰腺炎，在抵达医院前必须严格“零进食、零喝水”，改由急诊医生通过静脉通道补液维持循环。',
          },
          {
            principle: '急性胰腺炎早期最具特异性的床旁信号是“持续刀割痛 + 束带状向背放射 + 呕吐后不缓解 + 弯腰稍缓”。',
            action: '别当普通急性胃肠炎吃胃药止痛片睡到天亮，立刻去急诊抽血查血清脂肪酶/淀粉酶并做腹部 CT 排查坏死！',
          },
        ],
        commonMyths: [
          {
            myth: '“聚餐吃撑喝高了肚子剧痛、吐个不停，吃两片止痛药喝点热水睡一觉就好了。”',
            reality: '极其致命！重症急性胰腺炎可在 24–48 小时内发展为休克与多器官衰竭；喝水会刺激胰酶火上浇油，吃止痛药会掩盖生死信号，必须绝对禁水禁食立即急诊！',
          },
          {
            myth: '“急性胃炎吐完会舒服很多，急性胰腺炎吐完也一样吧？”',
            reality: '恰恰相反！急性胰腺炎的标志性特点就是“反复呕吐后中上腹剧痛丝毫不减轻”，并常伴腰背束带放射痛，遇到这种情况千万别在家拖延！',
          },
        ],
      },
    },
    pelvisMaleStates: {
      normal: {
        badge: '稳态 · 血供通畅',
        title: '精索解剖舒展 · 睾丸动脉与静脉回流通畅',
        mechanismBrief: '精索无扭转，睾丸动脉持续稳定灌注，蔓状静脉丛顺畅回流，阴囊彩色多普勒显示清晰均匀血流信号。',
        symptoms: ['双侧阴囊位置自然对称、无突发剧痛与红肿', '日常活动与睡眠无单侧牵扯坠痛'],
        possibleConditions: ['健康精索与睾丸血供稳态'],
        temporaryActions: [
          '牢记青春期及青年男性突发单侧阴囊剧痛的“黄金 6 小时”急救常识',
          '若既往曾出现反复突发一侧阴囊剧痛又在数十分钟后自行缓解（间歇性扭转），也应主动到泌尿外科门诊评估',
        ],
        redFlags: ['任何时候突发单侧阴囊剧痛（尤其深夜痛醒或伴恶心呕吐），切勿等待观察，立即急诊！'],
        principleToAction: [
          {
            principle: '精索扭转多源于先天性高位鞘膜附着（钟摆畸形），常在夜间或运动时骤发。',
            action: '提前建立“突发蛋痛 = 6 小时急诊”的家庭共识，打破青少年害羞不敢说的心理壁垒。',
          },
        ],
        commonMyths: [
          {
            myth: '“睾丸扭转只有踢球撞到才会发生，睡在床上不可能扭转。”',
            reality: '恰恰相反！相当高比例的睾丸扭转是在安静睡眠中（提睾肌夜间不自主收缩）突然痛醒发作的。',
          },
        ],
      },
      venous_congestion: {
        badge: '预警 · 早期静脉淤血绞窄',
        title: '精索初拧（约 180°）· 蔓状静脉丛率先受阻肿胀',
        mechanismBrief: '壁薄低压的蔓状静脉丛已率先受压闭塞，动脉血仍勉强泵入却难以回流，坚韧白膜内压力迅速飙升并可能随时加重至完全动脉断流。',
        symptoms: ['单侧阴囊突发明显胀痛或剧痛，开始肿大发硬', '可伴同侧腹股沟或下腹隐痛牵扯感、轻度恶心'],
        possibleConditions: ['早期不完全精索扭转（高危向完全扭转进展）', '需急诊彩超与急性附睾炎鉴别'],
        temporaryActions: [
          '立刻停止任何活动，不要自行揉按、热敷或服用止痛药观察',
          '立即前往有急诊超声条件的医院泌尿外科，行阴囊彩色多普勒超声明确血流',
        ],
        redFlags: ['若疼痛在短时间内骤然加剧、阴囊明显上提或出现呕吐，提示扭转已加重至完全动脉闭塞，刻不容缓！'],
        principleToAction: [
          {
            principle: '180° 早期扭转虽尚未彻底断流，但白膜内淤血水肿会迅速反压微动脉，随时滑向 360° 完全绞窄。',
            action: '趁尚处于黄金早期窗口立刻做阴囊彩超，把危险扼杀在不可逆缺血之前。',
          },
        ],
        commonMyths: [
          {
            myth: '“只是有点胀痛，先拿热毛巾敷一敷活血消肿，明天再看。”',
            reality: '大忌！热敷会加速睾丸代谢耗氧并加重充血水肿，大幅缩短缺血耐受时间。',
          },
        ],
      },
      golden_window_emergency: {
        badge: '急诊 · 黄金 6 小时保睾窗',
        title: '精索完全扭转（≥360°）· 动脉断流！立刻争分夺秒手术复位',
        mechanismBrief: '精索绕轴拧紧已切断睾丸动脉供血，阴囊彩超血流信号锐减或消失；当前仍处于关键保睾时间窗内，每早复位 1 小时都在大幅拯救生精与内分泌功能！',
        symptoms: ['突发难以忍受的单侧阴囊剧痛（常深夜痛醒）', '用手托起阴囊疼痛丝毫不缓解（Prehn 征阴性）', '患侧睾丸位置明显上提或呈横位、触痛拒按，常伴恶心呕吐与下腹痛'],
        possibleConditions: ['急性完全性精索/睾丸扭转（泌尿外科顶级时间窗急症）'],
        temporaryActions: [
          '立即前往就近有泌尿外科急诊手术能力的医院，沿途禁食禁水（为急诊麻醉手术抢出时间！）',
          '严禁热敷、严禁自行强行旋转揉捏复位（方向拧反会彻底加重绞窄）、严禁吃止痛药硬扛到天亮',
          '到急诊分诊台第一时间清晰说出“突发单侧阴囊剧痛 + 发病准确时间点”，走急诊彩超与绿色通道',
        ],
        redFlags: [
          '【最高级黄金 6 小时急诊】：突发单侧阴囊剧痛 + 托起不缓解 + 彩超血流消失 = 立即急诊手术探查复位固定，绝不拖延！',
        ],
        principleToAction: [
          {
            principle: '6 小时内解除机械绞窄并恢复动脉灌注，保睾存活率可达 90%–100%；超过 6 小时后每多拖 1 小时存活率断崖暴跌。',
            action: '发现即禁食水直奔急诊做阴囊彩超与手术复位，切勿心存侥幸熬夜硬忍。',
          },
        ],
        commonMyths: [
          {
            myth: '“深夜不好意思叫醒父母，又怕是小事白跑急诊，先忍到天亮再去门诊。”',
            reality: '这是临床导致青少年丢掉睾丸的最常见悲剧！凌晨 2 点忍到早上 8 点就已经耗尽整整 6 小时黄金窗，必须立刻喊醒家人急诊！',
          },
          {
            myth: '“挂两天消炎针治附睾炎试试，不行再做超声。”',
            reality: '抗生素对机械绞窄零作用！任何急性单侧阴囊剧痛必须先用阴囊彩超排除扭转，绝不能盲目按发炎输液耽误。',
          },
        ],
      },
      irreversible_necrosis: {
        badge: '危重 · 超时缺血坏死高危',
        title: '延误超 12 小时 · 睾丸实质紫绀坏死风险极高',
        mechanismBrief: '动脉断流持续过久已越过黄金 6 小时与 12 小时红线，生精小管与实质细胞发生广泛缺血性坏死，预计保睾存活率跌破临界值，须立刻急诊手术评估并保护对侧。',
        symptoms: ['患侧阴囊持续高度红肿硬实，甚至出现皮温改变', '极具欺骗性的“假性缓解”：因内部感觉神经同步坏死，钻心锐痛反而变得发钝减轻'],
        possibleConditions: ['延误性睾丸扭转伴睾丸缺血坏死'],
        temporaryActions: [
          '即使疼痛有所减轻或已拖延超过 12 小时，仍必须立刻前往泌尿外科急诊！',
          '术中医生将直视评估复位后血运能否恢复；若已不可逆坏死需妥善处理以防感染与自身免疫损伤，并通常同步固定对侧睾丸防止日后再扭',
        ],
        redFlags: [
          '【切勿被“痛感变钝”欺骗】：剧痛硬扛十余小时后变钝往往是坏死信号而非自愈，且需紧急手术固定保护另一侧健康睾丸！',
        ],
        principleToAction: [
          {
            principle: '钟摆畸形多为双侧解剖变异；单侧扭转坏死若不处理且不固定对侧，剩余健康一侧日后仍面临极高扭转风险。',
            action: '哪怕已超时也必须立刻急诊手术评估，并遵医嘱做好对侧睾丸预防性固定。',
          },
        ],
        commonMyths: [
          {
            myth: '“拖了一天现在居然没那么疼了，说明精索自己转回去了，不用去医院。”',
            reality: '极其危险的假象！缺血坏死会毁掉痛觉神经让人错以为好转，延误清创与对侧保护会危及未来生育与激素功能。',
          },
        ],
      },
    },
    pelvisFemaleStates: {
      normal: {
        badge: '稳态 · 无活动出血',
        title: '卵泡期 / 盆腔血管平稳 · 无游离积血',
        mechanismBrief: '当前处于卵泡期或黄体张力平稳阶段，卵巢包膜完整、无活动性毛细血管撕裂，直肠子宫陷凹无异常积血。',
        symptoms: ['下腹柔软无突发单侧撕裂剧痛', '无肛门坠胀感，血压与心率平稳'],
        possibleConditions: ['健康生理周期稳态'],
        temporaryActions: [
          '了解自身月经周期：排卵后至来月经前约 7–10 天为黄体期，期间剧烈运动或腹部撞击后如突发单侧下腹痛须保持警觉',
        ],
        redFlags: ['任何时期突发单侧下腹撕裂样剧痛、伴肛门坠胀或头晕冒冷汗，均须立刻急诊超声排查。'],
        principleToAction: [
          {
            principle: '卵泡期（周期前半段）尚无成熟高血管黄体；进入黄体期后新生毛细血管迅速增生变脆。',
            action: '经前一周适当避免腹部猛烈外力撞击，出现异常撕裂痛第一时间对照周期线索就医。',
          },
        ],
        commonMyths: [
          {
            myth: '“只有生过孩子或年纪大了才会得妇科急腹症，年轻女生下腹痛全都是普通痛经。”',
            reality: '卵巢黄体破裂恰恰最高发于 18–35 岁排卵旺盛的年轻女性，把经前突发撕裂痛当普通痛经硬扛是最常见隐患。',
          },
        ],
      },
      luteal_tension: {
        badge: '高敏窗 · 经前黄体充血高峰',
        title: '成熟黄体充血饱满（第 18–26 天）· 包膜完整但血管较脆',
        mechanismBrief: '排卵后成熟黄体已长满密集薄壁毛细血管，尚无撕裂出血，但对剧烈跳跃、腹部外力撞击或腹压骤升处于高度敏感窗口。',
        symptoms: ['可能仅有极轻微的一侧下腹隐胀或完全无不适', '无持续撕裂痛、无肛门坠胀及头晕'],
        possibleConditions: ['生理性排卵后黄体高峰期 / 轻度黄体囊肿张力增高'],
        temporaryActions: [
          '正常温和运动无碍，但尽量避免腹部直接撞击、高强度核心骤然冲撞及过度憋气用力排便',
          '若在此期间突发单侧下腹剧痛，立刻停下休息并留意是否出现肛门坠胀或头晕心慌',
        ],
        redFlags: ['一旦隐胀转为突发撕裂样剧痛或持续加重，严禁吃止痛药硬睡，立即急诊超声！'],
        principleToAction: [
          {
            principle: '经前期成熟黄体的新生毛细血管缺乏弹性平滑肌保护，腹压瞬间飙升最易诱发撕裂。',
            action: '经前保持排便通畅、避免腹部猛击；突发剧痛时切忌揉腹和热敷。',
          },
        ],
        commonMyths: [
          {
            myth: '“经前右边小腹隐隐发胀，用力按摩揉一揉、贴暖宝宝就能散开。”',
            reality: '高张力黄体最怕外力按压与局部扩血管热敷——暴力揉腹反而可能亲手把完好的黄体按破出血！',
          },
        ],
      },
      active_internal_bleed: {
        badge: '急诊 · 盆腔活动性内出血',
        title: '黄体毛细血管撕裂 · 血液涌入直肠子宫陷凹！',
        mechanismBrief: '黄体包膜裂口正持续向盆腔渗血，游离血液受重力聚在道格拉斯窝刺激直肠前壁；此时绝不能吃止痛药掩盖疼痛，必须立刻急诊超声评估出血量并查 hCG 排除异位妊娠！',
        symptoms: ['突发一侧下腹撕裂样或刀割样剧痛，随后向全下腹扩散', '强烈且典型的“肛门坠胀感”（总想排便却排不出）', '伴恶心、面色偏白或起身轻微头晕心慌'],
        possibleConditions: ['卵巢黄体破裂伴盆腔积血', '必须同步紧急排除：异位妊娠（宫外孕）破裂、卵巢囊肿蒂扭转'],
        temporaryActions: [
          '立刻停止一切活动并保持平卧位，立即由家人陪同前往急诊妇科（或呼叫急救）',
          '严禁自行口服布洛芬等止痛药（掩盖病情且干扰凝血），严禁热敷小腹与揉按腹部，沿途暂时禁食禁水以备必要时急诊手术',
          '到达急诊主动配合盆腔超声 + 血/尿 hCG（妊娠试验）+ 血常规监测，由医生评估保守止血观察或微创腹腔镜止血',
        ],
        redFlags: [
          '【盆腔内出血急诊红旗】：经前突发单侧下腹撕裂剧痛 + 肛门坠胀感 = 立刻急诊妇科超声 + hCG，绝不硬扛！',
        ],
        principleToAction: [
          {
            principle: '血液流向最低的直肠子宫陷凹压迫直肠才会产生肛门坠胀，说明腹腔内已出现明显游离积血。',
            action: '把“下腹剧痛 + 肛门坠胀”当成最高级警报，直接平卧送医，不靠止痛药扛夜。',
          },
          {
            principle: '异位妊娠（宫外孕）破裂的腹痛、肛门坠胀和盆腔积血表现与黄体破裂几乎完全重叠。',
            action: '育龄女性急腹痛务必坦诚配合血/尿 hCG 检测，几分钟即可排除致命宫外孕。',
          },
        ],
        commonMyths: [
          {
            myth: '“肯定是提前痛经了，吃两颗布洛芬贴个暖宝宝睡一觉就好了。”',
            reality: '极其危险！止痛药只会麻痹痛觉让你错过抢救窗，热敷还会扩张破裂血管让盆腔内出血越流越猛！',
          },
        ],
      },
      hemorrhagic_shock_alert: {
        badge: '危象 · 失血性休克警报',
        title: '大量腹腔内出血 · 休克指数飙升！立即急救抢救',
        mechanismBrief: '盆腔游离积血已逼近或突破 800–1000 mL，血红蛋白进行性下降，休克指数（HR/SBP）跨过警戒线——血管代偿随时可能彻底崩溃，危及生命！',
        symptoms: ['头晕眼花、站起眼前发黑甚至晕厥', '全身冒冷汗、面色及口唇苍白、四肢湿冷', '心慌气短、脉搏细速（心率 >110 次/分）、全腹压痛反跳痛与剧烈肛门坠胀'],
        possibleConditions: ['黄体破裂大出血致失血性休克', '异位妊娠（输卵管妊娠）破裂大出血致失血性休克'],
        temporaryActions: [
          '立即拨打 120 急救电话！切勿让患者自行步行或独自打车强撑',
          '等待救护车期间让患者绝对平卧（可轻度垫高下肢以利回心血量）、注意保暖、严禁喂水进食，持续呼唤观察意识',
          '到院后配合急诊开通静脉通路扩容输血、快速床旁超声 + hCG，必要时争分夺秒行急诊腹腔镜止血手术',
        ],
        redFlags: [
          '【最高级生命危象】：下腹剧痛伴头晕晕厥、大汗湿冷、口唇苍白或心率骤升（SI ≥ 1.0）= 腹腔大出血失血性休克，立即呼叫 120 抢救！',
        ],
        principleToAction: [
          {
            principle: '年轻女性在失血早期靠心率飙升代偿血压，一旦出现冷汗头晕晕厥，说明总血容量已丢失超过 15%–25%。',
            action: '立即平卧保暖并呼叫急救车，严禁再服用任何止痛药或进食喝水延误急诊手术麻醉。',
          },
        ],
        commonMyths: [
          {
            myth: '“没看到阴道流血，只是肚子痛和头晕，肯定不是大出血。”',
            reality: '大错特错！黄体破裂和宫外孕破裂都是“腹腔内出血”，上千毫升鲜血全积在肚子里，体表和阴道可以滴血不见！',
          },
        ],
      },
    },
    gallbladderStates: {
      normal_emptying: {
        badge: '稳态 · 规律排空',
        title: '胆汁浓缩适度 · CCK 规律温和排空',
        mechanismBrief: '空腹间隔合理（<10 h），胆汁浓缩在 5–8 倍左右且胆固醇饱和指数 CSI < 1.0；含适量油脂的餐食温和唤醒十二指肠 CCK，胆囊规律收缩、Oddi 括约肌顺畅开放，胆汁更新换代无瘀滞。',
        symptoms: ['餐后右上腹轻松舒适，无闷胀、反油或隐痛', '大便色泽正常（黄褐色），消化吸收平稳'],
        possibleConditions: ['健康肝胆排空稳态'],
        temporaryActions: [
          '坚持每天吃早饭，每餐保留少量健康油脂（鸡蛋、坚果、橄榄油等）维持 CCK 规律节律',
          '保持充足饮水与适度规律运动，避免长期久坐与暴饮暴食',
        ],
        redFlags: ['体检腹部超声若首次发现无症状小结石，也建议定期随访并在饮食上严格规律三餐、避免高油暴食。'],
        principleToAction: [
          {
            principle: '胆囊每天靠进餐时十二指肠分泌的 CCK 完成“旧汁排空、新汁换水”。',
            action: '哪怕早上再忙，吃一颗水煮蛋配全麦面包，也远比空腹硬扛到中午更能保护胆囊。',
          },
          {
            principle: '适度膳食脂肪触发温和排空，而长期零脂会让胆囊变成“只进不出”的死水潭。',
            action: '科学减脂应控制总热量并保留每天 20%–30% 优质脂肪，拒绝极端无油水煮餐。',
          },
        ],
        commonMyths: [
          {
            myth: '“胆汁是胆囊造的，不吃油就能让胆囊好好休息不长结石。”',
            reality: '恰恰相反！胆汁是肝脏 24 小时不停造的，不吃油胆囊才“停工蓄死水”，越浓缩越容易析出胆固醇结石。',
          },
        ],
      },
      bile_stasis_crystals: {
        badge: '警示 · 过度浓缩析晶',
        title: '空腹瘀滞 / 零脂滞留 · 胆固醇过饱和析出结晶',
        mechanismBrief: '空腹超过 12–16 小时或长期零脂饮食使胆囊缺乏 CCK 排空信号，胆汁浓缩逼近 10 倍以上、CSI 越过 1.0 溶解上限，游离胆固醇在胆囊底析出结晶与胆泥，并随时间逐步滚雪球增大。',
        symptoms: ['早期多无明显剧痛（“静止性胆泥/结石”极易被忽视）', '部分人餐后偶感右上腹轻度闷胀、嗳气，常被误当成“老胃病”'],
        possibleConditions: ['胆囊胆泥淤积（Biliary Sludge）', '早期无症状胆固醇结石形成期'],
        temporaryActions: [
          '立即恢复规律早餐与三餐节律，每餐摄入适量健康油脂（10–20 g）温和唤醒胆囊排空',
          '若正在减重，放慢减脂速度至每周 ≤0.5–1 kg，杜绝极端断食与零脂水煮饮食',
          '年度体检建议做一次空腹肝胆胰脾超声，明确囊内有无胆泥或结石进展',
        ],
        redFlags: ['一旦开始出现餐后尤其是高油餐后的右上腹阵发胀痛或隐痛，应尽快肝胆外科/消化科行超声评估，切勿拖成急性嵌顿。'],
        principleToAction: [
          {
            principle: '空腹 >12–16 小时令胆汁盐-卵磷脂微胶粒过载（CSI > 1.0），直接驱动胆固醇微晶成核。',
            action: '把晚饭到次日早饭的间隔尽量控制在 12 小时左右，及时用温和早餐清空隔夜高浓胆汁。',
          },
        ],
        commonMyths: [
          {
            myth: '“我顿顿吃纯水煮青菜一点油都不沾，绝对不可能得胆固醇结石。”',
            reality: '大错！胆固醇结石 80% 源自肝脏内源分泌与胆囊长期不排空浓缩，极端无油节食与暴瘦恰恰是胆结石高危诱因。',
          },
        ],
      },
      biliary_colic: {
        badge: '警报 · 胆囊颈卡石绞痛',
        title: '油腻大餐触发 CCK 猛缩 · 结石嵌顿胆囊颈引爆胆绞痛',
        mechanismBrief: '高脂餐食激发强烈 CCK 收缩，将结石推进狭窄且带螺旋瓣的胆囊颈（哈特曼袋）卡死；胆囊对抗梗阻强力等长收缩，腔内压飙升（>45 mmHg），剧烈牵拉囊壁痛觉神经！',
        symptoms: ['餐后 30 分钟–2 小时突发右上腹剧烈、持续性绞痛或钻顶样痛，常向右肩胛部或后背放射', '伴恶心、呕吐、出冷汗、辗转难安，深吸气按压右侧肋缘下痛得屏气（Murphy 征阳性）'],
        possibleConditions: ['急性胆绞痛（结石嵌顿胆囊颈）', '急性结石性胆囊炎早期'],
        temporaryActions: [
          '立刻禁食、停止一切进水进油，绝对不要喝香油/橄榄油或吃高油食物“排石”',
          '不要自行盲目服用强效止痛药硬扛，以免掩盖胆囊穿孔或胆管梗阻恶化',
          '若疼痛持续超过 3–6 小时不缓解，尽快前往医院急诊查肝胆超声、血常规与肝功胆红素',
        ],
        redFlags: [
          '右上腹剧痛持续 >6 小时不缓解，或压痛扩散至全腹、发硬（警惕急性化脓性胆囊炎/穿孔）',
          '一旦合并发烧寒战或皮肤眼白发黄，立刻急诊！',
        ],
        principleToAction: [
          {
            principle: '结石卡在胆囊颈时，任何油脂或食物都会继续刺激十二指肠释放 CCK，让胆囊痉挛越缩越紧。',
            action: '发作期严格禁食禁油并及时就医解痉评估，切忌听信偏方“喝油排石”。',
          },
        ],
        commonMyths: [
          {
            myth: '“右上腹餐后痛肯定是胃炎或吃撑了，吃颗胃药或喝杯热牛奶压一压就好。”',
            reality: '危险误判！胆绞痛常被误认为胃痛，喝含脂热牛奶反而再次触发 CCK 让胆囊猛缩加重卡石！',
          },
          {
            myth: '“喝一大杯橄榄油加柠檬汁能把胆结石软化排出来。”',
            reality: '伪科学且极其危险！大量油脂会猛拉 CCK 强力挤石头，极易把结石卡死在胆总管引发急性胰腺炎或化脓性胆管炎。',
          },
        ],
      },
      acute_cholangitis: {
        badge: '急诊红旗 · Charcot 三联征',
        title: '持续嵌顿化脓梗阻 · 高度警惕急性化脓性胆管炎！立即急诊',
        mechanismBrief: '结石持续卡死胆囊颈或掉入胆总管引起胆道高压梗阻，胆汁逆流瘀滞并继发肠道细菌爆发繁殖，细菌与内毒素冲破胆血屏障入血，随时进展为感染性休克！',
        symptoms: ['右上腹持续剧烈疼痛、明显压痛反跳痛（Murphy 征强阳性）', '突发高热（>39℃）伴剧烈打寒战', '皮肤与眼白发黄（黄疸）、尿液呈深浓茶色，甚至出现烦躁嗜睡、血压下降（Reynolds 五联征）'],
        possibleConditions: ['急性梗阻性化脓性胆管炎（AOSC）', '急性坏疽性/化脓性胆囊炎或胆源性急性胰腺炎'],
        temporaryActions: [
          '立即前往医院急诊或拨打 120，切勿等待天亮或在家输普通消炎水硬撑',
          '严格禁食禁水，严禁擅自服用退烧止痛药掩盖休克信号',
          '急诊需第一时间静脉强效抗感染、补液抗休克，并评估急诊 ERCP 取石引流或胆道减压',
        ],
        redFlags: [
          '极危重急诊红旗（Charcot 三联征）：右上腹剧痛 + 高热寒战 + 皮肤/眼白发黄 → 立即急诊抢救！',
          '若进一步出现意识模糊、嗜睡、面色苍白冷汗或血压下降（Reynolds 五联征），提示感染性休克，争分夺秒呼叫 120！',
        ],
        principleToAction: [
          {
            principle: '高压梗阻胆道就像被堵死的化脓高压锅，单纯口服抗生素根本透不进高压胆汁，细菌会持续入血引发休克。',
            action: '凑齐“痛 + 高热寒战 + 黄疸”必须立刻急诊解除梗阻（如 ERCP 引流）并静脉抗休克。',
          },
        ],
        commonMyths: [
          {
            myth: '“胆结石犯了发点烧很正常，吃两片退烧药睡一觉退烧就好了。”',
            reality: '致命误区！右上腹痛叠加高热寒战与黄疸是急性化脓性胆管炎的经典警报，延误数小时即可恶化为感染性休克！',
          },
        ],
      },
    },
    kneeStates: {
      healthy_cushion: {
        badge: "稳态 · 减震顺滑且无析晶",
        title: "透明软骨饱满、半月板完整 · 血尿酸稳在 420 μmol/L 溶解线内",
        mechanismBrief: "胫股接触应力保持在 1.2–2.4 MPa 生理区间，3.3–3.6 mm 透明软骨与 C 形半月板平稳分担负荷；血尿酸低于 420 μmol/L，滑液清澈（2–4 mL）无针状尿酸盐结晶析出。",
        symptoms: ["上下楼梯、平路快走顺滑无弹响，屈伸活动范围完整无僵硬", "膝周轮廓清晰，无肿胀、发热或夜间隐痛"],
        possibleConditions: ["健康膝关节力学与尿酸稳态"],
        temporaryActions: [
          "保持规律低冲击运动（平路快走、游泳、骑行）并每周练 2–3 次股四头肌与臀中肌，给软骨持续提供“挤压-回弹”滑液滋养",
          "每日足量饮白水（常规约 1.5–2 L，心肾受限者遵医嘱），少喝含果糖饮料与酒精，维持血尿酸低于 420 μmol/L",
          "降温或空调直吹环境注意膝部保暖，维持局部滑液温度与稳定循环",
        ],
        redFlags: ["若体检发现无症状血尿酸持续 >420 μmol/L，或运动后反复出现膝关节肿胀积液，应及时咨询风湿免疫科或骨科评估基线风险。"],
        principleToAction: [
          {
            principle: "透明软骨无血管分布，依赖适度周期性压缩与释放把滑液营养泵入软骨基质。",
            action: "不要为“省膝盖”而长期久坐不动；选择游泳、骑车与平地快走反而能滋养软骨并强健股四头肌。",
          },
          {
            principle: "单钠尿酸盐在 37℃ 生理溶解上限约 420 μmol/L，保持低浓度与温暖环境可阻止结晶成核。",
            action: "控果糖酒类、多喝白水并做好膝部保暖，从源头杜绝针状结晶在关节边缘沉积。",
          },
        ],
        commonMyths: [
          {
            myth: "“关节软骨像汽车刹车片一样用一点少一点，所以平时越少走路越护膝。”",
            reality: "恰好相反！长期久坐不动会让股四头肌萎缩、软骨得不到滑液营养交换而更快退变；真正伤膝的是肌力薄弱状态下的高冲击猛练与反复全深蹲扭转。",
          },
        ],
      },
      meniscus_wear: {
        badge: "警示 · 半月板过载与软骨磨损",
        title: "高接触应力挤压半月板 · 透明软骨持续变薄并伴力学滑膜刺激",
        mechanismBrief: "频繁深蹲、负重爬楼或急停扭转叠加强肌支撑不足，将胫股接触应力推破 4.5 MPa；半月板承受过量环向剪切力，透明软骨从 3.5 mm 逐步磨损变薄并诱发轻中度滑膜积液。",
        symptoms: ["上下楼梯、下蹲起身或久坐后站起时膝内侧/深部酸痛，可伴清脆或闷钝弹响", "长时间爬山或跑跳后膝盖发酸发紧、轻度肿胀，休息后可部分缓解"],
        possibleConditions: ["半月板退变性磨损或后角撕裂风险", "早期膝骨关节炎（透明软骨磨损）/ 髌股关节疼痛综合征"],
        temporaryActions: [
          "立刻减量或暂停深蹲、爬山、连续上下楼梯与急停变向球类运动，给磨损组织喘息窗口",
          "在无痛角度下进行靠墙静蹲（浅角度）、直腿抬高与坐姿勾脚训练，强化股四头肌来替关节卸荷",
          "日常行走或运动时可短期佩戴轻中度弹性护膝增加本体感觉稳定与保暖，但切勿 24 小时紧勒替代肌力训练",
          "若伴运动后微热轻肿，急性期 24–48 小时内可隔毛巾短时冷敷（每次 15 分钟）并抬高患肢",
        ],
        redFlags: [
          "【骨科就诊红旗】：一旦出现关节突然“卡住伸不直/弯不了”（机械交锁）、走路莫名“打软腿”失稳、明显外伤弹响后迅速肿大，或休息数周疼痛仍加重，应尽快至骨科/运动医学科评估（必要时行膝关节 MRI 明确半月板与韧带完整度）。",
        ],
        principleToAction: [
          {
            principle: "股四头肌与臀中肌是膝关节的“动态减震弹簧”，肌力提升可直接分担 30% 以上冲击载荷。",
            action: "把直腿抬高与浅角度靠墙静蹲纳入每周康复训练，是比长期依赖护膝更治本的减压路径。",
          },
          {
            principle: "屈膝超过 90° 的深蹲叠加旋转会对半月板后角产生数倍剪切夹挤力。",
            action: "搬重物或起身时避免膝盖内扣扭转，减少蹲坑、跪姿擦地与负重反复爬楼。",
          },
        ],
        commonMyths: [
          {
            myth: "“膝盖磨出弹响和疼痛后，每天拼命爬山、爬楼梯就能把关节‘磨顺滑’。”",
            reality: "高危误区！透明软骨与半月板内侧白区再生能力极弱，带痛强行爬山爬楼只会加速软骨剥脱与半月板撕裂，必须先减负、练肌力再循序恢复。",
          },
        ],
      },
      acute_gout: {
        badge: "警示 · 急性痛风结晶析出与滑膜炎",
        title: "血尿酸跨过 420 μmol/L 过饱和线 · 针状 MSU 结晶引爆滑膜急性渗液",
        mechanismBrief: "血尿酸显著超标叠加受凉、饮酒或高嘌呤饮食，使滑液饱和度突破 100%，大量针状单钠尿酸盐结晶在滑膜缘析出，激活 NLRP3 炎症通路引发滑膜充血与 25–45 mL 急性关节积液。",
        symptoms: ["多在夜间或清晨骤然起病，膝关节在数小时内迅速出现刀割/撕裂样剧痛，甚至轻碰被褥都难以忍受", "关节明显红肿、皮肤紧绷发亮、摸起来明显发烫，屈伸明显受限"],
        possibleConditions: ["急性痛风性关节炎（单钠尿酸盐结晶诱发滑膜炎）", "需由医生鉴别的假性痛风（焦磷酸钙结晶）或急性化脓性关节炎"],
        temporaryActions: [
          "【立即制动 + 抬高患肢】：发作期严禁勉强走路、跑步或做深蹲，避免进一步刺激滑膜",
          "【严禁热敷、泡脚与用力揉按】：热敷和按摩会扩张充血毛细血管、加剧渗液肿痛；若皮肤完整且无外周血管禁忌，可隔毛巾短时轻柔冷敷缓解灼痛",
          "充足饮用白水或淡苏打水（心肾功能正常前提下），严格戒酒、戒含果糖饮料及高嘌呤动物内脏/浓肉汤",
          "尽快前往风湿免疫科或急诊规范评估，切勿自行随意加减降尿酸或止痛方案（血尿酸骤降反而可能诱发溶晶痛加重）",
        ],
        redFlags: [
          "【急诊红旗 · 立即排除化脓性关节炎】：若膝关节红肿滚烫剧痛同时伴有全身高热（>38.5℃）、寒战、皮肤破口感染史或精神萎靡，必须立刻急诊排查致命的急性化脓性关节炎（细菌感染可在 24–48 小时内不可逆毁坏软骨）！",
        ],
        principleToAction: [
          {
            principle: "痛风发作源于针状结晶引发的剧烈毛细血管充血渗液，而非“寒气堵住了需要热敷散开”。",
            action: "急性红肿发烫期绝对不能热敷、贴活血膏药或揉搓，应制动抬高、短时冷敷并及时规范就医。",
          },
          {
            principle: "急性期血尿酸可能因炎症应激暂时“假性正常”，且发作期突然剧烈波动血尿酸易诱发溶晶反跳。",
            action: "不要凭单次发作期化验单就否定痛风，更不要擅自调整用药，务必在专业医生指导下分期管理。",
          },
        ],
        commonMyths: [
          {
            myth: "“痛风膝盖红肿剧痛时，用热水泡一泡、拿药酒用力揉一揉就能把结晶揉化消肿。”",
            reality: "大错特错！热敷和大力揉按会让已经极度充血的滑膜渗出更多积液，把结晶刮伤周围组织，导致肿痛成倍升级。",
          },
        ],
      },
      severe_synovitis: {
        badge: "急诊警示 · 重度滑膜积液与复合关节危象",
        title: "重度机械磨损叠加痛风析晶 · 大量滑膜积液与软骨高危损伤",
        mechanismBrief: "高接触应力（>5 MPa）与高浓度针状 MSU 结晶双重夹击，滑膜剧烈充血并产生 45–65 mL 大量张力性积液，透明软骨承受机械与炎症酶双重侵蚀，关节活动严重受限。",
        symptoms: ["膝关节显著肿大紧绷（浮髌征阳性感）、皮温升高、静息状态下亦持续跳痛或胀痛", "伴明显屈伸卡顿、负重剧痛或无法伸直，部分人可伴低热乏力"],
        possibleConditions: ["重度急性痛风性滑膜炎合并退行性半月板/软骨损伤", "高度需急诊排除：急性化脓性关节炎（感染性关节炎）或关节内骨折/韧带断裂积血"],
        temporaryActions: [
          "立刻停止一切负重行走，保持患肢制动并垫高（略高于心脏水平），切勿自行热敷、贴敷刺激膏药或找非专业人员放水/揉按",
          "尽快前往医院急诊、骨科或风湿免疫科就诊，由医生评估是否需要关节超声、MRI 或无菌关节腔穿刺抽液化验（明确结晶类型并排除细菌感染）",
          "记录发病前是否有外伤扭伤、发热寒战、皮肤伤口或饮食饮酒诱因，就诊时完整告知医生",
        ],
        redFlags: [
          "【立即急诊红旗】：① 关节剧烈红肿滚烫伴发热（≥38.0–38.5℃）或寒战 → 必须争分夺秒排除化脓性关节炎；② 外伤后突发严重肿胀、完全不能负重或明显机械交锁卡死/错位失稳 → 立即骨科急诊排查韧带/半月板撕裂与骨折！",
        ],
        principleToAction: [
          {
            principle: "肉眼无法区分无菌性痛风积液与致命的细菌性化脓性关节炎，只有专业查体与必要的无菌关节液检验能确诊。",
            action: "凡是红肿热痛叠加发热寒战，绝不硬扛或自行吞止痛药退烧，立刻去急诊做规范排查。",
          },
          {
            principle: "软骨已有退变微裂时更容易成为尿酸盐结晶成核的“温床”，两者叠加会成倍加快关节破坏。",
            action: "急性期消肿稳定后，必须把“减负强肌护膝”与“长期规范控制血尿酸”双轨并进。",
          },
        ],
        commonMyths: [
          {
            myth: "“关节肿得像馒头发烫发烧，先吃两天消炎止痛药顶过去，忍一忍肿消了就没事。”",
            reality: "极其危险！如果背后是细菌感染导致的化脓性关节炎，拖延 48 小时就可能不可逆溶毁软骨甚至引发脓毒症，伴发热时必须立刻急诊！",
          },
        ],
      },
    },
    colonStates: {
      balanced_flora: {
        badge: "稳态 · 菌群丰沛且排便成形",
        title: "24–36 h 理想吸水窗 · 丁酸充足与双层黏液屏障完整",
        mechanismBrief: "每日 25–35 g 膳食纤维维持 15–25 mM 丁酸水平，稳固隐窝杯状细胞双层黏液墙；结肠以适中节律回收约 1350 mL 水分，形成柔软光滑的布里斯托 3.5–4.5 型成形便，黏膜息肉刺激负荷低。",
        symptoms: ["排便规律顺畅、无需过度屏气用力，大便呈柔软香蕉状（布里斯托 4 型）", "腹部轻快平稳，无持续腹胀绞痛或异常排便习惯突变"],
        possibleConditions: ["健康结肠水电解质回收与肠道微生态稳态"],
        temporaryActions: [
          "保持每日 25–35 g 多样化膳食纤维（深色绿叶菜、燕麦糙米全谷、豆类与菌菇），分餐循序摄入",
          "保证日常足量饮水与规律步行运动，顺应晨起与餐后天然“胃-结肠反射”，有便意不长期强憋",
          "年满 45 岁或有结直肠息肉/肿瘤家族史时，即便目前毫无不适也按指南规划基线结肠镜筛查",
        ],
        redFlags: ["即便日常排便健康，若 45 岁以上从未做过结肠镜，或有直系亲属早发肠癌史，建议咨询消化科制定筛查计划。"],
        principleToAction: [
          {
            principle: "多种天然植物纤维对应不同共生菌群发酵底物，稳定供给结肠上皮细胞首选燃料丁酸并增厚内层黏液。",
            action: "每周尽量凑齐 15–20 种蔬果谷豆，比盲目依赖单一昂贵益生菌胶囊更能稳固菌群生态。",
          },
          {
            principle: "进食早餐后胃壁扩张会触发“胃-结肠反射”，引发全结肠集团推进蠕动，是黄金排便窗口。",
            action: "每天留出固定如厕时间（如早餐后 15 分钟），不带手机久蹲，把排便时长控制在 5 分钟以内。",
          },
        ],
        commonMyths: [
          {
            myth: "“必须每天排便一次才算正常，少一天就是宿便中毒。”",
            reality: "医学上并不存在“宿便毒素”概念！只要排便轻松、性状为布里斯托 3–4 型，从每天 3 次到每周 3 次都属于正常排便节律。",
          },
        ],
      },
      slow_constipation: {
        badge: "提醒 · 慢传输干硬便秘 / 黏液偏薄",
        title: "传输滞留 >65 h 过度抽干水分 · 纤维不足削弱丁酸屏障",
        mechanismBrief: "低纤维、久坐与蠕动偏慢让食糜在结肠滞留超过 60–80 小时，黏膜过度回收 >1460 mL 水分导致粪便干硬（布里斯托 1–2 型）；同时有益菌缺乏发酵底物，丁酸跌破 8–10 mM，黏液保护层变薄且黏膜受机械摩擦与代谢物接触时间拉长。",
        symptoms: ["大便干结呈粒状羊粪或凹凸硬块（布里斯托 1–2 型），排便费力、时间过长或有排不尽感", "下腹闷胀不适，长期用力屏气易诱发痔疮出血或肛裂锐痛"],
        possibleConditions: ["功能性慢传输便秘 / 膳食纤维与水分摄入不足", "排便习惯紊乱（长期憋便致直肠感受器钝化）"],
        temporaryActions: [
          "循序增量补纤维 + 同步增量喝水：1–2 周内逐步把膳食纤维抬至 25–30 g/天并保证充足饮水（只吃粗纤维不喝水反而更堵）",
          "增加每日快走或核心轻活动，如厕时脚下垫个小矮凳抬高膝盖（放松耻骨直肠肌，拉直肛直肠角）",
          "切勿长期自行滥用含蒽醌类的刺激性泻茶/减肥茶（番泻叶、大黄、芦荟等），避免诱发结肠黑变病与依赖",
        ],
        redFlags: ["若中老年人近期突发新发便秘或便秘与腹泻交替、大便变细、伴有便血/黑便、不明原因消瘦或贫血，必须尽早就医做消化科评估与结肠镜检查！"],
        principleToAction: [
          {
            principle: "可溶性纤维（燕麦、奇亚籽、果胶、车前子壳）在肠腔内像海绵锁水软化粪块，不溶性纤维增加体积温和触发牵张蠕动。",
            action: "逐步增加蔬果、燕麦、豆类并每餐配足温水，比喝刺激性“排毒通便茶”更安全且治本。",
          },
          {
            principle: "长期靠刺激性蒽醌泻药强行鞭打肠神经，不仅造成结肠黏膜色素沉着（黑变病），还会让自主蠕动越来越懒。",
            action: "若生活方式调整数周仍顽固排便困难，应到消化内科评估病因并在医生指导下规范处理，不盲目长期网购泻茶。",
          },
        ],
        commonMyths: [
          {
            myth: "“便秘猛吃干杂粮和网红清肠茶就能立刻把肠道洗干净。”",
            reality: "缺水时猛吞粗纤维会加重胀气干堵；而许多网红清肠茶暗含番泻叶等刺激性成分，短期拉空、长期伤肠神经导致越喝越便秘！",
          },
        ],
      },
      osmotic_diarrhea: {
        badge: "警示 · 传输过快水样腹泻与脱水风险",
        title: "停留 <10 h 来不及回吸收水分 · 电解质与液体快速流失",
        mechanismBrief: "高渗溶质牵拉、肠道感染毒素或强烈痉挛推进将结肠传输压缩至 6–10 小时以内，黏膜仅来得及收回 <850 mL 水分，超过 650–900 mL 含钠、钾、碳酸氢根的肠液随水样便（布里斯托 6–7 型）急速流失，并冲刷稀释黏液层。",
        symptoms: ["排便次数骤增、稀糊或纯水样便（布里斯托 6–7 型），常伴阵发性脐周或下腹绞痛、肠鸣音亢进", "口渴眼干、尿量明显减少且尿色加深、起身头晕乏力（脱水与电解质紊乱信号）"],
        possibleConditions: ["急性感染性肠炎 / 食物不洁所致分泌性或渗透性腹泻", "乳糖或高渗糖醇不耐受 / 肠易激综合征腹泻型（需结合持续时间由医生鉴别）"],
        temporaryActions: [
          "把“补水补电解质”放第一位：少量多次啜饮标准口服补液盐（ORS），维持钠-葡萄糖协同转运补水，比只喝白开水更防低钾低钠",
          "急性期暂避生冷油腻、高糖果汁、咖啡酒精及高乳糖奶制品，过渡选择清淡易消化的米汤、软面与低脂蛋白",
          "切勿在伴有高热、黏液脓血便时盲目自行吞服强力止泻药“强行锁死肠道”，以免毒素滞留加重病情",
        ],
        redFlags: [
          "出现高热（>38.5℃）、大便带血或黏液脓血、剧烈持续腹痛、明显脱水（少尿/无尿、口唇极干、精神萎靡或站立晕厥），或水样腹泻超过 48 小时未缓解（儿童/老人更快），立即急诊就医！",
        ],
        principleToAction: [
          {
            principle: "即便在腹泻时，小肠与近端结肠的 SGLT1 钠-葡萄糖共转运体依然畅通——适量葡萄糖 + 钠盐能高效拉动水分回吸收。",
            action: "家备标准口服补液盐（ORS III），每次稀便后小口慢饮补液，远比硬扛或猛灌高糖汽水安全。",
          },
          {
            principle: "高热脓血便往往提示侵袭性病原菌感染，强行用药物抑制肠蠕动会让毒素与细菌滞留黏膜引发中毒性巨结肠风险。",
            action: "看到发热、脓血便或剧烈腹痛直接去医院查大便常规与血象，由医生判断是否需要针对性治疗。",
          },
        ],
        commonMyths: [
          {
            myth: "“拉肚子就要立刻彻底禁食禁水，把肚子饿空就不拉了。”",
            reality: "大错特错！水样腹泻最致命的是脱水与电解质塌方，盲目断水会加速休克与急性肾损伤，应尽早少量多次补充口服补液盐。",
          },
        ],
      },
      polyp_warning: {
        badge: "高优筛查 · 腺瘤性息肉风险预警",
        title: "黏液屏障受损叠加高风险负荷 · 抓住 5–10 年肠镜拦截窗口",
        mechanismBrief: "低丁酸导致双层黏液墙变薄，叠加年龄增长、慢性黏膜炎症或家族易感等高负荷，使隐窝上皮增生失衡形成有蒂或无蒂腺瘤性息肉。腺瘤早期常完全无症状，但在进展为浸润癌前存在长达数年的宝贵内镜可切除窗口。",
        symptoms: ["早期腺瘤性息肉绝大多数毫无痛感或异常感觉（这正是容易错过的最大陷阱）", "部分较大息肉或进展期病变可表现为隐匿性粪便潜血阳性、暗红/鲜红便血、大便变细或持续排便习惯改变"],
        possibleConditions: ["结直肠腺瘤性息肉 / 锯齿状病变筛查高关注窗口", "需经结肠镜明确性质的慢性消化道出血或肠道占位排查"],
        temporaryActions: [
          "不要靠“没肚子疼”自我安慰：及时预约消化内科评估并安排高质量结肠镜检查（可直视全结肠并在发现息肉时微创处理）",
          "日常持续减负：把膳食纤维提升至 25–35 g/天，显著减少加工肉制品（培根、火腿、香肠）与过量红肉，戒烟限酒并控制腰围",
          "留意任何持续超过 2–4 周的排便习惯变化（如原来规律突然反复便秘/腹泻交替或便条变细），记录变化供医生参考",
        ],
        redFlags: [
          "出现便血（暗红血、血便混合或黑便）、持续数周排便习惯突变或里急后重、不明原因体重下降或体检新发缺铁性贫血，以及一般风险年龄 ≥45 岁尚未筛查者，务必尽早就医安排消化科与结肠镜评估！",
        ],
        principleToAction: [
          {
            principle: "绝大多数结直肠癌由良性腺瘤历经 5–10 年逐步积累突变而来，结肠镜是少数兼具“精准早发现 + 当场切除阻断”双重价值的检查。",
            action: "把 45 岁首次结肠镜（有家族史者通常提前至 40 岁或比亲属发病早 10 年）写入人生体检清单，别等症状出现才行动。",
          },
          {
            principle: "便血绝不等于“肯定只是痔疮”：直肠或降结肠息肉/肿瘤出血常被误当成老痔疮一拖数年。",
            action: "凡是反复便血、暗红血或黏液血便，哪怕既往有痔疮病史，也应由消化科或肛肠科医生面诊并评估是否需行肠镜排除上位病变。",
          },
        ],
        commonMyths: [
          {
            myth: "“我吃得香睡得好、肚子从不疼，根本没必要受罪做肠镜；或者大便带血肯定是上火长痔疮。”",
            reality: "早期腺瘤和早期肠癌大多不痛不痒！等痛到难忍或明显梗阻往往已错过最佳拦截期；现代无痛结肠镜安全成熟，一次高质量筛查可换来数年安心。",
          },
        ],
      },
    },
    sinusStates: {
      clear_drainage: {
        badge: "稳态 · 鼻腔温润且窦口通畅",
        title: "鼻甲温和调温加湿 · 纤毛 12–15 Hz 高效逆重力清运",
        mechanismBrief: "鼻甲海绵体保持轻盈张力（阻力 0.15–0.30 kPa/L/s），OMC 窦口导通率稳居 82% 以上；充足的水样溶胶层让纤毛持续以 12–15 Hz 将上颌窦与额窦的微薄黏液逆重力排入鼻咽部，窦腔与外界大气压保持平衡。",
        symptoms: ["双侧鼻腔呼吸轻快顺畅（允许存在轻度左右交替的正常“鼻周期”）", "头面眉心与颧骨区清爽无压迫感，嗅觉灵敏，无频繁清嗓或倒流异物感"],
        possibleConditions: ["健康上呼吸道温湿滤清与鼻窦引流稳态"],
        temporaryActions: [
          "室内干燥或开空调/暖气时将相对湿度维持在 45%–55%，减少干冷空气直接抽干纤毛水样层",
          "花粉季或雾霾外出归来可用 37℃ 医用等渗生理盐水轻柔洗鼻，物理冲掉附着在鼻甲表面的刺激物",
          "日常单侧交替温和擤鼻，避免用手抠挖鼻中隔前下方利特尔区黏膜",
        ],
        redFlags: ["若平时一贯通畅却突然出现单侧进行性鼻塞或涕中带血，仍建议及时到耳鼻咽喉科做鼻内镜检查。"],
        principleToAction: [
          {
            principle: "纤毛只能在稀薄水样溶胶层中保持 12–15 Hz 节律摆动，脱水后黏液黏度剧增会让清运速度骤降。",
            action: "换季干燥时比起等鼻塞再折腾，提前做好室内加湿、规律饮水与温和盐水喷雾护湿最有效。",
          },
        ],
        commonMyths: [
          {
            myth: "“晚上侧睡时下面那侧鼻孔有点堵、白天偶尔轮流单侧微堵，说明我得了严重鼻炎。”",
            reality: "不一定！健康人本身就存在受自主神经调节的“生理性鼻周期”——左右下鼻甲静脉海绵体每 2–6 小时交替轻度充血轮班休息，侧卧时受重力影响下方微胀也属常见生理现象。",
          },
        ],
      },
      allergic_rhinitis: {
        badge: "提醒 · 过敏/炎症性鼻甲充血水肿",
        title: "鼻甲海绵体血管扩张 · 阻力飙升但 OMC 尚未完全封死",
        mechanismBrief: "花粉、尘螨等刺激物触发黏膜肥大细胞释放组胺与炎性介质，下鼻甲静脉海绵体迅速充血膨胀、杯状细胞分泌大量清水样涕，鼻腔阻力升至正常 2–3 倍；此时 OMC 窦口已明显缩窄，但纤毛仍保有部分摆动能力。",
        symptoms: ["阵发性连打喷嚏、鼻痒眼痒、大量清水样鼻涕及明显交替性或双侧鼻塞", "鼻音加重、夜间不自觉张口呼吸导致晨起咽干，眉间或鼻梁偶有轻微发闷"],
        possibleConditions: ["过敏性鼻炎急性暴露期反应（机理示意）", "早期病毒性上呼吸道黏膜充血水肿（机理示意）"],
        temporaryActions: [
          "远离已知花粉/尘螨/宠物皮屑等明确触发源，花粉高峰时段外出佩戴贴合口罩并回家后及时冲洗颜面与鼻腔",
          "用 37℃ 无菌/煮沸放凉水配制的等渗生理盐水张嘴前倾轻柔冲洗，物理冲走黏膜表面过敏原与分泌物",
          "避免双侧同时捏死鼻翼猛擤，也不要自行长期频繁滥用不明强效缩血管滴鼻液（以免诱发反跳性充血）",
        ],
        redFlags: ["若伴随喘息胸闷、喉头紧缩感或声音嘶哑，或症状持续影响睡眠与日常工作，应尽快就医由耳鼻喉/变态反应科规范评估。"],
        principleToAction: [
          {
            principle: "过敏原停留在黏液凝胶毯上会持续激活肥大细胞释放组胺，延长鼻甲水肿时间。",
            action: "高粉尘或花粉暴露后 1–2 小时内做一次温热等渗盐水洗鼻，就像给黏膜“物理冲澡”，能直接截断持续刺激源。",
          },
        ],
        commonMyths: [
          {
            myth: "“洗鼻时用矿泉水或自来水加点家用食用盐冲一冲就行，越咸越杀菌。”",
            reality: "极其危险且伤黏膜！生自来水存在微生物污染风险，高渗浓盐或无碘/含碘食盐杂质会直接让纤毛脱水停摆并刺痛黏膜；务必使用医用等渗生理盐水或专配洗鼻盐 + 煮沸放凉水/无菌水（约 37℃）。",
          },
        ],
      },
      ostium_blockage: {
        badge: "警示 · 干冷停纤与 OMC 窦口受阻",
        title: "纤毛跌破 6 Hz 停摆 · 窦口逼近 r⁴ 塌方引发负压闷胀",
        mechanismBrief: "持续干冷脱水或未控炎症让纤毛底层水样溶胶层干涸，摆动频率跌破 6 Hz，黏液变稠结痂并堵塞狭窄的 2–4 mm 窦口鼻道复合体（OMC 导通率跌破 28%）；封闭鼻窦内氧气逐渐被黏膜吸收，形成 -6 至 -11 mmHg 负压真空牵拉痛。",
        symptoms: ["顽固鼻塞伴鼻涕变稠难擤、鼻腔干灼甚至前下鼻中隔（利特尔区）轻度渗血结痂", "额头、眼眶内侧或脸颊隐隐真空闷胀感，伴后鼻滴漏（感觉黏液倒流咽喉反复清嗓）"],
        possibleConditions: ["窦口鼻道复合体（OMC）机械性通气受阻与真空性窦闷", "干冷环境继发黏液-纤毛清运障碍（机理示意）"],
        temporaryActions: [
          "立刻改善环境湿度（45%–55%）并多喝温水，配合温热蒸汽吸入或 37℃ 温热等渗盐水轻柔洗鼻，先软化稠涕、恢复纤毛水样层",
          "如鼻塞极重洗鼻水流无法顺畅从对侧流出，切忌用力硬挤洗鼻瓶（高压可能把水压入咽鼓管导致耳痛耳闷！）",
          "单侧交替轻柔清鼻；若数日无改善或面颊压痛逐渐加重，及时至耳鼻咽喉科门诊评估",
        ],
        redFlags: ["若出现耳痛耳鸣听力下降、持续超过 10 天不缓解，或原本好转后症状突然“二次加重”，提示可能进展为继发感染，需及时就诊。"],
        principleToAction: [
          {
            principle: "鼻窦阻塞时用力挤压洗鼻瓶或双侧猛擤，会把鼻咽部正压直接传导至开放的咽鼓管咽口。",
            action: "洗鼻全程微张嘴呼吸、身体前倾、轻捏缓流；若一侧完全不通，宁可暂停挤压改用温和喷雾湿润，绝不蛮力硬冲。",
          },
        ],
        commonMyths: [
          {
            myth: "“鼻涕卡在里面擤不出来，就该捏紧两边鼻孔使出吃奶的劲一口气擤干净。”",
            reality: "大错特错！双侧紧捏猛擤瞬间飙升的鼻咽高压不仅排不出 OMC 深处的肿胀黏液，还极易将分泌物反向顶进咽鼓管诱发中耳积液或鼓膜胀痛。",
          },
        ],
      },
      acute_sinusitis: {
        badge: "高风险警示 · OMC 闭塞与窦腔高压积液",
        title: "窦口完全封死 · 积液正压蓄积（低头胀痛加重）与急诊红旗排查",
        mechanismBrief: "重度黏膜水肿与瘫痪纤毛令 2–4 mm 窦口鼻道复合体近乎完全闭塞（导通率 <20%），上颌窦与额窦内无法逆重力排出的分泌物持续滞留并转为炎症渗液蓄积，窦腔转为显著正压（+10 至 +18 mmHg），重力叠加下低头前倾时面部压痛剧增。",
        symptoms: ["持续顽固鼻塞、黄绿浓稠脓涕或明显后鼻滴漏、嗅觉显著减退", "脸颊、上排磨牙区或眉心额部明显搏动性胀痛/压痛，且在低头弯腰或用力咳嗽时疼痛显著加剧，可伴发热乏力"],
        possibleConditions: ["急性鼻窦炎 / 窦口梗阻性窦腔积液（需由医生面诊鉴别病毒性与细菌性，本工具不做个体诊断或用药指导）"],
        temporaryActions: [
          "尽快前往耳鼻咽喉科规范面诊，由医生结合病程、查体及必要时鼻内镜/影像评估制定处理方案，切勿自行随意购服或停用处方药物",
          "居家期间保持充分休息、多饮温水、抬高床头睡眠，并在通气允许前提下仅作轻柔温湿化护理；严禁暴力挤按面部或猛力双侧擤鼻",
          "密切观察体温、单侧涕血及眼周与神经症状，一旦触及下方任意红旗立刻急诊",
        ],
        redFlags: [
          "【明确就医/急诊红旗】：① 眼眶周围红肿、眼球突出、复视或视力骤降（警惕眶内并发症）；② 持续高热、剧烈难以忍受的头痛、颈部僵硬或意识模糊（警惕颅内蔓延）；③ 持续单侧鼻塞伴反复单侧血性鼻涕或面部麻木；④ 症状持续 >10 天未好转或好转后突然“双相恶化”——务必立即就医！",
        ],
        principleToAction: [
          {
            principle: "鼻窦与眼眶仅隔一层纸般薄的纸样板（筛骨眶板），上方紧邻前颅底，高压化脓感染存在向眶内或颅内扩散的解剖通道。",
            action: "一旦出现眼睑眶周红肿、看东西重影视力模糊或剧烈头痛高热，绝不按普通感冒硬扛，必须立刻急诊耳鼻喉/眼科联合评估！",
          },
          {
            principle: "良性感染多为双侧对称波动，而单侧进行性鼻塞伴反复单侧血涕需警惕结构性病变或占位。",
            action: "遇到“单侧反复带血鼻涕”别简单当上火拖延，及时做一次无创鼻内镜排查最稳妥。",
          },
        ],
        commonMyths: [
          {
            myth: "“只要流出黄绿浓鼻涕就肯定需要马上自己吃抗生素，而且吃两天不痛就停药。”",
            reality: "误区！普通病毒性感冒中后期白细胞碎片也会让鼻涕短时变黄变稠，并不等同于细菌感染；是否需要药物干预必须由医生综合病程（如持续 >10 天或双相恶化）与体征判断，切忌自行滥用药物。",
          },
        ],
      },
    },
    bladderStates: {
      "normal_voiding": {
        "badge": "顺应性稳态",
        "title": "充足饮水规律排尿 · 低压顺应性平台稳态",
        "mechanismBrief": "尿液渗透压维持在 400–600 mOsm/kg 的清淡淡黄区间，草酸钙处于未饱和溶解态；每 2–3.5 小时规律排空使膀胱始终工作在拉普拉斯低压平台（<15 cmH₂O），残余尿极少且机械冲刷持续阻断菌群定植。",
        "symptoms": [
          "尿色淡黄清亮，无刺鼻浓缩气味",
          "白天排尿间隔规律，排尿顺畅无痛、无明显尿后滴沥",
          "下腹轻松，无胀满坠痛感"
        ],
        "possibleConditions": [
          "生理性健康储尿与排尿节律"
        ],
        "temporaryActions": [
          "保持全天均匀分次饮水（约 1.8–2.4 L，运动出汗时同步补足）",
          "有明确尿意后尽量在 20–30 分钟内排空，不把膀胱当成长期水库",
          "维持日常蔬果与适度钙摄入，避免空腹过量摄入高草酸浓茶或高盐零食"
        ],
        "redFlags": [
          "若无明显诱因出现无痛性肉眼血尿、排尿困难加重，仍应及时前往泌尿外科评估"
        ],
        "principleToAction": [
          {
            "principle": "尿液稀释直接降低草酸钙离子活度积，使其远离过饱和成核区",
            "action": "以尿色呈清淡浅稻草黄作为日常补水是否到位的直观反馈"
          },
          {
            "principle": "定时排空利用尿流剪切力清除尿道远端附着菌群",
            "action": "久坐办公或长途通勤前先排空，每 2–3 小时起身活动并如厕"
          }
        ],
        "commonMyths": [
          {
            "myth": "不渴就不需要喝水，渴了再猛灌一大杯就行",
            "reality": "口渴感滞后于血浆与尿液渗透压上升，长期少饮、偶发猛灌难以持续保持低过饱和度，分次规律饮水更护尿路。"
          }
        ]
      },
      "concentrated_crystals": {
        "badge": "浓缩析晶预警",
        "title": "饮水不足浓缩析晶 · 草酸钙过饱和预警",
        "mechanismBrief": "饮水偏少使肾脏在 ADH 驱动下大幅回吸收水分，尿液渗透压突破 850–1000 mOsm/kg，草酸钙相对过饱和度越过 1.0 临界线。膀胱腔底部已开始析出多面体微晶沉积，此时虽尚未堵死出口，但已进入结石成核与黏膜刺激窗口。",
        "symptoms": [
          "尿色持续呈深黄或琥珀色，单次尿量偏少、气味偏重",
          "偶感尿道轻微灼热或排尿末轻度不适",
          "久坐少动后偶有隐约下腹沉重感"
        ],
        "possibleConditions": [
          "生理性尿液过度浓缩与结晶尿",
          "泌尿系微结晶沉积 / 早期草酸钙结石形成高风险态"
        ],
        "temporaryActions": [
          "接下来 4–6 小时分次温和补水，逐步将尿色回调至淡黄色",
          "当日减少浓茶、菠菜、坚果、高盐腌制食品的集中叠加摄入",
          "避免继续长时间憋尿，让已析出的微晶尽早随稀释尿流冲刷排出"
        ],
        "redFlags": [
          "若出现突发腰背部或下腹刀割样绞痛并向会阴放射，提示结石可能已进入输尿管引起急性梗阻",
          "若伴随肉眼血尿、持续排尿刺痛或发热，需尽快就医查尿常规与泌尿系超声"
        ],
        "principleToAction": [
          {
            "principle": "尿量每提升 50%，草酸钙离子浓度积呈平方级下降",
            "action": "把饮水目标拆解到早、午、下午三个时段，避免全天“零水份”工作"
          },
          {
            "principle": "夜间睡眠排尿间隔长，是尿液浓缩析晶的高峰窗口",
            "action": "睡前 1 小时小口补水，晨起后第一时间补足温水并排空晨尿"
          }
        ],
        "commonMyths": [
          {
            "myth": "预防草酸钙结石必须彻底戒掉牛奶等含钙食物",
            "reality": "饮食中适量的钙反而在肠道内与草酸结合随粪便排出，减少草酸吸收入血；过度低钙饮食反而会让尿草酸升高。"
          }
        ]
      },
      "acute_cystitis_spasm": {
        "badge": "感染与痉挛警示",
        "title": "长期憋尿叠加菌群上行 · 急性膀胱炎与逼尿肌激惹",
        "mechanismBrief": "超过 5–6 小时的单次憋尿将膀胱推过 400 mL 排尿反射拐点，逼尿肌长期过度牵拉导致排空乏力、残余尿显著增加。机械冲刷中断后，上行大肠杆菌等菌群在滞留尿液中指数增殖并侵袭膀胱三角区黏膜，引发黏膜充血水肿与逼尿肌高频反射性痉挛。",
        "symptoms": [
          "典型膀胱刺激征：尿频、尿急、排尿灼痛或终末刺痛",
          "刚排完仍觉尿意未尽（残余尿感与三角区激惹）",
          "耻骨上方小腹坠胀隐痛，尿液可能浑浊或带异味"
        ],
        "possibleConditions": [
          "急性下尿路感染（急性膀胱炎）",
          "逼尿肌过度牵拉后排空障碍与膀胱激惹痉挛"
        ],
        "temporaryActions": [
          "立刻停止继续憋尿，保持充足温和饮水以恢复尿流冲刷",
          "注意休息与会阴部清洁卫生，避免饮酒、咖啡因与辛辣食物加重三角区黏膜刺激",
          "尽早前往医院完成尿常规等基础检查，由医生评估是否需要规范抗感染处理，切勿自行随意停药或混用旧药"
        ],
        "redFlags": [
          "出现体温 ≥38℃、寒战、单侧或双侧腰肋部叩击痛，警惕感染已沿输尿管上行累及肾盂（急性肾盂肾炎）",
          "伴有恶心呕吐、肉眼鲜红血尿，或孕期/基础肾病患者出现尿路刺激征，应立即就医"
        ],
        "principleToAction": [
          {
            "principle": "残余尿超过 40–50 mL 会让膀胱内始终残留高浓度菌群母液",
            "action": "排尿时放松盆底肌避免仓促夹断，并彻底告别长时间久坐憋尿"
          },
          {
            "principle": "膀胱三角区神经末梢极其密集，轻微充血即可触发强烈尿意",
            "action": "症状期远离酒精与浓咖啡，以足量温水稀释尿液降低对炎性黏膜的化学刺激"
          }
        ],
        "commonMyths": [
          {
            "myth": "尿痛怕上厕所，所以干脆少喝水就能少痛几次",
            "reality": "越少喝水，尿液越浓缩、菌群密度越高、排尿冲刷越少，反而让黏膜烧灼感更剧烈且加速上行感染。"
          }
        ]
      },
      "stone_obstruction_pyelo": {
        "badge": "急诊梗阻红旗",
        "title": "结石嵌顿内口 / 逆行感染红旗 · 尿潴留与肾盂上行风险",
        "mechanismBrief": "高度过饱和尿液生成的棘状草酸钙结石已下移嵌顿于膀胱颈/尿道内口，机械性阻断排尿通道。逼尿肌剧烈对抗痉挛使膀胱内压飙升至 45–58 cmH₂O，残余尿突破 100 mL；高压不仅压迫膀胱壁血供，更可突破输尿管壁内抗反流活瓣，将带菌尿液逆行推向肾盂。",
        "symptoms": [
          "排尿突然中断、点滴难出甚至完全无法排尿（急性尿潴留）",
          "下腹部膨隆剧痛、排尿极度窘迫伴会阴放射痛或肉眼血尿",
          "若合并逆行感染：寒战高热、单侧或双侧腰背部剧烈胀痛与乏力"
        ],
        "possibleConditions": [
          "膀胱出口结石急性嵌顿 / 急性尿潴留",
          "梗阻性上行尿路感染 / 急性肾盂肾炎风险"
        ],
        "temporaryActions": [
          "停止任何强行屏气猛用力排尿或自行热敷按压膨隆下腹的尝试",
          "不要在完全无法排尿（尿潴留）的情况下继续大量猛灌水，以免膀胱内压进一步危险升高",
          "立即前往医院急诊科或泌尿外科，优先接受影像定位、急诊解除梗阻引流与规范抗感染评估"
        ],
        "redFlags": [
          "超过数小时完全无法排尿且下腹膨隆剧痛（急性尿潴留急症）",
          "合并高热寒战、明显腰痛、心率加快、头晕冷汗或血压偏低（警惕尿源性脓毒症红旗）",
          "持续大量鲜红血尿伴血块堵塞尿道"
        ],
        "principleToAction": [
          {
            "principle": "完全性机械梗阻下继续大量进水只会推高拉普拉斯壁张力与肾盂逆行压",
            "action": "一旦排尿中断伴下腹胀痛无法排出，首要目标是急诊解除机械梗阻而非硬喝水冲石"
          },
          {
            "principle": "梗阻叠加细菌定植是尿源性感染迅速恶化的高危组合",
            "action": "出现发热或腰痛立即急诊，绝不拖延观察"
          }
        ],
        "commonMyths": [
          {
            "myth": "结石卡住尿不出来时，多跳绳、猛喝水就能把石头硬冲出来",
            "reality": "仅在无完全梗阻且医生评估大小位置合适的小结石才可配合补水观察；已经嵌顿致尿潴留或伴有发热时，盲目猛喝水会急剧加重膀胱高压与肾盂反流风险。"
          }
        ]
      }
    },
    boneStates: {
      "robust_remodeling": {
        "badge": "动态平衡",
        "title": "稳健骨重塑 · 致密承力骨小梁网架",
        "mechanismBrief": "成骨修复与破骨更新紧密偶联，主压与主张骨小梁及横向细支撑梁完整连通，孔隙率处于健康区间（约 58–68%），皮质骨壳厚实，抗压储备充足。",
        "symptoms": [
          "日常负重活动、下蹲与上下楼梯无骨骼深部酸痛",
          "身姿挺拔，无明显身高缩短或轻微外力骨痛"
        ],
        "possibleConditions": [
          "健康青年/壮年峰值骨量维持期",
          "规律负重运动且钙与维生素 D 供给达标的稳态骨骼"
        ],
        "temporaryActions": [
          "保持每周 2–3 次抗阻力量训练（深蹲、提踵、弹力带或哑铃）叠加日常快走",
          "每日均衡摄入奶制品、深绿叶菜与豆制品等膳食钙，并安排适度户外温和日照",
          "避免长期过量饮酒、吸烟及高盐饮食造成的尿钙流失"
        ],
        "redFlags": [
          "若存在长期口服糖皮质激素、早发绝经或家族髋部骨折史，即便无症状也应提前关注骨量基线"
        ],
        "principleToAction": [
          {
            "principle": "Wolff 定律：间歇性高应变力学负荷抑制骨细胞硬化素，最能触发新骨沉积",
            "action": "相比单纯散步，加入适度抗阻与下肢负重练习能更直接加固股骨颈与脊柱骨小梁"
          },
          {
            "principle": "峰值骨量决定后半生「骨本」起点，成骨窗口随年龄自然收窄",
            "action": "在年轻及中年阶段通过运动与均衡营养把骨库蓄满，比老年阶段被动追补更高效"
          }
        ],
        "commonMyths": [
          {
            "myth": "喝浓骨头汤能高效补钙壮骨",
            "reality": "骨头里的钙以难溶羟基磷灰石形式存在，久炖释放的游离钙极少，喝下去的主要是脂肪和嘌呤；奶制品、豆腐和深绿叶菜才是可靠钙源。"
          }
        ]
      },
      "osteopenia_warning": {
        "badge": "骨量减少",
        "title": "骨量减少（T 值 -1.0 ~ -2.5）· 负重或钙维D缺口",
        "mechanismBrief": "长期久坐缺乏力学刺激或钙与维生素 D 供给不足，导致成骨放缓并诱发轻度继发 PTH 升高；净重塑出现负赤字，次级横向细骨小梁开始变细，抗压强度已呈现平方律早降。",
        "symptoms": [
          "通常无明显疼痛（骨量流失早期高度静默）",
          "久站或提重物后偶感腰背容易疲劳酸胀"
        ],
        "possibleConditions": [
          "WHO 骨量减少阶段（Osteopenia，T 值 -1.0 至 -2.5 SD）",
          "长期室内办公伴维生素 D 缺乏或废用性骨量下降"
        ],
        "temporaryActions": [
          "循序渐进启动负重有氧与下肢/核心抗阻训练，重建骨小梁力学信号",
          "核查膳食钙与日照时长，必要时在专业评估下检测血清 25(OH)D 水平",
          "在体检中建立双能 X 线（DXA）骨密度基线，跟踪年度变化趋势"
        ],
        "redFlags": [
          "若轻微滑倒即发生手腕或踝部骨折，提示骨微结构已弱于预期，应及时到骨科或内分泌科评估"
        ],
        "principleToAction": [
          {
            "principle": "骨量减少阶段横向骨小梁尚未广泛断裂，此时结构仍具较高可逆修复潜力",
            "action": "尽早把负重刺激与钙维D补足到位，趁网架节点还在，阻止其滑向不可逆穿孔"
          },
          {
            "principle": "维生素 D 决定肠道钙主动转运效率，缺维D时单补钙吸收受限",
            "action": "将合理户外日照与膳食钙同步配合，避免单一猛吞钙片却吸收不良"
          }
        ],
        "commonMyths": [
          {
            "myth": "抽血查血钙正常，就说明肯定不缺钙、不会骨质疏松",
            "reality": "甲状旁腺素会不惜拆解骨小梁来死守血钙浓度；血钙正常往往只是「拆东墙补西墙」的结果，不能反映骨骼真实的矿物质储备。"
          }
        ]
      },
      "osteoporosis_thinning": {
        "badge": "骨质疏松",
        "title": "骨质疏松（T 值 ≤ -2.5）· 骨小梁变细断裂",
        "mechanismBrief": "RANKL/OPG 失衡与破骨亢进叠加营养/负荷不足，破骨吸收速率显著压倒成骨修复；次级横向细骨小梁大量穿孔断裂，孔隙率超过 78%，股骨颈与椎体松质骨呈现稀疏空洞，抗压强度大幅跌落。",
        "symptoms": [
          "腰背弥漫性隐痛，翻身、久坐起立或负重时加重",
          "身高较年轻时逐渐变矮或出现轻度驼背趋势",
          "平地滑倒等低能量外力下骨折风险显著攀升"
        ],
        "possibleConditions": [
          "原发性骨质疏松症（如绝经后高转换型或老年性骨质疏松）",
          "继发性骨质疏松（长期糖皮质激素、甲亢或慢性吸收不良相关）"
        ],
        "temporaryActions": [
          "尽快预约骨科或内分泌代谢科完成规范 DXA 骨密度与骨转换标志物评估",
          "居家防跌倒改造：清理地面杂物与松动地毯、浴室加装防滑垫与扶手、保持夜间照明",
          "在专业指导下进行低冲击平衡与核心肌力练习，避免剧烈弯腰扭转或突然提举重物"
        ],
        "redFlags": [
          "突然出现剧烈腰背部局限性压痛、翻身困难或身高骤降，警惕胸腰椎压缩性骨折，需尽快就医影像检查",
          "跌倒后髋部/腹股沟剧痛或无法负重站立，切勿强行起身，立即呼叫急救"
        ],
        "principleToAction": [
          {
            "principle": "骨小梁穿孔断裂后抗压强度按密度平方下跌，单纯靠喝奶或散步往往难以逆转重度破骨亢进",
            "action": "在生活防护基础上及时寻求专科系统评估，由医生决定是否需要规范的抗骨质疏松干预方案"
          },
          {
            "principle": "脆性骨折的直接扳机往往是一次居家跌倒，而非骨骼自发碎裂",
            "action": "加强下肢肌力与平衡训练、改善家居防滑与照明，可直接切断骨折的最后一道触发链"
          }
        ],
        "commonMyths": [
          {
            "myth": "查出骨质疏松就应该彻底卧床静养、什么都不动",
            "reality": "完全卧床会触发废用性骨吸收加速，同时令肌肉萎缩、平衡变差，反而大幅提高起身跌倒和骨折风险；科学路径是在防跌倒前提下做安全可控的肌力与平衡锻炼。"
          }
        ]
      },
      "fragility_fracture_risk": {
        "badge": "高脆性红旗",
        "title": "重度疏松高脆性 · 轻外力即发髋部/椎体骨折风险",
        "mechanismBrief": "极度破骨亢进叠加严重力学废用与钙维D匮乏，皮质骨内壁变薄且内部松质骨小梁网架大面积断裂空洞化（孔隙率 > 85%），T 值跌破 -3.2 SD，抗压强度骤降至正常值的三成以下。",
        "symptoms": [
          "日常弯腰、剧烈咳嗽、坐车颠簸或轻微磕碰即可诱发新发骨痛",
          "明显身高缩短（> 3–4 cm）、脊柱后凸或既往已发生过低能量脆性骨折"
        ],
        "possibleConditions": [
          "重度骨质疏松症伴极高脆性骨折风险",
          "需排查多发性椎体压缩骨折或潜在继发性代谢性骨病"
        ],
        "temporaryActions": [
          "立即避免弯腰搬重物、深幅前屈扭腰、登高或湿滑地面独行",
          "尽快由家属陪同前往医院骨科/内分泌专科进行系统骨骼与跌倒风险评估",
          "全面落实居家防滑、床边扶手、穿防滑包跟鞋，并核查易致头晕跌倒的日常因素"
        ],
        "redFlags": [
          "任何跌倒后出现髋部剧痛、下肢缩短外旋或无法站立，高度警惕股骨颈/转子间骨折，立即呼叫 120 就诊",
          "无明显外伤突发剧烈背痛伴下肢麻木无力，必须立即急诊排查椎体压缩骨折及神经受压"
        ],
        "principleToAction": [
          {
            "principle": "当骨小梁失去横向支撑、长细比剧增时，受压易发生欧拉屈曲失稳（脆性塌陷）",
            "action": "减少脊柱前屈剪切载荷（改用屈膝直背拾物）并优先完成专科医疗介入与防跌倒保护"
          },
          {
            "principle": "首次脆性骨折后 1–2 年内再次发生髋部或椎体骨折的风险显著升高",
            "action": "绝不能只处理骨折本身，必须同步启动长期规范的骨代谢随访与防跌倒康复管理"
          }
        ],
        "commonMyths": [
          {
            "myth": "年纪大了驼背、腰疼、变矮都是自然衰老现象，不用管",
            "reality": "明显变矮和驼背往往是多个无症状或轻症状椎体压缩性骨折累积的结果，是重度骨质疏松的明确预警信号，及时干预可显著降低后续致残性髋部骨折风险。"
          }
        ]
      }
    },
    muscleStates: {
      "adaptive_remodeling": {
        "badge": "良性适应",
        "title": "良性刺激 · 肌纤维微适应与超量恢复",
        "mechanismBrief": "适度离心与向心张力仅在少数肌节造成轻微可控的结构微扰，水分与电解质储备充足，卫星细胞与蛋白质合成平稳推进，肌肉在 1–2 天内完成修复并向更强承载力重塑。",
        "symptoms": [
          "运动后肌肉轻微发紧或温和泵感，无明显压痛或肿胀",
          "关节活动度正常，次日日常上下楼与抬臂顺畅",
          "充分睡眠与补水后 24–48 小时内力量感回升"
        ],
        "possibleConditions": [
          "循序渐进力量或耐力训练后的正常肌纤维适应",
          "低度可控机械张力触发的良性超量恢复过程"
        ],
        "temporaryActions": [
          "运动后补充足量水分与均衡蛋白质/碳水，支持肌蛋白合成",
          "保证 7–9 小时高质量睡眠，给夜间修复窗口留足余量",
          "下次训练遵循每周增量不超过 10–15% 的渐进负荷节奏"
        ],
        "redFlags": [
          "若出现突发局部尖锐撕裂痛或可闻及“啪”声，应立即停止负重",
          "若某侧肢体出现不明原因持续肿胀、发红发热或压痛加重，及时线下评估"
        ],
        "principleToAction": [
          {
            "principle": "肌节承受适度机械张力且未引发过度渗出",
            "action": "保持当前循序渐进的训练量与充足间隔，无需追求练到寸步难行"
          },
          {
            "principle": "水分与电解质稳定维持运动终板正常电位阈值",
            "action": "规律饮水与热身，即可将抽筋风险维持在极低区间"
          }
        ],
        "commonMyths": [
          {
            "myth": "“练完第二天不酸就等于白练了”",
            "reality": "酸痛强度并不等价于增肌或体能提升；过度微撕裂反而拉长恢复期、打断连续训练。"
          }
        ]
      },
      "doms_microtear": {
        "badge": "延迟酸痛",
        "title": "离心负荷后 DOMS · Z 线微撕裂与 24–72h 延迟酸痛",
        "mechanismBrief": "大强度或久未接触的离心负荷使部分肌节 Z 线出现明显锯齿状微撕裂，局部巨噬细胞与温和炎性渗出在 24–72 小时达到峰值，刺激游离神经末梢产生深层酸胀与压痛。",
        "symptoms": [
          "运动当下感觉尚可，12–24 小时后酸痛明显抬头，48 小时左右达峰",
          "受累肌腹按压发硬、轻度肿胀，下楼梯或伸展时酸胀加剧",
          "短期最大肌力与爆发力可下降 15–30%，通常 3–5 天逐步回落"
        ],
        "possibleConditions": [
          "典型延迟性肌肉酸痛（DOMS，如久未跑步后下坡跑或突增大重量深蹲）",
          "轻度 I 级肌肉过度使用性微损伤"
        ],
        "temporaryActions": [
          "采用低强度主动恢复（散步、轻松骑行等）温和促进局部血流与代谢清除",
          "保证补水、足量优质蛋白与睡眠；可配合轻柔拉伸，避免咬牙强行暴拉",
          "避开高负荷大重量重复冲击同一肌群，待压痛明显缓解后再渐进加量"
        ],
        "redFlags": [
          "尿液呈浓茶色、可乐色或尿量骤减（高度警惕横纹肌溶解，须立刻急诊就医）",
          "酸痛超过 5–7 天仍持续恶化，或肢体肿胀发硬如石、远端麻木发凉"
        ],
        "principleToAction": [
          {
            "principle": "Z 线微撕裂诱发的是 24–72h 延迟性修复炎症，而非乳酸残留",
            "action": "不必试图靠剧烈搓揉“排酸”，温和低负荷活动与充分休息更利于修复"
          },
          {
            "principle": "反复效应（Repeated Bout Effect）会让肌节逐步适应离心剪切",
            "action": "恢复后以略低起点循序渐进重复同类动作，下次酸痛会显著减轻"
          }
        ],
        "commonMyths": [
          {
            "myth": "“第二天腿酸是乳酸堆在肌肉里，用力拍打滚泡沫轴能把乳酸排掉”",
            "reality": "血乳酸一般在停止运动后 1 小时左右即恢复基线；对明显微撕裂肌腹暴力按压反而可能加重微血管渗出。"
          }
        ]
      },
      "neurogenic_cramp": {
        "badge": "痉挛警示",
        "title": "疲劳脱水失衡 · 运动神经元高频放电痛性抽筋",
        "mechanismBrief": "水分与电解质储备显著跌落叠加肌肉疲劳，导致肌梭兴奋性亢进、高尔基腱器官（Ib）抑制反射失灵，脊髓 α 运动神经元在运动终板（NMJ）持续高频放电，触发肌束剧烈强直痉挛。",
        "symptoms": [
          "小腿腓肠肌、足底或腘绳肌突发剧烈挛缩绞痛，触之硬结隆起",
          "受累关节被迫锁死（如脚尖不受控下绷），持续数秒至数分钟",
          "痉挛缓解后局部常遗留数小时至 1–2 天的发紧与压痛"
        ],
        "possibleConditions": [
          "运动相关性肌肉痉挛（EAMC）",
          "出汗后水电解质失衡或夜间疲劳性小腿抽筋"
        ],
        "temporaryActions": [
          "立刻停止当前动作，对抽筋肌群做缓慢、温和、持续 20–30 秒的反向静态拉伸（如小腿抽筋时缓慢勾脚背）",
          "痉挛松解后分次小口补充含适量钠钾电解质的饮品与水分，暂停剧烈发力",
          "轻柔放松周围肌群并注意保暖，排查近期训练超负荷与睡眠不足"
        ],
        "redFlags": [
          "伴随头晕、恶心、意识模糊、无汗高热（警惕热射病或严重电解质紊乱，立即就医）",
          "无明显诱因频繁反复抽筋，或伴随单侧小腿持续红肿发热、肢体无力麻木"
        ],
        "principleToAction": [
          {
            "principle": "缓慢反向拉伸能拉动肌腱张力感受器（高尔基腱器官），重启脊髓 Ib 抑制刹车",
            "action": "抽筋时不要硬扛或猛甩腿，稳住呼吸缓慢反向拉伸直至硬结松开"
          },
          {
            "principle": "脱水与神经肌肉疲劳共同拉低 α 运动神经元放电阈值",
            "action": "高温长时运动前中后分段补液补电解质，并控制单次力竭负荷"
          }
        ],
        "commonMyths": [
          {
            "myth": "“抽筋全都是因为缺钙，赶紧狂吃钙片就能防住”",
            "reality": "运动与夜间常见抽筋更常由神经肌肉疲劳、脱水及钠钾体液失衡诱发；盲目过量补钙并不能解决脊髓反射失衡。"
          }
        ]
      },
      "acute_sprain_hematoma": {
        "badge": "急症警示",
        "title": "急性扭伤拉伤或误揉热敷加重 · 血肿水肿恶化与就医红旗",
        "mechanismBrief": "高强度剪切撕裂叠加伤后 24–48 小时内的错误热敷、大力揉搓、活血酒外擦或强行拉伸，使破裂毛细血管剧烈扩张、脆弱凝血栓脱落，间质水肿与皮下血肿成倍扩大，显著拖长修复周期并增加粘连风险。",
        "symptoms": [
          "局部明显肿胀膨隆、皮肤紧绷发亮，甚至迅速出现青紫瘀斑",
          "静息时仍有搏动性胀痛，患肢难以承重或无法正常弯曲发力",
          "误行热敷或重手揉按后，次日肿痛反而进一步升级"
        ],
        "possibleConditions": [
          "II–III 级急性肌肉拉伤或关节韧带扭伤合并局部血肿",
          "急性期不当热敷、推拿或涂抹活血酒诱发的继发性出血与水肿加重"
        ],
        "temporaryActions": [
          "立即停止热敷、涂擦活血酒、大力揉搓与强行测试活动度",
          "落实急性期 PEACE：制动保护伤处（P）、将患肢温和抬高过心脏水平（E）、舒适不发麻的弹性适度加压包扎（C）",
          "切勿自行强行负重行走或盲目“正骨复位”，尽快前往正规医院骨科或运动医学科评估"
        ],
        "redFlags": [
          "受伤瞬间听到清晰弹响或撕裂感，随后关节不稳、完全无法承重或摸到肌腹凹陷断端",
          "肿胀剧烈且皮肤极度紧绷发硬、远端脚趾/手指发麻发紫发凉（警惕骨筋膜室综合征或血管神经受压，立即急诊）",
          "伴明显畸形、骨擦感或剧烈骨性压痛（需影像排查骨折或肌腱完全断裂）"
        ],
        "principleToAction": [
          {
            "principle": "伤后 24–48h 破裂微血管依赖温和止血与纤维蛋白网稳定，热与外力搓揉会二次冲破血管",
            "action": "头 48 小时坚决守住保护、抬高、控肿底线，杜绝“揉散淤血”误区"
          },
          {
            "principle": "PEACE & LOVE 强调亚急性期在无痛或微痛范围内循序加载（L），重塑胶原排列",
            "action": "排除严重断裂且急性肿胀消退后，在专业康复指导下逐步恢复关节活动与渐进负荷"
          }
        ],
        "commonMyths": [
          {
            "myth": "“扭伤拉伤越肿越要趁热用红花油/药酒使劲揉开，不然淤血散不掉”",
            "reality": "急性期皮下微血管仍在渗血，大力揉搓与热性药酒会扩张血管、撕开刚形成的血痂，让小肿包揉成大血肿。"
          }
        ]
      }
    },
  },
  en: {
    brandTitle: 'NH MNK',
    brandSubtitle: 'Medical Normal Knowledge Atlas',
    langToggle: '中文',
    themeAutoHint: 'Toggle Light / Dark',
    localOnline: 'Local Assistant · SQLite',
    localOffline: 'Static Mode · Browser Storage',
    rebuildModel: 'Rebuild via Blender',
    rebuilding: 'Running Blender...',
    resetDefaults: 'Reset Homeostasis',
    toggleLabels: 'Callouts',
    toggleMotion: 'Pause / Play',
    tabs: {
      mechanism: 'Mechanism',
      sandbox: 'Sandbox',
      clinical: 'Signs & Action',
    },
    alveolusModes: {
      guided: 'Guided Demo',
      causalLab: 'Causal Lab',
    },
    guidedUi: {
      prev: 'Prev',
      next: 'Next',
      autoPlay: 'Auto Tour',
      pausePlay: 'Pause Tour',
      stepOf: 'Step {current} / {total}',
      focusPart: 'Focused Structure',
      compareNormal: 'Normal 0.5 μm',
      compareEdema: 'Edema 2.3 μm',
      tryItHint: 'Open Causal Lab to Experiment →',
      causalTakeawayLabel: 'Everyday Action Takeaway',
    },
    causalSectionLabels: {
      cause: 'Cause · Physiological Input',
      evidence: 'Evidence · Live Telemetry & Curve',
      effectAndAction: 'Effect & Action · Signs to Deductions',
      notesDrawerToggle: 'Study Notes & Snapshots',
    },
    alveolusFlow: {
      stepShortLabels: ['Ventilate', 'Barrier', 'O₂ Load', 'CO₂ Out', 'Outcome'],
      causeTag: 'Cause · Adjust',
      evidenceTag: 'Evidence · Live',
      outcomeTitle: 'Visible Signs & Action Plan',
      outcomeSubtitle: 'Synthesizes your adjusted parameters from Steps 01–04 into outward clinical signs and actionable strategies',
      diffusionRateLabel: 'Relative Diffusion Flux',
      co2ClearanceLabel: 'CO₂ Clearance Rate',
      transitTimeLabel: 'RBC Transit Time',
      viewOutcomeCta: 'Go to Step 05: Signs & Action →',
    },
    nephronFlow: {
      stepShortLabels: ['Pressure', 'Filter', 'Reclaim', 'Threshold', 'Outcome'],
      outcomeSubtitle: 'Synthesizes your pressure, oncotic, and glucose parameters from Steps 01–04 into visible signs and actions',
      filteredLoadLabel: 'Filtered Glucose',
      reabsorbedLabel: 'SGLT2 Reabsorbed',
      formulaHint: 'NFP = PGC − (PBS 15 + πGC)',
      normal55: 'Normal 55',
      high66: 'High BP 66',
      low44: 'Low Perf. 44',
      normalProtein: 'Normal 30',
      lowProtein: 'Low Albumin 21',
      normalGlucose: 'Normal 5.2',
      preGlucose: 'Alert 8.6',
      hypoGlucose: 'Hypo 3.1',
      diabetesGlucose: 'Diabetes 15.8',
    },
    stomachFlow: {
      stepShortLabels: ['Acid', 'Mucus', 'LES Valve', 'Posture', 'Outcome'],
      outcomeSubtitle: 'Synthesizes your acid, mucus, LES tone, and posture settings from Steps 01–04 into signs and actions',
      normalAcid: 'Normal 4.0',
      highAcid: 'High Acid 8.2',
      healthyMucus: 'Intact 92%',
      nsaidMucus: 'Fasted NSAID 32%',
      normalLes: 'Closed 20',
      relaxedLes: 'Relaxed 9',
      nightReflux: 'Night Flat Reflux',
      leftRelief: 'Left-Side Relief',
    },
    heartFlow: {
      stepShortLabels: ['Valves', 'Diastole', 'Plaque', 'Balance', 'Outcome'],
      outcomeSubtitle: 'Synthesizes your heart rate, blood pressure, and coronary stenosis from Steps 01–04 into ischemia signs and actions',
      diastolicWindowLabel: 'Diastolic Window',
      cppLabel: 'Coronary Perfusion CPP',
      supplyLabel: 'Coronary Supply',
      demandLabel: 'Myocardial Demand',
      normalHr: 'Rest 72',
      fastHr: 'Fast 145',
      cleanVessel: 'Clear 0%',
      plaque68: 'Plaque 68%',
      plaque86: 'Critical 86%',
      restBp: 'Normal 118/76',
      highBp: 'High 168/98',
    },
    skinFlow: {
      stepShortLabels: ['Set Point', 'Vessels', 'Evaporation', 'Balance', 'Outcome'],
      outcomeSubtitle: 'Synthesizes hypothalamic set point, core temp, and ambient heat/humidity from Steps 01–04 to contrast Fever vs Heatstroke',
      tempErrorLabel: 'Temp Error (Core − Set)',
      skinTempLabel: 'Skin Surface Temp',
      evapEffLabel: 'Evap Efficiency',
      evapPowerLabel: 'Evap Cooling Power',
      netHeatLabel: 'Net Heat Balance',
      normalTemp: 'Normal 37.0°C',
      feverSet39: 'Fever Chill',
      feverBreak: 'Fever Break',
      dryAir: 'Dry 45% RH',
      muggyAir: 'Muggy 86% RH',
      hotAmbient: 'Hot 38°C',
    },
    earFlow: {
      stepShortLabels: ['Gyroscope', 'Dislodge', 'False Spin', 'Epley', 'Outcome'],
      outcomeSubtitle: 'Synthesizes otolith burden, head pitch, and Epley reset stage from Steps 01–04 to distinguish benign BPPV from central stroke',
      stonePosLabel: 'Canal Stone Pos',
      cupulaLabel: 'Cupula Bend',
      vertigoLabel: 'Vertigo Level',
      durationLabel: 'Attack Duration',
      nystagmusLabel: 'Nystagmus Rate',
      healthySwayLabel: 'Rotation Sense',
      playEpleySequence: 'Play 4-Step Epley',
      clearUtricle: 'Anchored 0%',
      dislodge75: 'Dislodged 75%',
      uprightStill: 'Upright 0°',
      bedRoll108: 'Bed Roll 108°',
      slowTurn: 'Slow Turn',
      fastTurn: 'Sudden Roll',
    },
    autoDemoCaptions: {
      alveolus: [
        'Demo: Lowering ventilation drops alveolar PO₂ at the source',
        'Demo: Blood-gas barrier swells 0.5 → 2.4 μm (pulmonary edema), slashing O₂ flux',
        'Demo: Sweeping capillary blood flow along the live oxyhemoglobin S-curve',
        'Demo: Hypoventilation traps CO₂ and stalls reverse clearance',
        'Demo: Synthesizing pulmonary edema signs, deductions & red flags',
      ],
      nephron: [
        'Demo: Glomerular hydrostatic pressure PGC shifts net filtration & GFR',
        'Demo: Hypoalbuminemia lowers oncotic pull across the Starling balance',
        'Demo: Plasma glucose climbs to 9.4 mmol/L—SGLT2 nears saturation',
        'Demo: Glucose breaches 10 mmol/L threshold—glycosuria & osmotic diuresis begin',
        'Demo: Synthesizing diabetic polyuria-thirst loop & actionable care',
      ],
      stomach: [
        'Demo: Fasting acid surge drives luminal gastric pH toward 1.4',
        'Demo: Fasted NSAIDs erode the mucus-bicarbonate shield, inflaming rugae',
        'Demo: Heavy fatty meals & alcohol relax the LES anti-reflux valve',
        'Demo: Flat/right lying floods the LES → switching to left side traps acid',
        'Demo: Synthesizing nocturnal reflux signs & left-side mechanical relief',
      ],
      heart: [
        'Demo: Heart rate races to 145 bpm, squeezing the diastolic filling window',
        'Demo: Lower diastolic BP weakens coronary perfusion pressure (CPP)',
        'Demo: LAD atherosclerotic plaque grows to 78%, choking Poiseuille flow',
        'Demo: High demand meets severe stenosis—distal myocardium turns ischemic',
        'Demo: Synthesizing exertional angina signs, red flags & emergency rules',
      ],
      skin: [
        'Demo: Infection raises set point to 39.2°C—vessels constrict, chills & goosebumps rise',
        'Demo: Set point drops back—skin capillaries dilate wide & sweating sheds heat',
        'Demo: 37°C heat + 88% humidity traps sweat beads at pores as evaporation fails',
        'Demo: Core temperature surges past 40.3°C with positive net heat—heatstroke zone',
        'Demo: Contrasting Fever vs Heatstroke & rapid physical cooling priorities',
      ],
      ear: [
        'Demo: Healthy gyroscope—fluid lags briefly during turns and stops instantly when you stop',
        'Demo: Loose calcium carbonate otoliths peel off the utricle into the posterior canal',
        'Demo: Bed roll slides stones like a piston, bending the cupula (+30°) into 84% false spin',
        'Demo: 4-step Epley maneuver rolls stones over the common crus back into the utricle (0% vertigo)',
        'Demo: Synthesizing BPPV signs, BE FAST stroke screen & Epley action plan',
      ],
      eye: [
        'Demo: Ciliary body secretes aqueous humor through pupil into anterior chamber & trabecular drain',
        'Demo: Dark room dilates the pupil, bunching iris tissue against a shallow anterior angle',
        'Demo: Closed angle chokes outflow—Goldmann IOP spikes past 50 mmHg',
        'Demo: Sustained high IOP compresses the optic nerve head, sparking halos & nausea',
        'Demo: Synthesizing acute angle-closure emergency flags & ambient-light habits',
      ],
      liver: [
        'Demo: Portal venous blood flows radially through sinusoids toward CYP2E1-rich Zone 3',
        'Demo: ALDH2 deficiency traps toxic acetaldehyde—triggering Asian flush & tachycardia',
        'Demo: Acetaminophen overdose + alcohol + fasting rapidly exhaust the Zone 3 GSH shield',
        'Demo: Depleted GSH lets NAPQI spill onto pericentral hepatocytes, driving Zone 3 necrosis',
        'Demo: Synthesizing alcohol flush truth & hidden cold-medicine stacking dangers',
      ],
      brain: [
        'Demo: Rigid skull enforces Monro-Kellie conservation across brain, blood & CSF',
        'Demo: Early epidural bleed squeezes out CSF—creating a deceptively calm Lucid Interval',
        'Demo: Above ~48 mL, CSF buffer runs dry and ICP surges exponentially with midline shift',
        'Demo: Critical ICP compresses the brainstem—driving vomiting, drowsiness & blown pupil',
        'Demo: Synthesizing 24–48h head-injury watch rules & herniation emergency flags',
      ],
      immune: [
        'Demo: Allergen cross-links IgE on mast cells—detonating rapid histamine degranulation beside laryngeal vessels',
        'Demo: Histamine dilates systemic arterioles & opens capillary gaps—crashing blood pressure into distributive shock',
        'Demo: Leaked plasma swells loose vocal-fold submucosa—crushing glottic patency via 1/r⁴ resistance into stridor',
        'Demo: Outer-thigh IM epinephrine (0.3 mg) restores MAP & decongests the larynx via α₁ while β₂ opens bronchi',
        'Demo: Synthesizing stridor/hoarseness red flags, immediate IM epinephrine & ER monitoring for biphasic rebound',
      ],
      airway: [
        'Demo: Pharyngeal crossroads—epiglottis folds down tightly during swallowing to shield the trachea',
        'Demo: Glottic choking—drinking water or upright back-slapping wedges the bolus deeper',
        'Demo: Crucial triage line—if the person can cough loudly, do not slap; encourage forceful coughing',
        'Demo: Silent complete choking—inward-upward abdominal thrusts lift the diaphragm, turning lungs into a Boyle’s Law air-cannon',
        'Demo: Synthesizing cough vs. silent choking rules, Heimlich landmarks & infant/pregnant/CPR red flags',
      ],
      vein: [
        'Demo: Calf muscle pump squeezes deep veins while one-way bicuspid valves prevent gravity reflux',
        'Demo: Hours of motionless sitting stall the calf pump, creating hypoxic stasis inside valve sinuses',
        'Demo: Fibrin & red cells weave a deep venous clot (DVT), obstructing outflow and swelling one calf',
        'Demo: Heat or massage shears the fragile clot free—sending an embolus straight toward the lungs',
        'Demo: Synthesizing hourly ankle pumps, DVT recognition & zero-massage pulmonary embolism rules',
      ],
      spine: [
        'Demo: Concentric annulus rings wrap the hydrated nucleus, exchanging nutrients via the endplate sponge effect',
        'Demo: Slouching and straight-leg bending wedge L4 anteriorly, spiking disc pressure and stalling sponge flow',
        'Demo: Anterior compression squeezes nucleus gel toward the thinner posterolateral annulus beside the narrow PLL',
        'Demo: Extruded nucleus presses on the exiting nerve root & DRG—triggering electric sciatica down the leg',
        'Demo: Comparing straight-leg lifting vs hip-hinge squatting, daily disc care & cauda equina red flags',
      ],
      tumor: [
        'Demo: Orderly single-layer epithelium renewing calmly under p53 DNA repair & apoptosis checkpoints',
        'Demo: Accumulated mutations disable p53 brakes—enlarged dark nuclei pile upward (Carcinoma in Situ) while the golden basement membrane holds',
        'Demo: Tumor cells secrete MMP enzymes to breach the basement membrane, hijack capillaries via VEGF sprouts, and enter circulation',
        'Demo: Surface PD-L1 masquerades as an immune "self pass", exhausting patrolling CD8+ T cells so tumor expansion accelerates',
        'Demo: Synthesizing the basement membrane divide, 5-year survival cliff, nodule/marker myths & risk-stratified screening standards',
      ],
      tooth: [
        'Demo: Plaque acids drop enamel surface pH below the 5.5 critical threshold, dissolving calcium and phosphate minerals',
        'Demo: All-day sweet sipping locks the Stephan pH curve below 5.5 in a sawtooth acid bath with zero remineralization time',
        'Demo: Brännström hydrodynamic theory—ice water drives rapid fluid flow inside exposed dentin tubules, tugging pulp nerves',
        'Demo: Daily flossing + low-rinse fluoride builds a tough fluorapatite shield, contrasted against high-pressure acute pulpitis',
        'Demo: Synthesizing Stephan acid exposure, tubule fluid sensitivity, and pulpitis red flags into actionable dental habits',
      ],
      thyroid: [
        'Demo: Butterfly thyroid wraps the trachea; magnified follicular cells trap iodine into golden colloid stores',
        'Demo: T3/T4 acts as every cell’s metabolic throttle—driving basal heat, heart rate & sympathetic tone',
        'Demo: Pituitary TSH reverses via log-linear negative feedback—surging high in hypothyroidism and dropping near zero in hyperthyroidism',
        'Demo: Uncontrolled hyperthyroidism plus acute stress triggers thyroid storm; a simple thyroid panel clarifies confusing mood & weight signs',
        'Demo: Synthesizing inverse TSH lab logic, daily symptom clues & thyroid storm emergency red flags',
      ],
      gallbladder: [
        'Demo: The liver produces dilute bile continuously while the pear-shaped gallbladder reabsorbs water to concentrate it 5–10×',
        'Demo: Modest dietary fat in the duodenum triggers CCK—contracting the gallbladder and relaxing the Sphincter of Oddi to emulsify fats',
        'Demo: Skipping breakfast or zero-fat fasting >12–16h over-concentrates stagnant bile past CSI >1.0, precipitating cholesterol gallstones',
        'Demo: A greasy feast drives forceful CCK spasm that impacts a stone in the narrow cystic neck (biliary colic / Murphy sign); fever + chills + jaundice signals ER cholangitis',
        'Demo: Synthesizing breakfast/healthy-fat protection, supersaturation stone formation, colic triage & Charcot triad ER red flags',
      ],
      pancreas: [
        'Demo: Pancreatic head-body-tail cutaway reveals 98% exocrine acini alongside magnified 2% Islet beta cells unlocking GLUT4 doors with insulin',
        'Demo: High-GI refined carbs spike blood sugar vertically and trigger insulin overshoot—causing food coma, reactive dips & chronic insulin resistance',
        'Demo: Potent exocrine digestive enzymes travel locked as inactive zymogens down the Wirsung duct, unlocking only past the Ampulla of Vater',
        'Demo: Binge high-fat meals + alcohol trigger Oddi spasm or gallstone impaction at the Ampulla of Vater—activating trypsin prematurely to digest the gland itself',
        'Demo: Synthesizing veggie-first eating + 15-min post-meal walks and acute pancreatitis ER red flags',
      ],
      pelvis_male: [
        'Demo: High-attachment bell-clapper tunica leaves the testis suspended freely on its sole vascular spermatic cord',
        'Demo: Cremasteric spasm twists the cord—collapsing thin pampiniform veins first and spiking intratesticular pressure',
        'Demo: Rotation past 360° cuts off testicular arterial flow, turning parenchyma cyanotic with absent Doppler signal',
        'Demo: Tracking the 6-hour golden salvage window—early surgical detorsion saves 90–100%, waiting till morning risks necrosis',
        'Demo: Synthesizing torsion vs epididymitis signs, unrelieved pain red flags & urgent color Doppler protocol',
      ],
      pelvis_female: [
        'Demo: Post-ovulatory corpus luteum (Days 18–26) grows a dense network of fragile, thin-walled neo-capillaries',
        'Demo: Late-luteal exertion or pelvic impact tears the tense luteal capsule, sparking active intraperitoneal hemorrhage',
        'Demo: Free blood pools by gravity in the Pouch of Douglas right against the rectum—explaining urgent rectal fullness',
        'Demo: Painkillers mask pain while Shock Index climbs; ER pelvic ultrasound + hCG simultaneously rule out ectopic pregnancy',
        'Demo: Synthesizing tearing unilateral pain, rectal fullness/dizziness red flags & urgent ER ultrasound workflow',
      ],
      knee: [
        "Showing: Smooth femoral/tibial hyaline cartilage, C-shaped wedge menisci & criss-crossing cruciate ligaments in balanced shock absorption",
        "Showing: Repeated deep squats/stair impact spiking contact stress, compressing menisci & thinning hyaline cartilage",
        "Showing: Serum uric acid crossing the 420 μmol/L solubility line into supersaturation, precipitating needle-like MSU crystals along the synovium",
        "Showing: MSU needles triggering acute synovial hyperemia & fluid effusion; quadriceps support, hydration & warmth blunt both triggers",
        "Showing: Joint-protection habits, 420 μmol/L urate threshold, common myths & red flags for septic arthritis or mechanical locking",
      ],
      colon: [
        "Showing: ~1500 mL/day liquid chyme enters the cecum; haustral segments actively absorb Na+ and ~1350 mL water to form soft Bristol-4 stool",
        "Showing: Dietary fiber reaches the colon undigested, feeding commensal microbiota to produce butyrate (SCFA) that fuels crypts and thickens the dual mucus barrier",
        "Showing: Transit time governs water absorption—too slow (>65 h) over-dries stool into hard constipation; too fast (<10 h) causes watery diarrhea & fluid loss",
        "Showing: Chronic mucosal risk & low fiber promote adenomatous polyps, yet progression to cancer typically takes 5–10 years—making age-45+ colonoscopy uniquely high-value",
        "Showing: Summary of high-fiber hydration balance, constipation vs diarrhea mechanics, age-45+ colonoscopy screening window, and hematochezia/bowel-change red flags",
      ],
      sinus: [
        "Showing: Three scrolled turbinates warm & humidify inspired air via venous erectile tissue while anterior septal Kiesselbach vessels sit thinly exposed",
        "Showing: Magnified respiratory mucociliary escalator beating at 12–15 Hz in the watery sol layer to sweep trapped pollen uphill against gravity",
        "Showing: Narrow 2–4 mm Ostiomeatal Complex (OMC) obeying Poiseuille's r⁴ law—modest mucosal edema triggers an abrupt drainage cliff and maxillary fluid stasis",
        "Showing: Posterior nasopharyngeal Eustachian tube opening—why forceful bilateral nose blowing risks middle-ear reflux vs. gentle open-mouth 37°C isotonic saline care",
        "Showing: Synthesis of allergic congestion, dry-air ciliary slowdown, ostium blockage pressure, safe saline technique, and urgent red flags",
      ],
      bladder: [
        "Step 1 inspects baseline bladder storage: interlaced detrusor fibers and 3D mucosal rugae maintain a flat Laplace compliance plateau across 100–380 mL, with the smooth trigone framing both anti-reflux ureteral orifices.",
        "Step 2 reduces daily water intake: urine osmolality rises past 950 mOsm/kg, amber concentration deepens, and polyhedral calcium oxalate micro-crystals nucleate across the floor.",
        "Step 3 combines prolonged holding and bacterial load: volume crosses the 400 mL cystometrogram knee, residual urine accumulates, and washout failure triggers ascending trigone irritation.",
        "Step 4 enters the emergency obstruction state: the spiculated calculus wedges into the internal urethral orifice, driving pressure spikes, retention, and ascending reflux red flags.",
        "Synthesize the current physiological outcome, evidence-based self-care boundaries, common myths, and urgent red flags."
      ],
      bone: [
        "[1/4 Robust Remodeling] Inspect the proximal femur cutaway: Wolff compressive and tensile trabeculae interlock cleanly, osteoclasts and osteoblasts stay balanced, and T-score is normal.",
        "[2/4 Sedentary & Low VitD] Lower mechanical load and calcium/VitD supply: secondary PTH pushes net remodeling negative, pulling T-score into the -1.0..-2.5 osteopenia band.",
        "[3/4 Postmenopausal Osteoporosis] Raise osteoclast imbalance: resorption lacunae expand, fragile transverse struts thin and fade, T-score crosses -2.5 SD, and strength drops quadratically.",
        "[4/4 Severe Fragility] Unloading, mineral depletion, and hyper-resorption hollow the spongy core below 30% compressive strength—highlighting fall protection and timely DXA care.",
        "Synthesize the current physiological outcome, evidence-based self-care boundaries, common myths, and urgent red flags."
      ],
      muscle: [
        "Start with the telescoping architecture: from epimysium and fascicles out to a single myofibril, sculpted dark A-bands and recessed light I-bands reveal the sliding-filament engine.",
        "Raise eccentric load: downhill running or heavy slow lowering shears sarcomere Z-lines into jagged microtears, driving the 24–72 h DOMS curve peak—independent of lactic acid.",
        "Drop hydration and electrolyte reserve: spinal alpha-motor firing surges at the neuromuscular junction (NMJ), locking fascicles into painful neurogenic cramping.",
        "Now increase acute care mistakes: comparing the solid vs. dashed curve shows how early heat or vigorous rubbing multiplies microvascular edema and drags out recovery—demonstrating why PEACE & LOVE bans aggressive early massage.",
        "Synthesize the current physiological outcome, evidence-based self-care boundaries, common myths, and urgent red flags."
      ],
    },
    challengeUi: {
      buttonLabel: 'Clinical Quiz',
      closeLabel: 'Back to 5-Step Flow',
      correctBadge: '✓ Sound Judgment',
      wrongBadge: '✕ Common Pitfall',
      nextQuestion: 'Next Scenario',
      verify3dHint: '3D viewport updated automatically to prove the physiology visually',
    },
    aiUi: {
      askTooltip: '✦ Explain Term',
      panelTitle: 'Instant Term & Formula Explainer',
      settingsTitle: 'AI Explainer Settings',
      askPlaceholder: 'Ask a quick follow-up question...',
      sendBtn: 'Ask',
      offlineBadge: 'Offline Medical Glossary · Configure Gemini in Settings',
      liveBadge: 'Live AI Explainer',
      configBtn: 'AI Settings',
    },
    eyeFlow: {
      stepShortLabels: ['Aqueous', 'Dark Pupil', 'Angle Lock', 'Optic Load', 'Outcome'],
      outcomeSubtitle: 'Synthesizes ambient light, angle width, and aqueous production from Steps 01–04 to evaluate angle-closure glaucoma risk',
      pupilLabel: 'Pupil Diameter',
      angleLabel: 'Effective Angle',
      outflowLabel: 'Trabecular Outflow',
      iopLabel: 'Intraocular IOP',
      opticStressLabel: 'Optic Nerve Stress',
      brightRoom: 'Lit Room 75%',
      darkRoom: 'Pitch Dark 4%',
      wideAngle: 'Wide Angle 34°',
      narrowAngle: 'Narrow Angle 13°',
      normalProd: 'Normal 1.0×',
      highProd: 'High Flow 1.4×',
    },
    liverFlow: {
      stepShortLabels: ['Lobule', 'Flush', 'GSH Shield', 'Zone 3', 'Outcome'],
      outcomeSubtitle: 'Synthesizes alcohol intake, ALDH2 status, acetaminophen dose, and fasting hours from Steps 01–04 into liver toxicity guidance',
      acetaldehydeLabel: 'Acetaldehyde Load',
      gshLabel: 'GSH Reserve',
      napqiLabel: 'NAPQI Overflow',
      necrosisLabel: 'Zone 3 Injury Risk',
      noAlcohol: '0 Drinks',
      heavyDrink: '4 Drinks',
      aldhNormal: 'Normal ALDH2',
      aldhDeficient: 'ALDH2 Deficient (Flush)',
      safeDose: 'Safe 1000 mg',
      overdoseDose: 'Stacked 4800 mg',
      fedState: 'Fed 4h',
      fastedState: 'Fasted 16h',
    },
    brainFlow: {
      stepShortLabels: ['Rigid Box', 'Lucid Trap', 'ICP Cliff', 'Herniation', 'Outcome'],
      outcomeSubtitle: 'Synthesizes hematoma volume, bleed rate, and head elevation from Steps 01–04 into lucid-interval watch & emergency actions',
      csfBufferLabel: 'CSF Buffer Left',
      icpLabel: 'Intracranial ICP',
      cppLabel: 'Perfusion CPP',
      midlineShiftLabel: 'Midline Shift',
      herniationLabel: 'Herniation Risk',
      noBleed: 'No Bleed 0 mL',
      lucidBleed: 'Lucid Trap 34 mL',
      cliffBleed: 'Cliff 84 mL',
      flatHead: 'Flat 0°',
      elevated30: 'Elevated 30°',
    },
    immuneFlow: {
      stepShortLabels: ['Degranulation', 'Vessel Leak', 'Airway Edema', 'IM Epinephrine', 'Outcome'],
      outcomeSubtitle: 'Evaluating shock & airway suffocation risk from your Step 01–04 allergen load, elapsed time & IM epinephrine dose',
      histamineLabel: 'Histamine Burst',
      mapLabel: 'Mean Arterial BP',
      edemaLabel: 'Laryngeal Swelling',
      airwayLabel: 'Glottic Patency',
      resistanceLabel: 'Airway Resistance',
      riskLabel: 'Anaphylaxis Risk',
      noAllergenBtn: 'No Trigger 0%',
      peanutBurstBtn: 'Peanut / Shellfish 88%',
      earlyMinBtn: 'Early 2 min',
      peakMinBtn: 'Rapid Peak 14 min',
      noEpiBtn: 'No Epinephrine 0 mg',
      imEpiBtn: 'Thigh IM 0.3 mg',
    },
    airwayFlow: {
      stepShortLabels: ['Epiglottis', 'Water Trap', 'Loud Cough', 'Air Cannon', 'Outcome'],
      outcomeSubtitle: 'Synthesizes swallow reflex, glottic obstruction, bystander action, and thrust force from Steps 01–04 into safe choking triage',
      epiglottisSealLabel: 'Epiglottis Closure',
      obstructionLabel: 'Effective Blockage',
      airflowLabel: 'Airflow Left',
      pressureLabel: 'Subglottic Pressure',
      diaphragmLiftLabel: 'Diaphragm Lift',
      expulsionLabel: 'Expulsion Odds',
      openBreathing: 'Open Breathing 0%',
      safeSwallow: 'Swallow Sealed 92%',
      partialCough: 'Encourage Coughing',
      waterSlapTrap: 'Drink Water / Slap',
      silentChoking: 'Silent Blockage',
      heimlichBlast: 'Heimlich Thrust',
    },
    veinFlow: {
      stepShortLabels: ['Calf Pump', 'Sit Stasis', 'DVT Clot', 'No Massage', 'Outcome'],
      outcomeSubtitle: 'Synthesizes motionless sitting hours, hourly ankle pumps, and massage/heat shear from Steps 01–04 into DVT & PE guidance',
      velocityLabel: 'Deep Vein Velocity',
      pressureLabel: 'Ankle Venous Press.',
      occlusionLabel: 'Clot Occlusion',
      swellingLabel: 'Calf Swelling Diff',
      peRiskLabel: 'PE Embolism Risk',
      activePumpBtn: '25 Ankle Pumps/hr',
      immobileSitBtn: 'Motionless 0/hr',
      shortSitBtn: 'Brief Sit 1h',
      longFlightBtn: 'Long Flight 8.5h',
      noMassageBtn: 'Rest & Scan 0%',
      massageHeatBtn: 'Massage / Heat 78%',
    },
    spineFlow: {
      stepShortLabels: ['Sponge Disc', 'Slouch Wedge', 'Post. Bulge', 'Nerve Root', 'Outcome'],
      outcomeSubtitle: 'Synthesizes lumbar flexion, handheld load, and hip-hinge protection from Steps 01–04 into disc-pressure & sciatica guidance',
      pressureLabel: 'L4–L5 Disc Pressure',
      spongeLabel: 'Sponge Nutrition',
      bulgeLabel: 'Posterolateral Bulge',
      nerveLabel: 'Nerve Impingement',
      neutralPostureBtn: 'Neutral 0°',
      geyouSlouchBtn: 'Slouch 32°',
      straightBendBtn: 'Straight Bend 52°',
      hipHingeBtn: 'Hip-Hinge 92%',
      lightLoadBtn: '0 kg Load',
      heavyBoxBtn: '20 kg Box',
    },
    tumorFlow: {
      stepShortLabels: ['Order & p53', 'Membrane Line', 'MMP & VEGF', 'PD-L1 Escape', 'Screening'],
      outcomeSubtitle: 'Synthesizes mutation load, basement membrane integrity, and immune escape into survival windows plus an evidence-based screening reference table',
      bmIntegrityLabel: 'Membrane Integrity',
      survivalLabel: '5-Yr Survival Window',
      angioLabel: 'VEGF Angiogenesis',
      immuneLabel: 'T-Cell Clearance',
      metastasisLabel: 'Metastasis Risk',
      orderlyBtn: 'Orderly 12%',
      atypiaBtn: 'p53 Off 60%',
      intactBmBtn: 'CIS · Intact Line',
      breachBmBtn: 'MMP Breach',
      lowVegfBtn: 'Quiescent Vessels',
      highVegfBtn: 'VEGF Hijack & Spread',
      activeTcellBtn: 'Active T-Cell Patrol',
      pdl1EscapeBtn: 'PD-L1 Immune Cloak',
      screeningTitle: 'Risk-Stratified Gold-Standard Screening Table',
      screeningSubtitle: 'Strictly matched to starting age & risk criteria—avoid unindicated over-screening in healthy young adults',
      screeningColCancer: 'Cancer',
      screeningColMethod: 'Gold Standard',
      screeningColWho: 'Starting Age & High-Risk Criteria',
      screeningRows: [
        {
          cancer: 'Lung',
          method: 'Low-Dose Chest CT (LDCT)',
          criteria: 'Age 45–50+ with heavy smoking (≥20 pack-yrs), prolonged secondhand/occupational exposure, or 1st-degree family history',
        },
        {
          cancer: 'Gastric / Colorectal',
          method: 'Gastroscopy / Colonoscopy',
          criteria: 'Average risk starting age 40–45; earlier if family history, rectal bleeding, H. pylori infection, or high-salt pickled diet',
        },
        {
          cancer: 'Cervical',
          method: 'HPV Testing + TCT Cytology',
          criteria: 'Sexually active women starting age 25–30 per guidelines, paired with age-appropriate HPV vaccination',
        },
        {
          cancer: 'Breast',
          method: 'Breast Ultrasound + Mammography',
          criteria: 'Average-risk women starting age 40 (ultrasound helpful in dense breasts); earlier evaluation for BRCA or early family history',
        },
        {
          cancer: 'Liver',
          method: 'Liver Ultrasound + AFP (q6mo)',
          criteria: 'Strictly high-risk groups ONLY (chronic HBV/HCV, cirrhosis, family history of HCC); healthy adults do not need routine AFP',
        },
      ],
      screeningGuardNote:
        'Anti-Over-Screening Principle: Young, asymptomatic adults without the risk factors above should NOT buy whole-body PET-CT or "20-item blood tumor-marker" packages. Smoking cessation, HBV/HPV vaccination, and H. pylori eradication deliver far greater protection.',
    },
    toothFlow: {
      stepShortLabels: ['pH 5.5 Acid', 'Sipping Trap', 'Tubule Fluid', 'Floss & Pulp', 'Outcome'],
      outcomeSubtitle: 'Synthesizes sugar intake frequency, flossing/fluoride care, and thermal load from Steps 01–04 into demineralization & pulpitis risk',
      plaquePhLabel: 'Min Plaque pH',
      criticalPhLabel: 'Critical pH',
      acidBathLabel: 'Daily Acid Bath',
      tubuleFlowLabel: 'Tubule Fluid Vel',
      pulpPressureLabel: 'Pulp Pressure',
      meals3Btn: '3 Meals Only',
      sipping11Btn: 'All-Day Sipping 11×',
      mildColdBtn: 'Resting 14%',
      iceWaterBtn: 'Ice Water 76%',
      noFlossBtn: 'Low Care 18%',
      flossFluorideBtn: 'Floss + Fluoride 84%',
    },
    thyroidFlow: {
      stepShortLabels: ['Follicle', 'Throttle', 'Inverse TSH', 'Storm & Lab', 'Outcome'],
      outcomeSubtitle: 'Synthesizes follicular drive, iodine supply, and sympathetic stress from Steps 01–04 into thyroid lab interpretation & care guidance',
      ft4Label: 'Free T4 (FT4)',
      ft3Label: 'Active Free T3',
      tshLabel: 'Pituitary TSH',
      bmrLabel: 'Basal Metabolic Rate',
      hrLabel: 'Resting Heart Rate',
      normalIodineBtn: 'Balanced Iodine 100%',
      lowIodineBtn: 'Severe Deficiency 30%',
      hypoDriveBtn: 'Hypothyroid (FT4↓ TSH↑)',
      normalDriveBtn: 'Euthyroid 50%',
      hyperDriveBtn: 'Hyperthyroid (FT4↑ TSH↓)',
      calmStressBtn: 'Calm Rest 15%',
      stormStressBtn: 'Infection / Stress 92%',
    },
    pancreasFlow: {
      stepShortLabels: ['Islet Key', 'Sugar Crash', 'Vater Lock', 'Self-Digest', 'Outcome'],
      outcomeSubtitle: 'Synthesizes meal glycemic load, peripheral insulin sensitivity, and binge fat/alcohol duct pressure from Steps 01–04 into metabolic & ER guidance',
      peakGlucoseLabel: 'Peak Post-Meal BG',
      nadirGlucoseLabel: '2.5h Nadir BG',
      insulinPeakLabel: 'Insulin Peak',
      homaIrLabel: 'Resistance HOMA-IR',
      ductPressureLabel: 'Wirsung Duct Press.',
      trypsinLabel: 'Trypsin Auto-Act.',
      lipaseLabel: 'Serum Lipase',
      veggieFirstBtn: 'Veggies First 36',
      highGiCarbBtn: 'High-GI Spike 92',
      walkSensitiveBtn: '15m Walk 95%',
      insulinResistBtn: 'Resistant 28%',
      safeExocrineBtn: 'Clear Duct 8%',
      bingeAlcoholBtn: 'Binge Blocked 94%',
    },
    pelvisMaleFlow: {
      stepShortLabels: ['Cord Stalk', 'Vein Choke', 'Artery Cut', '6h Window', 'Outcome'],
      outcomeSubtitle: 'Synthesizes spermatic cord rotation angle and delay hours from Steps 01–04 into arterial flow, Doppler signal, and testicular salvage rate',
      arterialFlowLabel: 'Arterial Perfusion',
      venousCongestionLabel: 'Venous Congestion',
      salvageRateLabel: 'Salvage Probability',
      dopplerLabel: 'Color Doppler Signal',
      dopplerNormal: 'Normal Flow',
      dopplerReduced: 'Sharply Reduced',
      dopplerAbsent: 'Absent Flow',
      normal0Btn: 'Untwisted 0°',
      twist180Btn: 'Early Twist 180°',
      twist360Btn: 'Full Cutoff 360°',
      twist540Btn: 'Severe 540°',
      golden3hBtn: 'Urgent ER 3.5h',
      delayed14hBtn: 'Waited 14h',
    },
    pelvisFemaleFlow: {
      stepShortLabels: ['Luteal Bed', 'Capsule Tear', 'Douglas Pool', 'ER Ultrasound', 'Outcome'],
      outcomeSubtitle: 'Synthesizes cycle day, intra-abdominal impact, and delay hours from Steps 01–04 into pelvic hemoperitoneum and shock risk',
      vascularityLabel: 'Luteal Vascularity',
      bleedRateLabel: 'Active Bleed Rate',
      hemoperitoneumLabel: 'Pelvic Blood Pool',
      shockIndexLabel: 'Shock Index (SI)',
      follicularBtn: 'Follicular Day 9',
      lutealPeakBtn: 'Luteal Peak Day 23',
      gentleImpactBtn: 'Routine 15%',
      sharpImpactBtn: 'Sharp Impact 78%',
      immediate0hBtn: 'Immediate ER 0.5h',
      maskedDelay6hBtn: 'Masked w/ Pills 6h',
    },
    kneeFlow: {
      stepShortLabels: ["Meniscus Pad", "Shear Load", "420 Crystals", "Effusion & Rehab", "Outcome"],
      outcomeSubtitle: "Synthesizes mechanical joint load, serum uric acid, and quadriceps/hydration/warmth support from Steps 01–04 into cartilage wear, crystal gout, and synovitis risk",
      contactStressLabel: "Contact Stress",
      cartilageLabel: "Cartilage Thickness",
      urateSatLabel: "Urate Saturation",
      effusionLabel: "Synovial Effusion",
      dailyWalkBtn: "Level Walk 32",
      deepSquatBtn: "Deep Squat 88",
      normalUaBtn: "Normal UA 340",
      highUaBtn: "Crystal Surge 580",
      strongRehabBtn: "Strong Quad 80%",
      weakColdBtn: "Weak / Cold 18%",
    },
    colonFlow: {
      stepShortLabels: ["Water Recovery", "SCFA Barrier", "Transit Balance", "Polyp Screen", "Outcomes"],
      outcomeSubtitle: "Based on your Steps 01–04 fiber intake, colonic transit speed, and mucosal risk load, review fluid balance, mucus integrity, and screening priority",
      waterReabsorbedLabel: "Water Reabsorbed",
      bristolLabel: "Bristol Stool Scale",
      butyrateLabel: "Butyrate (SCFA)",
      transitHoursLabel: "Transit Time",
      barrierLabel: "Mucus Barrier",
      polypRiskLabel: "Polyp Risk Score",
      highFiberBtn: "High Fiber 30g",
      lowFiberBtn: "Low Fiber 10g",
      optimalTransitBtn: "Optimal 52%",
      slowConstipBtn: "Sluggish 20%",
      fastDiarrheaBtn: "Rapid Rush 90%",
      lowPolypRiskBtn: "Low Risk 12%",
      highPolypRiskBtn: "High Load 86%",
    },
    sinusFlow: {
      stepShortLabels: ["Turbinates", "Cilia Sweep", "r⁴ OMC Cliff", "Safe Rinse", "Action"],
      outcomeSubtitle: "Evaluating ostium patency, nasal airflow resistance, ciliary beat frequency, and sinus pressure from your Steps 01–04 parameters",
      ostiumPatencyLabel: "OMC Ostium Patency",
      nasalResistanceLabel: "Nasal Resistance",
      ciliaryBeatLabel: "Ciliary Beat Freq",
      sinusPressureLabel: "Sinus Pressure",
      calmAirBtn: "Clear & Humid 15/20",
      pollenBurstBtn: "Pollen Load 78",
      dryColdAirBtn: "Dry Cold Air 86%",
      warmSalineBtn: "Saline Care 85%",
      noRinseBtn: "Low Moisture 10%",
      blockageBtn: "OMC Block 92/78",
    },
    bladderFlow: {
      "stepShortLabels": [
        "Compliance",
        "Crystals",
        "Washout",
        "Impaction",
        "Outcome & Action"
      ],
      "outcomeSubtitle": "Review physiological state, evidence-based self-care boundaries, and urgent red flags",
      "quickButtons": {
        "normal": "Reset Baseline",
        "low_water_crystals": "Low Water",
        "holding_uti": "Long Holding",
        "stone_obstruction": "Neck Impaction"
      }
    },
    boneFlow: {
      "stepShortLabels": [
        "Wolff Load",
        "Ca/VitD Axis",
        "BMU Balance",
        "Strength Cliff",
        "Outcome & Action"
      ],
      "outcomeSubtitle": "Inferred micro-architectural status and practical bone-protection priorities",
      "quickButtons": {
        "normal": "Restore Balanced Turnover",
        "sedentary_low_vitd": "Simulate Low Load & VitD",
        "postmenopausal_osteoporosis": "Simulate Osteoporosis",
        "severe_fragility": "Inspect Severe Fragility"
      }
    },
    muscleFlow: {
      "stepShortLabels": [
        "Sarcomere",
        "DOMS",
        "NMJ Cramp",
        "Edema Care",
        "Action"
      ],
      "outcomeSubtitle": "Adjust parameters or switch scenarios to compare Z-line strain, NMJ firing, and the 0–120 h recovery curve",
      "quickButtons": {
        "normal": "Adaptive Remodeling",
        "heavy_doms": "Downhill DOMS",
        "night_exercise_cramp": "Fatigue Cramp",
        "sprain_wrong_massage": "Wrong Heat & Rub"
      }
    },
    gallbladderFlow: {
      stepShortLabels: ['Concentrate', 'Fat & CCK', 'Fasting Stones', 'Neck Colic', 'Outcome'],
      outcomeSubtitle: 'Synthesizes fasting interval, meal fat load, and stone burden from Steps 01–04 into CSI supersaturation, neck impaction colic, and cholangitis triage',
      concentrationLabel: 'Bile Concentration',
      cckLabel: 'Duodenal CCK Drive',
      csiLabel: 'Cholesterol CSI',
      efLabel: 'Ejection Fraction',
      pressureLabel: 'Wall Pressure',
      stoneSizeLabel: 'Est. Stone Size',
      regularFastBtn: 'Regular Meal 6h',
      skipBreakfastBtn: 'Skipped Breakfast 18h',
      zeroFatBtn: 'Zero-Fat 0g',
      balancedFatBtn: 'Balanced 18g',
      greasyFeastBtn: 'Greasy Feast 64g',
      clearBileBtn: 'Clear Bile CSI<0.9',
      crystalStoneBtn: 'Supersaturated 18h',
      calmEmptyBtn: 'Gentle Emptying',
      colicImpactBtn: 'Greasy Neck Impaction',
      cholangitisFlagBtn: 'Cholangitis Red Flag',
    },
    presetsLabel: 'Clinical / Physiological Scenarios',
    metricsSection: 'Live Telemetry',
    chartTitleAlveolus: 'Oxyhemoglobin Dissociation Curve (Hill)',
    chartTitleNephron: 'Renal Glucose Titration & Threshold (TmG)',
    chartTitleStomach: 'Mucosal Defense vs Attack & Posture Reflux Profile',
    chartTitleHeart: 'Coronary Stenosis vs Myocardial Supply-Demand (Poiseuille)',
    chartTitleSkin: 'Evaporative Cooling Power vs Relative Humidity',
    chartTitleEar: 'Epley Repositioning Canal Progress & Vertigo Decay',
    chartTitleEye: 'Intraocular Pressure vs Ambient Light (Goldmann Model)',
    chartTitleLiver: 'Acetaminophen Dose vs Zone 3 GSH Depletion & Injury',
    chartTitleBrain: 'Monro-Kellie Exponential ICP Compliance Curve',
    chartTitleImmune: 'Histamine Trigger vs MAP Collapse & Glottic Patency (IM Epinephrine)',
    chartTitleAirway: 'Boyle’s Law Air-Cannon Pressure vs. Expulsion Threshold',
    chartTitleVein: 'Sitting Duration vs Valve-Sinus Clot Burden (Ankle-Pump Shield)',
    chartTitleSpine: 'Lumbar Flexion vs Intradiscal Pressure (Straight-Leg vs Hip-Hinge)',
    chartTitleTooth: 'Stephan pH Curve: Enamel Surface pH vs. Critical 5.5 Threshold (Single Meal vs. Sipping)',
    chartTitleThyroid: 'HPT Negative Feedback: FT4 vs Log-Scale Pituitary TSH Curve',
    chartTitleGallbladder: 'Fasting Duration vs. Cholesterol Saturation Index (CSI Threshold = 1.0)',
    chartTitleTumor: 'Histological Progression vs. 5-Year Survival Window (Basement Membrane Line)',
    chartTitlePancreas: '4-Hour Postprandial Glucose Rollercoaster & Insulin Pulse Curve',
    chartTitlePelvisMale: 'Testicular Torsion 6-Hour Golden Salvage Window Curve',
    chartTitlePelvisFemale: 'Luteal Rupture Cumulative Hemoperitoneum (mL) & Shock Index Curve',
    chartTitleKnee: "Serum Uric Acid Supersaturation Curve (420 μmol/L Threshold & Synovitis Flare)",
    chartTitleColon: "Colonic Transit Time (6–96 h) vs Water Reabsorption & Bristol Stool Scale",
    chartTitleSinus: "OMC Mucosal Edema vs. Poiseuille r⁴ Conductance & Clearance Curve (28% Cliff)",
    chartTitleBladder: "Cystometrogram (Bladder Volume vs. Intravesical Pressure)",
    chartTitleBone: "BMD T-Score vs. Bone Compressive Strength Nonlinear Drop-Off",
    chartTitleMuscle: "0–120 h Local Edema & Soreness Course: Current Care (Solid) vs. PEACE & LOVE (Dashed)",
    clinicalSections: {
      symptoms: 'Visible Signs & Subjective Symptoms',
      conditions: 'Associated Conditions / Mechanisms',
      actions: 'Immediate Non-Pharmacologic Actions',
      redFlags: 'Red-Flag Seek-Care Criteria',
      principleToAction: 'Mechanism → Actionable Deduction',
      commonMyths: 'Common Myths vs Physiology',
      principleLabel: 'Because',
      actionLabel: 'You Can Do',
      mythLabel: 'Common Myth',
      realityLabel: 'Physiological Reality',
      disclaimer:
        'Disclaimer: Educational lumped-parameter physiology model grounded in Guyton & Hall Textbook of Medical Physiology. Built for conceptual understanding only—never a substitute for clinical diagnosis or treatment.',
    },
    notes: {
      title: 'Study Notes & Parameter Snapshots',
      storageSqlite: 'Persisted in local SQLite',
      storageBrowser: 'Saved in browser localStorage',
      placeholder: 'Capture observations on this physiological state (saves current parameter snapshot)...',
      saveSnapshot: 'Save Snapshot',
      savedToast: 'Saved',
      empty: 'No notes yet. Perturb parameters into an imbalanced state and bookmark it for later review.',
      delete: 'Delete',
      applyParams: 'Restore',
    },
    alveolusControls: {
      ventilation: {
        label: 'Alveolar Ventilation (V̇A)',
        unit: 'L/min',
        hint: 'Normal rest ~4.2 L/min; hypoventilation traps CO₂ and drops alveolar O₂',
      },
      membraneThickness: {
        label: 'Blood-Gas Barrier (T)',
        unit: 'μm',
        hint: 'Normal ~0.5 μm; edema or fibrosis thickens T, cutting diffusion via Fick’s law',
      },
      bloodFlow: {
        label: 'Capillary Blood Flow (Q̇)',
        unit: 'L/min',
        hint: 'Controls RBC transit time (~0.75 s at rest) and V/Q matching',
      },
      inspiredO2Pct: {
        label: 'Inspired O₂ (FiO₂)',
        unit: '%',
        hint: 'Sea-level air is 21%; high altitude lowers inspired O₂ effectively to ~14–16%',
      },
      presets: {
        normal: 'Resting Normal',
        altitude: 'High Altitude',
        edema: 'Pulmonary Edema',
        hypoventilation: 'Hypoventilation',
      },
      metrics: {
        pao2: 'Arterial PaO₂',
        sao2: 'Saturation SaO₂',
        paco2: 'Alveolar PACO₂',
        vq: 'V/Q Ratio',
      },
    },
    nephronControls: {
      bloodGlucose: {
        label: 'Plasma Glucose',
        unit: 'mmol/L',
        hint: 'Normal fasting 3.9–6.1 mmol/L; >10.0 mmol/L exceeds renal threshold → glycosuria',
      },
      glomerularPressure: {
        label: 'Glomerular Pressure (PGC)',
        unit: 'mmHg',
        hint: 'Normal ~55 mmHg maintained by wider afferent vs narrower efferent arteriole',
      },
      oncoticPressure: {
        label: 'Oncotic Pressure (πGC)',
        unit: 'mmHg',
        hint: 'Sustained by plasma albumin (~30 mmHg); drops sharply in hypoalbuminemia',
      },
      presets: {
        normal: 'Homeostasis',
        prediabetes: 'Hyperglycemia Alert',
        diabetes: 'Diabetes · Glycosuria',
        hypoglycemia: 'Hypoglycemia',
        low_protein: 'Low-Protein Edema',
      },
      metrics: {
        nfp: 'Net Filtration NFP',
        gfr: 'Estimated GFR',
        urineGlucose: 'Urine Glucose',
        dailyUrine: 'Est. Urine / Day',
        sglt2Load: 'SGLT2 Load',
      },
    },
    stomachControls: {
      acidLoad: {
        label: 'Gastric Acid / Fasting Load',
        unit: 'idx',
        hint: 'Normal ~4.0; fasted coffee, heavy spicy meals, or stress elevate HCl and pepsin attack',
      },
      lesTone: {
        label: 'LES Resting Pressure',
        unit: 'mmHg',
        hint: 'Normal ~15–25 mmHg; late heavy fatty meals, alcohol, nicotine, and caffeine relax the valve',
      },
      mucosaBarrier: {
        label: 'Mucus-Bicarbonate Barrier',
        unit: '%',
        hint: 'Normal ~92%; empty-stomach NSAIDs (ibuprofen/aspirin) or H. pylori strip this protective gel',
      },
      posture: {
        label: 'Body Posture & Gravity',
        hint: 'The gastric fundus bulges left: lying on the left side traps acid below the cardia, whereas flat/right lying floods the LES',
        options: {
          upright: 'Upright / Seated',
          left_side: 'Left-Side Lying',
          flat_right: 'Flat / Right-Side',
        },
      },
      presets: {
        normal: 'Homeostasis',
        night_reflux: 'Night Flat Reflux',
        nsaid_empty: 'Fasted NSAID Injury',
        left_side_relief: 'Left-Side Relief',
      },
      metrics: {
        gastricPh: 'Luminal pH',
        refluxRisk: 'Reflux Risk',
        mucosaInjury: 'Mucosa Injury',
        barrierBalance: 'Net Defense',
      },
    },
    heartControls: {
      heartRate: {
        label: 'Heart Rate (HR)',
        unit: 'bpm',
        hint: 'Normal rest 60–100 bpm; rapid heart rate compresses diastole first while spiking O₂ demand',
      },
      plaqueStenosisPct: {
        label: 'LAD Plaque Stenosis',
        unit: '%',
        hint: 'By Poiseuille’s law (R ∝ 1/r⁴), narrowing past 50–70% collapses coronary flow sharply',
      },
      systolicBp: {
        label: 'Systolic BP (SBP)',
        unit: 'mmHg',
        hint: 'Drives left ventricular afterload and oxygen demand (HR × SBP); ideal < 120 mmHg',
      },
      diastolicBp: {
        label: 'Diastolic BP (DBP)',
        unit: 'mmHg',
        hint: 'Drives diastolic coronary perfusion (CPP ≈ DBP − 10 mmHg); overly low DBP starves coronaries',
      },
      presets: {
        normal: 'Homeostasis',
        palpitation: 'Tachycardia Strain',
        stable_angina: 'Exertional Angina',
        acute_mi: 'Acute Ischemia / MI',
      },
      metrics: {
        diastolicFrac: 'Diastole %',
        cpp: 'Coronary CPP',
        supplyDemand: 'Supply / Demand',
        demand: 'O₂ Demand',
      },
    },
    skinControls: {
      setPointC: {
        label: 'Hypothalamic Set Point',
        unit: '°C',
        hint: 'Normal 37.0°C; pyrogens raise set point in fever, whereas heatstroke keeps set point at 37.0°C',
      },
      coreTempC: {
        label: 'Core Body Temp',
        unit: '°C',
        hint: 'Below set point → chills/shivering; above set point → vasodilation & sweating; ≥ 40°C risks organ injury',
      },
      ambientTempC: {
        label: 'Ambient Air Temp',
        unit: '°C',
        hint: 'Comfortable ~22–26°C; once air nears or exceeds skin temp (~35°C), dry cooling fails',
      },
      humidityPct: {
        label: 'Relative Humidity (RH)',
        unit: '%',
        hint: 'Above 70–85% RH, sweat drips instead of evaporating—the physical trigger of muggy heatstroke',
      },
      presets: {
        normal: 'Thermal Balance',
        fever_chill: 'Fever · Rising Chills',
        fever_sweat: 'Fever · Sweating Break',
        heatstroke: 'Hot-Humid Heatstroke',
      },
      metrics: {
        tempError: 'Temp Error',
        vasodilation: 'Skin Vasodilation',
        evapCooling: 'Evap Cooling',
        netHeat: 'Net Balance',
      },
    },
    earControls: {
      otolithBurden: {
        label: 'Posterior Canal Otolith Burden',
        unit: '%',
        hint: 'Normal 0% (crystals stay anchored on utricle macula); detached crystals roll with gravity inside the posterior canal',
      },
      headPitchDeg: {
        label: 'Head Pitch / Recline Angle',
        unit: '°',
        hint: '0° upright; 95–120° lying back or rolling in bed triggers gravity-driven stone sliding',
      },
      headTurnSpeed: {
        label: 'Head Roll / Turn Speed',
        unit: '×',
        hint: 'Sudden bed rolls amplify endolymph drag and spike transient spinning vertigo',
      },
      epleyStage: {
        label: 'Guided Epley Maneuver Stage',
        hint: 'Four sequential gravity-guided head positions (hold ~30s each) guiding otoconia out the common crus into the utricle',
        stages: {
          0: 'Free Posture',
          1: '① Provoke',
          2: '② Turn 90°',
          3: '③ Side Roll',
          4: '④ Sit Cleared',
        },
      },
      presets: {
        normal: 'Homeostasis',
        bed_roll_attack: 'Bed-Roll BPPV Attack',
        epley_step2: 'Epley Stage ② Active',
        epley_cleared: 'Epley Cleared',
      },
      metrics: {
        cupulaDeflection: 'Cupula Bend',
        vertigoIntensity: 'Vertigo',
        nystagmus: 'Nystagmus',
        duration: 'Duration',
      },
    },
    eyeControls: {
      ambientLightPct: {
        label: 'Ambient Room Light',
        unit: '%',
        hint: 'Lit room ~75%; pitch-dark phone scrolling (4–8%) dilates pupil to 7+ mm and bunches peripheral iris',
      },
      angleWidthDeg: {
        label: 'Baseline Anterior Angle',
        unit: '°',
        hint: 'Normal wide angle ~30–40°; shallow/narrow angles (<20°) risk sudden closure when pupils dilate',
      },
      aqueousProduction: {
        label: 'Aqueous Production Rate',
        unit: '×',
        hint: 'Normal 1.0×; sympathetic surge or fluid overload modestly elevates inflow demand',
      },
      presets: {
        normal: 'Lit Normal',
        dark_phone_narrow: 'Dark Phone · Narrow Angle',
        acute_glaucoma: 'Acute Angle-Closure',
        wide_angle_dark: 'Wide Angle · Dark Control',
      },
      metrics: {
        pupil: 'Pupil Size',
        angle: 'Open Angle',
        outflow: 'Outflow',
        iop: 'IOP Pressure',
      },
    },
    liverControls: {
      alcoholUnits: {
        label: 'Alcohol Intake (Drinks)',
        unit: 'drinks',
        hint: '1 standard drink ≈ 14 g ethanol; alcohol induces CYP2E1 and magnifies acetaminophen toxicity',
      },
      aldh2Deficient: {
        label: 'ALDH2 Deficiency ("Asian Flush")',
        hint: 'Carried by ~35–45% of East Asians: toxic acetaldehyde accumulates rapidly instead of building tolerance',
      },
      acetaminophenMg: {
        label: '24h Acetaminophen Total',
        unit: 'mg',
        hint: 'Adult daily ceiling is ≤ 3000–4000 mg; stacking multi-symptom cold remedies easily breaches it unknowingly',
      },
      fastingHours: {
        label: 'Fasting Duration',
        unit: 'h',
        hint: 'Fasting > 12h or poor nutrition depletes baseline hepatic glutathione (GSH) buffering reserve',
      },
      presets: {
        normal: 'Balanced Detox',
        asian_flush: 'ALDH2 Alcohol Flush',
        cold_med_stack: 'Stacked Cold Meds',
        alcohol_plus_tylenol: 'Alcohol + Tylenol + Fast',
      },
      metrics: {
        acetaldehyde: 'Acetaldehyde',
        gsh: 'GSH Shield',
        napqi: 'NAPQI Spill',
        necrosis: 'Zone 3 Risk',
      },
    },
    brainControls: {
      hematomaMl: {
        label: 'Epidural Hematoma Volume',
        unit: 'mL',
        hint: '0–42 mL buffered by CSF displacement (Lucid Interval); past ~48 mL ICP climbs an exponential cliff',
      },
      bleedRateMlPerHr: {
        label: 'Arterial Bleed Rate',
        unit: 'mL/h',
        hint: 'Middle meningeal arterial bleeding expands rapidly—requiring 24–48h monitoring even if initially alert',
      },
      headElevationDeg: {
        label: 'Head-of-Bed Elevation',
        unit: '°',
        hint: 'Once C-spine is safe, elevating head ~30° supports jugular venous drainage and eases ICP modestly',
      },
      presets: {
        normal: 'Normal ICP',
        lucid_interval: 'Deceptive Lucid Interval',
        decompensating: 'Decompensating ICP',
        herniation_emergency: 'Herniation Crisis',
      },
      metrics: {
        csfBuffer: 'CSF Buffer',
        icp: 'ICP Pressure',
        cpp: 'Perfusion CPP',
        shift: 'Midline Shift',
      },
    },
    immuneControls: {
      allergenLoad: {
        label: 'Allergen Exposure / IgE Cross-Link',
        unit: '%',
        hint: 'Peanut, shellfish, penicillin, or venom bridging mast-cell IgE; above ~45% triggers systemic histamine storm',
      },
      minutesElapsed: {
        label: 'Minutes Since Exposure',
        unit: 'min',
        hint: 'Severe anaphylaxis can escalate from hives to lethal laryngeal edema and distributive shock within 5–20 minutes',
      },
      epinephrineDoseMg: {
        label: 'Outer-Thigh IM Epinephrine',
        unit: 'mg',
        hint: 'Adult first-line dose 0.3–0.5 mg IM in outer mid-thigh: α₁ vasoconstricts & shrinks edema, β₂ dilates bronchi & stabilizes mast cells',
      },
      presets: {
        normal: 'Resting Immune Baseline',
        mild_hives: 'Localized Mild Hives',
        laryngeal_shock: 'Laryngeal Edema + Shock',
        epi_rescued: 'IM Epinephrine Rescue',
      },
      metrics: {
        histamine: 'Histamine',
        map: 'Mean BP',
        airway: 'Glottis Open',
        resistance: 'Resistance',
      },
    },
    airwayControls: {
      swallowPhasePct: {
        label: 'Swallow Reflex (Epiglottis Fold)',
        unit: '%',
        hint: '0% stands upright for breathing; 90%+ folds the epiglottis tight over the larynx to route food into the esophagus',
      },
      obstructionPct: {
        label: 'Glottic Foreign-Body Obstruction',
        unit: '%',
        hint: '30–65% partial (effective forceful cough still possible); ≥70% complete silent choking crisis',
      },
      intervention: {
        label: 'On-Scene Bystander Action',
        hint: 'Compare encouraging coughing vs. giving water/upright slapping vs. Heimlich abdominal thrusts',
        options: {
          none: 'No Action Yet',
          encourage_cough: 'Encourage Cough',
          drink_water_slap: 'Water / Back Slap',
          heimlich_thrust: 'Heimlich Thrust',
        },
      },
      thrustForcePct: {
        label: 'Epigastric Thrust Force (Diaphragm Lift)',
        unit: '%',
        hint: 'Inward-upward thrust two fingers above the navel lifts the diaphragm, compressing ~2.3 L residual lung air',
      },
      presets: {
        normal_swallow: 'Safe Swallow · Sealed',
        partial_cough: 'Partial · Loud Cough',
        water_push_trap: 'Pitfall · Water Wedging',
        heimlich_rescue: 'Silent Choke · Heimlich',
      },
      metrics: {
        epiglottisSeal: 'Epiglottis Seal',
        effectiveObstruction: 'Effective Block',
        airwayPressure: 'Subglottic P',
        expulsionProb: 'Expulsion Odds',
      },
    },
    veinControls: {
      sittingHours: {
        label: 'Motionless Sitting Time',
        unit: 'h',
        hint: 'Sitting still past 2–4 hours without calf contractions stalls venous return and triggers valve-sinus stasis',
      },
      anklePumpPerHr: {
        label: 'Hourly Ankle Pumps',
        unit: '/hr',
        hint: '20–30 full ankle pumps/hr fire the calf muscle pump, dropping ankle venous pressure from ~90 to ~25 mmHg',
      },
      calfMassageForce: {
        label: 'Improper Massage / Heat Force',
        unit: '%',
        hint: 'Danger simulator: massaging or heating a DVT-swollen calf shears loose clots straight toward the lungs!',
      },
      presets: {
        normal: 'Active Calf Pump',
        prolonged_sitting: 'Sitting Stasis',
        acute_dvt: 'Acute Calf DVT',
        massage_pe_crisis: 'Massage → PE Crisis',
      },
      metrics: {
        velocity: 'Venous Velocity',
        pressure: 'Ankle Pressure',
        occlusion: 'Clot Occlusion',
        peRisk: 'PE Risk',
      },
    },
    spineControls: {
      lumbarFlexionDeg: {
        label: 'Lumbar Flexion / Slouch Angle',
        unit: '°',
        hint: '0° = neutral lordosis; ~30° = sofa slouching; 50°+ = straight-leg forward bending',
      },
      loadAndHoldKg: {
        label: 'Handheld Load / Static Stress',
        unit: 'kg',
        hint: 'Long spinal lever arms multiply handheld weights into huge L4–L5 compressive pressure',
      },
      hipHingeAndBreakPct: {
        label: 'Hip-Hinge Squat & Unloading Breaks',
        unit: '%',
        hint: 'High = bending hips/knees with load close + standing every 45 min for sponge rehydration; 0% = rigid straight-leg bending or static slouching',
      },
      presets: {
        normal: 'Neutral Sponge Cycle',
        geyou_slouch: 'Sofa Slouch / Slump',
        hip_hinge_lift: 'Hip-Hinge 20 kg Lift',
        straight_leg_herniation: 'Straight-Leg Herniation',
      },
      metrics: {
        pressure: 'Disc Pressure',
        sponge: 'Sponge Flow',
        bulge: 'Post. Bulge',
        nerve: 'Nerve Stress',
      },
    },
    toothControls: {
      sugarExposureFreq: {
        label: 'Daily Sugar / Acid Exposure Events',
        unit: '×/day',
        hint: '3× = consolidated meals; 10–12× = sipping sweet drinks all day so enamel stays locked below pH 5.5 with zero repair time',
      },
      flossFluoridePct: {
        label: 'Daily Flossing & Low-Rinse Fluoride',
        unit: '%',
        hint: 'Disrupts interproximal blind-spot biofilm and retains F⁻ ions to form acid-resistant fluorapatite (critical pH 5.5 → ~4.8)',
      },
      thermalStimulus: {
        label: 'Cold/Hot Stimulus & Deep Lesion Load',
        unit: '%',
        hint: 'Simulates ice-water Brännström fluid rush in exposed dentin tubules; extreme deep load drives closed-chamber pulpitis pressure',
      },
      presets: {
        normal: 'Healthy Remineralization',
        sipping_acid_bath: 'All-Day Sweet Sipping',
        ice_water_sensitivity: 'Ice-Water Sensitivity',
        acute_pulpitis: 'Nocturnal Acute Pulpitis',
      },
      metrics: {
        plaquePh: 'Min Surface pH',
        acidBath: 'Acid Bath / Day',
        tubuleFlow: 'Tubule Fluid',
        pulpPressure: 'Pulp Pressure',
      },
    },
    thyroidControls: {
      follicleDrivePct: {
        label: 'Thyroid Follicular Output Drive',
        unit: '%',
        hint: '50% = euthyroid balance; <32% models Hashimoto/hypothyroidism (FT4↓), >68% models Graves TRAb overstimulation (FT4↑)',
      },
      iodineSupplyPct: {
        label: 'Dietary Iodine Availability',
        unit: '%',
        hint: '100% = adequate daily iodine; <45% starves T4 synthesis, driving high TSH and compensatory goiter hypertrophy',
      },
      sympatheticStressPct: {
        label: 'Sympathetic Stress / Infection Trigger',
        unit: '%',
        hint: '15% = calm baseline; acute infection or severe stress layered onto hyperthyroidism can trigger thyroid storm',
      },
      presets: {
        normal: 'Euthyroid Balance',
        hypothyroidism: 'Hypothyroid (FT4↓ TSH↑)',
        hyperthyroidism: 'Hyperthyroid (FT4↑ TSH↓)',
        thyroid_storm: 'Thyroid Storm Crisis',
      },
      metrics: {
        ft4: 'Free T4 (FT4)',
        tsh: 'Pituitary TSH',
        bmr: 'Metabolic BMR',
        hr: 'Resting HR',
      },
    },
    pancreasControls: {
      mealGlycemicLoad: {
        label: 'Meal Glycemic Load (Carb Surge)',
        unit: '',
        hint: '~36 = vegetables & protein before whole carbs; >85 = sugary drinks/refined starch spiking glucose vertically',
      },
      insulinSensitivityPct: {
        label: 'Peripheral Insulin Sensitivity',
        unit: '%',
        hint: '92% = post-meal 15-min walk keeping GLUT4 locks smooth; <35% = visceral fat & sedentary insulin resistance',
      },
      bingeFatAlcoholPct: {
        label: 'Binge Fat / Alcohol & Vater Obstruction',
        unit: '%',
        hint: '10% = smooth biliary-pancreatic drainage; >70% = Oddi spasm or gallstone impaction causing autodigestion',
      },
      presets: {
        balanced_meal: 'Veggies First + Walk',
        glucose_rollercoaster: 'High-GI Rollercoaster',
        insulin_resistance: 'Insulin Resistance',
        acute_pancreatitis: 'Acute Pancreatitis',
      },
      metrics: {
        peakGlucose: 'Peak Glucose',
        nadirGlucose: '2.5h Nadir BG',
        ductPressure: 'Duct Pressure',
        lipase: 'Serum Lipase',
      },
    },
    pelvisMaleControls: {
      torsionAngleDeg: {
        label: 'Spermatic Cord Rotation',
        unit: '°',
        hint: 'Thin veins choke first at ~180°; >=360° cuts off testicular arterial flow completely',
      },
      elapsedHours: {
        label: 'Hours Since Pain Onset',
        unit: 'h',
        hint: 'Golden salvage window is 6 hours (~90–100% survival); delaying past 12 hours drops salvage below 20%',
      },
      bellClapperLaxity: {
        label: 'Bell-Clapper High Tunica',
        unit: '%',
        hint: 'High tunica vaginalis attachment leaves the testis unanchored posteriorly, allowing easy twisting',
      },
      presets: {
        normal: 'Homeostasis',
        early_twist_180: 'Early 180° Congestion',
        golden_4h_360: '4h Golden Window ER',
        delayed_14h_540: '14h Delayed Necrosis',
      },
      metrics: {
        arterialFlow: 'Arterial Flow',
        venousCongestion: 'Venous Stasis',
        salvageRate: 'Salvage Rate',
        doppler: 'Color Doppler',
      },
    },
    tumorControls: {
      mutationLoadPct: {
        label: 'Mutation Load / p53 Brake Loss',
        unit: '%',
        hint: '12% = orderly renewal; >35% causes enlarged dark nuclei piling upward (dysplasia -> CIS) while still confined above the basement membrane',
      },
      mmpInvasionPct: {
        label: 'MMP Breach & VEGF Angiogenesis',
        unit: '%',
        hint: '0–10% keeps the golden basement membrane intact (CIS window); >20% dissolves the barrier and sprouts feeding neo-vessels, spiking metastasis risk',
      },
      pdl1EscapePct: {
        label: 'PD-L1 Immune Camouflage',
        unit: '%',
        hint: '10% allows CD8+ T cells to clear aberrant cells; >60% cloaks the tumor border in PD-L1, exhausting patrolling T cells',
      },
      presets: {
        normal: 'Orderly Epithelium',
        carcinoma_in_situ: 'Stage 0 CIS (Intact)',
        early_invasive: 'Early MMP Breach',
        metastatic_advanced: 'VEGF + Immune Escape',
      },
      metrics: {
        bmIntegrity: 'Membrane Intact',
        survival5y: '5-Yr Survival',
        angiogenesis: 'VEGF Sprouts',
        immuneClearance: 'T-Cell Patrol',
      },
    },
    pelvisFemaleControls: {
      cycleDay: {
        label: 'Menstrual Cycle Day',
        unit: 'd',
        hint: 'Days 18–26 represent peak post-ovulatory corpus luteum vascularity and capsule fragility',
      },
      intraAbdominalImpact: {
        label: 'Abdominal Pressure / Impact',
        unit: '%',
        hint: 'Strenuous jumping, impact, or straining can acutely tear the fragile hypervascular luteal wall',
      },
      delayHours: {
        label: 'Delay / Painkiller Masking',
        unit: 'h',
        hint: 'Analgesics dull pain without stopping internal bleeding—pooled blood can trigger shock within hours',
      },
      presets: {
        follicular_safe: 'Follicular Calm',
        luteal_peak_intact: 'Luteal Peak Intact',
        acute_rupture_bleed: 'Acute Luteal Rupture',
        delayed_shock_crisis: 'Delayed Shock Crisis',
      },
      metrics: {
        vascularity: 'Vascularity',
        hemoperitoneum: 'Pelvic Blood',
        shockIndex: 'Shock Index',
        hbDrop: 'Hb Drop',
      },
    },
    gallbladderControls: {
      fastingHours: {
        label: 'Fasting Stasis Duration',
        unit: 'h',
        hint: '4–8 h = regular meal rhythm; skipping breakfast (>12–16 h fasting) over-concentrates bile past CSI 1.0, precipitating cholesterol crystals',
      },
      mealFatGrams: {
        label: 'Meal Dietary Fat Load',
        unit: 'g',
        hint: '0 g zero-fat fails to trigger CCK (chronic stasis); 12–25 g triggers gentle emptying; >55 g greasy feast causes forceful contraction & neck impaction',
      },
      stoneBurdenPct: {
        label: 'Gallbladder Sludge / Stone Burden',
        unit: '%',
        hint: 'Reflects accumulated cholesterol crystals & stones; >45% combined with a greasy feast risks tight cystic-neck impaction and biliary colic',
      },
      presets: {
        normal: 'Regular Meal · Smooth Emptying',
        fasting_sludge: 'Skipped Breakfast / Zero-Fat Stasis',
        biliary_colic: 'Greasy Feast · Neck Impaction Colic',
        acute_cholangitis: 'Obstructed Infection · Charcot ER',
      },
      metrics: {
        csi: 'Cholesterol CSI',
        concentration: 'Concentration',
        pressure: 'Intraluminal P',
        stoneSize: 'Stone Diameter',
      },
    },
    kneeControls: {
      jointLoadIndex: {
        label: "Mechanical Compressive & Shear Load",
        unit: "",
        hint: "~32 = level walking; >80 = deep squats, heavy stair impact, or twisting pivots spiking stress past 4.5 MPa",
      },
      serumUricAcidUmolL: {
        label: "Serum Uric Acid Concentration",
        unit: "μmol/L",
        hint: "Physiological solubility ceiling is ~420 μmol/L (~7.0 mg/dL); exceeding it—especially with cooling or dehydration—precipitates MSU needles",
      },
      rehabSupportPct: {
        label: "Quad Support, Warmth & Hydration",
        unit: "%",
        hint: "80% = strong thigh muscles offloading shock + good warmth/hydration; <25% = weak support & cold joint accelerating wear and crystals",
      },
      presets: {
        daily_protection: "Balanced Cushion",
        squat_overload: "Squat Overload",
        acute_gout_flare: "Acute Gout Flare",
        combined_degeneration: "Combined Synovitis",
      },
      metrics: {
        contactStress: "Contact Stress",
        cartilage: "Cartilage",
        urateSat: "Urate Sat.",
        effusion: "Effusion",
      },
    },
    colonControls: {
      dietaryFiberGrams: {
        label: "Daily Dietary Fiber & Prebiotics",
        unit: "g/d",
        hint: "25–35 g/d feeds commensal microbes to generate 15–25 mM butyrate & thick mucin; <12 g starves flora, eroding the inner mucus barrier",
      },
      transitSpeedPct: {
        label: "Colonic Motility / Osmotic Transit Speed",
        unit: "%",
        hint: "45–60% = optimal 24–36 h window (Bristol 4); <30% = sluggish >65 h dry constipation; >78% = <10 h watery diarrhea & fluid loss",
      },
      mucosaRiskLoadPct: {
        label: "Chronic Inflammation / Age Polyp Risk Load",
        unit: "%",
        hint: "Reflects cumulative age >=45, chronic mucosal irritation, processed meat/smoking/alcohol or family risk driving descending colon adenomas",
      },
      presets: {
        high_fiber_balance: "High-Fiber Balance (Bristol 4)",
        sedentary_constipation: "Sedentary Slow Constipation",
        acute_diarrhea: "Acute Osmotic/Rapid Diarrhea",
        adenoma_screening: "Adenoma Screening Warning",
      },
      metrics: {
        waterReabsorbed: "Water Reabsorbed",
        bristolScale: "Bristol Scale",
        butyrateScfa: "Butyrate SCFA",
        polypRisk: "Polyp Risk",
      },
    },
    sinusControls: {
      allergenIrritantLoad: {
        label: "Allergen / Viral Irritant Load",
        unit: "",
        hint: "~15 = calm baseline; >70 = pollen/dust-mite IgE or viral mucosal trigger driving turbinate & OMC swelling",
      },
      mucosalDrynessColdPct: {
        label: "Dry / Cold Air Dehydration Burden",
        unit: "%",
        hint: "20% = comfortable humidity; >75% = dry cold air desiccates the periciliary sol layer and slows cilia below 6 Hz",
      },
      salineIrrigationPct: {
        label: "Warm Isotonic Saline & Humidification Care",
        unit: "%",
        hint: "70% = steady humidification or gentle lukewarm isotonic saline irrigation washing irritants and hydrating cilia",
      },
      presets: {
        clear_airway: "Clear Warm Drainage",
        pollen_allergy: "Pollen Allergy Congestion",
        dry_congestion: "Dry-Air Ciliary Block",
        sinus_ostium_block: "OMC Occlusion & Fluid",
      },
      metrics: {
        ostiumPatency: "OMC Patency",
        nasalResistance: "Airway Resistance",
        ciliaryBeat: "Ciliary Beat",
        sinusPressure: "Sinus Pressure",
      },
    },
    bladderControls: {
      "dailyWaterL": {
        "label": "Daily Water Intake",
        "unit": "L/day",
        "hint": "Typical 1.8–2.4 L/day; below 1.0 L markedly concentrates urine and accelerates crystal nucleation"
      },
      "holdingHours": {
        "label": "Single-Void Holding Time",
        "unit": "h",
        "hint": "Typical 2.0–3.5 h; holding past 5 h over-stretches the detrusor, elevating residual urine and bacterial growth"
      },
      "stoneUtiLoadPct": {
        "label": "Oxalate / Ascending Bacterial Load",
        "unit": "%",
        "hint": "Normal <15%; elevated dietary oxalate/salt or perineal uropathogen load compounds stone and UTI risk"
      },
      "presets": {
        "normal": "Hydrated Regular Voiding",
        "low_water_crystals": "Low-Water Crystalluria",
        "holding_uti": "Holding & Acute Cystitis",
        "stone_obstruction": "Neck Impaction Red Flag"
      },
      "metrics": {
        "urineOsmolalityMosm": "Urine Osmolality",
        "intravesicalPressureCmH2O": "Intravesical Pressure",
        "oxalateSupersatIndex": "Oxalate Supersaturation",
        "utiRiskPct": "Ascending UTI Risk"
      }
    },
    boneControls: {
      "mechanicalLoadPct": {
        "label": "Weight-Bearing Load Stimulus",
        "unit": "%",
        "hint": "Normal 55–80%; represents walking and resistance loading that suppresses sclerostin"
      },
      "calciumVitDSupplyPct": {
        "label": "Calcium & Vitamin D Supply",
        "unit": "%",
        "hint": "Normal 75–100%; deficiency triggers secondary PTH elevation and compensatory resorption"
      },
      "remodelingImbalancePct": {
        "label": "Osteoclast Hyper-Resorption",
        "unit": "%",
        "hint": "Normal 10–25%; reflects postmenopausal estrogen drop, aging, or steroid-driven RANKL/OPG imbalance"
      },
      "presets": {
        "normal": "Robust Remodeling",
        "sedentary_low_vitd": "Sedentary & Low VitD",
        "postmenopausal_osteoporosis": "Postmenopausal Osteoporosis",
        "severe_fragility": "Severe Fragility"
      },
      "metrics": {
        "bmdTScore": "BMD T-Score",
        "compressiveStrengthPct": "Compressive Strength",
        "trabecularPorosityPct": "Trabecular Porosity",
        "fractureRiskPct": "10-Yr Fracture Risk"
      }
    },
    muscleControls: {
      "eccentricLoadPct": {
        "label": "Eccentric Load / Intensity Surge",
        "unit": "%",
        "hint": "Moderate training 35–60%; sudden downhill running or heavy slow eccentrics >75% amplify Z-line shear"
      },
      "hydrationElectrolytePct": {
        "label": "Hydration & Electrolyte Reserve",
        "unit": "%",
        "hint": "Normal 75–100%; heavy sweating, fatigue, or depletion below 45% destabilizes spinal motor thresholds"
      },
      "acuteCareMistakePct": {
        "label": "Acute-Phase Care Mistake Index",
        "unit": "%",
        "hint": "0% = PEACE & LOVE (protect/elevate/compress); 100% = vigorous rubbing, heat packs, alcohol rubs, or forced stretch within 48 h"
      },
      "presets": {
        "normal": "Adaptive Training · Supercomp",
        "heavy_doms": "Eccentric Overload · DOMS",
        "night_exercise_cramp": "Dehydration · Painful Cramp",
        "sprain_wrong_massage": "Acute Sprain + Early Heat/Rub"
      },
      "metrics": {
        "zLineMicrotearPct": "Z-Line Microtear",
        "edemaIndexPct": "Microvascular Edema",
        "crampRiskPct": "NMJ Cramp Risk",
        "recoveryDays": "Est. Recovery",
        "supercompScore": "Supercomp Efficiency"
      }
    },
    bodyAtlas: {
      backToAtlas: 'Body Atlas',
      headerBadge: 'Anatomical Atlas',
      plateTag: 'PLATE 00 · HUMAN ANATOMICAL CHART',
      male: 'Male',
      female: 'Female',
      layerOrgans: 'Organs',
      layerSurface: 'Surface',
      unlockedBadge: 'Ready · 5-Step 3D',
      enterCta: 'Explore 5-Step Mechanism →',
      modulesHeading: 'ANATOMICAL MODULES',
      legendActive: '● Active pulse: click to enter 5-step 3D',
      legendPlanned: '◌ Muted outline: planned (Brain / Liver / Sex-specific)',
      genderNoteMale: 'Male anatomical plate (Male-specific Pelvic Emergency unlocked: Testicular Torsion)',
      genderNoteFemale: 'Female anatomical plate (Female-specific Pelvic Emergency unlocked: Corpus Luteum Rupture)',
      plannedBrain: 'Brain (Planned)',
      plannedLiver: 'Liver (P2)',
      plannedMalePelvis: 'Prostate (Planned)',
      plannedFemalePelvis: 'Uterus & Ovaries (Planned)',
      organCards: {
        alveolus: {
          summary: 'Passive gas diffusion across the 0.5 μm blood-gas barrier and sigmoid hemoglobin loading—clarifying altitude hypoxia, edema, and safe COPD oxygen.',
          triggers: ['Altitude Dyspnea', 'Orthopnea', 'SpO₂ Drop'],
        },
        nephron: {
          summary: 'Starling filtration forces, proximal SGLT2 glucose reclaim limits, and osmotic diuresis—connecting hypertension, edema, and diabetic polyuria.',
          triggers: ['Foamy Urine', 'Renal Threshold', 'Hypoglycemia'],
        },
        stomach: {
          summary: 'Mucus-bicarbonate shielding, the LES one-way valve, and J-shaped fundus gravity—explaining left-side reflux relief and fasted NSAID injury.',
          triggers: ['Night Heartburn', 'Fasted NSAIDs', 'Left-Side Relief'],
        },
        heart: {
          summary: 'Alternating valve ejection, diastolic coronary filling windows, and Poiseuille 1/r⁴ plaque resistance—separating palpitations, angina, and acute MI.',
          triggers: ['Palpitations', 'Chest Tightness', 'Plaque Risk'],
        },
        skin: {
          summary: 'Hypothalamic set-point control, dermal vasomotor valves, and humidity-limited sweat vaporization—contrasting rising fever against heatstroke.',
          triggers: ['Fever Chills', 'Sweat Trap', 'Heatstroke'],
        },
        ear: {
          summary: 'Orthogonal semicircular canal gyroscopes, detached posterior-canal otoconia driving brief <60s vertigo, and gravity-guided Epley repositioning.',
          triggers: ['Bed-Roll Vertigo', 'Brief <60s', 'Epley Reset'],
        },
        eye: {
          summary: 'Aqueous inflow vs trabecular outflow balance, dark-room pupil dilation crowding shallow angles, and acute angle-closure glaucoma red flags.',
          triggers: ['Dark Phone Use', 'Rainbow Halos', 'Eye Pain + Nausea'],
        },
        liver: {
          summary: 'Hexagonal hepatic lobule Zone 3 metabolism, ALDH2 alcohol flush acetaldehyde toxicity, and GSH depletion from stacked cold meds + alcohol.',
          triggers: ['Alcohol Flush', 'Cold Med Stack', 'Alcohol + Tylenol'],
        },
        brain: {
          summary: 'Rigid-skull Monro-Kellie volume balance, CSF buffering behind the deceptive epidural Lucid Interval, and exponential ICP herniation cliffs.',
          triggers: ['Lucid After Bump', 'Projectile Vomiting', 'Unequal Pupils'],
        },
        immune: {
          summary: 'IgE-triggered mast cell histamine degranulation causing simultaneous vasodilatory shock and laryngeal airway closure—highlighting why hoarseness, throat tightness & stridor demand immediate IM epinephrine.',
          triggers: ['Hoarse / Stridor', 'Anaphylactic Shock', 'IM Epinephrine'],
        },
        airway: {
          summary: 'Epiglottis trapdoor sealing during swallowing, why water/slapping wedges food deeper, the loud-cough triage rule, and Boyle’s Law Heimlich thrusts.',
          triggers: ['No Water Choke', 'Cough vs Silent', 'Heimlich Cannon'],
        },
        vein: {
          summary: 'Calf muscle pump and one-way bicuspid valves fighting gravity—explaining sitting DVT clots, hourly ankle pumps, and why swollen calves must never be massaged.',
          triggers: ['One-Sided Swelling', 'No Heat / Massage', 'Hourly Ankle Pump'],
        },
        spine: {
          summary: 'Concentric annulus wrapping the hydrated nucleus and sponge-effect nutrition—revealing how slouching & straight-leg bending drive posterolateral herniation onto nerve roots, and why hip-hinge squatting protects your spine.',
          triggers: ['Sofa Slouching', 'Straight-Leg Lift', 'Hip-Hinge Squat'],
        },
        tumor: {
          summary: 'Cross-organ microscopic special: decode p53 brake failure, the basement membrane boundary between benign/in-situ and invasive cancer, VEGF hijacking, PD-L1 immune escape, and risk-stratified early screening.',
          triggers: ['Basement Membrane', 'Nodule ≠ Cancer', 'Screening Standards'],
        },
        tooth: {
          summary: 'Molar cutaway (pearlescent enamel, dentin tubules, crimson pulp & proximal caries): Stephan pH 5.5 demineralization, all-day sipping trap, Brännström ice-water fluid sensitivity & acute pulpitis red flags.',
          triggers: ['All-Day Sipping', 'Ice-Water Twinge', 'Nocturnal Throbbing'],
        },
        thyroid: {
          summary: 'Butterfly thyroid follicles & amber colloid setting the body’s metabolic throttle—decoding why pituitary TSH moves inversely on lab reports and when to order a thyroid blood panel.',
          triggers: ['Inverse TSH Trap', 'Tremor & Heat', 'Fatigue & Cold'],
        },
        gallbladder: {
          summary: 'Liver makes bile while the gallbladder concentrates it 5–10×—explaining how skipped breakfasts & zero-fat diets drive cholesterol stones, plus greasy-meal biliary colic & Charcot triad ER red flags.',
          triggers: ['Skipped Breakfast', 'Greasy-Meal Colic', 'Charcot Triad ER'],
        },
        pancreas: {
          summary: '2% endocrine Islet beta cells unlocking blood glucose vs 98% exocrine acini holding locked digestive enzymes: decode high-GI crashes, insulin resistance, and binge-triggered acute pancreatitis.',
          triggers: ['Post-Meal Crash', 'Veggies + 15m Walk', 'Band-Like Back Pain'],
        },
        pelvis_male: {
          summary: 'Male-specific time-window emergency: spermatic cord torsion abruptly cuts arterial inflow with only a 6-hour golden salvage window—never wait until morning; get urgent Doppler ultrasound.',
          triggers: ['Woke From Sleep', '6h Golden Window', 'Unrelieved by Lift'],
        },
        pelvis_female: {
          summary: 'Female-specific pelvic vascular emergency: late-luteal hypervascular rupture causes hidden intraperitoneal bleeding—never mask tearing pain & rectal fullness with painkillers; get urgent ultrasound + hCG.',
          triggers: ['Late-Luteal Tear', 'Rectal Fullness', 'ER Ultrasound + hCG'],
        },
        knee: {
          summary: "Hyaline cartilage, C-shaped wedge menisci, and cruciate ligaments distribute weight—while serum uric acid above 420 μmol/L precipitates needle-like gout crystals and synovial effusion.",
          triggers: ["Squat / Stair Clicking", "Uric Acid >420 Crystals", "Hot Swollen Knee + Fever"],
        },
        colon: {
          summary: "Reclaims ~1350 mL of water daily from 1500 mL liquid chyme while hosting trillions of fiber-fermenting microbes that make butyrate; explore constipation vs diarrhea transit physics and the 5–10 year adenoma screening window.",
          triggers: ["Bristol Stool Scale", "Fiber & Butyrate", "Age 45+ Colonoscopy"],
        },
        sinus: {
          summary: "Scrolled turbinates warm & humidify air, 12–15 Hz cilia sweep mucus uphill, and the 2–4 mm Ostiomeatal Complex obeys Poiseuille's r⁴ cliff—explaining safe saline care, Eustachian reflux risk, and urgent red flags.",
          triggers: ["r⁴ OMC Cliff", "37°C Saline Care", "Eustachian Safety"],
        },
        bladder: {
          "summary": "Stores urine at low pressure via Laplace compliance and relies on periodic washout; dehydration and prolonged holding drive crystals and ascending infection.",
          "triggers": [
            "Low daily water intake",
            "Habitual prolonged holding",
            "High-oxalate / high-salt diet"
          ]
        },
        bone: {
          "summary": "Bone is a living mechanical scaffold continually remodeled by weight-bearing load, calcium-vitamin D supply, and coupled osteoclast-osteoblast turnover.",
          "triggers": [
            "Prolonged sedentary unloading",
            "Low sunlight & Ca/VitD deficit",
            "Postmenopausal or steroid bone loss"
          ]
        },
        muscle: {
          "summary": "Telescoping from epimysium and fascicles down to sarcomere Z-lines, explaining eccentric microtear DOMS, neurogenic cramping at the NMJ, and why early heat or vigorous massage worsens acute swelling.",
          "triggers": [
            "Delayed soreness peaking 24–72 h after downhill running or heavy eccentric sets",
            "Sudden painful calf or hamstring cramps during fatigue or dehydration",
            "Vigorous rubbing or heat packs applied within 48 h of an acute sprain or strain"
          ]
        },
      },
    },
    organs: {
      tumor: {
        shortName: 'Carcinogenesis & Screening',
        title: 'Epithelial Carcinogenesis, Basement Membrane & Screening',
        subtitle: 'Microscopic Special · In-Situ Boundary, Angiogenesis, Immune Escape & Screening',
        unitTag: 'SPECIAL · ONCOLOGY & SCREENING',
        calloutLabels: {
          normalEpi: 'Orderly Normal Epithelium',
          atypia: 'Dysplastic / CIS Nest',
          basementMembrane: 'Basement Membrane (Key Divide)',
          invasion: 'MMP Invasive Front',
          angiogenesis: 'VEGF Neo-Vessels',
          capillary: 'Stromal Capillary / Lymphatic',
          tcell: 'Patrolling CD8+ T Cells',
          pdl1: 'PD-L1 Immune Cloak',
        },
        legendItems: [
          { key: 'bm', label: 'Basement Membrane (Divide)', color: '#D49B2A' },
          { key: 'tumor', label: 'Dysplastic / Invasive Tumor', color: '#B54846' },
          { key: 'vegf', label: 'VEGF Neo-Angiogenesis', color: '#C94632' },
          { key: 'tcell', label: 'Patrolling CD8+ T Cells', color: '#266E5E' },
        ],
        steps: [
          {
            step: '01',
            title: 'Order & Brakes: Epithelial Renewal & p53 Quality Control',
            body: 'Epithelial sheets lining our lungs, gut, breast, and skin renew constantly. Copying errors happen daily, but tumor-suppressor genes like p53 act as strict molecular brakes—pausing division to repair DNA or triggering apoptosis if damage is irreparable. Only after years of accumulated hits (smoking, chronic inflammation, viruses, aging) disable brakes while jamming growth signals do cells pile up with enlarged, hyperchromatic nuclei.',
            formula: 'Orderly Renewal = Growth Signals (Oncogenes) ⇌ Brakes (p53 DNA Repair / Apoptosis)',
            takeaway: 'Carcinogenesis builds over years: quitting smoking, HBV/HPV vaccination, and treating chronic inflammation slow mutation buildup at the source.',
          },
          {
            step: '02',
            title: 'The Core Divide: Golden Basement Membrane & Carcinoma in Situ',
            body: 'Beneath the epithelium lies a dense golden collagen-IV basement membrane separating avascular epithelium above from vessel-rich stroma below. As long as abnormal cells stay strictly above this intact barrier (Carcinoma in Situ / Stage 0 or benign adenomatous polyps), they cannot reach blood or lymph highways—complete endoscopic or surgical excision approaches near-100% cure (95–99% 5-year survival).',
            formula: 'Stage 0 (CIS) = Cellular Atypia + 100% Intact Basement Membrane → No Metastatic Highway',
            takeaway: 'An incidental small lung/thyroid nodule or polyp is NOT cancer; smart screening intercepts high-risk lesions before the membrane breaks.',
          },
          {
            step: '03',
            title: 'Why Late Cancer Is Hard to Cure: MMP Breach, VEGF & Spread',
            body: 'Once malignant clones secrete matrix metalloproteinases (MMPs), they chemically dissolve a breach through the basement membrane into the stroma. Beyond ~1–2 mm, hypoxia triggers VEGF release—hijacking host capillaries into tortuous, leaky neo-vessels that both feed rapid growth and open vascular/lymphatic escape routes for distant metastasis.',
            formula: 'Invasive Triad = MMP Membrane Dissolution → VEGF Angiogenesis → Distant Spread',
            takeaway: 'Crossing the basement membrane into circulation drives a steep drop in 5-year survival—turning a local excision problem into systemic disease.',
          },
          {
            step: '04',
            title: 'Immune Evasion: PD-L1 Camouflage Silencing Patrolling T Cells',
            body: 'Patrolling CD8+ cytotoxic T cells in the stroma routinely hunt aberrant cells. Advanced tumors evade destruction by upregulating surface PD-L1, which binds T-cell PD-1 brakes to flash a fake "self / do-not-attack" pass and induce T-cell exhaustion. Modern PD-1/PD-L1 checkpoint immunotherapies work by stripping away this camouflage.',
            formula: 'PD-L1 (Tumor) + PD-1 (T Cell) → Checkpoint Brake Engaged → Immune Exhaustion',
            takeaway: 'Do not trust "one blood tube screens every cancer" packages—use the age- and risk-matched gold-standard table in Step 05 instead.',
          },
        ],
        references: 'Reference: Hanahan & Weinberg (Hallmarks of Cancer), Robbins Pathologic Basis of Disease, USPSTF/NCCN & Chinese National Cancer Center Screening Guidelines.',
        simplificationNote: 'Model assumption: Couples mutation load, MMP/VEGF stromal invasion, and PD-L1 immune escape to illustrate the basement membrane divide and survival windows (individual screening schedules require physician evaluation).',
      },
      alveolus: {
        shortName: 'Alveolus',
        title: 'Alveolar Gas Exchange',
        subtitle: 'Respiration · Blood-Gas Barrier Diffusion & Oxygenation',
        unitTag: 'UNIT 01 · RESPIRATION',
        calloutLabels: {
          sac: 'Alveolar Sac (PAO₂)',
          barrier: 'Blood-Gas Barrier (0.5 μm)',
          venous: 'Pulmonary Arterial (Deoxy)',
          arterial: 'Pulmonary Venous (Oxy)',
        },
        legendItems: [
          { key: 'o2', label: 'O₂ Diffusion', color: '#D49A3A' },
          { key: 'co2', label: 'CO₂ Clearance', color: '#4B8EA3' },
          { key: 'rbc', label: 'RBCs (SaO₂ tint)', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Ventilation Establishes the Gradient',
            body: 'Fresh inspired air keeps alveolar PO₂ near 100 mmHg against arriving mixed venous blood (~40 mmHg), generating the passive partial-pressure drive for oxygen entry.',
            formula: 'PAO₂ = PiO₂ − PACO₂ / R',
            takeaway: 'If dizzy in a stuffy room, open a window and breathe slowly and deeply to restore alveolar PO₂ at the source.',
          },
          {
            step: '02',
            title: 'Crossing a 0.5-Micrometer Membrane',
            body: 'Oxygen diffuses passively across surfactant, alveolar epithelium, and capillary endothelium. Fluid accumulation (edema) or fibrosis thickens T and directly depresses gas flux.',
            formula: 'V̇gas ∝ D · A · (PA − Pc) / T',
            takeaway: 'In pulmonary congestion or edema, lying flat thickens interstitial fluid—sitting upright with legs dangling directly offloads the barrier.',
          },
          {
            step: '03',
            title: 'Sigmoid Hemoglobin Loading',
            body: 'The flat upper plateau of the dissociation curve shields SaO₂ above 95% against minor PO₂ dips, but dropping below ~60 mmHg sends saturation into a steep decline.',
            takeaway: 'Above 95% SpO₂ sits on the safe plateau; slipping below 92% nears the steep drop—stop exerting and seek evaluation.',
          },
          {
            step: '04',
            title: 'Rapid CO₂ Back-Diffusion',
            body: 'CO₂ diffuses roughly 20× faster than O₂ across biological membranes, so CO₂ retention primarily signals inadequate alveolar ventilation rather than barrier thickness alone.',
            takeaway: 'During airway narrowing or COPD flare, slow pursed-lip exhalation clears trapped CO₂ far better than frantic shallow gasping.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 40–41).',
        simplificationNote: 'Model assumption: Single homogeneous alveolar unit, fixed R = 0.8 and resting metabolic rate, focused on transparent cause-and-effect dynamics.',
      },
      nephron: {
        shortName: 'Nephron',
        title: 'Nephron Filtration & Glucose Reabsorption',
        subtitle: 'Renal Unit · Starling Forces, Renal Threshold & Osmotic Diuresis',
        unitTag: 'UNIT 02 · RENAL FILTRATION',
        calloutLabels: {
          afferent: 'Afferent Arteriole (PGC)',
          glomerulus: 'Glomerular Tuft',
          capsule: "Bowman's Capsule",
          tubule: 'Proximal Tubule (SGLT2)',
          peritubular: 'Peritubular Capillary',
        },
        legendItems: [
          { key: 'glucose', label: 'Glucose Molecules', color: '#D99B26' },
          { key: 'water', label: 'Filtrate / Urine Flow', color: '#4B8EA3' },
          { key: 'reabsorb', label: 'SGLT2 Reabsorption', color: '#2B6E5B' },
        ],
        steps: [
          {
            step: '01',
            title: 'High Hydrostatic Pressure via Geometry',
            body: 'A wider afferent arteriole and narrower efferent exit sustain ~55 mmHg hydrostatic pressure inside the tuft, overcoming oncotic (~30) and capsule (~15) forces to yield ~10 mmHg net filtration pressure.',
            formula: 'NFP = PGC − (PBS + πGC)',
            takeaway: 'Chronic high blood pressure silently strains the filtration membrane—logging BP, limiting salt, and checking UACR protect kidneys far earlier than waiting for pain.',
          },
          {
            step: '02',
            title: 'Size-Selective Ultrafiltration',
            body: 'Water, electrolytes, and glucose pass freely into Bowman’s space (~180 L/day filtrate), while cells and plasma albumin remain in blood to preserve oncotic pull.',
            takeaway: 'Plasma albumin holds water inside blood vessels—persistent fine foamy urine or morning eyelid puffiness calls for urinalysis, never self-prescribed diuretics.',
          },
          {
            step: '03',
            title: 'Complete Proximal Glucose Reclaim',
            body: 'Under normal glycemia, SGLT2 cotransporters along the early proximal tubule reclaim 100% of filtered glucose into peritubular capillaries, keeping final urine glucose-free.',
            formula: 'Glucose < 10.0 mmol/L → 100% Reabsorbed',
            takeaway: 'At 7.0–10.0 mmol/L, SGLT2 hides hyperglycemia behind negative urine dipsticks—a brisk 20-minute post-meal walk helps skeletal muscle clear glucose directly.',
          },
          {
            step: '04',
            title: 'Renal Threshold & Osmotic Diuresis',
            body: 'Above ~10.0 mmol/L (180 mg/dL), SGLT2 carriers saturate (TmG). Spilled glucose retains water osmotically along the tubule—explaining polyuria and compensatory thirst in uncontrolled diabetes.',
            takeaway: 'Above 10.0 mmol/L, spilled urine sugar drags water out causing polyuria and thirst—rehydrate only with plain water or sugar-free electrolytes, never sugary drinks.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 27–28).',
        simplificationNote: 'Model assumption: Baseline PBS = 15 mmHg, Kf = 12.5 mL/(min·mmHg), with smooth physiological splay near TmG = 320 mg/min.',
      },
      stomach: {
        shortName: 'Stomach',
        title: 'Gastric Mucosa Barrier & Anti-Reflux LES',
        subtitle: 'GI Unit · Mucus-Bicarbonate Shield, LES Valve & Gravity Physics',
        unitTag: 'UNIT 03 · GASTRIC BARRIER',
        calloutLabels: {
          esophagus: 'Lower Esophagus',
          les: 'Lower Esophageal Sphincter (LES)',
          fundus: 'Gastric Fundus (Left-Side Acid Pocket)',
          mucus: 'Mucus-Bicarbonate Barrier',
          acid: 'Gastric Acid Pool (HCl / Pepsin)',
          pylorus: 'Pylorus & Duodenum',
        },
        legendItems: [
          { key: 'acid', label: 'Gastric Acid & Reflux (HCl)', color: '#D49A3A' },
          { key: 'mucus', label: 'Mucus-Bicarbonate Shield', color: '#2B6E5B' },
          { key: 'les', label: 'LES Anti-Reflux Valve', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Why the Stomach Does Not Digest Itself',
            body: 'Parietal cells secrete HCl down to pH ~1.5 to activate pepsin. The stomach wall survives thanks to a continuous mucus-bicarbonate gel layer that neutralizes surface pH right back near 7.0.',
            formula: 'Luminal pH ~1.5  vs  Mucosal Surface pH ~7.0',
            takeaway: 'Strong coffee, alcohol, or chronic sleep loss on an empty stomach spikes unbuffered HCl—regular meals and avoiding fasted irritants cut acid load directly.',
          },
          {
            step: '02',
            title: 'Prostaglandins Maintain the Shield',
            body: 'COX-1 continuously synthesizes prostaglandin E₂ to sustain mucus thickness and mucosal blood flow. Fasted NSAIDs (ibuprofen, aspirin) block COX-1, stripping the gel while fasting acid burns bare epithelium.',
            takeaway: 'NSAIDs like ibuprofen and aspirin suppress prostaglandins and thin the mucus shield—always take them after food and never stack multiple painkillers.',
          },
          {
            step: '03',
            title: 'Esophagus Relies on the LES One-Way Valve',
            body: 'Unlike the stomach, esophageal mucosa lacks thick mucus protection and depends on the lower esophageal sphincter (normal resting tone ~20 mmHg). High-fat meals, alcohol, nicotine, and caffeine relax this valve.',
            formula: 'LES Tone ~15–25 mmHg → One-Way Acid Lock',
            takeaway: 'Late fatty meals, alcohol, and nicotine relax the LES valve directly—stopping food 2–3 hours before bed is the most reliable mechanical anti-reflux habit.',
          },
          {
            step: '04',
            title: 'J-Shaped Anatomy Powers Left-Side Relief',
            body: 'Because the gastric fundus bulges toward the left side of the body, lying flat or on the right submerges the cardia under acid. Turning onto the left side drops the fundus below the LES so gravity traps the acid pool.',
            takeaway: 'Because the fundus bulges left, turning onto your left side or elevating the upper torso 15–20 cm lets gravity trap acid below the cardia during nighttime heartburn.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 64–66).',
        simplificationNote: 'Model assumption: Integrates luminal acid load, LES tone, mucosal prostaglandin barrier, and hydrostatic posture to separate esophageal reflux from gastric mucosal erosion.',
      },
      heart: {
        shortName: 'Heart',
        title: 'Cardiac Valves & Coronary Supply-Demand',
        subtitle: 'Circulation · Diastolic Perfusion, Poiseuille Resistance & Ischemia',
        unitTag: 'UNIT 04 · CORONARY & VALVES',
        calloutLabels: {
          aorta: 'Aortic Arch (Systemic Exit)',
          aorticValve: 'Aortic Valve (Systolic Open)',
          mitralValve: 'Mitral Valve (Diastolic Fill)',
          coronary: 'LAD Coronary Artery',
          plaque: 'Atherosclerotic Plaque',
          myocardium: 'Anterior LV Myocardium',
        },
        legendItems: [
          { key: 'aortic', label: 'Ejection & Coronary Flow', color: '#B84A39' },
          { key: 'plaque', label: 'Lipid Plaque Stenosis', color: '#D9A438' },
          { key: 'ischemia', label: 'Ischemic Myocardium Zone', color: '#5A5573' },
        ],
        steps: [
          {
            step: '01',
            title: 'One-Way Valves & Thick LV Pumping',
            body: 'The left ventricular wall is ~3× thicker than the right, pairing alternating mitral and aortic valves for unidirectional ejection. Higher heart rate and systolic pressure multiply myocardial oxygen demand (HR × SBP).',
            formula: 'Myocardial O₂ Demand ∝ HR × SBP',
            takeaway: 'Chronic high resting heart rate or uncontrolled blood pressure overworks the left ventricle—routine home BP tracking and sodium restraint cut strain at the root.',
          },
          {
            step: '02',
            title: 'The Heart Feeds Itself During Diastole',
            body: 'Systolic wall tension squeezes intramyocardial vessels shut, so ~75–80% of left ventricular coronary blood flows only during diastole driven by diastolic BP. Racing from 72 to 150 bpm slashes diastole from 67% down to ~35%.',
            formula: 'CPP ≈ DBP − LVEDP',
            takeaway: 'If sudden palpitations or chest tightness strike, stop moving and sit quietly with slow breathing—lowering HR directly widens the coronary filling window.',
          },
          {
            step: '03',
            title: 'Poiseuille’s Law: The 70% Stenosis Cliff',
            body: 'Vascular resistance scales inversely with radius to the fourth power (R ∝ 1/r⁴). Plaques under 50% stay silent via vasodilator reserve, but beyond 70–85% any minor thickening or thrombus collapses flow abruptly.',
            formula: 'Flow Q ∝ ΔP · r⁴',
            takeaway: 'Feeling pain-free does not guarantee clean arteries—managing LDL-C, blood glucose, and avoiding tobacco keeps plaques from ever reaching the 70% cliff.',
          },
          {
            step: '04',
            title: 'Supply-Demand Gap: Angina vs Acute MI',
            body: 'Moderate-severe stenosis copes at rest but triggers chest pressure on stairs or cold wind once demand exceeds the ceiling (relieved by rest). Sudden plaque rupture occluding the vessel causes unremitting rest pain and myocardial infarction.',
            takeaway: 'Stop exertion immediately for pressure-like chest tightness; rest pain lasting > 15 minutes with sweating or radiation requires calling emergency services immediately.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 9 & 21).',
        simplificationNote: 'Model assumption: Single-vessel LAD lumped model combining diastolic time fraction, Poiseuille r⁴ stenosis resistance, and Rate-Pressure Product demand.',
      },
      skin: {
        shortName: 'Skin',
        title: 'Skin Microcirculation & Thermoregulation',
        subtitle: 'Integument · Hypothalamic Set Point, Vasomotor Valve & Evaporation',
        unitTag: 'UNIT 05 · THERMOREGULATION',
        calloutLabels: {
          epidermis: 'Epidermis',
          dermis: 'Dermis',
          capillary: 'Dermal Capillary Loops',
          sweatGland: 'Eccrine Sweat Gland Coil',
          pore: 'Sweat Pore & Evaporation',
          fat: 'Subcutaneous Adipose',
        },
        legendItems: [
          { key: 'vessel', label: 'Cutaneous Vasodilation / Constriction', color: '#B84A39' },
          { key: 'sweat', label: 'Sweat Duct & Evaporation', color: '#3B7A6C' },
          { key: 'heat', label: 'Evaporative Heat Flux', color: '#D49A3A' },
        ],
        steps: [
          {
            step: '01',
            title: 'Set Point: The Core Split Between Fever & Heatstroke',
            body: 'The preoptic hypothalamus acts like a thermostat (default 37.0°C). Infection pyrogens turn the thermostat UP to ~39°C (fever chills), whereas heatstroke keeps the thermostat at 37.0°C while environmental heat overwhelms cooling.',
            formula: 'Error ΔT = Core Temp − Set Point',
            takeaway: 'Fever is a raised thermostat (antipyretics reset it toward 37°C); heatstroke is cooling failure where ibuprofen does nothing and can harm dehydrated kidneys.',
          },
          {
            step: '02',
            title: 'Dermal Capillary Valve & Goosebumps',
            body: 'When core lags below set point (rising fever chills), skin capillaries constrict pale/cold and arrector pili raise hairs to conserve heat. During fever break or heat stress, vessels dilate wide to flush core heat to the surface.',
            takeaway: 'During shivering chills, use light comfort layers rather than heavy blankets; once hands warm and sweating begins, uncover promptly to shed heat.',
          },
          {
            step: '03',
            title: 'The High-Humidity “Dripping Sweat” Trap',
            body: 'Once air temperature approaches skin temperature (~35°C), radiation and convection stop working, leaving sweat evaporation as the sole exit. Above 80% relative humidity, saturated air blocks vaporization so dripping sweat cools poorly.',
            formula: 'Only Evaporated Sweat Cools; Dripping Sweat Does Not',
            takeaway: 'On muggy days, heavy sweating still allows core overheating—move to shade/AC, wet the skin, and run a fan to restore evaporative cooling immediately.',
          },
          {
            step: '04',
            title: 'Thermal Overload: Exhaustion to Heatstroke',
            body: 'When heat gain persistently exceeds dry + evaporative loss, core temperature surges past 40°C, triggering brain dysfunction (confusion, seizures, collapse) and multi-organ injury. Rapid active cooling comes first.',
            takeaway: 'Stop hot work or exercise immediately at the first sign of dizziness or nausea; confusion or collapse demands immediate cold-water cooling and emergency services.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 74).',
        simplificationNote: 'Model assumption: Couples BMR/shivering heat generation, cutaneous blood-flow dry loss, and humidity-attenuated sweat evaporation to contrast fever against heatstroke.',
      },
      ear: {
        shortName: 'Inner Ear',
        title: 'Inner Ear Canals, Otoliths & Epley Reset',
        subtitle: 'Vestibular Unit · 3D Gyroscope, BPPV Canalolithiasis & Repositioning',
        unitTag: 'UNIT 06 · VESTIBULAR SYSTEM',
        calloutLabels: {
          cochlea: 'Cochlea (Hearing Spiral)',
          utricle: 'Utricle & Saccule (Home Basin)',
          posteriorCanal: 'Posterior Semicircular Canal',
          orthoCanals: 'Superior / Lateral Canals',
          cupula: 'Ampulla Cupula (Sensory Sail)',
          otoliths: 'Calcium Carbonate Otoliths',
        },
        legendItems: [
          { key: 'otolith', label: 'Calcium Carbonate Otoliths', color: '#D9A438' },
          { key: 'cupula', label: 'Cupula Deflection (False Spin)', color: '#B84A39' },
          { key: 'endolymph', label: 'Endolymph & Epley Path', color: '#4B8EA3' },
        ],
        steps: [
          {
            step: '01',
            title: 'Normal Gyroscope: Turn, Sense, Stop Cleanly',
            body: 'Three orthogonal semicircular canals detect 3D head turns while a gelatinous "glue" anchors calcium carbonate otoliths inside the utricle to sense gravity. When a healthy head turns, endolymph briefly lags and nudges the cupula—and the instant your head stops, fluid and cupula snap upright with zero dizziness.',
            formula: 'Head Turns → Brief Inertial Bend → Head Stops, 0° Vertigo',
            takeaway: 'Because balance and hearing sit in separate chambers, pure BPPV causes brief spinning without sudden hearing loss or limb weakness.',
          },
          {
            step: '02',
            title: 'Why Otoliths Detach into the Posterior Canal',
            body: 'Natural aging, low calcium/vitamin D, chronic fatigue, minor head bumps, or prolonged bed rest weaken the utricular gel bed. Heavy calcium carbonate crystals peel off and sink by gravity into the lowest-hanging posterior semicircular canal (~85% of BPPV). While the head stays still, settled stones cause no spinning.',
            takeaway: 'BPPV is strictly position-triggered and rest-relieved—when bed-roll spinning hits, hold your head still instead of panicking.',
          },
          {
            step: '03',
            title: 'False Spin: Your Head Stopped, the Stones Did Not',
            body: 'In stark contrast to a healthy turn, once you lie down or roll over, your head has already stopped—yet loose heavy crystals keep tumbling down the curved canal for 20–45 seconds like a syringe plunger, dragging endolymph and bending the cupula continuously so the brain screams "violent spin" until the stones hit bottom.',
            formula: 'Head Still + Rolling Stones → False Spin (< 60s)',
            takeaway: 'Remember the 60-second rule: brief bed-roll vertigo points to BPPV; continuous hours-long vertigo with double vision or slurred speech demands emergency stroke care.',
          },
          {
            step: '04',
            title: 'Epley Reset: Gravity Rolls Physical Stones Home',
            body: 'Detached otoliths are solid inorganic crystals—pills or blood-thinning IV infusions cannot dissolve them. Once a clinician identifies the affected ear, four timed Epley gravity angles guide the crystals up and over the common crus crest back into the spacious utricle to dissolve or re-adhere.',
            takeaway: 'Confirm left vs right ear with an ENT or neurology exam before repositioning—avoid violent random head shaking at home.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 56) & AAO-HNS BPPV Clinical Practice Guideline.',
        simplificationNote: 'Model assumption: Models posterior-canal canalolithiasis (~85% of BPPV), illustrating gravity drag, cupula bend, and 4-stage Epley clearing.',
      },
      eye: {
        shortName: 'Eye',
        title: 'Anterior Chamber Aqueous Flow & Acute Glaucoma',
        subtitle: 'Vision Unit · Pupil Dilation, Angle Closure & Goldmann IOP',
        unitTag: 'UNIT 07 · OCULAR PRESSURE',
        calloutLabels: {
          cornea: 'Cornea Dome (Anterior Roof)',
          iris: 'Iris Curtain (Pupil Control)',
          lens: 'Crystalline Lens',
          drainAngle: "Trabecular Meshwork / Schlemm's Canal",
          ciliary: 'Ciliary Body (Aqueous Source)',
          opticNerve: 'Optic Nerve Head (Pressure Target)',
        },
        legendItems: [
          { key: 'aqueous', label: 'Aqueous Humor Flow', color: '#4B8EA3' },
          { key: 'drain', label: 'Trabecular Drain (Open / Blocked)', color: '#2B6E5B' },
          { key: 'stress', label: 'High-IOP Optic Compression', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Inflow vs Drain: Maintaining 10–21 mmHg IOP',
            body: 'The ciliary body continuously secretes clear aqueous humor that flows around the lens, through the pupil, and drains out via the trabecular meshwork at the iridocorneal angle. Balanced inflow and outflow keep IOP steady at 10–21 mmHg.',
            formula: 'IOP = Pv + F / C (Goldmann Equation)',
            takeaway: 'Glaucoma nerve loss is irreversible—adults over 40 or with family history or farsightedness benefit greatly from annual IOP and optic-disc checks.',
          },
          {
            step: '02',
            title: 'Dark-Room Screen Use Dilates & Crowds the Angle',
            body: 'Scrolling in a pitch-dark room triggers reflex pupil dilation (from ~3 mm to 7+ mm), bunching thick iris folds toward the outer rim. Wide angles (~34°) stay safe, whereas shallow angles (<20°) rapidly narrow toward closure.',
            takeaway: 'Always keep a soft ambient lamp on when using screens at night to prevent maximal pupil dilation in narrow-angle eyes.',
          },
          {
            step: '03',
            title: 'Angle Lock: Sudden IOP Spike & Rainbow Halos',
            body: 'When the bunched iris seals against the trabecular meshwork while fluid keeps secreting, outflow plummets and IOP skyrockets past 45–60 mmHg within hours. High pressure forces water into the cornea, causing foggy vision and rainbow halos around lights.',
            formula: 'Collapsed Outflow C → IOP > 45 mmHg',
            takeaway: 'If dark-room eye ache, fogging, or rainbow halos around lights appear, turn on bright lights immediately and seek urgent ophthalmology care if unresolved.',
          },
          {
            step: '04',
            title: 'Optic Nerve Stress & Misleading Nausea/Headache',
            body: 'Because the sclera is tough, extreme pressure crushes the posterior optic nerve head—threatening permanent blindness within hours. Intense trigeminal-vagal reflexes trigger severe unilateral headache and vomiting often mistaken for migraine or gastritis.',
            takeaway: 'Rock-hard aching eye plus headache and vomiting is an urgent ophthalmic emergency—never take painkillers and wait until morning.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 50) & AAO Primary Angle-Closure PPP.',
        simplificationNote: 'Model assumption: Uses Goldmann steady-state outflow mechanics to contrast narrow-angle closure against wide-angle safety in low light.',
      },
      liver: {
        shortName: 'Liver',
        title: 'Hepatic Lobule Detox & Drug-Alcohol Injury',
        subtitle: 'Metabolic Unit · Zone 3 Enzymes, ALDH2 Flush & GSH Depletion',
        unitTag: 'UNIT 08 · HEPATIC LOBULE',
        calloutLabels: {
          portalTriad: 'Portal Triad (Vein / Artery / Bile)',
          sinusoid: 'Hepatic Sinusoids (Radial Flow)',
          hepatocytes: 'Hepatocyte Plates',
          centralVein: 'Central Vein',
          zone3: 'Zone 3 Pericentral Ring (High-Risk)',
          gshShield: 'Glutathione (GSH) Antioxidant Shield',
        },
        legendItems: [
          { key: 'gsh', label: 'Glutathione (GSH) Shield', color: '#2B6E5B' },
          { key: 'acetaldehyde', label: 'Acetaldehyde Load (ALDH2)', color: '#D99B26' },
          { key: 'napqi', label: 'NAPQI Overflow (Zone 3 Injury)', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'Hexagonal Lobule: Radial Chemical Processing',
            body: 'Nutrient- and drug-rich portal venous blood enters outer portal triads and flows inward through sinusoids to the central vein. Inner Zone 3 hepatocytes receive the lowest oxygen yet carry the highest CYP2E1 enzyme load—making them ground zero for drug toxins.',
            formula: 'Portal Triad (Zone 1) → Sinusoids → Central Vein (Zone 3)',
            takeaway: 'Liver parenchyma lacks pain nerves; early alcohol or drug injury feels silent, so preventing dose stacking matters far more than waiting for pain.',
          },
          {
            step: '02',
            title: 'Alcohol Flush Truth: Toxic Acetaldehyde, Not Tolerance',
            body: 'Ethanol first converts into carcinogenic acetaldehyde, then clears via ALDH2. Roughly 35–45% of East Asians carry deficient ALDH2 variants, causing rapid acetaldehyde buildup, facial flushing, and palpitations—drinking more never repairs the missing enzyme.',
            formula: 'Ethanol → [Toxic Acetaldehyde] ✕ ALDH2 Deficiency',
            takeaway: 'Flushing after one drink is a genetic toxicity alarm—skipping alcohol protects against esophageal cancer and liver strain.',
          },
          {
            step: '03',
            title: 'Acetaminophen Ceiling & the Glutathione (GSH) Shield',
            body: 'At normal doses, acetaminophen (paracetamol/Tylenol) clears safely while small amounts of toxic NAPQI from CYP2E1 are instantly neutralized by glutathione (GSH). Stacking multiple combination cold/flu remedies silently pushes 24h intake past 3000–4000 mg.',
            formula: 'Safe Pathways Saturate → NAPQI Spikes → GSH Drains',
            takeaway: 'Always check active-ingredient labels for acetaminophen/paracetamol and never combine two multi-symptom cold remedies containing it.',
          },
          {
            step: '04',
            title: 'Alcohol + Tylenol + Fasting: Zone 3 Necrosis',
            body: 'Alcohol induces CYP2E1 to generate extra NAPQI while prolonged fasting lowers baseline GSH. Once GSH drops below ~25%, unneutralized NAPQI destroys Zone 3 mitochondria—causing fulminant liver failure that often feels deceptively mild during the first 24 hours.',
            takeaway: 'Avoid alcohol completely while taking acetaminophen; for any suspected overdose, go to the ER immediately with all pill boxes for timely NAC antidote evaluation.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 71) & Goodman & Gilman.',
        simplificationNote: 'Model assumption: Single-lobule Zone 3 model illustrating ALDH2 acetaldehyde buildup, CYP2E1 induction, and GSH depletion thresholds.',
      },
      brain: {
        shortName: 'Brain',
        title: 'Monro-Kellie Rigid Vault & ICP Crisis',
        subtitle: 'Neuro Unit · CSF Buffering, Lucid Interval & Herniation Cliff',
        unitTag: 'UNIT 09 · INTRACRANIAL PRESSURE',
        calloutLabels: {
          skull: 'Rigid Cranial Vault (Fixed Bone)',
          hematoma: 'Epidural Hematoma (Biconvex Lens)',
          csf: 'CSF Ventricular Buffer',
          cortex: 'Cerebral Hemispheres (Midline Shift)',
          artery: 'Middle Meningeal Artery',
          brainstem: 'Brainstem & Foramen Magnum',
        },
        legendItems: [
          { key: 'csf', label: 'CSF Compensatory Buffer', color: '#4B8EA3' },
          { key: 'hematoma', label: 'Epidural Arterial Hematoma', color: '#B84A39' },
          { key: 'brainstem', label: 'Brainstem Compression / Herniation', color: '#5A5573' },
        ],
        steps: [
          {
            step: '01',
            title: 'Monro-Kellie Doctrine: Zero-Sum Rigid Box',
            body: 'The adult skull is an unyielding rigid container holding brain (~80%), blood (~10%), and cerebrospinal fluid (~10%). Because total volume is fixed, any expanding blood clot must displace an equal volume of CSF or venous blood—or pressure spikes.',
            formula: 'V_brain + V_blood + V_CSF + V_mass = Constant',
            takeaway: 'Because the skull cannot expand outward, delayed deterioration after any head impact always warrants serious attention.',
          },
          {
            step: '02',
            title: 'The Deceptive "Lucid Interval" Trap',
            body: 'After a temporal head bump tears the middle meningeal artery, the first 0–42 mL of bleeding is masked as CSF squeezes down into the spinal canal, keeping ICP near 10–17 mmHg. The injured person talks and feels fine while the hematoma silently expands.',
            takeaway: 'Never let someone sleep alone behind a locked door for 24–48h after a head blow; check alertness regularly and get an urgent head CT for any worsening headache or vomiting.',
          },
          {
            step: '03',
            title: 'Exponential Compliance Cliff & Midline Shift',
            body: 'Once hematoma volume passes ~48 mL, the CSF buffer runs dry and the pressure-volume curve turns sharply vertical. Each extra few milliliters shoots ICP past 30–60 mmHg, collapsing cerebral perfusion pressure (CPP = MAP − ICP) and pushing brain midline across.',
            formula: 'CPP = MAP − ICP (Exponential Cliff > 25 mmHg)',
            takeaway: 'Protect the cervical spine after trauma; where C-spine injury is ruled out, gentle 30° head elevation helps jugular venous drainage while awaiting emergency care.',
          },
          {
            step: '04',
            title: 'Brainstem Herniation: Vomiting, Stupor & Blown Pupil',
            body: 'Trapped brain tissue is forced downward through the tentorial notch or foramen magnum, crushing oculomotor nerves and respiratory centers—producing projectile vomiting, deepening coma, and a dilated unreactive pupil on the bleed side.',
            takeaway: 'Repeated vomiting, deepening drowsiness, confusion, seizures, or unequal pupils after a head bump is a top-priority emergency—call EMS immediately for CT and neurosurgery.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 62) & ATLS Head Trauma Guidelines.',
        simplificationNote: 'Model assumption: Exponential Monro-Kellie compliance curve capturing CSF displacement plateau and acute epidural hematoma herniation.',
      },
      immune: {
        shortName: 'Anaphylaxis',
        title: 'Anaphylaxis · Mast Cell Storm & Laryngeal Edema',
        subtitle: 'Immune Emergency · Histamine Shock, Airway Closure & IM Epinephrine',
        unitTag: 'UNIT 10 · ANAPHYLAXIS & AIRWAY',
        calloutLabels: {
          mastCell: 'Mast Cells (IgE Degranulation)',
          capillary: 'Submucosal Capillaries (Dilation & Leak)',
          vocalCords: 'Vocal & False Folds (Angioedema)',
          glottis: 'Glottic Airway Slit (1/r⁴ Resistance)',
          epiglottis: 'Epiglottis (Supraglottic Inlet)',
          smoothMuscle: 'Tracheal Smooth Muscle (Spasm / β₂)',
        },
        legendItems: [
          { key: 'histamine', label: 'Mast Cell Histamine Granules', color: '#D68F22' },
          { key: 'capillary', label: 'Dilated Leaky Microvessels', color: '#C44234' },
          { key: 'airway', label: 'Glottic Inspiratory Airflow', color: '#3E8DA0' },
        ],
        steps: [
          {
            step: '01',
            title: 'The Trigger: IgE Cross-Linking Detonates Mast Cells',
            body: 'Stationed right beside laryngeal mucosa and microvessels sit mast cells armed with Y-shaped IgE antibodies. When a sensitized person encounters peanuts, shellfish, penicillin, or venom again, the allergen bridges adjacent IgE receptors—triggering calcium influx within seconds and blasting preformed histamine and leukotrienes into tissue.',
            formula: 'Allergen + Dual IgE Cross-Link (FcεRI) → Explosive Degranulation',
            takeaway: 'Anyone with prior severe allergies should double-check food labels for hidden triggers and carry prescribed epinephrine auto-injectors at all times.',
          },
          {
            step: '02',
            title: 'Vasodilation & Plasma Leak: Distributive Shock in Minutes',
            body: 'Surging histamine fires endothelial H1 receptors: nitric oxide rapidly dilates systemic arterioles (crashing vascular resistance SVR) while endothelial gaps tear open so up to 35% of plasma leaks out of the bloodstream. Wider vessels plus depleted volume plunge Mean Arterial Pressure below 65 mmHg, starving brain perfusion.',
            formula: 'MAP ≈ CO × SVR (Histamine → SVR Collapse + Capillary Leak → Shock)',
            takeaway: 'Sudden pallor, dizziness, or fainting during an allergy means blood pressure is crashing: call EMS immediately and lay the person flat with legs elevated if breathing permits—never stand them upright.',
          },
          {
            step: '03',
            title: 'Laryngeal Edema: Loose Glottic Tissue Seals via 1/r⁴',
            body: 'Submucosal tissue around the epiglottis and vocal cords (Reinke’s space) is extraordinarily loose. Leaked plasma balloons the folds inward like water-logged pillows across the narrow glottis. By Poiseuille’s Law, halving airway radius multiplies airflow resistance 16-fold—creating high-pitched inspiratory stridor just minutes before total suffocation.',
            formula: 'Airway Resistance R ∝ 1 / r⁴ (Half Radius → 16× Resistance → Stridor)',
            takeaway: 'Even subtle hoarseness, throat tightness, trouble swallowing saliva, or noisy high-pitched inhalation during an allergy is a top-tier airway emergency—act immediately!',
          },
          {
            step: '04',
            title: 'The One Lifesaver: Outer-Thigh IM Epinephrine (Not Antihistamine Pills)',
            body: 'Oral antihistamines take 30–60 minutes and only calm skin itching—they cannot lift blood pressure or shrink a swollen throat. Immediate intramuscular epinephrine in the outer mid-thigh (0.3–0.5 mg adult) acts on both fronts: α₁ vasoconstriction restores MAP and decongests laryngeal swelling, while β₂ activation opens bronchi and elevates cAMP to halt further mast-cell degranulation.',
            formula: 'IM Epinephrine: α₁ Vasoconstriction/Decongestion + β₂ Bronchodilation',
            takeaway: 'At the first sign of hoarseness, throat tightness, stridor, or faintness, inject outer-thigh IM epinephrine and call EMS—and always go to the ER for 4–6+ hours to guard against biphasic rebound.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 35); World Allergy Organization (WAO) 2020 Anaphylaxis Guidance.',
        simplificationNote: 'Model assumption: Lumped anaphylaxis model coupling IgE degranulation kinetics, SVR/plasma-leak hypotension, Poiseuille 1/r⁴ glottic resistance, and α₁/β₂ IM epinephrine pharmacodynamics.',
      },
      airway: {
        shortName: 'Airway',
        title: 'Airway Epiglottis & Heimlich Physics',
        subtitle: 'Rescue Unit · Epiglottis Valve, Cough Rule & Lung Air-Cannon',
        unitTag: 'UNIT 10 · AIRWAY & HEIMLICH',
        calloutLabels: {
          epiglottis: 'Epiglottis (Swallow Lid)',
          glottis: 'Glottis (Impaction Narrowing)',
          trachea: 'Anterior Trachea (C-Rings)',
          esophagus: 'Posterior Esophagus',
          lungBellows: 'Lung Bellows (~2.3 L FRC)',
          diaphragm: 'Diaphragm Dome (Piston)',
        },
        legendItems: [
          { key: 'epiglottis', label: 'Elastic Epiglottis Flap', color: '#C8922E' },
          { key: 'bolus', label: 'Food Bolus / Obstruction', color: '#B84A39' },
          { key: 'airjet', label: 'Boyle’s Law Expulsive Jet', color: '#2F6E60' },
        ],
        steps: [
          {
            step: '01',
            title: 'Pharyngeal Crossroads: Epiglottis Seals the Windpipe',
            body: 'Air and food share the pharynx—the C-ringed trachea sits directly in front while the muscular esophagus lies behind. During breathing the epiglottis stands open; the instant swallowing fires, the larynx rises and the leaf-shaped epiglottis folds down tightly to guide food safely into the esophagus.',
            formula: 'Swallow Reflex (< 1 s): Larynx Lift + Epiglottis Seal + Vocal Cord Closure',
            takeaway: 'Avoid laughing, talking sharply, or gasping with chewy food in your mouth so the split-second epiglottic seal is never mistimed.',
          },
          {
            step: '02',
            title: 'Why Water, Swallowing Bread, or Upright Slaps Wedge It Deeper',
            body: 'Once a bolus slips past the epiglottis and catches at the narrow glottis, the windpipe sits right in front of the esophagus. Drinking water, swallowing rice, or slapping an upright back adds downward hydrostatic and gravity force—wedging the object tighter and filling the last air gap!',
            formula: 'Downward Push / Gravity → Deeper Impaction → Higher Expulsion Threshold',
            takeaway: 'Never offer water, bread, or blind finger sweeps to someone choking—and never slap an upright back casually.',
          },
          {
            step: '03',
            title: 'The Golden Line: If They Can Cough Loudly, Do Not Interfere',
            body: 'An effective forceful cough is the decisive triage line. As long as the person can cough loudly and pull air in (partial obstruction), their own respiratory muscles generate 65–95 cmH₂O bursts—stronger than manual maneuvers. Slapping their back disrupts coughing rhythm and risks lodging the bolus deeper.',
            formula: 'Forceful Cough Peak: 65–95 cmH₂O > Manual Back Slap',
            takeaway: 'Loud cough or speech = NO water, NO back slaps, NO abdominal thrusts—stay close and encourage strong coughing while leaning slightly forward.',
          },
          {
            step: '04',
            title: 'Heimlich Physics: Lifting the Diaphragm Turns Lungs into an Air-Cannon',
            body: 'When coughing falls silent, speech vanishes, and the person clutches their throat (complete obstruction, ~4-min hypoxia window), stand behind them and deliver brisk inward-upward thrusts two fingers above the navel. Elevating the diaphragm compresses ~2.3 L of residual lung air via Boyle’s Law into a sharp upward pressure jet that pops the bolus out.',
            formula: 'P₁·V₁ = P₂·V₂ (Diaphragm Lift ΔV → 50–100 cmH₂O Upward Jet)',
            takeaway: 'Silent conscious adult choking = inward-upward Heimlich thrusts; infants <1 yr = 5 head-down back blows + 5 chest thrusts (NO abdominal thrusts); pregnant/obese = chest thrusts; unconscious = immediate CPR + EMS.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 38, 64) & AHA/ERC FBAO First-Aid Guidelines.',
        simplificationNote: 'Model assumption: Ideal-gas Boyle’s Law compression of 2.3 L FRC scaled for chest-wall compliance to contrast effective cough, water wedging, and Heimlich air-cannon expulsion.',
      },
      vein: {
        shortName: 'Deep Vein',
        title: 'Lower-Limb Deep Vein Valves & Calf Pump',
        subtitle: 'Peripheral Circulation · One-Way Valves, Sitting DVT & PE Prevention',
        unitTag: 'UNIT 10 · VENOUS RETURN & DVT',
        calloutLabels: {
          muscle: 'Calf Muscle Pump (Soleus / Gastrocnemius)',
          valve: 'Bicuspid Venous Valve (One-Way Check)',
          thrombus: 'Valve Sinus Stasis & DVT Clot',
          embolus: 'Detached Embolus (To Right Heart → Lung)',
          wall: '3-Layer Deep Vein Wall & Hydrostatic Column',
        },
        legendItems: [
          { key: 'muscle', label: 'Calf Muscle Pump ("Second Heart")', color: '#B35B52' },
          { key: 'valve', label: 'Bicuspid One-Way Venous Valves', color: '#3A6B7C' },
          { key: 'thrombus', label: 'Valve-Sinus DVT Clot / Embolus', color: '#962328' },
        ],
        steps: [
          {
            step: '01',
            title: 'The "Second Heart": Calf Muscle Pump & One-Way Valves',
            body: 'When seated or standing, deep leg veins must lift blood against a ~1.2 m, ~90 mmHg gravity column. Deep veins sit inside the soleus and gastrocnemius muscles with stacked bicuspid valves: muscle contraction squeezes blood upward, and relaxation snaps valves shut to block reflux—cutting ankle pressure to ~25 mmHg.',
            formula: 'Ankle Pump → Flow ×3–5, Ankle Venous Press. 90 → 25 mmHg',
            takeaway: 'During desk work or long flights, perform 20–30 full ankle pumps (flex up, point down) every hour to fire your calf muscle pump in place.',
          },
          {
            step: '02',
            title: 'Motionless Sitting: Hypoxic Stasis Inside Valve Sinuses',
            body: 'Sitting still for hours shuts down the calf pump. Hydrostatic pressure stays near 85–90 mmHg and venous velocity crawls, turning the cupped pockets behind each valve leaflet into hypoxic low-shear eddies where clotting factors accumulate—igniting the stasis arm of Virchow’s triad.',
            formula: 'Virchow’s Triad = Venous Stasis + Endothelial Injury + Hypercoagulability',
            takeaway: 'Uncross your legs (crossing compresses the popliteal vein behind the knee), hydrate steadily, and pump your ankles or walk briefly every hour.',
          },
          {
            step: '03',
            title: 'Deep Vein Thrombosis (DVT): Clot Growth & One-Sided Swelling',
            body: 'After 6–8+ hours of sustained stasis, fibrin strands and red cells weave a dark-red thrombus propagating up out of the valve sinus. Blocked outflow drives fluid into calf tissues, producing sudden unilateral calf swelling (often ≥3 cm thicker), tightness, deep ache, and mild warmth.',
            takeaway: 'Sudden swelling and deep pain in ONE calf after prolonged sitting, travel, or surgery is a DVT red flag—never brush it off as a routine cramp.',
          },
          {
            step: '04',
            title: 'Fatal Pitfall: Never Massage or Heat — Prevent Pulmonary Embolism',
            body: 'Fresh deep venous clots are fragile and loosely anchored. Applying hot packs dilates the vein while massaging or kneading applies mechanical shear—breaking the clot loose into an unobstructed highway (IVC → right heart → pulmonary artery) to cause lethal acute pulmonary embolism (PE).',
            formula: 'Deep Leg Vein → IVC → Right Heart → Pulmonary Artery (Fatal PE)',
            takeaway: 'Golden rule for sudden one-sided calf swelling: ZERO massage, ZERO heat, minimize walking, and get a venous Doppler ultrasound promptly; call EMS for any chest pain or shortness of breath.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 15: Venous Valves & Muscle Pump) & ACCP/ESC DVT/PE Guidelines.',
        simplificationNote: 'Model assumption: Lumped deep calf venous segment linking sitting hours, hourly ankle-pump unloading, valve-sinus thrombus growth, and shear-induced PE risk.',
      },
      spine: {
        shortName: 'Lumbar Disc',
        title: 'Lumbar Intervertebral Disc & Nerve Root',
        subtitle: 'Spine Biomechanics · Sponge Nutrition, Herniation & Hip-Hinge Lifting',
        unitTag: 'UNIT 11 · LUMBAR DISC & NERVE ROOT',
        calloutLabels: {
          vertebra: 'L4–L5 Vertebral Cutaway (Cortical + Trabecular)',
          annulus: 'Concentric Annulus Fibrosus (±30° Lamellae)',
          nucleus: 'Hydrated Nucleus Pulposus (Sponge Gel Core)',
          herniation: 'Posterolateral Extrusion (Beside Narrow PLL)',
          nerve: 'Exiting Lumbar Nerve Root & DRG',
        },
        legendItems: [
          { key: 'annulus', label: 'Annulus Fibrosus / Endplates', color: '#D8C6A8' },
          { key: 'nucleus', label: 'Nucleus Pulposus (Sponge Core)', color: '#4CA2B6' },
          { key: 'nerve', label: 'Extrusion & Nerve Root Stress', color: '#D4684B' },
        ],
        steps: [
          {
            step: '01',
            title: 'Annulus Wraps Nucleus: The Avascular "Sponge Effect"',
            body: 'Each lumbar disc is a hydraulic shock absorber: braided ±30° concentric collagen rings (annulus fibrosus) tightly contain an ~80%-water proteoglycan gel core (nucleus pulposus). Adult discs have virtually no blood vessels—they depend on cyclic loading and unloading to squeeze waste out and draw water and glucose back in through porous cartilaginous endplates.',
            formula: 'Disc Nutrition ∝ Cyclic Load–Unload Osmotic Pumping Across Endplates',
            takeaway: 'Motionless sitting starves discs faster than gentle walking: stand and stroll 2 minutes every 45 minutes to re-hydrate the sponge.',
          },
          {
            step: '02',
            title: 'Slouching & Straight-Leg Bending: Anterior Wedge & Lever Spike',
            body: 'Slouching on a sofa or bending with straight legs flattens lumbar lordosis, tipping L4 forward into an anterior wedge. Worse, straight-leg bending lengthens the spinal moment arm so L4–L5 pressure rockets from ~0.5 MPa upright to ~1.1 MPa slouched and >2.2 MPa lifting 20 kg—while sustained pressure locks down sponge fluid exchange.',
            formula: 'L4–L5 Pressure: Stand ~0.5 MPa → Slouch ~1.1 MPa → Straight-Leg 20 kg ~2.3 MPa',
            takeaway: 'Slouching only rests your muscles while doubling disc load—support your lower back in neutral lordosis and never bend straight-legged to lift.',
          },
          {
            step: '03',
            title: 'Posterolateral Weak Zone: Nucleus Extrudes Past the Annulus',
            body: 'Squeezed from the front like a jelly donut, the hydrated nucleus shifts posteriorly. Because the Posterior Longitudinal Ligament (PLL) reinforces the midline but narrows laterally, the thinner posterolateral annular rings take the brunt—forming radial fissures, annular bulging, or frank herniation.',
            formula: 'Anterior Wedge + Narrow Lateral PLL → Posterolateral Disc Herniation',
            takeaway: 'Bending plus twisting is the #1 tear mechanism for posterior annular fibers—always pivot your feet instead of twisting your loaded spine.',
          },
          {
            step: '04',
            title: 'Nerve Root Impingement & The Hip-Hinge Lifting Cure',
            body: 'Right behind the posterolateral disc sits the intervertebral foramen where the lumbar nerve root and Dorsal Root Ganglion (DRG) exit toward the sciatic nerve. Direct nuclear contact plus inflammation fires electric pain down the leg. Switching to a close-load hip-hinge squat with a braced neutral spine cuts the lever arm and slashes disc pressure ~45–50%, keeping the nerve root completely free!',
            formula: 'Hip-Hinge Squat + Load Close → Moment Arm Halved, Disc Pressure −45–50%',
            takeaway: 'Lift safe: load tight to your body, hinge hips & bend knees, brace neutral spine, drive with legs. Seek emergency care for saddle numbness, bladder/bowel loss, or foot drop.',
          },
        ],
        references: 'Reference: Nachemson (1976) & Wilke et al. (1999) In Vivo Intradiscal Pressure Studies; Urban & Roberts (2003) Disc Nutrition & Endplate Diffusion.',
        simplificationNote: 'Model assumption: Lumped L4–L5 biomechanical model coupling flexion wedge angle, load lever arm, and hip-hinge offloading to intradiscal pressure, sponge nutrition, and nerve root compression.',
      },
      tooth: {
        shortName: 'Tooth',
        title: 'Molar Enamel, Dentin Tubules & Caries Prevention',
        subtitle: 'Dental Hard Tissue · Stephan pH 5.5 Curve, Brännström Fluid Theory & Pulpitis',
        unitTag: 'UNIT 17 · DENTAL CARIES',
        calloutLabels: {
          enamel: 'Pearlescent Enamel Crown (pH 5.5 Barrier)',
          cariesPit: 'Proximal Plaque Biofilm & Caries Pit (+X)',
          dentinTubules: 'Golden Dentin Tubules (Brännström Channels)',
          pulpNerve: 'Crimson Pulp Chamber & Trigeminal Nerves',
        },
        legendItems: [
          { key: 'enamel', label: 'Pearlescent Enamel / Fluorapatite Shield', color: '#4BA38E' },
          { key: 'caries', label: 'Interproximal Plaque & Acid Caries Pit', color: '#9A6E1E' },
          { key: 'tubules', label: 'Hydrodynamic Dentin Tubule Fluid Flow', color: '#3C92B8' },
          { key: 'pulp', label: 'Crimson Pulp Nerves & Pressure Chamber', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'How Cavities Start: Plaque Acids Breach Critical pH 5.5',
            body: 'Sugar does not corrode teeth directly—plaque bacteria hiding on tooth surfaces (especially tight proximal contacts) ferment sugar within minutes into organic acids that plunge surface pH below 5.5. Hydroxyapatite crystals then lose calcium and phosphate ions (demineralization) until salivary bicarbonate slowly buffers pH back up over 30–40 minutes.',
            formula: 'Enamel Critical Demin pH = 5.5  |  Ca₁₀(PO₄)₆(OH)₂ + 8H⁺ ⇌ 10Ca²⁺ + 6HPO₄²⁻ + 2H₂O',
            takeaway: 'Cavities grow when daily demineralization outpaces repair; rinsing with plain water after eating speeds salivary buffering.',
          },
          {
            step: '02',
            title: 'Why All-Day Sweet Sipping Destroys Enamel Faster Than One Meal',
            body: 'Caries severity tracks total minutes spent below pH 5.5 far more closely than total sugar grams. On the Stephan curve below, drinking a sweet beverage with lunch causes one 30-minute dip followed by hours of remineralization—whereas sipping the exact same drink every 20 minutes repeatedly resets pH into an all-day acid bath with zero recovery window!',
            formula: 'Net Enamel Loss ∝ Cumulative Minutes at (pH < Critical pH)  [Frequency >> Single Dose]',
            takeaway: 'Enjoy sweets or sweet drinks consolidated with a meal—never sip them slowly across the whole workday.',
          },
          {
            step: '03',
            title: 'Why Ice Water Triggers Sharp Twinges: Brännström Hydrodynamic Theory',
            body: 'Once acid erosion, caries, or harsh horizontal scrubbing breaches enamel, underlying golden dentin is exposed—packed with 20,000–50,000 fluid-filled micron tubules per mm² reaching straight to the pulp. Cold water or sweets cause abrupt thermal/osmotic fluid shifts inside these tubules, mechanically tugging A-delta nerve endings at the pulp horn for a sharp twinge that stops seconds after the trigger leaves.',
            formula: 'Brännström Effect: ΔT / ΔΠ → Rapid Tubule Fluid Shift (>1200 μm/s) → A-δ Mechanoreceptor Firing',
            takeaway: 'Brief sharp pain that stops as soon as cold leaves signals dentin sensitivity or shallow caries—switch to gentle brushing, fluoride care, and early fillings.',
          },
          {
            step: '04',
            title: 'Daily Flossing, Low-Rinse Fluoride & Acute Pulpitis Red Flags',
            body: 'Toothbrush bristles miss ~40% of tooth surfaces between tight contacts—requiring daily flossing to disrupt interproximal plaque. Brushing with fluoride toothpaste and spitting without heavy rinsing leaves F⁻ ions to form tighter fluorapatite (lowering critical pH to ~4.8). Once deep decay reaches the rigid enclosed pulp chamber, swelling spikes intrapulpal pressure—causing lingering pain after cold/hot contact and severe nocturnal throbbing when lying flat: a clear sign for prompt dental care.',
            formula: 'Fluorapatite Shield: Critical pH 5.5 → ~4.8  |  Pulpitis: Lingering Pain + Nocturnal Supine Throbbing',
            takeaway: 'Prevent decay with daily flossing + “spit, don’t rinse” fluoride toothpaste; lingering thermal pain or nocturnal lying-flat throbbing requires prompt dental treatment.',
          },
        ],
        references: 'Reference: Fejerskov & Kidd (Dental Caries), Stephan (1940) Plaque pH Curve, Brännström Hydrodynamic Theory & ADA Caries Prevention Guidelines.',
        simplificationNote: 'Model assumption: Couples 120-min Stephan pH kinetics, fluoride critical-pH shift, tubule fluid velocity, and closed-chamber pulp pressure to illustrate demineralization, sensitivity, and pulpitis.',
      },
      thyroid: {
        shortName: 'Thyroid',
        title: 'Thyroid Follicle & Pituitary TSH Axis',
        subtitle: 'Endocrine · T3/T4 Metabolic Throttle, Colloid Store & HPT Feedback',
        unitTag: 'UNIT 12 · ENDOCRINE & HPT AXIS',
        calloutLabels: {
          pituitary: 'Hypothalamus–Anterior Pituitary (TSH Hub)',
          gland: 'Butterfly Thyroid Gland (Anterior Trachea)',
          follicle: 'Magnified Follicular Epithelium (Iodine Factory)',
          colloid: 'Amber Colloid Lumen (Thyroglobulin Reserve)',
          tshAxis: 'Descending TSH Command Signal (Pituitary → Thyroid)',
          t4Axis: 'Ascending T3/T4 Negative Feedback (Thyroid → Pituitary)',
        },
        legendItems: [
          { key: 'colloid', label: 'Follicle Colloid / T3·T4 Hormone', color: '#E2A83B' },
          { key: 'tsh', label: 'Inverse Pituitary TSH Signal', color: '#2F6E60' },
          { key: 'gland', label: 'Thyroid Parenchyma & Vessels', color: '#C46350' },
        ],
        steps: [
          {
            step: '01',
            title: 'Butterfly Gland & Follicle Factory: Trapping Iodine into Colloid',
            body: 'Wrapping the front of the trachea just below the Adam’s apple, the butterfly-shaped thyroid consists of millions of microscopic spheres called follicles. Single-layer cuboidal thyrocytes actively pump iodide from blood to synthesize thyroglobulin and store 2–3 months of ready hormone inside the glowing amber colloid lumen.',
            formula: 'Dietary I⁻ + Tyrosine → Thyroglobulin in Colloid Lumen → T4 / T3',
            takeaway: 'Chronic iodine deficiency starves hormone production and triggers high-TSH gland enlargement (goiter); normal iodized salt easily covers the ~150 μg/day adult need.',
          },
          {
            step: '02',
            title: 'T3/T4 Metabolic Throttle: Heat, Heart Rate & Sympathetic Tone',
            body: 'Released T4 converts in target tissues into potent T3, entering cell nuclei to accelerate mitochondrial oxidation and Na⁺/K⁺-ATPase energy burn (BMR). Simultaneously, T3 upregulates cardiac β₁ adrenergic receptors—too much hormone sparks heat intolerance, hand tremors, palpitations, irritability, and weight loss; too little causes cold intolerance, sluggishness, puffiness, and depressed mood.',
            formula: 'Nuclear T3 Binding → Mitochondrial Heat↑ + Cardiac β₁ Receptors↑ → BMR & HR Surge',
            takeaway: 'Unexplained persistent irritability, tremor, and weight loss—or chronic fatigue, low mood, coldness, and swelling—should not simply be blamed on willpower or personality; a routine thyroid blood panel checks the physiology directly.',
          },
          {
            step: '03',
            title: 'The #1 Lab Report Trap: Pituitary TSH Moves in the OPPOSITE Direction',
            body: 'The hypothalamus (TRH) and anterior pituitary (TSH) act as a precision negative-feedback thermostat governed by a log-linear inverse curve. When the thyroid underperforms and blood FT4 dips (hypothyroidism), the pituitary shouts louder—driving TSH sky-high. When the thyroid races ahead and FT4 spikes (hyperthyroidism), strong negative feedback silences the pituitary—suppressing TSH near zero (<0.01 mIU/L)!',
            formula: 'log₁₀(TSH) ≈ 0.27 − 0.145 × (FT4 − 16.5)  ⇒  Hypo: FT4↓ TSH↑↑  |  Hyper: FT4↑ TSH→0',
            takeaway: 'Remember the golden rule of lab reports: TSH is the pituitary’s urging voice, moving inversely to thyroid output—HIGH TSH usually means hypothyroidism, while SUPPRESSED (~0) TSH means hyperthyroidism.',
          },
          {
            step: '04',
            title: 'Decompensation Crisis & When to Order a Thyroid Panel',
            body: 'Because TSH amplifies small FT4 shifts logarithmically, TSH is the earliest screening sentinel. If severe uncontrolled hyperthyroidism collides with acute infection, surgery, or intense stress, surging T3 and catecholamines ignite life-threatening Thyroid Storm (fever >39°C, HR >140 bpm/AFib, delirium); extreme untreated hypothyroidism risks hypothermic myxedema coma.',
            formula: 'Core Screen: Thyroid Panel (TSH, FT3, FT4, TT3, TT4) ± Antibodies (TPOAb / TRAb)',
            takeaway: 'Both hypothyroidism and hyperthyroidism respond remarkably well to proper medical care; however, high fever, racing heart >140 bpm, or confusion in a hyperthyroid patient is a true emergency.',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 77, Thyroid Metabolic Hormones) & ATA Clinical Practice Guidelines.',
        simplificationNote: 'Model assumption: Log-linear HPT negative-feedback curve coupling follicular drive, iodine availability, and sympathetic stress to FT4/FT3, TSH, BMR, and resting heart rate.',
      },
      pancreas: {
        shortName: 'Pancreas',
        title: 'Pancreatic Islets, Insulin Resistance & Acute Pancreatitis',
        subtitle: 'Dual Gland · Glucose Rollercoaster & Exocrine Autodigestion Trap',
        unitTag: 'UNIT 15 · ENDOCRINE & EXOCRINE PANCREAS',
        calloutLabels: {
          islet: 'Magnified Islet of Langerhans (Beta-Cell Insulin Hub)',
          parenchyma: 'Head-Body-Tail Exocrine Acini (98% Enzyme Factory)',
          duct: 'Main Pancreatic Duct (Wirsung, Locked Zymogens)',
          vater: 'Ampulla of Vater / Sphincter of Oddi (Shared Outlet)',
          bile: 'Common Bile Duct & Gallbladder Neck',
          duodenum: 'Duodenal C-Loop (Safe Duodenal Activation)',
        },
        legendItems: [
          { key: 'insulin', label: 'Islet Beta Cells / Insulin Key', color: '#E2A83B' },
          { key: 'zymogen', label: 'Inactive Exocrine Zymogens', color: '#6AA7AF' },
          { key: 'autodigest', label: 'Vater Impaction / Autodigestion', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: '2% Islet Beta Cells: Insulin as the Cellular "Unlock Key"',
            body: 'Tucked across the upper-left abdomen behind the stomach, the pancreas runs two distinct factories: 98% exocrine digestive acini and 2% scattered Islets of Langerhans. When meal glucose enters the bloodstream, central beta cells pulse insulin into islet capillaries—acting as molecular keys that open GLUT4 doors on muscle and liver cells so glucose safely clears out of blood.',
            formula: 'Blood Glucose↑ → Beta-Cell Insulin (Key) → Muscle/Liver GLUT4 Opens → Stable Clearance',
            takeaway: 'Skeletal muscle is your largest glucose sponge—eating in smart order and moving gently after meals takes massive strain off beta cells.',
          },
          {
            step: '02',
            title: 'High-GI Rollercoaster & Insulin Resistance: Crash to Burnout',
            body: 'Sugary drinks or pure refined white starches shoot glucose straight past 10 mmol/L within 45 minutes, forcing beta cells to overshoot insulin. Lingering excess insulin then crashes blood sugar below 3.9 mmol/L 2–3 hours later—causing post-meal food coma followed by shaky sugar cravings. Years of spikes plus sitting and visceral fat "rust" peripheral receptors into insulin resistance until beta cells exhaust.',
            formula: 'High-GI Surge → Vertical Glucose Spike → Insulin Overshoot → Reactive Dip & Resistance',
            takeaway: 'Flatten spikes without extreme dieting: eat vegetables & protein first, carbs last, and take a 15-minute walk after meals.',
          },
          {
            step: '03',
            title: 'Exocrine Safety Lock: 98% Digestive Enzymes Stay Inactive Until the Gut',
            body: 'The other 98% of the pancreas produces ~1.5 L/day of powerful proteases and lipases capable of dissolving meat and fat. To prevent digesting itself, the gland ships proteases locked as inactive zymogens along the herringbone Main Pancreatic Duct (Wirsung) through the shared Ampulla of Vater / Sphincter of Oddi, unlocking them safely only inside the duodenum.',
            formula: 'Acinar Inactive Zymogens (Locked) → Wirsung Duct → Ampulla of Vater → Duodenal Unlock',
            takeaway: 'Because the bile duct and main pancreatic duct share the narrow Ampulla of Vater outlet, unobstructed flow is the gland’s primary safeguard.',
          },
          {
            step: '04',
            title: 'Binge Fat + Alcohol Obstruction: Premature Autodigestion & ER Red Flags',
            body: 'Heavy greasy feasts combined with binge alcohol strike twice: fat surges enzyme secretion and gallbladder contraction while alcohol triggers Sphincter of Oddi spasm or impacts gallstones/sludge squarely in the Ampulla of Vater. Intraductal pressure surges past 45–65 mmHg, breaking the zymogen lock so trypsin activates inside the pancreas and digests the organ itself into necrotizing acute pancreatitis!',
            formula: 'Binge Fat + Alcohol → Vater Blockage → Duct Pressure↑↑ → Trypsin Auto-Activation → Autodigestion',
            takeaway: 'Sudden severe knife-like epigastric pain radiating like a band to the back after heavy fat/alcohol (eased slightly by leaning forward): zero food/water/painkillers—go straight to the ER for lipase/amylase and CT!',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 65 & Ch. 79) & Revised Atlanta Classification of Acute Pancreatitis.',
        simplificationNote: 'Model assumption: Couples 4-hour postprandial glucose-insulin excursion (overshoot & HOMA-IR) with Wirsung intraductal pressure and premature trypsin auto-activation.',
      },
      knee: {
        shortName: "Knee Joint",
        title: "Knee Joint: Meniscus Cushioning & Gout Crystals",
        subtitle: "Weight-Bearing Hinge · Cartilage Shear & 420 μmol/L Crystal Threshold",
        unitTag: "UNIT 16 · KNEE JOINT, MENISCUS & GOUT",
        calloutLabels: {
          cartilage: "Hyaline Articular Cartilage (Ultra-Low-Friction Cap)",
          meniscus: "C-Shaped Wedge Meniscus (Hoop-Stress Shock Pad)",
          cruciate: "ACL & PCL Cruciate Ligaments (Stability Cross-Lock)",
          synovium: "Fibrous Capsule & Synovium (Lubrication / Effusion)",
          urateTophi: "Needle-Like MSU Urate Crystals (>420 μmol/L)",
          patellaRef: "Retracted Patella & Quad Tendon (Extensor Lever)",
        },
        legendItems: [
          {
            key: "cartilage",
            label: "Hyaline Cartilage / Synovial Lubrication",
            color: "#3A6B7C",
          },
          {
            key: "load",
            label: "Mechanical Load & Meniscus Offload",
            color: "#1E3A34",
          },
          {
            key: "urate",
            label: "MSU Needle Crystals / Gout Synovitis",
            color: "#B88220",
          },
        ],
        steps: [
          {
            step: "01",
            title: "Precision Cushioning: Hyaline Cartilage, C-Menisci & Cruciates",
            body: "The knee is the body's largest synovial weight-bearing joint. Smooth 3.2–3.6 mm hyaline cartilage coats the femoral condyles and tibial plateau, cushioned by two wedge-profile C-shaped fibrocartilage menisci that convert vertical body weight into circumferential hoop stress—broadening contact area and nearly halving peak pressure. Inside the notch, criss-crossing ACL and PCL ligaments lock the bones against shearing shifts.",
            formula: "Contact Stress σ = Load F / Contact Area A; Menisci expand A → halving peak cartilage stress",
            takeaway: "Hyaline cartilage has almost no blood vessels—it relies on gentle cyclical loading and unloading to soak up synovial nutrients.",
          },
          {
            step: "02",
            title: "Mechanical Overload & Meniscus Shear: Why Deep Pivots Wear Cartilage",
            body: "Level walking applies ~1.5–2× body weight across the knee, whereas stairs, deep squats, or twisting pivots surge tibiofemoral contact stress past 4.5–7 MPa. When quadriceps and hip stabilizers are too weak to absorb impact, force slams directly into the posterior meniscus and medial cartilage—thinning cartilage from 3.5 mm toward 1.5 mm and triggering stair pain, clicking, or locking.",
            formula: "Deep Squat / Twist + Weak Quads → Stress >4.5 MPa → Meniscus Shear & Cartilage Thinning",
            takeaway: "Protecting your knees does not mean total bed rest—reduce deep loaded twists and strengthen your quadriceps so muscle absorbs shock instead of cartilage.",
          },
          {
            step: "03",
            title: "The 420 μmol/L Urate Solubility Threshold: Needle-Like MSU Crystals",
            body: "At core body temperature (37°C), monosodium urate (MSU) reaches physical saturation in plasma and joint fluid near 420 μmol/L (~7.0 mg/dL). When purine-heavy meals, fructose drinks, alcohol, or dehydration push uric acid above 420 μmol/L—especially in a cooled knee or on micro-fissured cartilage—supersaturated urate precipitates into sharp, needle-like MSU crystal clusters along the synovial margin.",
            formula: "Serum Urate >420 μmol/L + Local Cooling / Dehydration → Supersaturation → MSU Needles",
            takeaway: "Keeping serum urate below the 420 μmol/L solubility ceiling, staying well hydrated, and keeping knees warm prevent crystals from nucleating in the first place.",
          },
          {
            step: "04",
            title: "Acute Gout Synovitis & Smart Protection: Effusion & Offloading",
            body: "When sharp MSU crystals or cartilage wear debris irritate synovial macrophages, NLRP3 inflammasomes unleash IL-1β—driving intense capillary leak that swells joint fluid from 2–4 mL up to 30–60 mL with throbbing heat and stiffness. Daily quadriceps conditioning, appropriate proprioceptive knee sleeves during activity, hydration, and warmth address both mechanical and crystal triggers.",
            formula: "MSU Needles / Wear Debris → Synovial Effusion (2→50 mL) → Hot Swollen Joint",
            takeaway: "Knee sleeves assist stability and warmth—they never replace thigh strength; sudden hot swelling with fever requires urgent medical evaluation, never hot compresses or massage.",
          },
        ],
        references: "Reference: Guyton & Hall Textbook of Medical Physiology (purine/urate homeostasis), orthopedic knee biomechanics, and clinical hyperuricemia/gout educational guidelines.",
        simplificationNote: "Model assumption: Educational lumped-parameter coupling of tibiofemoral contact stress, quadriceps offload, 420 μmol/L MSU solubility saturation, and synovial effusion response. Not for clinical diagnosis or prescribing.",
      },
      colon: {
        shortName: "Colon",
        title: "Colon Water Recovery, Microbiota & Polyp Screening",
        subtitle: "Final Fluid Reclamation · Butyrate Mucus Shield & 5–10 Year Adenoma Window",
        unitTag: "UNIT 18 · COLON, MICROBIOTA & POLYPS",
        calloutLabels: {
          haustra: "Muscular Haustra & Taenia Coli (Segmental Mixing)",
          mucosa: "Semilunar Mucosal Plicae (Active Na+/Water Uptake)",
          vessels: "Mesenteric Marginal Vascular Arcade (Fluid Return)",
          mucus: "Dual Mucus Layer & Probiotic Colonies (SCFA)",
          bolus: "Luminal Bolus Column (Hydrated Chyme -> Formed Stool)",
          polyp: "Pedunculated & Sessile Adenomatous Polyps",
          crypt: "Magnified Crypts of Lieberkuhn (Goblet Cells & Mucin)",
        },
        legendItems: [
          {
            key: "water",
            label: "Water reabsorption into mesenteric veins",
            color: "#3A6B7C",
          },
          {
            key: "scfa",
            label: "Microbial fiber fermentation -> Butyrate (SCFA)",
            color: "#E2AB3A",
          },
          {
            key: "polyp",
            label: "Adenomatous polyp growth / screening alert",
            color: "#B84A39",
          },
        ],
        steps: [
          {
            step: "01",
            title: "1500 mL -> 150 mL Daily: Precision Water & Electrolyte Recovery",
            body: "After small-intestinal nutrient absorption, ~1500 mL/day of liquid chyme crosses the ileocecal valve into the ascending colon. Haustral pouches gently churn chyme against semilunar mucosal folds where colonocytes actively pump Na+ into blood—drawing Cl- and ~1350 mL of water osmotically back into the mesenteric venous arcade across an optimal 24–36 hour transit window, leaving ~150 mL water in soft, smooth Bristol Type 4 stool.",
            formula: "1500 mL Chyme -> Active Na+/Cl- & ~1350 mL Water Uptake -> 150 mL Soft Formed Stool (Bristol 4)",
            takeaway: "Stool consistency hinges on net water reclamation—pair steady hydration with regular bathroom timing to stay near Bristol 3.5–4.5.",
          },
          {
            step: "02",
            title: "Fiber Feeds Trillions of Microbes: Butyrate (SCFA) & Dual Mucus Wall",
            body: "Zooming into the upper-right Crypts of Lieberkuhn reveals a thriving symbiosis: dietary fiber from vegetables, whole grains, and legumes escapes small-bowel digestion to feed colonic anaerobes, which ferment it into short-chain fatty acids—especially butyrate. Butyrate supplies ~70% of colonocyte fuel and signals goblet cells to maintain a thick dual mucus barrier (sterile inner shield + outer microbial habitat). Starve microbes of fiber and they forage the host's own mucin layer, exposing mucosa to chronic inflammation.",
            formula: "Dietary Fiber (25–35 g/d) + Commensals -> Butyrate (15–25 mM) -> Crypt Fuel + Dual Mucus Shield",
            takeaway: "Vegetables, whole grains, and legumes do far more than add bulk—they supply the butyrate bricks that keep your colonic mucus shield intact.",
          },
          {
            step: "03",
            title: "Transit-Time Mechanics: Over-Dried Constipation vs Rapid Diarrhea",
            body: "Because water uptake depends on mucosal contact time, sluggish motility (<30% speed, transit >65 h) from low fiber, sitting, or stool holding lets the colon extract >1460 mL water—compacting stool into hard Bristol 1–2 pellets that strain the pelvic floor. Conversely, infectious toxins, osmotic loads, or hypermotility (>78% speed, transit <10 h) flush chyme out before absorption can occur (<850 mL reclaimed), triggering Bristol 6–7 watery diarrhea and rapid fluid/electrolyte loss.",
            formula: "Transit >65 h -> >1460 mL Extracted -> Hard Constipation; Transit <10 h -> <850 mL -> Watery Diarrhea",
            takeaway: "Ease sluggish transit with water, gradual fiber, and morning gastrocolic reflexes; prioritize oral rehydration salts (ORS) during acute diarrhea.",
          },
          {
            step: "04",
            title: "5–10 Year Adenoma Sequence: Why Age-45+ Colonoscopy Is High-Value",
            body: "Under chronic low-fiber barrier erosion, inflammatory load, and aging, crypt stem cells can accumulate mutations and grow into stalked (pedunculated) or broad-based (sessile) adenomatous polyps protruding into the lumen. Crucially, most colorectal cancers evolve slowly over 5–10+ years from benign adenomas—silent and painless early on. Routine screening colonoscopy lets clinicians spot and remove adenomas in a single procedure, breaking the pathway before invasive cancer ever forms.",
            formula: "Normal Crypt -> Silent Adenoma (5–10 yr window) -> Screening Colonoscopy Removal -> Cancer Pathway Broken",
            takeaway: "Do not wait for pain or bleeding: starting routine colorectal screening at age 45 (earlier with family history) is one of medicine's highest-value preventive steps.",
          },
        ],
        references: "References: Guyton & Hall Textbook of Medical Physiology (Ch. 64 & 66: Colonic Motility & Water Absorption), Renwei Physiology (Digestion & Absorption), USPSTF & Chinese Colorectal Cancer Screening Guidelines (start age 45 for average risk).",
        simplificationNote: "Educational lumped-parameter model coupling ileocecal 1500 mL/d exponential water absorption, Bristol scale mapping, fiber-butyrate-mucin dynamics, and polyp risk load. Strictly for mechanism education—not individualized clinical diagnosis or prescriptions.",
      },
      sinus: {
        shortName: "Nasal & Sinuses",
        title: "Nasal Turbinates, Ostiomeatal Complex & Mucociliary Clearance",
        subtitle: "Airway Conditioning Station · Poiseuille r⁴ Ostium Cliff & Safe Saline Care",
        unitTag: "UNIT 21 · NASAL CAVITY & PARANASAL SINUSES",
        calloutLabels: {
          frontal: "Frontal Sinuses (Supraorbital Air Cavities)",
          ethmoid: "Ethmoid Air Cells (Interorbital Honeycomb)",
          maxillary: "Maxillary Sinus (High Ostium — Needs Cilia Against Gravity)",
          omc: "Ostiomeatal Complex / OMC (2–4 mm Bottleneck)",
          turbinates: "Superior, Middle & Inferior Turbinates (Air Conditioning)",
          kiesselbach: "Kiesselbach Arterial Plexus (Anterior Epistaxis Zone)",
          eustachian: "Eustachian Tube Opening (Middle-Ear Reflux Risk)",
          ciliaInset: "Magnified Mucociliary Escalator (12–15 Hz)",
        },
        legendItems: [
          {
            key: "airway",
            label: "Inspired Airway Conditioning Path",
            color: "#5A99A1",
          },
          {
            key: "mucus",
            label: "Maxillary Mucus Pool / OMC Drainage",
            color: "#C99636",
          },
          {
            key: "vascular",
            label: "Kiesselbach Arteries / Venous Erectile Plexus",
            color: "#B84A39",
          },
        ],
        steps: [
          {
            step: "01",
            title: "Three Scrolled Turbinates: Warming & Humidifying Air to 37°C",
            body: "The nasal cavity is not a plain hollow pipe. Three scrolled shelves—superior, middle, and inferior turbinates (conchae)—project inward from each lateral wall to multiply mucosal surface area and create gentle turbulence. Rich venous erectile plexuses inside the inferior turbinates subtly adjust caliber with temperature and the normal alternating nasal cycle, warming cold dry air near body temperature and saturating it with moisture before it reaches the lungs. Along the thin anterior septum sits Kiesselbach's arterial plexus, vulnerable to dry air and nose picking.",
            formula: "Scrolled Turbinate Surface↑ + Venous Plexus Heat/Moisture → 37°C Saturated Air",
            takeaway: "Keep indoor humidity around 45%–55% in dry winter or AC rooms and avoid picking the anterior septum to protect both turbinates and Kiesselbach's fragile vessels.",
          },
          {
            step: "02",
            title: "Mucociliary Escalator: 12–15 Hz Beating Cilia Working Against Gravity",
            body: "Look closely at the maxillary sinus: its natural drainage opening does NOT sit at the floor—it sits high on the medial wall! Because gravity cannot empty it, respiratory epithelium operates a dual-layer mucociliary escalator. Billions of cilia beat at 12–15 Hz inside a watery periciliary sol layer, pushing an overlying sticky mucus gel blanket (trapping pollen, dust, and microbes) uphill out through the ostium into the nasopharynx. When dry cold air desiccates the watery sol layer, thick mucus pins the cilia below 6 Hz and clearance stalls.",
            formula: "Watery Sol Layer + 12–15 Hz Cilia Beat → Uphill Mucus Gel Clearance Out of Sinuses",
            takeaway: "Healthy sinus care is about preserving the watery sol layer under your cilia—hydration, gentle steam, and warm isotonic saline wake sluggish cilia far better than harsh blowing.",
          },
          {
            step: "03",
            title: "Ostiomeatal Complex (OMC): The Poiseuille r⁴ Blockage Cliff",
            body: "Drainage pathways from the frontal, anterior ethmoid, and maxillary sinuses converge into a narrow 2–4 mm crossroads tucked beneath the middle turbinate—the Ostiomeatal Complex (OMC). Because Poiseuille conductance scales with radius to the fourth power (r⁴), even modest IgE-histamine or viral mucosal thickening collapses ostium conductance steeply below 28%. Once sealed, trapped air is absorbed creating negative vacuum pressure (-6 to -11 mmHg), and persistent stasis builds positive fluid pressure (+10 to +18 mmHg) that throbs worse when leaning forward.",
            formula: "Conductance G ∝ r⁴ → Modest OMC Edema → Abrupt Drainage Collapse → Vacuum / Fluid Pressure",
            takeaway: "Early in allergy season or mild congestion, rinsing away surface irritants with warm isotonic saline helps keep OMC swelling well above the r⁴ collapse cliff.",
          },
          {
            step: "04",
            title: "Safe Saline Irrigation vs. Forceful Blowing: Protecting the Eustachian Tube",
            body: "At the back of the nasal cavity in the nasopharynx open the paired Eustachian tubes leading straight to the middle ears. Pinching both nostrils shut and blowing forcefully generates high nasopharyngeal pressure that fails to clear swollen OMC passages while driving secretions backward into the Eustachian tubes! Instead, lean forward with your mouth gently open and use lukewarm (~37°C) sterile or previously boiled isotonic saline for low-pressure rinsing—or gently clear one nostril at a time.",
            formula: "Forceful Bilateral Blowing → Nasopharyngeal Pressure → Middle-Ear Reflux; Open-Mouth 37°C Isotonic Rinse → Safe Clearance",
            takeaway: "Safe nasal hygiene: lean forward with mouth open, use lukewarm (~37°C) isotonic saline made with sterile or boiled-cooled water (never raw tap water), and blow gently one side at a time.",
          },
        ],
        references: "Grounded in Guyton & Hall Textbook of Medical Physiology (Ch. 38 Upper Airway Conditioning & Nasal Resistance) and standard ENT mucociliary & ostiomeatal complex physiology.",
        simplificationNote: "Educational lumped-parameter model coupling Poiseuille r⁴ conductance, ciliary beat frequency (Hz), and enclosed sinus pressure dynamics. For physiology education only—never for clinical diagnosis or prescribing.",
      },
      bladder: {
        "shortName": "Bladder",
        "title": "Bladder Compliance, Urinary Calculi & Ascending UTI",
        "subtitle": "From Laplace low-pressure urine storage to oxalate supersaturation, bacterial washout failure, and bladder-neck stone impaction",
        "unitTag": "UNIT 24 · URINARY BLADDER & LUTS",
        "calloutLabels": {
          "detrusorRugae": "Detrusor Wall & Mucosal Rugae",
          "ureteralOrificeRight": "Right Ureteral Orifice Papilla",
          "ureteralOrificeLeft": "Left Ureteral Orifice Papilla",
          "trigonePlate": "Smooth Bladder Trigone",
          "urineMeniscus": "Intraluminal Urine Meniscus",
          "oxalateCrystals": "Calcium Oxalate Micro-Crystals",
          "bladderNeckCalculus": "Spiculated Bladder-Neck Calculus",
          "internalSphincter": "Internal Urethral Sphincter (Smooth)",
          "externalSphincter": "External Urethral Sphincter (Skeletal)"
        },
        "legendItems": [
          {
            "key": "detrusor",
            "label": "Detrusor Wall & Rugae",
            "color": "#C2766A"
          },
          {
            "key": "trigone",
            "label": "Smooth Bladder Trigone",
            "color": "#E6B09E"
          },
          {
            "key": "urine",
            "label": "Urine Pool & Concentration",
            "color": "#D9B85B"
          },
          {
            "key": "calculus",
            "label": "Oxalate Crystals / Neck Stone",
            "color": "#B87A24"
          },
          {
            "key": "vessels",
            "label": "Vesical Vascular Plexus",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "Detrusor Compliance & Laplace Low-Pressure Storage",
            "body": "Interlaced smooth muscle layers (detrusor) and deeply folded mucosal rugae allow the bladder to expand across 100–380 mL while keeping intravesical pressure flat at 8–15 cmH2O via Laplace wall-tension matching.",
            "formula": "P = 2T / r (flat compliance plateau across 100–380 mL)",
            "takeaway": "First urge appears around 150–250 mL; beyond 400–500 mL, wall stiffness drives intravesical pressure steeply upward."
          },
          {
            "step": "02",
            "title": "Dehydration Concentration & Oxalate Supersaturation",
            "body": "When daily fluid intake drops, ADH drives renal medullary water reabsorption, pushing urine osmolality toward 950–1180 mOsm/kg. Once calcium oxalate relative supersaturation crosses 1.0, polyhedral micro-crystals nucleate on the dependent floor and aggregate into stones.",
            "formula": "RS(CaOx) > 1.0 -> nucleation; RS > 1.65 -> stone aggregation",
            "takeaway": "Persistently dark amber urine signals solute supersaturation; steady hydration is the primary lever to prevent nucleation."
          },
          {
            "step": "03",
            "title": "Trigone, Washout Kinetics & Ascending Infection",
            "body": "The smooth posterior trigone connects both oblique intramural ureteral orifices (anti-reflux valve) to the internal urethral orifice. Regular voiding mechanically flushes ascending uropathogens; prolonged holding leaves stagnant residual urine that fuels mucosal inflammation and ascending reflux.",
            "formula": "Colonization risk scales with bacterial load x holding interval x residual urine",
            "takeaway": "Chronic holding erodes two defenses simultaneously: it halts mechanical washout and stresses the intramural anti-reflux junction."
          },
          {
            "step": "04",
            "title": "Bladder-Neck Impaction & Outlet Obstruction",
            "body": "When a spiculated oxalate calculus descends and wedges into the funnel-shaped bladder neck, outflow abruptly halts. Isometric detrusor spasm drives pressure to 45–58 cmH2O with post-void residual above 100 mL, creating acute retention and pyelonephritis reflux red flags.",
            "formula": "Outlet impaction -> residual urine surge + pressure spike + reflux danger",
            "takeaway": "Sudden urinary stream cutoff with suprapubic distension, gross hematuria, or fever with flank pain warrants urgent emergency evaluation."
          }
        ],
        "references": "References: Guyton & Hall Textbook of Medical Physiology (Ch. 26 Micturition & Ch. 31 Urine Concentration); EAU Urolithiasis & Urological Infections educational frameworks.",
        "simplificationNote": "This lumped-parameter educational simulator links ADH concentration, cystometrogram compliance, oxalate supersaturation, and washout kinetics into an interactive causal model; it does not replace urinalysis, imaging, or clinical care."
      },
      bone: {
        "shortName": "Bone Remodeling",
        "title": "Bone Remodeling & Osteoporosis",
        "subtitle": "From Wolff's mechanical trajectories and the Ca/VitD-PTH axis to trabecular thinning and fragility",
        "unitTag": "UNIT 25 · BONE REMODELING & OSTEOPOROSIS",
        "calloutLabels": {
          "femoralHeadArc": "Principal Compressive Arcade",
          "trabecularCore": "3D Cancellous Trabecular Lattice",
          "corticalCalcar": "Compact Cortex & Calcar Femorale",
          "osteoclastSite": "Osteoclasts & Howship Lacunae",
          "osteoblastRim": "Osteoblast Repair & Osteoid Rim",
          "marrowSinusoids": "Medullary Vessels & Sinusoids"
        },
        "legendItems": [
          {
            "key": "cortical",
            "label": "Compact Cortical Shell",
            "color": "#E6DEC8"
          },
          {
            "key": "trabecular",
            "label": "3D Trabecular Lattice",
            "color": "#EFE7D3"
          },
          {
            "key": "osteoclast",
            "label": "Osteoclast Lacunae",
            "color": "#B85A4A"
          },
          {
            "key": "osteoblast",
            "label": "Osteoblast & Osteoid Rim",
            "color": "#4A8B7A"
          },
          {
            "key": "vessels",
            "label": "Medullary Artery/Sinusoids",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "Wolff's Law: Mechanical Load Sculpts Trabeculae",
            "body": "The proximal femur combines a dense cortical shell with a hollow 3D spongy trabecular lattice. Weight-bearing movement generates canalicular fluid shear that signals osteocytes to suppress sclerostin and reinforce principal compressive and tensile arcades.",
            "formula": "Mechanical Load ↑ → Osteocyte Sclerostin ↓ → Wnt/β-catenin ↑ → Osteogenesis",
            "takeaway": "Bone adapts to mechanical demand: without weight-bearing strain, dietary calcium alone cannot efficiently reinforce load-bearing struts."
          },
          {
            "step": "02",
            "title": "Ca/VitD-PTH Axis: Serum Calcium Takes Priority",
            "body": "Neuromuscular and cardiac excitability require tight serum calcium control. When dietary calcium or vitamin D falls short, intestinal absorption drops and parathyroid hormone (PTH) rises compensatorily, mobilizing osteoclasts to strip mineral from bone.",
            "formula": "Ca/VitD ↓ → Gut Absorption ↓ → Secondary PTH ↑ → Bone Resorption",
            "takeaway": "A normal blood calcium test does not rule out bone loss—the body quietly dismantles trabeculae to defend serum calcium."
          },
          {
            "step": "03",
            "title": "BMU Uncoupling: Resorption Outpaces Repair",
            "body": "Healthy remodeling couples osteoclast excavation (Howship lacunae) with osteoblast osteoid deposition inside basic multicellular units (BMUs). Postmenopausal estrogen loss or glucocorticoids raise the RANKL/OPG ratio, digging deeper pits than osteoblasts can refill.",
            "formula": "Net Balance = Osteoblast Rate − Osteoclast Rate (< 0 → Progressive Loss)",
            "takeaway": "Sustained negative balance selectively thins, perforates, and disconnects secondary transverse tie-struts first."
          },
          {
            "step": "04",
            "title": "Quadratic Strength Cliff & Fragility Fractures",
            "body": "Cancellous bone behaves as a cellular solid whose compressive strength scales roughly with the square of apparent density (Gibson-Ashby law). Once porosity exceeds 78% and BMD T-score crosses -2.5 SD, strength collapses and minor falls trigger hip or vertebral fractures.",
            "formula": "Strength ∝ ρ_app² ; WHO: T ≥ -1.0 Normal | -1.0..-2.5 Osteopenia | ≤ -2.5 Osteoporosis",
            "takeaway": "Losing 25% of bone density can slash compressive strength nearly in half—preserving 3D trabecular connectivity is decisive."
          }
        ],
        "references": "Guyton & Hall Textbook of Medical Physiology Ch. 80 (PTH, Calcitonin, Calcium/Phosphate Metabolism, Vitamin D & Bone); WHO DXA BMD T-Score Criteria; Wolff's Law & Gibson-Ashby Cellular Solid Mechanics.",
        "simplificationNote": "This educational lumped-parameter model maps chronic remodeling balance onto steady-state BMD T-score and trabecular mechanics to clarify causal couplings; it does not replace clinical DXA densitometry or specialist care."
      },
      muscle: {
        "shortName": "Muscle",
        "title": "Skeletal Muscle Microtear, Cramp & Acute Sprain",
        "subtitle": "Sarcomere Z-Line Shear, NMJ Hyperexcitability & PEACE & LOVE Soft-Tissue Recovery",
        "unitTag": "UNIT 26 · SKELETAL MUSCLE & RECOVERY",
        "calloutLabels": {
          "tendonAttachment": "Collagen Tendon Attachment",
          "fascicleBelly": "Epimysium & Muscle Fascicles",
          "myofibrilCore": "Extracted Myofibril (A / I Bands)",
          "zLineMicrotear": "Sarcomere Z-Line Microtear Zone",
          "edemaZone": "Interstitial Edema & Exudate",
          "motorNerveNmj": "Motor Axon & Endplate (NMJ)",
          "capillaryArcade": "Arteriole / Venule Capillary Net"
        },
        "legendItems": [
          {
            "key": "fascicle",
            "label": "Muscle Fascicle Bundle",
            "color": "#B85A4D"
          },
          {
            "key": "zline",
            "label": "Sarcomere Z-Line Microtear",
            "color": "#D49E3A"
          },
          {
            "key": "nmj",
            "label": "Motor Endplate (NMJ)",
            "color": "#D9AE4E"
          },
          {
            "key": "edema",
            "label": "Interstitial Edema Halo",
            "color": "#C85A48"
          },
          {
            "key": "vessels",
            "label": "Capillary Arcade",
            "color": "#3A6B7C"
          }
        ],
        "steps": [
          {
            "step": "01",
            "title": "Telescoping Architecture & Sliding Filaments",
            "body": "Skeletal muscle nests hierarchically from epimysium and fascicles down to single myofibrils and sarcomeres. During contraction, thick myosin filaments (A-band) pull thin actin filaments (I-band) inward, drawing Z-lines closer together.",
            "formula": "F_muscle ∝ N_crossbridge × ATP_cycling",
            "takeaway": "Muscle is not a uniform rubber band—it is thousands of micrometer-scale sarcomeres wired in series."
          },
          {
            "step": "02",
            "title": "Eccentric Overload & 24–72 h DOMS",
            "body": "During eccentric lengthening (downhill running, slow heavy lowering), high mechanical shear disrupts weaker sarcomere Z-lines ('Z-line streaming'). Immune cleanup and inflammatory mediators peak at 24–72 h to produce DOMS—not leftover lactate, which clears within ~1 hour.",
            "formula": "Eccentric Shear > Concentric Force → Z-Line Streaming → 24–72 h DOMS Peak",
            "takeaway": "Delayed soreness stems from Z-line micro-disruption and repair inflammation, not trapped lactic acid."
          },
          {
            "step": "03",
            "title": "Fatigue, Dehydration & NMJ Cramp Firing",
            "body": "When dehydration, electrolyte imbalance, and local fatigue converge, muscle spindle (Ia) excitatory drive spikes while Golgi tendon organ (Ib) inhibitory braking falters. Unchecked spinal alpha-motor firing triggers sustained tetanic spasm at the neuromuscular junction (NMJ).",
            "formula": "Spindle Ia ↑ + GTO Ib ↓ → Alpha-Motor Hyperexcitability → Painful Cramp",
            "takeaway": "Gentle, sustained passive stretching reloads the Golgi tendon organ and restores spinal inhibition."
          },
          {
            "step": "04",
            "title": "Acute Edema: PEACE & LOVE vs. Early Heat/Massage",
            "body": "In the first 24–48 h after an acute sprain or strain, torn capillaries rely on fragile hemostatic plugs. Early heat packs, alcohol rubs, vigorous massage, or forced stretching dilate vessels and dislodge clots, multiplying swelling. BJSM 2020 recommends acute PEACE (Protection, Elevation, Avoid excessive early anti-inflammatories, Compression, Education) followed by subacute LOVE (Load, Optimism, Vascularisation, Exercise).",
            "formula": "Early Heat / Vigorous Rub → Vasodilation + Clot Disruption → Edema ↑↑ & Delayed Clearance",
            "takeaway": "Protect, elevate, and control swelling for the first 48 h; save heat and deep massage until swelling stabilizes."
          }
        ],
        "references": "Guyton & Hall Textbook of Medical Physiology Ch. 6 & 7; Dubois & Esculier, Br J Sports Med (2020) Soft-tissue injuries simply need PEACE and LOVE.",
        "simplificationNote": "Educational lumped-parameter simulation coupling sarcomere shear, interstitial exudate dynamics, and spinal motor excitability to illustrate causal physiology—not a substitute for clinical imaging or injury grading."
      },
      pelvis_male: {
        shortName: 'Testicular Torsion',
        title: 'Spermatic Cord & Testicular Torsion (Male)',
        subtitle: 'Male Pelvic Time-Window Emergency · 6-Hour Golden Salvage & Doppler',
        unitTag: 'MALE PELVIS · 6-HOUR EMERGENCY',
        calloutLabels: {
          cord: 'Spermatic Cord & Cremaster',
          artery: 'Testicular Artery (Sole Supply)',
          vein: 'Pampiniform Venous Plexus',
          torsionAxis: 'Cord Torsion Twist Axis',
          testis: 'Testis & Tunica Albuginea',
          epididymis: 'Epididymis & High Tunica',
        },
        legendItems: [
          { key: 'art', label: 'Testicular Arterial Inflow', color: '#B84A39' },
          { key: 'vein', label: 'Pampiniform Venous Return', color: '#3A6B7C' },
          { key: 'twist', label: 'Axial Torsion Zone', color: '#B88220' },
        ],
        steps: [
          {
            step: '01',
            title: 'Sole Vascular Lifeline & the Bell-Clapper Anatomy',
            body: 'The entire arterial supply and venous drainage of the testis travel inside the slender spermatic cord. Normally the testis anchors firmly posteriorly; in a congenital high-attachment "bell-clapper" deformity, it hangs freely inside the tunica vaginalis so sudden nocturnal or exertion-triggered cremasteric spasm can twist the cord around its axis.',
            formula: 'Bell-Clapper Unanchored Testis + Cremaster Spasm  ⇒  180°–720° Axial Rotation',
            takeaway: 'Testicular torsion peaks in adolescents and young men (ages 12–25) and frequently strikes abruptly out of deep sleep.',
          },
          {
            step: '02',
            title: 'Venous-First Occlusion & Rigid Capsule Swelling (180°)',
            body: 'At just 180°–270° of rotation, thin-walled, low-pressure pampiniform veins collapse first while arterial blood briefly keeps pumping in with nowhere to exit. Trapped fluid spikes pressure inside the rigid tunica albuginea, causing intense one-sided scrotal pain, rapid swelling, lower-abdominal referral, and nausea.',
            formula: '180° Twist ⇒ Venous Collapse First ⇒ Rigid Capsule Pressure Surge ⇒ Severe Pain & Nausea',
            takeaway: 'Early torsion often radiates to the lower abdomen with nausea—never dismiss sudden scrotal pain as a mild stomach upset or infection.',
          },
          {
            step: '03',
            title: 'Arterial Cutoff (>=360°): Unrelieved by Lift & Urgent Doppler',
            body: 'By 360°–540°, mechanical strangulation seals off the testicular artery completely. Unlike epididymitis, elevating the scrotum gives NO pain relief (negative Prehn sign), and the shortened cord pulls the testis high or horizontal. Bedside Color Doppler ultrasound confirms absent or drastically reduced intratesticular blood flow within minutes.',
            formula: 'θ ≥ 360°  ⇒  Arterial Flow → 0%  |  Scrotal Color Doppler = Rapid Emergency Confirm',
            takeaway: 'Sudden unilateral scrotal pain unrelieved by lifting is a surgical red flag—never apply heat or self-massage; get urgent Doppler ultrasound now.',
          },
          {
            step: '04',
            title: 'The 6-Hour Golden Salvage Window: Never Wait Till Morning',
            body: 'Seminiferous tubules are exquisitely sensitive to ischemia: surgical detorsion within 6 hours salvages 90–100% of testes, drops sharply between 6 and 12 hours, and falls below 10–20% past 12–24 hours. Worse still, dying sensory nerves past 12 hours can dull the sharp pain—creating a fatal illusion of recovery.',
            formula: '< 6 h Detorsion: ~90–100% Salvage  |  6–12 h: Steep Drop  |  > 12–24 h: High Necrosis',
            takeaway: 'Time equals testis: even at 2:00 AM, skip embarrassment, stay nil-by-mouth for possible anesthesia, and go straight to the ER.',
          },
        ],
        references: 'Reference: Campbell-Walsh-Wein Urology (Acute Scrotum & Testicular Torsion) & EAU Pediatric/Adult Urology Emergency Guidelines.',
        simplificationNote: 'Model assumption: Couples nonlinear venous-first and arterial cord constriction angles with a classic 6-hour sigmoid ischemic salvage curve.',
      },
      pelvis_female: {
        shortName: 'Corpus Luteum',
        title: 'Ovarian Corpus Luteum Rupture & Pelvic Bleed (Female)',
        subtitle: 'Female Pelvic Vascular Emergency · Hemoperitoneum & ER Ultrasound',
        unitTag: 'FEMALE PELVIS · INTERNAL BLEED ALERT',
        calloutLabels: {
          uterus: 'Uterus & Ovarian Ligament',
          tube: 'Fallopian Tube & Fimbriae',
          ovary: 'Ovarian Cortex Cutaway',
          corpusLuteum: 'Vascular Corpus Luteum',
          ruptureSite: 'Luteal Rupture Fissure',
          douglasPouch: 'Pouch of Douglas Blood Pool',
        },
        legendItems: [
          { key: 'lut', label: 'Mature Corpus Luteum', color: '#D89A2E' },
          { key: 'cap', label: 'Fragile Neo-Capillaries', color: '#B84A39' },
          { key: 'pool', label: 'Pouch of Douglas Hemoperitoneum', color: '#9E251D' },
        ],
        steps: [
          {
            step: '01',
            title: 'Peak Luteal Vascularity (Days 18–26): Fragile Thin-Walled Vessels',
            body: 'After ovulation, the follicle transforms into a 2–3 cm golden corpus luteum packed with dense, newly sprouted capillaries to pump progesterone. Because these fresh vessels lack sturdy smooth-muscle walls, the 7–10 days before menstruation represent peak capsule tension and fragility.',
            formula: 'Cycle Days 18–26 (Luteal Peak)  ⇒  Dense Neo-Capillaries & Thin Capsule Wall',
            takeaway: 'The week before your period is the peak window for corpus luteum rupture—never brush off sudden severe one-sided tearing pain as early cramps.',
          },
          {
            step: '02',
            title: 'Pressure Surge or Impact Tears the Capsule Into Open Cavity',
            body: 'Strenuous jumping, abdominal impact, heavy straining, or pelvic pressure during peak luteal engorgement can split the thin capsule. Because the ovary faces the open peritoneal cavity without tight surrounding tissue to tamponade it, torn capillaries bleed continuously—sparking sudden tearing lower-abdominal pain.',
            formula: 'Luteal Tension × Pressure/Impact  ⇒  Capsule Tear  ⇒  Continuous Intraperitoneal Bleed',
            takeaway: 'If sharp one-sided tearing pain strikes during exercise or impact before your period, stop immediately, lie flat, and NEVER massage or heat the belly.',
          },
          {
            step: '03',
            title: 'Pouch of Douglas Pooling: Why Rectal Fullness Is a Key Clue',
            body: 'Because the bleeding stays hidden inside the abdomen, gravity becomes your vital diagnostic clue: free blood drains to the lowest pelvic pocket—the rectouterine Pouch of Douglas—pressing directly against the anterior rectal wall and creating an unmistakable urgent feeling of rectal fullness (tenesmus). ER ultrasound spots this free fluid immediately.',
            formula: 'Free Blood → Pouch of Douglas  ⇒  Rectal Pressure (Tenesmus) + Ultrasound Free Fluid',
            takeaway: 'Sudden one-sided lower-belly tearing pain PLUS rectal fullness/pressure strongly indicates pelvic internal bleeding—go straight for ER ultrasound.',
          },
          {
            step: '04',
            title: 'Never Mask With Painkillers: Shock Index & Ectopic Rule-Out',
            body: 'Young adults compensate for 500–800 mL of hidden blood loss by accelerating heart rate before blood pressure collapses (Shock Index HR/SBP > 0.9–1.0), triggering dizziness and cold sweats. Taking ibuprofen masks the alarm without stopping bleeding. Crucially, ruptured ectopic pregnancy looks identical—so ER ultrasound + blood/urine hCG is mandatory.',
            formula: 'Shock Index SI = HR / SBP (>0.9 Occult Loss, ≥1.0 Shock)  |  ER Rule: Ultrasound + hCG',
            takeaway: 'Sudden tearing pelvic pain + rectal fullness or dizziness: zero painkillers, zero heating pads—go straight to the ER for ultrasound & hCG.',
          },
        ],
        references: 'Reference: Williams Gynecology (Acute Pelvic Pain & Hemorrhagic Corpus Luteum) & ACOG Emergency Ectopic Pregnancy Guidelines.',
        simplificationNote: 'Model assumption: Couples menstrual-cycle luteal angiogenesis, impact rupture threshold, and delay time to simulate Pouch of Douglas hemoperitoneum and Shock Index.',
      },
      gallbladder: {
        shortName: 'Gallbladder',
        title: 'Gallbladder Bile Concentration, Gallstones & Biliary Colic',
        subtitle: 'Hepatobiliary Digestion · Concentration, CCK Emptying & Colic Red Flags',
        unitTag: 'UNIT 16 · BILIARY SYSTEM',
        calloutLabels: {
          liverBed: 'Inferior Liver Border (Bile Source)',
          mucosa: 'Honeycomb Mucosa (5–10× Water Reabsorption)',
          fundusStones: 'Fundus Cholesterol Stones',
          cysticNeck: 'Cystic Neck & Heister Spiral Valves',
          cbd: 'Common Bile Duct (CBD)',
          oddi: 'Duodenum & Sphincter of Oddi (CCK Gate)',
        },
        legendItems: [
          { key: 'bile', label: 'Concentrated Bile (Darkens w/ CSI)', color: '#7FA338' },
          { key: 'stone', label: 'Cholesterol Stones / Neck Impaction', color: '#D69A32' },
          { key: 'cck', label: 'Duodenal CCK Emptying Signal', color: '#B84A39' },
        ],
        steps: [
          {
            step: '01',
            title: 'The Liver Makes Bile; the Gallbladder Concentrates It 5–10×',
            body: 'Contrary to myth, liver hepatocytes continuously synthesize 600–1000 mL of dilute hepatic bile around the clock. Between meals, the closed Sphincter of Oddi diverts bile into the pear-shaped gallbladder nestled under the liver. Its honeycomb mucosal folds actively pump out Na⁺ and water, concentrating bile 5–10× into dense emerald-amber reserve.',
            formula: 'Hepatic Secretion  ⇒  Mucosal Na⁺/H₂O Reabsorption  ⇒  5–10× Concentration (30–50 mL)',
            takeaway: 'The gallbladder is a concentrating reservoir, not a factory—when fasting stretches too long, continuous water removal turns stored bile dangerously dense.',
          },
          {
            step: '02',
            title: 'Modest Meal Fat Triggers CCK for Rhythmic Emptying',
            body: 'When chyme containing dietary fat and protein enters the duodenum, mucosal I-cells release Cholecystokinin (CCK). CCK performs a synchronized double action: contracting the muscular gallbladder wall while relaxing the Sphincter of Oddi, squirting concentrated bile down the common bile duct to emulsify fats into absorbable micelles.',
            formula: 'Duodenal Fat  ⇒  CCK Release  ⇒  Gallbladder Contraction + Oddi Relaxation',
            takeaway: 'Never adopt an extreme zero-fat diet: modest healthy fat at breakfast (such as an egg, nuts, or olive oil) gently activates CCK to refresh stored bile.',
          },
          {
            step: '03',
            title: 'Fasting >12–16 h & Zero-Fat Stasis: Cholesterol Supersaturation',
            body: 'Insoluble cholesterol stays dissolved only inside bile salt–lecithin mixed micelles. Skipping breakfast or strict zero-fat dieting leaves bile stagnant past 12–16 hours; over-concentration pushes the Cholesterol Saturation Index (CSI) above 1.0, precipitating cholesterol monohydrate crystals that aggregate with mucin and snowball into gallstones.',
            formula: 'Fasting >12–16 h / Zero Fat  ⇒  CSI > 1.0 Supersaturation  ⇒  Cholesterol Crystal Stones',
            takeaway: 'Regular breakfasts and gradual weight loss keep CSI safely below 1.0—preventing stagnant bile from crystallizing into gallstones.',
          },
          {
            step: '04',
            title: 'Greasy-Meal Neck Impaction (Murphy Sign) & Charcot ER Triad',
            body: 'If stones are already present, a heavy greasy feast triggers surging CCK that rams a stone tightly into the narrow cystic duct neck (Hartmann’s pouch & spiral valves). Contraction against a plugged outlet spikes intraluminal pressure, igniting intense RUQ biliary colic radiating to the right shoulder/back (positive Murphy’s sign on deep inspiration). If high fever/chills and yellow eyes/skin (Charcot’s triad) appear, suspect life-threatening acute suppurative cholangitis!',
            formula: 'Greasy Feast → CCK Spasm → Neck Impaction (>50 mmHg)  |  Pain + Fever + Jaundice = Charcot Triad',
            takeaway: 'Never flush colic with oil or mask prolonged pain: RUQ pain >6 h or Charcot’s triad (pain + high fever/chills + jaundice) requires immediate ER care!',
          },
        ],
        references: 'Reference: Guyton & Hall Textbook of Medical Physiology (Ch. 65, Biliary Secretion) & Tokyo Guidelines (TG18) for Acute Cholecystitis & Cholangitis.',
        simplificationNote: 'Model assumption: Couples fasting duration to mucosal bile concentration and Admirand–Small CSI supersaturation alongside fat-driven CCK contraction and neck impaction pressure.',
      },
    },
    tumorStates: {
      normal_epithelium: {
        badge: 'Balanced · Orderly Epithelium',
        title: 'Orderly Renewal · Intact p53 Brakes · Solid Basement Membrane',
        mechanismBrief: 'Epithelial cells maintain crisp polarity and small uniform nuclei under p53 repair/apoptosis surveillance, resting atop a continuous golden basement membrane patrolled by CD8+ T cells.',
        symptoms: ['Healthy tissue homeostasis with no invasive burden', 'Routine imaging commonly spots tiny benign lung/thyroid nodules or simple polyps—these do NOT equal cancer'],
        possibleConditions: ['Normal healthy epithelial turnover', 'Benign inflammatory scar, lymph node, or simple nodule'],
        temporaryActions: [
          'Primary prevention beats wasteful testing: avoid tobacco & secondhand smoke, moderate alcohol, stay active',
          'Get age-appropriate HBV and HPV vaccinations and evaluate H. pylori when clinically indicated',
          'Young healthy adults without risk factors should skip whole-body PET-CT and broad tumor-marker blood packages',
        ],
        redFlags: [
          'Unexplained weight loss (>5–10% over 6 months), persistent blood in sputum/stool/urine, progressive swallowing difficulty, or a firm growing lump merits prompt specialist evaluation.',
        ],
        principleToAction: [
          {
            principle: 'Cancer emerges from years of accumulated DNA damage and brake failure rather than overnight.',
            action: 'Eliminating tobacco, chronic infections, and preventable carcinogens cuts risk directly at the root.',
          },
          {
            principle: 'Over 90% of tiny incidental CT lung nodules or ultrasound thyroid nodules are benign.',
            action: 'Review actual images with a specialist for guideline-based follow-up instead of panicking or taking unproven supplements.',
          },
        ],
        commonMyths: [
          {
            myth: '"A lung nodule, thyroid nodule, or polyp on my checkup automatically means cancer."',
            reality: 'False! Those words describe small physical spots—over 90% are benign scars, cysts, or hyperplasia managed via calm risk-stratified surveillance.',
          },
          {
            myth: '"One blood draw for 20 tumor markers or a whole-body PET-CT catches every early cancer."',
            reality: 'Misleading! Serum tumor markers miss most early cancers while giving frequent false alarms from minor inflammation; PET-CT carries high radiation and is not for healthy screening.',
          },
        ],
      },
      carcinoma_in_situ: {
        badge: 'Golden Intercept Window · Stage 0 (CIS)',
        title: 'Cellular Atypia Piling Up · Basement Membrane Still 100% Intact',
        mechanismBrief: 'Disabled p53 brakes allow hyperchromatic, disorganized cells to pile upward—yet the golden basement membrane beneath remains unbroken, keeping cells cut off from stromal blood vessels.',
        symptoms: ['Pre-invasive polyps and Stage 0 carcinoma in situ almost always cause ZERO pain or warning symptoms', 'Detected almost exclusively through appropriate guideline-based screening (colonoscopy, HPV+TCT, eligible LDCT)'],
        possibleConditions: ['High-grade dysplasia / adenomatous polyp', 'Carcinoma in Situ (Stage 0 CIS — cervical, mucosal GI, lung AIS)'],
        temporaryActions: [
          'Follow specialist advice promptly for endoscopic resection (EMR/ESD) or local excision—complete removal approaches clinical cure',
          'Do not postpone recommended excision for years simply because nothing hurts',
          'Ensure eligible family members (e.g., parents 40–45+) prioritize proven endoscopy over broad blood marker packages',
        ],
        redFlags: [
          'Pathology showing high-grade dysplasia or carcinoma in situ requires timely specialist treatment and structured follow-up—never rely on unproven folk remedies.',
        ],
        principleToAction: [
          {
            principle: 'Because epithelium lacks blood vessels, an intact basement membrane blocks metastatic escape almost completely.',
            action: 'Removing adenomatous polyps during routine 40–45+ colonoscopy breaks the colorectal cancer chain before invasion starts.',
          },
        ],
        commonMyths: [
          {
            myth: '"I feel completely fine with zero pain, so I can wait until symptoms appear to get screened."',
            reality: 'Dangerous misconception! Early pre-invasive lesions are silent; waiting for pain, obstruction, or weight loss often means crossing into advanced invasive stages.',
          },
        ],
      },
      early_invasive: {
        badge: 'Warning · Basement Membrane Breach (Stage I–II)',
        title: 'MMP Breach Into Stroma · Early Invasion & Initial VEGF Sprouting',
        mechanismBrief: 'MMP proteases dissolve an opening in the basement membrane as invasive cords push downward and VEGF begins recruiting fragile neo-vessels. Still a highly treatable curative window, but delay steadily elevates spread risk.',
        symptoms: ['Early invasive tumors may still be subtle or asymptomatic', 'Localized clues can include persistent rectal bleeding/bowel change, post-coital bleeding, persistent cough with blood streaks, or a firm painless breast lump'],
        possibleConditions: ['Early invasive epithelial carcinoma (Stage I–II)'],
        temporaryActions: [
          'Obtain definitive tissue biopsy and guideline staging at an accredited specialty center (histopathology is the gold standard)',
          'Work with a multidisciplinary team (MDT) on timely surgery or targeted multimodal care rather than losing months to unproven remedies',
        ],
        redFlags: [
          'Persistent (>2–4 weeks) rectal bleeding, hoarseness, painless hematuria, postmenopausal bleeding, or unexplained weight loss requires prompt specialist workup—never self-diagnose as minor hemorrhoids.',
        ],
        principleToAction: [
          {
            principle: 'Once the basement membrane is breached, invasive cells sit millimeters from stromal capillaries and lymphatics.',
            action: 'Timely biopsy and evidence-based surgical resection maximize cure probability before systemic dissemination.',
          },
        ],
        commonMyths: [
          {
            myth: '"A needle biopsy will puncture the tumor and spread cancer everywhere."',
            reality: 'False! Modern biopsy needle-tract seeding is exceedingly rare, whereas skipping pathology prevents accurate diagnosis and life-saving targeted or surgical treatment.',
          },
        ],
      },
      metastatic_advanced: {
        badge: 'High Risk · Angiogenesis & Immune Escape (Stage III–IV)',
        title: 'Deep Invasion + VEGF Vascular Highway + PD-L1 Immune Cloak',
        mechanismBrief: 'Widespread basement membrane loss, leaky VEGF neo-vessels fueling distant vascular/lymphatic spread, and PD-L1 immune exhaustion turn a local epithelial lesion into a systemic challenge.',
        symptoms: ['Systemic constitutional signs: progressive weight loss, fatigue, anemia, or persistent localized/bone pain', 'Organ-specific symptoms from regional nodal or distant spread'],
        possibleConditions: ['Locally advanced or metastatic epithelial malignancy (Stage III–IV)'],
        temporaryActions: [
          'Seek comprehensive multidisciplinary oncology care (pathology + molecular/biomarker profiling for targeted, immunotherapy, or systemic regimens)',
          'Maintain balanced protein/calorie nutrition and symptom relief—never attempt extreme starvation diets that weaken immunity',
        ],
        redFlags: [
          'Sudden severe chest pain/dyspnea, heavy hemoptysis, GI hemorrhage, severe headache/vomiting, or high fever during chemotherapy (febrile neutropenia) are oncology emergencies requiring immediate ER care.',
        ],
        principleToAction: [
          {
            principle: 'Once vascular metastasis and PD-L1 escape occur, systemic therapy replaces simple local cure.',
            action: 'This stark contrast underscores why primary prevention and age-appropriate early screening before membrane breach hold the greatest leverage.',
          },
        ],
        commonMyths: [
          {
            myth: '"Starving yourself on water and vegetables will starve cancer cells to death."',
            reality: 'Harmful! Tumors aggressively strip host muscle reserves; malnutrition weakens normal immune defenses and reduces tolerance for effective therapy.',
          },
        ],
      },
    },
    alveolusStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Gas Exchange & Oxygenation Balanced',
        mechanismBrief: 'Ventilation and capillary flow are well matched across an intact 0.5 μm barrier; blood reaches full oxygenation within the first third of capillary transit.',
        symptoms: ['Effortless resting breathing (12–20 breaths/min)', 'Pink lips and nail beds; SpO₂ steady at 95–99%'],
        possibleConditions: ['Healthy resting physiology'],
        temporaryActions: [
          'Maintain regular aerobic activity to preserve alveolar surface reserve',
          'Minimize chronic smoke and particulate exposure to protect barrier integrity',
        ],
        redFlags: ['Seek prompt medical review if resting SpO₂ unexpectedly drops below 93% or sudden chest pain/dyspnea occurs.'],
        principleToAction: [
          {
            principle: 'RBCs fully oxygenate within the first 0.25 s of their 0.75 s capillary transit—leaving a 3× reserve.',
            action: 'Regular aerobic conditioning maintains open capillary surface area so fast exercise blood flow still saturates cleanly.',
          },
          {
            principle: 'The blood-gas barrier is only 0.5 μm thick, making it directly vulnerable to chronic smoke and fine particulates.',
            action: 'Avoid secondhand smoke and wear particulate protection on heavy-pollution days to preserve diffusion efficiency.',
          },
        ],
        commonMyths: [
          {
            myth: '"Breathing canned pure oxygen while healthy boosts energy and brain power."',
            reality: 'Normal hemoglobin is already 97–99% saturated on room air; extra oxygen barely increases carriage and unnecessary high-FiO₂ exposure promotes oxidative lung irritation.',
          },
        ],
      },
      mild_hypoxia: {
        badge: 'Compensating · Caution',
        title: 'Mild Hypoxia / Early Compensation',
        mechanismBrief: 'Alveolar PO₂ has dipped or barrier resistance is rising; peripheral chemoreceptors respond by elevating ventilation depth and heart rate.',
        symptoms: ['Mild exertional breathlessness on stairs or brisk walks', 'Slight resting tachycardia or lightheadedness; SpO₂ 90–94%'],
        possibleConditions: ['Acute high-altitude exposure', 'Early respiratory infection, mild bronchospasm, or poorly ventilated space'],
        temporaryActions: [
          'Stop exertion, sit upright, and loosen tight collar or clothing',
          'Move to fresh air and practice slow pursed-lip breathing (2s inhale, 4s exhale)',
          'Recheck SpO₂ every 10–15 minutes to confirm recovery above 95%',
        ],
        redFlags: ['If SpO₂ fails to rebound after 15 minutes of rest or slips below 92%, seek prompt clinical assessment.'],
        principleToAction: [
          {
            principle: 'SpO₂ ~90% (PaO₂ ~60 mmHg) sits right on the steep cliff edge of the Hill curve.',
            action: 'Stop exerting immediately when SpO₂ falls to 91–93% so capillary transit time lengthens and oxygen demand drops.',
          },
          {
            principle: 'Rapid shallow panting mostly recycles dead-space air without refreshing alveoli.',
            action: 'Use slow pursed-lip breathing (2s nasal inhale, 4s gentle exhale) to deliver fresh air deep into alveoli.',
          },
        ],
        commonMyths: [
          {
            myth: '"91% SpO₂ is only 5 points below 96%—walking around will clear my head."',
            reality: 'Because the dissociation curve bends sharply near 90%, 91% is already near the steep drop; walking speeds up blood flow, shortens diffusion time, and worsens desaturation.',
          },
        ],
      },
      diffusion_impairment: {
        badge: 'Warning · Diffusion Barrier',
        title: 'Thickened Blood-Gas Barrier',
        mechanismBrief: 'Interstitial fluid or fibrosis lengthens the diffusion path; red blood cells leave the capillary before full O₂ equilibration.',
        symptoms: ['Marked breathlessness that worsens when lying flat (orthopnea)', 'Dry cough, nighttime breathlessness, or frothy sputum in severe pulmonary edema'],
        possibleConditions: ['Cardiogenic or high-altitude pulmonary edema', 'Severe pneumonia or interstitial lung fibrosis'],
        temporaryActions: [
          'Sit upright with legs dangling down to reduce pulmonary venous congestion (avoid lying flat)',
          'Stay calm and minimize oxygen demand; use prescribed supplemental oxygen if available',
          'Arrange immediate assisted transport to emergency care',
        ],
        redFlags: ['Orthopnea, frothy sputum, SpO₂ < 92%, or diaphoresis with chest pain require urgent emergency services.'],
        principleToAction: [
          {
            principle: 'By Fick’s law, diffusion drops inversely with thickness T; lying flat returns venous fluid into the lungs and thickens interstitial edema.',
            action: 'Sit upright with legs hanging off the bed edge so gravity pools blood peripherally and relieves pulmonary capillary pressure.',
          },
          {
            principle: 'Raising alveolar PAO₂ enlarges the driving gradient (PA − Pc) across a thickened membrane.',
            action: 'Eliminate talking or walking to conserve O₂ and use prescribed supplemental oxygen while arranging urgent care.',
          },
        ],
        commonMyths: [
          {
            myth: '"If you feel short of breath, lie flat and rest quietly until it passes."',
            reality: 'In pulmonary edema or heart failure, lying flat acutely increases pulmonary congestion and worsens suffocation—needing to sit upright (orthopnea) is an urgent fluid-overload signal.',
          },
        ],
      },
      hypercapnia: {
        badge: 'Warning · Hypoventilation',
        title: 'Alveolar Hypoventilation & CO₂ Retention',
        mechanismBrief: 'Insufficient fresh airflow traps metabolic CO₂ in alveoli and blood, displacing oxygen and risking respiratory acidosis.',
        symptoms: ['Shallow, labored, or abnormally slow breathing', 'Drowsiness, morning throbbing headache, flushed warm skin'],
        possibleConditions: ['COPD exacerbation', 'Severe bronchospasm, respiratory muscle fatigue, or sedative overdose'],
        temporaryActions: [
          'Keep airway clear; adopt a tripod seated posture (leaning slightly forward on knees)',
          'Use slow pursed-lip exhalation to reduce air trapping',
          'Caution: In known COPD, avoid unmonitored high-flow oxygen which can worsen CO₂ retention',
        ],
        redFlags: ['Increasing drowsiness, confusion, or weakening respiratory effort warrants immediate emergency care.'],
        principleToAction: [
          {
            principle: 'CO₂ elimination depends directly on alveolar ventilation V̇A; air trapping keeps stale CO₂ displacing alveolar O₂.',
            action: 'Lean forward in a tripod seated stance with slow pursed-lip exhalation to stent small airways open and vent trapped CO₂.',
          },
          {
            principle: 'Chronic CO₂ retainers rely heavily on mild hypoxic drive and delicate V/Q balance.',
            action: 'In known COPD, stick strictly to clinician-prescribed low-flow O₂ targets (often 88–92%) instead of cranking oxygen to maximum.',
          },
        ],
        commonMyths: [
          {
            myth: '"When a COPD patient feels breathless, max-flow 100% oxygen is always safest."',
            reality: 'Blind high-flow oxygen in chronic CO₂ retainers worsens V/Q mismatch and blunts hypoxic drive, accelerating CO₂ narcosis and drowsiness.',
          },
        ],
      },
      severe_hypoxia: {
        badge: 'Urgent · Hypoxemia',
        title: 'Significant Hypoxemia (Steep Curve Zone)',
        mechanismBrief: 'Arterial PO₂ has fallen onto the steep drop of the dissociation curve, rapidly compromising oxygen delivery to brain and myocardium.',
        symptoms: ['Bluish tint to lips or nail beds (cyanosis)', 'Severe air hunger, inability to speak full sentences, rapid pulse, agitation or confusion'],
        possibleConditions: ['Acute respiratory failure, pulmonary embolism, severe pneumonia, or status asthmaticus'],
        temporaryActions: [
          'Call emergency medical services immediately and report cyanosis / severe dyspnea',
          'Support the person in a comfortable upright seated position with unobstructed airflow',
          'Do not give food or liquids by mouth due to aspiration risk',
        ],
        redFlags: ['Persistent SpO₂ < 90% with cyanosis or altered mental status is an immediate life-threatening emergency.'],
        principleToAction: [
          {
            principle: 'Inside the steep curve drop, brain and myocardium face acute hypoxia within minutes; any exertion drains remaining reserve.',
            action: 'Call emergency services immediately, keep the person still and semi-upright, and never attempt to walk to a clinic.',
          },
          {
            principle: 'Severe dyspnea or confusion impairs airway protection, making oral fluids an aspiration hazard.',
            action: 'Withhold water, food, and pills while keeping the upper airway unobstructed until EMS arrives.',
          },
        ],
        commonMyths: [
          {
            myth: '"Try walking outside for fresh air and sipping warm water to shake off chest tightness and bluish lips."',
            reality: 'Cyanosis and broken speech signal life-threatening hypoxemia; exertion can trigger cardiac arrhythmia or arrest—stay seated and summon emergency care immediately.',
          },
        ],
      },
    },
    nephronStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Filtration & Glucose Reclaim Balanced',
        mechanismBrief: 'Net filtration pressure stays near 10 mmHg; proximal SGLT2 cotransporters reclaim 100% of filtered glucose, leaving final urine sugar-free.',
        symptoms: ['Steady urine volume (1.2–2.0 L/day), pale straw color, minimal transient foam', 'No unexplained thirst, ankle pitting edema, or sudden fatigue'],
        possibleConditions: ['Healthy renal filtration and glycemic homeostasis'],
        temporaryActions: [
          'Maintain even daily hydration (~1.5–1.8 L) and moderate sodium/free-sugar intake',
          'Track three core checkup markers annually: fasting glucose, serum creatinine (eGFR), and urinalysis',
        ],
        redFlags: ['Any first-time positive urine glucose, persistent fine foamy urine, or fasting glucose ≥ 7.0 mmol/L warrants medical follow-up.'],
        principleToAction: [
          {
            principle: 'Nephrons filter ~180 L/day and rely on stable hydrostatic pressure—damaged by chronic hypertension and by dehydration alike.',
            action: 'Hydrate evenly throughout the day and keep dietary salt under 5 g/day to protect glomerular microvasculature.',
          },
        ],
        commonMyths: [
          {
            myth: '"No flank or lower-back pain means my kidneys are completely fine."',
            reality: 'Glomeruli and tubules lack pain fibers; early diabetic or hypertensive kidney injury is silent and only caught via routine urinalysis and blood panels.',
          },
        ],
      },
      hypoglycemia: {
        badge: 'Urgent · Hypoglycemia',
        title: 'Low Plasma Glucose · Adrenergic & Neuroglycopenic Alert',
        mechanismBrief: 'Below 3.9 mmol/L, cerebral glucose supply drops sharply, triggering an immediate adrenaline alarm while filtered glucose nears depletion.',
        symptoms: ['Adrenergic phase: tremor, palpitations, cold sweats, sudden intense hunger', 'Neuroglycopenic phase: dizziness, slurred speech, confusion, or loss of consciousness'],
        possibleConditions: ['Excess insulin/sulfonylurea dose or delayed meal', 'Fasted vigorous exercise or alcohol intake on an empty stomach'],
        temporaryActions: [
          'If awake and able to swallow, follow the "15-15 Rule": take 15 g fast-acting carbs (3–4 glucose tablets, half cup juice, or 1 tbsp sugar water; avoid fatty chocolate which absorbs slowly)',
          'Rest seated for 15 minutes and recheck glucose; repeat 15 g if still < 3.9 mmol/L',
          'Once recovered, follow with a small complex-carb snack if the next meal is > 1 hour away',
        ],
        redFlags: ['If confused, seizing, or unconscious, NEVER force liquids or food by mouth (choking hazard)—place in recovery position and call emergency services immediately.'],
        principleToAction: [
          {
            principle: 'The brain stores negligible glycogen and cannot burn fatty acids rapidly—glucose must enter the bloodstream within 10–15 minutes.',
            action: 'Follow the 15-15 Rule with 15 g fat-free simple sugar (glucose tabs, sugar water, or juice), rest 15 minutes, and retest.',
          },
          {
            principle: 'Alcohol inhibits hepatic gluconeogenesis, removing the liver’s emergency glucose safety net.',
            action: 'Never drink alcohol on an empty stomach, especially when using insulin or sulfonylureas.',
          },
        ],
        commonMyths: [
          {
            myth: '"Eat chocolate, nuts, or drink whole milk to treat sudden hypoglycemia."',
            reality: 'Dietary fat slows gastric emptying and delays sugar absorption; use pure fast-acting carbs first for acute rescue, then follow with complex carbs once stabilized.',
          },
        ],
      },
      prediabetes_alert: {
        badge: 'Caution · Silent Compensation',
        title: 'Hyperglycemia Alert · SGLT2 Working Near Limit',
        mechanismBrief: 'Between 7.0 and 10.0 mmol/L, urine glucose may still read negative because SGLT2 reclaims the extra load—creating a deceptive silent warning phase.',
        symptoms: ['Often completely asymptomatic early on', 'Occasional post-meal drowsiness, subtle dry mouth, or mild fatigue'],
        possibleConditions: ['Impaired fasting glucose / prediabetes', 'Early type 2 diabetes or postprandial high-glycemic spike'],
        temporaryActions: [
          'Take a 15–20 minute brisk walk 20–30 minutes after meals to stimulate muscle glucose uptake',
          'Eat fiber/vegetables and protein before refined starches; cut sugar-sweetened drinks',
          'Schedule a lab fasting venous glucose and HbA1c test to evaluate 3-month glycemic control',
        ],
        redFlags: ['Repeated fasting glucose ≥ 7.0 mmol/L or random glucose ≥ 11.1 mmol/L with thirst/polyuria requires endocrinology evaluation.'],
        principleToAction: [
          {
            principle: 'Contracting skeletal muscle recruits insulin-independent GLUT4 transporters that clear post-meal glucose directly.',
            action: 'Walk 15–20 minutes after meals and eat vegetables/protein before refined starches to flatten glucose spikes.',
          },
          {
            principle: 'Below ~10.0 mmol/L, SGLT2 hides hyperglycemia from routine urine dipsticks.',
            action: 'Check fasting venous glucose and HbA1c directly rather than relying on negative urine sugar.',
          },
        ],
        commonMyths: [
          {
            myth: '"My urine dipstick showed zero sugar, so my blood glucose must be normal."',
            reality: 'Glycosuria only appears once plasma glucose breaches the ~10.0 mmol/L renal threshold; quiet microvascular stress can already be underway between 7.0 and 9.9 mmol/L.',
          },
        ],
      },
      diabetic_glycosuria: {
        badge: 'Warning · Threshold Exceeded',
        title: 'Glycosuria & Osmotic Diuresis (Classic Diabetes Loop)',
        mechanismBrief: 'Exceeding ~10.0 mmol/L saturates SGLT2 carriers; unabsorbed glucose spills into urine and drags water osmotically, driving polyuria and dehydration.',
        symptoms: ['Classic triad: frequent high-volume urination (including nocturia) → intense thirst → fatigue, hunger, or unexplained weight loss', 'Temporary blurred vision from lens osmotic shifts; recurrent skin or urinary infections'],
        possibleConditions: ['Uncontrolled type 1 or type 2 diabetes', 'Stress hyperglycemia or corticosteroid-induced hyperglycemia'],
        temporaryActions: [
          'Rehydrate promptly with plain water or sugar-free electrolyte water—never sweetened drinks',
          'Pause refined sugars; avoid strenuous exercise when glucose > 13.9 mmol/L if ketones are unchecked',
          'Never self-double insulin or oral hypoglycemics without clinical guidance (risk of severe rebound hypoglycemia)',
        ],
        redFlags: ['Watch for Diabetic Ketoacidosis (DKA): nausea/vomiting, abdominal pain, deep rapid breathing (fruity breath), or lethargy requires IMMEDIATE emergency care.'],
        principleToAction: [
          {
            principle: 'Spilled luminal glucose pulls water osmotically—polyuria drives dehydration and compensatory intense thirst.',
            action: 'Rehydrate generously with plain water or sugar-free electrolytes and seek medical guidance to check ketones.',
          },
          {
            principle: 'Without adequate insulin, intense workouts release counter-regulatory hormones that accelerate ketogenesis.',
            action: 'Pause vigorous exercise when glucose exceeds 13.9 mmol/L until ketones are ruled out.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink less water to stop peeing so much, or go for a hard run to burn off very high blood sugar."',
            reality: 'Restricting fluids accelerates hyperosmolar dehydration, and hard exercise during insulin deficiency can precipitate life-threatening DKA.',
          },
        ],
      },
      hyperfiltration: {
        badge: 'Caution · Glomerular Hypertension',
        title: 'Elevated Glomerular Pressure & Hyperfiltration',
        mechanismBrief: 'Sustained high PGC elevates NFP and GFR initially, but chronic mechanical stress injures podocytes and basement membrane, risking albuminuria.',
        symptoms: ['Typically painless in early stages', 'Occasional head fullness; persistent fine foamy urine once barrier damage begins'],
        possibleConditions: ['Uncontrolled hypertension renal strain', 'Early hyperfiltration stage of diabetic kidney disease'],
        temporaryActions: [
          'Measure seated upper-arm blood pressure after 5 minutes of quiet rest and keep a log',
          'Restrict sodium intake (< 5 g salt/day) and prioritize consistent sleep',
          'Request a urine albumin-to-creatinine ratio (UACR) at your next checkup',
        ],
        redFlags: ['Blood pressure ≥ 180/120 mmHg with severe headache, visual changes, chest pain, or oliguria needs urgent care.'],
        principleToAction: [
          {
            principle: 'Sustained glomerular hypertension stretches podocyte slit diaphragms, leaking trace albumin long before serum creatinine rises.',
            action: 'Log home blood pressure, cut dietary sodium, and ask for a UACR test to detect barrier stress early.',
          },
        ],
        commonMyths: [
          {
            myth: '"An unusually high estimated GFR on a lab report means extra-strong kidneys."',
            reality: 'Early hypertensive or diabetic nephropathy often starts with hyperfiltration—overworked glomeruli under high pressure that need early BP/glycemic protection.',
          },
        ],
      },
      low_oncotic_edema: {
        badge: 'Warning · Low Oncotic Pull',
        title: 'Low Plasma Oncotic Pressure & Edema Tendency',
        mechanismBrief: 'Depleted plasma albumin weakens intravascular water retention, inflating filtration pressure while leaking fluid into subcutaneous tissues.',
        symptoms: ['Puffy eyelids upon waking; pitting edema around ankles and shins by evening', 'Dense, slow-clearing foamy urine if driven by renal protein loss'],
        possibleConditions: ['Nephrotic syndrome / heavy proteinuria', 'Advanced hepatic hypoalbuminemia or severe malnutrition'],
        temporaryActions: [
          'Moderately limit dietary salt and elevate legs during rest to ease swelling',
          'Do not self-medicate with over-the-counter diuretics (risk of electrolyte imbalance or clots)',
          'Obtain prompt urinalysis, 24-hour urine protein, and serum albumin / liver-kidney panels',
        ],
        redFlags: ['Rapidly worsening body swelling, shortness of breath lying flat, sharp drop in urine, or unilateral painful calf swelling requires prompt medical evaluation.'],
        principleToAction: [
          {
            principle: 'Albumin holds water inside blood vessels; when low, extra sodium and fluid rapidly leak into eyelids and ankles.',
            action: 'Limit salt, elevate legs when resting, and get urine protein + serum albumin tested promptly to identify the root cause.',
          },
        ],
        commonMyths: [
          {
            myth: '"Buy over-the-counter water pills (diuretics) to flush away swollen ankles."',
            reality: 'In hypoalbuminemic edema, effective intravascular blood volume is already low—unsupervised diuretics can trigger hypotension, acute kidney injury, and blood clots.',
          },
        ],
      },
      hypoperfusion: {
        badge: 'Urgent · Hypoperfusion',
        title: 'Collapsed Filtration Pressure · Low Renal Perfusion',
        mechanismBrief: 'Low glomerular capillary pressure drops NFP toward zero, cutting filtrate formation and impairing clearance of creatinine, urea, and potassium.',
        symptoms: ['Markedly reduced urine output (< 400 mL/day) with dark concentrated urine', 'Dizziness upon standing, dry mucous membranes, marked weakness, rapid pulse'],
        possibleConditions: ['Severe dehydration (vomiting, diarrhea, heat loss)', 'Hemorrhage, sepsis, or prerenal acute kidney injury'],
        temporaryActions: [
          'For mild-to-moderate fluid loss while awake, sip oral rehydration solution (ORS) steadily',
          'Hold potentially nephrotoxic over-the-counter NSAIDs (e.g., ibuprofen) and contact a clinician',
          'Lie flat with legs slightly elevated if lightheaded while monitoring urine output',
        ],
        redFlags: ['Minimal/no urine for > 8–12 hours, persistent dizziness/cold sweats, hypotension, or inability to keep fluids down demands immediate emergency IV assessment.'],
        principleToAction: [
          {
            principle: 'During dehydration, renal prostaglandins dilate the afferent arteriole to preserve filtration; NSAIDs abruptly shut that lifeline off.',
            action: 'Pause ibuprofen/naproxen during severe vomiting, diarrhea, or dehydration and rehydrate steadily with ORS.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen for fever aches during severe diarrhea and chug plain water quickly."',
            reality: 'Combining dehydration with NSAIDs is a classic trigger for acute kidney injury, while chugging large amounts of electrolyte-free water risks hyponatremia—use steady ORS sips or seek IV fluids.',
          },
        ],
      },
    },
    stomachStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Mucosal Shield & LES Anti-Reflux Balanced',
        mechanismBrief: 'The mucus-bicarbonate gel keeps the gastric surface near neutral pH while ~20 mmHg LES resting pressure locks acid inside the stomach.',
        symptoms: ['Comfortable digestion without heartburn, sour regurgitation, or epigastric burning', 'Restful supine sleep free of nighttime throat irritation'],
        possibleConditions: ['Healthy upper gastrointestinal homeostasis'],
        temporaryActions: [
          'Leave at least 2–3 hours between dinner and lying flat so gastric emptying lowers acid volume',
          'Take NSAIDs (ibuprofen/aspirin) after food rather than on an empty stomach whenever possible',
        ],
        redFlags: ['Persistent black tarry stools, vomiting blood, progressive swallowing difficulty, or unexplained weight loss warrants prompt GI endoscopy evaluation.'],
        principleToAction: [
          {
            principle: 'Normal gastric emptying takes 2–4 hours; lying down early raises intragastric pressure right against the cardia.',
            action: 'Finish meals 3 hours before bedtime and stay upright after eating for zero-cost reflux prevention.',
          },
        ],
        commonMyths: [
          {
            myth: '"Less stomach acid is always better—taking daily antacids prophylactically protects the stomach."',
            reality: 'Normal gastric acid kills ingested pathogens and aids iron, calcium, and B₁₂ absorption; protecting the stomach comes from meal timing and avoiding fasted NSAIDs, not needless chronic suppression.',
          },
        ],
      },
      mild_dyspepsia: {
        badge: 'Caution · Mild Imbalance',
        title: 'Mild Acid Irritation or Posture-Mitigated Reflux',
        mechanismBrief: 'Luminal acidity is elevated or LES tone is reduced, yet upright or left-lateral gravity keeps esophageal acid contact modest and mucosal defenses intact.',
        symptoms: ['Occasional belching, mild epigastric fullness, or faint sour taste', 'Noticeably relieved when sitting upright or resting on the left side'],
        possibleConditions: ['Mild functional dyspepsia / transient hyperacidity', 'Reflux-prone LES partially relieved by left-lateral posture'],
        temporaryActions: [
          'Stay upright or rest on your left side; avoid tight waistbands or bending forward after meals',
          'Pause strong coffee, strong tea, fizzy drinks, and greasy meals; sip warm water to rinse the lower esophagus',
          'Switch the next 1–2 meals to smaller, bland portions to give mucosa recovery margin',
        ],
        redFlags: ['Heartburn occurring more than twice weekly or waking you repeatedly at night warrants GI evaluation for GERD or H. pylori.'],
        principleToAction: [
          {
            principle: 'Left-lateral lying drops the gastric fundus below the cardia, cutting hydrostatic reflux exposure by over half without changing anything else.',
            action: 'If you must lie down soon after eating or feel mild sourness, turn onto your left side with upper torso slightly elevated.',
          },
          {
            principle: 'Small sips of warm water and saliva bicarbonate mechanically wash acid back down from the lower esophagus.',
            action: 'Sip plain water or chew sugar-free gum briefly rather than gulping milk or strong tea.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink a large mug of milk or strong tea to soothe mild sour stomach."',
            reality: 'Caffeine relaxes the LES, while milk protein and calcium briefly buffer acid only to trigger gastrin-mediated rebound acid hypersecretion.',
          },
        ],
      },
      acid_reflux: {
        badge: 'Warning · Acid Reflux',
        title: 'Relaxed LES + Flat/Right Posture · Esophageal Reflux',
        mechanismBrief: 'Low LES tone from heavy fatty meals, alcohol, or caffeine combines with flat/right-side gravity, flooding the unprotected lower esophagus with HCl and pepsin.',
        symptoms: ['Burning behind the breastbone (heartburn) or sour-bitter fluid rising into the throat', 'Immediately worsens when lying flat or on the right side; nighttime coughing or throat clearing'],
        possibleConditions: ['Gastroesophageal reflux disease (GERD) / reflux esophagitis', 'Acute nocturnal reflux after late heavy meals or alcohol'],
        temporaryActions: [
          'Sit upright right away; when returning to sleep, switch to LEFT-side lying and elevate the entire upper torso 15–20 cm with a wedge (not just stacking neck pillows)',
          'Loosen tight belts/waistbands, sip plain water to clear esophageal acid, and optionally chew sugar-free gum to boost alkaline saliva',
          'Avoid late snacks, alcohol, peppermint, chocolate, and coffee; recurrent episodes warrant discussing antacids/alginates or acid suppression with a clinician',
        ],
        redFlags: ['Critical check: Chest burning or pressure in older adults or anyone with cardiovascular risk—especially with jaw/arm radiation, sweating, or dyspnea—must be evaluated for cardiac ischemia first, never assumed to be simple heartburn.'],
        principleToAction: [
          {
            principle: 'Lying flat or on the right submerges the cardia beneath the acid pool; switching to the left drops the fundus below the LES.',
            action: 'Turn onto your left side immediately during nighttime heartburn, elevate the upper body slope, and stop eating 3 hours before bed.',
          },
          {
            principle: 'High-fat meals delay gastric emptying and trigger CCK release that relaxes the LES; tight waistbands raise intra-abdominal pressure.',
            action: 'Keep evening meals lighter and lower-fat, skip bedtime alcohol/chocolate, and relieve abdominal compression.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink a big glass of hot milk for midnight heartburn and prop two pillows under your head while lying flat."',
            reality: 'Milk adds volume and stimulates rebound acid secretion; bending only the neck creases the abdomen and increases reflux—elevate the whole upper torso and turn onto your left side.',
          },
          {
            myth: '"Take vinegar or strong lemon water because heartburn is caused by poor digestion."',
            reality: 'Extra acid directly burns already inflamed esophageal mucosa and intensifies retrosternal pain.',
          },
        ],
      },
      nsaid_erosion: {
        badge: 'Warning · Barrier Erosion',
        title: 'Depleted Mucus-Bicarbonate Shield · Mucosal Injury Risk',
        mechanismBrief: 'Fasted NSAIDs (ibuprofen, aspirin) inhibit COX-1 and prostaglandin E₂, thinning the mucus gel while fasting HCl (~pH 1.5) back-diffuses directly into the stomach wall.',
        symptoms: ['Gnawing or burning upper-central abdominal pain, often worse on an empty stomach', 'Nausea, loss of appetite, or dark tarry stools if mucosal bleeding develops'],
        possibleConditions: ['NSAID-induced acute erosive gastritis', 'H. pylori gastritis or early peptic ulceration'],
        temporaryActions: [
          'Stop non-essential fasted NSAIDs immediately (if pain/fever control is required, consult a clinician for safer alternatives or gastroprotection)',
          'Avoid alcohol, strong coffee, and spicy irritants; buffer fasting acid with small, gentle warm meals',
          'Monitor stool color over the next 2–3 days to ensure no black tarry stools appear',
        ],
        redFlags: ['Vomiting blood or coffee-ground material, black tarry stools (melena), sudden severe knife-like abdominal pain, or faintness signals GI bleeding/perforation—seek emergency care immediately.'],
        principleToAction: [
          {
            principle: 'NSAIDs disable COX-1 prostaglandin defense precisely when an empty stomach has maximal unbuffered HCl.',
            action: 'Always take ibuprofen or aspirin after food, avoid pairing with alcohol, and never stack multiple OTC cold/pain remedies containing hidden NSAIDs.',
          },
          {
            principle: 'Slow mucosal bleeding oxidized by gastric acid turns stool glossy tar-black (melena) before severe pain may appear.',
            action: 'Check stool color when taking anti-inflammatories and seek urgent care for unexplained black stools.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen on an empty stomach so it kicks in faster, or double up two different painkillers."',
            reality: 'Fasted NSAIDs strip mucosal prostaglandins inside a pH 1.5 acid bath, sharply raising erosion and bleeding risk; stacking NSAIDs compounds both gastric and renal toxicity.',
          },
        ],
      },
      combined_ulcer_risk: {
        badge: 'Urgent · Dual Failure',
        title: 'Concurrent Reflux & Mucosal Erosion · High Ulcer Risk',
        mechanismBrief: 'High acid load strikes simultaneously through a relaxed LES into the esophagus and through a depleted mucus barrier into bare gastric mucosa.',
        symptoms: ['Severe retrosternal burning paired with persistent gnawing epigastric pain', 'Nighttime pain or sour choking awakenings, prominent nausea, and fatigue'],
        possibleConditions: ['Severe reflux esophagitis combined with NSAID- or H. pylori-related peptic ulcer', 'High-risk acute hemorrhagic erosive gastritis'],
        temporaryActions: [
          'Immediately discontinue non-essential NSAIDs, alcohol, tobacco, and caffeine',
          'Stay upright or left-side elevated with gentle sips of water; avoid heavy meals or trying to push through pain',
          'Seek prompt gastroenterology evaluation for H. pylori testing, gastroprotective therapy, or endoscopy',
        ],
        redFlags: ['Bloody or coffee-ground emesis, black tarry stools, sudden rigid abdominal pain, dizziness, or chest pain radiating to the arm demands immediate emergency evaluation.'],
        principleToAction: [
          {
            principle: 'When mucus collapse, LES incompetence, and severe acid coincide, damaged mucosa cannot heal passively under continuous acid exposure.',
            action: 'Remove all mucosal aggressors immediately, use left-side elevation for mechanical relief, and obtain timely clinical gastroprotection.',
          },
        ],
        commonMyths: [
          {
            myth: '"Pop an ibuprofen or OTC painkiller to dull stubborn stomach pain and sleep it off."',
            reality: 'Taking NSAIDs for stomach pain masks warning pain while accelerating mucosal ulceration toward perforation or hemorrhage—a classic preventable emergency.',
          },
        ],
      },
    },
    heartStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Valves & Coronary Supply-Demand Balanced',
        mechanismBrief: 'A resting heart rate near 72 bpm preserves a generous 67% diastolic filling window while clear coronary arteries maintain ample oxygen reserve.',
        symptoms: ['Steady resting pulse (60–100 bpm) without exertional chest tightness', 'Resting upper-arm blood pressure below 120/80 mmHg'],
        possibleConditions: ['Healthy resting cardiovascular homeostasis'],
        temporaryActions: [
          'Maintain ~150 min/week of moderate aerobic exercise to strengthen pump efficiency and microvascular reserve',
          'Track blood pressure, fasting glucose, and LDL-C periodically while staying smoke-free',
        ],
        redFlags: ['New exertional chest pressure, unexplained syncope/palpitations, or repeated BP ≥ 140/90 mmHg warrants timely cardiology review.'],
        principleToAction: [
          {
            principle: 'Coronary plaques accumulate silently under years of high LDL-C, elevated blood pressure, and tobacco exposure.',
            action: 'Controlling lipids, BP, glucose, and avoiding smoke while asymptomatic delivers the highest lifelong protection.',
          },
        ],
        commonMyths: [
          {
            myth: '"A normal resting ECG and zero chest pain guarantee my coronary arteries are completely clear."',
            reality: 'Resting ECGs are frequently normal even with 50–65% coronary plaques; monitoring LDL-C, BP, and metabolic health catches risk years earlier.',
          },
        ],
      },
      tachycardia_strain: {
        badge: 'Caution · Shortened Diastole',
        title: 'Tachycardia Strain · Narrowed Coronary Window',
        mechanismBrief: 'Rapid heart rate disproportionately squeezes diastole while multiplying myocardial oxygen demand, narrowing the coronary perfusion safety margin.',
        symptoms: ['Noticeable racing or pounding heartbeat, mild breathlessness, or lightheadedness', 'Often triggered by sleep loss, excess caffeine, fever, dehydration, or stress'],
        possibleConditions: ['Sinus tachycardia (stress, caffeine, dehydration, fever, anemia, hyperthyroidism)', 'Paroxysmal supraventricular tachycardia (SVT) or new atrial fibrillation'],
        temporaryActions: [
          'Stop exertion immediately and sit or recline calmly; pause caffeine, energy drinks, and alcohol',
          'Practice slow paced breathing (4s inhale, 6s exhale) to engage vagal tone while checking pulse and blood pressure',
          'If driven by fever or fluid loss, rehydrate steadily with water or oral rehydration solution',
        ],
        redFlags: ['Sustained resting heart rate > 130–150 bpm—or any tachycardia with chest pain, fainting, cold sweats, or dyspnea—needs immediate emergency ECG evaluation.'],
        principleToAction: [
          {
            principle: 'Lowering a racing heart rate simultaneously cuts oxygen demand AND re-expands the diastolic coronary perfusion window.',
            action: 'Sit still, eliminate stimulants, breathe slowly, and log the pulse rate and duration for clinical evaluation.',
          },
        ],
        commonMyths: [
          {
            myth: '"A racing heart just means poor fitness—go jog it off to steady your rhythm."',
            reality: 'Exercising through unexplained tachycardia further compresses diastole and risks syncope or dangerous arrhythmias; rest and assess first.',
          },
        ],
      },
      hypertensive_overload: {
        badge: 'Caution · High Afterload',
        title: 'Hypertensive Overload · Elevated LV Oxygen Demand',
        mechanismBrief: 'High systolic blood pressure forces the left ventricle to eject against elevated resistance, raising HR × SBP oxygen demand and injuring arterial endothelium.',
        symptoms: ['Frequently silent early on; occasional occipital tightness, head fullness, or exertional palpitations', 'Accelerates atherosclerotic plaque buildup and ventricular stiffening over time'],
        possibleConditions: ['Uncontrolled primary hypertension or acute stress/high-sodium BP spike', 'Early hypertensive cardiac afterload'],
        temporaryActions: [
          'Sit quietly with back supported for 5 minutes and recheck upper-arm blood pressure accurately',
          'Reduce immediate physical/emotional strain, cut excess dietary salt, and prioritize sleep',
          'Never abruptly stop prescribed antihypertensives or self-double doses; bring a BP log to your clinician',
        ],
        redFlags: ['BP ≥ 180/120 mmHg accompanied by severe headache, chest pain, visual loss, slurred speech, or limb weakness is a hypertensive emergency—call EMS immediately.'],
        principleToAction: [
          {
            principle: 'Because myocardial demand scales directly with HR × SBP, steady systolic control lowers wall stress every single beat.',
            action: 'Keep a morning/evening home BP log, restrict sodium, and follow steady clinician-guided management.',
          },
        ],
        commonMyths: [
          {
            myth: '"If high blood pressure doesn’t cause dizziness, skip treatment and only take extra pills when a headache hits."',
            reality: 'Vascular and left-ventricular injury builds silently; erratic crash dosing can abruptly drop diastolic perfusion—consistent daily control protects heart and brain.',
          },
        ],
      },
      exertional_angina: {
        badge: 'Warning · Exertional Ischemia',
        title: 'Exhausted Coronary Reserve · Exertional Angina',
        mechanismBrief: 'Moderate-to-severe LAD plaque handles resting demand, but higher HR and BP during exertion push oxygen demand past the Poiseuille supply ceiling.',
        symptoms: ['Substernal squeezing, tightness, or heaviness triggered by stairs, brisk walking, heavy meals, or cold wind', 'May radiate to left shoulder/arm, jaw, or upper abdomen; typically eases within 3–5 minutes of stopping activity'],
        possibleConditions: ['Stable exertional angina (coronary artery disease)', 'Microvascular angina or severe anemia unmasking stenosis'],
        temporaryActions: [
          'Stop moving immediately and sit quietly—never try to "walk it off"; loosen tight collars and breathe calmly',
          'Only if personally prescribed nitroglycerin: confirm seated posture, adequate BP (SBP ≥ 90 mmHg), and zero PDE5-inhibitor use (e.g., sildenafil) in the past 24–48h before sublingual use',
          'If pain does not resolve within 5–10 minutes of rest—or episodes grow more frequent—treat as an urgent emergency',
        ],
        redFlags: ['Chest pressure occurring at rest, lasting > 15 minutes, or paired with cold sweats, nausea, or dyspnea demands IMMEDIATE emergency services for possible heart attack.'],
        principleToAction: [
          {
            principle: 'Exertional angina occurs when demand briefly overshoots a fixed stenosis ceiling—stopping exertion drops HR and SBP within minutes to restore balance.',
            action: 'Halt activity on the spot, shield mouth/nose from freezing air that triggers vasospasm, and arrange prompt cardiology evaluation.',
          },
        ],
        commonMyths: [
          {
            myth: '"Slapping the inner elbow hard or walking briskly will shake open a blocked coronary artery."',
            reality: 'Slapping the elbow cannot clear atherosclerotic plaque and pain-induced adrenaline spikes HR and BP, worsening ischemia or triggering plaque rupture.',
          },
          {
            myth: '"Always take nitroglycerin right away for any chest pain without checking blood pressure or other meds."',
            reality: 'Nitroglycerin lowers blood pressure sharply; taking it during hypotension, right-ventricular MI, or after PDE5 inhibitors can trigger life-threatening shock.',
          },
        ],
      },
      acute_ischemia: {
        badge: 'Urgent · Acute Ischemia',
        title: 'Critical Coronary Occlusion · Acute MI Alert',
        mechanismBrief: 'Severe stenosis or plaque rupture with thrombosis collapses coronary supply below resting demand, putting downstream myocardium at immediate risk of necrosis and ventricular fibrillation.',
        symptoms: ['Severe, persistent substernal crushing pressure, tightness, or sense of doom (> 15 minutes, unrelieved by rest)', 'Cold drenching sweats, pallor, nausea/vomiting, dyspnea; may present atypically as jaw, back, or epigastric pain'],
        possibleConditions: ['Acute myocardial infarction (STEMI / NSTEMI)', 'Acute coronary syndrome (ACS) / unstable angina'],
        temporaryActions: [
          'Call emergency medical services immediately and state "suspected heart attack"—NEVER walk, bike, or drive yourself to the hospital',
          'Keep the person completely still in a comfortable semi-seated or lying position to minimize oxygen demand; unlock the front door for paramedics',
          'Do not blindly stack nitroglycerin without BP checks or force fluids; monitor breathing and begin CPR + AED immediately if cardiac arrest occurs',
        ],
        redFlags: ['Time is myocardium: chest pain with sweating lasting > 15 minutes requires immediate EMS transport with defibrillation capability to a PCI-capable chest-pain center.'],
        principleToAction: [
          {
            principle: 'Minutes of total occlusion cause irreversible myocardial necrosis and high early risk of sudden ventricular fibrillation—EMS defibrillators and cath-lab pre-activation save lives.',
            action: 'Absolute rest to minimize demand + immediate EMS call; never wait until morning or drive yourself.',
          },
        ],
        commonMyths: [
          {
            myth: '"Wait until morning to see if nighttime chest pain and cold sweats pass, or drive yourself to save time."',
            reality: 'Early ventricular fibrillation can cause sudden collapse behind the wheel, and waiting hours permanently kills rescuable heart muscle—always call EMS immediately.',
          },
        ],
      },
    },
    skinStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Set Point & Cutaneous Thermal Balance Steady',
        mechanismBrief: 'Core temperature matches the 37.0°C hypothalamic set point; moderate dermal perfusion balances resting metabolism against dry and insensible evaporative loss.',
        symptoms: ['Core temperature 36.2–37.2°C, comfortable skin warmth without chills or heavy sweating', 'Clear alertness and steady energy'],
        possibleConditions: ['Healthy thermoregulatory homeostasis'],
        temporaryActions: [
          'Dress in breathable layers matched to ambient temperature and humidity',
          'Hydrate proactively before thirst during warm-weather activity',
        ],
        redFlags: ['Unexplained fever lasting > 3 days or sudden overheating with confusion after heat exposure warrants prompt medical care.'],
        principleToAction: [
          {
            principle: 'Skin perfusion and sweat vaporization provide the vast majority of heat shedding, so breathable fabric directly protects cooling margin.',
            action: 'Choose loose, breathable clothing in humid heat and sip fluids ahead of thirst.',
          },
        ],
        commonMyths: [
          {
            myth: '"Normal body temperature must be exactly 37.0°C; 37.2°C already means a fever."',
            reality: 'Healthy temperature naturally fluctuates between 36.0 and 37.3°C across the day (higher in late afternoon and after meals).',
          },
        ],
      },
      fever_rising_chill: {
        badge: 'Fever · Rising Chills',
        title: 'Elevated Set Point · Vasoconstriction & Shivering',
        mechanismBrief: 'Infection pyrogens raised the hypothalamic set point near 39°C while core temperature lags behind—triggering skin vasoconstriction, pale cold extremities, goosebumps, and shivering heat production.',
        symptoms: ['Pronounced chills, shivering, goosebumps, and cold hands/feet while thermometer readings climb rapidly', 'Body aches, fatigue, or headache'],
        possibleConditions: ['Early viral or bacterial infection (influenza, pneumonia, gastroenteritis, UTI)', 'Transient post-vaccination febrile response'],
        temporaryActions: [
          'Use a light comfort blanket and warm fluids to ease exhausting shivering, but never bundle tightly under heavy duvets',
          'Track temperature and alertness; if ≥ 38.5°C with marked discomfort, standard single-ingredient antipyretics (acetaminophen or ibuprofen per label/clinician) reset the hypothalamic set point downward',
          'Avoid icy baths or alcohol rubs during chills—cold skin signals trigger even stronger shivering and vasoconstriction',
        ],
        redFlags: ['Persistent fever > 39.5°C, stiff neck, severe headache/vomiting, rapid breathing, lethargy, non-blanching rash, or any fever in infants < 3 months demands urgent care.'],
        principleToAction: [
          {
            principle: 'Cold hands during chills mean core temperature is chasing a raised 39°C set point—resetting the hypothalamic thermostat with fluids/appropriate antipyretics addresses the true driver.',
            action: 'Keep comfort layers light during chills, then promptly uncover once skin flushes and sweating begins.',
          },
        ],
        commonMyths: [
          {
            myth: '"Pile on heavy blankets to ‘sweat out’ a fever during chills."',
            reality: 'Heavy bundling cannot lower the hypothalamic set point; it traps heat and pushes core temperature dangerously past 40°C, risking febrile seizures or overheating injury.',
          },
          {
            myth: '"Rubbing the body with rubbing alcohol or liquor cools a fever fastest."',
            reality: 'Alcohol absorbs through skin and lungs causing dangerous toxicity (especially in children) while triggering intense vasoconstriction and rebound shivering.',
          },
        ],
      },
      fever_defervescence: {
        badge: 'Fever · Defervescence',
        title: 'Set Point Dropping · Vasodilation & Sweating',
        mechanismBrief: 'The hypothalamic set point has dropped back toward normal while core temperature remains elevated—opening dermal capillaries wide and activating sweat glands to dump excess heat.',
        symptoms: ['Warm flushed skin, warm extremities, and brisk sweating', 'Gradually falling temperature with easing aches'],
        possibleConditions: ['Antipyretic onset or natural fever resolution phase'],
        temporaryActions: [
          'Remove heavy blankets immediately, keep the room comfortable (~24–26°C) with gentle airflow so sweat evaporates efficiently',
          'Wipe face, neck, and armpits with a lukewarm damp cloth and change into dry breathable clothing',
          'Replace lost sweat fluids and electrolytes steadily with water or oral rehydration solution (ORS)',
        ],
        redFlags: ['Dizziness on standing from severe sweat loss, minimal urine, or fever recurring beyond 3 days warrants medical assessment.'],
        principleToAction: [
          {
            principle: 'Defervescence relies on unobstructed skin airflow to evaporate sweat and radiate vascular heat.',
            action: 'Uncover promptly, keep skin dry and airy, and replenish water and salts lost in sweat.',
          },
        ],
        commonMyths: [
          {
            myth: '"Never turn on AC or uncover during a fever break because any breeze causes chronic illness."',
            reality: 'Stuffy overheated rooms stall evaporation; a comfortable 24–26°C room without cold drafts blowing directly onto wet skin makes fever recovery safer.',
          },
        ],
      },
      heat_exhaustion: {
        badge: 'Warning · Heat Overload',
        title: 'Blocked Evaporative Cooling · Heat Exhaustion',
        mechanismBrief: 'Set point stays normal (37.0°C), yet high air temperature cuts dry heat loss while high humidity cripples sweat evaporation—causing profuse ineffective sweating and fluid depletion.',
        symptoms: ['Heavy drenching sweat without relief, flushed or pale clammy skin', 'Dizziness, thirst, weakness, nausea, headache, or calf muscle cramps'],
        possibleConditions: ['Heat exhaustion / early heat illness', 'Strenuous outdoor work or exercise in hot-humid weather'],
        temporaryActions: [
          'Stop activity immediately, move to air conditioning or shade, and loosen tight clothing',
          'Restart evaporative cooling actively: apply cool wet cloths to neck, armpits, and groin while fanning continuously',
          'If fully alert, sip cool electrolyte water or ORS steadily—avoid alcohol and heavy caffeine',
        ],
        redFlags: ['If symptoms fail to improve within 30 minutes, core temp climbs ≥ 39.5°C, or confusion/slurred speech appears, treat immediately as life-threatening heatstroke.'],
        principleToAction: [
          {
            principle: 'When humid air blocks sweat vaporization, dripping sweat dehydrates you without cooling—lowering surrounding humidity and adding airflow restores evaporation immediately.',
            action: 'Move to AC/shade + spray cool water with continuous fanning + sip electrolyte fluids.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen or acetaminophen to bring down a 39°C temperature caused by heat exhaustion."',
            reality: 'In heat illness the hypothalamic set point is already 37.0°C—antipyretics cannot cool heatstroke and NSAIDs risk acute kidney injury during dehydration.',
          },
        ],
      },
      heatstroke_alert: {
        badge: 'Urgent · Heatstroke',
        title: 'Evaporative Collapse · Core Hyperthermia Emergency',
        mechanismBrief: 'Despite a normal 37.0°C set point, extreme heat and humidity overwhelm both dry and evaporative cooling, driving core temperature past 40°C toward brain and multi-organ injury.',
        symptoms: ['Core temperature ≥ 40°C with hot skin (exertional heatstroke patients often STILL sweat heavily!)', 'Defining red flag: CNS dysfunction—confusion, slurred speech, agitation, seizures, or collapse'],
        possibleConditions: ['Exertional or classic heatstroke (medical emergency)'],
        temporaryActions: [
          'Call emergency medical services immediately AND follow the golden rule: "Cool First, Transport Second"',
          'Remove excess clothing and cool aggressively at once: cold-water immersion (protecting airway) or continuous cold-water dousing + ice packs on neck/armpits/groin + strong fanning to drop core temp below 39°C within 30 minutes',
          'If confused, vomiting, or unconscious, NEVER force oral water or fever pills—place on side to protect airway until EMS arrives',
        ],
        redFlags: ['High body heat plus ANY altered mental status, seizure, or collapse is a true life-threatening emergency—every minute above 40.5°C compounds organ injury.'],
        principleToAction: [
          {
            principle: 'Heatstroke is pure thermodynamic overload where antipyretics fail completely; only rapid conductive/evaporative physical heat extraction saves brain and organs.',
            action: 'Start aggressive cold-water cooling on the spot while calling EMS—never wait passively or give ibuprofen.',
          },
        ],
        commonMyths: [
          {
            myth: '"If the person is still sweating, it can’t be heatstroke—just give them ibuprofen and let them rest."',
            reality: 'Exertional heatstroke victims frequently sweat profusely while core temp exceeds 40°C; any confusion or collapse in heat demands immediate cold-water cooling and EMS, never fever pills.',
          },
        ],
      },
      hypothermia_risk: {
        badge: 'Warning · Hypothermia',
        title: 'Core Temp < 36°C · Cold Loss Outpacing Heat Generation',
        mechanismBrief: 'Cold or wet heat loss has outstripped vasoconstriction and shivering thermogenesis, slowing cellular metabolism and neurological conduction.',
        symptoms: ['Intense shivering, pale cold skin or bluish lips, clumsy stiff fingers', 'Warning progression: shivering paradoxically stops, slurred speech, confusion, or severe drowsiness'],
        possibleConditions: ['Cold/wet environmental exposure', 'Impaired thermogenesis in older adults, hypoglycemia, or alcohol exposure in cold'],
        temporaryActions: [
          'Move out of wind and cold immediately, strip wet clothing, and insulate the head, neck, and core trunk with dry layers',
          'Rewarm gently and progressively (blankets, insulated warm packs over chest/armpits); if fully awake, offer sips of warm sweet drinks',
          'Avoid hot-water limb immersion, vigorous skin rubbing, or alcohol',
        ],
        redFlags: ['Stopped shivering, confusion, slurred speech, or core temp < 35°C signals severe hypothermia—handle gently to avoid triggering arrhythmia and call emergency services immediately.'],
        principleToAction: [
          {
            principle: 'Wet fabric conducts heat > 20× faster than dry air, and alcohol dilates skin vessels to dump remaining core warmth.',
            action: 'Remove wet layers, insulate the core trunk first, sip warm sugary fluids if alert, and never drink alcohol to warm up.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink strong liquor to warm up fast, and plunge freezing hands and feet into hot water."',
            reality: 'Alcohol accelerates core heat loss despite a brief warm flush, and immersing cold limbs in hot water shunts icy peripheral blood straight to the heart, risking lethal afterdrop and arrhythmia.',
          },
        ],
      },
    },
    earStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Clear Semicircular Canals · Vestibular Balance Steady',
        mechanismBrief: 'Otolith crystals remain anchored on the utricular macula; posterior-canal endolymph stays debris-free so the cupula deflects only during genuine head turns.',
        symptoms: ['Rolling in bed, bending down, or looking up causes zero room-spinning sensation', 'Steady gait and crisp gaze stabilization during movement'],
        possibleConditions: ['Healthy vestibular homeostasis'],
        temporaryActions: [
          'Maintain consistent sleep, adequate vitamin D/calcium status, and avoid sudden whiplash-like head jerks',
          'Sit at the bedside for 30 seconds before standing at night to support vestibular and blood-pressure adaptation',
        ],
        redFlags: ['Sudden continuous vertigo paired with slurred speech, double vision, facial droop, or limb weakness requires immediate emergency stroke evaluation.'],
        principleToAction: [
          {
            principle: 'Otoliths are calcium carbonate microcrystals bonded to a gelatinous membrane whose stability benefits from bone health and rest.',
            action: 'Healthy sleep, vitamin D adequacy, and head-injury prevention reduce recurrent otolith detachment.',
          },
        ],
        commonMyths: [
          {
            myth: '"Every episode of spinning vertigo comes from poor brain circulation or cervical spondylosis needing IV drips."',
            reality: 'Brief position-triggered spinning is most often inner-ear BPPV—a mechanical crystal displacement resolved in minutes by targeted repositioning rather than blood-thinning drips.',
          },
        ],
      },
      otolith_dislodged_rest: {
        badge: 'Caution · Canal At Rest',
        title: 'Dislodged Canal Otoliths · Quiet While Head Is Still',
        mechanismBrief: 'Detached crystals sit at the bottom of the posterior canal without moving endolymph while the head stays upright and still, keeping the cupula neutral.',
        symptoms: ['Minimal or zero spinning while seated still, sometimes mild floating unease', 'Abrupt lying back, rolling over, or looking up sharply re-triggers spinning'],
        possibleConditions: ['Posterior-canal BPPV between positional attacks'],
        temporaryActions: [
          'Move slowly when lying down or turning until evaluated; avoid ladders, heights, or driving during active flares',
          'Sleep slightly propped up and avoid rolling onto the provocative ear side temporarily',
          'Schedule an ENT or neurology vestibular exam (Dix-Hallpike test) to confirm the side and perform targeted Epley repositioning',
        ],
        redFlags: ['Vertigo persisting continuously at rest for hours—or accompanied by hearing loss, severe headache, double vision, slurred speech, or inability to walk—is NOT simple BPPV; seek urgent care.'],
        principleToAction: [
          {
            principle: 'Crystals bend the cupula only while actively sliding through the canal—holding the head steady halts endolymph drag.',
            action: 'Move calmly to avoid falls until a clinician confirms the affected side and clears the canal with Epley positioning.',
          },
        ],
        commonMyths: [
          {
            myth: '"Shake your head vigorously left and right at home to fling the crystals back into place."',
            reality: 'Random vigorous shaking without knowing left vs right ear or which canal is involved can push crystals into harder-to-treat canals or strain cervical arteries.',
          },
        ],
      },
      bppv_acute_attack: {
        badge: 'Warning · Positional Vertigo',
        title: 'Gravity-Driven Stone Slide · Acute BPPV Attack',
        mechanismBrief: 'Reclining or rolling quickly sends detached crystals plunging down the posterior canal, dragging endolymph and bending the cupula to trigger intense false spinning.',
        symptoms: ['Sudden room-spinning vertigo starting 2–5 seconds after rolling in bed or lying back, often with nausea', 'Hallmark: subsides spontaneously within 20–45 seconds (< 60s) once the head stays still, without limb weakness or slurred speech'],
        possibleConditions: ['Benign Paroxysmal Positional Vertigo (acute PC-BPPV attack)', 'Essential differential: posterior-circulation stroke (central vertigo) and vestibular neuritis'],
        temporaryActions: [
          'Brace securely on the bed or chair, fix gaze or close eyes, and hold your head completely motionless for 60 seconds while crystals settle',
          'Run the "BE FAST" stroke red-flag check immediately: Balance inability to stand (B), Eyes double vision/loss (E), Face droop (F), Arm/leg weakness (A), Speech slurring (S) -> call EMS immediately (T)!',
          'If BE FAST is completely clear and spinning resolves in < 60s, arrange assisted ENT/neurology visit for Dix-Hallpike confirmation and Epley repositioning',
        ],
        redFlags: ['[BE FAST STROKE SCREEN] Continuous unremitting vertigo lasting hours, OR any double vision, slurred speech, choking, facial droop, limb numbness/weakness, inability to sit upright, or severe occipital headache demands IMMEDIATE emergency services!'],
        principleToAction: [
          {
            principle: 'Crystals settle at the canal trough within 30–45 seconds; panicking and thrashing your head repeatedly re-sloshes the cupula.',
            action: 'Freeze head posture safely for 1 minute, screen BE FAST to rule out stroke, then pursue targeted mechanical repositioning.',
          },
          {
            principle: 'IV blood-thinning or vasodilator infusions cannot dissolve inorganic calcium carbonate crystals inside the membranous labyrinth.',
            action: 'Skip unindicated IV drips and go straight for side-confirmed Epley repositioning—the guideline first-line treatment.',
          },
        ],
        commonMyths: [
          {
            myth: '"Get a few days of blood-thinning or circulation-boosting IV infusions to dissolve inner-ear stones."',
            reality: 'IV infusions cannot dissolve calcium carbonate otoconia and delay effective mechanical repositioning—while if the real cause is a brainstem stroke, unindicated clinic drips waste the thrombolysis window.',
          },
          {
            myth: '"Assume all sudden vertigo with nausea is harmless ear stones and wait it out in bed."',
            reality: 'Cerebellar or brainstem strokes frequently mimic vertigo; continuous hours-long spinning, double vision, slurred speech, or truncal ataxia requires emergency stroke imaging immediately.',
          },
        ],
      },
      epley_maneuver_active: {
        badge: 'Repositioning · Gravity Guide',
        title: 'Epley Maneuver In Progress · Advancing Crystals',
        mechanismBrief: 'Sequential timed head turns roll the otolith cluster up and over the posterior canal arc toward the common crus; brief, diminishing dizziness at each step confirms crystals are moving properly.',
        symptoms: ['Brief, progressively milder spinning for 10–30 seconds after turning into stages ①–③', 'Calms smoothly as crystals settle during each 30–60s hold'],
        possibleConditions: ['Guided Epley canalith repositioning for PC-BPPV'],
        temporaryActions: [
          'Hold every position steadily for 30–60 seconds (at least 15 seconds past when brief dizziness fades) so crystals clear each bend completely',
          'Confirm affected side via clinical evaluation first; halt immediately if neck pain, visual dimming, or limb numbness occurs',
          'Patients with severe cervical spine disease, carotid stenosis, or retinal detachment should undergo modified repositioning under specialist supervision',
        ],
        redFlags: ['Stop immediately and seek emergency care if continuous unresolving vertigo, double vision, slurred speech, or severe neck pain develops during repositioning.'],
        principleToAction: [
          {
            principle: 'Microscopic crystals take 15–30 seconds to sink through viscous endolymph—rushing transitions lets them slip backward to the trough.',
            action: 'Pause patiently 30–60 seconds at each step so gravity carries the full cluster over the common crus crest.',
          },
        ],
        commonMyths: [
          {
            myth: '"Feeling brief dizziness during Epley steps means you did it wrong and must sit up immediately."',
            reality: 'Mild, shrinking vertigo in steps ①–③ is the expected physical proof that crystals are sliding forward; staying calm through the 30-second hold is what completes the reset.',
          },
        ],
      },
      epley_cleared: {
        badge: 'Cleared · Reset Complete',
        title: 'Otoliths Returned to Utricle · Vertigo Resolved',
        mechanismBrief: 'Slowly sitting upright in Stage ④ drops the crystals out of the common crus back into the wide utricle (for gradual absorption), restoring a neutral cupula and eliminating positional spinning.',
        symptoms: ['Positional room-spinning resolved; mild non-spinning lightheadedness or "floating" (residual dizziness) may linger briefly for 1–2 days', 'Balanced head turns and steady gait returning'],
        possibleConditions: ['Successful BPPV canalith repositioning'],
        temporaryActions: [
          'Sit calmly on the bed edge for 2–3 minutes before standing to prevent transient unsteadiness, and avoid sudden vigorous head jerks the rest of the day',
          'Gentle everyday walking helps central vestibular recalibration if mild non-spinning floating lingers for a day or two',
          'Follow up for a repeat check if classic brief bed-roll spinning returns in the coming days',
        ],
        redFlags: ['Seek prompt medical review if new continuous vertigo, double vision, sudden hearing drop, or persistent sideways veering develops after repositioning.'],
        principleToAction: [
          {
            principle: 'Newly returned crystals need a brief calm interval in the utricle to settle without vigorous head jolts tossing them back toward the canal opening.',
            action: 'Keep head motion smooth for the day without rigid bedrest—light upright walking speeds vestibular recovery.',
          },
        ],
        commonMyths: [
          {
            myth: '"Mild floating sensation the day after Epley means the treatment failed or left permanent brain damage."',
            reality: 'Up to one-third of successfully cleared BPPV patients feel mild non-spinning residual dizziness for 1–3 days while the brain recalibrates; absent positional spinning, it resolves steadily.',
          },
        ],
      },
    },
    eyeStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Aqueous Inflow & Trabecular Outflow Balanced',
        mechanismBrief: 'The anterior chamber angle remains wide and unobstructed; aqueous humor drains smoothly through the trabecular meshwork, holding IOP within 10–21 mmHg.',
        symptoms: ['Crisp vision free of fogging or rainbow halos around lamps', 'Comfortable eyes without aching, redness, or unilateral headache'],
        possibleConditions: ['Healthy ocular pressure homeostasis (including wide-angle dark safety)'],
        temporaryActions: [
          'Keep soft ambient room lighting on when reading screens at night',
          'Schedule annual IOP and optic-nerve checks after age 40 or with glaucoma family history',
        ],
        redFlags: ['Sudden unilateral eye ache, blurred halos, and headache/nausea require same-night emergency ophthalmology evaluation.'],
        principleToAction: [
          {
            principle: 'Moderate room lighting keeps the pupil mid-small and stretches peripheral iris tissue neatly away from the trabecular drain.',
            action: 'Turn on a gentle bedside lamp instead of scrolling in complete darkness.',
          },
        ],
        commonMyths: [
          {
            myth: '"Only young phone addicts get acute glaucoma; older adults who rarely use phones are safe."',
            reality: 'Age-related lens thickening makes older farsighted adults the highest-risk group for shallow angles closing in dark rooms, movie theaters, or stress.',
          },
        ],
      },
      narrow_angle_watch: {
        badge: 'Caution · Narrow Angle',
        title: 'Anatomically Shallow Angle · Dark-Dilation Risk',
        mechanismBrief: 'Baseline anterior chamber angle is narrow (≤ 20°). Current lighting keeps drainage adequate, yet dark-room dilation or anticholinergic medications can abruptly seal the angle.',
        symptoms: ['Usually silent in daylight; occasional mild brow ache or eye fullness in dim rooms or cinemas', 'Borderline-high IOP (18–23 mmHg)'],
        possibleConditions: ['Primary angle-closure suspect (PACS) / hyperopia / thickening lens'],
        temporaryActions: [
          'Avoid prolonged dark-room screen scrolling or dim reading',
          'Inform clinicians/pharmacists of narrow-angle risk before using decongestants, antihistamines, or dilating drops',
          'Book an ophthalmology gonioscopy / anterior-segment OCT exam to evaluate preventive laser peripheral iridotomy (LPI)',
        ],
        redFlags: ['Evening fogging, rainbow halos around lights, or brow ache signals intermittent angle crowding—seek prompt ophthalmic exam.'],
        principleToAction: [
          {
            principle: 'When baseline angle geometry is already tight, maximal pupil dilation crowds peripheral iris folds right onto the drain.',
            action: 'Keep ambient lighting on at night, avoid unscreened dilating meds, and confirm angle status with an ophthalmologist.',
          },
        ],
        commonMyths: [
          {
            myth: '"Soothe nighttime eye ache with cooling OTC drops and go straight back to sleep in the dark."',
            reality: 'Some OTC drops mildly dilate pupils, and staying in darkness widens dilation further—risking progression into full acute angle closure.',
          },
        ],
      },
      subacute_halo_warning: {
        badge: 'Warning · Angle Crowding',
        title: 'Partial Angle Block · Elevated IOP & Halo Warning',
        mechanismBrief: 'Dark-dilated iris folds have crowded a narrow angle, slashing trabecular outflow and driving IOP to 25–37 mmHg with early corneal edema.',
        symptoms: ['Rainbow-colored halos around light bulbs paired with foggy or hazy vision', 'Dull aching around the eye socket, brow, or temple'],
        possibleConditions: ['Subacute / intermittent angle-closure attack (warning before full crisis)'],
        temporaryActions: [
          'Turn on bright indoor lights immediately and stop dark-room screen use so the light reflex constricts the pupil',
          'Sit calmly, avoid gulping large volumes of water at once, and avoid unknown OTC eye drops',
          'Arrange ophthalmology IOP and angle evaluation within 24 hours even if symptoms temporarily fade',
        ],
        redFlags: ['If halos or eye ache do not ease within 20–30 minutes—or escalate into severe pain, redness, and vomiting—go to the emergency eye clinic immediately.'],
        principleToAction: [
          {
            principle: 'Bright light activates parasympathetic pupillary constriction, pulling bunched iris tissue away from the blocked drain.',
            action: 'Switch lights on immediately and get definitive ophthalmic assessment before a full attack strikes.',
          },
        ],
        commonMyths: [
          {
            myth: '"Rainbow rings around lamps just mean tired eyes—sleep it off in a dark room."',
            reality: 'Rainbow halos are a hallmark of high-IOP corneal edema; sleeping in the dark dilates the pupil further and often triggers full acute glaucoma overnight.',
          },
        ],
      },
      acute_angle_closure: {
        badge: 'Urgent · Ophthalmic Emergency',
        title: 'Complete Angle Closure · Acute Glaucoma Crisis',
        mechanismBrief: 'Dilated iris and pupillary block have sealed the drainage angle shut while aqueous continues secreting, spiking IOP past 40–65 mmHg and crushing optic nerve fibers.',
        symptoms: ['Severe aching eye pain, rock-hard eyeball, abrupt blurred vision, red eye, and rainbow halos around lights', 'Intense unilateral headache, nausea, and repeated vomiting (frequently misread as migraine or food poisoning)'],
        possibleConditions: ['Acute primary angle-closure glaucoma (true sight-threatening emergency)'],
        temporaryActions: [
          'Go IMMEDIATELY to a 24-hour emergency eye department—do NOT wait until morning or mask pain with analgesics',
          'Keep ambient lighting bright on the way (do not cover/patch the eye in darkness) and avoid gulping large amounts of water',
          'Tell ER triage explicitly about eye pain, blurred vision, and halos so nausea/vomiting is not misrouted to GI care',
        ],
        redFlags: ['Extreme IOP can inflict permanent optic-nerve blindness within hours—time is sight; immediate medical IOP lowering is essential.'],
        principleToAction: [
          {
            principle: 'Painkillers and antiemetics lower IOP by 0 mmHg; only emergency ophthalmic miotics, aqueous suppressants, and osmotic therapy reopen drainage before irreversible nerve death.',
            action: 'Head straight to emergency ophthalmology tonight and report both eye pain and nausea.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take a painkiller for midnight headache, nausea, and blurry eye and check it tomorrow morning."',
            reality: 'Vagal reflexes from acute glaucoma mimic migraine or stomach flu; delaying overnight can cost permanent vision in that eye.',
          },
        ],
      },
    },
    liverStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Hepatic Lobule Detox & GSH Shield Balanced',
        mechanismBrief: 'Zone 3 glutathione (GSH) reserves stay abundant with no acetaldehyde accumulation or toxic NAPQI spillover.',
        symptoms: ['Steady energy and digestion with no alcohol flushing, nausea, or right-upper abdominal tenderness'],
        possibleConditions: ['Healthy hepatic metabolic homeostasis'],
        temporaryActions: [
          'Always verify total 24-hour acetaminophen/paracetamol across all OTC cold and pain remedies (stay ≤ 3000–4000 mg/day)',
          'Avoid alcohol while taking acetaminophen and maintain regular meals to support GSH reserves',
        ],
        redFlags: ['After any suspected acetaminophen overdose, go to the ER immediately with pill bottles even if you feel totally fine during the first 24 hours.'],
        principleToAction: [
          {
            principle: 'Most acute drug-induced liver failure stems from accidental multi-symptom cold-med stacking or pairing with alcohol—100% preventable.',
            action: 'Read active ingredients on every fever/cold remedy and never mix alcohol with acetaminophen.',
          },
        ],
        commonMyths: [
          {
            myth: '"Combining an herbal/OTC cold pack with Tylenol is harmless because they are different brands."',
            reality: 'Many combination cold, sinus, and flu remedies hide full doses of acetaminophen inside—stacking brands silently doubles or triples the toxic dose.',
          },
        ],
      },
      aldh2_flush_toxicity: {
        badge: 'Warning · Acetaldehyde Surge',
        title: 'ALDH2 Deficiency Drinking · Toxic Acetaldehyde Flush',
        mechanismBrief: 'Ethanol converts rapidly to carcinogenic acetaldehyde while deficient ALDH2 blocks clearance—causing intense facial flushing, rapid pulse, and cellular DNA stress.',
        symptoms: ['Pronounced facial/neck redness and warmth, pounding heartbeat (tachycardia), throbbing headache, or nausea after modest alcohol'],
        possibleConditions: ['Inherited ALDH2*2 alcohol intolerance ("Asian flush")'],
        temporaryActions: [
          'Stop drinking immediately, hydrate steadily with plain water, and rest seated while heart rate settles',
          'NEVER take acetaminophen/Tylenol for a post-drinking headache (alcohol + acetaminophen sharply amplifies liver toxicity)',
          'Seek medical care if severe vomiting, chest tightness, or breathing trouble develops',
        ],
        redFlags: ['Persistent chest pain, severe dyspnea, or bloody vomiting after alcohol requires urgent care; chronic drinking despite flushing multiplies esophageal cancer risk.'],
        principleToAction: [
          {
            principle: 'Alcohol flushing signals genetic accumulation of Group-1 carcinogen acetaldehyde—drinking repeatedly cannot create the missing enzyme.',
            action: 'Decline alcohol confidently and never treat alcohol headaches with acetaminophen.',
          },
        ],
        commonMyths: [
          {
            myth: '"Turning red when drinking means strong circulation—just keep drinking to build tolerance."',
            reality: 'Flushing proves ALDH2 deficiency and toxic acetaldehyde buildup; forcing "tolerance" only dulls warning symptoms while escalating cancer and liver risks.',
          },
        ],
      },
      gsh_depleting: {
        badge: 'Warning · GSH Running Low',
        title: 'Zone 3 Glutathione Depleting · Approaching Toxicity Cliff',
        mechanismBrief: 'High acetaminophen load paired with alcohol (CYP2E1 induction) or prolonged fasting is rapidly draining Zone 3 GSH—leaving little margin before NAPQI attacks liver cells.',
        symptoms: ['Deceptively quiet early on: often painless, with at most mild nausea, fatigue, or dull upper-abdominal unease'],
        possibleConditions: ['Borderline acetaminophen overdose / alcohol-drug hepatic metabolic strain'],
        temporaryActions: [
          'Add up exact total acetaminophen milligrams taken over the past 24 hours across ALL medications and stop every acetaminophen product and alcohol immediately',
          'If single intake ≥ 4–6 g (or > 4 g/24h with alcohol or fasting), bring all medication boxes straight to the ER for blood-level testing—do not wait for symptoms',
          'Eat gentle carbohydrate/protein nourishment if awake and not vomiting',
        ],
        redFlags: ['Acetaminophen toxicity stays silent during the first 24 hours while liver injury builds—early ER assessment within 8 hours maximizes NAC antidote protection.'],
        principleToAction: [
          {
            principle: 'Before GSH collapses completely, stopping all triggers and receiving timely medical N-acetylcysteine (NAC) when indicated can fully prevent liver failure.',
            action: 'Tally 24h milligrams honestly, stop drug/alcohol exposure, and seek prompt ER evaluation if over the ceiling.',
          },
        ],
        commonMyths: [
          {
            myth: '"I drank after taking multiple cold meds yesterday, but my liver doesn’t hurt today so I’m fine."',
            reality: 'Acetaminophen liver injury rarely hurts on Day 1—transaminases and jaundice surge on Days 2–3 when the optimal antidote window is already closing.',
          },
        ],
      },
      acute_liver_injury: {
        badge: 'Urgent · Acute Liver Injury',
        title: 'GSH Shield Exhausted · High Zone 3 Necrosis Risk',
        mechanismBrief: 'Glutathione has dropped below protective levels, allowing CYP2E1-generated NAPQI to bind Zone 3 mitochondrial proteins and trigger acute centrilobular hepatocyte necrosis.',
        symptoms: ['Early (0–24h): nausea, vomiting, sweating, malaise (easily mistaken for worsening flu)', 'Later (24–72h): right-upper abdominal tenderness, yellow eyes/skin (jaundice), dark tea-colored urine, bruising, or confusion'],
        possibleConditions: ['Acetaminophen-induced acute hepatotoxicity / acute liver failure risk'],
        temporaryActions: [
          'Go to the Emergency Department IMMEDIATELY—bring every medication box/packet and report exact times, doses, and alcohol intake',
          'Hospital clinicians can administer the specific antidote N-acetylcysteine (NAC) to restore hepatic GSH—earliest treatment gives the best survival outcome',
          'Take ZERO additional pain/cold medicines, herbal "detox" remedies, or alcohol',
        ],
        redFlags: ['Suspected overdose or drug+alcohol stacking with vomiting, right-upper pain, jaundice, or drowsiness is a life-threatening emergency requiring immediate ER care.'],
        principleToAction: [
          {
            principle: 'N-acetylcysteine (NAC) directly replenishes glutathione to disarm NAPQI—making rapid ER arrival the single most decisive life-saving action.',
            action: 'Head to the ER immediately with all medication labels; never try home hydration or sweating it out.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drink lots of honey water and sleep off an accidental overdose of fever medication."',
            reality: 'Water cannot replace depleted hepatic glutathione; waiting 24–48 hours risks fatal fulminant liver failure—immediate ER NAC evaluation saves lives.',
          },
        ],
      },
    },
    brainStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Rigid Vault Volume & Intracranial Pressure Steady',
        mechanismBrief: 'No intracranial mass effect; CSF buffer remains full (100%), holding ICP at 7–15 mmHg with strong cerebral perfusion and centered midline.',
        symptoms: ['Clear alertness, coherent speech, no severe headache or projectile vomiting', 'Equal round pupils reacting briskly to light'],
        possibleConditions: ['Healthy intracranial pressure homeostasis'],
        temporaryActions: [
          'Wear properly buckled certified helmets when cycling, scootering, or working at height',
          'Monitor older adults or anyone on blood thinners (warfarin, aspirin, DOACs) closely after even minor head bumps',
        ],
        redFlags: ['Any loss of consciousness, amnesia, repeated vomiting, worsening headache, or drowsiness after a head impact requires urgent head CT evaluation.'],
        principleToAction: [
          {
            principle: 'The temporal bone is thin right over the middle meningeal artery—helmets absorb impact energy before arterial tearing can start.',
            action: 'Protect the head during wheeled sports and follow the 24–48h watch rule after any bump.',
          },
        ],
        commonMyths: [
          {
            myth: '"No scalp bleeding and no knockout means the brain inside cannot possibly be injured."',
            reality: 'Classic epidural hematomas often leave the scalp unbroken while an artery bleeds silently inside the rigid skull.',
          },
        ],
      },
      lucid_interval_trap: {
        badge: 'High Caution · Lucid Interval',
        title: 'CSF Buffering Active · Deceptive "Lucid Interval" Trap',
        mechanismBrief: 'An early 15–45 mL bleed is being masked by CSF shifting out into the spinal canal, holding ICP near 12–18 mmHg—the person appears alert while buffer space quietly empties.',
        symptoms: ['Brief initial stun followed by full alertness ("I feel fine, just want to nap")', 'Subtle early warning signs: steadily building headache, mild nausea, irritability, or unusual sleepiness'],
        possibleConditions: ['Early compensated acute epidural hematoma / post-head-trauma watch window'],
        temporaryActions: [
          'Golden rule: NEVER leave someone alone behind a locked door for 24–48 hours after a head impact—wake and check coherent conversation every 2 hours',
          'Seek prompt emergency head CT if there was ANY brief blackout, memory gap, blood-thinner use, vomiting, or worsening headache',
          'Avoid sedatives, alcohol, or heavy painkillers that mask drowsiness and headache alarms',
        ],
        redFlags: ['Returning drowsiness, inability to wake easily, repeated vomiting, slurred speech, limb weakness, or unequal pupils demands IMMEDIATE 911/EMS emergency response!'],
        principleToAction: [
          {
            principle: 'The lucid interval is the precious window while CSF still buffers pressure—catching a bleed on CT now leads to dramatically better survival than waiting for collapse.',
            action: 'Maintain 24–48h supervised observation and go for an urgent head CT at the slightest worsening sign.',
          },
        ],
        commonMyths: [
          {
            myth: '"They’re awake and talking right after hitting their head—let them sleep undisturbed all night."',
            reality: 'The classic epidural tragedy is "hit head → talked normally → never woke up." Supervised checks and timely CT catch the bleed before the exponential ICP cliff.',
          },
        ],
      },
      icp_rising: {
        badge: 'Warning · ICP Climbing Cliff',
        title: 'CSF Buffer Exhausted · Rising ICP & Midline Shift',
        mechanismBrief: 'Beyond ~48 mL, CSF compensation fails and ICP climbs steeply (> 21 mmHg), dropping cerebral perfusion pressure and pushing the brain midline laterally.',
        symptoms: ['Severe escalating bursting headache and repeated projectile vomiting', 'Marked drowsiness, confusion, blurred vision, or progressive weakness on one side of the body'],
        possibleConditions: ['Decompensating acute epidural/subdural hematoma / acute intracranial hypertension'],
        temporaryActions: [
          'Call emergency medical services immediately for rapid transport to a neurosurgery-capable trauma center',
          'Keep airway clear (if vomiting, log-roll carefully without twisting the neck if C-spine trauma is possible); if neck is safe, gently elevate head ~30°',
          'Give NOTHING by mouth (no water, food, or pain pills) and track alertness and pupil symmetry continuously',
        ],
        redFlags: ['Projectile vomiting + worsening drowsiness + severe headache means ICP has entered the exponential cliff—brainstem herniation can occur within minutes!'],
        principleToAction: [
          {
            principle: 'On the steep compliance cliff, every few extra milliliters of blood spike ICP catastrophically—only emergency hospital osmotherapy and neurosurgical evacuation can decompress the skull.',
            action: 'Call EMS immediately, protect the airway, keep NPO (nothing by mouth), and monitor consciousness.',
          },
        ],
        commonMyths: [
          {
            myth: '"Post-impact vomiting is just an upset stomach—give warm sugar water and headache pills."',
            reality: 'Projectile vomiting after head trauma is triggered by brainstem pressure, not stomach upset—oral liquids risk aspiration and delay emergency surgery.',
          },
        ],
      },
      brain_herniation_alert: {
        badge: 'Urgent · Brain Herniation',
        title: 'Critical Midline Shift & Brainstem Compression Crisis',
        mechanismBrief: 'Extreme ICP (35–70 mmHg) collapses cerebral perfusion and forces brain tissue downward against the oculomotor nerve and brainstem vital centers.',
        symptoms: ['Deep stupor or coma, one pupil noticeably dilated and unreactive to light (unequal pupils)', 'Surging BP with slow pulse and irregular breathing (Cushing triad), or rigid posturing/seizures'],
        possibleConditions: ['Uncal / tonsillar brain herniation (highest-priority neurosurgical emergency)'],
        temporaryActions: [
          'Call emergency services IMMEDIATELY and report "head trauma with coma / unequal pupils—suspected brain herniation" for urgent neurosurgical routing',
          'Keep the airway open and clear of vomit while stabilizing head/neck in neutral alignment; NEVER shake the person or pour liquids into their mouth',
          'Monitor breathing and pulse continuously; start CPR immediately if cardiac or respiratory arrest occurs',
        ],
        redFlags: ['Coma + blown unilateral pupil + irregular breathing is an immediate life-or-death countdown requiring rapid EMS airway protection and emergency neurosurgical decompression.'],
        principleToAction: [
          {
            principle: 'Mechanical compression of the brainstem can only be reversed by urgent medical ICP reduction and surgical clot evacuation—shaking or oral fluids only worsen bleeding and aspiration.',
            action: 'Call EMS instantly, keep airway clear and neck neutral, and prepare for immediate trauma handoff.',
          },
        ],
        commonMyths: [
          {
            myth: '"Shake an unconscious head-injury victim hard and pour sweet water to wake them up."',
            reality: 'Shaking worsens intracranial bleeding and cervical injury, while pouring fluids into an unconscious airway causes fatal aspiration—protect the airway and summon EMS immediately.',
          },
        ],
      },
    },
    immuneStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Resting Mast Cells · Patent Glottic Airway & Stable BP',
        mechanismBrief: 'No allergen cross-links mast-cell IgE; submucosal capillaries remain tight with zero plasma leak, vocal cords stay sleek with 100% glottic patency, and MAP holds near 92 mmHg.',
        symptoms: ['Clear voice and effortless breathing without tightness or stridor', 'Normal skin tone, stable pulse and blood pressure'],
        possibleConditions: ['Healthy resting immune homeostasis'],
        temporaryActions: [
          'If you have known severe food, drug, or venom allergies, inspect ingredient labels strictly and alert restaurants',
          'Carry two unexpired epinephrine auto-injectors and make sure companions know how to inject the outer mid-thigh',
        ],
        redFlags: ['Any hoarseness, throat tightness, stridor, breathing difficulty, dizziness, or repetitive vomiting after a potential trigger demands immediate anaphylaxis emergency action.'],
        principleToAction: [
          {
            principle: 'Severe anaphylaxis escalates by the minute—laryngeal closure can occur within 10–15 minutes before an ambulance arrives.',
            action: 'Make recognizing hoarseness/stridor red flags, carrying IM epinephrine, and calling EMS immediately an automatic reflex.',
          },
        ],
        commonMyths: [
          {
            myth: '"Last time peanuts only gave me mild hives, so my allergy will always stay mild."',
            reality: 'Future allergic reactions are unpredictable—a prior mild skin flare can escalate into fatal laryngeal edema and shock on the very next exposure.',
          },
        ],
      },
      mild_allergy: {
        badge: 'Caution · Localized Mild Allergy',
        title: 'Mild Mast Cell Release · Skin Hives & Close Watch Window',
        mechanismBrief: 'Limited histamine release increases local skin permeability while glottic patency (>65%) and MAP (>75 mmHg) remain preserved—yet rapid progression over the next 15–30 minutes must be watched closely.',
        symptoms: ['Localized itchy hives (urticaria), mild flushing, or sneezing', 'Voice stays clear with no throat tightness, wheezing, or lightheadedness'],
        possibleConditions: ['Early localized Type I allergic reaction / acute mild urticaria'],
        temporaryActions: [
          'Stop and remove the suspected trigger immediately (never “test one more bite”)',
          'Stay with someone for at least 1–2 hours actively checking voice clarity, swallowing comfort, breathing, and alertness',
          'Oral antihistamines may relieve itching under clinical guidance, but remember they do not prevent airway swelling or shock',
        ],
        redFlags: ['If hoarseness, throat tightness, noisy breathing, wheezing, severe abdominal cramps/vomiting, or dizziness appear at any moment, treat immediately as anaphylaxis!'],
        principleToAction: [
          {
            principle: 'Mast-cell mediator cascades can amplify rapidly from skin hives into airway and circulatory collapse within minutes.',
            action: 'Never take an allergy pill and go sleep alone behind a locked door—stay observed until fully stable.',
          },
        ],
        commonMyths: [
          {
            myth: '"Taking an antihistamine pill for hives completely stops any serious allergic reaction."',
            reality: 'Oral antihistamines act too slowly and only treat mild skin symptoms—they cannot stop laryngeal angioedema or distributive shock.',
          },
        ],
      },
      anaphylaxis_airway_shock: {
        badge: 'Urgent · Laryngeal Edema & Shock',
        title: 'Histamine Storm Driving Distributive Shock & Airway Closure',
        mechanismBrief: 'Massive mast-cell degranulation dilates systemic arterioles and floods loose laryngeal submucosa with leaked plasma—crashing MAP into shock while 1/r⁴ glottic narrowing threatens rapid suffocation.',
        symptoms: ['Sudden hoarseness, tight/closing throat sensation, high-pitched inspiratory stridor, barking cough, or gasping', 'Pale clammy skin, dizziness/blacking out, racing weak pulse, widespread hives, swollen lips/eyelids, or severe vomiting'],
        possibleConditions: ['Anaphylaxis / Acute Laryngeal Angioedema / Anaphylactic Shock (life-threatening emergency)'],
        temporaryActions: [
          'FIRST SECOND: Call EMS immediately and inject intramuscular epinephrine (0.3–0.5 mg adult) into the OUTER MID-THIGH right away (works straight through light clothing)!',
          'Position safely: lay flat with legs elevated to support venous return if dizzy/hypotensive (or semi-upright if severe dyspnea demands it)—NEVER force the person to stand or walk!',
          'Remove the trigger if safe (flick away bee stinger, stop infusion), keep the airway clear, repeat IM epinephrine in 5–15 min per EMS guidance if unresolved, and start CPR immediately if arrest occurs',
        ],
        redFlags: ['LIFE-THREATENING EMERGENCY: Hoarseness, throat tightness, stridor, or faintness during an allergy can turn fatal within minutes—inject outer-thigh IM epinephrine NOW and call EMS without delay!'],
        principleToAction: [
          {
            principle: 'Only epinephrine hits both α₁ (vasoconstricting vessels to restore MAP and decongest the larynx) and β₂ (relaxing bronchi and halting further mast-cell degranulation).',
            action: 'Never wait 10 minutes or rely on antihistamine pills/warm water—give IM epinephrine immediately and summon EMS.',
          },
          {
            principle: 'Standing upright during severe vasodilation empties venous return to the heart and can precipitate sudden “empty ventricle” cardiac arrest.',
            action: 'Keep the patient lying flat on site until paramedics take over—never walk them to a car.',
          },
        ],
        commonMyths: [
          {
            myth: '"My throat feels tight from allergies—let me take two antihistamines and sip warm water first to see if it settles."',
            reality: 'Dangerous delay! Oral antihistamines take 30–60 min and cannot decongest a swollen larynx, while drinking water with a swollen glottis risks choking and laryngospasm—inject IM epinephrine and call EMS immediately.',
          },
        ],
      },
      epinephrine_rescue: {
        badge: 'Reversing · Epinephrine Active',
        title: 'IM Epinephrine Reversing Shock & Edema · Guard Against Biphasic Rebound',
        mechanismBrief: 'Outer-thigh 0.3 mg IM epinephrine restores vascular tone (α₁), shrinks laryngeal edema, and opens bronchi (β₂)—but clears rapidly from blood while delayed inflammatory waves can still rebound.',
        symptoms: ['Throat tightness, stridor, and dizziness noticeably easing as voice and perfusion recover', 'Brief tremor, palpitations, or faster pulse (expected harmless pharmacologic effect of epinephrine)'],
        possibleConditions: ['Post-epinephrine anaphylaxis stabilization / Biphasic anaphylaxis observation window'],
        temporaryActions: [
          'Do NOT go home just because symptoms improved! Proceed immediately to the Emergency Department for 4–6+ hours of observation',
          'Remain lying flat or semi-reclined—do not jump upright suddenly to walk around',
          'Record the trigger, onset time, and exact epinephrine injection time/dose (hand used injectors to EMS) to guide hospital monitoring for biphasic relapse',
        ],
        redFlags: ['Any returning hoarseness, throat tightness, wheezing, hives, or lightheadedness during transport/observation signals relapse—alert clinicians immediately for repeat epinephrine!'],
        principleToAction: [
          {
            principle: 'Injected epinephrine has a short half-life of only minutes, whereas late-phase leukotrienes and cytokines can ignite a second wave of shock or airway swelling 1–12 hours later.',
            action: 'Mandatory ER observation after every epinephrine injection catches biphasic rebound before it becomes lethal.',
          },
        ],
        commonMyths: [
          {
            myth: '"The epinephrine pen worked in 5 minutes and I feel totally normal—no need to waste time at the ER."',
            reality: 'Up to 10–20% of anaphylaxis cases rebound in a potentially fatal biphasic wave once epinephrine wears off, and standing early risks collapse—always complete ER observation.',
          },
        ],
      },
    },
    airwayStates: {
      normal_breathing: {
        badge: 'Balanced · Clear Airway',
        title: 'Epiglottis Upright & Tracheal Airflow Clear',
        mechanismBrief: 'At rest the elastic epiglottis stands open above the anterior C-ringed trachea, permitting effortless laminar airflow to the lungs.',
        symptoms: ['Quiet, effortless breathing and clear voice', 'Smooth coordination between breathing and swallowing'],
        possibleConditions: ['Healthy resting ventilation'],
        temporaryActions: [
          'Chew chewy or dense foods (rice cake, steak, nuts) thoroughly and swallow before laughing or talking',
          'Quarter round, slippery foods like grapes or cherry tomatoes for toddlers and older adults with slower swallow reflexes',
        ],
        redFlags: ['Sudden inability to speak, silent throat-clutching, or bluish lips during eating requires instant recognition as complete choking.'],
        principleToAction: [
          {
            principle: 'The trachea sits directly anterior to the esophagus at the pharyngeal crossroads—timing errors during laughter or rushing cause aspiration.',
            action: 'Finish swallowing before speaking or laughing to keep the epiglottic reflex synchronized.',
          },
        ],
        commonMyths: [
          {
            myth: '"Choking asphyxia only happens to small children."',
            reality: 'The adult glottis remains narrow—large pieces of meat, sticky foods, and talking or alcohol during meals cause many fatal adult choking events.',
          },
        ],
      },
      safe_swallowing: {
        badge: 'Balanced · Swallow Shield',
        title: 'Swallow Reflex Active · Epiglottis Seals the Windpipe',
        mechanismBrief: 'Laryngeal elevation and posterior folding of the epiglottis seal the airway lid tight while adducted vocal cords protect the trachea, routing food smoothly into the esophagus.',
        symptoms: ['Brief natural 0.5–1 s breath pause during swallowing', 'Smooth food passage with zero coughing'],
        possibleConditions: ['Normal protective swallowing reflex'],
        temporaryActions: [
          'Keeping the chin slightly tucked while swallowing narrows laryngeal exposure and helps the epiglottis seal completely',
          'Avoid gulping liquids with the head tilted far back or eating while lying flat',
        ],
        redFlags: ['Frequent coughing on thin liquids or a wet, gurgly voice after swallowing warrants medical evaluation for dysphagia / silent aspiration.'],
        principleToAction: [
          {
            principle: 'A gentle chin-tuck posture brings the epiglottis closer to the laryngeal inlet and widens the esophageal opening.',
            action: 'When swallowing pills or soup, tuck your chin slightly instead of throwing your head back.',
          },
        ],
        commonMyths: [
          {
            myth: '"Tilt your head all the way back to wash down a stuck pill."',
            reality: 'Neck extension opens the airway angle and makes epiglottic closure harder—a slight chin-tuck is anatomically far safer.',
          },
        ],
      },
      partial_coughable: {
        badge: 'Caution · Partial (Loud Cough)',
        title: 'Partial Obstruction With Strong Cough · Do Not Slap or Give Water',
        mechanismBrief: 'Air still passes around the bolus, letting the person inhale and fire 65–95 cmH₂O spontaneous cough jets—far stronger and safer than external slaps.',
        symptoms: ['Loud, forceful coughing with flushed face and audible air intake between coughs', 'Alert and able to make vocal sounds despite throat distress'],
        possibleConditions: ['Partial foreign-body airway obstruction (effective cough)'],
        temporaryActions: [
          'Golden rule: NO water, NO bread/rice, NO upright back slaps, and NO blind finger sweeps!',
          'Stay directly beside the person, lean them slightly forward, and calmly encourage continued strong coughing until cleared',
          'Watch closely every second—be ready to launch Heimlich thrusts immediately if coughing turns silent',
        ],
        redFlags: ['If coughing becomes weak or silent, breathing turns high-pitched/stridorous, or lips turn blue, complete obstruction has begun—start Heimlich thrusts and call EMS immediately!'],
        principleToAction: [
          {
            principle: 'Spontaneous forceful coughing builds huge upward subglottic pressure without downward displacement, whereas upright back slaps can jar the object deeper.',
            action: 'Resist the urge to slap or hand over water—close supervision and encouraging forceful coughing is the gold-standard response.',
          },
        ],
        commonMyths: [
          {
            myth: '"They are coughing so hard—quickly slap their upright back and give them warm water!"',
            reality: 'A loud cough is your best ally proving airflow remains; giving water or slapping an upright back risks converting a self-clearing cough into fatal complete blockage.',
          },
        ],
      },
      worsened_by_water: {
        badge: 'Warning · Wedged Deeper',
        title: 'Water / Upright Slapping Wedged Bolus Deeper · Threshold Spiked',
        mechanismBrief: 'Downward fluid push and gravity drove the bolus tighter into the narrow glottis, sealing remaining air channels and raising the pressure required to dislodge it.',
        symptoms: ['Previously loud cough turns muffled or strained; wheezing or high-pitched stridor may appear', 'Rising panic, throat clutching, and shrinking air intake'],
        possibleConditions: ['Iatrogenic worsening of glottic foreign-body impaction'],
        temporaryActions: [
          'STOP giving water, food, upright slaps, or blind finger sweeps immediately!',
          'Re-check voice and cough instantly: if still coughing loudly, lean forward and encourage coughing; if silent or unable to breathe, begin Heimlich thrusts immediately and call EMS!',
        ],
        redFlags: ['Loss of voice, absent airflow, cyanosis, or fading alertness is an immediate life threat—begin Heimlich thrusts at once (or CPR if unconscious) and summon EMS!'],
        principleToAction: [
          {
            principle: 'Because the airway sits in front of the esophagus, swallowed water adds downward pressure directly onto a glottic bolus and plugs residual gaps.',
            action: 'Never wash choking food down with liquids; if silent obstruction occurs, reverse direction with upward subdiaphragmatic Heimlich thrusts.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drinking a big gulp of water or swallowing rice will flush a choking bite down."',
            reality: 'Water only helps esophageal sticking—if the bite is in the laryngeal airway, water worsens suffocation and risks aspiration.',
          },
        ],
      },
      complete_choking_alert: {
        badge: 'Urgent · Silent Choking (4-Min Window)',
        title: 'Complete Airway Seal · Silent Throat-Clutching Emergency',
        mechanismBrief: 'Zero air passes the sealed glottis so coughing fails completely; brain hypoxia escalates within ~4 minutes—immediate upward diaphragmatic compression is required.',
        symptoms: ['Universal choking sign: both hands clutching the throat in silent panic', 'Unable to speak, cough audibly, or move air; rapid cyanosis of lips and face'],
        possibleConditions: ['Complete foreign-body airway obstruction (top-priority field emergency)'],
        temporaryActions: [
          'Direct someone to call EMS immediately while stepping behind the conscious victim with one foot braced between theirs',
          'Place the thumb-side of a fist two fingers above the navel (below the breastbone), wrap your other hand around it, and deliver crisp inward-and-upward thrusts',
          'Special cases: infants <1 yr = NEVER abdominal thrusts (use 5 head-down back blows + 5 chest thrusts); late pregnancy/severe obesity = chest thrusts',
        ],
        redFlags: ['If the victim collapses unconscious, gently lower them onto a firm floor and start standard CPR immediately (30 compressions, check mouth visually before breaths—remove ONLY clearly visible objects, never sweep blindly) until EMS takes over!'],
        principleToAction: [
          {
            principle: 'Even without inhaling, the lungs trap ~2.3 L of residual air (FRC); sharp inward-upward epigastric thrusts lift the diaphragm to fire a 50–100 cmH₂O Boyle’s Law air-cannon.',
            action: 'See silent throat-clutching → deliver immediate inward-upward Heimlich thrusts without wasting a second on water or back slaps.',
          },
        ],
        commonMyths: [
          {
            myth: '"If a choking person faints, prop them upright to keep doing abdominal thrusts."',
            reality: 'Once unresponsive, lay them flat and start CPR immediately—chest compressions both generate expulsive thoracic pressure and keep oxygenated blood reaching the brain.',
          },
        ],
      },
      heimlich_expelling: {
        badge: 'Rescue Active · Air-Cannon Expulsion',
        title: 'Diaphragm Lift Spikes Subglottic Jet Past Expulsion Threshold',
        mechanismBrief: 'Upward abdominal thrust elevates the diaphragm dome, compressing residual lung volume (P₁V₁ = P₂V₂) so subglottic pressure surges past impaction resistance and pops the bolus out.',
        symptoms: ['Lodged foreign body shoots out with a burst of trapped air', 'Victim gasps, resumes coughing and speaking, and normal color returns'],
        possibleConditions: ['Successful Heimlich foreign-body expulsion'],
        temporaryActions: [
          'Help the person sit and rest once breathing resumes, clearing any visible food fragments from the mouth',
          'Have anyone who received abdominal thrusts medically evaluated afterward to rule out occult abdominal bruising or rib/xiphoid injury',
          'Seek urgent evaluation if hoarseness, stridor, chest pain, or shortness of breath persists (possible retained fragment or airway swelling)',
        ],
        redFlags: ['Persistent abdominal pain, dizziness, cold sweats, or recurring breathing difficulty after rescue requires urgent hospital assessment.'],
        principleToAction: [
          {
            principle: 'Targeting two fingers above the navel with an inward-upward vector maximizes diaphragmatic piston compression while minimizing xiphoid/rib trauma.',
            action: 'Even after successful expulsion, arrange a prompt medical check for subtle internal bruising or retained debris.',
          },
        ],
        commonMyths: [
          {
            myth: '"Once the food pops out and they can breathe, there is no need for a checkup."',
            reality: 'Forceful abdominal thrusts can occasionally bruise abdominal organs or leave small fragments deeper in the bronchi—guidelines advise post-rescue medical evaluation.',
          },
        ],
      },
    },
    veinStates: {
      normal: {
        badge: 'Balanced · Normal',
        title: 'Active Calf Pump & Competent One-Way Venous Valves',
        mechanismBrief: 'Rhythmic walking or hourly ankle pumps squeeze deep veins cleanly while bicuspid valves block reflux, keeping ankle venous pressure unloaded (~25–38 mmHg) and sinuses flushed.',
        symptoms: ['Both calves symmetrical, soft, and comfortable without throbbing tightness', 'No unilateral ankle pitting edema, redness, or localized warmth'],
        possibleConditions: ['Healthy lower-limb venous return'],
        temporaryActions: [
          'Stand and walk 2–3 minutes every hour; when seated on flights or at a desk, perform 20–30 full-range ankle pumps every hour (flex up 3 s → point down 3 s)',
          'Sip water regularly to prevent hemoconcentration in dry cabins and keep legs uncrossed so popliteal veins stay open',
        ],
        redFlags: ['If one calf ever swells suddenly with deep ache after travel, sitting, or surgery, skip massage/heat and get a leg venous ultrasound promptly.'],
        principleToAction: [
          {
            principle: 'Periodic soleus contraction + one-way valves cuts lower-leg venous pressure by ~70% and flushes clotting factors out of hypoxic valve sinuses.',
            action: 'Make "20–30 full ankle pumps/hr + hydration + uncrossed legs" your automatic travel and desk protocol.',
          },
        ],
        commonMyths: [
          {
            myth: '"Only older adults get deep vein clots—young healthy people cannot get DVT on a flight or gaming marathon."',
            reality: 'Six to eight hours of motionless sitting plus dehydration can trigger valve-sinus clots at any age ("economy-class / e-thrombosis" occurs in healthy young adults too).',
          },
        ],
      },
      venous_stasis: {
        badge: 'Caution · Venous Stasis',
        title: 'Calf Muscle Pump Stalled · Valve-Sinus Stasis Building',
        mechanismBrief: 'Prolonged sitting without ankle pumping leaves ~70–90 mmHg hydrostatic load on venous valves; sluggish flow turns sinus pockets into low-oxygen eddies.',
        symptoms: ['Heavy, tight, mildly aching calves with deeper sock marks around ankles', 'No pronounced one-sided swelling or sharp deep tenderness yet'],
        possibleConditions: ['Prolonged sitting venous stasis / early economy-class risk window'],
        temporaryActions: [
          'Break immobility right away: assuming there is NO sudden one-sided swelling or deep pain, perform 30 slow full-range ankle pumps and walk gently for 3–5 minutes',
          'Drink 200–300 mL of water immediately, uncross your legs, and loosen tight knee-creasing pants or footrest compression',
          'High-risk travelers (pregnancy, estrogen use, obesity, prior clot) should discuss medical graduated compression stockings before long flights',
        ],
        redFlags: ['If one calf already looks noticeably larger, tight, warm, or painful on deep pressure, stop exercising/massaging and get checked for DVT!'],
        principleToAction: [
          {
            principle: 'Before fibrin cross-links into an occlusive clot, rhythmic ankle pumping boosts deep venous flow 3–5× and clears valve-sinus stagnation.',
            action: 'Take one minute every hour to complete 25 full ankle pumps and hydrate.',
          },
        ],
        commonMyths: [
          {
            myth: '"Avoid drinking water on long flights so you never have to leave your seat."',
            reality: 'Dry cabin air plus skipping water thickens blood while immobility halts the calf pump—frequent water sips and restroom walks protect your veins twice over.',
          },
        ],
      },
      acute_dvt: {
        badge: 'Warning · Acute DVT Clot',
        title: 'Occlusive Deep Venous Thrombus · Unilateral Calf Swelling',
        mechanismBrief: 'A fibrin-RBC clot has propagated from the valve sinus across the deep venous lumen, raising capillary pressure and driving unilateral calf edema with a fragile proximal tail.',
        symptoms: ['One calf noticeably swollen (often ≥3 cm larger than the other), tense, aching, and slightly warm', 'Deep cramp-like calf pain that worsens when standing or flexing the foot'],
        possibleConditions: ['Acute lower-limb deep vein thrombosis (DVT)'],
        temporaryActions: [
          'ABSOLUTE CONTRAINDICATIONS: NEVER apply heat/hot foot soaks, NEVER massage or knead the calf, and do NOT run or vigorously shake the leg!',
          'Minimize leg movement, rest with the leg comfortably supported or gently elevated ~15–20 cm without compressing the calf belly',
          'Go promptly to an emergency department or vascular clinic for a noninvasive venous compression ultrasound and D-dimer evaluation',
        ],
        redFlags: ['Sudden shortness of breath, sharp pleuritic chest pain, rapid pulse, coughing blood, or lightheadedness/fainting signals pulmonary embolism—lie still and call EMS immediately!'],
        principleToAction: [
          {
            principle: 'Fresh venous clots adhere loosely inside valve pockets; heat vasodilation or massage shear can tear the clot free straight into the pulmonary arteries.',
            action: 'Zero massage, zero heat, keep the leg still, and obtain urgent venous Doppler imaging.',
          },
        ],
        commonMyths: [
          {
            myth: '"A swollen, aching calf after a long flight is just a muscle cramp—soak in hot water and massage it hard."',
            reality: 'This is one of the deadliest household mistakes: massaging an undiagnosed DVT can shear the clot directly into the lungs, causing fatal pulmonary embolism.',
          },
        ],
      },
      pe_embolism_alert: {
        badge: 'Urgent · Clot Detachment / PE Crisis',
        title: 'Massage/Heat Sheared Clot Loose · Acute Pulmonary Embolism Alert',
        mechanismBrief: 'Heat vasodilation and mechanical shear have detached a mobile thromboembolus racing through the IVC and right heart straight toward the main pulmonary arteries!',
        symptoms: ['Sudden unexplained shortness of breath, rapid shallow breathing, or sharp stabbing chest pain worse on deep breath', 'Racing heartbeat, cold sweats, blood-streaked cough, sudden dizziness/syncope, or collapse'],
        possibleConditions: ['Acute Pulmonary Embolism (PE) — top-priority cardiopulmonary emergency'],
        temporaryActions: [
          'STOP all massage, heat, and walking immediately! Have the person rest completely still (semi-upright eases breathing)—NEVER walk or drive yourself to the hospital!',
          'Call emergency services (911/120) immediately and report "suspected DVT with sudden shortness of breath / chest pain (suspected pulmonary embolism)"',
          'Loosen tight collars, keep the person calm to lower oxygen demand, and await ambulance oxygen and urgent ER transport',
        ],
        redFlags: ['Unilateral calf swelling + sudden dyspnea, chest pain, hemoptysis, or fainting is a life-or-death pulmonary embolism emergency requiring immediate EMS and CT pulmonary angiography.'],
        principleToAction: [
          {
            principle: 'An embolus lodging in the main pulmonary arteries acutely overloads the right ventricle and blocks oxygenation—exertion or further leg manipulation risks lethal arrest.',
            action: 'Stop touching the leg, rest completely still, and summon EMS immediately.',
          },
        ],
        commonMyths: [
          {
            myth: '"Feeling suddenly short of breath after massaging a swollen calf is just low blood sugar—walk outside for fresh air."',
            reality: 'Sudden breathlessness or chest pain after calf swelling/massage is classic acute PE; walking stairs or exerting yourself can trigger catastrophic arrest—stay still and call EMS.',
          },
        ],
      },
    },
    spineStates: {
      normal: {
        badge: 'Balanced · Neutral Lordosis',
        title: 'Neutral Spine · Uniform Annular Load & Active Sponge Flow',
        mechanismBrief: 'L4–L5 preserves natural lordosis so concentric annular rings share load evenly and the nucleus stays centered while periodic movement pumps fluid and glucose across cartilaginous endplates.',
        symptoms: ['Comfortable lumbar mobility without radiating glute or leg numbness', 'Easy transitions from sitting to standing without stiffness'],
        possibleConditions: ['Healthy lumbar biomechanics'],
        temporaryActions: [
          'Stand and walk 2 minutes every 40–50 minutes of desk work to cycle sponge nutrition',
          'Use gentle lumbar support while seated so you do not drift into kyphotic slouching',
          'Maintain walking, swimming, or neutral core-stability exercises (bird-dog, planks)',
        ],
        redFlags: ['Seek orthopedic/spine evaluation if radiating leg pain, numbness, or progressive foot weakness develops.'],
        principleToAction: [
          {
            principle: 'Avascular adult discs depend on alternating load and unload cycles to pump water and nutrients across the endplates.',
            action: 'Brief walking breaks every 45 minutes nourish discs better than sitting rigidly for hours.',
          },
        ],
        commonMyths: [
          {
            myth: '"Moving less preserves your discs by preventing wear and tear."',
            reality: 'Gentle cyclic motion is the disc’s nutrient pump—prolonged immobility and slouching dehydrate and weaken the annulus faster.',
          },
        ],
      },
      hip_hinge_protected: {
        badge: 'Protected · Hip-Hinge Lift',
        title: 'Heavy Load with Hip-Hinge Squat · Disc Pressure Halved, Nerve Clear',
        mechanismBrief: 'Even with a 10–25 kg load, hugging the weight close while hinging hips/knees and bracing a neutral spine eliminates anterior wedging and halves L4–L5 intradiscal pressure.',
        symptoms: ['Effort felt cleanly in glutes and quadriceps with a stable, pain-free lumbar spine', 'Zero radiating leg paresthesia or sharp posterior disc twinge'],
        possibleConditions: ['Ergonomic hip-hinge lifting biomechanics'],
        temporaryActions: [
          'Keep the load hugged close to your torso and drive straight up through your legs',
          'Pivot your feet to turn instead of twisting your lumbar spine under load',
          'Take a brief standing gentle extension pause after heavy lifts',
        ],
        redFlags: ['Even with sound form, avoid solo lifts beyond your strength limit—split heavy loads or ask for help.'],
        principleToAction: [
          {
            principle: 'Torque equals weight times horizontal lever arm; hugging a 20 kg box close cuts the lumbar lever arm more than in half.',
            action: 'Step right next to the box, hinge hips & knees, and lift vertically with your legs.',
          },
        ],
        commonMyths: [
          {
            myth: '"Squatting down hurts your knees—just bend at the waist to grab heavy boxes faster."',
            reality: 'Hips and quads are built for heavy lifting, whereas lumbar posterior annular fibers shear easily under flexed loads.',
          },
        ],
      },
      slouch_sponge_starved: {
        badge: 'Caution · Slouched & Starved',
        title: 'Slouched Lumbar Reversal · Sponge Nutrition Stalled',
        mechanismBrief: 'Sustained 20°–35° lumbar slouching without unloading holds disc pressure near 1.0–1.3 MPa, wringing the sponge dry and gently biasing the nucleus posteriorly.',
        symptoms: ['Stiff, achy lower back when first standing up from a sofa or desk', 'Dull lumbar fatigue or mild gluteal tightness'],
        possibleConditions: ['Early disc dehydration & static postural strain'],
        temporaryActions: [
          'Stand up and walk gently for 3–5 minutes to restore endplate sponge rehydration',
          'Place a small pillow behind your lower back while seated to restore neutral lordosis',
          'Perform 5–8 gentle pain-free standing back extensions',
        ],
        redFlags: ['If dull back stiffness progresses into shooting leg pain or foot numbness, get evaluated promptly.'],
        principleToAction: [
          {
            principle: 'Slouching relaxes back muscles only by dumping body weight onto stretched ligaments and anteriorly wedged discs.',
            action: 'Sit all the way back with lumbar support rather than half-reclining with an unsupported lower back.',
          },
        ],
        commonMyths: [
          {
            myth: '"Slouching deep into a soft couch gives your lower back the best rest."',
            reality: 'Unsupported sofa slouching nearly doubles standing disc pressure while continuously pushing the nucleus backward.',
          },
        ],
      },
      annular_bulge_warning: {
        badge: 'Warning · Posterolateral Bulge',
        title: 'Overloaded Posterior Annulus · Approaching Nerve Root Clearance',
        mechanismBrief: 'Marked flexion wedging plus load pushes disc pressure to 1.4–1.9 MPa, bulging the nucleus 2.8–4.4 mm posterolaterally toward the neural foramen.',
        symptoms: ['Deep lumbar ache worsened by bending forward, tying shoes, or coughing', 'Intermittent tightness or tingling into one buttock or posterior thigh'],
        possibleConditions: ['L4–L5 / L5–S1 annular bulge or early disc protrusion'],
        temporaryActions: [
          'Stop loaded forward bending, sit-ups, and aggressive toe-touch stretching immediately',
          'Rest briefly supine with knees elevated on pillows (or side-lying with a pillow between knees)',
          'Avoid forceful back cracking or aggressive manipulation; seek spine/rehab assessment',
        ],
        redFlags: ['Progressive pain shooting below the knee, numbness, or gait weakness warrants lumbar MRI evaluation.'],
        principleToAction: [
          {
            principle: 'Deep forward flexion stretches and thins the posterior annulus while driving the nucleus directly into the tear.',
            action: 'Use a hip hinge or single-knee drop for floor tasks and keep your spine neutral when coughing.',
          },
        ],
        commonMyths: [
          {
            myth: '"Stretch out a stiff, painful back with deep toe-touches and sit-ups."',
            reality: 'Loaded flexion stretches push the bulging nucleus further toward the nerve root; prioritize neutral spine support instead.',
          },
        ],
      },
      nerve_root_impingement: {
        badge: 'Urgent · Nerve Root Impingement',
        title: 'Posterolateral Disc Herniation · Acute Sciatic Nerve Root Compression',
        mechanismBrief: 'Straight-leg bending under heavy load drives L4–L5 pressure past 2.0–2.5 MPa, extruding nucleus >4.5 mm directly onto the exiting lumbar nerve root and DRG.',
        symptoms: ['Sharp, electric shooting pain or numbness radiating from glute down outer thigh into calf or foot (classic sciatica)', 'Severe pain on straight-leg raise or coughing; potential tingling or ankle dorsiflexion weakness'],
        possibleConditions: ['Acute lumbar disc herniation with radiculopathy', 'Rule out central cauda equina compression'],
        temporaryActions: [
          'Stop lifting and bending immediately; rest in a pain-relieving neutral posture (knees supported)',
          'NEVER undergo forceful high-velocity back cracking, stepping on the back, or aggressive twisting manipulation',
          'Arrange prompt orthopedic/spine assessment and MRI; go to the ER immediately for any cauda equina red flag below',
        ],
        redFlags: [
          'EMERGENCY CAUDA EQUINA RED FLAGS: Saddle/groin numbness, new inability to urinate or bowel/bladder incontinence, progressive bilateral leg weakness, or foot drop—go to the Emergency Room immediately for urgent decompression!',
        ],
        principleToAction: [
          {
            principle: 'An extruded disc fragment sitting against a compressed nerve root cannot be pushed back in manually—forceful twisting risks catastrophic central cauda equina injury.',
            action: 'Refuse aggressive back manipulation during sciatica and obtain proper spine evaluation/MRI first.',
          },
        ],
        commonMyths: [
          {
            myth: '"A strong chiropractor or masseur can crack a herniated disc straight back into place."',
            reality: 'Extruded nucleus tissue outside a torn annulus cannot be manually popped back in; violent manipulation can turn radiculopathy into emergency cauda equina paralysis.',
          },
        ],
      },
    },
    toothStates: {
      healthy_remin: {
        badge: 'Balanced · Remineralizing',
        title: 'Strong Salivary Buffering & Fluorapatite Shield Active',
        mechanismBrief: 'Consolidated meal timing keeps surface pH safely above the critical threshold for most of the day, while daily flossing and retained topical fluoride actively remineralize microscopic pores.',
        symptoms: ['Comfortable with ice water, hot soup, and chewing', 'Clean interproximal contacts with firm, non-bleeding gums'],
        possibleConditions: ['Healthy enamel remineralization balance'],
        temporaryActions: [
          'Keep sweet foods and beverages consolidated with meals, followed by plain water',
          'Floss tight contacts nightly and brush twice daily with fluoride toothpaste—spit out foam without heavy rinsing',
          'Schedule routine dental checkups every 6–12 months to catch silent interproximal spots early',
        ],
        redFlags: ['Chalky white enamel patches or floss shredding between teeth warrant an early dental checkup.'],
        principleToAction: [
          {
            principle: 'Topical fluoride converts surface hydroxyapatite into tighter fluorapatite, dropping critical demineralization pH from 5.5 toward ~4.8.',
            action: 'After brushing with fluoride toothpaste, spit out excess foam rather than rinsing vigorously with large cups of water.',
          },
          {
            principle: 'Toothbrush bristles cannot reach tight interproximal walls where hidden cavities start silently.',
            action: 'Curve dental floss in a C-shape against both walls nightly to break up acid-forming plaque.',
          },
        ],
        commonMyths: [
          {
            myth: '"Daily flossing stretches teeth apart and creates wide gaps."',
            reality: 'False! Proper flossing cleans microscopic plaque without moving teeth—untreated gum disease and proximal cavities are what actually create dark gaps.',
          },
        ],
      },
      acid_demineralization: {
        badge: 'Caution · Net Acid Demineralization',
        title: 'Repeated Acid Bath · Enamel Minerals Dissolving Faster Than Repair',
        mechanismBrief: 'Frequent sugar or acid sips hold plaque pH below the critical threshold for hours each day, outpacing salivary bicarbonate buffering and eroding interproximal enamel.',
        symptoms: ['Often completely painless early on—only subtle chalky white spots, rough surfaces, or dark shadows in tight contacts', 'Occasional fleeting twinge after very sweet foods'],
        possibleConditions: ['Early enamel demineralization (white-spot lesion)', 'Hidden interproximal or occlusal early caries'],
        temporaryActions: [
          'Stop sipping sweet or acidic drinks slowly between meals; switch to plain water and finish treats with meals',
          'Add nightly flossing and “spit, don’t rinse” fluoride toothpaste (1000–1450 ppm) to arrest early non-cavitated lesions',
          'Book a dental exam with bitewing X-rays to detect hidden interproximal cavities before they reach dentin',
        ],
        redFlags: ['Early cavities rarely hurt—do not wait for spontaneous toothache, which signals deep progression toward the pulp.'],
        principleToAction: [
          {
            principle: 'Each sip triggers another 30–40 minute Stephan pH drop; sipping frequency destroys enamel far faster than a single meal.',
            action: 'Drink plain water between meals so saliva gets long uninterrupted remineralization windows.',
          },
        ],
        commonMyths: [
          {
            myth: '"Zero-sugar soda or lemon water has no sugar, so sipping it all day is tooth-safe."',
            reality: 'Wrong! Sodas and citrus water have direct pH 2.5–3.5 acidity that dissolves enamel minerals directly (dental erosion).',
          },
        ],
      },
      dentin_hypersensitivity: {
        badge: 'Warning · Hydrodynamic Sensitivity',
        title: 'Exposed Dentin Tubules · Cold Triggers Instant Fluid Shift Pain',
        mechanismBrief: 'Breached enamel exposes thousands of open micron dentin tubules; cold water or sweet stimuli drive rapid Brännström fluid flow that tugs A-delta pulp nerves—causing brief sharp pain that stops when the trigger leaves.',
        symptoms: ['Sudden sharp “zing” when drinking ice water, breathing cold air, or eating sweets', 'Hallmark: pain stops within seconds once the cold or sweet trigger is removed, with no spontaneous night throbbing'],
        possibleConditions: ['Dentin hypersensitivity (cervical wear / acid erosion)', 'Moderate dentin caries', 'Early cracked-tooth syndrome'],
        temporaryActions: [
          'Stop aggressive horizontal scrubbing; switch to gentle Bass brushing with a soft brush and lukewarm water',
          'Use fluoride + tubule-occluding desensitizing toothpaste and avoid heavy post-brush rinsing',
          'See a dentist promptly to check whether a real dentin cavity needs a simple filling before bacteria reach the pulp',
        ],
        redFlags: ['If pain begins lingering for 30+ seconds after cold/hot removal or wakes you at night, inflammation has progressed toward pulpitis—seek prompt care.'],
        principleToAction: [
          {
            principle: 'Sealing open dentin tubule orifices stops the rapid fluid shift that tugs pulp mechanoreceptors.',
            action: 'Combine desensitizing fluoride toothpaste with timely dental fillings for any cavitated lesions.',
          },
        ],
        commonMyths: [
          {
            myth: '"Desensitizing toothpaste alone can heal a deep cavity if it dulls the cold twinge."',
            reality: 'Toothpaste cannot regrow a cavitated hole in dentin; leaving a real cavity unfilled allows silent decay straight into the pulp chamber.',
          },
        ],
      },
      acute_pulpitis: {
        badge: 'Dental Urgent · Acute Pulpitis',
        title: 'High-Pressure Enclosed Pulpitis · Nocturnal Supine Throbbing! See Dentist Promptly',
        mechanismBrief: 'Deep decay has invaded the rigid dentin-walled pulp chamber; swelling cannot expand, spiking intrapulpal pressure—especially when lying flat at night increases head venous pressure, causing relentless throbbing.',
        symptoms: ['Intense throbbing pain lingering minutes after hot or cold contact', 'Spontaneous pounding pain that dramatically worsens when lying flat at night and wakes you from sleep', 'Radiating ache toward the ear, temple, or jaw making it hard to pinpoint the exact tooth'],
        possibleConditions: ['Irreversible acute pulpitis', 'Early acute apical periodontitis (if tender to biting)'],
        temporaryActions: [
          'Seek prompt dental / endodontic care for pulp decompression and root canal therapy—this is the only definitive cure',
          'While awaiting your appointment, sleep propped upright on extra pillows to reduce head venous pressure and avoid thermal extremes',
          'If needed and medically safe, use standard OTC analgesics briefly as a bridge—never rely on antibiotics alone or wait for the nerve to die',
        ],
        redFlags: [
          'URGENT DENTAL CARE: Lingering pain after thermal triggers + severe nocturnal throbbing when lying flat = irreversible pulpitis!',
          'IMMEDIATE ER CARE: Rapid facial/jaw swelling, fever, difficulty opening your mouth, swallowing, or breathing signals dangerous fascial-space infection!',
        ],
        principleToAction: [
          {
            principle: 'Inflammation trapped inside rigid dentin cannot be decompressed by oral antibiotics or toothpaste.',
            action: 'Prompt dental opening and root canal treatment relieves pressure immediately and saves the natural tooth.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take antibiotics for a few days—if the throbbing eventually stops, the tooth healed itself."',
            reality: 'Dangerous myth! Sudden silence after days of severe throbbing usually means the pulp nerve has died (necrosis), allowing bacteria to spread out the root apex into a jawbone abscess.',
          },
        ],
      },
    },
    thyroidStates: {
      euthyroid: {
        badge: 'Balanced · Euthyroid',
        title: 'HPT Negative-Feedback Axis Balanced · Steady Metabolic Cruise',
        mechanismBrief: 'Thyroid follicles synthesize and release FT4 (12–22 pmol/L) smoothly while the pituitary holds TSH in its 0.4–4.2 mIU/L sweet spot, keeping BMR, temperature, and heart rate steady.',
        symptoms: ['Steady daytime energy, restful sleep, and comfortable thermal tolerance', 'Calm resting heart rate (~60–85 bpm) with stable weight and mood'],
        possibleConditions: ['Healthy endocrine homeostasis'],
        temporaryActions: [
          'Maintain balanced nutrition with standard iodized salt (~150 μg/day iodine)',
          'Consider baseline thyroid screening during routine checkups, pregnancy planning, or with family history',
        ],
        redFlags: ['Seek ultrasound evaluation for any rapidly growing firm neck lump, persistent hoarseness, or swallowing compression.'],
        principleToAction: [
          {
            principle: 'Colloid lumen stores weeks of thyroglobulin built from steady dietary iodine.',
            action: 'Routine iodized salt keeps synthesis stable without megadose kelp supplements.',
          },
        ],
        commonMyths: [
          {
            myth: '"Finding a small thyroid nodule on ultrasound automatically means abnormal hormone levels or cancer."',
            reality: 'Structure (ultrasound nodules) and function (blood thyroid panel) are distinct; most small nodules are benign and hormonally normal.',
          },
        ],
      },
      hypothyroid: {
        badge: 'Warning · Hypothyroidism',
        title: 'Metabolic Throttle Stalled · Low FT4 Drives Pituitary TSH Surge',
        mechanismBrief: 'Impaired follicles (e.g., Hashimoto thyroiditis) or severe iodine shortage drop blood FT4 below normal; the pituitary senses the deficit and shouts loudly—driving TSH sky-high (FT4 ↓, TSH ↑↑) while cellular metabolism slows.',
        symptoms: ['Persistent fatigue, brain fog, sleepiness, and low mood frequently mistaken for depression or laziness', 'Cold intolerance, puffy face/ankles, unexplained weight gain, dry skin, constipation, and slow heart rate'],
        possibleConditions: ['Primary hypothyroidism (Hashimoto autoimmune thyroiditis)', 'Endemic iodine-deficiency goiter', 'Post-thyroidectomy / post-radioiodine hypothyroidism'],
        temporaryActions: [
          'Stop blaming persistent exhaustion or low mood purely on willpower—ask a clinician for a simple blood thyroid panel (TSH, FT4, FT3, TPOAb)',
          'If confirmed, prescribed levothyroxine simply replaces the missing physiological T4; take consistently on an empty stomach and monitor labs',
          'Avoid megadose iodine supplements in autoimmune thyroiditis, which can worsen inflammation',
        ],
        redFlags: [
          'MYXEDEMA COMA RED FLAGS: Severe hypothermia (<35.5°C), extreme drowsiness/unresponsiveness, slow shallow breathing, or very low blood pressure/heart rate require immediate emergency hospital care!',
        ],
        principleToAction: [
          {
            principle: 'Because TSH is the pituitary’s urging command, falling FT4 forces TSH sharply upward via inverse feedback.',
            action: 'Never misread a HIGH TSH arrow as hyperthyroidism—always pair it with FT4 to confirm hypothyroidism.',
          },
        ],
        commonMyths: [
          {
            myth: '"My TSH is way above normal, so I must have an overactive thyroid (hyperthyroidism)!"',
            reality: 'Exact opposite! High TSH means the pituitary is shouting desperately because the thyroid is underproducing (hypothyroidism).',
          },
        ],
      },
      hyperthyroid: {
        badge: 'Warning · Hyperthyroidism',
        title: 'Metabolic Throttle Stuck Open · High FT4 Suppresses TSH to Near Zero',
        mechanismBrief: 'Overstimulated follicles (e.g., Graves disease TRAb antibodies) flood blood with T3/T4, ramping BMR and cardiac β₁ receptors; strong negative feedback silences the pituitary so TSH plunges near 0 (<0.01 mIU/L).',
        symptoms: ['Palpitations, fine hand tremor, resting heart rate >100 bpm, and heat intolerance with sweating', 'Irritability, anxiety, insomnia, unintentional weight loss despite increased appetite, and frequent bowel movements'],
        possibleConditions: ['Graves disease (autoimmune TRAb stimulation)', 'Toxic autonomous thyroid nodule / transient destructive thyroiditis'],
        temporaryActions: [
          'Arrange prompt endocrinology evaluation with full thyroid panel, TRAb antibodies, and thyroid ultrasound',
          'Cut back on high-iodine kelp/seaweed and avoid strong caffeine or energy drinks that amplify tachycardia and tremor',
          'Avoid exhaustive workouts and sleep deprivation until hormone levels and heart rate are medically controlled',
        ],
        redFlags: [
          'URGENT RED FLAGS: Resting HR >130–140 bpm or irregular racing pulse (AFib), high fever, severe vomiting/agitation, or sudden leg weakness (thyrotoxic periodic paralysis) demand immediate ER care!',
        ],
        principleToAction: [
          {
            principle: 'Excess T3/T4 shuts down pituitary TSH release via negative feedback, driving TSH toward zero.',
            action: 'A near-zero TSH arrow signals thyroid hormone excess (hyperthyroidism), NOT deficiency—never self-supplement iodine or levothyroxine.',
          },
        ],
        commonMyths: [
          {
            myth: '"My TSH is nearly zero, so I must be lacking thyroid hormone."',
            reality: 'Backward! Near-zero TSH means excess T3/T4 has already silenced the pituitary—confirm FT3/FT4 promptly with a physician.',
          },
        ],
      },
      thyroid_storm: {
        badge: 'Emergency · Thyroid Storm Alert',
        title: 'Hyperthyroid + Sympathetic Surge · Life-Threatening Metabolic Storm',
        mechanismBrief: 'Extreme FT3/FT4 collided with acute infection, surgery, or intense stress—pushing BMR past +60% and β₁-sensitized heart rate past 140 bpm into hyperthermia, arrhythmia, and delirium.',
        symptoms: ['Sudden high fever (>39°C), drenching sweats, and dehydration', 'Extreme tachycardia (>140 bpm) or atrial fibrillation, breathlessness, severe nausea/diarrhea, agitation, delirium, or coma'],
        possibleConditions: ['Acute Thyroid Storm (Decompensated Thyrotoxicosis)'],
        temporaryActions: [
          'Call Emergency Medical Services immediately—this is a true ICU emergency that cannot be managed at home',
          'Keep the patient calm and use gentle physical cooling while awaiting EMS; NEVER give aspirin (salicylates displace bound T4/T3 from plasma proteins, spiking free hormone further!)',
          'Inform emergency responders immediately of any thyroid history, recent antithyroid medication interruption, or triggering infection',
        ],
        redFlags: [
          'LIFE-THREATENING EMERGENCY: High fever >39°C + HR >140 bpm/arrhythmia + severe agitation/confusion in hyperthyroidism requires immediate emergency hospital resuscitation!',
        ],
        principleToAction: [
          {
            principle: 'Aspirin displaces thyroid hormone from carrier proteins, acutely raising free active T3/T4 and worsening storm.',
            action: 'Never take aspirin for fever in suspected thyroid storm—get immediate ER treatment for antithyroid blockade and beta-blockers.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take aspirin to break a high fever and racing heart when hyperthyroid."',
            reality: 'Dangerous! Aspirin frees even more bound thyroid hormone into the bloodstream—seek emergency medical care immediately.',
          },
        ],
      },
    },
    pancreasStates: {
      balanced: {
        badge: 'Balanced · Smooth Glucose & Clear Duct',
        title: 'Veggies First + 15-Min Walk · Gentle Insulin & Safe Exocrine Flow',
        mechanismBrief: 'Fiber and protein buffer gastric emptying so peak glucose stays below 7.8 mmol/L without insulin overshoot, while locked exocrine zymogens drain smoothly through the Ampulla of Vater.',
        symptoms: ['Steady post-meal alertness with no afternoon crash or sudden sugar cravings', 'Comfortable upper abdomen after eating'],
        possibleConditions: ['Healthy endocrine & exocrine pancreatic homeostasis'],
        temporaryActions: [
          'Keep eating vegetables and protein before starches to turn glucose spikes into gentle hills',
          'Take a relaxed 15-minute walk after meals so contracting skeletal muscle clears glucose directly',
          'Avoid combining heavy greasy feasts with binge alcohol',
        ],
        redFlags: ['If you have gallstones, triglycerides >5.6 mmol/L, or family diabetes history, schedule periodic HbA1c and hepatobiliary ultrasound checks.'],
        principleToAction: [
          {
            principle: 'Muscle contraction activates AMPK-driven GLUT4 uptake even without extra insulin.',
            action: 'A 15-minute post-meal walk is the easiest daily shield for your beta cells.',
          },
        ],
        commonMyths: [
          {
            myth: '"Protecting the pancreas means banning every carbohydrate forever."',
            reality: 'Meal order (veggies & protein first), fiber-rich carbs, and light post-meal walking flatten spikes far more sustainably than extreme carb phobia.',
          },
        ],
      },
      glucose_spike: {
        badge: 'Caution · High-GI Glucose Rollercoaster',
        title: 'Refined Carb Vertical Spike · Insulin Overshoot & Reactive Dip',
        mechanismBrief: 'Rapidly absorbed refined carbs push peak glucose past 9.5–10.5 mmol/L, triggering an insulin overshoot that drags blood sugar below 3.9 mmol/L 2–3 hours later—causing drowsiness and shaky cravings.',
        symptoms: ['Heavy post-meal drowsiness ("food coma") 45–90 minutes after eating', 'Sudden shakiness, cold sweat, irritability, and intense sweet cravings 2–3 hours later'],
        possibleConditions: ['Postprandial glycemic excursion', 'Reactive hypoglycemia from hyperinsulinemic overshoot'],
        temporaryActions: [
          'Reorder your very next meal: vegetables first, protein second, starches last',
          'Walk gently for 15 minutes right after eating rather than slumping immediately at a desk',
          'Skip empty-stomach sugary milk teas or pastries as standalone meals',
        ],
        redFlags: ['Seek endocrinology testing (OGTT / insulin curve) if recurrent shaky episodes drop fingerstick glucose <3.9 mmol/L.'],
        principleToAction: [
          {
            principle: 'Post-meal crashes come from exaggerated insulin overshoot after a fast high-GI spike.',
            action: 'Break the loop with protein/fiber snacks (nuts, eggs, plain yogurt) rather than another sugary drink.',
          },
        ],
        commonMyths: [
          {
            myth: '"Post-lunch sleepiness just means you need more rice or a sweet drink for energy."',
            reality: 'More refined carbs amplify the spike-and-crash rollercoaster; veggies/protein first plus a 15-minute walk keep energy steady.',
          },
        ],
      },
      insulin_resistance: {
        badge: 'Warning · Insulin Resistance & Beta-Cell Strain',
        title: 'Rusted Peripheral Locks · High Insulin Fails to Clear High Glucose',
        mechanismBrief: 'Chronic glycemic surges, sitting, and visceral fat desensitize muscle/liver GLUT4 signaling (high HOMA-IR); beta cells pump 2–3× excess insulin yet post-meal glucose stays elevated (>11 mmol/L).',
        symptoms: ['Persistent post-meal fatigue, central waist gain, darkened velvety neck/axilla creases (acanthosis nigricans)', 'Elevated post-meal glucose, HbA1c 5.7–6.5%+, high triglycerides, or fatty liver'],
        possibleConditions: ['Peripheral insulin resistance / Prediabetes', 'Metabolic syndrome / Early Type 2 diabetes risk'],
        temporaryActions: [
          'Combine 150 min/week brisk walking with twice-weekly resistance training to rebuild muscle GLUT4 sensitivity',
          'Apply veggie-first meal order and 15-minute post-meal walks consistently while cutting sugary beverages',
          'Check fasting glucose, 2-hour post-meal glucose, and HbA1c—not fasting glucose alone',
        ],
        redFlags: ['Consult a clinician promptly for excessive thirst/urination, unexplained weight loss, blurred vision, or random glucose >=11.1 mmol/L.'],
        principleToAction: [
          {
            principle: 'Early insulin resistance hides behind normal fasting glucose while beta cells work overtime after meals.',
            action: 'High-risk adults should check 2-hour post-meal glucose and HbA1c alongside fasting labs.',
          },
        ],
        commonMyths: [
          {
            myth: '"Normal fasting glucose on a routine checkup proves insulin metabolism is completely fine."',
            reality: 'Postprandial spikes and hyperinsulinemia develop years before fasting glucose crosses diagnostic thresholds.',
          },
        ],
      },
      acute_pancreatitis: {
        badge: 'ER Crisis · Acute Necrotizing Pancreatitis',
        title: 'Ampulla of Vater Blocked · Premature Trypsin Autodigestion',
        mechanismBrief: 'Heavy fat + alcohol drives Wirsung duct pressure past 45–65 mmHg behind Oddi spasm or gallstone impaction—unlocking trypsin inside the pancreas to digest the gland itself with serum lipase >3× ULN!',
        symptoms: ['Sudden relentless, knife-like upper-central abdominal pain after a heavy fatty meal or drinking', 'Band-like radiation to the mid-back relieved slightly by leaning forward, plus repeated vomiting that does NOT ease the pain, tachycardia, or cold sweats'],
        possibleConditions: ['Acute Biliary / Hypertriglyceridemic / Alcoholic Pancreatitis (risk of necrosis & organ failure)'],
        temporaryActions: [
          'STRICT NOTHING BY MOUTH (NPO): Do NOT drink water or eat—even sips of water trigger enzyme secretion and worsen self-digestion!',
          'DO NOT take painkillers and wait it out: analgesics mask shock and peritonitis while necrosis spreads',
          'Go straight to the Emergency Room for urgent serum lipase/amylase, IV fluid resuscitation, and abdominal CT!',
        ],
        redFlags: [
          'CRITICAL ER RED FLAG: Relentless knife-like epigastric pain radiating like a band to the back after heavy fat/alcohol—especially unrelieved by vomiting and eased slightly by leaning forward—demands immediate ER care!',
        ],
        principleToAction: [
          {
            principle: 'Oral water or food stimulates duodenal CCK/secretin, driving more destructive enzyme release into the inflamed gland.',
            action: 'Stay strictly NPO (zero food or water) and head immediately to the ER for IV hydration and serum lipase/CT evaluation.',
          },
        ],
        commonMyths: [
          {
            myth: '"Severe belly pain and vomiting after a big hotpot & liquor feast is just gastritis—take painkillers and warm water."',
            reality: 'Life-threatening mistake! Acute pancreatitis pain does not ease after vomiting, water worsens enzyme autodigestion, and severe cases can trigger shock within 24–48 hours.',
          },
        ],
      },
    },
    pelvisMaleStates: {
      normal: {
        badge: 'Balanced · Normal Perfusion',
        title: 'Untwisted Spermatic Cord · Smooth Testicular Blood Flow',
        mechanismBrief: 'No axial rotation of the spermatic cord; testicular arterial inflow and pampiniform venous return remain unobstructed with normal color Doppler flow.',
        symptoms: ['Symmetric scrotal position without acute pain or swelling', 'Comfortable rest and sleep without unilateral ache'],
        possibleConditions: ['Healthy testicular circulation'],
        temporaryActions: [
          'Keep the 6-hour golden salvage rule top of mind for adolescents and young men',
          'Seek outpatient urology evaluation if recurrent brief episodes of sudden scrotal pain ever self-resolve (intermittent torsion)',
        ],
        redFlags: ['Any sudden severe one-sided scrotal pain—especially waking from sleep—requires immediate ER evaluation.'],
        principleToAction: [
          {
            principle: 'Congenital bell-clapper anatomy allows spontaneous twisting during sleep or exertion.',
            action: 'Normalize speaking up immediately for sudden scrotal pain so embarrassment never steals the 6-hour salvage window.',
          },
        ],
        commonMyths: [
          {
            myth: '"Testicular torsion only happens after sports trauma—it cannot occur while sleeping."',
            reality: 'False! Many acute torsion cases wake adolescents abruptly from deep sleep due to involuntary cremasteric spasm.',
          },
        ],
      },
      venous_congestion: {
        badge: 'Warning · Venous-First Occlusion',
        title: 'Early Cord Twist (~180°) · Pampiniform Venous Stasis & Swelling',
        mechanismBrief: 'Thin-walled veins are already compressed while arterial blood continues entering, spiking pressure inside the rigid tunica albuginea and risking sudden progression to 360° arterial cutoff.',
        symptoms: ['Sudden one-sided scrotal aching/severe pain with early swelling', 'Possible ipsilateral groin/lower-abdominal ache and mild nausea'],
        possibleConditions: ['Early partial spermatic cord torsion', 'Requires urgent Doppler ultrasound to differentiate from acute epididymitis'],
        temporaryActions: [
          'Stop activity immediately—do NOT massage, apply heat, or take painkillers to wait it out',
          'Go promptly to the ER for bedside scrotal color Doppler ultrasound',
        ],
        redFlags: ['Rapidly escalating pain, high-riding testis, or vomiting signals progression to complete arterial strangulation!'],
        principleToAction: [
          {
            principle: 'Compartment edema from venous stasis rapidly compresses micro-arteries and accelerates full strangulation.',
            action: 'Get urgent color Doppler during this early phase while salvage remains near 100%.',
          },
        ],
        commonMyths: [
          {
            myth: '"Use a warm towel to ease scrotal swelling overnight."',
            reality: 'Harmful! Heat raises metabolic oxygen demand and congestion, shortening tissue survival time.',
          },
        ],
      },
      golden_window_emergency: {
        badge: 'Emergency · 6-Hour Golden Window',
        title: 'Complete Cord Torsion (>=360°) · Arterial Cutoff! Urgent Surgery Needed',
        mechanismBrief: 'Spermatic cord strangulation has sealed off testicular arterial perfusion (Doppler flow sharply reduced or absent). Immediate surgical detorsion inside the 6-hour window offers the highest chance to save the testis!',
        symptoms: ['Abrupt, severe unilateral scrotal pain (often waking from sleep)', 'Elevating the scrotum brings NO relief (negative Prehn sign)', 'High-riding or horizontal testis, extreme tenderness, nausea/vomiting'],
        possibleConditions: ['Acute complete testicular torsion (top urological time-window emergency)'],
        temporaryActions: [
          'Go straight to an emergency department with urologic surgery capability; stay nil-by-mouth (no food/water) in case emergency anesthesia is needed',
          'NEVER apply heat, NEVER attempt forceful home untwisting, and NEVER wait until morning',
          'State "sudden severe one-sided scrotal pain + exact onset time" immediately at ER triage for priority color Doppler',
        ],
        redFlags: [
          '6-HOUR GOLDEN EMERGENCY: Sudden one-sided scrotal pain + no relief on lift + absent Doppler flow demands immediate surgical detorsion!',
        ],
        principleToAction: [
          {
            principle: 'Restoring arterial perfusion within 6 hours saves 90–100% of testes; every hour afterward accelerates irreversible tubular death.',
            action: 'Treat sudden nocturnal scrotal pain like an urgent surgical clock—head directly to the ER.',
          },
        ],
        commonMyths: [
          {
            myth: '"It is 2 AM—I am embarrassed to wake my family; I will wait until morning clinic."',
            reality: 'Waiting from 2 AM to 8 AM consumes the entire 6-hour golden window and is the #1 preventable cause of testicular loss.',
          },
        ],
      },
      irreversible_necrosis: {
        badge: 'Critical · High Necrosis Risk (>12h)',
        title: 'Delayed Complete Cutoff · High Risk of Testicular Infarction',
        mechanismBrief: 'Prolonged ischemia past 12 hours has pushed seminiferous tissue toward irreversible cyanotic necrosis; urgent surgical exploration is still mandatory to assess viability and protect the contralateral testis.',
        symptoms: ['Persistent tense scrotal swelling and erythema', 'Deceptive pain dulling as intratesticular sensory nerve endings die'],
        possibleConditions: ['Delayed testicular torsion with high ischemic necrosis risk'],
        temporaryActions: [
          'Proceed immediately to urological emergency care even if sharp pain has begun to dull',
          'Surgical exploration evaluates any remaining viability, prevents necrotic complications, and prophylactically fixes the healthy opposite testis',
        ],
        redFlags: [
          'Do NOT mistake dulling pain after 12+ hours for spontaneous healing—urgent surgery is vital to protect the remaining contralateral testis too!',
        ],
        principleToAction: [
          {
            principle: 'Bell-clapper anatomy is typically bilateral, leaving the opposite healthy testis vulnerable without surgical fixation.',
            action: 'Never skip ER care even after delay—timely surgery safeguards remaining hormonal and reproductive function.',
          },
        ],
        commonMyths: [
          {
            myth: '"Pain lessened after half a day, so the cord untwisted by itself."',
            reality: 'Dangerous illusion—nerve necrosis silences pain while dead tissue remains inside the scrotum.',
          },
        ],
      },
    },
    pelvisFemaleStates: {
      normal: {
        badge: 'Calm · No Active Bleed',
        title: 'Follicular Phase / Intact Capsule · No Pelvic Free Fluid',
        mechanismBrief: 'Ovarian surface is intact without hypervascular luteal rupture; no free blood is present in the Pouch of Douglas.',
        symptoms: ['Soft lower abdomen without sudden unilateral tearing pain', 'No rectal fullness; normal heart rate and blood pressure'],
        possibleConditions: ['Normal menstrual physiology'],
        temporaryActions: [
          'Know your cycle window: Days 18–26 (7–10 days before menstruation) carry peak luteal vascularity if sudden unilateral pain strikes after impact',
        ],
        redFlags: ['Seek urgent ER pelvic ultrasound for any sudden tearing lower-abdominal pain accompanied by rectal pressure or dizziness.'],
        principleToAction: [
          {
            principle: 'Early follicular phase lacks a fragile mature corpus luteum; vascular risk peaks after ovulation.',
            action: 'Recognize cycle timing as a helpful clue whenever sudden unilateral pelvic pain occurs.',
          },
        ],
        commonMyths: [
          {
            myth: '"Young women with lower-abdominal pain always just have ordinary cramps."',
            reality: 'Corpus luteum rupture peaks in healthy 18–35-year-olds with active ovulation—never ignore tearing one-sided pain.',
          },
        ],
      },
      luteal_tension: {
        badge: 'High-Sensitivity · Luteal Peak',
        title: 'Engorged Corpus Luteum (Days 18–26) · Intact Yet Fragile',
        mechanismBrief: 'Mature luteal wall is rich in thin-walled neo-capillaries with elevated tension; no active bleed yet, but vulnerable to abrupt pelvic impact.',
        symptoms: ['Mild unilateral lower-pelvic fullness or completely asymptomatic', 'No tearing pain, rectal pressure, or lightheadedness'],
        possibleConditions: ['Physiologic peak luteal phase / tense luteal cyst'],
        temporaryActions: [
          'Normal light-to-moderate activity is fine; avoid direct abdominal blows or extreme sudden straining',
          'Stop immediately and lie down if sharp tearing unilateral pain occurs',
        ],
        redFlags: ['If mild fullness converts into sudden tearing pain, do NOT take painkillers to sleep it off—get ER ultrasound.'],
        principleToAction: [
          {
            principle: 'Thin neo-capillaries lack muscular reinforcement during the late luteal phase.',
            action: 'Avoid forceful abdominal massage or aggressive deep compression over a tender premenstrual ovary.',
          },
        ],
        commonMyths: [
          {
            myth: '"Kneading a tender premenstrual lower belly firmly helps clear congestion."',
            reality: 'Firm abdominal pressure can actually rupture a tense, hypervascular corpus luteum.',
          },
        ],
      },
      active_internal_bleed: {
        badge: 'Emergency · Active Pelvic Bleed',
        title: 'Corpus Luteum Tear · Free Blood Pooling in Pouch of Douglas!',
        mechanismBrief: 'Torn luteal capillaries are bleeding into the pelvic cavity, pooling against the rectum to cause rectal fullness. Urgent ER pelvic ultrasound + hCG is required to quantify bleeding and rule out ectopic pregnancy!',
        symptoms: ['Sudden tearing or sharp one-sided lower-abdominal pain', 'Distinctive rectal fullness/pressure (feeling an urge to have a bowel movement)', 'Nausea, pallor, or lightheadedness when standing'],
        possibleConditions: ['Ruptured ovarian corpus luteum with hemoperitoneum', 'Must urgently rule out: Ruptured ectopic pregnancy, ovarian torsion'],
        temporaryActions: [
          'Stop moving immediately, lie flat, and go promptly to the ER accompanied by someone (or call EMS)',
          'Do NOT take NSAIDs/painkillers (mask bleeding & impair platelets), do NOT apply heat or massage, and stay nil-by-mouth in case laparoscopic hemostasis is needed',
          'Expect urgent pelvic ultrasound + blood/urine hCG + hemoglobin count at the ER',
        ],
        redFlags: [
          'PELVIC INTERNAL BLEED RED FLAG: Late-luteal tearing pain + rectal fullness = immediate ER ultrasound & hCG test!',
        ],
        principleToAction: [
          {
            principle: 'Gravity pools free blood in the Pouch of Douglas directly against the anterior rectum, producing rectal fullness.',
            action: 'Treat tearing pelvic pain + rectal fullness as hidden internal hemorrhage—go straight to the ER.',
          },
          {
            principle: 'Ruptured ectopic pregnancy mimics luteal rupture almost identically.',
            action: 'Always pair pelvic ultrasound with rapid blood/urine hCG so ectopic rupture is never missed.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take ibuprofen and put a hot water bottle on the belly for early period cramps."',
            reality: 'Dangerous! Painkillers hide escalating hemorrhage while heat dilates torn pelvic vessels.',
          },
        ],
      },
      hemorrhagic_shock_alert: {
        badge: 'Crisis · Hemorrhagic Shock Alert',
        title: 'Heavy Intraperitoneal Bleed · Rising Shock Index! Call EMS Now',
        mechanismBrief: 'Estimated pelvic hemoperitoneum approaches or exceeds 800–1000 mL with Shock Index crossing >=1.0—vascular compensation can fail abruptly into life-threatening shock!',
        symptoms: ['Dizziness, tunnel vision on sitting/standing, or fainting', 'Cold clammy sweats, pale lips/skin, rapid weak pulse (>110 bpm)', 'Diffuse lower-abdominal tenderness and intense rectal pressure'],
        possibleConditions: ['Severe ruptured corpus luteum hemorrhage', 'Ruptured ectopic pregnancy with hemorrhagic shock'],
        temporaryActions: [
          'Call Emergency Medical Services immediately—do NOT walk or drive yourself',
          'Lie completely flat (legs slightly raised if comfortable), keep warm, nothing by mouth, monitor responsiveness continuously',
          'Emergency hospital care provides IV fluids/transfusion, rapid ultrasound + hCG, and urgent laparoscopic hemostasis if unstable',
        ],
        redFlags: [
          'LIFE-THREATENING SHOCK: Acute pelvic pain + fainting, cold sweats, pallor, or SI >= 1.0 demands immediate ambulance rescue!',
        ],
        principleToAction: [
          {
            principle: 'Young adults maintain blood pressure briefly via tachycardia until 15–25% of blood volume is lost inside the abdomen.',
            action: 'Never wait for visible external bleeding—call EMS immediately at the first signs of dizziness and cold sweats.',
          },
        ],
        commonMyths: [
          {
            myth: '"There is no vaginal bleeding, so it cannot be serious internal blood loss."',
            reality: 'Completely wrong! Both corpus luteum rupture and ruptured ectopic pregnancy bleed internally into the abdominal cavity with zero external blood visible.',
          },
        ],
      },
    },
    gallbladderStates: {
      normal_emptying: {
        badge: 'Balanced · Smooth Emptying',
        title: 'Balanced Concentration · Rhythmic CCK Emptying',
        mechanismBrief: 'Regular meal intervals (<10 h) keep bile concentration in the healthy 5–8× range with CSI < 1.0; modest meal fat triggers gentle CCK contraction and smooth Sphincter of Oddi opening.',
        symptoms: ['Comfortable post-meal digestion without RUQ heaviness or aching', 'Normal stool color and steady fat absorption'],
        possibleConditions: ['Healthy hepatobiliary emptying homeostasis'],
        temporaryActions: [
          'Maintain regular breakfasts with modest healthy fat (egg, nuts, olive oil) to cycle bile daily',
          'Stay hydrated and active while avoiding heavy late-night greasy binges',
        ],
        redFlags: ['Even silent incidental gallstones seen on checkup ultrasound merit regular meals and avoiding heavy fatty feasts.'],
        principleToAction: [
          {
            principle: 'Meal-triggered duodenal CCK is the daily flush that replaces overnight concentrated bile with fresh hepatic bile.',
            action: 'Eating a balanced breakfast beats prolonged morning fasting for long-term biliary health.',
          },
        ],
        commonMyths: [
          {
            myth: '"Avoiding all dietary fat lets the gallbladder rest and prevents stones."',
            reality: 'False! Without fat to trigger CCK, liver-made bile stagnates and over-concentrates inside the gallbladder, promoting cholesterol stones.',
          },
        ],
      },
      bile_stasis_crystals: {
        badge: 'Caution · Supersaturated Stasis',
        title: 'Prolonged Fasting / Zero-Fat Stasis · CSI > 1.0 Crystallization',
        mechanismBrief: 'Fasting past 12–16 hours or eating zero fat starves the gallbladder of CCK emptying, driving concentration >9–11× and pushing CSI past 1.0 so cholesterol crystals precipitate in the fundus.',
        symptoms: ['Often completely silent early on (asymptomatic sludge/stones)', 'Occasional mild post-meal RUQ bloating or belching often misattributed to indigestion'],
        possibleConditions: ['Biliary sludge stasis', 'Early cholesterol gallstone nucleation'],
        temporaryActions: [
          'Restore regular breakfasts with modest healthy fats (10–20 g/meal) to re-establish gentle CCK cycling',
          'Keep weight loss gradual (≤0.5–1 kg/week) rather than crash fasting or zero-fat diets',
          'Consider a fasting abdominal ultrasound at routine checkups to monitor sludge or stones',
        ],
        redFlags: ['Seek prompt evaluation if dull or sharp post-meal RUQ pain begins, especially after rich foods.'],
        principleToAction: [
          {
            principle: 'Stagnant bile >12–16 h overwhelms bile-salt/lecithin micelles (CSI > 1.0), nucleating cholesterol crystals.',
            action: 'Aim for regular morning meals rather than skipping breakfast day after day.',
          },
        ],
        commonMyths: [
          {
            myth: '"Eating strictly fat-free boiled food guarantees zero cholesterol gallstones."',
            reality: 'Wrong—extreme zero-fat diets and rapid weight loss actually increase gallstone formation by stalling gallbladder emptying.',
          },
        ],
      },
      biliary_colic: {
        badge: 'Warning · Neck Impaction Colic',
        title: 'Greasy-Meal CCK Spasm · Cystic Neck Stone Impaction',
        mechanismBrief: 'A high-fat meal triggers forceful CCK contraction that wedges a stone tightly into the narrow cystic duct neck; isometric contraction spikes wall pressure (>45 mmHg), triggering intense biliary colic.',
        symptoms: ['Sudden steady, severe RUQ pain 30–120 min after a fatty meal radiating to the right shoulder blade or back', 'Nausea, vomiting, sweating, and inspiratory arrest on RUQ palpation (positive Murphy sign)'],
        possibleConditions: ['Acute biliary colic (cystic neck impaction)', 'Early acute calculous cholecystitis'],
        temporaryActions: [
          'Stop eating and drinking immediately—NEVER attempt olive-oil flushes',
          'Do not repeatedly mask severe persistent pain with OTC analgesics',
          'If pain lasts >3–6 hours, seek urgent medical evaluation with ultrasound and liver panel',
        ],
        redFlags: [
          'RUQ pain persisting >6 hours or spreading into rigid abdominal tenderness',
          'Any onset of fever, chills, or yellowing of eyes/skin demands immediate ER care!',
        ],
        principleToAction: [
          {
            principle: 'When a stone plugs the cystic neck, more fat simply fires stronger CCK spasms against the blockage.',
            action: 'Keep strictly NPO during an attack and get prompt clinical assessment.',
          },
        ],
        commonMyths: [
          {
            myth: '"Drinking warm milk or olive oil helps flush a stuck gallstone out."',
            reality: 'Dangerous myth! Dietary fat fires maximal CCK contraction, worsening impaction and risking gallstone pancreatitis or cholangitis.',
          },
        ],
      },
      acute_cholangitis: {
        badge: 'ER Red Flag · Charcot Triad',
        title: 'Sustained Obstructed Infection · Acute Suppurative Cholangitis!',
        mechanismBrief: 'Persistent stone impaction plus ascending bacterial infection in pressurized bile ducts forces bacteria into the bloodstream—risking rapid septic shock (Reynolds’ pentad)!',
        symptoms: ['Severe persistent RUQ pain with marked tenderness (strong Murphy sign)', 'High fever (>39°C) with shaking rigors/chills', 'Yellow eyes/skin (jaundice), dark tea-colored urine, or confusion/hypotension'],
        possibleConditions: ['Acute obstructive suppurative cholangitis (AOSC)', 'Acute gangrenous cholecystitis or gallstone pancreatitis'],
        temporaryActions: [
          'Go to the Emergency Room or call EMS immediately—do NOT wait overnight',
          'Take nothing by mouth (no food, water, or self-medicated fever pills)',
          'Emergency care delivers IV antibiotics, fluid resuscitation, and urgent biliary decompression (ERCP)',
        ],
        redFlags: [
          'CHARCOT TRIAD EMERGENCY: RUQ pain + high fever/chills + jaundice requires immediate ER rescue!',
          'Add confusion or low blood pressure (Reynolds’ pentad) = life-threatening septic shock!',
        ],
        principleToAction: [
          {
            principle: 'An obstructed infected biliary tree is a pressurized septic reservoir that oral antibiotics cannot clear.',
            action: 'Never delay overnight when pain combines with fever/chills and jaundice—go straight to the ER.',
          },
        ],
        commonMyths: [
          {
            myth: '"Take a fever pill and sleep off a gallstone flare with fever and yellow eyes."',
            reality: 'Lethal mistake! Pain + high fever/chills + jaundice is Charcot’s triad for acute cholangitis, which can deteriorate into septic shock within hours.',
          },
        ],
      },
    },
    kneeStates: {
      healthy_cushion: {
        badge: "Balanced · Smooth Cushion & Crystal-Free",
        title: "Full Cartilage & Meniscus Shock Absorption · Urate Below 420 μmol/L",
        mechanismBrief: "Tibiofemoral contact stress remains in the 1.2–2.4 MPa physiological window with intact 3.3–3.6 mm hyaline cartilage; serum urate stays under 420 μmol/L so synovial fluid stays clear (2–4 mL) with zero MSU crystal deposition.",
        symptoms: [
          "Smooth, quiet stair climbing and brisk walking with full painless flexion and extension",
          "Normal joint contour without swelling, warmth, or morning stiffness",
        ],
        possibleConditions: ["Healthy knee biomechanical & urate homeostasis"],
        temporaryActions: [
          "Keep up low-impact cyclical movement (walking, swimming, cycling) plus 2–3 weekly quadriceps and glute strength sessions to nourish cartilage",
          "Stay well hydrated with plain water and limit alcohol or high-fructose sugary drinks to keep serum urate below 420 μmol/L",
          "Keep knees warm in cold drafts or strong air conditioning to preserve local urate solubility",
        ],
        redFlags: [
          "If routine bloodwork shows persistent uric acid >420 μmol/L or exercise repeatedly triggers knee swelling, arrange a medical checkup to assess baseline risk.",
        ],
        principleToAction: [
          {
            principle: "Avascular hyaline cartilage depends on rhythmic gentle loading to pump synovial nutrients into its matrix.",
            action: "Avoid prolonged immobility; low-impact cycling, swimming, and walking nourish cartilage while building protective quad strength.",
          },
          {
            principle: "Monosodium urate solubility caps near 420 μmol/L at 37°C and drops further when joints chill.",
            action: "Hydrate steadily, moderate purine/fructose/alcohol surges, and keep joints warm to block crystal nucleation.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Knee cartilage is like car brake pads—the less you walk, the longer it lasts.\"",
            reality: "False! Total inactivity weakens quadriceps and starves cartilage of synovial fluid exchange; unguarded high-impact twisting and weak muscles are what accelerate wear.",
          },
        ],
      },
      meniscus_wear: {
        badge: "Warning · Meniscus Overload & Cartilage Wear",
        title: "High Contact Stress Compresses Menisci · Progressive Cartilage Thinning",
        mechanismBrief: "Frequent deep squats, heavy stair impact, or twisting pivots with insufficient quadriceps support push contact stress past 4.5 MPa, shearing the meniscus and progressively thinning hyaline cartilage with mild reactive effusion.",
        symptoms: [
          "Dull medial or deep joint ache when climbing stairs, squatting, or rising from a low chair, often with clicking",
          "Tightness or mild puffiness after long hikes or jumping, easing partially with rest",
        ],
        possibleConditions: [
          "Degenerative meniscus wear or posterior horn tear risk",
          "Early knee osteoarthritis / patellofemoral overload syndrome",
        ],
        temporaryActions: [
          "Temporarily scale back deep squats, steep hill descents, repetitive stairs, and hard pivoting sports",
          "Build quadriceps shock absorption within painless ranges using straight-leg raises and shallow wall sits",
          "Use a well-fitted elastic knee sleeve during activity for proprioceptive stability and warmth—never as a 24/7 substitute for muscle strength",
          "If mildly warm or puffy after load, rest, elevate, and apply a towel-wrapped cold pack for ~15 minutes",
        ],
        redFlags: [
          "ORTHOPEDIC EVALUATION RED FLAGS: Sudden mechanical locking (cannot fully straighten or bend), repeated giving-way instability, acute pop followed by rapid swelling, or pain worsening despite rest require orthopedic evaluation (and imaging such as MRI if indicated).",
        ],
        principleToAction: [
          {
            principle: "Strong quadriceps and hip abductors act as active suspension springs, cutting peak joint impact by >30%.",
            action: "Consistent straight-leg raises and shallow isometric holds protect the meniscus far better than relying solely on braces.",
          },
          {
            principle: "Deep knee flexion (>90°) combined with rotation traps and shears the posterior meniscus horn.",
            action: "Keep knees aligned over toes when lifting or turning and avoid deep loaded twisting.",
          },
        ],
        commonMyths: [
          {
            myth: "\"If my knee clicks and hurts, climbing more stairs will grind the joint smooth again.\"",
            reality: "Harmful myth! Adult hyaline cartilage and the inner avascular meniscus heal poorly—pushing through mechanical pain accelerates tears and cartilage loss.",
          },
        ],
      },
      acute_gout: {
        badge: "Warning · Acute Gout Crystal Synovitis",
        title: "Serum Urate >420 μmol/L Supersaturation · MSU Needles Trigger Effusion",
        mechanismBrief: "Supersaturated synovial fluid (>100% saturation), worsened by cooling or dehydration, precipitates needle-like MSU crystals along the synovial border, firing NLRP3/IL-1β inflammation and 25–45 mL acute effusion.",
        symptoms: [
          "Abrupt onset—often overnight—of intense throbbing pain within hours, sensitive even to light touch",
          "Visible redness, shiny tight swelling, palpable joint warmth, and sharply restricted bending",
        ],
        possibleConditions: [
          "Acute gouty arthritis (MSU crystal-induced synovitis)",
          "Physician differentials: pseudogout (CPPD) or acute septic arthritis",
        ],
        temporaryActions: [
          "Rest and elevate the joint immediately—do not try to 'walk off' an acute hot flare",
          "NEVER apply hot packs, hot soaks, or vigorous massage (heat dilates leaky synovial vessels and worsens swelling); gentle towel-wrapped cold packs can soothe heat if skin and circulation are healthy",
          "Drink plenty of plain water (if heart/kidney function allows) and strictly avoid alcohol, sugary fructose drinks, and heavy purine feasts",
          "Seek timely medical evaluation rather than self-adjusting therapies—abrupt uric acid swings during a flare can prolong crystal shedding",
        ],
        redFlags: [
          "EMERGENCY RED FLAG (RULE OUT SEPTIC ARTHRITIS): A single acutely hot, red, severely swollen knee accompanied by fever (>38.5°C), chills, nearby skin infection, or systemic malaise demands immediate ER care—bacterial joint infection can destroy cartilage within 24–48 hours!",
        ],
        principleToAction: [
          {
            principle: "Acute gout pain comes from intense crystal-driven microvascular leak and swelling, not poor circulation needing heat.",
            action: "Avoid heat rubs and massage during a hot swollen flare; rest, elevate, use gentle cold, and seek clinical evaluation.",
          },
          {
            principle: "Serum uric acid can dip temporarily during an acute flare due to inflammatory stress.",
            action: "Do not dismiss gout from a single flare-day lab value—follow up with a clinician for structured long-term monitoring.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Hot water soaks and deep massage will dissolve gout crystals and flush away the swelling.\"",
            reality: "Dangerous myth! Heat and aggressive massage amplify synovial capillary leak and mechanical crystal irritation, making swelling and pain dramatically worse.",
          },
        ],
      },
      severe_synovitis: {
        badge: "Urgent · Severe Effusion & Combined Joint Crisis",
        title: "Heavy Mechanical Wear + Crystal Flare · Tense Synovial Effusion",
        mechanismBrief: "High contact stress (>5 MPa) collides with dense MSU crystal precipitation, driving marked synovial hyperemia, 45–65 mL tense joint effusion, and accelerated cartilage breakdown.",
        symptoms: [
          "Markedly distended, shiny, warm knee with relentless resting pain and severely limited motion",
          "Painful weight-bearing, potential catching/locking sensation, or accompanying low-grade fever/fatigue",
        ],
        possibleConditions: [
          "Severe acute gouty synovitis superimposed on degenerative meniscus/cartilage wear",
          "Urgent rule-outs: acute septic (bacterial) arthritis or intra-articular trauma/hemarthrosis",
        ],
        temporaryActions: [
          "Stop weight-bearing immediately, immobilize and elevate the leg, and avoid heat packs, unverified plasters, or non-sterile manipulation",
          "Go promptly to the ER, orthopedic, or rheumatology clinic for professional evaluation (imaging or sterile joint fluid analysis if indicated to identify crystals and rule out infection)",
          "Note any recent fever, chills, skin cuts, twisting injury, or dietary/alcohol triggers to report to the clinician",
        ],
        redFlags: [
          "IMMEDIATE ER RED FLAGS: (1) Hot, red, tense swollen knee + fever (≥38.0–38.5°C) or chills → urgently rule out septic arthritis; (2) Trauma with rapid swelling, inability to bear weight, or mechanical locking/instability → urgent orthopedic assessment!",
        ],
        principleToAction: [
          {
            principle: "Visual inspection alone cannot reliably distinguish sterile crystal synovitis from rapidly destructive septic arthritis.",
            action: "Never mask a hot swollen joint plus fever with home remedies—seek immediate emergency medical evaluation.",
          },
          {
            principle: "Micro-fissured cartilage provides rough nucleation sites where urate crystals precipitate even more readily.",
            action: "Once acute inflammation settles, pair mechanical load management/quad rehab with sustained urate control.",
          },
        ],
        commonMyths: [
          {
            myth: "\"If a hot swollen knee comes with a fever, just rest at home for a few days until the swelling subsides.\"",
            reality: "Life- and limb-threatening delay! Untreated bacterial septic arthritis can permanently destroy joint cartilage within 48 hours and spread into bloodstream sepsis—always seek urgent ER assessment.",
          },
        ],
      },
    },
    colonStates: {
      balanced_flora: {
        badge: "Balanced · Thriving Flora & Formed Stool",
        title: "Optimal 24–36 h Water Recovery · Robust Butyrate & Dual Mucus Barrier",
        mechanismBrief: "Daily fiber of 25–35 g sustains 15–25 mM butyrate to fuel crypt colonocytes and goblet-cell mucin secretion; steady motility reclaims ~1350 mL/day water for smooth Bristol 3.5–4.5 stool with low inflammatory load.",
        symptoms: [
          "Comfortable, unstrained bowel movements forming smooth soft Bristol Type 4 stool",
          "Calm abdominal comfort without persistent bloating, cramping, or abrupt habit shifts",
        ],
        possibleConditions: ["Healthy colonic fluid reclamation and mucosal-microbiome homeostasis"],
        temporaryActions: [
          "Maintain 25–35 g/day of diverse plant fiber (leafy greens, whole grains, legumes, mushrooms) across meals",
          "Keep steady daily hydration and walking, honoring natural morning post-breakfast gastrocolic urges",
          "Once age 45+ (or earlier with family history), schedule guideline-based screening even when feeling completely well",
        ],
        redFlags: [
          "Even with healthy daily bowel habits, average-risk adults age >=45 who have never been screened should discuss colonoscopy or validated stool testing with a clinician.",
        ],
        principleToAction: [
          {
            principle: "Diverse plant fibers feed multiple butyrate-producing anaerobes that continuously replenish the sterile inner mucus shield.",
            action: "Aim for 15–20 different whole plant foods weekly rather than relying solely on single-strain supplements.",
          },
          {
            principle: "Breakfast distends the stomach and triggers the gastrocolic mass-movement reflex along the colon.",
            action: "Set aside a relaxed 5-minute morning bathroom routine after breakfast without scrolling on a phone.",
          },
        ],
        commonMyths: [
          {
            myth: "\"You must have a bowel movement every single day or toxic old stool poisons your body.\"",
            reality: "There is no medical entity of \"toxic retained stool\"—anywhere from 3 times daily to 3 times weekly is normal if passage is comfortable and Bristol 3–4.",
          },
        ],
      },
      slow_constipation: {
        badge: "Caution · Slow-Transit Constipation / Thin Mucin",
        title: "Transit >65 h Over-Extracts Water · Low Fiber Thins Butyrate Shield",
        mechanismBrief: "Sluggish motility prolongs mucosal contact past 65 hours, extracting >1460 mL water into hard dry Bristol 1–2 pellets while low fiber drops butyrate below 8–10 mM, thinning the dual mucus barrier.",
        symptoms: [
          "Hard lumpy or cracked pellets (Bristol 1–2), straining, prolonged toilet time, or sense of incomplete evacuation",
          "Lower abdominal fullness; repetitive straining raises hemorrhoid bleeding or anal fissure pain risk",
        ],
        possibleConditions: [
          "Functional slow-transit constipation / low dietary fiber & fluid intake",
          "Habitual stool withholding blunting rectal stretch reflexes",
        ],
        temporaryActions: [
          "Increase dietary fiber gradually to 25–30 g/day over 1–2 weeks AND increase water intake simultaneously (dry fiber without fluid worsens blockage)",
          "Add daily brisk walking and elevate feet on a small bathroom footstool to relax the puborectalis sling",
          "Avoid chronic self-use of stimulant anthraquinone \"detox/slimming teas\" (senna, rhubarb, aloe) that can injure enteric tone",
        ],
        redFlags: [
          "New-onset constipation in midlife/older adults, alternating constipation-diarrhea, pencil-thin stools, rectal bleeding/melena, or unexplained weight loss/anemia warrant prompt medical and colonoscopy evaluation.",
        ],
        principleToAction: [
          {
            principle: "Soluble fiber traps bound water in gel form to soften stool, while insoluble fiber adds gentle volume that cues peristalsis.",
            action: "Pair oats, legumes, fruits, and vegetables with ample water instead of relying on stimulant detox teas.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Chugging herbal detox teas is a gentle natural way to flush out chronic constipation.\"",
            reality: "Many detox teas contain strong anthraquinone stimulants (like senna) that cause melanosis coli pigment staining and rebound dependency if used chronically.",
          },
        ],
      },
      osmotic_diarrhea: {
        badge: "Warning · Rapid Watery Diarrhea & Dehydration Risk",
        title: "Transit <10 h Truncates Water Uptake · Rapid Fluid & Electrolyte Loss",
        mechanismBrief: "Infectious toxins, osmotic drag, or hypermotility push chyme through in under 10 hours, slashing water reabsorption below 850 mL/day and losing large volumes of water, sodium, potassium, and bicarbonate in Bristol 6–7 stools.",
        symptoms: [
          "Frequent loose or watery stools (Bristol 6–7), crampy abdominal pain, and hyperactive bowel sounds",
          "Thirst, dark scant urine, dry mouth, or dizziness on standing (dehydration & electrolyte depletion signs)",
        ],
        possibleConditions: [
          "Acute infectious gastroenteritis / secretory or osmotic diarrhea",
          "Lactose or sugar-alcohol intolerance / diarrhea-predominant IBS (clinical assessment needed if persistent)",
        ],
        temporaryActions: [
          "Prioritize hydration first: sip standardized Oral Rehydration Solution (ORS) frequently in small amounts to replace water and electrolytes",
          "Temporarily pause greasy, spicy, high-sugar juices, caffeine, alcohol, and heavy dairy; use light broths and bland foods",
          "Avoid self-blocking severe bloody or febrile diarrhea with strong anti-motility agents before medical evaluation",
        ],
        redFlags: [
          "Seek urgent medical care for high fever (>38.5 C), bloody or mucopurulent stools, severe continuous abdominal pain, signs of dehydration (minimal urine, faintness, confusion), or watery diarrhea lasting >48 hours.",
        ],
        principleToAction: [
          {
            principle: "Intestinal SGLT1 sodium-glucose cotransporters stay functional during diarrhea, pulling water efficiently into blood when balanced salt and glucose are paired.",
            action: "Keep ORS packets at home and sip steadily after loose stools rather than drinking sugary soda or restricting fluids.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Stop drinking water completely during diarrhea so your gut has nothing left to pass.\"",
            reality: "Dangerous myth! Severe diarrhea kills through dehydration and electrolyte collapse—gentle oral rehydration must start early.",
          },
        ],
      },
      polyp_warning: {
        badge: "High Priority · Adenoma Polyp Screening Alert",
        title: "Impaired Mucus Shield + High Risk Load · 5–10 Year Colonoscopy Window",
        mechanismBrief: "Depleted butyrate barrier combined with age, chronic mucosal irritation, or hereditary risk drives crypt proliferation into pedunculated or sessile adenomas—typically silent for years before malignant transformation.",
        symptoms: [
          "Early adenomatous polyps almost always cause zero pain or noticeable discomfort",
          "Larger or advancing lesions may trigger occult fecal blood, bright/dark red hematochezia, narrower stools, or persistent bowel habit changes",
        ],
        possibleConditions: [
          "High-priority screening window for colorectal adenomatous polyps",
          "Lower GI bleeding or persistent bowel change requiring gastroenterology colonoscopy evaluation",
        ],
        temporaryActions: [
          "Do not rely on absence of pain: arrange a gastroenterology consultation for high-quality screening colonoscopy",
          "Reduce ongoing mucosal load: raise plant fiber to 25–35 g/day, cut processed meats, limit red meat/alcohol, quit smoking, and stay active",
          "Log any bowel habit shift lasting >2–4 weeks or any blood noticed in stool to share accurately with your clinician",
        ],
        redFlags: [
          "Hematochezia (bright or dark red blood in stool) or black melena, persistent bowel habit change, unexplained weight loss, new iron-deficiency anemia, or average-risk age >=45 without prior screening require timely medical evaluation and colonoscopy.",
        ],
        principleToAction: [
          {
            principle: "Most colorectal cancers progress slowly from benign adenomas over 5–10+ years, and colonoscopy both detects and removes polyps in one session.",
            action: "Put age-45 baseline colonoscopy (earlier if a first-degree relative had colorectal cancer) on your preventive care calendar.",
          },
          {
            principle: "Rectal bleeding is not automatically harmless hemorrhoids—distal colon polyps and tumors bleed with deceptively similar appearance.",
            action: "Have any recurring rectal bleeding evaluated by a doctor rather than self-assuming hemorrhoids.",
          },
        ],
        commonMyths: [
          {
            myth: "\"I feel totally fine with no belly pain, so colonoscopy can wait—and occasional blood is just hemorrhoids.\"",
            reality: "Early adenomas and early cancers rarely hurt! Assuming bleeding is always hemorrhoids is a classic cause of delayed diagnosis.",
          },
        ],
      },
    },
    sinusStates: {
      clear_drainage: {
        badge: "Homeostasis · Patent OMC & Active Cilia",
        title: "Balanced Air Conditioning · 12–15 Hz Uphill Mucociliary Clearance",
        mechanismBrief: "Turbinate venous plexuses stay calmly balanced (resistance 0.15–0.30 kPa/L/s), OMC ostium patency stays above 82%, and hydrated cilia sweep sinus mucus uphill at 12–15 Hz while sinus pressure equals ambient air.",
        symptoms: [
          "Easy nasal breathing with subtle, normal alternating nasal cycle shifts",
          "Clear facial comfort around cheeks and brow with intact sense of smell",
        ],
        possibleConditions: ["Healthy upper-airway conditioning and paranasal sinus drainage homeostasis"],
        temporaryActions: [
          "Keep indoor humidity near 45%–55% during winter heating or dry AC seasons",
          "Rinse gently with lukewarm (~37°C) sterile/boiled-cooled isotonic saline after heavy pollen or dust exposure",
          "Blow gently one nostril at a time and avoid picking the anterior septum",
        ],
        redFlags: [
          "Even if normally clear, new persistent one-sided blockage or unexplained unilateral bloody discharge warrants ENT evaluation.",
        ],
        principleToAction: [
          {
            principle: "Cilia require a thin watery periciliary sol layer to maintain 12–15 Hz rhythmic strokes.",
            action: "Preventive room humidification and regular hydration protect drainage far better than waiting for severe blockage.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Having one nostril feel slightly tighter than the other while lying on my side means chronic sinus disease.\"",
            reality: "Not necessarily—healthy noses alternate venous engorgement every 2–6 hours in a normal physiological nasal cycle, and gravity shifts mild fullness to the lower side when lying down.",
          },
        ],
      },
      allergic_rhinitis: {
        badge: "Caution · Allergic / Inflammatory Congestion",
        title: "Turbinate Venous Engorgement · Elevated Resistance With Narrowing OMC",
        mechanismBrief: "Pollen, dust mites, or early viral triggers provoke mucosal histamine release and venous plexus engorgement, lifting nasal resistance 2–3× while narrowing the OMC, though ciliary beat remains partly preserved.",
        symptoms: [
          "Bouts of sneezing, nasal/ocular itching, watery rhinorrhea, and alternating or bilateral stuffiness",
          "Mouth breathing at night with morning dry throat and mild nasal bridge fullness",
        ],
        possibleConditions: [
          "Allergic mucosal flare pattern (educational physiology illustration)",
          "Early viral upper-airway mucosal edema (educational illustration)",
        ],
        temporaryActions: [
          "Reduce exposure to known triggers (pollen masks, washing face/hair after outdoor peaks, dust-mite bedding care)",
          "Perform gentle open-mouth, forward-leaning lukewarm (~37°C) isotonic saline rinsing to physically flush surface allergens",
          "Avoid forceful bilateral blowing and do not overuse unguided topical decongestants that can cause rebound congestion",
        ],
        redFlags: [
          "Seek prompt medical care if congestion is accompanied by wheezing, throat tightness, hoarseness, or persistent sleep disruption.",
        ],
        principleToAction: [
          {
            principle: "Allergens sitting on the mucus blanket continue activating mucosal mast cells until physically cleared.",
            action: "A gentle lukewarm isotonic saline rinse within 1–2 hours after peak outdoor exposure removes the trigger at the source.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Plain tap water with a spoon of table salt works fine for rinsing—the saltier the better.\"",
            reality: "Unsafe and irritating! Raw tap water carries microbial contamination risks, and hypertonic/impure table salt dehydrates cilia and burns mucosa. Always use sterile or boiled-and-cooled water with measured isotonic saline packets (~37°C).",
          },
        ],
      },
      ostium_blockage: {
        badge: "Warning · Ciliary Slowdown & OMC Narrowing",
        title: "Cilia Below 6 Hz · Poiseuille r⁴ Blockage & Negative Vacuum Pressure",
        mechanismBrief: "Dry cold air or sustained irritation depletes the watery periciliary sol layer, slowing cilia below 6 Hz while thick mucus plugs the 2–4 mm OMC (<28% patency). Trapped oxygen absorption drops sinus pressure to -6 to -11 mmHg.",
        symptoms: [
          "Stubborn blockage, thick crusted mucus, dry nasal burning, or occasional anterior septal spotting",
          "Dull vacuum-like cheek or brow pressure and persistent post-nasal drip",
        ],
        possibleConditions: [
          "Ostiomeatal complex (OMC) ventilation impairment & vacuum sinus pressure",
          "Dry-air mucociliary transport impairment (educational illustration)",
        ],
        temporaryActions: [
          "Restore ambient humidity (45%–55%), hydrate well, and use warm gentle steam or lukewarm isotonic saline spray/rinse to rehydrate the sol layer",
          "If one side is completely blocked and rinse water does not flow freely out the other nostril, stop squeezing forcefully so fluid is not pushed toward the Eustachian tube",
          "See an ENT clinician if blockage lasts beyond 10 days or facial tenderness worsens",
        ],
        redFlags: [
          "Watch for ear pain/fullness, symptoms lasting >10 days without improvement, or sudden worsening after initial recovery.",
        ],
        principleToAction: [
          {
            principle: "High nasopharyngeal pressure from forceful squeezing or bilateral blowing forces fluid directly into the Eustachian tube ostium.",
            action: "Keep your mouth open, tilt gently forward, squeeze softly, and never force rinse fluid against a completely sealed airway.",
          },
        ],
        commonMyths: [
          {
            myth: "\"When mucus feels stuck deep inside, pinch both nostrils hard and blow with maximum force to blast it out.\"",
            reality: "Counterproductive and risky—extreme bilateral blowing pressures cannot open swollen OMC mucosa and can drive secretions into the middle ear via the Eustachian tube.",
          },
        ],
      },
      acute_sinusitis: {
        badge: "High Risk · OMC Occlusion & Fluid Buildup",
        title: "Sealed Ostium · Positive Sinus Fluid Pressure & Urgent Red-Flag Screening",
        mechanismBrief: "Severe mucosal edema and stalled cilia (<5 Hz) seal the 2–4 mm OMC (<20% patency). Uncleared secretions pool in the maxillary and frontal cavities, shifting pressure strongly positive (+10 to +18 mmHg) with positional pain worse when bending forward.",
        symptoms: [
          "Persistent blockage, thick purulent discharge or heavy post-nasal drip, and blunted smell",
          "Throbbing cheek, upper-tooth, or brow pressure that worsens sharply when leaning forward, often with fever or fatigue",
        ],
        possibleConditions: [
          "Acute sinus ostium occlusion / acute rhinosinusitis pattern (requires licensed clinician assessment—no individualized diagnosis or prescribing here)",
        ],
        temporaryActions: [
          "Arrange prompt in-person ENT or primary care evaluation rather than self-prescribing medications",
          "Rest, hydrate, sleep with head slightly elevated, and avoid forceful bilateral blowing or pressing hard on painful facial sinuses",
          "Monitor closely for any orbital, neurologic, or unilateral red flags listed below",
        ],
        redFlags: [
          "URGENT RED FLAGS (Seek immediate medical/ER care): (1) Periorbital/eyelid swelling or redness, double vision, or vision change; (2) Persistent high fever, severe headache, stiff neck, or confusion; (3) Persistent one-sided bloody discharge or facial numbness; (4) Symptoms lasting >10 days or 'double sickening' worsening after brief improvement.",
        ],
        principleToAction: [
          {
            principle: "Only a paper-thin bone plate separates the ethmoid sinuses from the eye orbit, and the frontal roof borders the anterior skull base.",
            action: "Treat any eyelid swelling, vision change, or severe headache with high fever as an immediate emergency rather than waiting it out.",
          },
          {
            principle: "Routine inflammatory congestion is usually bilateral and fluctuating; persistent unilateral bloody discharge requires structural inspection.",
            action: "Never dismiss repeated one-sided blood-stained mucus as minor dryness—get a routine ENT nasal endoscopy.",
          },
        ],
        commonMyths: [
          {
            myth: "\"Green or yellow thick mucus automatically means I must start antibiotics on my own right away.\"",
            reality: "Not true! Normal viral colds also turn mucus yellow/green as immune cells break down. Only a clinician evaluating duration (>10 days), severity, or double-worsening can determine appropriate treatment.",
          },
        ],
      },
    },
    bladderStates: {
      "normal_voiding": {
        "badge": "Compliance Steady",
        "title": "Hydrated Regular Voiding · Low-Pressure Storage Balance",
        "mechanismBrief": "Urine osmolality stays dilute around 400–600 mOsm/kg below the oxalate saturation threshold. Regular emptying every 2–3.5 h keeps the detrusor on its flat Laplace plateau (<15 cmH2O) with minimal residual urine and reliable bacterial washout.",
        "symptoms": [
          "Pale straw-yellow, clear urine without pungent odor",
          "Regular, comfortable voiding without burning or hesitancy",
          "Relaxed lower abdomen without fullness or pressure"
        ],
        "possibleConditions": [
          "Physiological healthy storage and voiding rhythm"
        ],
        "temporaryActions": [
          "Maintain evenly spaced hydration (1.8–2.4 L/day, adjusted for heat or exercise)",
          "Void promptly once a clear urge develops instead of routinely deferring",
          "Keep balanced dietary calcium alongside vegetables while moderating excess sodium"
        ],
        "redFlags": [
          "Unexplained painless visible blood in urine or progressive voiding difficulty still merits urology evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Diluting urine lowers calcium-oxalate ion activity product below nucleation",
            "action": "Use pale straw-yellow urine color as a simple daily hydration check"
          },
          {
            "principle": "Periodic urine flow shear clears colonizing urethral bacteria",
            "action": "Empty the bladder every 2–3 hours during desk work or long commutes"
          }
        ],
        "commonMyths": [
          {
            "myth": "Only drinking when thirsty—or chugging water once at night—is enough",
            "reality": "Thirst lags behind renal concentration; spaced hydration throughout the day prevents prolonged supersaturation spikes."
          }
        ]
      },
      "concentrated_crystals": {
        "badge": "Crystalluria Caution",
        "title": "Concentrated Urine · Calcium Oxalate Supersaturation Warning",
        "mechanismBrief": "Low fluid intake triggers strong ADH water reabsorption, driving osmolality past 900 mOsm/kg and pushing calcium oxalate supersaturation above 1.0. Faceted micro-crystals begin nucleating on the bladder floor before overt obstruction develops.",
        "symptoms": [
          "Persistently dark yellow or amber urine with reduced volume",
          "Mild urethral warmth or slight end-of-stream irritation",
          "Occasional subtle lower-pelvic heaviness after long sitting"
        ],
        "possibleConditions": [
          "Physiological hyperconcentrated urine / crystalluria",
          "Early calcium oxalate micro-crystal deposition risk"
        ],
        "temporaryActions": [
          "Rehydrate steadily over the next 4–6 hours until urine lightens to pale yellow",
          "Avoid stacking strong tea, spinach, nuts, and salty snacks while dehydrated",
          "Void regularly rather than holding concentrated urine in the cavity"
        ],
        "redFlags": [
          "Sudden severe flank or lower abdominal colicky pain radiating to the groin suggests acute ureteral stone passage",
          "Visible hematuria, persistent burning urination, or fever warrants prompt medical evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Higher urine volume lowers supersaturation sharply below the nucleation boundary",
            "action": "Split fluid intake across morning, midday, and afternoon rather than running dry all day"
          },
          {
            "principle": "Overnight fasting creates the longest low-flow concentration window",
            "action": "Take a small glass of water in the evening and hydrate promptly upon waking"
          }
        ],
        "commonMyths": [
          {
            "myth": "Preventing calcium oxalate stones requires cutting out all dietary calcium",
            "reality": "Normal dietary calcium binds oxalate inside the gut so less oxalate enters the urine; overly low calcium intake can actually raise urinary oxalate."
          }
        ]
      },
      "acute_cystitis_spasm": {
        "badge": "UTI & Spasm Warning",
        "title": "Prolonged Holding & Ascending Bacteria · Acute Cystitis Spasm",
        "mechanismBrief": "Holding urine past 5–6 h drives bladder volume beyond the 400 mL reflex knee, straining detrusor contractility and increasing residual urine. Interrupted mechanical washout allows ascending uropathogens to multiply rapidly and inflame the sensitive trigone.",
        "symptoms": [
          "Classic lower urinary tract irritation: frequency, urgency, and burning dysuria",
          "Sense of incomplete emptying immediately after voiding",
          "Suprapubic ache with cloudy or strong-smelling urine"
        ],
        "possibleConditions": [
          "Acute lower urinary tract infection (acute cystitis)",
          "Detrusor over-distension irritation and incomplete emptying"
        ],
        "temporaryActions": [
          "Stop holding urine immediately and hydrate steadily to restore mechanical washout",
          "Avoid alcohol, caffeine, and spicy foods that further irritate inflamed trigone mucosa",
          "Seek prompt clinical urinalysis and medical assessment rather than self-medicating with leftover pills"
        ],
        "redFlags": [
          "Fever >= 38 C, chills, or flank/back tenderness suggests ascending renal involvement (acute pyelonephritis)",
          "Nausea, vomiting, gross hematuria, or urinary symptoms during pregnancy require urgent care"
        ],
        "principleToAction": [
          {
            "principle": "Post-void residual >40 mL acts as a continuous bacterial incubator",
            "action": "Allow unhurried complete voiding and eliminate multi-hour holding habits"
          },
          {
            "principle": "The trigone is densely innervated and hyper-reactive when congested",
            "action": "Dilute urine with plain water and avoid bladder-irritating stimulants during recovery"
          }
        ],
        "commonMyths": [
          {
            "myth": "Drinking less water helps reduce painful bathroom trips during a UTI",
            "reality": "Restricting fluids concentrates irritants and bacteria while halting washout, intensifying burning and raising ascending risk."
          }
        ]
      },
      "stone_obstruction_pyelo": {
        "badge": "Obstruction Red Flag",
        "title": "Bladder-Neck Calculus Impaction / Ascending Reflux Emergency",
        "mechanismBrief": "A spiculated calcium oxalate stone has descended and wedged into the internal urethral orifice. Isometric detrusor spasm spikes intravesical pressure toward 45–58 cmH2O with >100 mL residual urine, risking acute urinary retention and pressurized bacterial reflux up the ureters.",
        "symptoms": [
          "Abrupt urinary stream interruption, dribbling, or complete inability to void (acute retention)",
          "Painful suprapubic distension with perineal radiation or visible blood in urine",
          "With ascending infection: high fever, rigors, and severe unilateral or bilateral flank pain"
        ],
        "possibleConditions": [
          "Acute bladder-neck calculus impaction / acute urinary retention",
          "Obstructive ascending UTI / pyelonephritis emergency risk"
        ],
        "temporaryActions": [
          "Do not force straining or press hard on a distended lower abdomen",
          "Do not aggressively chug large volumes of water if unable to pass urine, as this worsens intravesical pressure",
          "Go immediately to an emergency department or urology clinic for imaging, decompression, and urgent infection care"
        ],
        "redFlags": [
          "Complete inability to urinate with painful lower abdominal fullness (acute urinary retention)",
          "High fever, chills, severe flank pain, dizziness, or rapid pulse (urosepsis warning)",
          "Heavy gross hematuria or blood clots blocking urinary outflow"
        ],
        "principleToAction": [
          {
            "principle": "Adding fluid volume behind a complete mechanical blockage rapidly escalates wall tension and ureteral reflux pressure",
            "action": "Prioritize emergency mechanical decompression over attempting to flush out an impacted stone at home"
          },
          {
            "principle": "Obstruction combined with infected urine can deteriorate rapidly",
            "action": "Treat fever plus urinary obstruction as an immediate emergency"
          }
        ],
        "commonMyths": [
          {
            "myth": "Jumping and forcing massive water intake will always pop a jammed stone out",
            "reality": "When outlet obstruction prevents voiding or fever is present, forcing fluids dangerously spikes bladder and renal pelvic pressure."
          }
        ]
      }
    },
    boneStates: {
      "robust_remodeling": {
        "badge": "Balanced",
        "title": "Robust Remodeling · Dense Load-Bearing Lattice",
        "mechanismBrief": "Osteoblast repair stays tightly coupled to osteoclast renewal. Principal stress arcades and transverse struts remain intact with healthy porosity (~58–68%) and strong compressive reserve.",
        "symptoms": [
          "No deep skeletal ache during walking, stair climbing, or resistance loading",
          "Stable posture and height with resilient load tolerance"
        ],
        "possibleConditions": [
          "Healthy peak or maintained bone mass",
          "Balanced mechanical loading and adequate calcium/vitamin D status"
        ],
        "temporaryActions": [
          "Maintain 2–3 weekly resistance sessions alongside regular weight-bearing walking",
          "Sustain dietary calcium (dairy, tofu, leafy greens) paired with sensible sunlight exposure",
          "Limit smoking, heavy alcohol, and excess sodium that accelerate urinary calcium loss"
        ],
        "redFlags": [
          "Long-term systemic steroids, early menopause, or parental hip fracture history warrant proactive baseline bone screening even without symptoms"
        ],
        "principleToAction": [
          {
            "principle": "Intermittent dynamic strain suppresses osteocyte sclerostin far more strongly than static posture",
            "action": "Pair daily walking with progressive lower-limb resistance exercises to reinforce the femoral neck"
          },
          {
            "principle": "Peak bone mass sets the structural margin for later decades",
            "action": "Invest early in load-bearing strength and mineral nutrition rather than attempting catch-up late"
          }
        ],
        "commonMyths": [
          {
            "myth": "Simmering bone broth is a high-calcium bone builder",
            "reality": "Bone mineral is bound in poorly soluble hydroxyapatite; prolonged simmering releases minimal calcium compared with dairy, calcium-set tofu, or dark leafy greens."
          }
        ]
      },
      "osteopenia_warning": {
        "badge": "Osteopenia",
        "title": "Low Bone Mass (T -1.0 to -2.5) · Load or Mineral Deficit",
        "mechanismBrief": "Sedentary unloading or low calcium/vitamin D blunts osteogenesis and nudges PTH upward. Net remodeling turns negative, thinning secondary struts and initiating the quadratic strength decline.",
        "symptoms": [
          "Usually silent with no localized pain in early bone loss",
          "Occasional postural back fatigue after prolonged standing or carrying loads"
        ],
        "possibleConditions": [
          "WHO Osteopenia (BMD T-score between -1.0 and -2.5 SD)",
          "Indoor lifestyle vitamin D insufficiency or disuse bone loss"
        ],
        "temporaryActions": [
          "Rebuild progressive weight-bearing and resistance training to re-engage Wolff's mechanotransduction",
          "Audit dietary calcium and sunlight; consider clinician-guided serum 25(OH)D testing",
          "Establish a baseline DXA scan to track bone trajectory over time"
        ],
        "redFlags": [
          "A wrist or ankle fracture from a simple standing-height slip warrants timely orthopedic or endocrine evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Before transverse struts fully perforate, trabecular thickness still responds favorably to load and mineral repletion",
            "action": "Intervene during osteopenia while 3D lattice connectivity remains intact"
          },
          {
            "principle": "Active vitamin D governs intestinal calcium transport efficiency",
            "action": "Address sunlight/vitamin D alongside dietary calcium instead of relying on isolated calcium intake"
          }
        ],
        "commonMyths": [
          {
            "myth": "A normal blood calcium lab rules out calcium deficiency and osteoporosis",
            "reality": "PTH vigorously strips calcium from bone to hold serum calcium steady; normal serum levels mask ongoing skeletal depletion."
          }
        ]
      },
      "osteoporosis_thinning": {
        "badge": "Osteoporosis",
        "title": "Osteoporosis (T <= -2.5) · Strut Thinning & Perforation",
        "mechanismBrief": "Elevated RANKL/OPG resorption outpaces osteoblast refilling. Secondary transverse trabeculae perforate and disconnect, porosity rises past 78%, and compressive strength drops sharply.",
        "symptoms": [
          "Dull, diffuse low-back ache worse when standing long or lifting",
          "Gradual height loss or subtle forward spinal rounding",
          "Markedly higher fracture susceptibility from low-energy slips"
        ],
        "possibleConditions": [
          "Primary osteoporosis (postmenopausal high-turnover or age-related)",
          "Secondary osteoporosis (chronic glucocorticoids, hyperthyroidism, malabsorption)"
        ],
        "temporaryActions": [
          "Schedule formal DXA bone densitometry and bone-turnover evaluation with an endocrinologist or orthopedist",
          "Fall-proof living spaces: remove loose rugs, install bath grab bars and non-slip mats, improve night lighting",
          "Favor supervised low-impact balance and posture-strengthening work; avoid loaded spinal flexion or twisting"
        ],
        "redFlags": [
          "Sudden localized spinal pain or rapid height drop requires prompt imaging to check for vertebral compression fracture",
          "Hip or groin pain with inability to bear weight after a fall demands emergency medical transport"
        ],
        "principleToAction": [
          {
            "principle": "Quadratic strength loss from trabecular perforation rarely reverses with diet alone once resorption is markedly uncoupled",
            "action": "Combine fall prevention with specialist medical evaluation to discuss evidence-based bone-protective therapy"
          },
          {
            "principle": "Most hip fractures are triggered by a preventable household fall",
            "action": "Target leg strength, balance training, and home hazard removal immediately"
          }
        ],
        "commonMyths": [
          {
            "myth": "People with osteoporosis should stay in bed and avoid all exercise",
            "reality": "Immobilization accelerates disuse bone resorption and muscle wasting, sharply increasing fall risk; safe, supervised strength and balance training is protective."
          }
        ]
      },
      "fragility_fracture_risk": {
        "badge": "High Fragility",
        "title": "Severe Fragility · High Hip & Vertebral Fracture Alert",
        "mechanismBrief": "Severe osteoclast hyper-resorption combined with unloading and mineral depletion thins the cortex and hollows the cancellous lattice (porosity > 85%, T <= -3.2 SD), leaving less than a third of normal compressive strength.",
        "symptoms": [
          "New bone pain triggered by light bending, coughing, bumpy rides, or minor bumps",
          "Notable height reduction (> 3–4 cm), kyphosis, or prior low-trauma fragility fracture"
        ],
        "possibleConditions": [
          "Severe established osteoporosis with imminent fracture risk",
          "Possible occult vertebral compression fractures or secondary metabolic bone disease"
        ],
        "temporaryActions": [
          "Avoid forward-bent lifting, high-impact twisting, climbing stools, or walking on wet floors unassisted",
          "Arrange prompt specialist bone-metabolism and fall-prevention assessment with family support",
          "Deploy full home fall protection: non-slip closed-heel footwear, bedside rails, and medication dizziness review"
        ],
        "redFlags": [
          "Any fall causing hip/groin pain, limb shortening, or inability to stand is a hip-fracture emergency—call emergency services immediately",
          "Acute severe back pain with leg numbness or weakness requires urgent evaluation for vertebral collapse and nerve compression"
        ],
        "principleToAction": [
          {
            "principle": "Without transverse tie-struts, slender vertical columns fail abruptly via Euler buckling under modest load",
            "action": "Eliminate spinal shear bending (hinge at knees/hips) and prioritize immediate specialist medical management"
          },
          {
            "principle": "Imminent re-fracture risk peaks within 1–2 years after a first fragility fracture",
            "action": "Treat the underlying bone-remodeling deficit alongside fracture recovery rather than fixing the break alone"
          }
        ],
        "commonMyths": [
          {
            "myth": "Shrinking height and a hunched back are harmless normal signs of aging",
            "reality": "Progressive height loss and kyphosis commonly reflect stacked vertebral compression fractures—an urgent warning of severe skeletal fragility."
          }
        ]
      }
    },
    muscleStates: {
      "adaptive_remodeling": {
        "badge": "Adaptive",
        "title": "Adaptive Stimulus · Myofiber Remodeling & Supercompensation",
        "mechanismBrief": "Moderate mechanical load induces controlled micro-remodeling without excessive microvascular leakage. Solid hydration and electrolyte reserves keep spinal motor control calm, enabling full supercompensation within 1–2 days.",
        "symptoms": [
          "Mild post-session tightness or pleasant muscle fullness without sharp tenderness",
          "Unrestricted joint range of motion and comfortable daily movement",
          "Strength and readiness rebound smoothly within 24–48 h"
        ],
        "possibleConditions": [
          "Well-dosed progressive resistance or aerobic conditioning",
          "Productive myofibrillar adaptation and supercompensation window"
        ],
        "temporaryActions": [
          "Rehydrate and pair balanced protein with carbohydrates to fuel myofibrillar synthesis",
          "Prioritize 7–9 h of sleep to protect overnight tissue remodeling",
          "Keep weekly load progressions gradual (roughly 10–15% increments)"
        ],
        "redFlags": [
          "Sudden sharp tearing pain or an audible pop warrants stopping immediately",
          "Unexplained progressive unilateral swelling, warmth, or worsening focal tenderness needs evaluation"
        ],
        "principleToAction": [
          {
            "principle": "Controlled mechanical tension drives remodeling without runaway edema",
            "action": "Maintain steady progressive overload rather than chasing extreme soreness"
          },
          {
            "principle": "Balanced hydration preserves resting neuromuscular excitability",
            "action": "Routine hydration and warm-up keep cramp risk minimal"
          }
        ],
        "commonMyths": [
          {
            "myth": "No soreness the next day means the workout did nothing.",
            "reality": "Soreness tracks novel eccentric micro-disruption, not long-term strength or hypertrophy gains."
          }
        ]
      },
      "doms_microtear": {
        "badge": "DOMS",
        "title": "Eccentric Overload DOMS · Z-Line Microtear & 24–72 h Soreness",
        "mechanismBrief": "Unaccustomed or heavy eccentric tension causes Z-line streaming across stressed sarcomeres. Local macrophage cleanup and modest inflammatory exudate peak 24–72 h later, sensitizing free nerve endings.",
        "symptoms": [
          "Minimal pain right after exercise, rising sharply at 12–24 h and peaking around 48 h",
          "Deep aching stiffness, tenderness to pressure, and discomfort walking downstairs",
          "Temporary 15–30% dip in peak strength that resolves over 3–5 days"
        ],
        "possibleConditions": [
          "Classic Delayed-Onset Muscle Soreness (DOMS) after eccentric overload",
          "Mild Grade I overuse myofibrillar micro-injury"
        ],
        "temporaryActions": [
          "Use gentle active recovery (easy walking or light cycling) to support circulation",
          "Prioritize hydration, protein intake, and sleep; keep stretching mild rather than forced",
          "Defer heavy eccentric sets on the same muscle group until tenderness subsides"
        ],
        "redFlags": [
          "Dark tea- or cola-colored urine or sharp drop in urine output (urgent evaluation for rhabdomyolysis)",
          "Soreness worsening past 5–7 days or severe rock-hard swelling with distal numbness"
        ],
        "principleToAction": [
          {
            "principle": "24–72 h soreness comes from Z-line repair inflammation, not retained lactic acid",
            "action": "Skip aggressive deep pummeling meant to 'flush lactate'; choose gentle movement and rest"
          },
          {
            "principle": "The Repeated Bout Effect rapidly fortifies sarcomeres against future eccentric shear",
            "action": "Re-introduce the movement progressively after recovery—subsequent bouts will hurt far less"
          }
        ],
        "commonMyths": [
          {
            "myth": "Next-day soreness is trapped lactic acid that must be smashed out with deep massage.",
            "reality": "Blood lactate normalizes within ~1 hour post-exercise; brutal pressure on micro-torn fibers can worsen capillary seepage."
          }
        ]
      },
      "neurogenic_cramp": {
        "badge": "Cramp Risk",
        "title": "Fatigue & Dehydration Imbalance · NMJ High-Frequency Painful Cramp",
        "mechanismBrief": "Fluid-electrolyte depletion combined with neuromuscular fatigue amplifies spindle (Ia) excitation while blunting Golgi tendon organ (Ib) inhibition, unleashing sustained alpha-motor bursts at the NMJ.",
        "symptoms": [
          "Sudden knotting spasm in the calf, hamstring, or foot arch with a palpable hard ridge",
          "Involuntary joint lock (e.g., plantarflexed foot) lasting seconds to minutes",
          "Lingering focal tightness or tenderness for hours to 1–2 days afterward"
        ],
        "possibleConditions": [
          "Exercise-Associated Muscle Cramp (EAMC)",
          "Dehydration- or fatigue-related nocturnal calf cramping"
        ],
        "temporaryActions": [
          "Stop immediately and apply a slow, gentle 20–30 s static stretch opposing the cramped muscle (e.g., slow ankle dorsiflexion for calf cramp)",
          "Once released, sip fluids containing balanced sodium and potassium electrolytes",
          "Warm and relax the area gently while reviewing training load and sleep debt"
        ],
        "redFlags": [
          "Dizziness, nausea, confusion, or high body temperature (seek urgent care for heat illness or severe electrolyte disturbance)",
          "Frequent unexplained cramps or persistent unilateral calf swelling, redness, and warmth"
        ],
        "principleToAction": [
          {
            "principle": "Slow passive lengthening loads the Golgi tendon organ and reinstates Ib spinal inhibition",
            "action": "Breathe steadily and stretch slowly rather than shaking or forcing the cramped limb"
          },
          {
            "principle": "Dehydration plus local fatigue lowers the alpha-motor firing threshold",
            "action": "Pace hydration and electrolytes across prolonged hot sessions and avoid abrupt exhaustion spikes"
          }
        ],
        "commonMyths": [
          {
            "myth": "All muscle cramps are caused by calcium deficiency.",
            "reality": "Exercise and fatigue cramps are far more strongly driven by altered spinal reflex control, dehydration, and sodium-potassium shifts."
          }
        ]
      },
      "acute_sprain_hematoma": {
        "badge": "Urgent",
        "title": "Acute Sprain/Strain Worsened by Early Heat or Rubbing · Edema Escalation",
        "mechanismBrief": "High shear tearing compounded by heat packs, vigorous rubbing, alcohol liniments, or forced stretching within 24–48 h dilates ruptured capillaries and breaks nascent clots, multiplying hematoma and prolonging recovery.",
        "symptoms": [
          "Pronounced focal swelling, tight glossy skin, and rapidly spreading bruising",
          "Throbbing pain at rest with marked loss of weight-bearing or active contraction",
          "Swelling and pain noticeably worsen the day after heat or vigorous massage"
        ],
        "possibleConditions": [
          "Grade II–III acute muscle strain or ligament sprain with local hematoma",
          "Secondary microvascular re-bleeding aggravated by early heat or deep rubbing"
        ],
        "temporaryActions": [
          "Stop all heat packs, alcohol rubs, deep kneading, and forced range-of-motion tests immediately",
          "Follow acute PEACE: Protect the tissue (P), gently Elevate above heart level (E), and apply comfortable non-constricting Compression (C)",
          "Avoid forcing weight-bearing or aggressive manipulation; arrange prompt orthopedic or sports-medicine evaluation"
        ],
        "redFlags": [
          "Audible snap/pop at injury, joint instability, complete inability to bear weight, or a palpable defect in the muscle belly",
          "Extreme tense swelling with distal numbness, pallor, or cold toes/fingers (urgent evaluation for compartment syndrome or neurovascular compromise)",
          "Visible deformity or focal bony tenderness requiring imaging to rule out fracture or complete rupture"
        ],
        "principleToAction": [
          {
            "principle": "Early torn capillaries need stable fibrin clotting; heat and kneading reopen vessels",
            "action": "Guard the first 48 h with protection, elevation, and gentle compression—never try to 'rub out' fresh swelling"
          },
          {
            "principle": "Subacute LOVE introduces pain-guided progressive load to align healing collagen",
            "action": "Once severe rupture is excluded and swelling settles, rebuild mobility and load gradually under clinical guidance"
          }
        ],
        "commonMyths": [
          {
            "myth": "The more swollen a fresh sprain is, the harder you should rub it with hot liniment to disperse the bruise.",
            "reality": "Early deep rubbing and heat dilate broken microvessels and shear fresh fibrin plugs, turning mild seepage into an extensive hematoma."
          }
        ]
      }
    },
  },
};
