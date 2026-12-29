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
