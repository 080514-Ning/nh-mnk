import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Check, Compass, Link2, Pause, Play, RotateCcw, Tag, X } from 'lucide-react';
import type { AirwayOutput, AirwayParams } from '../engines/airway';
import type { AlveolusOutput, AlveolusParams } from '../engines/alveolus';
import type { BrainOutput, BrainParams } from '../engines/brain';
import type { ImmuneOutput, ImmuneParams } from '../engines/immune';
import type { EarOutput, EarParams } from '../engines/ear';
import type { EyeOutput, EyeParams } from '../engines/eye';
import type { HeartOutput, HeartParams } from '../engines/heart';
import type { LiverOutput, LiverParams } from '../engines/liver';
import type { NephronOutput, NephronParams } from '../engines/nephron';
import type { SkinOutput, SkinParams } from '../engines/skin';
import type { StomachOutput, StomachParams } from '../engines/stomach';
import type { VeinOutput, VeinParams } from '../engines/vein';
import type { SpineOutput, SpineParams } from '../engines/spine';
import type { ThyroidOutput, ThyroidParams } from '../engines/thyroid';
import type { ToothOutput, ToothParams } from '../engines/tooth';
import type { GallbladderOutput, GallbladderParams } from '../engines/gallbladder';
import type { PancreasOutput, PancreasParams } from '../engines/pancreas';
import type { TumorOutput, TumorParams } from '../engines/tumor';
import type { PelvisMaleOutput, PelvisMaleParams } from '../engines/pelvisMale';
import type { PelvisFemaleOutput, PelvisFemaleParams } from '../engines/pelvisFemale';
import type { KneeOutput, KneeParams } from '../engines/knee';
import type { ColonOutput, ColonParams } from '../engines/colon';
import type { SinusOutput, SinusParams } from '../engines/sinus';
import type { BladderOutput, BladderParams } from '../engines/bladder';
import type { BoneOutput, BoneParams } from '../engines/bone';
import type { MuscleOutput, MuscleParams } from '../engines/muscle';
import type { Lang, OrganId, TranslationBundle } from '../i18n/translations';
import type { FishbonePropSpec, MythPropId, MythStance } from '../data/storyboards';
import type { PresetJumpOrigin } from './PracticalFinderModal';
import { ScaleBarBadge } from './ScaleBarBadge';

export interface ActiveViewportProp {
  propId: MythPropId;
  mode: MythStance;
  progress: number;
  spec?: FishbonePropSpec;
}

export type AlveolusFocusParam =
  | 'ventilation'
  | 'membraneThickness'
  | 'bloodFlow'
  | 'inspiredO2Pct';

interface OrganViewportProps {
  t: TranslationBundle;
  lang: Lang;
  organ: OrganId;
  theme: 'light' | 'dark';
  modelVersion: number;
  guidedStep: number;
  presetOriginBanner?: PresetJumpOrigin | null;
  onDismissPresetBanner?: () => void;
  onResetFromBanner?: () => void;
  activeProp?: ActiveViewportProp | null;
  onUserCameraInteract?: () => void;
  viewportTransitioning?: boolean;
  storyboardFooterSlot?: React.ReactNode;
  alveolusParams: AlveolusParams;
  alveolusOut: AlveolusOutput;
  alveolusFocusParam?: AlveolusFocusParam | null;
  nephronParams: NephronParams;
  nephronOut: NephronOutput;
  stomachParams: StomachParams;
  stomachOut: StomachOutput;
  heartParams: HeartParams;
  heartOut: HeartOutput;
  skinParams: SkinParams;
  skinOut: SkinOutput;
  earParams: EarParams;
  earOut: EarOutput;
  earTurnPulseId?: number;
  eyeParams: EyeParams;
  eyeOut: EyeOutput;
  liverParams: LiverParams;
  liverOut: LiverOutput;
  brainParams: BrainParams;
  brainOut: BrainOutput;
  immuneParams: ImmuneParams;
  immuneOut: ImmuneOutput;
  airwayParams: AirwayParams;
  airwayOut: AirwayOutput;
  veinParams: VeinParams;
  veinOut: VeinOutput;
  spineParams: SpineParams;
  spineOut: SpineOutput;
  thyroidParams: ThyroidParams;
  thyroidOut: ThyroidOutput;
  toothParams: ToothParams;
  toothOut: ToothOutput;
  gallbladderParams: GallbladderParams;
  gallbladderOut: GallbladderOutput;
  pancreasParams: PancreasParams;
  pancreasOut: PancreasOutput;
  tumorParams: TumorParams;
  tumorOut: TumorOutput;
  pelvisMaleParams: PelvisMaleParams;
  pelvisMaleOut: PelvisMaleOutput;
  pelvisFemaleParams: PelvisFemaleParams;
  pelvisFemaleOut: PelvisFemaleOutput;
  kneeParams: KneeParams;
  kneeOut: KneeOutput;
  colonParams: ColonParams;
  colonOut: ColonOutput;
  sinusParams: SinusParams;
  sinusOut: SinusOutput;
  bladderParams: BladderParams;
  bladderOut: BladderOutput;
  boneParams: BoneParams;
  boneOut: BoneOutput;
  muscleParams: MuscleParams;
  muscleOut: MuscleOutput;
}

interface ProjectedCallout {
  key: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

interface CurvedFlowArrow {
  group: THREE.Group;
  material: THREE.MeshStandardMaterial;
}

function disposeMaterial(mat: THREE.Material) {
  const matRecord = mat as unknown as Record<string, unknown>;
  for (const key of Object.keys(matRecord)) {
    const val = matRecord[key];
    if (val && typeof val === 'object' && (val as THREE.Texture).isTexture) {
      (val as THREE.Texture).dispose();
    }
  }
  mat.dispose();
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) {
      mat.forEach(disposeMaterial);
    } else if (mat) {
      disposeMaterial(mat);
    }
  });
}

const ALVEOLUS_ANCHORS: Record<string, [number, number, number]> = {
  sac: [-0.95, 0.72, 0.28],
  barrier: [0.34, -0.82, 0.36],
  venous: [-1.42, -1.14, 0.38],
  arterial: [1.46, 0.34, 0.22],
};

const NEPHRON_ANCHORS: Record<string, [number, number, number]> = {
  afferent: [-1.98, 0.86, 0.24],
  glomerulus: [-0.68, 0.56, 0.34],
  capsule: [-0.78, -0.68, 0.26],
  tubule: [1.38, 0.16, 0.26],
  peritubular: [0.34, -1.12, -0.1],
};

// Stomach anchors & tilt sign (aligned to stomach-artist #10 exact coordinates)
const STOMACH_ANCHORS: Record<string, [number, number, number]> = {
  esophagus: [0.06, 1.66, 0.16],
  les: [-0.18, 1.14, 0.24],
  fundus: [1.38, 0.72, 0.18],
  mucus: [0.88, 0.12, 0.04],
  acid: [0.38, -0.96, 0.24],
  pylorus: [-1.42, -0.44, 0.22],
};

// Heart anchors (aligned to heart-artist #67 exact coordinates)
const HEART_ANCHORS: Record<string, [number, number, number]> = {
  aorta: [0.46, 1.88, 0.08],
  aorticValve: [0.06, 0.78, 0.28],
  mitralValve: [1.06, 0.22, 0.14],
  coronary: [0.44, 0.44, 0.68],
  plaque: [0.28, -0.26, 0.9],
  myocardium: [1.02, -1.4, 0.72],
};

// Skin anchors (aligned to skin-artist #66 exact coordinates)
const SKIN_ANCHORS: Record<string, [number, number, number]> = {
  epidermis: [-0.18, 1.18, 0.86],
  dermis: [-1.78, 0.42, 0.66],
  capillary: [0.08, 0.78, 0.82],
  sweatGland: [1.36, -0.34, 0.84],
  pore: [1.3, 1.24, 0.8],
  fat: [0.05, -1.16, 0.88],
};

// Ear anchors (calibrated for zero pill overlap & clear of top-left header scrim)
const EAR_ANCHORS: Record<string, [number, number, number]> = {
  cochlea: [1.46, -0.14, 0.42],
  utricle: [0.46, 0.42, 0.1],
  posteriorCanal: [-1.88, -0.82, -0.16],
  orthoCanals: [0.38, 1.62, 0.18],
  cupula: [-0.28, -0.82, 0.14],
  otoliths: [-0.36, 0.04, 0.08],
};

// Eye anchors (aligned to eye-artist #118 exact coordinates)
const EYE_ANCHORS: Record<string, [number, number, number]> = {
  cornea: [-1.64, 0.34, 0.06],
  iris: [-0.95, 0.52, 0.06],
  lens: [-0.58, -0.14, 0.06],
  drainAngle: [-0.92, 0.82, 0.06],
  ciliary: [-0.64, -0.78, 0.06],
  opticNerve: [1.76, -0.05, 0.06],
};

// Liver anchors (aligned to liver-artist #117 exact coordinates)
const LIVER_ANCHORS: Record<string, [number, number, number]> = {
  portalTriad: [-1.6, 0.34, 1.58],
  sinusoid: [0.48, -0.67, 1.01],
  hepatocytes: [1.23, 1.23, -0.27],
  centralVein: [0.01, 0.3, 0.21],
  zone3: [-0.2, -0.35, 0.4],
  gshShield: [-0.71, 1.12, 0.1],
};

// Brain anchors (aligned to brain-artist #119 exact coordinates)
const BRAIN_ANCHORS: Record<string, [number, number, number]> = {
  skull: [1.52, 1.48, 0.28],
  artery: [-1.54, -0.44, 0.36],
  hematoma: [-1.22, 0.58, 0.44],
  csf: [0.32, 0.36, 0.42],
  cortex: [1.12, 0.62, 0.38],
  brainstem: [0.04, -1.16, 0.32],
};

// Immune anchors (aligned to build_immune.py larynx & mast-cell coronal cutaway)
const IMMUNE_ANCHORS: Record<string, [number, number, number]> = {
  mastCell: [-1.28, -0.32, 0.66],
  capillary: [-1.04, 0.56, 0.38],
  vocalCords: [0.84, 0.34, 0.42],
  glottis: [0.02, -0.34, 0.36],
  epiglottis: [0.36, 1.06, 0.28],
  smoothMuscle: [0.68, -1.24, 0.38],
};

// Airway anchors (aligned to blender/build_airway.py mid-sagittal cutaway coordinates)
const AIRWAY_ANCHORS: Record<string, [number, number, number]> = {
  epiglottis: [-0.26, 0.94, 0.22],
  glottis: [-0.14, 0.36, 0.24],
  trachea: [-0.46, -0.02, 0.22],
  esophagus: [0.56, 0.14, 0.22],
  lungBellows: [-0.62, -1.16, 0.26],
  diaphragm: [0.26, -1.64, 0.24],
};

// Vein anchors (aligned to blender/build_vein.py exact mesh coordinates)
const VEIN_ANCHORS: Record<string, [number, number, number]> = {
  muscle: [-1.22, 0.08, 0.34],
  valve: [0.46, -0.56, 0.22],
  thrombus: [-0.26, -0.44, 0.24],
  embolus: [0.06, 1.18, 0.24],
  wall: [0.62, 0.68, 0.22],
};

// Spine anchors (aligned to blender/build_spine.py exact mesh coordinates)
const SPINE_ANCHORS: Record<string, [number, number, number]> = {
  vertebra: [-0.62, 0.96, 0.34],
  annulus: [-1.18, -0.44, 0.36],
  nucleus: [-0.46, 0.06, 0.38],
  herniation: [0.38, 0.38, 0.36],
  nerve: [0.92, -0.56, 0.50],
};

// Tooth anchors (aligned to blender/build_tooth.py exact mesh coordinates)
const TOOTH_ANCHORS: Record<string, [number, number, number]> = {
  enamel: [-0.28, 1.24, 0.16],
  cariesPit: [0.84, 0.76, 0.18],
  dentinTubules: [0.46, 0.68, 0.14],
  pulpNerve: [-0.08, 0.30, 0.16],
};

// Thyroid anchors (aligned to blender/build_thyroid.py exact mesh coordinates)
const THYROID_ANCHORS: Record<string, [number, number, number]> = {
  pituitary: [0.42, 1.58, 0.22],
  gland: [-0.88, -0.18, 0.54],
  follicle: [0.84, 0.24, 0.64],
  colloid: [0.84, -0.16, 0.72],
  tshAxis: [-1.18, 0.68, 0.34],
  t4Axis: [1.22, 0.72, 0.38],
};

// Gallbladder anchors (aligned to blender/build_gallbladder.py exact mesh coordinates)
const GALLBLADDER_ANCHORS: Record<string, [number, number, number]> = {
  liverBed: [-0.72, 0.92, -0.05],
  mucosa: [-0.46, -0.10, 0.24],
  fundusStones: [-0.74, -0.74, 0.26],
  cysticNeck: [0.28, 0.36, 0.24],
  cbd: [0.78, -0.20, 0.20],
  oddi: [1.08, -0.84, 0.24],
};

// Pancreas anchors (aligned to blender/build_pancreas.py exact mesh coordinates)
const PANCREAS_ANCHORS: Record<string, [number, number, number]> = {
  islet: [0.86, 1.18, 0.48],
  parenchyma: [0.46, -0.18, 0.34],
  duct: [0.06, 0.08, 0.36],
  vater: [-0.84, -0.26, 0.38],
  bile: [-0.68, 0.94, -0.22],
  duodenum: [-1.26, -0.52, 0.24],
};

// Knee Joint anchors (aligned to blender/build_knee.py exact mesh coordinates, spaced for zero callout overlap)
const KNEE_ANCHORS: Record<string, [number, number, number]> = {
  cartilage: [0.06, 0.56, 0.30],
  meniscus: [0.22, -0.34, 0.30],
  cruciate: [-0.36, 0.06, 0.24],
  synovium: [0.92, 0.28, 0.18],
  urateTophi: [0.82, -0.02, 0.30],
  patellaRef: [-1.08, 0.54, 0.24],
};

// Colon anchors (aligned to blender/build_colon.py exact mesh coordinates, spaced for zero callout overlap)
const COLON_ANCHORS: Record<string, [number, number, number]> = {
  haustra: [-1.04, -0.82, 0.04],
  mucosa: [0.16, 0.34, 0.20],
  vessels: [-0.08, -0.18, -0.20],
  mucus: [-0.86, 0.68, 0.22],
  bolus: [0.02, -1.04, 0.02],
  polyp: [1.08, -0.06, 0.05],
  crypt: [0.98, 1.06, 0.36],
};

// Sinus & Nasal Cavity anchors (aligned to blender/build_sinus.py exact mesh coordinates, spaced for zero callout overlap)
const SINUS_ANCHORS: Record<string, [number, number, number]> = {
  frontal: [0.28, 0.90, 0.14],
  ethmoid: [-0.45, 0.44, 0.14],
  maxillary: [-1.18, -0.42, 0.18],
  omc: [-0.72, 0.06, 0.16],
  turbinates: [0.68, -0.02, 0.22],
  kiesselbach: [-0.36, -0.68, 0.18],
  eustachian: [0.76, -0.68, -0.20],
  ciliaInset: [1.62, 0.90, 0.28],
};

// Urinary Bladder anchors (aligned to blender/build_bladder.py exact mesh coordinates)
const BLADDER_ANCHORS: Record<string, [number, number, number]> = {
  detrusorRugae: [0.0, 0.54, -0.5],
  ureteralOrificeRight: [-0.36, -0.02, -0.56],
  ureteralOrificeLeft: [0.36, -0.02, -0.56],
  trigonePlate: [0.0, -0.26, -0.54],
  urineMeniscus: [0.0, -0.22, -0.06],
  oxalateCrystals: [-0.22, -0.48, -0.14],
  bladderNeckCalculus: [0.0, -0.55, -0.04],
  internalSphincter: [0.0, -0.84, 0.02],
  externalSphincter: [0.0, -1.1, 0.02],
};

// Bone Remodeling & Proximal Femur anchors (aligned to blender/build_bone.py exact mesh coordinates)
const BONE_ANCHORS: Record<string, [number, number, number]> = {
  femoralHeadArc: [0.68, 0.88, 0.02],
  trabecularCore: [0.14, 0.48, 0.02],
  corticalCalcar: [0.04, 0.06, 0.04],
  osteoclastSite: [0.16, 0.38, 0.0],
  osteoblastRim: [0.34, 0.62, 0.0],
  marrowSinusoids: [-0.24, -0.74, 0.0],
};

// Skeletal Muscle Microtear, NMJ Cramp & Acute Edema anchors (aligned to blender/build_muscle.py)
const MUSCLE_ANCHORS: Record<string, [number, number, number]> = {
  tendonAttachment: [-1.14, 0.0, 0.14],
  fascicleBelly: [-0.24, 0.06, 0.34],
  myofibrilCore: [0.84, 0.08, 0.26],
  zLineMicrotear: [1.10, -0.11, 0.29],
  edemaZone: [0.48, -0.26, 0.26],
  motorNerveNmj: [0.72, 0.28, 0.24],
  capillaryArcade: [-0.08, -0.32, 0.34],
};

// Tumor Microenvironment anchors (aligned to blender/build_tumor.py exact mesh coordinates)
const TUMOR_ANCHORS: Record<string, [number, number, number]> = {
  normalEpi: [-1.42, 0.54, 0.76],
  atypia: [0.02, 1.02, 0.78],
  basementMembrane: [1.28, 0.0, 0.94],
  invasion: [0.06, -0.44, 0.88],
  angiogenesis: [0.54, -0.62, 0.92],
  capillary: [-1.32, -0.96, 0.88],
  tcell: [-0.84, -0.48, 0.94],
  pdl1: [0.68, 0.46, 0.84],
};

// Male Pelvis (Spermatic Cord & Testicular Torsion) anchors aligned to blender/build_pelvis_male.py
const PELVIS_MALE_ANCHORS: Record<string, [number, number, number]> = {
  cord: [0.22, 1.48, 0.34],
  artery: [-0.58, 0.88, 0.38],
  vein: [0.62, 0.82, 0.38],
  torsionAxis: [0.04, 0.38, 0.42],
  testis: [-0.1, -0.68, 0.62],
  epididymis: [0.78, -0.35, 0.44],
};

// Female Pelvis (Corpus Luteum Rupture & Douglas Pouch Hemoperitoneum) anchors aligned to blender/build_pelvis_female.py
const PELVIS_FEMALE_ANCHORS: Record<string, [number, number, number]> = {
  uterus: [-1.22, 0.14, 0.34],
  tube: [0.56, 1.08, 0.3],
  ovary: [0.32, -0.46, 0.44],
  corpusLuteum: [0.72, 0.54, 0.44],
  ruptureSite: [1.38, -0.1, 0.44],
  douglasPouch: [-0.05, -1.16, 0.42],
};

// Standard anterior view: patient's left (gastric fundus) sits on viewer's right (+X).
// Tilting Z by -0.52 rad lowers +X (fundus) downward -> gravity traps acid in fundus away from LES!
// Tilting Z by +0.58 rad lowers -X / tips fundus upward -> acid pool presses directly onto LES!
const STOMACH_FUNDUS_IS_POS_X = true;

function createCurvedFlowArrow(
  points: THREE.Vector3[],
  colorHex: number,
  radius: number,
  disposableGeos: THREE.BufferGeometry[],
  disposableMats: THREE.Material[]
): CurvedFlowArrow {
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 28, radius, 12, false);
  const coneGeo = new THREE.ConeGeometry(radius * 2.55, radius * 5.2, 14);
  // Align cone tip along +Z so lookAt aims the arrowhead smoothly along the curve tangent
  coneGeo.rotateX(Math.PI / 2);

  const material = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.28,
    roughness: 0.34,
    metalness: 0.04,
    transparent: true,
    opacity: 0.85,
  });

  disposableGeos.push(tubeGeo, coneGeo);
  disposableMats.push(material);

  const tubeMesh = new THREE.Mesh(tubeGeo, material);
  const headMesh = new THREE.Mesh(coneGeo, material);
  const endPt = curve.getPointAt(0.995);
  const endTan = curve.getTangentAt(0.995).normalize();
  headMesh.position.copy(endPt);
  headMesh.lookAt(endPt.clone().add(endTan));

  const group = new THREE.Group();
  group.add(tubeMesh);
  group.add(headMesh);
  return { group, material };
}

// Unified 5-step 3D camera choreography across all 3 organs (Steps 0-3 focus specific anatomy; Step 4 = holistic overview)
const ORGAN_GUIDED_SHOTS: Record<
  OrganId,
  { pos: [number, number, number]; target: [number, number, number] }[]
> = {
  alveolus: [
    // Step 01: Alveolar duct & ventilation gradient
    { pos: [0.35, 0.55, 6.2], target: [0.15, 0.35, 0.0] },
    // Step 02: Intimate close-up on the 0.5 μm blood-gas barrier (framed cleanly below top-left title)
    { pos: [0.28, -0.45, 5.15], target: [0.15, -0.72, 0.25] },
    // Step 03: Foreground cutaway capillary & RBC hemoglobin oxygenation
    { pos: [0.75, -0.42, 4.9], target: [0.65, -0.52, 0.22] },
    // Step 04: Venous-to-duct CO2 reverse exhalation path
    { pos: [-0.15, 0.22, 6.5], target: [0.05, 0.15, 0.05] },
    // Step 05: Full balanced overview for holistic Outcome & Action review
    { pos: [0.05, 0.12, 7.6], target: [0.0, 0.06, 0.0] },
  ],
  nephron: [
    // Step 01: Afferent arteriole & glomerular filtration pressure
    { pos: [-1.05, 0.35, 5.75], target: [-0.98, 0.28, 0.05] },
    // Step 02: Bowman's capsule & size-selective ultrafiltration
    { pos: [-0.55, 0.12, 5.45], target: [-0.58, 0.15, 0.12] },
    // Step 03: SGLT2 active glucose reabsorption & peritubular capillary
    { pos: [0.88, -0.02, 5.25], target: [0.84, -0.06, 0.04] },
    // Step 04: Distal proximal tubule renal threshold & osmotic spillover
    { pos: [1.18, -0.66, 5.75], target: [1.15, -0.64, 0.08] },
    // Step 05: Full Nephron overview
    { pos: [0.0, -0.1, 8.5], target: [-0.02, -0.18, 0.0] },
  ],
  stomach: [
    // Step 01: Lower stomach cavity & gastric acid pool
    { pos: [0.28, -0.56, 6.05], target: [0.24, -0.64, -0.04] },
    // Step 02: Mucus-bicarbonate barrier & gastric rugae
    { pos: [0.55, 0.06, 5.45], target: [0.52, 0.06, -0.02] },
    // Step 03: LES anti-reflux sphincter & lower esophagus
    { pos: [0.02, 1.02, 5.35], target: [0.02, 1.0, 0.05] },
    // Step 04: Full J-shaped stomach for posture gravity tilt
    { pos: [-0.08, 0.08, 8.8], target: [-0.12, 0.02, 0.0] },
    // Step 05: Full Stomach overview
    { pos: [-0.08, 0.08, 8.8], target: [-0.12, 0.02, 0.0] },
  ],
  heart: [
    // Step 01: Valves & ventricular pumping (clean full-apex & aortic-arch framing)
    { pos: [0.15, 0.14, 8.45], target: [0.15, 0.1, 0.0] },
    // Step 02: Diastolic aortic root & coronary perfusion
    { pos: [-0.95, 0.55, 6.2], target: [0.28, 0.34, 0.32] },
    // Step 03: 35-deg oblique close-up on LAD coronary cutaway plaque window
    { pos: [-1.45, 0.26, 3.65], target: [0.32, -0.16, 0.62] },
    // Step 04: Supply-demand & anterior-apical ischemic myocardium zone
    { pos: [1.15, -0.35, 6.6], target: [0.56, -0.72, 0.36] },
    // Step 05: Full Heart overview
    { pos: [0.06, 0.08, 8.65], target: [0.06, 0.08, 0.0] },
  ],
  skin: [
    // Step 01: Set point & full skin thermoregulation block (skin-artist #66)
    { pos: [-0.25, 1.35, 8.2], target: [-0.08, 0.05, 0.05] },
    // Step 02: Close-up on dermal capillary loops & vasodilation valve
    { pos: [-0.15, 0.45, 5.25], target: [-0.08, 0.26, 0.68] },
    // Step 03: 35-deg oblique close-up on sweat gland coil, duct & surface pore evaporation
    { pos: [2.55, 1.15, 4.45], target: [0.92, 0.36, 0.68] },
    // Step 04: Full thermal balance & evaporative drift overview
    { pos: [0.45, 1.55, 7.85], target: [0.1, 0.16, 0.15] },
    // Step 05: Full Skin overview
    { pos: [0.0, 1.45, 8.65], target: [0.0, 0.04, 0.0] },
  ],
  ear: [
    // Step 01: 3-axis orthogonal semicircular canals gyroscope overview (clear of top-left header)
    { pos: [0.22, 0.28, 7.95], target: [-0.05, 0.24, 0.0] },
    // Step 02: Utricle macula -> posterior canal entry close-up
    { pos: [0.75, 0.25, 4.65], target: [-0.22, -0.22, -0.04] },
    // Step 03: Posterior canal ampulla cupula sail & dependent trough stones close-up
    { pos: [0.95, -0.35, 4.55], target: [-0.72, -0.82, -0.02] },
    // Step 04: Full Posterior Canal + Common Crus + Utricle loop for Epley gravity maneuver
    { pos: [-0.45, 0.08, 6.75], target: [-0.62, -0.22, -0.05] },
    // Step 05: Full Inner Ear labyrinth overview (clear of top-left header)
    { pos: [0.15, 0.26, 8.05], target: [-0.04, 0.24, 0.0] },
  ],
  eye: [
    { pos: [0.35, 0.14, 7.6], target: [0.35, 0.0, -0.15] },
    { pos: [-0.25, 0.32, 4.35], target: [-0.95, 0.22, -0.08] },
    { pos: [0.55, 0.55, 4.15], target: [-0.92, 0.35, -0.12] },
    { pos: [1.1, 0.18, 4.8], target: [1.15, -0.04, -0.18] },
    { pos: [0.4, 0.22, 7.8], target: [0.35, 0.0, -0.15] },
  ],
  liver: [
    { pos: [-2.25, 0.72, 5.85], target: [-1.15, 0.25, 1.05] },
    { pos: [0.85, 1.15, 5.95], target: [0.25, -0.42, 0.55] },
    { pos: [0.45, 0.95, 4.95], target: [-0.08, 0.22, 0.22] },
    { pos: [2.35, 1.35, 5.75], target: [0.05, 0.05, 0.12] },
    { pos: [0.25, 0.85, 8.25], target: [0.08, 0.05, -0.05] },
  ],
  brain: [
    { pos: [0.22, 0.14, 7.65], target: [0.0, 0.04, -0.1] },
    { pos: [-1.1, 0.45, 4.95], target: [-1.05, 0.38, 0.2] },
    { pos: [0.35, 0.26, 5.25], target: [0.05, 0.16, 0.15] },
    { pos: [0.25, -0.68, 5.05], target: [0.0, -0.82, 0.1] },
    { pos: [0.25, 0.16, 7.75], target: [0.0, 0.04, -0.1] },
  ],
  immune: [
    { pos: [-1.35, -0.18, 4.75], target: [-1.02, -0.22, 0.32] },
    { pos: [-1.05, 0.25, 5.1], target: [-0.62, 0.12, 0.22] },
    { pos: [0.28, 0.22, 4.95], target: [0.04, 0.16, 0.14] },
    { pos: [0.35, -0.22, 6.25], target: [-0.12, -0.14, 0.1] },
    { pos: [0.16, 0.02, 7.95], target: [-0.08, -0.02, 0.0] },
  ],
  airway: [
    // Step 01: Pharyngeal crossroads & epiglottis lid close-up
    { pos: [0.08, 0.66, 5.45], target: [-0.02, 0.62, 0.04] },
    // Step 02: Glottis impaction & drinking-water/slap downward trap close-up
    { pos: [-0.1, 0.3, 4.65], target: [-0.1, 0.24, 0.04] },
    // Step 03: Loud cough vs silent obstruction (larynx + trachea + upper lungs)
    { pos: [0.16, -0.06, 5.85], target: [-0.04, -0.08, 0.04] },
    // Step 04: Heimlich epigastric thrust -> diaphragm lift -> lung air-cannon
    { pos: [0.12, -0.82, 6.2], target: [-0.08, -0.84, 0.04] },
    // Step 05: Full sagittal airway-to-diaphragm overview
    { pos: [0.16, -0.14, 7.85], target: [-0.02, -0.16, 0.0] },
  ],
  vein: [
    { pos: [0.24, 0.05, 6.25], target: [0.0, 0.0, 0.0] },
    { pos: [-0.52, -0.42, 4.45], target: [-0.14, -0.5, 0.0] },
    { pos: [0.48, -0.24, 4.78], target: [-0.08, -0.32, 0.0] },
    { pos: [-0.28, 0.56, 4.65], target: [0.0, 0.52, 0.0] },
    { pos: [0.68, 0.14, 6.55], target: [0.0, 0.0, 0.0] },
  ],
  spine: [
    // Step 01: Concentric annulus, hydrated nucleus & endplate sponge diffusion
    { pos: [-0.45, 0.18, 5.1], target: [-0.42, 0.0, 0.06] },
    // Step 02: Full L4-L5 anterior flexion wedge & slouching lever view
    { pos: [-0.05, 0.24, 6.0], target: [0.02, 0.02, 0.0] },
    // Step 03: Posterolateral annular weak zone & nuclear extrusion close-up
    { pos: [0.68, 0.14, 4.45], target: [0.28, -0.02, 0.18] },
    // Step 04: Exiting lumbar nerve root & DRG impingement close-up
    { pos: [1.35, -0.18, 4.4], target: [0.68, -0.22, 0.28] },
    // Step 05: Full L4-L5 biomechanical comparison overview (straight-leg vs hip-hinge)
    { pos: [0.55, 0.22, 6.55], target: [0.14, -0.02, 0.0] },
  ],
  tooth: [
    // Step 01: Enamel crown & Stephan pH 5.5 proximal demineralization zone
    { pos: [1.35, 0.82, 3.85], target: [0.42, 0.72, 0.08] },
    // Step 02: All-day sweet sipping acid bath close-up on +X proximal plaque pit
    { pos: [1.75, 0.74, 3.25], target: [0.58, 0.72, 0.10] },
    // Step 03: Brannstrom exposed dentin tubules & right pulp horn fluid channel
    { pos: [1.05, 0.54, 2.85], target: [0.40, 0.58, 0.10] },
    // Step 04: Daily flossing/fluoride shield & rigid pulp chamber pressure view
    { pos: [-0.28, 0.24, 4.45], target: [0.08, 0.24, 0.06] },
    // Step 05: Full mandibular molar cross-section overview
    { pos: [0.24, 0.30, 5.20], target: [0.02, 0.16, 0.04] },
  ],
  thyroid: [
    // Step 01: Butterfly gland cutaway & magnified follicle factory
    { pos: [1.05, 0.06, 5.15], target: [0.3, 0.02, 0.22] },
    // Step 02: Magnified follicle colloid & T3/T4 metabolic outflow close-up
    { pos: [1.65, -0.16, 3.85], target: [0.76, -0.12, 0.44] },
    // Step 03: Pituitary TSH vs T3/T4 inverse negative-feedback axis view (clear of top-left header)
    { pos: [-0.18, 0.64, 6.55], target: [-0.04, 0.58, 0.14] },
    // Step 04: Thyroid storm / lab panel full HPT axis view
    { pos: [0.72, 0.44, 6.35], target: [0.04, 0.42, 0.16] },
    // Step 05: Global HPT & gland synthesis overview
    { pos: [0.22, 0.42, 6.65], target: [0.0, 0.38, 0.14] },
  ],
  gallbladder: [
    // Step 01: Liver inferior cradle + pear-shaped gallbladder honeycomb mucosa concentration
    { pos: [-0.42, -0.05, 4.75], target: [-0.28, -0.12, 0.08] },
    // Step 02: Duodenal CCK hormonal drive & bile outflow through CBD & Sphincter of Oddi
    { pos: [0.44, -0.28, 5.10], target: [0.26, -0.22, 0.08] },
    // Step 03: Dependent fundus cholesterol crystal supersaturation & stone snowball close-up
    { pos: [-0.78, -0.48, 3.65], target: [-0.52, -0.46, 0.14] },
    // Step 04: Cystic duct neck & spiral valves of Heister stone impaction close-up
    { pos: [0.30, 0.24, 3.55], target: [0.22, 0.22, 0.12] },
    // Step 05: Full hepatobiliary system synthesis overview
    { pos: [0.08, -0.04, 5.75], target: [0.02, -0.08, 0.06] },
  ],
  pancreas: [
    // Step 01: Dual-function pancreas cutaway & magnified Islet of Langerhans beta-cell hub
    { pos: [0.52, 0.40, 5.75], target: [0.18, 0.22, 0.14] },
    // Step 02: Magnified Islet beta cells & insulin micro-capillary release close-up
    { pos: [1.34, 0.90, 3.25], target: [0.84, 0.76, 0.42] },
    // Step 03: Exocrine Wirsung duct, common bile duct & Ampulla of Vater safety valve
    { pos: [-0.74, -0.10, 4.05], target: [-0.46, -0.16, 0.22] },
    // Step 04: Binge fat/alcohol obstruction, gallstone impaction & autodigestion crisis
    { pos: [-0.36, 0.06, 4.65], target: [-0.18, -0.06, 0.18] },
    // Step 05: Global Pancreas-Duodenum-Biliary-Islet overview (clean margins on all 4 sides)
    { pos: [0.06, 0.22, 6.85], target: [0.02, 0.18, 0.10] },
  ],
  tumor: [
    // Step 01: Orderly flanking epithelium vs central cellular atypia & p53 brake
    { pos: [-0.45, 0.62, 5.35], target: [-0.12, 0.16, 0.44] },
    // Step 02: Golden basement membrane boundary (CIS vs invasive divide) close-up
    { pos: [0.16, 0.34, 4.65], target: [0.0, 0.08, 0.58] },
    // Step 03: MMP breach, VEGF angiogenesis sprouts & deep stromal capillary highway
    { pos: [0.62, -0.22, 4.85], target: [0.12, -0.32, 0.56] },
    // Step 04: PD-L1 immune cloak & patrolling CD8+ T cells in stroma
    { pos: [-0.76, -0.16, 4.85], target: [-0.10, -0.18, 0.58] },
    // Step 05: Full histological section overview
    { pos: [0.26, 0.34, 6.05], target: [0.0, -0.08, 0.35] },
  ],
  pelvis_male: [
    // Step 01: Bell-clapper high tunica sac & full spermatic cord anatomy
    { pos: [0.18, 0.35, 7.65], target: [0.0, 0.12, 0.0] },
    // Step 02: Close-up on spermatic cord twist axis & pampiniform venous stasis
    { pos: [-0.45, 0.65, 4.95], target: [0.02, 0.52, 0.1] },
    // Step 03: Testis parenchyma cutaway ischemia & arterial cutoff
    { pos: [0.35, -0.35, 5.15], target: [0.02, -0.48, 0.12] },
    // Step 04: 6-hour golden salvage window & color Doppler full cord-to-testis view
    { pos: [-0.25, 0.05, 6.35], target: [0.0, -0.05, 0.05] },
    // Step 05: Holistic overview
    { pos: [0.15, 0.18, 7.75], target: [0.0, 0.08, 0.0] },
  ],
  pelvis_female: [
    // Step 01: Mature corpus luteum & fragile neo-angiogenic capillary wreath
    { pos: [0.35, 0.22, 6.95], target: [0.25, 0.1, 0.0] },
    // Step 02: Close-up on outer-inferior luteal rupture tear & active bleeding
    { pos: [1.05, 0.12, 4.65], target: [0.76, 0.08, 0.16] },
    // Step 03: Pouch of Douglas intraperitoneal blood pool below uterus & ovary
    { pos: [0.05, -0.78, 5.45], target: [0.05, -0.82, 0.08] },
    // Step 04: Emergency pelvic ultrasound & ectopic pregnancy differentiation overview
    { pos: [-0.25, 0.08, 6.85], target: [0.08, -0.08, 0.0] },
    // Step 05: Holistic overview
    { pos: [0.12, 0.05, 7.65], target: [0.06, -0.08, 0.0] },
  ],
  knee: [
    { pos: [0.14, 0.12, 5.45], target: [-0.06, 0.04, 0.08] },
    { pos: [0.92, 0.06, 3.65], target: [0.26, -0.04, 0.14] },
    { pos: [1.08, 0.28, 3.45], target: [0.46, 0.12, 0.20] },
    { pos: [-0.52, 0.26, 4.35], target: [-0.04, 0.08, 0.12] },
    { pos: [0.04, 0.08, 6.25], target: [-0.08, 0.02, 0.06] },
  ],
  colon: [
    { pos: [-0.42, 0.10, 4.95], target: [-0.18, 0.04, 0.08] },
    { pos: [0.84, 0.88, 2.75], target: [0.72, 0.82, 0.30] },
    { pos: [-0.10, -0.22, 5.10], target: [0.00, -0.16, 0.08] },
    { pos: [1.24, -0.02, 2.65], target: [0.98, -0.06, 0.08] },
    { pos: [0.04, 0.06, 5.85], target: [0.04, 0.04, 0.08] },
  ],
  sinus: [
    { pos: [0.18, -0.06, 4.45], target: [0.04, -0.14, 0.06] },
    { pos: [1.84, 0.94, 2.45], target: [1.56, 0.88, 0.24] },
    { pos: [-0.70, 0.04, 3.30], target: [-0.56, -0.06, 0.08] },
    { pos: [0.34, -0.22, 3.80], target: [0.02, -0.26, -0.06] },
    { pos: [0.18, 0.14, 6.15], target: [0.16, 0.10, 0.02] },
  ],
  bladder: [
    { pos: [0.0, 0.14, 4.45], target: [0.0, 0.04, -0.12] },
    { pos: [-0.42, -0.18, 3.75], target: [-0.08, -0.32, -0.14] },
    { pos: [0.66, -0.16, 3.5], target: [0.04, -0.24, -0.34] },
    { pos: [0.36, -0.68, 3.1], target: [0.0, -0.74, -0.02] },
    { pos: [0.14, -0.06, 5.15], target: [0.0, -0.06, -0.08] },
  ],
  bone: [
    { pos: [0.32, 0.42, 4.15], target: [0.18, 0.34, -0.02] },
    { pos: [-0.36, -0.22, 3.85], target: [-0.1, -0.26, -0.04] },
    { pos: [0.3, 0.48, 2.75], target: [0.18, 0.48, -0.02] },
    { pos: [0.54, 0.62, 2.9], target: [0.22, 0.5, -0.02] },
    { pos: [0.14, 0.06, 4.95], target: [0.06, 0.02, -0.02] },
  ],
  muscle: [
    { pos: [0.04, 0.06, 4.7], target: [0.0, 0.0, 0.08] },
    { pos: [0.96, 0.06, 2.55], target: [0.96, -0.02, 0.14] },
    { pos: [0.54, 0.46, 2.65], target: [0.54, 0.22, 0.18] },
    { pos: [0.48, -0.22, 2.95], target: [0.52, -0.1, 0.16] },
    { pos: [0.06, 0.1, 4.95], target: [0.0, 0.02, 0.08] },
  ],
};

// Focused callout keys per step (Steps 0..3) for subtle visual emphasis
const STEP_FOCUSED_CALLOUTS: Record<OrganId, string[][]> = {
  alveolus: [['sac'], ['barrier'], ['arterial'], ['venous'], []],
  nephron: [['afferent', 'glomerulus'], ['capsule', 'glomerulus'], ['tubule', 'peritubular'], ['tubule'], []],
  stomach: [['acid'], ['mucus'], ['les', 'esophagus'], ['fundus', 'les', 'acid'], []],
  heart: [['aorticValve', 'mitralValve'], ['aorta', 'coronary'], ['plaque', 'coronary'], ['myocardium', 'plaque'], []],
  skin: [['epidermis', 'dermis'], ['capillary'], ['sweatGland', 'pore'], ['pore', 'capillary'], []],
  ear: [['orthoCanals', 'cochlea'], ['utricle', 'otoliths'], ['cupula', 'otoliths'], ['posteriorCanal', 'utricle'], []],
  eye: [['ciliary', 'cornea'], ['iris', 'lens'], ['drainAngle', 'iris'], ['opticNerve'], []],
  liver: [['portalTriad', 'centralVein'], ['sinusoid', 'hepatocytes'], ['gshShield', 'zone3'], ['zone3', 'gshShield'], []],
  brain: [['skull', 'csf'], ['artery', 'hematoma'], ['csf', 'cortex'], ['brainstem', 'cortex'], []],
  immune: [
    ['mastCell', 'capillary'],
    ['capillary', 'mastCell'],
    ['vocalCords', 'glottis', 'epiglottis'],
    ['vocalCords', 'smoothMuscle', 'capillary'],
    [],
  ],
  airway: [
    ['epiglottis', 'esophagus'],
    ['glottis', 'trachea'],
    ['glottis', 'lungBellows'],
    ['diaphragm', 'lungBellows'],
    [],
  ],
  vein: [['muscle', 'valve'], ['valve', 'thrombus'], ['thrombus', 'wall'], ['embolus', 'thrombus'], []],
  spine: [['annulus', 'nucleus'], ['vertebra', 'annulus'], ['nucleus', 'herniation'], ['herniation', 'nerve'], []],
  tooth: [
    ['enamel', 'cariesPit'],
    ['cariesPit', 'enamel'],
    ['dentinTubules', 'pulpNerve'],
    ['enamel', 'cariesPit', 'pulpNerve'],
    [],
  ],
  thyroid: [
    ['gland', 'follicle', 'colloid'],
    ['colloid', 'follicle'],
    ['pituitary', 'tshAxis', 't4Axis'],
    ['pituitary', 'gland', 't4Axis'],
    [],
  ],
  gallbladder: [
    ['liverBed', 'mucosa'],
    ['oddi', 'cbd', 'mucosa'],
    ['fundusStones', 'mucosa'],
    ['cysticNeck', 'fundusStones', 'cbd'],
    [],
  ],
  pancreas: [
    ['islet', 'parenchyma'],
    ['islet'],
    ['duct', 'vater', 'bile', 'duodenum'],
    ['vater', 'duct', 'parenchyma'],
    [],
  ],
  tumor: [
    ['normalEpi', 'atypia'],
    ['basementMembrane', 'atypia'],
    ['invasion', 'angiogenesis', 'capillary'],
    ['pdl1', 'tcell'],
    [],
  ],
  pelvis_male: [
    ['cord', 'epididymis'],
    ['torsionAxis', 'vein'],
    ['artery', 'testis'],
    ['testis', 'torsionAxis'],
    [],
  ],
  pelvis_female: [
    ['ovary', 'corpusLuteum'],
    ['corpusLuteum', 'ruptureSite'],
    ['ruptureSite', 'douglasPouch'],
    ['douglasPouch', 'tube', 'uterus'],
    [],
  ],
  knee: [
    ['cartilage', 'meniscus', 'cruciate'],
    ['meniscus', 'cartilage'],
    ['urateTophi', 'synovium'],
    ['synovium', 'patellaRef', 'urateTophi'],
    [],
  ],
  colon: [
    ['haustra', 'mucosa', 'vessels'],
    ['crypt', 'mucus'],
    ['bolus', 'haustra', 'vessels'],
    ['polyp', 'mucosa'],
    [],
  ],
  sinus: [
    ['turbinates', 'kiesselbach', 'frontal'],
    ['ciliaInset', 'ethmoid'],
    ['omc', 'maxillary', 'frontal'],
    ['eustachian', 'turbinates', 'omc'],
    [],
  ],
  bladder: [
    ['detrusorRugae', 'urineMeniscus'],
    ['oxalateCrystals', 'urineMeniscus'],
    ['trigonePlate', 'ureteralOrificeRight', 'ureteralOrificeLeft'],
    ['bladderNeckCalculus', 'internalSphincter', 'externalSphincter'],
    [],
  ],
  bone: [
    ['femoralHeadArc', 'corticalCalcar'],
    ['marrowSinusoids', 'trabecularCore'],
    ['osteoclastSite', 'osteoblastRim'],
    ['trabecularCore', 'femoralHeadArc'],
    [],
  ],
  muscle: [
    ['fascicleBelly', 'tendonAttachment', 'myofibrilCore'],
    ['zLineMicrotear', 'myofibrilCore'],
    ['motorNerveNmj', 'fascicleBelly'],
    ['edemaZone', 'capillaryArcade'],
    [],
  ],
};

export const OrganViewport: React.FC<OrganViewportProps> = ({
  t,
  lang,
  organ,
  theme,
  modelVersion,
  guidedStep,
  presetOriginBanner,
  onDismissPresetBanner,
  onResetFromBanner,
  activeProp = null,
  onUserCameraInteract,
  viewportTransitioning = false,
  storyboardFooterSlot = null,
  alveolusParams,
  alveolusOut,
  alveolusFocusParam = null,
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
  earTurnPulseId = 0,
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
  pancreasParams,
  pancreasOut,
  tumorParams,
  tumorOut,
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
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [paused, setPaused] = useState(false);
  const [callouts, setCallouts] = useState<ProjectedCallout[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoadingModel, setIsLoadingModel] = useState<boolean>(true);
  const [loadProgressPct, setLoadProgressPct] = useState<number | null>(null);
  const [linkCopied, setLinkCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopySceneLink = async () => {
    const shareUrl = window.location.href;
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setLinkCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  // Immediately clear previous organ callout pills on organ switch to prevent stale label flash
  useEffect(() => {
    setCallouts([]);
  }, [organ]);

  // Keep latest simulation state in a ref so the 60fps animation loop reads it without recreating WebGL
  const onUserCameraInteractRef = useRef(onUserCameraInteract);
  onUserCameraInteractRef.current = onUserCameraInteract;

  const organPivotRef = useRef<THREE.Group | null>(null);
  const propRootRef = useRef<THREE.Object3D | null>(null);
  const propMeshesRef = useRef<Partial<Record<'Prop_Fishbone' | 'Prop_FoodBolus' | 'Prop_DangerZone', THREE.Mesh>>>({});
  const propSpecRef = useRef<FishbonePropSpec | null>(null);

  const stateRef = useRef({
    organ,
    theme,
    paused,
    showLabels,
    guidedStep,
    activeProp,
    alveolusParams,
    alveolusOut,
    alveolusFocusParam,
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
    earTurnPulseId,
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
    pancreasParams,
    pancreasOut,
    tumorParams,
    tumorOut,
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
    calloutLabels: t.organs[organ].calloutLabels,
  });

  stateRef.current = {
    organ,
    theme,
    paused,
    showLabels,
    guidedStep,
    activeProp,
    alveolusParams,
    alveolusOut,
    alveolusFocusParam,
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
    earTurnPulseId,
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
    pancreasParams,
    pancreasOut,
    tumorParams,
    tumorOut,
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
    calloutLabels: t.organs[organ].calloutLabels,
  };

  const resetViewRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setLoadError(null);
    setIsLoadingModel(true);
    setLoadProgressPct(null);

    const scene = new THREE.Scene();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    const defaultCamPos =
      organ === 'alveolus'
        ? new THREE.Vector3(0.05, 0.12, 7.6)
        : organ === 'nephron'
          ? new THREE.Vector3(0.0, -0.1, 8.5)
          : organ === 'stomach'
            ? new THREE.Vector3(-0.08, 0.08, 8.8)
            : organ === 'heart'
              ? new THREE.Vector3(0.06, 0.08, 8.65)
              : organ === 'skin'
                ? new THREE.Vector3(0.0, 1.45, 8.65)
                : organ === 'ear'
                  ? new THREE.Vector3(0.15, 0.26, 8.05)
                  : organ === 'eye'
                    ? new THREE.Vector3(0.4, 0.22, 7.8)
                    : organ === 'liver'
                      ? new THREE.Vector3(0.25, 0.85, 8.25)
                      : new THREE.Vector3(0.25, 0.16, 7.75);
    const defaultTarget =
      organ === 'alveolus'
        ? new THREE.Vector3(0.0, 0.06, 0.0)
        : organ === 'nephron'
          ? new THREE.Vector3(-0.02, -0.18, 0.0)
          : organ === 'stomach'
            ? new THREE.Vector3(-0.12, 0.02, 0.0)
            : organ === 'heart'
              ? new THREE.Vector3(0.06, 0.08, 0.0)
              : organ === 'skin'
                ? new THREE.Vector3(0.0, 0.04, 0.0)
                : organ === 'ear'
                  ? new THREE.Vector3(-0.04, 0.24, 0.0)
                  : organ === 'eye'
                    ? new THREE.Vector3(0.35, 0.0, -0.15)
                    : organ === 'liver'
                      ? new THREE.Vector3(0.08, 0.05, -0.05)
                      : new THREE.Vector3(0.0, 0.04, -0.1);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Rich, soft studio IBL using Three.js RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = 0.58;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 11.5;
    controls.update();

    // Smooth non-intrusive 5-step camera choreography across all 3 organs:
    // lerps ONLY during step transitions and cancels immediately when the user orbits/zooms manually.
    const camGoalPos = defaultCamPos.clone();
    const camGoalTarget = defaultTarget.clone();
    let camTransitioning = false;
    let lastChoreoStep = stateRef.current.guidedStep;

    const triggerShot = (stepIdx: number) => {
      const currentProp = stateRef.current.activeProp;
      const fishboneSpec =
        organ === 'airway' && currentProp?.propId === 'fishbone_bolus'
          ? currentProp.spec ?? propSpecRef.current
          : null;
      if (fishboneSpec) {
        const preset = fishboneSpec.cameraFocus.front;
        camGoalPos.set(preset.position[0], preset.position[1], preset.position[2]);
        camGoalTarget.set(preset.target[0], preset.target[1], preset.target[2]);
        camTransitioning = true;
        return;
      }
      const shots = ORGAN_GUIDED_SHOTS[organ];
      const shot = shots[Math.max(0, Math.min(shots.length - 1, stepIdx))];
      if (shot) {
        camGoalPos.set(shot.pos[0], shot.pos[1], shot.pos[2]);
        camGoalTarget.set(shot.target[0], shot.target[1], shot.target[2]);
      } else {
        camGoalPos.copy(defaultCamPos);
        camGoalTarget.copy(defaultTarget);
      }
      camTransitioning = true;
    };

    const onUserOrbitStart = () => {
      camTransitioning = false;
      onUserCameraInteractRef.current?.();
    };
    controls.addEventListener('start', onUserOrbitStart);

    // Smoothly ease into the initial step's framing on mount
    triggerShot(lastChoreoStep);

    resetViewRef.current = () => {
      triggerShot(stateRef.current.guidedStep);
    };

    // Sculpted museum-grade raking studio lighting tuned to carve deep 3D cavity relief without washing out septa
    const hemiLight = new THREE.HemisphereLight(0xfffbf2, 0x46544e, 0.64);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ea, 1.55);
    keyLight.position.set(6.6, 5.4, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbad8e2, 0.42);
    fillLight.position.set(-6.2, -2.0, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf7e0c6, 0.52);
    rimLight.position.set(-0.4, 4.6, -5.8);
    scene.add(rimLight);

    const organPivot = new THREE.Group();
    scene.add(organPivot);
    organPivotRef.current = organPivot;

    // Track named anatomical meshes and their base colors/scales for non-destructive animation
    const namedParts: Record<string, THREE.Object3D> = {};
    const baseColors: Record<string, THREE.Color> = {};
    const baseScales: Record<string, THREE.Vector3> = {};
    const basePositions: Record<string, THREE.Vector3> = {};

    const loader = new GLTFLoader();
    const modelUrl = `./models/${organ}.glb?v=${modelVersion}`;

    let disposed = false;

    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) {
          disposeObject3D(gltf.scene);
          return;
        }
        const model = gltf.scene;
        model.traverse((child) => {
          if (child.name) {
            namedParts[child.name] = child;
            baseScales[child.name] = child.scale.clone();
            basePositions[child.name] = child.position.clone();
          }
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (mesh.material) {
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.side = THREE.DoubleSide;
                  m.envMapIntensity = child.name === 'Alveolus_InnerSepta' ? 0.5 : 0.7;
                  if (child.name && !baseColors[child.name]) {
                    baseColors[child.name] = m.color.clone();
                  }
                }
              });
            }
          }
        });
        organPivot.add(model);
        setLoadProgressPct(100);
        setIsLoadingModel(false);
      },
      (xhr) => {
        if (disposed) return;
        if (xhr.lengthComputable && xhr.total > 0) {
          setLoadProgressPct(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
        }
      },
      (err) => {
        if (!disposed) {
          setIsLoadingModel(false);
          setLoadError(`3D Model load error (${modelUrl})`);
          console.error(err);
        }
      }
    );

    // =========================================================================
    // Dynamic Physiology Particle, Cell & Curved Flow Arrow Systems
    // =========================================================================
    const dynamicGroup = new THREE.Group();
    organPivot.add(dynamicGroup);

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];

    // --- Alveolus Paths & Actors (aligned to alveolus-artist #11 exact coordinates) ---
    const capillaryCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.9, -1.34, 0.22),
      new THREE.Vector3(-1.28, -1.08, 0.35),
      new THREE.Vector3(-0.64, -1.16, 0.4),
      new THREE.Vector3(0.0, -1.15, 0.4),
      new THREE.Vector3(0.62, -0.96, 0.37),
      new THREE.Vector3(1.15, -0.44, 0.27),
      new THREE.Vector3(1.48, 0.32, 0.15),
      new THREE.Vector3(1.94, 0.9, 0.07),
    ]);

    const ductExhaleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, -1.12, 0.36),
      new THREE.Vector3(-0.08, -0.45, 0.26),
      new THREE.Vector3(0.08, 0.22, 0.16),
      new THREE.Vector3(0.46, 0.9, 0.06),
      new THREE.Vector3(1.04, 1.85, -0.08),
    ]);

    interface RbcItem {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      t: number;
      radialOffset: THREE.Vector3;
    }

    interface DiffusionParticle {
      mesh: THREE.Mesh;
      t: number;
      speed: number;
      start: THREE.Vector3;
      end: THREE.Vector3;
    }

    const alvRbcs: RbcItem[] = [];
    const o2Particles: DiffusionParticle[] = [];
    const co2Particles: { mesh: THREE.Mesh; t: number; speed: number; jitter: THREE.Vector3 }[] =
      [];
    let alvO2Arrow: CurvedFlowArrow | null = null;
    let alvCo2Arrow: CurvedFlowArrow | null = null;
    let alvO2Mat: THREE.MeshStandardMaterial | null = null;
    let alvCo2Mat: THREE.MeshStandardMaterial | null = null;

    // --- Nephron Paths & Actors (aligned to nephron-artist #9 exact coordinates) ---
    const nephronVesselCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.4, 1.06, 0.28),
      new THREE.Vector3(-1.58, 0.54, 0.06),
      new THREE.Vector3(-0.94, 0.68, 0.14),
      new THREE.Vector3(-0.26, 0.24, 0.16),
      new THREE.Vector3(-0.68, -0.22, 0.14),
      new THREE.Vector3(-1.62, -0.06, -0.06),
      new THREE.Vector3(-2.12, -0.78, -0.24),
    ]);

    const tubuleExcreteCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 0.24, 0.12),
      new THREE.Vector3(0.18, 0.24, 0.06),
      new THREE.Vector3(0.52, 0.25, 0.08),
      new THREE.Vector3(0.96, 0.22, 0.12),
      new THREE.Vector3(1.44, -0.06, 0.15),
      new THREE.Vector3(1.66, -0.58, 0.1),
      new THREE.Vector3(1.48, -1.12, 0.05),
      new THREE.Vector3(1.76, -1.52, 0.1),
      new THREE.Vector3(2.24, -1.68, 0.14),
    ]);

    const tubuleReabsorbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 0.24, 0.12),
      new THREE.Vector3(0.18, 0.24, 0.06),
      new THREE.Vector3(0.76, 0.24, 0.1),
      new THREE.Vector3(0.84, -0.14, -0.06),
      new THREE.Vector3(0.56, -0.52, -0.28),
      new THREE.Vector3(0.84, -1.16, -0.24),
      new THREE.Vector3(1.18, -1.74, -0.16),
    ]);

    interface TubuleParticle {
      mesh: THREE.Mesh;
      t: number;
      speed: number;
      offset: THREE.Vector3;
      slot: number;
    }

    const nephronRbcs: { mesh: THREE.Mesh; t: number }[] = [];
    const glucoseParticles: TubuleParticle[] = [];
    const waterParticles: TubuleParticle[] = [];
    let nephronReabsorbArrow: CurvedFlowArrow | null = null;
    let nephronSpillArrow: CurvedFlowArrow | null = null;

    // --- Stomach Paths & Actors (aligned to stomach-artist #10 exact coordinates) ---
    const stomachRefluxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.36, -0.92, -0.04),
      new THREE.Vector3(0.22, -0.52, 0.02),
      new THREE.Vector3(0.16, 0.08, 0.04),
      new THREE.Vector3(0.1, 0.68, 0.04),
      new THREE.Vector3(0.04, 1.08, 0.05),
      new THREE.Vector3(-0.01, 1.52, 0.04),
      new THREE.Vector3(-0.07, 2.02, 0.03),
    ]);

    const acidBubbles: {
      mesh: THREE.Mesh;
      phase: number;
      speed: number;
      baseX: number;
      baseY: number;
      baseZ: number;
    }[] = [];
    const refluxParticles: { mesh: THREE.Mesh; t: number; speed: number; jitter: THREE.Vector3 }[] =
      [];
    let stomachRefluxArrow: CurvedFlowArrow | null = null;
    let stomachTrapArrow: CurvedFlowArrow | null = null;

    // --- Heart Paths & Actors (aligned to heart-artist #67 exact coordinates) ---
    const heartEjectCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.84, -0.68, 0.02),
      new THREE.Vector3(0.68, -0.14, 0.04),
      new THREE.Vector3(0.42, 0.26, 0.1),
      new THREE.Vector3(0.16, 0.56, 0.14),
      new THREE.Vector3(0.06, 0.78, 0.16),
      new THREE.Vector3(-0.02, 1.14, 0.14),
      new THREE.Vector3(-0.04, 1.52, 0.06),
      new THREE.Vector3(0.12, 1.84, -0.04),
      new THREE.Vector3(0.42, 1.94, -0.18),
      new THREE.Vector3(0.74, 1.72, -0.4),
    ]);
    const heartInflowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.1, 0.96, -0.14),
      new THREE.Vector3(1.08, 0.64, -0.08),
      new THREE.Vector3(1.06, 0.34, -0.04),
      new THREE.Vector3(1.02, -0.04, 0.02),
      new THREE.Vector3(0.96, -0.46, 0.04),
      new THREE.Vector3(0.84, -0.82, 0.04),
    ]);
    const heartCoronaryCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.29, 0.88, 0.1),
      new THREE.Vector3(0.48, 0.68, 0.36),
      new THREE.Vector3(0.4, 0.36, 0.68),
      new THREE.Vector3(0.29, 0.06, 0.78),
      new THREE.Vector3(0.21, -0.26, 0.81),
      new THREE.Vector3(0.3, -0.6, 0.79),
      new THREE.Vector3(0.39, -0.97, 0.77),
      new THREE.Vector3(0.53, -1.37, 0.7),
      new THREE.Vector3(0.66, -1.78, 0.62),
    ]);
    const heartEjectParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const heartInflowParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const heartCoronaryParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    let heartEjectArrow: CurvedFlowArrow | null = null;
    let heartMitralArrow: CurvedFlowArrow | null = null;
    let heartCoronaryArrow: CurvedFlowArrow | null = null;

    // --- Skin Paths & Actors (aligned to skin-artist #66 exact coordinates) ---
    const skinCapillaryCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.12, -0.94, 0.78),
      new THREE.Vector3(-1.46, -0.36, 0.76),
      new THREE.Vector3(-0.62, -0.02, 0.76),
      new THREE.Vector3(0.0, -0.01, 0.77),
      new THREE.Vector3(0.02, 0.48, 0.8),
      new THREE.Vector3(0.08, 0.91, 0.82),
      new THREE.Vector3(0.15, 0.46, 0.79),
      new THREE.Vector3(0.2, -0.21, 0.73),
      new THREE.Vector3(0.86, -0.26, 0.72),
      new THREE.Vector3(1.36, -0.76, 0.75),
      new THREE.Vector3(2.12, -0.98, 0.78),
    ]);
    const skinSweatDuctCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.34, -0.44, 0.78),
      new THREE.Vector3(1.32, -0.1, 0.78),
      new THREE.Vector3(1.35, 0.22, 0.79),
      new THREE.Vector3(1.26, 0.56, 0.79),
      new THREE.Vector3(1.3, 0.84, 0.79),
      new THREE.Vector3(1.34, 0.98, 0.8),
      new THREE.Vector3(1.26, 1.12, 0.79),
      new THREE.Vector3(1.3, 1.23, 0.77),
    ]);
    const skinCapillaryRbcs: { mesh: THREE.Mesh; t: number }[] = [];
    const skinSweatDrops: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const skinVaporParticles: {
      mesh: THREE.Mesh;
      phase: number;
      speed: number;
      baseX: number;
      baseZ: number;
    }[] = [];
    let skinEvapArrow: CurvedFlowArrow | null = null;
    let skinVasodilArrow: CurvedFlowArrow | null = null;

    // --- Inner Ear Paths & Actors (21 calibrated points from ear-artist #88) ---
    const posteriorCanalSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, 0.08, -0.04),
      new THREE.Vector3(-0.152, -0.132, 0.005),
      new THREE.Vector3(-0.184, -0.346, 0.044),
      new THREE.Vector3(-0.205, -0.56, 0.078),
      new THREE.Vector3(-0.256, -0.766, 0.09),
      new THREE.Vector3(-0.323, -0.936, 0.084),
      new THREE.Vector3(-0.398, -1.075, 0.071),
      new THREE.Vector3(-0.494, -1.198, 0.054),
      new THREE.Vector3(-0.621, -1.32, 0.029),
      new THREE.Vector3(-0.802, -1.444, -0.006),
      new THREE.Vector3(-1.072, -1.535, -0.052),
      new THREE.Vector3(-1.448, -1.492, -0.111),
      new THREE.Vector3(-1.824, -1.153, -0.171),
      new THREE.Vector3(-1.945, -0.582, -0.208),
      new THREE.Vector3(-1.766, -0.009, -0.208),
      new THREE.Vector3(-1.418, 0.418, -0.174),
      new THREE.Vector3(-1.027, 0.614, -0.13),
      new THREE.Vector3(-0.739, 0.532, -0.102),
      new THREE.Vector3(-0.553, 0.449, -0.083),
      new THREE.Vector3(-0.412, 0.364, -0.067),
      new THREE.Vector3(-0.26, 0.26, -0.05),
    ]);
    const earOtoliths: {
      mesh: THREE.Mesh;
      offset: THREE.Vector3;
      lag: number;
      spinSpeed: number;
    }[] = [];
    const earDetachingDrops: { mesh: THREE.Mesh; phase: number; speed: number; jitter: THREE.Vector3 }[] = [];
    const earEndolymphDrops: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    let earCanalArrow: CurvedFlowArrow | null = null;

    // --- Eye Paths & Actors (aligned to eye-artist #118 exact coordinates) ---
    const eyeUpperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, 0.68, 0.04),
      new THREE.Vector3(-0.76, 0.56, 0.05),
      new THREE.Vector3(-0.84, 0.42, 0.05),
      new THREE.Vector3(-0.88, 0.28, 0.05),
      new THREE.Vector3(-0.98, 0.18, 0.06),
      new THREE.Vector3(-1.12, 0.14, 0.06),
      new THREE.Vector3(-1.32, 0.24, 0.06),
      new THREE.Vector3(-1.36, 0.48, 0.05),
      new THREE.Vector3(-1.2, 0.68, 0.05),
      new THREE.Vector3(-1.02, 0.77, 0.04),
      new THREE.Vector3(-0.92, 0.8, 0.04),
    ]);
    const eyeLowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, -0.68, 0.04),
      new THREE.Vector3(-0.76, -0.56, 0.05),
      new THREE.Vector3(-0.84, -0.42, 0.05),
      new THREE.Vector3(-0.88, -0.28, 0.05),
      new THREE.Vector3(-0.98, -0.18, 0.06),
      new THREE.Vector3(-1.12, -0.14, 0.06),
      new THREE.Vector3(-1.32, -0.24, 0.06),
      new THREE.Vector3(-1.36, -0.48, 0.05),
      new THREE.Vector3(-1.2, -0.68, 0.05),
      new THREE.Vector3(-1.02, -0.77, 0.04),
      new THREE.Vector3(-0.92, -0.8, 0.04),
    ]);
    const eyeAqueousDrops: { mesh: THREE.Mesh; t: number; speed: number; upper: boolean }[] = [];
    let eyeDrainArrow: CurvedFlowArrow | null = null;

    // --- Liver Paths & Actors (aligned to liver-artist #117 exact coordinates) ---
    const liverSinusoidCurves: THREE.CatmullRomCurve3[] = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.43, -0.62, 0.82),
        new THREE.Vector3(0.97, -0.5, 0.53),
        new THREE.Vector3(0.51, -0.38, 0.23),
        new THREE.Vector3(0.11, -0.28, -0.03),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.39, -0.93, 1.59),
        new THREE.Vector3(0.26, -0.71, 1.04),
        new THREE.Vector3(0.14, -0.49, 0.49),
        new THREE.Vector3(0.03, -0.3, 0.03),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.91, -0.8, 1.25),
        new THREE.Vector3(-0.62, -0.62, 0.82),
        new THREE.Vector3(-0.33, -0.45, 0.38),
        new THREE.Vector3(-0.07, -0.29, 0.01),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.75, -0.02, 0.68),
        new THREE.Vector3(1.19, 0.06, 0.49),
        new THREE.Vector3(0.62, 0.14, 0.3),
        new THREE.Vector3(0.13, 0.2, 0.13),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.43, -0.23, 1.2),
        new THREE.Vector3(-0.97, -0.08, 0.84),
        new THREE.Vector3(-0.5, 0.06, 0.48),
        new THREE.Vector3(-0.11, 0.19, 0.17),
      ]),
    ];
    const liverFlowBeads: { mesh: THREE.Mesh; t: number; speed: number; curveIdx: number }[] = [];
    let liverFlowMat: THREE.MeshStandardMaterial | null = null;
    let liverRadialArrow: CurvedFlowArrow | null = null;

    // --- Brain Paths & Actors (aligned to brain-artist #119 exact coordinates) ---
    const brainCsfCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, 0.35, 0.39),
      new THREE.Vector3(-0.08, 0.22, 0.38),
      new THREE.Vector3(0.0, 0.06, 0.38),
      new THREE.Vector3(0.0, -0.14, 0.37),
      new THREE.Vector3(0.0, -0.38, 0.32),
      new THREE.Vector3(0.0, -0.68, 0.33),
      new THREE.Vector3(0.0, -0.98, 0.28),
      new THREE.Vector3(0.0, -1.25, 0.18),
      new THREE.Vector3(0.0, -1.56, 0.14),
      new THREE.Vector3(0.0, -1.88, 0.13),
    ]);
    const brainBleedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.56, 0.46, 0.43),
      new THREE.Vector3(-1.42, 0.52, 0.45),
      new THREE.Vector3(-1.26, 0.46, 0.45),
      new THREE.Vector3(-1.18, 0.34, 0.44),
      new THREE.Vector3(-1.3, 0.2, 0.42),
    ]);
    const brainCsfDrops: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const brainBleedDrops: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    let brainCsfArrow: CurvedFlowArrow | null = null;
    let brainHerniaArrow: CurvedFlowArrow | null = null;

    // --- Immune Paths & Actors (aligned to build_immune.py larynx & mast-cell cutaway) ---
    const immuneHistamineCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.22, -0.24, 0.48),
        new THREE.Vector3(-1.08, 0.02, 0.40),
        new THREE.Vector3(-0.84, 0.14, 0.34),
        new THREE.Vector3(-0.52, 0.18, 0.22),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.18, -0.30, 0.48),
        new THREE.Vector3(-1.06, -0.10, 0.38),
        new THREE.Vector3(-0.88, 0.36, 0.34),
        new THREE.Vector3(-0.56, 0.34, 0.24),
      ]),
    ];
    const immuneAirwayCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.24, 0.14),
      new THREE.Vector3(0.0, 0.62, 0.08),
      new THREE.Vector3(0.0, 0.14, 0.06),
      new THREE.Vector3(0.0, -0.52, 0.06),
      new THREE.Vector3(0.0, -1.44, 0.06),
    ]);
    const immuneHistamineDrops: { mesh: THREE.Mesh; t: number; speed: number; curveIdx: number; jitterX: number; jitterY: number }[] = [];
    const immuneAirDrops: { mesh: THREE.Mesh; t: number; speed: number; lane: number }[] = [];
    let immuneLeakArrow: CurvedFlowArrow | null = null;
    let immuneAirwayArrow: CurvedFlowArrow | null = null;
    let immuneAirMat: THREE.MeshStandardMaterial | null = null;

    // --- Airway Paths & Actors (aligned to build_airway.py mid-sagittal cutaway) ---
    const airwayTracheaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, -1.28, 0.06),
      new THREE.Vector3(-0.14, -0.82, 0.06),
      new THREE.Vector3(-0.14, -0.34, 0.06),
      new THREE.Vector3(-0.15, 0.12, 0.06),
      new THREE.Vector3(-0.14, 0.46, 0.06),
      new THREE.Vector3(-0.08, 0.88, 0.06),
      new THREE.Vector3(-0.34, 1.24, 0.06),
    ]);
    const airwaySwallowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.52, 1.48, 0.05),
      new THREE.Vector3(-0.16, 1.22, 0.05),
      new THREE.Vector3(0.08, 0.94, 0.05),
      new THREE.Vector3(0.28, 0.62, 0.05),
      new THREE.Vector3(0.39, 0.14, 0.05),
      new THREE.Vector3(0.49, -0.58, 0.05),
      new THREE.Vector3(0.56, -1.32, 0.05),
    ]);
    const airwayWaterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, 1.26, 0.08),
      new THREE.Vector3(-0.12, 0.88, 0.08),
      new THREE.Vector3(-0.14, 0.52, 0.08),
      new THREE.Vector3(-0.15, 0.18, 0.08),
    ]);
    const airwayAirDrops: { mesh: THREE.Mesh; t: number; speed: number; xOff: number }[] = [];
    let airwayAirMat: THREE.MeshStandardMaterial | null = null;
    let airwayThrustArrow: CurvedFlowArrow | null = null;
    let airwayJetArrow: CurvedFlowArrow | null = null;
    let airwayWaterArrow: CurvedFlowArrow | null = null;

    // --- Vein Paths & Actors (aligned to blender/build_vein.py exact coordinates) ---
    const veinReturnCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -1.72, 0.04),
      new THREE.Vector3(0.02, -1.08, 0.05),
      new THREE.Vector3(0.04, -0.42, 0.06),
      new THREE.Vector3(0.02, 0.22, 0.06),
      new THREE.Vector3(0.02, 0.96, 0.05),
      new THREE.Vector3(0.0, 1.74, 0.04),
    ]);
    const veinVortexCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.18, -0.36, 0.03),
        new THREE.Vector3(-0.38, -0.48, 0.01),
        new THREE.Vector3(-0.42, -0.66, -0.02),
        new THREE.Vector3(-0.28, -0.72, 0.01),
        new THREE.Vector3(-0.15, -0.54, 0.04),
      ],
      true
    );
    const veinRbcDrops: { mesh: THREE.Mesh; t: number; speed: number; xJitter: number }[] = [];
    const veinVortexDrops: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    let veinReturnArrow: CurvedFlowArrow | null = null;
    let veinPeArrow: CurvedFlowArrow | null = null;

    // --- Spine Paths & Actors (aligned to blender/build_spine.py exact coordinates) ---
    const spineSciaticCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.64, -0.04, 0.34),
      new THREE.Vector3(0.74, -0.34, 0.44),
      new THREE.Vector3(0.86, -0.76, 0.50),
      new THREE.Vector3(0.98, -1.28, 0.55),
    ]);
    const spineSpongeDrops: { mesh: THREE.Mesh; x: number; side: number; phase: number; speed: number }[] = [];
    const spinePainSparks: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    let spineExtrusionArrow: CurvedFlowArrow | null = null;
    let spineWedgeArrow: CurvedFlowArrow | null = null;

    // --- Gallbladder Biliary & CCK Paths (aligned to blender/build_gallbladder.py exact coordinates) ---
    const gbHepaticInflowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.52, 0.98, 0.04),
      new THREE.Vector3(0.58, 0.66, 0.07),
      new THREE.Vector3(0.60, 0.37, 0.09),
      new THREE.Vector3(0.34, 0.34, 0.12),
      new THREE.Vector3(0.02, 0.14, 0.14),
      new THREE.Vector3(-0.36, -0.24, 0.15),
    ]);
    const gbOutflowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.44, -0.32, 0.15),
      new THREE.Vector3(-0.08, 0.06, 0.14),
      new THREE.Vector3(0.24, 0.30, 0.12),
      new THREE.Vector3(0.60, 0.36, 0.09),
      new THREE.Vector3(0.75, -0.18, 0.08),
      new THREE.Vector3(0.86, -0.78, 0.09),
      new THREE.Vector3(1.06, -0.90, 0.12),
    ]);
    const gbCckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.12, -0.60, 0.16),
      new THREE.Vector3(1.16, -0.06, 0.24),
      new THREE.Vector3(0.82, 0.44, 0.28),
      new THREE.Vector3(0.20, 0.48, 0.26),
      new THREE.Vector3(-0.34, 0.18, 0.24),
    ]);
    const gbHepaticDrops: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const gbOutflowDrops: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const gbCckSparks: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    let gbCckArrow: CurvedFlowArrow | null = null;
    let gbOutflowArrow: CurvedFlowArrow | null = null;

    // --- Tooth Stephan Acid, Brannstrom Fluid & Fluoride Paths (aligned to blender/build_tooth.py) ---
    const toothAcidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.18, 0.90, 0.22),
      new THREE.Vector3(0.95, 0.80, 0.17),
      new THREE.Vector3(0.76, 0.73, 0.13),
      new THREE.Vector3(0.56, 0.66, 0.11),
    ]);
    const toothFluidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.30, 0.54, 0.12),
      new THREE.Vector3(0.44, 0.62, 0.13),
      new THREE.Vector3(0.58, 0.70, 0.14),
      new THREE.Vector3(0.72, 0.76, 0.15),
    ]);
    const toothFluorideCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.96, 1.38, 0.30),
      new THREE.Vector3(0.84, 1.12, 0.22),
      new THREE.Vector3(0.72, 0.88, 0.16),
      new THREE.Vector3(0.36, 1.24, 0.20),
    ]);
    const toothAcidParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const toothFluidParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const toothFluorideParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    let toothFluidArrow: CurvedFlowArrow | null = null;

    // --- Thyroid HPT-Axis Paths & Actors (aligned to blender/build_thyroid.py exact coordinates) ---
    const thyroidTshCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 1.45, 0.16),
      new THREE.Vector3(-0.96, 1.06, 0.28),
      new THREE.Vector3(-1.26, 0.42, 0.36),
      new THREE.Vector3(-1.02, -0.04, 0.44),
    ]);
    const thyroidT4FeedbackCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.0, 0.16, 0.56),
      new THREE.Vector3(1.32, 0.62, 0.4),
      new THREE.Vector3(1.02, 1.18, 0.26),
      new THREE.Vector3(0.24, 1.47, 0.16),
    ]);
    const thyroidSystemicCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.84, -0.34, 0.58),
      new THREE.Vector3(1.08, -0.82, 0.52),
      new THREE.Vector3(1.26, -1.32, 0.38),
    ]);
    const thyroidTshParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const thyroidT4Particles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const thyroidSystemicParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    let thyroidTshArrow: CurvedFlowArrow | null = null;
    let thyroidT4Arrow: CurvedFlowArrow | null = null;

    // --- Pancreas Exocrine Wirsung Duct & Endocrine Insulin Paths (aligned to blender/build_pancreas.py) ---
    const pancreasWirsungCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.34, 0.33, 0.24),
      new THREE.Vector3(0.76, 0.22, 0.30),
      new THREE.Vector3(0.18, 0.08, 0.33),
      new THREE.Vector3(-0.36, -0.12, 0.33),
      new THREE.Vector3(-0.78, -0.26, 0.32),
      new THREE.Vector3(-1.14, -0.36, 0.24),
    ]);
    const pancreasInsulinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.86, 0.78, 0.52),
      new THREE.Vector3(0.50, 0.94, 0.38),
      new THREE.Vector3(0.06, 0.86, 0.26),
      new THREE.Vector3(-0.36, 0.94, 0.18),
    ]);
    const pancreasZymogenParticles: {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      t: number;
      speed: number;
      idx: number;
    }[] = [];
    const pancreasInsulinParticles: {
      mesh: THREE.Mesh;
      t: number;
      speed: number;
      idx: number;
    }[] = [];
    let pancreasDuctArrow: CurvedFlowArrow | null = null;
    let pancreasInsulinArrow: CurvedFlowArrow | null = null;

    // --- Knee Joint Synovial Lubrication, Medial Load & Urate Precipitation Paths ---
    const kneeSynovialCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.24, 0.22),
      new THREE.Vector3(-0.36, -0.02, 0.28),
      new THREE.Vector3(0.0, -0.06, 0.24),
      new THREE.Vector3(0.38, -0.02, 0.28),
      new THREE.Vector3(0.58, 0.24, 0.22),
      new THREE.Vector3(0.28, 0.56, 0.24),
      new THREE.Vector3(-0.28, 0.56, 0.24),
    ], true);
    const kneeLoadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.38, 0.86, 0.14),
      new THREE.Vector3(0.40, 0.38, 0.14),
      new THREE.Vector3(0.42, -0.05, 0.14),
      new THREE.Vector3(0.36, -0.44, 0.12),
      new THREE.Vector3(0.24, -0.96, 0.08),
    ]);
    const kneeUrateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.72, 0.48, 0.16),
      new THREE.Vector3(0.66, 0.28, 0.24),
      new THREE.Vector3(0.60, 0.10, 0.28),
      new THREE.Vector3(0.48, -0.06, 0.32),
    ]);
    const kneeSynovialParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; t: number; speed: number; idx: number }[] = [];
    const kneeLoadParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; t: number; speed: number; idx: number }[] = [];
    const kneeUrateParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; t: number; speed: number; idx: number }[] = [];

    // --- Colon Luminal Transit, Water Reabsorption & SCFA Butyrate Paths ---
    const colonTransitCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.08, -0.58, 0.08),
      new THREE.Vector3(-1.10, 0.02, 0.10),
      new THREE.Vector3(-0.82, 0.42, 0.14),
      new THREE.Vector3(-0.22, 0.46, 0.18),
      new THREE.Vector3(0.38, 0.48, 0.16),
      new THREE.Vector3(0.94, 0.34, 0.10),
      new THREE.Vector3(1.08, -0.26, 0.08),
      new THREE.Vector3(0.82, -0.82, 0.06),
      new THREE.Vector3(0.16, -0.94, 0.04),
    ]);
    const colonWaterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.96, 0.10, 0.02),
      new THREE.Vector3(-0.64, 0.04, -0.10),
      new THREE.Vector3(-0.28, -0.06, -0.18),
      new THREE.Vector3(0.00, -0.22, -0.22),
    ]);
    const colonScfaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24, 0.46, 0.22),
      new THREE.Vector3(0.56, 0.64, 0.28),
      new THREE.Vector3(0.82, 0.86, 0.36),
      new THREE.Vector3(0.98, 1.06, 0.42),
    ]);
    const colonTransitParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; t: number; speed: number; idx: number }[] = [];
    const colonWaterParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const colonScfaParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];

    // --- Sinus Inspired Airway, Maxillary OMC Clearance & Saline Rinse Paths ---
    const sinusAirCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.16, -0.52, 0.20),
      new THREE.Vector3(0.17, -0.18, 0.10),
      new THREE.Vector3(0.17, 0.16, -0.02),
      new THREE.Vector3(0.16, -0.08, -0.30),
      new THREE.Vector3(0.15, -0.48, -0.44),
    ]);
    const sinusOmcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.82, -0.40, -0.02),
      new THREE.Vector3(-0.74, -0.16, 0.04),
      new THREE.Vector3(-0.58, 0.04, 0.08),
      new THREE.Vector3(-0.40, 0.05, 0.08),
      new THREE.Vector3(-0.18, -0.18, -0.14),
      new THREE.Vector3(-0.16, -0.46, -0.38),
    ]);
    const sinusSalineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.16, -0.50, 0.20),
      new THREE.Vector3(0.16, -0.04, 0.08),
      new THREE.Vector3(0.00, 0.22, -0.22),
      new THREE.Vector3(-0.16, -0.04, 0.08),
      new THREE.Vector3(-0.16, -0.50, 0.20),
    ]);
    const sinusAirParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; t: number; speed: number; idx: number }[] = [];
    const sinusOmcParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; t: number; speed: number; idx: number }[] = [];
    const sinusSalineParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];

    // --- Bladder Ureteral Inflow, Voiding Washout & Ascending UTI Paths ---
    const bladderUreterRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 1.16, -0.48),
      new THREE.Vector3(-0.64, 0.72, -0.60),
      new THREE.Vector3(-0.62, 0.30, -0.68),
      new THREE.Vector3(-0.48, 0.08, -0.66),
      new THREE.Vector3(-0.36, -0.02, -0.54),
      new THREE.Vector3(-0.20, -0.28, -0.32),
    ]);
    const bladderUreterLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.62, 1.16, -0.48),
      new THREE.Vector3(0.64, 0.72, -0.60),
      new THREE.Vector3(0.62, 0.30, -0.68),
      new THREE.Vector3(0.48, 0.08, -0.66),
      new THREE.Vector3(0.36, -0.02, -0.54),
      new THREE.Vector3(0.20, -0.28, -0.32),
    ]);
    const bladderOutflowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.22, -0.14),
      new THREE.Vector3(0.0, -0.48, -0.08),
      new THREE.Vector3(0.0, -0.76, -0.02),
      new THREE.Vector3(0.0, -1.0, 0.0),
      new THREE.Vector3(0.0, -1.26, 0.0),
    ]);
    const bladderAscendingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -1.24, 0.02),
      new THREE.Vector3(0.0, -0.96, 0.0),
      new THREE.Vector3(0.0, -0.66, -0.16),
      new THREE.Vector3(0.16, -0.32, -0.46),
      new THREE.Vector3(0.36, -0.02, -0.54),
      new THREE.Vector3(0.54, 0.42, -0.66),
    ]);
    const bladderInflowParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; side: number; t: number; speed: number }[] = [];
    const bladderOutflowParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const bladderAscendingParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];

    // --- Bone Wolff Load, Calcium/VitD Nutrient & Osteoclast Resorption Paths ---
    const boneLoadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.84, 1.24, 0.04),
      new THREE.Vector3(0.64, 0.90, 0.02),
      new THREE.Vector3(0.34, 0.56, 0.01),
      new THREE.Vector3(0.04, 0.16, 0.02),
      new THREE.Vector3(-0.12, -0.42, 0.02),
      new THREE.Vector3(-0.18, -1.04, 0.02),
    ]);
    const boneNutrientCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, -1.12, -0.02),
      new THREE.Vector3(-0.22, -0.58, -0.03),
      new THREE.Vector3(-0.12, -0.06, -0.04),
      new THREE.Vector3(0.10, 0.36, -0.04),
      new THREE.Vector3(0.38, 0.66, -0.04),
      new THREE.Vector3(0.66, 0.88, -0.04),
    ]);
    const boneResorptionCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.52, 0.78, 0.01),
      new THREE.Vector3(0.28, 0.52, 0.01),
      new THREE.Vector3(0.04, 0.32, 0.0),
      new THREE.Vector3(-0.18, 0.14, 0.0),
      new THREE.Vector3(-0.24, -0.34, -0.01),
    ]);
    const boneLoadParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const boneNutrientParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const boneResorptionParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];

    // --- Muscle NMJ Firing, Microvascular Exudate & Z-Line Shear Paths ---
    const muscleNmjCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.34, 0.84, 0.10),
      new THREE.Vector3(0.44, 0.60, 0.16),
      new THREE.Vector3(0.54, 0.40, 0.21),
      new THREE.Vector3(0.64, 0.23, 0.22),
      new THREE.Vector3(0.72, 0.14, 0.20),
    ]);
    const muscleExudateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.74, -0.26, 0.26),
      new THREE.Vector3(-0.32, -0.32, 0.34),
      new THREE.Vector3(0.14, -0.28, 0.32),
      new THREE.Vector3(0.58, -0.18, 0.22),
      new THREE.Vector3(1.06, -0.17, 0.18),
    ]);
    const muscleShearCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.54, -0.02, 0.27),
      new THREE.Vector3(0.77, -0.02, 0.28),
      new THREE.Vector3(0.97, -0.02, 0.29),
      new THREE.Vector3(1.16, -0.02, 0.28),
      new THREE.Vector3(1.35, -0.02, 0.26),
    ]);
    const muscleNmjParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const muscleExudateParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];
    const muscleShearParticles: { mesh: THREE.Mesh; t: number; speed: number }[] = [];

    // --- Tumor Microenvironment (Basement Membrane, VEGF Sprouts & Metastasis) Paths & Actors ---
    const tumorBloodCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.98, -0.95, 0.85),
      new THREE.Vector3(-1.05, -0.94, 0.90),
      new THREE.Vector3(0.0, -0.95, 0.90),
      new THREE.Vector3(1.05, -0.94, 0.90),
      new THREE.Vector3(1.98, -0.95, 0.84),
    ]);
    const tumorMetastasisCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, -0.22, 0.88),
      new THREE.Vector3(0.14, -0.58, 0.90),
      new THREE.Vector3(0.38, -0.93, 0.92),
      new THREE.Vector3(1.18, -0.94, 0.92),
      new THREE.Vector3(1.96, -0.95, 0.86),
    ]);
    const tumorBloodParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    const tumorMetastasisParticles: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    let tumorInvasionArrow: CurvedFlowArrow | null = null;
    let tumorVegfArrow: CurvedFlowArrow | null = null;

    // --- Male Pelvis (Spermatic Cord & Testicular Torsion) Actors ---
    let pmTwistArrow: CurvedFlowArrow | null = null;

    // --- Female Pelvis (Corpus Luteum Rupture & Douglas Pouch) Paths & Actors ---
    const pfBleedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.04, -0.08, 0.3),
      new THREE.Vector3(1.02, -0.45, 0.24),
      new THREE.Vector3(0.74, -0.88, 0.12),
      new THREE.Vector3(0.18, -1.16, 0.02),
    ]);
    const pfBleedDrops: { mesh: THREE.Mesh; t: number; speed: number; idx: number }[] = [];
    let pfBleedArrow: CurvedFlowArrow | null = null;

    if (organ === 'alveolus') {
      const rbcGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.034, 16);
      rbcGeo.rotateX(Math.PI / 2);
      disposableGeos.push(rbcGeo);

      for (let i = 0; i < 14; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#6b3848'),
          roughness: 0.36,
          metalness: 0.04,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(rbcGeo, mat);
        dynamicGroup.add(mesh);
        alvRbcs.push({
          mesh,
          mat,
          t: i / 14,
          radialOffset: new THREE.Vector3(
            Math.sin(i * 2.1) * 0.042,
            Math.cos(i * 1.7) * 0.042,
            0.03
          ),
        });
      }

      const o2Geo = new THREE.SphereGeometry(0.036, 10, 10);
      const o2Mat = new THREE.MeshStandardMaterial({
        color: 0xe3a83b,
        emissive: 0xd49226,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.95,
        roughness: 0.26,
      });
      alvO2Mat = o2Mat;
      disposableGeos.push(o2Geo);
      disposableMats.push(o2Mat);

      for (let i = 0; i < 28; i++) {
        const mesh = new THREE.Mesh(o2Geo, o2Mat);
        dynamicGroup.add(mesh);
        const ang = -0.3 + (i / 28) * 1.45;
        const start = new THREE.Vector3(
          Math.sin(ang) * 0.62 - 0.15,
          -0.25 + Math.cos(ang * 2) * 0.32,
          0.16 + Math.sin(i * 1.3) * 0.08
        );
        const end = new THREE.Vector3(
          start.x * 1.15 + 0.18,
          -1.08 + Math.max(0, start.x) * 0.45,
          0.36
        );
        o2Particles.push({
          mesh,
          t: (i * 0.137) % 1,
          speed: 0.28 + (i % 5) * 0.04,
          start,
          end,
        });
      }

      const co2Geo = new THREE.SphereGeometry(0.032, 10, 10);
      const co2Mat = new THREE.MeshStandardMaterial({
        color: 0x4b93a8,
        emissive: 0x38788c,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.92,
        roughness: 0.3,
      });
      alvCo2Mat = co2Mat;
      disposableGeos.push(co2Geo);
      disposableMats.push(co2Mat);

      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(co2Geo, co2Mat);
        dynamicGroup.add(mesh);
        co2Particles.push({
          mesh,
          t: (i / 18) % 1,
          speed: 0.22 + (i % 4) * 0.03,
          jitter: new THREE.Vector3(
            Math.sin(i * 3.1) * 0.12,
            Math.cos(i * 2.3) * 0.08,
            Math.sin(i * 1.9) * 0.08
          ),
        });
      }

      // Reference-inspired sleek curved diffusion arrows (O2 amber inward, CO2 sky-teal outward)
      alvO2Arrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.08, -0.18, 0.26),
          new THREE.Vector3(0.26, -0.58, 0.34),
          new THREE.Vector3(0.46, -0.9, 0.38),
        ],
        0xd99b2e,
        0.025,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(alvO2Arrow.group);

      alvCo2Arrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.22, -1.02, 0.4),
          new THREE.Vector3(-0.18, -0.62, 0.34),
          new THREE.Vector3(-0.08, -0.16, 0.24),
        ],
        0x4c93aa,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(alvCo2Arrow.group);
    } else if (organ === 'nephron') {
      const rbcGeo = new THREE.SphereGeometry(0.048, 10, 10);
      const rbcMat = new THREE.MeshStandardMaterial({
        color: 0xb84a39,
        roughness: 0.38,
      });
      disposableGeos.push(rbcGeo);
      disposableMats.push(rbcMat);
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(rbcGeo, rbcMat);
        dynamicGroup.add(mesh);
        nephronRbcs.push({ mesh, t: i / 12 });
      }

      const gluGeo = new THREE.SphereGeometry(0.044, 12, 12);
      const gluMat = new THREE.MeshStandardMaterial({
        color: 0xe8ab2c,
        emissive: 0xd9961c,
        emissiveIntensity: 0.52,
        roughness: 0.24,
      });
      disposableGeos.push(gluGeo);
      disposableMats.push(gluMat);

      for (let i = 0; i < 40; i++) {
        const mesh = new THREE.Mesh(gluGeo, gluMat);
        dynamicGroup.add(mesh);
        glucoseParticles.push({
          mesh,
          t: (i * 0.073) % 1,
          speed: 0.16 + (i % 5) * 0.018,
          offset: new THREE.Vector3(
            Math.sin(i * 2.4) * 0.06,
            Math.cos(i * 1.9) * 0.06,
            0.06 + Math.sin(i * 1.1) * 0.04
          ),
          slot: i,
        });
      }

      const watGeo = new THREE.SphereGeometry(0.034, 10, 10);
      const watMat = new THREE.MeshStandardMaterial({
        color: 0x56a4bd,
        emissive: 0x3b8199,
        emissiveIntensity: 0.32,
        transparent: true,
        opacity: 0.84,
        roughness: 0.22,
      });
      disposableGeos.push(watGeo);
      disposableMats.push(watMat);

      for (let i = 0; i < 42; i++) {
        const mesh = new THREE.Mesh(watGeo, watMat);
        dynamicGroup.add(mesh);
        waterParticles.push({
          mesh,
          t: (i * 0.059) % 1,
          speed: 0.18 + (i % 4) * 0.02,
          offset: new THREE.Vector3(
            Math.cos(i * 2.7) * 0.075,
            Math.sin(i * 2.1) * 0.075,
            0.04
          ),
          slot: i,
        });
      }

      // SGLT2 reabsorption curved arc arrow (early proximal tubule -> peritubular capillary)
      nephronReabsorbArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.92, 0.18, 0.18),
          new THREE.Vector3(0.84, -0.22, 0.04),
          new THREE.Vector3(0.62, -0.52, -0.2),
        ],
        0x267559,
        0.026,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(nephronReabsorbArrow.group);

      // Glycosuria spillover arrow emerging into distal urine exit (visible when > 10 mmol/L)
      nephronSpillArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(1.48, -1.08, 0.18),
          new THREE.Vector3(1.76, -1.48, 0.2),
          new THREE.Vector3(2.22, -1.66, 0.22),
        ],
        0xc74736,
        0.027,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(nephronSpillArrow.group);
    } else if (organ === 'stomach') {
      // =======================================================================
      // Stomach Acid Bubbles, Reflux Particles & Curved Hydrostatic Arrows
      // =======================================================================
      const bubbleGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const bubbleMat = new THREE.MeshStandardMaterial({
        color: 0xe6ad35,
        emissive: 0xd48c1e,
        emissiveIntensity: 0.48,
        transparent: true,
        opacity: 0.82,
        roughness: 0.2,
      });
      disposableGeos.push(bubbleGeo);
      disposableMats.push(bubbleMat);

      for (let i = 0; i < 20; i++) {
        const mesh = new THREE.Mesh(bubbleGeo, bubbleMat);
        dynamicGroup.add(mesh);
        acidBubbles.push({
          mesh,
          phase: (i * 0.37) % 1,
          speed: 0.26 + (i % 5) * 0.06,
          baseX: -0.1 + ((i * 0.17) % 0.98),
          baseY: -1.16 + (i % 3) * 0.12,
          baseZ: -0.06 + Math.sin(i * 1.8) * 0.09,
        });
      }

      const refluxGeo = new THREE.SphereGeometry(0.042, 10, 10);
      const refluxMat = new THREE.MeshStandardMaterial({
        color: 0xd96b27,
        emissive: 0xc94922,
        emissiveIntensity: 0.58,
        transparent: true,
        opacity: 0.9,
        roughness: 0.22,
      });
      disposableGeos.push(refluxGeo);
      disposableMats.push(refluxMat);

      for (let i = 0; i < 26; i++) {
        const mesh = new THREE.Mesh(refluxGeo, refluxMat);
        dynamicGroup.add(mesh);
        refluxParticles.push({
          mesh,
          t: (i / 26) % 1,
          speed: 0.24 + (i % 4) * 0.04,
          jitter: new THREE.Vector3(
            Math.sin(i * 2.9) * 0.065,
            0,
            Math.cos(i * 2.1) * 0.045
          ),
        });
      }

      // Upward reflux warning curved arrow through LES into esophagus
      stomachRefluxArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.2, -0.46, 0.14),
          new THREE.Vector3(0.12, 0.36, 0.14),
          new THREE.Vector3(0.04, 1.08, 0.14),
          new THREE.Vector3(-0.03, 1.74, 0.12),
        ],
        0xc94a34,
        0.028,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(stomachRefluxArrow.group);

      // Left-lateral gravity pocket trapping arrow toward fundus (shows why left-side works!)
      stomachTrapArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.18, -0.25, 0.14),
          new THREE.Vector3(0.64, -0.02, 0.14),
          new THREE.Vector3(1.12, 0.44, 0.12),
        ],
        0x267559,
        0.025,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(stomachTrapArrow.group);
    } else if (organ === 'heart') {
      // =======================================================================
      // Heart Ventricular Ejection, Mitral Inflow & LAD Coronary Flow Systems
      // =======================================================================
      const ejectGeo = new THREE.SphereGeometry(0.048, 10, 10);
      const ejectMat = new THREE.MeshStandardMaterial({
        color: 0xc94938,
        emissive: 0xa83628,
        emissiveIntensity: 0.42,
        roughness: 0.28,
      });
      disposableGeos.push(ejectGeo);
      disposableMats.push(ejectMat);
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(ejectGeo, ejectMat);
        dynamicGroup.add(mesh);
        heartEjectParticles.push({ mesh, t: i / 16, speed: 0.36 + (i % 4) * 0.04 });
      }

      const inflowGeo = new THREE.SphereGeometry(0.042, 10, 10);
      const inflowMat = new THREE.MeshStandardMaterial({
        color: 0xd97362,
        emissive: 0xb85242,
        emissiveIntensity: 0.3,
        roughness: 0.3,
      });
      disposableGeos.push(inflowGeo);
      disposableMats.push(inflowMat);
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(inflowGeo, inflowMat);
        dynamicGroup.add(mesh);
        heartInflowParticles.push({ mesh, t: i / 12, speed: 0.32 + (i % 3) * 0.04 });
      }

      const corGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const corMat = new THREE.MeshStandardMaterial({
        color: 0xe8a838,
        emissive: 0xd98f1e,
        emissiveIntensity: 0.55,
        roughness: 0.24,
      });
      disposableGeos.push(corGeo);
      disposableMats.push(corMat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(corGeo, corMat);
        dynamicGroup.add(mesh);
        heartCoronaryParticles.push({ mesh, t: i / 18, speed: 0.26 + (i % 4) * 0.03 });
      }

      heartEjectArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.62, -0.16, 0.16),
          new THREE.Vector3(0.26, 0.42, 0.22),
          new THREE.Vector3(0.02, 1.14, 0.24),
        ],
        0xb84a39,
        0.027,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(heartEjectArrow.group);

      heartMitralArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(1.12, 0.72, 0.06),
          new THREE.Vector3(1.08, 0.36, 0.08),
          new THREE.Vector3(1.0, -0.1, 0.1),
        ],
        0xc85a4a,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(heartMitralArrow.group);

      heartCoronaryArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.46, 0.56, 0.54),
          new THREE.Vector3(0.2, 0.04, 0.9),
          new THREE.Vector3(0.18, -0.52, 0.9),
        ],
        0xd9543f,
        0.022,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(heartCoronaryArrow.group);
    } else if (organ === 'skin') {
      // =======================================================================
      // Skin Dermal Capillary Flow, Sweat Duct Droplets & Evaporative Vapor
      // =======================================================================
      const capGeo = new THREE.SphereGeometry(0.038, 10, 10);
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xc24838,
        emissive: 0xa13426,
        emissiveIntensity: 0.32,
        roughness: 0.3,
      });
      disposableGeos.push(capGeo);
      disposableMats.push(capMat);
      for (let i = 0; i < 14; i++) {
        const mesh = new THREE.Mesh(capGeo, capMat);
        dynamicGroup.add(mesh);
        skinCapillaryRbcs.push({ mesh, t: i / 14 });
      }

      const sweatGeo = new THREE.SphereGeometry(0.04, 10, 10);
      const sweatMat = new THREE.MeshStandardMaterial({
        color: 0x52a3bd,
        emissive: 0x368199,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.88,
        roughness: 0.18,
      });
      disposableGeos.push(sweatGeo);
      disposableMats.push(sweatMat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(sweatGeo, sweatMat);
        dynamicGroup.add(mesh);
        skinSweatDrops.push({ mesh, t: i / 18, speed: 0.24 + (i % 4) * 0.03 });
      }

      const vaporGeo = new THREE.SphereGeometry(0.032, 10, 10);
      const vaporMat = new THREE.MeshStandardMaterial({
        color: 0x8cc7d9,
        emissive: 0x5a9db3,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.62,
        roughness: 0.25,
      });
      disposableGeos.push(vaporGeo);
      disposableMats.push(vaporMat);
      for (let i = 0; i < 20; i++) {
        const mesh = new THREE.Mesh(vaporGeo, vaporMat);
        dynamicGroup.add(mesh);
        const fromPore = i % 2 === 0;
        skinVaporParticles.push({
          mesh,
          phase: (i * 0.29) % 1,
          speed: 0.26 + (i % 5) * 0.04,
          baseX: fromPore
            ? 1.3 + Math.sin(i * 2.1) * 0.12
            : -0.35 + ((i * 0.19) % 1.05),
          baseZ: fromPore
            ? 0.72 + Math.cos(i * 1.7) * 0.08
            : 0.62 + Math.sin(i * 1.9) * 0.1,
        });
      }

      skinEvapArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(1.3, 1.36, 0.82),
          new THREE.Vector3(1.34, 1.68, 0.76),
          new THREE.Vector3(1.28, 2.02, 0.7),
        ],
        0x5a96a8,
        0.026,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(skinEvapArrow.group);

      skinVasodilArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.36, 0.98, 0.94),
          new THREE.Vector3(0.08, 1.38, 0.92),
          new THREE.Vector3(0.52, 1.02, 0.94),
        ],
        0xd96b43,
        0.025,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(skinVasodilArrow.group);
    } else if (organ === 'ear') {
      // =======================================================================
      // Inner Ear Detached Otolith Crystals, Endolymph Drag & Epley Flow Arrow
      // =======================================================================
      const stoneGeo = new THREE.DodecahedronGeometry(0.062, 0);
      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0xf4c552,
        emissive: 0xd9961c,
        emissiveIntensity: 0.52,
        roughness: 0.2,
        metalness: 0.12,
      });
      disposableGeos.push(stoneGeo);
      disposableMats.push(stoneMat);

      for (let i = 0; i < 8; i++) {
        const mesh = new THREE.Mesh(stoneGeo, stoneMat);
        dynamicGroup.add(mesh);
        earOtoliths.push({
          mesh,
          offset: new THREE.Vector3(
            Math.sin(i * 2.3) * 0.032,
            Math.cos(i * 1.9) * 0.032,
            0.025 + Math.sin(i * 1.5) * 0.022
          ),
          lag: (i - 3.5) * 0.015,
          spinSpeed: 1.4 + (i % 4) * 0.45,
        });
      }

      // Newly detached crystals visibly drifting from utricle macula (t=0.0) into posterior canal (t=0.28) during Step 02
      for (let i = 0; i < 3; i++) {
        const mesh = new THREE.Mesh(stoneGeo, stoneMat);
        mesh.scale.setScalar(0.84);
        dynamicGroup.add(mesh);
        earDetachingDrops.push({
          mesh,
          phase: i / 3,
          speed: 0.28 + i * 0.05,
          jitter: new THREE.Vector3(
            Math.sin(i * 2.7) * 0.03,
            Math.cos(i * 1.9) * 0.025,
            0.03
          ),
        });
      }

      const endoGeo = new THREE.SphereGeometry(0.026, 8, 8);
      const endoMat = new THREE.MeshStandardMaterial({
        color: 0x6cb4c7,
        emissive: 0x4b93a8,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.72,
        roughness: 0.25,
      });
      disposableGeos.push(endoGeo);
      disposableMats.push(endoMat);

      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(endoGeo, endoMat);
        dynamicGroup.add(mesh);
        earEndolymphDrops.push({ mesh, t: i / 16, speed: 0.14 + (i % 4) * 0.02 });
      }

      earCanalArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-1.32, -1.38, 0.08),
          new THREE.Vector3(-1.92, -0.58, 0.02),
          new THREE.Vector3(-1.42, 0.42, 0.02),
          new THREE.Vector3(-0.68, 0.52, 0.04),
        ],
        0x267559,
        0.026,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(earCanalArrow.group);
    } else if (organ === 'eye') {
      // =======================================================================
      // Eye Aqueous Humor Flow & Trabecular Angle Drainage Arrow
      // =======================================================================
      const aqGeo = new THREE.SphereGeometry(0.034, 10, 10);
      const aqMat = new THREE.MeshStandardMaterial({
        color: 0x56a4bd,
        emissive: 0x38849c,
        emissiveIntensity: 0.44,
        transparent: true,
        opacity: 0.88,
        roughness: 0.2,
      });
      disposableGeos.push(aqGeo);
      disposableMats.push(aqMat);

      for (let i = 0; i < 24; i++) {
        const mesh = new THREE.Mesh(aqGeo, aqMat);
        dynamicGroup.add(mesh);
        eyeAqueousDrops.push({
          mesh,
          t: (i % 12) / 12,
          speed: 0.18 + (i % 4) * 0.025,
          upper: i < 12,
        });
      }

      eyeDrainArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-1.12, 0.18, 0.08),
          new THREE.Vector3(-1.34, 0.48, 0.08),
          new THREE.Vector3(-1.14, 0.72, 0.08),
          new THREE.Vector3(-0.92, 0.82, 0.06),
        ],
        0x2c8674,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(eyeDrainArrow.group);
    } else if (organ === 'liver') {
      // =======================================================================
      // Liver Radial Sinusoid Metabolite Beads (Portal -> Central Vein)
      // =======================================================================
      const beadGeo = new THREE.SphereGeometry(0.038, 10, 10);
      const beadMat = new THREE.MeshStandardMaterial({
        color: 0x4ca68a,
        emissive: 0x2f7d64,
        emissiveIntensity: 0.45,
        roughness: 0.24,
      });
      liverFlowMat = beadMat;
      disposableGeos.push(beadGeo);
      disposableMats.push(beadMat);

      for (let i = 0; i < 30; i++) {
        const mesh = new THREE.Mesh(beadGeo, beadMat);
        dynamicGroup.add(mesh);
        liverFlowBeads.push({
          mesh,
          t: (i % 6) / 6,
          speed: 0.16 + (i % 5) * 0.02,
          curveIdx: i % liverSinusoidCurves.length,
        });
      }

      liverRadialArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-1.26, -0.18, 1.18),
          new THREE.Vector3(-0.74, -0.02, 0.74),
          new THREE.Vector3(-0.22, 0.14, 0.3),
        ],
        0x2f8a6e,
        0.025,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(liverRadialArrow.group);
    } else if (organ === 'airway') {
      // =======================================================================
      // Airway Airflow / Boyle Air-Cannon Particles & Directional Force Arrows
      // =======================================================================
      const airGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const airMat = new THREE.MeshStandardMaterial({
        color: 0x3b8f7a,
        emissive: 0x266b5a,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.88,
        roughness: 0.22,
      });
      airwayAirMat = airMat;
      disposableGeos.push(airGeo);
      disposableMats.push(airMat);

      for (let i = 0; i < 20; i++) {
        const mesh = new THREE.Mesh(airGeo, airMat);
        dynamicGroup.add(mesh);
        airwayAirDrops.push({
          mesh,
          t: i / 20,
          speed: 0.26 + (i % 4) * 0.035,
          xOff: ((i % 3) - 1) * 0.045,
        });
      }

      // Epigastric inward-upward Heimlich thrust vector arrow (sub-xiphoid -> diaphragm)
      airwayThrustArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.74, -1.92, 0.14),
          new THREE.Vector3(-0.48, -1.72, 0.14),
          new THREE.Vector3(-0.22, -1.46, 0.14),
        ],
        0x1e6b58,
        0.028,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(airwayThrustArrow.group);

      // Upward Boyle's Law subglottic air-cannon jet arrow (lungs -> glottis)
      airwayJetArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.14, -0.82, 0.14),
          new THREE.Vector3(-0.15, -0.24, 0.14),
          new THREE.Vector3(-0.14, 0.34, 0.14),
          new THREE.Vector3(-0.12, 0.78, 0.14),
        ],
        0x2e8f75,
        0.026,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(airwayJetArrow.group);

      // Wrong-action downward water / back-slap wedging warning arrow
      airwayWaterArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.16, 1.02, 0.14),
          new THREE.Vector3(-0.14, 0.62, 0.14),
          new THREE.Vector3(-0.15, 0.18, 0.14),
        ],
        0xb84a39,
        0.026,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(airwayWaterArrow.group);
    } else if (organ === 'brain') {
      // =======================================================================
      // Brain CSF Compensatory Drainage, MMA Arterial Drip & Herniation Arrow
      // =======================================================================
      const csfGeo = new THREE.SphereGeometry(0.034, 10, 10);
      const csfMat = new THREE.MeshStandardMaterial({
        color: 0x5ca6bd,
        emissive: 0x3b8199,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.86,
        roughness: 0.2,
      });
      disposableGeos.push(csfGeo);
      disposableMats.push(csfMat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(csfGeo, csfMat);
        dynamicGroup.add(mesh);
        brainCsfDrops.push({ mesh, t: i / 18, speed: 0.18 + (i % 4) * 0.025 });
      }

      const bleedGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const bleedMat = new THREE.MeshStandardMaterial({
        color: 0xc93f32,
        emissive: 0xa6281e,
        emissiveIntensity: 0.55,
        roughness: 0.22,
      });
      disposableGeos.push(bleedGeo);
      disposableMats.push(bleedMat);
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(bleedGeo, bleedMat);
        dynamicGroup.add(mesh);
        brainBleedDrops.push({ mesh, t: i / 10, speed: 0.34 + (i % 3) * 0.05 });
      }

      brainCsfArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.0, -0.18, 0.42),
          new THREE.Vector3(0.0, -0.78, 0.28),
          new THREE.Vector3(0.0, -1.52, 0.14),
        ],
        0x4b93a8,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(brainCsfArrow.group);

      brainHerniaArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.78, 0.44, 0.48),
          new THREE.Vector3(-0.24, 0.16, 0.48),
          new THREE.Vector3(0.28, -0.02, 0.46),
        ],
        0xc94333,
        0.027,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(brainHerniaArrow.group);
    } else if (organ === 'immune') {
      // =======================================================================
      // Immune Mast-Cell Histamine Degranulation, Plasma Leak & Glottic Airflow
      // =======================================================================
      const histGeo = new THREE.SphereGeometry(0.032, 10, 10);
      const histMat = new THREE.MeshStandardMaterial({
        color: 0xe39e2b,
        emissive: 0xc97614,
        emissiveIntensity: 0.55,
        roughness: 0.22,
      });
      disposableGeos.push(histGeo);
      disposableMats.push(histMat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(histGeo, histMat);
        dynamicGroup.add(mesh);
        immuneHistamineDrops.push({
          mesh,
          t: i / 18,
          speed: 0.24 + (i % 4) * 0.04,
          curveIdx: i % 2,
          jitterX: ((i % 3) - 1) * 0.035,
          jitterY: (((i + 1) % 3) - 1) * 0.035,
        });
      }

      const airGeo = new THREE.SphereGeometry(0.034, 10, 10);
      immuneAirMat = new THREE.MeshStandardMaterial({
        color: 0x56a8be,
        emissive: 0x2e7d94,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.85,
        roughness: 0.18,
      });
      disposableGeos.push(airGeo);
      disposableMats.push(immuneAirMat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(airGeo, immuneAirMat);
        dynamicGroup.add(mesh);
        immuneAirDrops.push({
          mesh,
          t: i / 18,
          speed: 0.26 + (i % 3) * 0.03,
          lane: ((i % 3) - 1) * 0.14,
        });
      }

      immuneLeakArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-1.12, -0.06, 0.44),
          new THREE.Vector3(-0.88, 0.14, 0.39),
          new THREE.Vector3(-0.56, 0.20, 0.31),
        ],
        0xd68f22,
        0.023,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(immuneLeakArrow.group);

      immuneAirwayArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.0, 0.96, 0.24),
          new THREE.Vector3(0.0, 0.22, 0.22),
          new THREE.Vector3(0.0, -0.58, 0.22),
        ],
        0x3e8da0,
        0.025,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(immuneAirwayArrow.group);
    } else if (organ === 'vein') {
      // =======================================================================
      // Lower-Limb Deep Vein Return RBCs, Valve-Sinus Stasis Vortex & PE Arrow
      // =======================================================================
      const vRbcGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.024, 14);
      vRbcGeo.rotateX(Math.PI / 2);
      const vRbcMat = new THREE.MeshStandardMaterial({
        color: 0x5c3650,
        emissive: 0x3b2236,
        emissiveIntensity: 0.28,
        roughness: 0.32,
      });
      disposableGeos.push(vRbcGeo);
      disposableMats.push(vRbcMat);
      for (let i = 0; i < 20; i++) {
        const mesh = new THREE.Mesh(vRbcGeo, vRbcMat);
        dynamicGroup.add(mesh);
        veinRbcDrops.push({
          mesh,
          t: i / 20,
          speed: 0.2 + (i % 5) * 0.022,
          xJitter: ((i % 3) - 1) * 0.075,
        });
      }

      const vVortexGeo = new THREE.SphereGeometry(0.032, 10, 10);
      const vVortexMat = new THREE.MeshStandardMaterial({
        color: 0x99252b,
        emissive: 0x7d1a20,
        emissiveIntensity: 0.38,
        transparent: true,
        opacity: 0.85,
        roughness: 0.28,
      });
      disposableGeos.push(vVortexGeo);
      disposableMats.push(vVortexMat);
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(vVortexGeo, vVortexMat);
        dynamicGroup.add(mesh);
        veinVortexDrops.push({
          mesh,
          t: i / 10,
          speed: 0.24 + (i % 3) * 0.035,
        });
      }

      veinReturnArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.02, -1.42, 0.22),
          new THREE.Vector3(0.04, -0.25, 0.24),
          new THREE.Vector3(0.02, 1.05, 0.22),
        ],
        0x3a7c91,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(veinReturnArrow.group);

      veinPeArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.08, 0.22, 0.24),
          new THREE.Vector3(0.02, 0.96, 0.25),
          new THREE.Vector3(0.02, 1.82, 0.24),
        ],
        0xc93a2e,
        0.028,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(veinPeArrow.group);
    } else if (organ === 'spine') {
      // =======================================================================
      // Lumbar Spine Sponge-Effect Endplate Diffusion, Posterolateral Extrusion & Sciatic Sparks
      // =======================================================================
      const spongeGeo = new THREE.SphereGeometry(0.032, 10, 10);
      const spongeMat = new THREE.MeshStandardMaterial({
        color: 0x56c2d6,
        emissive: 0x3b9db2,
        emissiveIntensity: 0.48,
        transparent: true,
        opacity: 0.88,
        roughness: 0.2,
      });
      disposableGeos.push(spongeGeo);
      disposableMats.push(spongeMat);
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(spongeGeo, spongeMat);
        dynamicGroup.add(mesh);
        const col = i % 8;
        spineSpongeDrops.push({
          mesh,
          x: -0.84 + (col / 7) * 0.72,
          side: i < 8 ? 1 : -1,
          phase: (col * 0.42 + (i < 8 ? 0 : Math.PI)) % (Math.PI * 2),
          speed: 1.55 + (col % 3) * 0.22,
        });
      }

      const sparkGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const sparkMat = new THREE.MeshStandardMaterial({
        color: 0xf27d3b,
        emissive: 0xd94326,
        emissiveIntensity: 0.72,
        transparent: true,
        opacity: 0.92,
        roughness: 0.2,
      });
      disposableGeos.push(sparkGeo);
      disposableMats.push(sparkMat);
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(sparkGeo, sparkMat);
        dynamicGroup.add(mesh);
        spinePainSparks.push({
          mesh,
          t: i / 12,
          speed: 0.55 + (i % 3) * 0.08,
        });
      }

      spineExtrusionArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.34, 0.02, 0.34),
          new THREE.Vector3(0.14, 0.0, 0.34),
          new THREE.Vector3(0.56, -0.03, 0.36),
        ],
        0xd14b36,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(spineExtrusionArrow.group);

      spineWedgeArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-1.12, 1.38, 0.34),
          new THREE.Vector3(-1.26, 0.88, 0.34),
          new THREE.Vector3(-1.18, 0.42, 0.34),
        ],
        0xc47e24,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(spineWedgeArrow.group);
    } else if (organ === 'gallbladder') {
      const hepGeo = new THREE.SphereGeometry(0.036, 10, 10);
      const hepMat = new THREE.MeshStandardMaterial({
        color: 0x9fc255,
        emissive: 0x6f8e2e,
        emissiveIntensity: 0.45,
        roughness: 0.22,
      });
      disposableGeos.push(hepGeo);
      disposableMats.push(hepMat);
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(hepGeo, hepMat);
        dynamicGroup.add(mesh);
        gbHepaticDrops.push({ mesh, t: i / 12, speed: 0.18 + (i % 3) * 0.025, idx: i });
      }

      const outGeo = new THREE.SphereGeometry(0.042, 12, 10);
      const outMat = new THREE.MeshStandardMaterial({
        color: 0x6e9c38,
        emissive: 0x4f7822,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      });
      disposableGeos.push(outGeo);
      disposableMats.push(outMat);
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(outGeo, outMat);
        dynamicGroup.add(mesh);
        gbOutflowDrops.push({ mesh, t: i / 16, speed: 0.24 + (i % 3) * 0.03, idx: i });
      }

      const cckGeo = new THREE.SphereGeometry(0.038, 10, 10);
      const cckMat = new THREE.MeshStandardMaterial({
        color: 0xd96b43,
        emissive: 0xb84a39,
        emissiveIntensity: 0.72,
        roughness: 0.22,
      });
      disposableGeos.push(cckGeo);
      disposableMats.push(cckMat);
      for (let i = 0; i < 14; i++) {
        const mesh = new THREE.Mesh(cckGeo, cckMat);
        dynamicGroup.add(mesh);
        gbCckSparks.push({ mesh, t: i / 14, speed: 0.26 + (i % 3) * 0.03, idx: i });
      }

      gbCckArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(1.14, -0.52, 0.18),
          new THREE.Vector3(1.16, 0.06, 0.26),
          new THREE.Vector3(0.76, 0.46, 0.28),
          new THREE.Vector3(0.08, 0.44, 0.26),
        ],
        0xc4563d,
        0.02,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(gbCckArrow.group);

      gbOutflowArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.18, -0.02, 0.18),
          new THREE.Vector3(0.28, 0.32, 0.16),
          new THREE.Vector3(0.64, 0.26, 0.12),
          new THREE.Vector3(0.84, -0.58, 0.12),
        ],
        0x488a59,
        0.021,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(gbOutflowArrow.group);
    } else if (organ === 'tooth') {
      const acidGeo = new THREE.SphereGeometry(0.032, 10, 8);
      const acidMat = new THREE.MeshStandardMaterial({
        color: 0xd67c2c,
        emissive: 0xb84a20,
        emissiveIntensity: 0.72,
        roughness: 0.28,
      });
      disposableGeos.push(acidGeo);
      disposableMats.push(acidMat);
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(acidGeo, acidMat);
        dynamicGroup.add(mesh);
        toothAcidParticles.push({
          mesh,
          t: i / 16,
          speed: 0.28 + (i % 3) * 0.04,
          idx: i,
        });
      }

      const fluidGeo = new THREE.SphereGeometry(0.026, 10, 8);
      const fluidMat = new THREE.MeshStandardMaterial({
        color: 0x4fb4de,
        emissive: 0x2685b0,
        emissiveIntensity: 0.85,
        roughness: 0.18,
      });
      disposableGeos.push(fluidGeo);
      disposableMats.push(fluidMat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(fluidGeo, fluidMat);
        dynamicGroup.add(mesh);
        toothFluidParticles.push({
          mesh,
          t: i / 18,
          speed: 0.34 + (i % 4) * 0.05,
          idx: i,
        });
      }

      const flGeo = new THREE.SphereGeometry(0.028, 10, 8);
      const flMat = new THREE.MeshStandardMaterial({
        color: 0x4ba38e,
        emissive: 0x2d7d6a,
        emissiveIntensity: 0.75,
        roughness: 0.22,
      });
      disposableGeos.push(flGeo);
      disposableMats.push(flMat);
      for (let i = 0; i < 14; i++) {
        const mesh = new THREE.Mesh(flGeo, flMat);
        dynamicGroup.add(mesh);
        toothFluorideParticles.push({
          mesh,
          t: i / 14,
          speed: 0.24 + (i % 3) * 0.04,
          idx: i,
        });
      }

      toothFluidArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.32, 0.56, 0.16),
          new THREE.Vector3(0.49, 0.66, 0.18),
          new THREE.Vector3(0.68, 0.77, 0.19),
        ],
        0x3a9cc7,
        0.018,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(toothFluidArrow.group);
    } else if (organ === 'thyroid') {
      const tshGeo = new THREE.SphereGeometry(0.046, 12, 10);
      const tshMat = new THREE.MeshStandardMaterial({
        color: 0x2f856d,
        emissive: 0x1e6350,
        emissiveIntensity: 0.72,
        roughness: 0.24,
      });
      disposableGeos.push(tshGeo);
      disposableMats.push(tshMat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(tshGeo, tshMat);
        dynamicGroup.add(mesh);
        thyroidTshParticles.push({
          mesh,
          t: i / 18,
          speed: 0.22 + (i % 3) * 0.03,
          idx: i,
        });
      }

      const t4Geo = new THREE.SphereGeometry(0.046, 12, 10);
      const t4Mat = new THREE.MeshStandardMaterial({
        color: 0xe39b2d,
        emissive: 0xc9721e,
        emissiveIntensity: 0.68,
        roughness: 0.22,
      });
      disposableGeos.push(t4Geo);
      disposableMats.push(t4Mat);
      for (let i = 0; i < 18; i++) {
        const mesh = new THREE.Mesh(t4Geo, t4Mat);
        dynamicGroup.add(mesh);
        thyroidT4Particles.push({
          mesh,
          t: i / 18,
          speed: 0.22 + (i % 3) * 0.03,
          idx: i,
        });
      }

      const sysGeo = new THREE.SphereGeometry(0.038, 10, 8);
      const sysMat = new THREE.MeshStandardMaterial({
        color: 0xd96038,
        emissive: 0xb84324,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      });
      disposableGeos.push(sysGeo);
      disposableMats.push(sysMat);
      for (let i = 0; i < 14; i++) {
        const mesh = new THREE.Mesh(sysGeo, sysMat);
        dynamicGroup.add(mesh);
        thyroidSystemicParticles.push({
          mesh,
          t: i / 14,
          speed: 0.26 + (i % 3) * 0.04,
          idx: i,
        });
      }

      thyroidTshArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.62, 1.24, 0.24),
          new THREE.Vector3(-1.14, 0.78, 0.34),
          new THREE.Vector3(-1.24, 0.28, 0.4),
        ],
        0x2f7d67,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(thyroidTshArrow.group);

      thyroidT4Arrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(1.24, 0.36, 0.5),
          new THREE.Vector3(1.28, 0.86, 0.34),
          new THREE.Vector3(0.74, 1.32, 0.22),
        ],
        0xd68524,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(thyroidT4Arrow.group);
    } else if (organ === 'pancreas') {
      const zymGeo = new THREE.SphereGeometry(0.036, 10, 8);
      disposableGeos.push(zymGeo);
      for (let i = 0; i < 20; i++) {
        const zMat = new THREE.MeshStandardMaterial({
          color: 0x6baeb6,
          emissive: 0x3b7b84,
          emissiveIntensity: 0.55,
          roughness: 0.24,
        });
        disposableMats.push(zMat);
        const mesh = new THREE.Mesh(zymGeo, zMat);
        dynamicGroup.add(mesh);
        pancreasZymogenParticles.push({
          mesh,
          mat: zMat,
          t: i / 20,
          speed: 0.22 + (i % 4) * 0.03,
          idx: i,
        });
      }

      const insGeo = new THREE.SphereGeometry(0.038, 10, 8);
      const insMat = new THREE.MeshStandardMaterial({
        color: 0xe5ab3b,
        emissive: 0xc9821e,
        emissiveIntensity: 0.72,
        roughness: 0.22,
      });
      disposableGeos.push(insGeo);
      disposableMats.push(insMat);
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(insGeo, insMat);
        dynamicGroup.add(mesh);
        pancreasInsulinParticles.push({
          mesh,
          t: i / 16,
          speed: 0.24 + (i % 3) * 0.04,
          idx: i,
        });
      }

      pancreasDuctArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.55, 0.17, 0.42),
          new THREE.Vector3(-0.08, -0.02, 0.42),
          new THREE.Vector3(-0.68, -0.22, 0.40),
        ],
        0x5a9aa2,
        0.020,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(pancreasDuctArrow.group);

      pancreasInsulinArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.56, 0.94, 0.42),
          new THREE.Vector3(0.14, 0.92, 0.30),
          new THREE.Vector3(-0.28, 0.96, 0.22),
        ],
        0xd99526,
        0.020,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(pancreasInsulinArrow.group);
    } else if (organ === 'knee') {
      const synGeo = new THREE.SphereGeometry(0.026, 10, 8);
      const loadGeo = new THREE.SphereGeometry(0.024, 10, 8);
      const urateGeo = new THREE.OctahedronGeometry(0.024, 0);
      disposableGeos.push(synGeo, loadGeo, urateGeo);
      for (let i = 0; i < 16; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x3a6b7c,
          emissive: 0x264b58,
          emissiveIntensity: 0.45,
          roughness: 0.22,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(synGeo, mat);
        dynamicGroup.add(mesh);
        kneeSynovialParticles.push({ mesh, mat, t: i / 16, speed: 0.16 + (i % 3) * 0.03, idx: i });
      }
      for (let i = 0; i < 10; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x1e3a34,
          emissive: 0x1e3a34,
          emissiveIntensity: 0.4,
          roughness: 0.3,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(loadGeo, mat);
        dynamicGroup.add(mesh);
        kneeLoadParticles.push({ mesh, mat, t: i / 10, speed: 0.22 + (i % 3) * 0.03, idx: i });
      }
      for (let i = 0; i < 12; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xd4a446,
          emissive: 0xb88220,
          emissiveIntensity: 0.65,
          roughness: 0.2,
          transparent: true,
          opacity: 0.85,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(urateGeo, mat);
        dynamicGroup.add(mesh);
        kneeUrateParticles.push({ mesh, mat, t: i / 12, speed: 0.18 + (i % 3) * 0.03, idx: i });
      }
    } else if (organ === 'colon') {
      const trGeo = new THREE.SphereGeometry(0.026, 10, 8);
      const wGeo = new THREE.SphereGeometry(0.020, 10, 8);
      const scfaGeo = new THREE.SphereGeometry(0.018, 10, 8);
      const wMat = new THREE.MeshStandardMaterial({
        color: 0x3a6b7c,
        emissive: 0x264b58,
        emissiveIntensity: 0.45,
        roughness: 0.22,
      });
      const scfaMat = new THREE.MeshStandardMaterial({
        color: 0xe2ab3a,
        emissive: 0xc48a1c,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      });
      disposableGeos.push(trGeo, wGeo, scfaGeo);
      disposableMats.push(wMat, scfaMat);
      for (let i = 0; i < 18; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xb88a5a,
          emissive: 0x7c5232,
          emissiveIntensity: 0.28,
          roughness: 0.4,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(trGeo, mat);
        dynamicGroup.add(mesh);
        colonTransitParticles.push({ mesh, mat, t: i / 18, speed: 0.14 + (i % 4) * 0.02, idx: i });
      }
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(wGeo, wMat);
        dynamicGroup.add(mesh);
        colonWaterParticles.push({ mesh, t: i / 12, speed: 0.24 + (i % 3) * 0.03, idx: i });
      }
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(scfaGeo, scfaMat);
        dynamicGroup.add(mesh);
        colonScfaParticles.push({ mesh, t: i / 10, speed: 0.22 + (i % 3) * 0.03, idx: i });
      }
    } else if (organ === 'sinus') {
      const airGeo = new THREE.SphereGeometry(0.024, 10, 8);
      const omcGeo = new THREE.SphereGeometry(0.022, 10, 8);
      const salGeo = new THREE.SphereGeometry(0.022, 10, 8);
      const salMat = new THREE.MeshStandardMaterial({
        color: 0x4d94a8,
        emissive: 0x2f6b7d,
        emissiveIntensity: 0.55,
        roughness: 0.18,
      });
      disposableGeos.push(airGeo, omcGeo, salGeo);
      disposableMats.push(salMat);
      for (let i = 0; i < 14; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x5a99a1,
          emissive: 0x3b727a,
          emissiveIntensity: 0.45,
          roughness: 0.25,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(airGeo, mat);
        dynamicGroup.add(mesh);
        sinusAirParticles.push({ mesh, mat, t: i / 14, speed: 0.36 + (i % 3) * 0.04, idx: i });
      }
      for (let i = 0; i < 12; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x78b2a6,
          emissive: 0x4d8277,
          emissiveIntensity: 0.45,
          roughness: 0.25,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(omcGeo, mat);
        dynamicGroup.add(mesh);
        sinusOmcParticles.push({ mesh, mat, t: i / 12, speed: 0.26 + (i % 3) * 0.03, idx: i });
      }
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(salGeo, salMat);
        dynamicGroup.add(mesh);
        sinusSalineParticles.push({ mesh, t: i / 10, speed: 0.35 + (i % 3) * 0.04, idx: i });
      }
    } else if (organ === 'bladder') {
      const dropGeo = new THREE.SphereGeometry(0.024, 10, 8);
      const flushGeo = new THREE.SphereGeometry(0.022, 10, 8);
      const utiGeo = new THREE.SphereGeometry(0.023, 10, 8);
      const flushMat = new THREE.MeshStandardMaterial({
        color: 0x4f8f78,
        emissive: 0x2f6853,
        emissiveIntensity: 0.45,
        roughness: 0.22,
      });
      const utiMat = new THREE.MeshStandardMaterial({
        color: 0xb84a39,
        emissive: 0x8f291b,
        emissiveIntensity: 0.55,
        roughness: 0.28,
      });
      disposableGeos.push(dropGeo, flushGeo, utiGeo);
      disposableMats.push(flushMat, utiMat);
      for (let i = 0; i < 12; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xd9b85b,
          emissive: 0x99731d,
          emissiveIntensity: 0.35,
          roughness: 0.2,
        });
        disposableMats.push(mat);
        const mesh = new THREE.Mesh(dropGeo, mat);
        dynamicGroup.add(mesh);
        bladderInflowParticles.push({ mesh, mat, side: i % 2, t: i / 12, speed: 0.28 + (i % 3) * 0.03 });
      }
      for (let i = 0; i < 8; i++) {
        const mesh = new THREE.Mesh(flushGeo, flushMat);
        dynamicGroup.add(mesh);
        bladderOutflowParticles.push({ mesh, t: i / 8, speed: 0.42 + (i % 2) * 0.05 });
      }
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(utiGeo, utiMat);
        dynamicGroup.add(mesh);
        bladderAscendingParticles.push({ mesh, t: i / 10, speed: 0.26 + (i % 3) * 0.03 });
      }
    } else if (organ === 'bone') {
      const loadGeo = new THREE.SphereGeometry(0.024, 10, 8);
      const nutGeo = new THREE.SphereGeometry(0.022, 10, 8);
      const resGeo = new THREE.SphereGeometry(0.023, 10, 8);
      const loadMat = new THREE.MeshStandardMaterial({
        color: 0x2f6356,
        emissive: 0x1e3a34,
        emissiveIntensity: 0.48,
        roughness: 0.25,
      });
      const nutMat = new THREE.MeshStandardMaterial({
        color: 0x4a8b7a,
        emissive: 0x2c6153,
        emissiveIntensity: 0.48,
        roughness: 0.22,
      });
      const resMat = new THREE.MeshStandardMaterial({
        color: 0xb85a4a,
        emissive: 0x8f3325,
        emissiveIntensity: 0.55,
        roughness: 0.28,
      });
      disposableGeos.push(loadGeo, nutGeo, resGeo);
      disposableMats.push(loadMat, nutMat, resMat);
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(loadGeo, loadMat);
        dynamicGroup.add(mesh);
        boneLoadParticles.push({ mesh, t: i / 10, speed: 0.30 + (i % 3) * 0.03 });
      }
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(nutGeo, nutMat);
        dynamicGroup.add(mesh);
        boneNutrientParticles.push({ mesh, t: i / 10, speed: 0.26 + (i % 3) * 0.03 });
      }
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(resGeo, resMat);
        dynamicGroup.add(mesh);
        boneResorptionParticles.push({ mesh, t: i / 10, speed: 0.28 + (i % 3) * 0.03 });
      }
    } else if (organ === 'muscle') {
      const nmjGeo = new THREE.SphereGeometry(0.024, 10, 8);
      const exGeo = new THREE.SphereGeometry(0.022, 10, 8);
      const shGeo = new THREE.SphereGeometry(0.020, 10, 8);
      const nmjMat = new THREE.MeshStandardMaterial({
        color: 0xe6b94c,
        emissive: 0xc98b1e,
        emissiveIntensity: 0.72,
        roughness: 0.18,
      });
      const exMat = new THREE.MeshStandardMaterial({
        color: 0xb84a39,
        emissive: 0x8a2c1e,
        emissiveIntensity: 0.5,
        roughness: 0.26,
      });
      const shMat = new THREE.MeshStandardMaterial({
        color: 0xd49e3a,
        emissive: 0x996b18,
        emissiveIntensity: 0.55,
        roughness: 0.22,
      });
      disposableGeos.push(nmjGeo, exGeo, shGeo);
      disposableMats.push(nmjMat, exMat, shMat);
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(nmjGeo, nmjMat);
        dynamicGroup.add(mesh);
        muscleNmjParticles.push({ mesh, t: i / 10, speed: 0.45 + (i % 3) * 0.05 });
      }
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(exGeo, exMat);
        dynamicGroup.add(mesh);
        muscleExudateParticles.push({ mesh, t: i / 10, speed: 0.28 + (i % 3) * 0.03 });
      }
      for (let i = 0; i < 8; i++) {
        const mesh = new THREE.Mesh(shGeo, shMat);
        dynamicGroup.add(mesh);
        muscleShearParticles.push({ mesh, t: i / 8, speed: 0.34 + (i % 2) * 0.04 });
      }
    } else if (organ === 'tumor') {
      const rbcGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.022, 12);
      rbcGeo.rotateX(Math.PI / 2);
      const rbcMat = new THREE.MeshStandardMaterial({
        color: 0xc94a38,
        emissive: 0x8f2c1f,
        emissiveIntensity: 0.32,
        roughness: 0.3,
      });
      disposableGeos.push(rbcGeo);
      disposableMats.push(rbcMat);
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(rbcGeo, rbcMat);
        dynamicGroup.add(mesh);
        tumorBloodParticles.push({
          mesh,
          t: i / 16,
          speed: 0.16 + (i % 3) * 0.02,
          idx: i,
        });
      }

      const metGeo = new THREE.SphereGeometry(0.046, 12, 10);
      const metMat = new THREE.MeshStandardMaterial({
        color: 0x6b2248,
        emissive: 0xa62f4e,
        emissiveIntensity: 0.65,
        roughness: 0.24,
      });
      disposableGeos.push(metGeo);
      disposableMats.push(metMat);
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(metGeo, metMat);
        mesh.visible = false;
        dynamicGroup.add(mesh);
        tumorMetastasisParticles.push({
          mesh,
          t: i / 12,
          speed: 0.22 + (i % 3) * 0.03,
          idx: i,
        });
      }

      tumorInvasionArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.08, 0.24, 0.98),
          new THREE.Vector3(-0.02, -0.06, 1.02),
          new THREE.Vector3(0.06, -0.44, 1.0),
        ],
        0xb83834,
        0.022,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(tumorInvasionArrow.group);

      tumorVegfArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(0.46, -0.9, 0.98),
          new THREE.Vector3(0.64, -0.62, 1.0),
          new THREE.Vector3(0.44, -0.34, 0.98),
        ],
        0xd48726,
        0.02,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(tumorVegfArrow.group);
    } else if (organ === 'pelvis_male') {
      // Keep testicular artery & pampiniform veins pristine smooth tubes (NO floating surface beads!)
      // Curved golden axial twist indicator circling the spermatic cord torsion waist (visible only when twisted)
      pmTwistArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(-0.46, 0.56, 0.22),
          new THREE.Vector3(-0.18, 0.46, 0.42),
          new THREE.Vector3(0.22, 0.46, 0.40),
          new THREE.Vector3(0.46, 0.58, 0.20),
        ],
        0xd69224,
        0.024,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(pmTwistArrow.group);
    } else if (organ === 'pelvis_female') {
      const bleedGeo = new THREE.SphereGeometry(0.038, 10, 10);
      const bleedMat = new THREE.MeshStandardMaterial({
        color: 0xc23329,
        emissive: 0x991e16,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      });
      disposableGeos.push(bleedGeo);
      disposableMats.push(bleedMat);
      for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(bleedGeo, bleedMat);
        dynamicGroup.add(mesh);
        pfBleedDrops.push({ mesh, t: i / 16, speed: 0.3 + (i % 4) * 0.04, idx: i });
      }

      pfBleedArrow = createCurvedFlowArrow(
        [
          new THREE.Vector3(1.12, -0.22, 0.34),
          new THREE.Vector3(0.96, -0.68, 0.26),
          new THREE.Vector3(0.52, -1.04, 0.16),
        ],
        0xc94333,
        0.026,
        disposableGeos,
        disposableMats
      );
      dynamicGroup.add(pfBleedArrow.group);
    }

    // Color helpers for dynamic physiological tinting
    const colVenous = new THREE.Color('#3a6b7c');
    const colArterial = new THREE.Color('#c24736');
    const colCyanotic = new THREE.Color('#5a486e');
    const colPine = new THREE.Color('#1d5e4b');
    const colAmber = new THREE.Color('#d69224');
    const colAlert = new THREE.Color('#c94333');
    const colInflamed = new THREE.Color('#c44133');
    const colIschemic = new THREE.Color('#635776');
    const colColdPale = new THREE.Color('#869ba3');
    const colFlushed = new THREE.Color('#cc4b39');
    const tmpColor = new THREE.Color();
    const tmpVec = new THREE.Vector3();

    let animId = 0;
    let lastTime = performance.now();
    let simClock = 0;
    let heartPhase = 0;
    let lastCalloutSync = 0;
    let currentStomachTiltZ = 0;
    let currentEarStoneArc = 0;
    let currentEarPitchRad = 0;
    let currentEarRollRad = 0;
    let currentEarYawRad = 0;
    let lastEarTurnPulseId = stateRef.current.earTurnPulseId;
    let earPulseElapsed = -1; // -1 = completely still at rest; >= 0 runs ONE smooth 1.4s turn-and-stop pulse
    let currentCupulaRad = 0;

    const clamp01 = (v: number) => {
      const m = ((v % 1) + 1) % 1;
      return Math.min(0.9995, Math.max(0.0005, m));
    };

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

      const s = stateRef.current;
      if (!s.paused) {
        simClock += dt;
      }

      // Tune studio exposure & IBL subtly between Warm Paper Light and Deep Charcoal Dark
      renderer.toneMappingExposure = s.theme === 'dark' ? 1.15 : 1.05;
      scene.environmentIntensity = s.theme === 'dark' ? 0.58 : 0.46;

      // Trigger smooth camera choreography whenever the user switches steps on any organ
      if (s.guidedStep !== lastChoreoStep) {
        lastChoreoStep = s.guidedStep;
        triggerShot(lastChoreoStep);
      }

      if (s.organ === 'alveolus') {
        const { ventilation, membraneThickness, bloodFlow } = s.alveolusParams;
        const { saO2, diffusionFluxIndex, co2ClearanceIndex } = s.alveolusOut;
        const gStep = s.guidedStep;
        const fParam = s.alveolusFocusParam;

        const focusVent = gStep === 0 || fParam === 'ventilation' || fParam === 'inspiredO2Pct';
        const focusBarrier = gStep === 1 || fParam === 'membraneThickness';
        const focusBlood = gStep === 2 || fParam === 'bloodFlow';
        const focusCo2 = gStep === 3;

        // 1. Calm, restrained unified breathing of the ENTIRE alveolar-capillary assembly around (-0.10, 0.08, 0.0)
        //    Keeps duct seams & vessel contacts 100% watertight while feeling serene and scientific (no bouncy sway).
        const breathFreq = 0.56 + (ventilation / 4.2) * 0.62;
        const stepBreathBoost = gStep === 0 ? 1.24 : 1.0;
        const breathAmp = (0.01 + Math.min(0.024, (ventilation / 9.0) * 0.022)) * stepBreathBoost;
        const breathPhase = simClock * breathFreq * Math.PI;
        const breathWave = Math.sin(breathPhase);

        const sx = 1.0 + breathWave * breathAmp * 1.02;
        const sy = 1.0 + breathWave * breathAmp * 0.98;
        const sz = 1.0 + breathWave * breathAmp * 1.03;
        const pivotX = -0.1;
        const pivotY = 0.08;
        organPivot.scale.set(sx, sy, sz);
        organPivot.position.set(pivotX * (1 - sx), pivotY * (1 - sy), 0);
        // Barely perceptible organic thoracic micro-sway (~0.14 deg) so tissue feels calm, never jittery
        organPivot.rotation.z = Math.sin(breathPhase - 0.5) * 0.0025;

        // Refined, ultra-subtle capillary systolic micro-pulse (~25-30% of prior amplitude, smooth sine^2 waveform,
        // peak expansion ~0.0025-0.0036; shared phase across venous/arterial/backnet keeps x=0 join seamless)
        const heartHz = 1.0 + (bloodFlow / 5.0) * 0.25;
        const cardiacAngle = simClock * heartHz * Math.PI * 2;
        const s1 = Math.pow(0.5 + 0.5 * Math.sin(cardiacAngle), 2);
        const dicrotic = 0.22 * Math.pow(0.5 + 0.5 * Math.sin(cardiacAngle - 1.35), 3);
        const vesselPulse = 1.0 + (s1 + dicrotic) * (0.0018 + (bloodFlow / 8.5) * 0.0014);

        ['Capillary_Venous_Half', 'Capillary_Arterial_Half', 'Capillary_BackNet'].forEach((k) => {
          const obj = namedParts[k];
          if (obj) {
            const baseS = baseScales[k] || new THREE.Vector3(1, 1, 1);
            obj.scale.set(baseS.x * vesselPulse, baseS.y * vesselPulse, baseS.z * vesselPulse);
          }
        });

        // 2. Interstitial blood-gas barrier breathes with organPivot; bounded edema thickening so it NEVER enters capillary lumen
        const barrierObj = namedParts['Interstitial_Membrane'] as THREE.Mesh | undefined;
        if (barrierObj) {
          const baseS = baseScales['Interstitial_Membrane'] || new THREE.Vector3(1, 1, 1);
          const thickRatio = Math.max(0.6, Math.min(3.4, membraneThickness / 0.5));
          const boundedThick = 1.0 + Math.max(-0.1, Math.min(0.42, (thickRatio - 1) * 0.15));
          barrierObj.scale.set(baseS.x, baseS.y * boundedThick, baseS.z * boundedThick);
          if (barrierObj.material instanceof THREE.MeshStandardMaterial) {
            barrierObj.material.transparent = true;
            const edemaT = Math.min(1, Math.max(0, (membraneThickness - 0.5) / 2.2));
            barrierObj.material.opacity = Math.min(
              0.88,
              0.38 + edemaT * 0.46 + (focusBarrier ? 0.08 : 0)
            );
            tmpColor.set('#ece5c7').lerp(new THREE.Color('#8bbdd1'), edemaT);
            barrierObj.material.color.copy(tmpColor);
            if (focusBarrier) {
              barrierObj.material.emissive.set(edemaT > 0.35 ? '#6baec4' : '#d8b75a');
              barrierObj.material.emissiveIntensity = 0.2 + Math.sin(simClock * 3.2) * 0.07;
            } else {
              barrierObj.material.emissiveIntensity = 0;
            }
          }
        }

        // 3. Arterial vessel end shifts toward cyanotic dusk if SaO2 drops below 90%
        const artObj = namedParts['Capillary_Arterial_Half'] as THREE.Mesh | undefined;
        const oxyFrac = Math.min(1, Math.max(0, (saO2 - 65) / 33));
        if (artObj && artObj.material instanceof THREE.MeshStandardMaterial) {
          tmpColor.copy(colCyanotic).lerp(colArterial, oxyFrac);
          artObj.material.color.copy(tmpColor);
          if (focusBlood) {
            artObj.material.emissive.copy(tmpColor);
            artObj.material.emissiveIntensity = 0.12 + Math.sin(simClock * 2.8) * 0.04;
          } else {
            artObj.material.emissiveIntensity = 0;
          }
        }

        // 4. RBC flow along capillary with progressive oxygenation color gradient
        const rbcSpeed = 0.14 * (bloodFlow / 5.0);
        const rbcScale = focusBlood ? 1.16 : 1.0;
        for (const rbc of alvRbcs) {
          if (!s.paused) {
            rbc.t = clamp01(rbc.t + dt * rbcSpeed);
          }
          const tSafe = clamp01(rbc.t);
          const pos = capillaryCurve.getPointAt(tSafe);
          const tan = capillaryCurve.getTangentAt(tSafe);
          rbc.mesh.position.copy(pos).add(rbc.radialOffset);
          rbc.mesh.lookAt(pos.clone().add(tan));
          rbc.mesh.scale.setScalar(rbcScale);

          const localExchange = Math.min(1, Math.max(0, (rbc.t - 0.22) / 0.52));
          const targetEndColor = tmpColor.copy(colCyanotic).lerp(colArterial, oxyFrac);
          rbc.mat.color.copy(colVenous).lerp(targetEndColor, localExchange);
          rbc.mat.emissive.copy(rbc.mat.color);
          rbc.mat.emissiveIntensity = focusBlood ? 0.18 : 0.02;
        }

        // 5. O2 transmembrane diffusion particles + curved arrow selective emphasis
        if (alvO2Mat) {
          alvO2Mat.emissiveIntensity = focusBarrier ? 0.85 : focusVent ? 0.72 : focusCo2 ? 0.18 : 0.45;
          alvO2Mat.opacity = focusCo2 ? 0.26 : focusBlood ? 0.55 : 0.96;
        }
        const visibleO2Count = Math.max(
          4,
          Math.min(o2Particles.length, Math.round(diffusionFluxIndex * 18))
        );
        const o2SpeedScale = 0.45 + diffusionFluxIndex * 0.75;
        o2Particles.forEach((p, idx) => {
          p.mesh.visible = idx < visibleO2Count;
          if (!p.mesh.visible) return;
          if (!s.paused) {
            p.t = (p.t + dt * p.speed * o2SpeedScale) % 1;
          }
          p.mesh.position.lerpVectors(p.start, p.end, p.t);
          const pulse = (0.75 + Math.sin(p.t * Math.PI) * 0.42) * (focusBarrier || focusVent ? 1.14 : 1.0);
          p.mesh.scale.setScalar(pulse);
        });

        if (alvO2Arrow) {
          const fluxNorm = Math.min(1.2, Math.max(0.25, diffusionFluxIndex));
          const baseOp = Math.min(0.92, 0.28 + fluxNorm * 0.54);
          alvO2Arrow.material.opacity = focusCo2
            ? 0.14
            : focusBlood
              ? 0.34
              : focusBarrier
                ? Math.min(0.96, baseOp + 0.16)
                : baseOp;
          alvO2Arrow.material.emissiveIntensity =
            (focusBarrier ? 0.42 : 0.18) + fluxNorm * 0.26 + Math.sin(simClock * 3.0) * 0.06;
          alvO2Arrow.group.scale.setScalar((0.88 + fluxNorm * 0.14) * (focusBarrier ? 1.08 : 1.0));
        }

        // 6. CO2 clearance particles + curved arrow selective emphasis
        if (alvCo2Mat) {
          alvCo2Mat.emissiveIntensity = focusCo2 ? 0.82 : focusBarrier ? 0.15 : 0.4;
          alvCo2Mat.opacity = focusBarrier ? 0.2 : focusVent ? 0.45 : 0.94;
        }
        const visibleCo2Count = Math.max(
          4,
          Math.min(co2Particles.length, Math.round(co2ClearanceIndex * 12))
        );
        const co2SpeedScale = 0.35 + co2ClearanceIndex * 0.75;
        const co2Scale = focusCo2 ? 1.24 : 1.0;
        co2Particles.forEach((p, idx) => {
          p.mesh.visible = idx < visibleCo2Count;
          if (!p.mesh.visible) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * co2SpeedScale);
          }
          const pt = ductExhaleCurve.getPointAt(clamp01(p.t));
          p.mesh.position.copy(pt).addScaledVector(p.jitter, Math.sin(p.t * Math.PI));
          p.mesh.scale.setScalar(co2Scale);
        });

        if (alvCo2Arrow) {
          const clearNorm = Math.min(1.2, Math.max(0.25, co2ClearanceIndex));
          const baseOp = Math.min(0.9, 0.26 + clearNorm * 0.52);
          alvCo2Arrow.material.opacity = focusBarrier
            ? 0.14
            : focusVent || focusBlood
              ? 0.28
              : focusCo2
                ? 0.95
                : baseOp;
          alvCo2Arrow.material.emissiveIntensity =
            (focusCo2 ? 0.45 : 0.16) + clearNorm * 0.24 + Math.sin(simClock * 2.8 + 1.2) * 0.05;
          alvCo2Arrow.group.scale.setScalar(focusCo2 ? 1.1 : 1.0);
        }
      } else if (s.organ === 'nephron') {
        const { bloodGlucose, glomerularPressure } = s.nephronParams;
        const {
          gfr,
          filteredGlucoseLoad,
          reabsorbedGlucose,
          urineGlucoseExcretion,
          sglt2SaturationPct,
          osmoticDiuresisFactor,
        } = s.nephronOut;
        const gStep = s.guidedStep;

        // 1. Systolic pulsation of Glomerular Tuft scaled by PGC
        const pressRatio = Math.max(0.75, Math.min(1.22, glomerularPressure / 55));
        const pulseAmp = 0.015 + Math.max(0, (glomerularPressure - 40) / 32) * 0.032;
        const tuftScale = 0.94 + (pressRatio - 1) * 0.22 + Math.sin(simClock * 5.2) * pulseAmp;
        const tuft = namedParts['Glomerulus_Tuft'];
        if (tuft) {
          tuft.scale.setScalar(tuftScale);
        }

        // Subtle focus glow on Bowman's capsule during Step 02 (Ultrafiltration)
        const bowmanObj = namedParts['Bowman_Capsule_Outer'] as THREE.Mesh | undefined;
        if (bowmanObj && bowmanObj.material instanceof THREE.MeshStandardMaterial) {
          bowmanObj.material.emissive.set('#d8c49a');
          bowmanObj.material.emissiveIntensity =
            gStep === 1 ? 0.1 + Math.sin(simClock * 2.8) * 0.04 : 0;
        }

        // 2. SGLT2 active transport band color & glow responds to saturation (boosted on Step 03)
        const sglt2Obj = namedParts['SGLT2_Reabsorption_Zone'] as THREE.Mesh | undefined;
        const satFrac = Math.min(1, Math.max(0, sglt2SaturationPct / 100));
        const sglt2FocusBoost = gStep === 2 ? 0.18 : 0;
        if (sglt2Obj && sglt2Obj.material instanceof THREE.MeshStandardMaterial) {
          if (bloodGlucose >= 10.0) {
            const alertPulse = 0.55 + Math.sin(simClock * 6.0) * 0.25;
            sglt2Obj.material.color.copy(colAlert);
            sglt2Obj.material.emissive.copy(colAlert);
            sglt2Obj.material.emissiveIntensity = alertPulse + sglt2FocusBoost;
          } else if (bloodGlucose >= 7.0) {
            sglt2Obj.material.color.copy(colPine).lerp(colAmber, 0.72);
            sglt2Obj.material.emissive.copy(colAmber);
            sglt2Obj.material.emissiveIntensity = 0.35 + sglt2FocusBoost;
          } else {
            sglt2Obj.material.color.copy(colPine);
            sglt2Obj.material.emissive.copy(colPine);
            sglt2Obj.material.emissiveIntensity = 0.16 + satFrac * 0.2 + sglt2FocusBoost;
          }
        }

        // Reabsorption arc & glycosuria spillover curved arrows (step-aware emphasis)
        if (nephronReabsorbArrow) {
          const arrowCol = bloodGlucose >= 10.0 ? colAmber : colPine;
          nephronReabsorbArrow.material.color.copy(arrowCol);
          nephronReabsorbArrow.material.emissive.copy(arrowCol);
          nephronReabsorbArrow.material.opacity =
            gStep === 2 ? 0.94 : gStep === 0 || gStep === 1 ? 0.34 : 0.48 + satFrac * 0.42;
          nephronReabsorbArrow.group.scale.setScalar(gStep === 2 ? 1.08 : 1.0);
        }
        if (nephronSpillArrow) {
          const spillNorm = Math.min(1, Math.max(0, urineGlucoseExcretion / 140));
          nephronSpillArrow.group.visible = spillNorm > 0.02;
          nephronSpillArrow.material.opacity = Math.min(
            0.96,
            (0.3 + spillNorm * 0.65) * (gStep === 3 ? 1.15 : 1.0)
          );
          nephronSpillArrow.material.emissiveIntensity =
            (gStep === 3 ? 0.4 : 0.25) + spillNorm * 0.45 + Math.sin(simClock * 5.0) * 0.1;
          nephronSpillArrow.group.scale.setScalar(gStep === 3 ? 1.1 : 1.0);
        }

        // 3. Intravascular RBCs
        const vesselSpeed = 0.16 * Math.max(0.4, pressRatio);
        for (const rbc of nephronRbcs) {
          if (!s.paused) {
            rbc.t = clamp01(rbc.t + dt * vesselSpeed);
          }
          rbc.mesh.position.copy(nephronVesselCurve.getPointAt(clamp01(rbc.t)));
        }

        // 4. Glucose particles: split between Reabsorbed vs Urine Spill
        const gfrFactor = Math.max(0.15, Math.min(1.65, gfr / 125));
        const activeGlucoseCount =
          gfr < 5
            ? 0
            : Math.max(
                3,
                Math.min(
                  glucoseParticles.length,
                  Math.round((bloodGlucose / 16.5) * 34 * Math.min(1.2, gfrFactor))
                )
              );

        const reabsorbFrac =
          filteredGlucoseLoad > 0.1 ? Math.min(1, reabsorbedGlucose / filteredGlucoseLoad) : 1;
        const reabsorbCount = Math.round(activeGlucoseCount * reabsorbFrac);

        const gluSpeed = 0.75 + gfrFactor * 0.55;
        glucoseParticles.forEach((p, idx) => {
          p.mesh.visible = idx < activeGlucoseCount;
          if (!p.mesh.visible) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * gluSpeed);
          }
          const curve = idx < reabsorbCount ? tubuleReabsorbCurve : tubuleExcreteCurve;
          const pt = curve.getPointAt(clamp01(p.t));
          p.mesh.position.copy(pt).add(p.offset);
          const scale = idx < reabsorbCount ? 0.92 : 1.15;
          p.mesh.scale.setScalar(scale);
        });

        // 5. Water / urine filtrate flow
        const activeWaterCount =
          gfr < 5
            ? 0
            : Math.max(
                6,
                Math.min(
                  waterParticles.length,
                  Math.round(24 * gfrFactor * (0.75 + osmoticDiuresisFactor * 0.25))
                )
              );
        const waterExcreteRatio = Math.min(0.88, 0.28 + (osmoticDiuresisFactor - 1.0) * 0.34);
        const waterExcreteCount = Math.round(activeWaterCount * waterExcreteRatio);
        const waterSpeed = 0.72 * gfrFactor * (0.7 + osmoticDiuresisFactor * 0.42);

        waterParticles.forEach((p, idx) => {
          p.mesh.visible = idx < activeWaterCount;
          if (!p.mesh.visible) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * waterSpeed);
          }
          const curve = idx < waterExcreteCount ? tubuleExcreteCurve : tubuleReabsorbCurve;
          const pt = curve.getPointAt(clamp01(p.t));
          p.mesh.position.copy(pt).add(p.offset);
        });
      } else if (s.organ === 'stomach') {
        // =====================================================================
        // Stomach Mucosa Barrier, LES Sphincter & Posture Reflux Dynamics
        // =====================================================================
        const { posture, acidLoad } = s.stomachParams;
        const {
          lesClosureRatio,
          acidPoolLevel,
          mucusThicknessRatio,
          refluxRiskPct,
          mucosaInjuryRiskPct,
        } = s.stomachOut;
        const gStep = s.guidedStep;

        // 1. Smooth posture tilt of the whole stomach unit (framed cleanly inside viewport)
        const tiltSign = STOMACH_FUNDUS_IS_POS_X ? 1 : -1;
        const targetTiltZ =
          posture === 'upright'
            ? 0
            : posture === 'left_side'
              ? -0.44 * tiltSign
              : 0.42 * tiltSign;
        currentStomachTiltZ += (targetTiltZ - currentStomachTiltZ) * Math.min(1, dt * 5.5);
        organPivot.rotation.z = currentStomachTiltZ;

        // 2. LES Sphincter pinching/relaxing + irritation blush (step-aware glow on Step 03)
        const lesObj = namedParts['LES_Sphincter'] as THREE.Mesh | undefined;
        if (lesObj) {
          const baseS = baseScales['LES_Sphincter'] || new THREE.Vector3(1, 1, 1);
          const pinchFactor = 1.22 - lesClosureRatio * 0.42;
          const breathePulse = Math.sin(simClock * 2.4) * 0.022;
          lesObj.scale.set(
            baseS.x * (pinchFactor + breathePulse),
            baseS.y,
            baseS.z * (0.94 + (pinchFactor - 1) * 0.45)
          );
          if (lesObj.material instanceof THREE.MeshStandardMaterial) {
            const refluxT = Math.min(1, Math.max(0, (refluxRiskPct - 25) / 65));
            const baseC = baseColors['LES_Sphincter'] || new THREE.Color('#c97a68');
            lesObj.material.color.copy(baseC).lerp(colAlert, refluxT * 0.65);
            lesObj.material.emissive.copy(refluxT > 0.25 ? colAlert : colAmber);
            lesObj.material.emissiveIntensity =
              refluxT * 0.25 + (gStep === 2 ? 0.14 + Math.sin(simClock * 3.0) * 0.05 : 0);
          }
        }

        // 3. Mucus-Bicarbonate Gel Barrier thinning & fading on NSAID / barrier depletion (focused on Step 02)
        const mucusObj = namedParts['Mucus_Barrier_Layer'] as THREE.Mesh | undefined;
        if (mucusObj && mucusObj.material instanceof THREE.MeshStandardMaterial) {
          mucusObj.material.transparent = true;
          const focusOpacityBoost = gStep === 1 ? 0.08 : 0;
          mucusObj.material.opacity = Math.max(
            0.05,
            Math.min(0.42, mucusThicknessRatio * 0.34 + focusOpacityBoost * mucusThicknessRatio)
          );
          mucusObj.material.emissive.set('#6aa892');
          mucusObj.material.emissiveIntensity =
            gStep === 1 && mucusThicknessRatio > 0.45 ? 0.14 + Math.sin(simClock * 2.8) * 0.05 : 0;
          const baseS = baseScales['Mucus_Barrier_Layer'] || new THREE.Vector3(1, 1, 1);
          const gelScale = 0.97 + mucusThicknessRatio * 0.04;
          mucusObj.scale.set(baseS.x * gelScale, baseS.y * gelScale, baseS.z * gelScale);
        }

        // 4. Inner Gastric Rugae reddening / mucosal erythema when mucosaInjuryRiskPct rises
        const rugaeObj = namedParts['Stomach_Rugae_Inner'] as THREE.Mesh | undefined;
        if (rugaeObj && rugaeObj.material instanceof THREE.MeshStandardMaterial) {
          const injuryT = Math.min(1, Math.max(0, (mucosaInjuryRiskPct - 18) / 72));
          const baseC = baseColors['Stomach_Rugae_Inner'] || new THREE.Color('#d99482');
          rugaeObj.material.color.copy(baseC).lerp(colInflamed, injuryT * 0.78);
          rugaeObj.material.emissive.copy(colInflamed);
          rugaeObj.material.emissiveIntensity = injuryT * (gStep === 1 ? 0.3 : 0.22);
        }

        // 5. Gastric Acid Pool fluid height, gentle slosh & snug posture seating (focused on Step 01)
        const acidObj = namedParts['Gastric_Acid_Pool'] as THREE.Mesh | undefined;
        if (acidObj) {
          const baseS = baseScales['Gastric_Acid_Pool'] || new THREE.Vector3(1, 1, 1);
          const baseP = basePositions['Gastric_Acid_Pool'] || new THREE.Vector3(0, 0, 0);
          const slosh = Math.sin(simClock * 2.1) * 0.015;
          acidObj.scale.set(
            baseS.x * 0.96,
            baseS.y * (0.68 + acidPoolLevel * 0.34),
            baseS.z * 0.96
          );
          acidObj.position.set(
            baseP.x +
              (posture === 'left_side'
                ? 0.025 * tiltSign
                : posture === 'flat_right'
                  ? -0.02 * tiltSign
                  : 0),
            baseP.y + (acidPoolLevel - 0.5) * 0.06 + slosh,
            baseP.z
          );
          acidObj.rotation.z = -currentStomachTiltZ * 0.08 + Math.sin(simClock * 1.8) * 0.02;
          if (acidObj.material instanceof THREE.MeshStandardMaterial) {
            acidObj.material.emissive.set('#d99622');
            acidObj.material.emissiveIntensity =
              gStep === 0 ? 0.22 + Math.sin(simClock * 3.0) * 0.06 : 0.06;
          }
        }

        // 6. Bubbling acid particles inside stomach cavity
        const activeBubbles = Math.max(5, Math.min(acidBubbles.length, Math.round((acidLoad / 10) * 20)));
        acidBubbles.forEach((b, idx) => {
          b.mesh.visible = idx < activeBubbles;
          if (!b.mesh.visible) return;
          if (!s.paused) {
            b.phase = (b.phase + dt * b.speed * (0.65 + acidLoad * 0.08)) % 1;
          }
          const rise = b.phase * (0.35 + acidPoolLevel * 0.35);
          b.mesh.position.set(
            b.baseX + Math.sin(simClock * 2.2 + idx) * 0.05,
            b.baseY + rise,
            b.baseZ
          );
          b.mesh.scale.setScalar(0.65 + Math.sin(b.phase * Math.PI) * 0.55);
        });

        // 7. Upward acid reflux particles surging through LES into Esophagus
        const refluxNorm = Math.min(1, Math.max(0, (refluxRiskPct - 20) / 75));
        const activeRefluxCount =
          refluxRiskPct < 22 ? 0 : Math.max(3, Math.round(refluxNorm * refluxParticles.length));
        const refluxSpeed = 0.65 + refluxNorm * 1.15;
        refluxParticles.forEach((p, idx) => {
          p.mesh.visible = idx < activeRefluxCount;
          if (!p.mesh.visible) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * refluxSpeed);
          }
          const pt = stomachRefluxCurve.getPointAt(clamp01(p.t));
          p.mesh.position.copy(pt).addScaledVector(p.jitter, Math.sin(p.t * Math.PI));
          p.mesh.scale.setScalar(0.75 + Math.sin(p.t * Math.PI) * 0.5);
        });

        // 8. Curved Reflux Upward Arrow vs Left-Side Gravity Trapping Arrow
        if (stomachRefluxArrow) {
          stomachRefluxArrow.group.visible = refluxRiskPct >= 26;
          stomachRefluxArrow.material.opacity = Math.min(0.94, 0.25 + refluxNorm * 0.7);
          stomachRefluxArrow.material.emissiveIntensity =
            0.22 + refluxNorm * 0.45 + Math.sin(simClock * 4.5) * 0.08;
        }
        if (stomachTrapArrow) {
          stomachTrapArrow.group.visible = posture === 'left_side';
          stomachTrapArrow.material.opacity = 0.84;
        }
      } else if (s.organ === 'heart') {
        // =====================================================================
        // Heart Valves, Coronary Plaque Stenosis & Myocardial Supply-Demand
        // =====================================================================
        const { heartRate, plaqueStenosisPct } = s.heartParams;
        const {
          diastolicFractionPct,
          ischemiaIntensity,
          coronaryFlowVelocity,
          supplyDemandRatio,
        } = s.heartOut;
        const gStep = s.guidedStep;

        // 1. Calm physiological cardiac cycle synced to HR
        const beatsPerSec = Math.max(0.75, Math.min(2.85, heartRate / 60));
        if (!s.paused) {
          heartPhase = (heartPhase + dt * beatsPerSec) % 1;
        }
        const systoleFrac = Math.max(0.22, Math.min(0.68, 1 - diastolicFractionPct / 100));
        const inSystole = heartPhase < systoleFrac;
        const sysWave = inSystole ? Math.sin((heartPhase / systoleFrac) * Math.PI) : 0;
        const diaWave = !inSystole
          ? Math.sin(((heartPhase - systoleFrac) / (1 - systoleFrac)) * Math.PI)
          : 0;

        // Restrained organic ventricular contraction (~2.1% radial squeeze, never jittery)
        const beatScaleXZ = 1.0 - sysWave * 0.021;
        const beatScaleY = 1.0 + sysWave * 0.008;
        organPivot.scale.set(beatScaleXZ, beatScaleY, beatScaleXZ);

        // 2. Alternating Valve Annulus Opening/Closing (exact heart-artist #67 scales)
        const aorticValve = namedParts['Aortic_Valve_Leaflets'] as THREE.Mesh | undefined;
        if (aorticValve) {
          const baseS = baseScales['Aortic_Valve_Leaflets'] || new THREE.Vector3(1, 1, 1);
          const axz = 0.95 + sysWave * 0.15;
          const ay = 0.86 + sysWave * 0.38;
          aorticValve.scale.set(baseS.x * axz, baseS.y * ay, baseS.z * axz);
          if (aorticValve.material instanceof THREE.MeshStandardMaterial) {
            aorticValve.material.emissive.set('#e5d2a4');
            aorticValve.material.emissiveIntensity = gStep === 0 ? 0.16 * sysWave + 0.06 : 0;
          }
        }
        const mitralValve = namedParts['Mitral_Valve_Leaflets'] as THREE.Mesh | undefined;
        if (mitralValve) {
          const baseS = baseScales['Mitral_Valve_Leaflets'] || new THREE.Vector3(1, 1, 1);
          const mx = 0.92 + diaWave * 0.2;
          const my = 1.04 - diaWave * 0.12;
          const mz = 0.94 + diaWave * 0.16;
          mitralValve.scale.set(baseS.x * mx, baseS.y * my, baseS.z * mz);
          if (mitralValve.material instanceof THREE.MeshStandardMaterial) {
            mitralValve.material.emissive.set('#e5d2a4');
            mitralValve.material.emissiveIntensity = gStep === 0 ? 0.16 * diaWave + 0.06 : 0;
          }
        }

        // 3. Coronary Plaque Stenosis protrusion inside LAD cutaway lumen (exact heart-artist #67 mapping)
        const plaqueObj = namedParts['Coronary_Plaque_Core'] as THREE.Mesh | undefined;
        if (plaqueObj) {
          const baseS = baseScales['Coronary_Plaque_Core'] || new THREE.Vector3(1, 1, 1);
          const pct = Math.max(0, Math.min(90, plaqueStenosisPct));
          plaqueObj.visible = pct > 1;
          plaqueObj.scale.set(
            baseS.x * (0.06 + (pct / 85) * 0.94),
            baseS.y * (0.5 + (pct / 90) * 0.52),
            baseS.z * (0.65 + (pct / 90) * 0.35)
          );
          if (plaqueObj.material instanceof THREE.MeshStandardMaterial) {
            plaqueObj.material.emissive.set(pct >= 70 ? '#d97822' : '#d6a434');
            plaqueObj.material.emissiveIntensity =
              (gStep === 2 ? 0.24 : 0.08) + (pct >= 70 ? Math.sin(simClock * 4.5) * 0.1 : 0);
          }
        }

        // 4. Downstream Ischemic Myocardium Zone shifts toward dusk-violet slate (#756888) when supply < demand
        const ischObj = namedParts['Ischemic_Myocardium_Zone'] as THREE.Mesh | undefined;
        if (ischObj && ischObj.material instanceof THREE.MeshStandardMaterial) {
          const baseC = baseColors['Ischemic_Myocardium_Zone'] || new THREE.Color('#d98370');
          ischObj.material.color.copy(baseC).lerp(colIschemic, ischemiaIntensity * 0.88);
          ischObj.material.emissive.copy(colIschemic);
          ischObj.material.emissiveIntensity =
            ischemiaIntensity * (0.18 + (supplyDemandRatio < 0.6 ? Math.sin(simClock * 5.0) * 0.1 : 0));
        }

        // 5. Ejection, Mitral Inflow & LAD Coronary Flow Particles + Arrows
        const ejectSpeed = 0.55 + sysWave * 1.15;
        heartEjectParticles.forEach((p) => {
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * ejectSpeed);
          }
          p.mesh.position.copy(heartEjectCurve.getPointAt(clamp01(p.t)));
        });
        const inflowSpeed = 0.42 + diaWave * 0.95;
        heartInflowParticles.forEach((p) => {
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * inflowSpeed);
          }
          p.mesh.position.copy(heartInflowCurve.getPointAt(clamp01(p.t)));
        });

        const corActiveCount = Math.max(
          2,
          Math.min(heartCoronaryParticles.length, Math.round(coronaryFlowVelocity * 16))
        );
        const corSpeed = (0.28 + diaWave * 0.85) * Math.max(0.18, coronaryFlowVelocity);
        heartCoronaryParticles.forEach((p, idx) => {
          p.mesh.visible = idx < corActiveCount;
          if (!p.mesh.visible) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * corSpeed);
          }
          p.mesh.position.copy(heartCoronaryCurve.getPointAt(clamp01(p.t)));
        });

        if (heartEjectArrow) {
          heartEjectArrow.material.opacity =
            gStep === 2 ? 0.16 : Math.min(0.92, 0.34 + sysWave * 0.5);
        }
        if (heartMitralArrow) {
          heartMitralArrow.material.opacity =
            gStep === 2 ? 0.14 : Math.min(0.88, 0.26 + diaWave * 0.54);
        }
        if (heartCoronaryArrow) {
          const flowVis = Math.max(0.18, Math.min(1.0, coronaryFlowVelocity));
          heartCoronaryArrow.material.opacity =
            gStep === 1 || gStep === 2 ? Math.min(0.94, 0.35 + flowVis * 0.58) : 0.25 + flowVis * 0.52;
          heartCoronaryArrow.material.color.copy(supplyDemandRatio < 0.78 ? colAlert : colAmber);
          heartCoronaryArrow.material.emissive.copy(supplyDemandRatio < 0.78 ? colAlert : colAmber);
        }
      } else if (s.organ === 'skin') {
        // =====================================================================
        // Skin Dermal Microcirculation, Sweat Evaporation & Thermoregulation
        // =====================================================================
        const {
          vasodilationPct,
          sweatRatePct,
          evapEfficiencyPct,
          evapCoolingWatts,
          piloerectionIntensity,
        } = s.skinOut;
        const gStep = s.guidedStep;

        const vasoFrac = Math.max(0, Math.min(1, vasodilationPct / 100));
        const sweatFrac = Math.max(0, Math.min(1, sweatRatePct / 100));
        const evapFrac = Math.max(0, Math.min(1, evapCoolingWatts / 220));

        // 1. Dermal Capillary Loops: dilate & flush warm red vs constrict pale-cool (preserves vertex-color gradient)
        const capObj = namedParts['Dermal_Capillary_Loops'] as THREE.Mesh | undefined;
        if (capObj) {
          const baseS = baseScales['Dermal_Capillary_Loops'] || new THREE.Vector3(1, 1, 1);
          const caliber = 0.93 + vasoFrac * 0.13 + Math.sin(simClock * 3.8) * 0.005 * vasoFrac;
          capObj.scale.set(baseS.x * caliber, baseS.y * (0.97 + vasoFrac * 0.05), baseS.z * caliber);
          if (capObj.material instanceof THREE.MeshStandardMaterial) {
            // White base preserves arterial->venous vertex colors; blend cool pale vs flushed warm tint
            tmpColor.set('#ffffff');
            if (vasoFrac < 0.45) {
              tmpColor.lerp(colColdPale, (0.45 - vasoFrac) * 1.45);
            } else {
              tmpColor.lerp(new THREE.Color('#ffd0c4'), (vasoFrac - 0.45) * 0.55);
            }
            capObj.material.color.copy(tmpColor);
            capObj.material.emissive.copy(vasoFrac >= 0.45 ? colFlushed : colColdPale);
            capObj.material.emissiveIntensity =
              (gStep === 1 ? 0.16 : 0.04) + vasoFrac * 0.14;
          }
        }

        // 2. Arrector Pili Hair: subtly stands upright (+0.16 rad max) + micro-shivers during rising fever chills
        const hairObj = namedParts['Arrector_Pili_Hair'];
        if (hairObj) {
          const shiver =
            piloerectionIntensity > 0.2
              ? Math.sin(simClock * 24.0) * 0.01 * piloerectionIntensity
              : 0;
          hairObj.rotation.z = piloerectionIntensity * 0.16 + shiver;
        }

        // 3. Dermal Capillary RBCs speed scaled by vasodilation
        const capSpeed = 0.08 + vasoFrac * 0.26;
        const capVisible = Math.max(4, Math.round(4 + vasoFrac * 10));
        skinCapillaryRbcs.forEach((r, idx) => {
          r.mesh.visible = idx < capVisible;
          if (!r.mesh.visible) return;
          if (!s.paused) {
            r.t = clamp01(r.t + dt * capSpeed);
          }
          r.mesh.position.copy(skinCapillaryCurve.getPointAt(clamp01(r.t)));
        });

        // 4. Sweat droplets rising up eccrine gland duct to skin pore
        const activeSweat = sweatFrac < 0.06 ? 0 : Math.max(3, Math.round(sweatFrac * skinSweatDrops.length));
        const sweatSpeed = 0.45 + sweatFrac * 0.95;
        skinSweatDrops.forEach((d, idx) => {
          d.mesh.visible = idx < activeSweat;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * sweatSpeed);
          }
          d.mesh.position.copy(skinSweatDuctCurve.getPointAt(clamp01(d.t)));
          // If muggy high humidity stalls evaporation, sweat beads swell visibly near the surface pore!
          const poolingBoost = d.t > 0.85 && evapEfficiencyPct < 45 ? 1.45 : 1.0;
          d.mesh.scale.setScalar((0.75 + d.t * 0.35) * poolingBoost);
        });

        // 5. Evaporative heat vapor rising off epidermis (stalls noticeably under muggy high humidity!)
        const activeVapor =
          evapFrac < 0.08 ? 0 : Math.max(3, Math.round(evapFrac * skinVaporParticles.length));
        const vaporSpeed = 0.35 + evapFrac * 0.95;
        skinVaporParticles.forEach((v, idx) => {
          v.mesh.visible = idx < activeVapor;
          if (!v.mesh.visible) return;
          if (!s.paused) {
            v.phase = (v.phase + dt * v.speed * vaporSpeed) % 1;
          }
          v.mesh.position.set(
            v.baseX + Math.sin(simClock * 2.0 + idx) * 0.06,
            1.26 + v.phase * 0.82,
            v.baseZ
          );
          v.mesh.scale.setScalar(0.65 + Math.sin(v.phase * Math.PI) * 0.55);
        });

        if (skinEvapArrow) {
          skinEvapArrow.group.visible = sweatFrac > 0.1;
          skinEvapArrow.material.opacity = Math.max(0.14, Math.min(0.92, evapFrac * 0.9));
          skinEvapArrow.group.scale.setScalar(0.75 + evapFrac * 0.35);
        }
        if (skinVasodilArrow) {
          skinVasodilArrow.group.visible = vasoFrac > 0.45;
          skinVasodilArrow.material.opacity = Math.min(0.88, (vasoFrac - 0.3) * 1.15);
        }
      } else if (s.organ === 'ear') {
        // =====================================================================
        // Inner Ear Semicircular Canals, Healthy Gyroscope, BPPV & Epley Reset
        // =====================================================================
        const { otolithBurden, headTurnSpeed, epleyStage } = s.earParams;
        const {
          stoneArcPos,
          healthyGyroAmplitudeDeg,
          pathologicalCupulaDeg,
          vertigoIntensityPct,
          labyrinthTiltDeg,
        } = s.earOut;
        const gStep = s.guidedStep;

        // 1. Completely STILL at rest on Step 01 for clear structural inspection;
        //    only runs ONE smooth 1.4-second turn-and-stop pulse when triggered via "Test Head Turn"!
        if (s.earTurnPulseId !== lastEarTurnPulseId) {
          lastEarTurnPulseId = s.earTurnPulseId;
          earPulseElapsed = 0;
        }
        const PULSE_DUR = 1.4;
        let pulseAngle = 0;
        let pulseVel = 0;
        let pulseActive = false;
        if (earPulseElapsed >= 0) {
          if (!s.paused) {
            earPulseElapsed += dt;
          }
          if (earPulseElapsed >= PULSE_DUR) {
            earPulseElapsed = -1;
          } else {
            pulseActive = true;
            const u = earPulseElapsed / PULSE_DUR; // 0 -> 1
            // Smooth raised-cosine turn-out & return-to-rest: angle = sin^2(pi*u), velocity = sin(2*pi*u)
            pulseAngle = Math.sin(Math.PI * u) * Math.sin(Math.PI * u);
            pulseVel = Math.sin(2 * Math.PI * u);
          }
        }

        const turnScale = Math.min(1.25, 0.55 + headTurnSpeed * 0.42);
        const targetPitchRad = THREE.MathUtils.degToRad(labyrinthTiltDeg.pitch) * 0.48;
        const targetRollRad = pulseActive
          ? pulseAngle * 0.08 * turnScale
          : THREE.MathUtils.degToRad(labyrinthTiltDeg.roll) * 0.48;
        const targetYawRad = pulseActive ? pulseAngle * 0.28 * turnScale : 0;

        const tiltLerp = 1 - Math.exp(-Math.max(0.001, dt) * 6.5);
        currentEarPitchRad += (targetPitchRad - currentEarPitchRad) * tiltLerp;
        currentEarRollRad += (targetRollRad - currentEarRollRad) * tiltLerp;
        currentEarYawRad += (targetYawRad - currentEarYawRad) * tiltLerp;
        organPivot.rotation.set(currentEarPitchRad, currentEarYawRad, currentEarRollRad);

        // 2. Smoothly roll detached golden otolith crystals along posteriorCanalSpline toward stoneArcPos
        const stoneLerp = 1 - Math.exp(-Math.max(0.001, dt) * 2.8);
        currentEarStoneArc += (stoneArcPos - currentEarStoneArc) * stoneLerp;
        const activeStoneCount =
          otolithBurden <= 2
            ? 0
            : Math.max(2, Math.min(earOtoliths.length, Math.round((otolithBurden / 100) * 8)));
        const rollingDelta = Math.abs(stoneArcPos - currentEarStoneArc);

        earOtoliths.forEach((st, idx) => {
          st.mesh.visible = idx < activeStoneCount;
          if (!st.mesh.visible) return;
          const wobble = Math.sin(simClock * 2.6 + idx * 1.3) * (0.005 + rollingDelta * 0.03);
          const arcT = Math.min(0.992, Math.max(0.008, currentEarStoneArc + st.lag + wobble));
          const pt = posteriorCanalSpline.getPoint(arcT);
          st.mesh.position.copy(pt).add(st.offset);
          if (!s.paused) {
            const spinBoost = 0.25 + rollingDelta * 6.0 + (vertigoIntensityPct / 100) * 1.4;
            st.mesh.rotation.x += dt * st.spinSpeed * spinBoost;
            st.mesh.rotation.y += dt * st.spinSpeed * 0.85 * spinBoost;
          }
          const scalePulse = gStep === 1 || gStep === 2 ? 1.12 : 1.0;
          st.mesh.scale.setScalar(scalePulse);
        });

        // 2B. Step 02 Detachment Cascade: crystals visibly peel off utricle macula (t=0.0) & drop into posterior canal (t=0.30)
        const showDetaching = gStep === 1 && otolithBurden > 5 && epleyStage === 0;
        earDetachingDrops.forEach((d, idx) => {
          d.mesh.visible = showDetaching;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.phase = (d.phase + dt * d.speed) % 1;
          }
          const dropT = Math.min(0.32, d.phase * 0.32);
          const pt = posteriorCanalSpline.getPoint(dropT);
          d.mesh.position.copy(pt).add(d.jitter);
          d.mesh.rotation.x += dt * (1.8 + idx * 0.4);
          d.mesh.rotation.y += dt * 1.4;
        });

        // 3. Ampulla Cupula Deflection:
        const cupulaObj = namedParts['Ampulla_Cupula_Crest'] as THREE.Mesh | undefined;
        if (cupulaObj) {
          const healthyRad = pulseActive
            ? pulseVel * Math.min(0.38, (healthyGyroAmplitudeDeg / 35) * 0.38)
            : 0;
          const pathoRad = Math.max(
            -0.42,
            Math.min(0.42, THREE.MathUtils.degToRad(pathologicalCupulaDeg) * 0.72)
          );
          const targetCupRad = Math.abs(pathologicalCupulaDeg) > 1 ? pathoRad : healthyRad;
          const microOsc =
            vertigoIntensityPct > 15
              ? Math.sin(simClock * 6.5) * 0.035 * (vertigoIntensityPct / 100)
              : 0;
          currentCupulaRad += (targetCupRad - currentCupulaRad) * tiltLerp;
          cupulaObj.rotation.z = currentCupulaRad + microOsc;
          if (cupulaObj.material instanceof THREE.MeshStandardMaterial) {
            const alertT = Math.min(1, Math.abs(pathologicalCupulaDeg) / 30);
            const healthyGlow = pulseActive ? Math.abs(pulseVel) * 0.28 : 0;
            const baseC = baseColors['Ampulla_Cupula_Crest'] || new THREE.Color('#df9a62');
            cupulaObj.material.color.copy(baseC).lerp(colAlert, alertT * 0.65);
            cupulaObj.material.emissive.copy(
              alertT > 0.35 ? colAlert : pulseActive ? colPine : colAmber
            );
            cupulaObj.material.emissiveIntensity =
              (gStep === 2 ? 0.18 : 0.04) + alertT * 0.42 + healthyGlow;
          }
        }

        // 4. Endolymph particles
        const endoSpeed =
          (vertigoIntensityPct / 100) * 0.95 + (epleyStage > 0 && epleyStage < 4 ? 0.45 : 0);
        earEndolymphDrops.forEach((drop) => {
          if (!s.paused) {
            if (pulseActive) {
              drop.t = clamp01(drop.t - dt * pulseVel * (0.24 + headTurnSpeed * 0.35));
            } else if (endoSpeed > 0.02) {
              drop.t = clamp01(drop.t + dt * drop.speed * endoSpeed);
            }
          }
          drop.mesh.position.copy(posteriorCanalSpline.getPoint(clamp01(drop.t)));
        });

        // 5. Directional Epley / Canal Drag Curved Arrow
        if (earCanalArrow) {
          const isEpleyReset = epleyStage >= 1 && epleyStage <= 4;
          earCanalArrow.group.visible = otolithBurden > 5 || isEpleyReset || gStep === 3;
          const arrowCol = isEpleyReset ? colPine : vertigoIntensityPct >= 35 ? colAlert : colAmber;
          earCanalArrow.material.color.copy(arrowCol);
          earCanalArrow.material.emissive.copy(arrowCol);
          earCanalArrow.material.opacity = isEpleyReset ? 0.88 : 0.35 + (vertigoIntensityPct / 100) * 0.55;
        }
      } else if (s.organ === 'eye') {
        // =====================================================================
        // Eye Pupil Dilation, Trabecular Angle Block & Goldmann IOP Cupping
        // =====================================================================
        const { pupilDiameterMm, outflowPct, iopMmHg, opticStressPct } = s.eyeOut;
        const gStep = s.guidedStep;
        const dilT = Math.max(0, Math.min(1, (pupilDiameterMm - 2.5) / 5.1));
        const blockT = Math.max(0, Math.min(1, (100 - outflowPct) / 86));
        const stressT = Math.max(0, Math.min(1, opticStressPct / 100));

        // 1. Iris Upper & Lower retract (scale.y 1.0->0.45) & bunch anteriorly (scale.x 1.0->1.55)
        for (const name of ['Iris_Upper', 'Iris_Lower']) {
          const irisObj = namedParts[name];
          if (irisObj) {
            const baseS = baseScales[name] || new THREE.Vector3(1, 1, 1);
            irisObj.scale.set(
              baseS.x * (1.0 + dilT * 0.55),
              baseS.y * (1.0 - dilT * 0.55),
              baseS.z
            );
          }
        }

        // 2. Trabecular Angle Canal shifts pine-teal -> crimson alert on angle closure
        const canalObj = namedParts['Trabecular_Angle_Canal'] as THREE.Mesh | undefined;
        if (canalObj && canalObj.material instanceof THREE.MeshStandardMaterial) {
          const baseC = baseColors['Trabecular_Angle_Canal'] || new THREE.Color('#2c8674');
          canalObj.material.color.copy(baseC).lerp(colAlert, blockT * 0.9);
          canalObj.material.emissive.copy(blockT > 0.4 ? colAlert : colPine);
          canalObj.material.emissiveIntensity =
            (gStep === 2 ? 0.2 : 0.05) +
            blockT * (0.36 + (iopMmHg >= 38 ? Math.sin(simClock * 5.0) * 0.14 : 0));
        }

        // 3. Optic Nerve Disc tints stressed crimson & gently cups +X under high IOP
        const discObj = namedParts['Optic_Nerve_Disc'] as THREE.Mesh | undefined;
        if (discObj) {
          const baseP = basePositions['Optic_Nerve_Disc'];
          if (baseP) {
            discObj.position.set(baseP.x + stressT * 0.1, baseP.y, baseP.z);
          }
          if (discObj.material instanceof THREE.MeshStandardMaterial) {
            const baseC = baseColors['Optic_Nerve_Disc'] || new THREE.Color('#e6b89c');
            discObj.material.color.copy(baseC).lerp(colAlert, stressT * 0.72);
            discObj.material.emissive.copy(colAlert);
            discObj.material.emissiveIntensity =
              stressT * (0.28 + (gStep === 3 ? 0.16 : 0) + Math.sin(simClock * 4.5) * 0.08);
          }
        }

        // 4. Aqueous Humor particles flow speed driven by outflow facility
        const aqSpeed = 0.18 + (outflowPct / 100) * 0.95;
        eyeAqueousDrops.forEach((drop) => {
          if (!s.paused) {
            drop.t = clamp01(drop.t + dt * drop.speed * aqSpeed);
          }
          const curve = drop.upper ? eyeUpperCurve : eyeLowerCurve;
          drop.mesh.position.copy(curve.getPointAt(clamp01(drop.t)));
        });

        if (eyeDrainArrow) {
          const col = blockT > 0.45 ? colAlert : colPine;
          eyeDrainArrow.material.color.copy(col);
          eyeDrainArrow.material.emissive.copy(col);
          eyeDrainArrow.material.opacity = 0.28 + (outflowPct / 100) * 0.62;
        }
      } else if (s.organ === 'liver') {
        // =====================================================================
        // Liver Lobule GSH Shield Depletion, Acetaldehyde & Zone 3 Necrosis
        // =====================================================================
        const { acetaldehydeLoadPct, gshReservePct, napqiOverflowPct, zone3NecrosisRiskPct } =
          s.liverOut;
        const gStep = s.guidedStep;
        const gshFrac = Math.max(0, Math.min(1, gshReservePct / 100));
        const riskT = Math.max(0, Math.min(1, zone3NecrosisRiskPct / 100));
        const aldT = Math.max(0, Math.min(1, acetaldehydeLoadPct / 100));
        const napqiT = Math.max(0, Math.min(1, napqiOverflowPct / 100));

        // 1. Enzyme_GSH_Shield shrinks & fades as glutathione depletes
        const gshObj = namedParts['Enzyme_GSH_Shield'] as THREE.Mesh | undefined;
        if (gshObj) {
          const baseS = baseScales['Enzyme_GSH_Shield'] || new THREE.Vector3(1, 1, 1);
          const sc = 0.35 + gshFrac * 0.65;
          gshObj.scale.set(baseS.x * sc, baseS.y * sc, baseS.z * sc);
          gshObj.visible = gshFrac > 0.04;
          if (gshObj.material instanceof THREE.MeshStandardMaterial) {
            gshObj.material.transparent = true;
            gshObj.material.opacity = 0.08 + gshFrac * 0.64;
            const baseC = baseColors['Enzyme_GSH_Shield'] || new THREE.Color('#52b38b');
            gshObj.material.color.copy(baseC).lerp(colAmber, Math.max(0, (0.45 - gshFrac) * 1.8));
            gshObj.material.emissive.copy(gshFrac < 0.35 ? colAmber : colPine);
            gshObj.material.emissiveIntensity = (gStep === 2 ? 0.28 : 0.1) + gshFrac * 0.16;
          }
        }

        // 2. Zone3_Centrilobular_Core shifts warm -> inflamed/necrotic crimson-violet
        const z3Obj = namedParts['Zone3_Centrilobular_Core'] as THREE.Mesh | undefined;
        if (z3Obj && z3Obj.material instanceof THREE.MeshStandardMaterial) {
          const baseC = baseColors['Zone3_Centrilobular_Core'] || new THREE.Color('#cf7b66');
          tmpColor.copy(baseC).lerp(colAlert, riskT * 0.65).lerp(colIschemic, Math.max(0, riskT - 0.45) * 0.7);
          z3Obj.material.color.copy(tmpColor);
          z3Obj.material.emissive.copy(riskT > 0.4 ? colAlert : colAmber);
          z3Obj.material.emissiveIntensity =
            riskT * (0.34 + (riskT > 0.5 ? Math.sin(simClock * 4.8) * 0.12 : 0));
        }

        // 3. Radial sinusoid metabolite beads shift healthy teal -> acetaldehyde gold -> NAPQI crimson
        if (liverFlowMat) {
          if (napqiT > 0.25) {
            liverFlowMat.color.copy(colAlert);
            liverFlowMat.emissive.copy(colAlert);
          } else if (aldT > 0.35) {
            liverFlowMat.color.copy(colAmber);
            liverFlowMat.emissive.copy(colAmber);
          } else {
            liverFlowMat.color.set('#4ca68a');
            liverFlowMat.emissive.set('#2f7d64');
          }
        }
        const flowSpeed = 0.65 + aldT * 0.45 + napqiT * 0.55;
        liverFlowBeads.forEach((b) => {
          if (!s.paused) {
            b.t = clamp01(b.t + dt * b.speed * flowSpeed);
          }
          b.mesh.position.copy(liverSinusoidCurves[b.curveIdx].getPointAt(clamp01(b.t)));
        });

        if (liverRadialArrow) {
          const arrowCol = napqiT > 0.25 ? colAlert : aldT > 0.35 ? colAmber : colPine;
          liverRadialArrow.material.color.copy(arrowCol);
          liverRadialArrow.material.emissive.copy(arrowCol);
          liverRadialArrow.material.opacity = 0.55 + Math.max(aldT, napqiT) * 0.35;
        }
      } else if (s.organ === 'airway') {
        // =====================================================================
        // Airway Epiglottis Valve, Choking Wedging, Effective Cough & Heimlich Air-Cannon
        // =====================================================================
        const { swallowPhasePct, obstructionPct, intervention, thrustForcePct } = s.airwayParams;
        const {
          epiglottisSealDeg,
          effectiveObstructionPct,
          diaphragmLiftMm,
          airwayPressureCmH2O,
          expulsionThresholdCmH2O,
          canCoughEffectively,
          worsenedByWrongAction,
        } = s.airwayOut;
        const gStep = s.guidedStep;
        const liftFrac = clamp01(diaphragmLiftMm / 50);
        const obsFrac = clamp01(effectiveObstructionPct / 100);
        const heimlichActive = intervention === 'heimlich_thrust' || thrustForcePct >= 15;
        const expelling =
          obstructionPct >= 18 &&
          !worsenedByWrongAction &&
          ((intervention === 'encourage_cough' && canCoughEffectively) ||
            (heimlichActive && airwayPressureCmH2O >= expulsionThresholdCmH2O * 0.9));

        // Rhythmic pulse only during active thrust or forceful cough; otherwise calm stillness
        const thrustPulse =
          !s.paused && (heimlichActive || (intervention === 'encourage_cough' && obstructionPct >= 18))
            ? 0.55 + 0.45 * Math.sin(simClock * (heimlichActive ? 4.4 : 5.2))
            : 0.85;
        const activeLift = liftFrac * thrustPulse;

        // 1. Epiglottis_Flap folds cleanly backward-downward over laryngeal inlet (0 -> -64 deg)
        const epiObj = namedParts['Epiglottis_Flap'];
        if (epiObj) {
          const targetRot = -(epiglottisSealDeg * Math.PI) / 180;
          epiObj.rotation.z = targetRot;
        }

        // 2. Diaphragm_Dome elevates upward (+Y) as piston during Heimlich thrust / forceful cough
        const diaObj = namedParts['Diaphragm_Dome'];
        if (diaObj) {
          const bp = basePositions['Diaphragm_Dome'] || new THREE.Vector3(-0.12, -1.62, 0);
          const bs = baseScales['Diaphragm_Dome'] || new THREE.Vector3(1, 1, 1);
          diaObj.position.set(bp.x, bp.y + activeLift * 0.27, bp.z);
          diaObj.scale.set(bs.x, bs.y * (1 + activeLift * 0.14), bs.z);
        }

        // 3. Lung_Bellows_Chamber compresses vertically from carina anchor in lockstep with diaphragm
        const lungObj = namedParts['Lung_Bellows_Chamber'] as THREE.Mesh | undefined;
        if (lungObj) {
          const bs = baseScales['Lung_Bellows_Chamber'] || new THREE.Vector3(1, 1, 1);
          lungObj.scale.set(
            bs.x * (1 + activeLift * 0.055),
            bs.y * (1 - activeLift * 0.27),
            bs.z * (1 + activeLift * 0.03)
          );
        }

        // 4. Abdominal_Thrust_Cue highlights & presses inward-upward on Step 04 or Heimlich mode
        const cueObj = namedParts['Abdominal_Thrust_Cue'] as THREE.Mesh | undefined;
        if (cueObj) {
          const bp = basePositions['Abdominal_Thrust_Cue'] || new THREE.Vector3(-0.64, -1.86, 0.08);
          cueObj.visible = heimlichActive || gStep === 3 || gStep === 4;
          cueObj.position.set(
            bp.x + activeLift * 0.18,
            bp.y + activeLift * 0.22,
            bp.z
          );
          if (cueObj.material instanceof THREE.MeshStandardMaterial) {
            cueObj.material.emissive.copy(heimlichActive ? colPine : colAmber);
            cueObj.material.emissiveIntensity = heimlichActive ? 0.35 + thrustPulse * 0.3 : 0.14;
          }
        }

        // 5. Food_Bolus_Object: glides into esophagus on normal swallow, wedges deeper on water/slap, pops upward on cough/Heimlich!
        const bolusObj = namedParts['Food_Bolus_Object'] as THREE.Mesh | undefined;
        if (bolusObj) {
          const bs = baseScales['Food_Bolus_Object'] || new THREE.Vector3(1, 1, 1);
          if (obstructionPct < 15) {
            // Normal swallowing demonstration along esophagus
            if (swallowPhasePct >= 18) {
              bolusObj.visible = true;
              const swT = clamp01((swallowPhasePct - 15) / 85);
              bolusObj.position.copy(airwaySwallowCurve.getPointAt(swT));
              bolusObj.scale.set(bs.x * 0.85, bs.y * 0.85, bs.z * 0.85);
            } else {
              bolusObj.visible = false;
            }
          } else {
            bolusObj.visible = true;
            const sc = 0.72 + obsFrac * 0.44;
            bolusObj.scale.set(bs.x * sc, bs.y * sc, bs.z * sc);
            if (worsenedByWrongAction) {
              // Driven deeper into narrow subglottic trachea by drinking water / upright slap
              const deepY = 0.15 - (obsFrac - 0.5) * 0.08;
              bolusObj.position.set(-0.15, deepY, 0.05);
            } else if (expelling) {
              // Periodic upward pop out of the glottis propelled by Boyle's Law air jet / cough
              const popCycle = s.paused ? 0.55 : (simClock * 0.85) % 1.0;
              const popY =
                popCycle < 0.25
                  ? 0.34
                  : THREE.MathUtils.lerp(0.34, 1.08, Math.pow((popCycle - 0.25) / 0.75, 0.65));
              const popX = popCycle < 0.25 ? -0.14 : THREE.MathUtils.lerp(-0.14, -0.32, (popCycle - 0.25) / 0.75);
              bolusObj.position.set(popX, popY, 0.06);
            } else {
              // Lodged firmly at vocal fold glottis
              const jitter = !s.paused && canCoughEffectively ? Math.sin(simClock * 8) * 0.025 : 0;
              bolusObj.position.set(-0.14, 0.34 + jitter, 0.05);
            }
            if (bolusObj.material instanceof THREE.MeshStandardMaterial) {
              bolusObj.material.emissive.copy(worsenedByWrongAction || obsFrac >= 0.7 ? colAlert : colAmber);
              bolusObj.material.emissiveIntensity = worsenedByWrongAction ? 0.35 : obsFrac * 0.22;
            }
          }
        }

        // 6. Airflow / Boyle Jet / Wrong-Water Particles
        if (airwayAirMat) {
          if (worsenedByWrongAction) {
            airwayAirMat.color.set('#b84a39');
            airwayAirMat.emissive.set('#8f2d21');
          } else if (expelling || heimlichActive) {
            airwayAirMat.color.set('#289477');
            airwayAirMat.emissive.set('#1e6e58');
          } else if (effectiveObstructionPct >= 70) {
            airwayAirMat.color.set('#b88220');
            airwayAirMat.emissive.set('#8c5d12');
          } else {
            airwayAirMat.color.set('#4c9cb0');
            airwayAirMat.emissive.set('#2d6b7a');
          }
        }

        const sealedQuiet = obstructionPct < 15 && swallowPhasePct >= 70;
        const speedMult = worsenedByWrongAction
          ? 0.95
          : expelling
            ? 2.15
            : heimlichActive
              ? 1.55
              : effectiveObstructionPct >= 70
                ? 0.08
                : 0.65;
        const activeDrops = sealedQuiet
          ? 0
          : worsenedByWrongAction
            ? 14
            : effectiveObstructionPct >= 70 && !heimlichActive
              ? 5
              : airwayAirDrops.length;

        airwayAirDrops.forEach((d, idx) => {
          d.mesh.visible = idx < activeDrops;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = (d.t + dt * d.speed * speedMult) % 1.0;
          }
          if (worsenedByWrongAction) {
            const pt = airwayWaterCurve.getPointAt(clamp01(d.t));
            d.mesh.position.set(pt.x + d.xOff * 0.7, pt.y, pt.z);
          } else {
            // Trapped below glottis when completely obstructed without expulsion
            const maxT = effectiveObstructionPct >= 70 && !expelling ? 0.52 : 1.0;
            const pt = airwayTracheaCurve.getPointAt(clamp01(d.t * maxT));
            d.mesh.position.set(pt.x + d.xOff, pt.y, pt.z);
          }
        });

        // 7. Contextual 3D Curved Vector Arrows
        if (airwayThrustArrow) {
          airwayThrustArrow.group.visible = heimlichActive || gStep === 3;
          airwayThrustArrow.material.opacity = heimlichActive ? 0.55 + thrustPulse * 0.4 : 0.35;
        }
        if (airwayJetArrow) {
          airwayJetArrow.group.visible = expelling || (heimlichActive && airwayPressureCmH2O >= 35);
          airwayJetArrow.material.opacity = 0.48 + thrustPulse * 0.45;
        }
        if (airwayWaterArrow) {
          airwayWaterArrow.group.visible = worsenedByWrongAction;
          airwayWaterArrow.material.opacity = 0.65 + (s.paused ? 0 : Math.sin(simClock * 6) * 0.25);
        }
      } else if (s.organ === 'brain') {
        // =====================================================================
        // Brain Monro-Kellie Vault, Epidural Hematoma, CSF Squeeze & Herniation
        // =====================================================================
        const { hematomaMl, bleedRateMlPerHr } = s.brainParams;
        const { csfBufferRemainingPct, icpMmHg, midlineShiftMm, herniationRiskPct } = s.brainOut;
        const gStep = s.guidedStep;
        const volFrac = Math.max(0, Math.min(1, hematomaMl / 110));
        const csfFrac = Math.max(0, Math.min(1, csfBufferRemainingPct / 100));
        const shiftFrac = Math.max(0, Math.min(1, midlineShiftMm / 14.5));
        const herniaT = Math.max(0, Math.min(1, herniationRiskPct / 100));

        // 1. Epidural_Hematoma_Lens scales cleanly from temporal bone anchor (0.02 -> 1.0)
        const clotObj = namedParts['Epidural_Hematoma_Lens'] as THREE.Mesh | undefined;
        if (clotObj) {
          const baseS = baseScales['Epidural_Hematoma_Lens'] || new THREE.Vector3(1, 1, 1);
          const sc = 0.02 + Math.pow(volFrac, 0.72) * 0.98;
          const throb =
            bleedRateMlPerHr > 2 ? Math.sin(simClock * 5.2) * 0.025 * (bleedRateMlPerHr / 40) : 0;
          clotObj.visible = hematomaMl > 0.5;
          clotObj.scale.set(
            baseS.x * (sc + throb),
            baseS.y * (sc + throb),
            baseS.z * (sc + throb)
          );
          if (clotObj.material instanceof THREE.MeshStandardMaterial) {
            clotObj.material.emissive.copy(colAlert);
            clotObj.material.emissiveIntensity = (gStep === 1 ? 0.24 : 0.1) + volFrac * 0.22;
          }
        }

        // 2. CSF_Ventricles_Space shrinks as compensatory CSF escapes downward
        const csfObj = namedParts['CSF_Ventricles_Space'] as THREE.Mesh | undefined;
        if (csfObj) {
          const baseS = baseScales['CSF_Ventricles_Space'] || new THREE.Vector3(1, 1, 1);
          const scX = 0.28 + csfFrac * 0.72;
          const scY = 0.45 + csfFrac * 0.55;
          csfObj.scale.set(baseS.x * scX, baseS.y * scY, baseS.z * scX);
        }

        // 3. Brain_Hemispheres shifts rightward (+X) away from left-temporal epidural mass
        const hemiObj = namedParts['Brain_Hemispheres'];
        if (hemiObj) {
          const baseP = basePositions['Brain_Hemispheres'] || new THREE.Vector3();
          const baseS = baseScales['Brain_Hemispheres'] || new THREE.Vector3(1, 1, 1);
          hemiObj.position.set(baseP.x + shiftFrac * 0.24, baseP.y - herniaT * 0.05, baseP.z);
          hemiObj.scale.set(baseS.x * (1.0 - shiftFrac * 0.045), baseS.y, baseS.z);
        }

        // 4. Brainstem_Herniation_Zone compresses slightly downward & glows stressed violet-red > 25 mmHg
        const stemObj = namedParts['Brainstem_Herniation_Zone'] as THREE.Mesh | undefined;
        if (stemObj) {
          const baseP = basePositions['Brainstem_Herniation_Zone'] || new THREE.Vector3();
          stemObj.position.set(baseP.x + shiftFrac * 0.05, baseP.y - herniaT * 0.12, baseP.z);
          if (stemObj.material instanceof THREE.MeshStandardMaterial) {
            const baseC = baseColors['Brainstem_Herniation_Zone'] || new THREE.Color('#d9b6a3');
            stemObj.material.color.copy(baseC).lerp(colAlert, herniaT * 0.65).lerp(colIschemic, herniaT * 0.35);
            stemObj.material.emissive.copy(colAlert);
            stemObj.material.emissiveIntensity =
              herniaT * (0.36 + (icpMmHg >= 28 ? Math.sin(simClock * 5.6) * 0.15 : 0));
          }
        }

        // 5. CSF drainage beads accelerate during active buffering, slow when buffer exhausted
        const csfSpeed = csfFrac > 0.05 ? 0.4 + volFrac * 1.15 : 0.08;
        const activeCsf = Math.max(3, Math.round(csfFrac * brainCsfDrops.length));
        brainCsfDrops.forEach((d, idx) => {
          d.mesh.visible = idx < activeCsf;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * csfSpeed);
          }
          d.mesh.position.copy(brainCsfCurve.getPointAt(clamp01(d.t)));
        });

        // 6. Active Middle Meningeal Artery bleed droplets
        const activeBleed =
          bleedRateMlPerHr <= 1
            ? 0
            : Math.max(2, Math.round((bleedRateMlPerHr / 40) * brainBleedDrops.length));
        const bleedSpeed = 0.55 + (bleedRateMlPerHr / 40) * 1.25;
        brainBleedDrops.forEach((d, idx) => {
          d.mesh.visible = idx < activeBleed;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * bleedSpeed);
          }
          d.mesh.position.copy(brainBleedCurve.getPointAt(clamp01(d.t)));
        });

        if (brainCsfArrow) {
          brainCsfArrow.group.visible = volFrac > 0.06 && csfFrac > 0.05;
          brainCsfArrow.material.opacity = 0.35 + csfFrac * 0.55;
        }
        if (brainHerniaArrow) {
          brainHerniaArrow.group.visible = shiftFrac > 0.14 || herniaT > 0.2;
          brainHerniaArrow.material.opacity = 0.35 + herniaT * 0.6;
        }
      } else if (s.organ === 'immune') {
        // =====================================================================
        // Immune Mast-Cell Degranulation, Capillary Dilation, Laryngeal Edema & Epi Rescue
        // =====================================================================
        const { epinephrineDoseMg } = s.immuneParams;
        const { histamineBurstPct, vasodilationPct, laryngealEdemaMm, airwayOpenPct } = s.immuneOut;
        const gStep = s.guidedStep;
        const histT = Math.max(0, Math.min(1, histamineBurstPct / 100));
        const vasoT = Math.max(0, Math.min(1, vasodilationPct / 100));
        const edemaT = Math.max(0, Math.min(1, laryngealEdemaMm / 5.4));
        const openT = Math.max(0.12, Math.min(1, airwayOpenPct / 100));
        const epiT = Math.max(0, Math.min(1, epinephrineDoseMg / 0.3));

        // 1. Mast_Cell_Cluster: subtle energetic degranulation pulse when triggered
        const mastObj = namedParts['Mast_Cell_Cluster'];
        if (mastObj) {
          const baseS = baseScales['Mast_Cell_Cluster'] || new THREE.Vector3(1, 1, 1);
          const pulse = histT > 0.05 ? Math.sin(simClock * (4.0 + histT * 4.5)) * 0.035 * histT : 0;
          const sc = 1.0 + histT * 0.065 + pulse;
          mastObj.scale.set(baseS.x * sc, baseS.y * sc, baseS.z * sc);
        }

        // 2. Submucosal_Capillary_Bed: dilates noticeably with histamine; constricts swiftly with α1 epinephrine
        const capObj = namedParts['Submucosal_Capillary_Bed'] as THREE.Mesh | undefined;
        if (capObj) {
          const baseS = baseScales['Submucosal_Capillary_Bed'] || new THREE.Vector3(1, 1, 1);
          const dilate = 1.0 + vasoT * 0.085 - epiT * 0.03;
          capObj.scale.set(baseS.x * dilate, baseS.y, baseS.z * (1.0 + vasoT * 0.14));
          if (capObj.material instanceof THREE.MeshStandardMaterial) {
            capObj.material.emissive.copy(colAlert);
            capObj.material.emissiveIntensity = (gStep === 1 ? 0.20 : 0.08) + vasoT * 0.32;
          }
        }

        // 3. Vocal_Cords_Edema_Left & Right: swell dramatically medially across glottic lumen!
        for (const cordName of ['Vocal_Cords_Edema_Left', 'Vocal_Cords_Edema_Right']) {
          const cordObj = namedParts[cordName] as THREE.Mesh | undefined;
          if (!cordObj) continue;
          const baseS = baseScales[cordName] || new THREE.Vector3(1, 1, 1);
          const breathe = Math.sin(simClock * 2.2) * 0.015 * (0.4 + edemaT * 0.6);
          const sx = 1.0 + edemaT * 0.96 + breathe;
          const sy = 1.0 + edemaT * 0.34;
          const sz = 1.0 + edemaT * 0.24;
          cordObj.scale.set(baseS.x * sx, baseS.y * sy, baseS.z * sz);
          if (cordObj.material instanceof THREE.MeshStandardMaterial) {
            const baseC = baseColors[cordName] || new THREE.Color('#e39b90');
            cordObj.material.color.copy(baseC).lerp(colInflamed, edemaT * 0.62);
            cordObj.material.emissive.copy(colAlert);
            cordObj.material.emissiveIntensity = edemaT * 0.26;
          }
        }

        // 4. Plasma_Edema_Halo: invisible at baseline, blooms into glossy interstitial edema cushions
        const haloObj = namedParts['Plasma_Edema_Halo'] as THREE.Mesh | undefined;
        if (haloObj) {
          const baseS = baseScales['Plasma_Edema_Halo'] || new THREE.Vector3(1, 1, 1);
          haloObj.visible = edemaT > 0.06;
          const hs = 0.22 + edemaT * 1.12;
          haloObj.scale.set(baseS.x * (0.35 + edemaT * 0.78), baseS.y * hs, baseS.z * hs);
          if (haloObj.material instanceof THREE.MeshStandardMaterial) {
            haloObj.material.opacity = 0.12 + edemaT * 0.44;
          }
        }

        // 5. Trachea_Smooth_Muscle: tightens during bronchospasm, relaxes under β2 epinephrine
        const muscObj = namedParts['Trachea_Smooth_Muscle'];
        if (muscObj) {
          const baseS = baseScales['Trachea_Smooth_Muscle'] || new THREE.Vector3(1, 1, 1);
          const spasm = Math.max(0, histT * 0.85 - epiT * 0.68);
          const sx = 1.0 - spasm * 0.18 + epiT * 0.04;
          muscObj.scale.set(baseS.x * sx, baseS.y * (1.0 + spasm * 0.12), baseS.z * sx);
        }

        // 6. Histamine granules streaming from Mast Cells toward capillaries & vocal fold submucosa
        const activeHist = histT <= 0.04 ? 0 : Math.max(3, Math.round(histT * immuneHistamineDrops.length));
        const histSpeed = 0.5 + histT * 1.15;
        immuneHistamineDrops.forEach((d, idx) => {
          d.mesh.visible = idx < activeHist;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * histSpeed);
          }
          const pt = immuneHistamineCurves[d.curveIdx].getPointAt(clamp01(d.t));
          d.mesh.position.set(pt.x + d.jitterX * d.t, pt.y + d.jitterY * d.t, pt.z);
        });

        // 7. Inspiratory airflow particles squeezing through the glottis (narrows & slows on edema)
        const airSpeed = 0.35 + openT * 0.95;
        const activeAir = Math.max(4, Math.round((0.25 + openT * 0.75) * immuneAirDrops.length));
        if (immuneAirMat) {
          immuneAirMat.color.copy(openT < 0.45 ? colAlert : openT < 0.7 ? colAmber : colVenous);
          immuneAirMat.emissive.copy(openT < 0.45 ? colAlert : colVenous);
          immuneAirMat.opacity = 0.42 + openT * 0.48;
        }
        immuneAirDrops.forEach((d, idx) => {
          d.mesh.visible = idx < activeAir;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * airSpeed);
          }
          const pt = immuneAirwayCurve.getPointAt(clamp01(d.t));
          // Pinch horizontal lane width right around the glottis (t ~ 0.40..0.60) as edema rises!
          const glotticPinch = Math.exp(-Math.pow((d.t - 0.46) / 0.18, 2));
          const xSpread = d.lane * (1.0 - glotticPinch * (1.0 - openT * 0.92));
          d.mesh.position.set(pt.x + xSpread, pt.y, pt.z);
        });

        if (immuneLeakArrow) {
          immuneLeakArrow.group.visible = histT > 0.10;
          immuneLeakArrow.material.opacity = 0.32 + histT * 0.58;
        }
        if (immuneAirwayArrow) {
          immuneAirwayArrow.group.visible = true;
          const arrowCol = openT < 0.45 ? colAlert : openT < 0.7 ? colAmber : colPine;
          immuneAirwayArrow.material.color.copy(arrowCol);
          immuneAirwayArrow.material.emissive.copy(arrowCol);
          immuneAirwayArrow.material.opacity = 0.38 + (1.0 - edemaT * 0.35) * 0.45;
        }
      } else if (s.organ === 'vein') {
        // =====================================================================
        // Lower-Limb Deep Vein Valve, Calf Muscle Pump, DVT Clot & PE Embolus
        // =====================================================================
        const { sittingHours, anklePumpPerHr, calfMassageForce } = s.veinParams;
        const {
          venousVelocityCmS,
          thrombusOcclusionPct,
          peEmbolismRiskPct,
          calfSwellingDiffCm,
        } = s.veinOut;

        const pumpFrac = Math.max(0, Math.min(1, anklePumpPerHr / 30));
        const occFrac = Math.max(0, Math.min(1, thrombusOcclusionPct / 95));
        const swellFrac = Math.max(0, Math.min(1, calfSwellingDiffCm / 4.5));
        const massageFrac = Math.max(0, Math.min(1, calfMassageForce / 100));
        const peActive = peEmbolismRiskPct >= 42 || (calfMassageForce >= 20 && thrombusOcclusionPct >= 20);

        // Rhythmic calf muscle contraction pulse (gentle & crisp when anklePump > 0)
        const pumpWave =
          pumpFrac > 0.04
            ? Math.pow(Math.max(0, Math.sin(simClock * (1.5 + pumpFrac * 1.7))), 2) * pumpFrac
            : 0;
        // Improper external kneading oscillation when user raises massage slider
        const massageWave =
          massageFrac > 0.05
            ? Math.sin(simClock * 7.2) * 0.095 * massageFrac
            : 0;

        // 1. Calf_Muscle_Left & Right squeeze inward during ankle-pump contraction & swell during DVT
        const leftM = namedParts['Calf_Muscle_Left'];
        const rightM = namedParts['Calf_Muscle_Right'];
        if (leftM) {
          const bp = basePositions['Calf_Muscle_Left'] || new THREE.Vector3(-1.22, 0, 0);
          const bs = baseScales['Calf_Muscle_Left'] || new THREE.Vector3(1, 1, 1);
          leftM.position.set(
            bp.x + pumpWave * 0.085 - swellFrac * 0.055 + Math.max(0, massageWave),
            bp.y,
            bp.z
          );
          leftM.scale.set(
            bs.x * (1 + swellFrac * 0.11 + pumpWave * 0.04),
            bs.y,
            bs.z * (1 + swellFrac * 0.09)
          );
        }
        if (rightM) {
          const bp = basePositions['Calf_Muscle_Right'] || new THREE.Vector3(1.22, 0, 0);
          const bs = baseScales['Calf_Muscle_Right'] || new THREE.Vector3(1, 1, 1);
          rightM.position.set(
            bp.x - pumpWave * 0.085 + swellFrac * 0.055 - Math.max(0, -massageWave),
            bp.y,
            bp.z
          );
          rightM.scale.set(
            bs.x * (1 + swellFrac * 0.11 + pumpWave * 0.04),
            bs.y,
            bs.z * (1 + swellFrac * 0.09)
          );
        }

        // 2. Bicuspid Venous Valves open cleanly on pump surge & close on diastole/stasis
        const lowerLeftV = namedParts['Valve_Lower_Left'];
        const lowerRightV = namedParts['Valve_Lower_Right'];
        const upperLeftV = namedParts['Valve_Upper_Left'];
        const upperRightV = namedParts['Valve_Upper_Right'];
        // Opening rotation: left leaflet pivots CCW (+Z) toward left wall; right pivots CW (-Z) toward right wall
        const openAngle = THREE.MathUtils.lerp(-0.14, 0.28, pumpWave) * (1 - occFrac * 0.65);
        const upperOpen = THREE.MathUtils.lerp(-0.12, 0.28, pumpWave) * (1 - occFrac * 0.35);
        if (lowerLeftV) {
          // Clot wedged in lower-left sinus props leaflet slightly stiff & ajar
          lowerLeftV.rotation.z = openAngle + occFrac * 0.14;
        }
        if (lowerRightV) {
          lowerRightV.rotation.z = -openAngle;
        }
        if (upperLeftV) {
          upperLeftV.rotation.z = upperOpen + (peActive ? 0.18 : 0);
        }
        if (upperRightV) {
          upperRightV.rotation.z = -upperOpen - (peActive ? 0.18 : 0);
        }

        // 3. DVT_Thrombus_Core grows organically out of lower-left valve sinus pocket
        const dvtObj = namedParts['DVT_Thrombus_Core'] as THREE.Mesh | undefined;
        if (dvtObj) {
          const bs = baseScales['DVT_Thrombus_Core'] || new THREE.Vector3(1, 1, 1);
          dvtObj.visible = thrombusOcclusionPct >= 5;
          const sc = 0.12 + Math.pow(occFrac, 0.72) * 0.92;
          const shearJiggle = peActive ? Math.sin(simClock * 11.0) * 0.025 * massageFrac : 0;
          dvtObj.scale.set(
            bs.x * (sc + shearJiggle),
            bs.y * (0.18 + Math.pow(occFrac, 0.65) * 0.88),
            bs.z * sc
          );
          if (dvtObj.material instanceof THREE.MeshStandardMaterial) {
            dvtObj.material.emissive.copy(colAlert);
            dvtObj.material.emissiveIntensity = 0.08 + occFrac * 0.22;
          }
        }

        // 4. Embolus_Detached_Clot detaches & races upward toward pulmonary artery under massage/heat!
        const embObj = namedParts['Embolus_Detached_Clot'] as THREE.Mesh | undefined;
        if (embObj) {
          const bp = basePositions['Embolus_Detached_Clot'] || new THREE.Vector3(0.02, 1.24, -0.04);
          const bs = baseScales['Embolus_Detached_Clot'] || new THREE.Vector3(1, 1, 1);
          embObj.visible = peActive;
          if (peActive) {
            const raceSpeed = 0.55 + massageFrac * 0.95;
            const cyc = (simClock * raceSpeed) % 1.0;
            embObj.position.set(
              bp.x + Math.sin(cyc * Math.PI * 3) * 0.045,
              THREE.MathUtils.lerp(0.28, 1.92, cyc),
              bp.z + 0.05
            );
            embObj.rotation.z = Math.sin(cyc * Math.PI * 2) * 0.25;
            const embScale = 0.72 + Math.min(0.45, (peEmbolismRiskPct / 100) * 0.45);
            embObj.scale.set(bs.x * embScale, bs.y * embScale, bs.z * embScale);
          }
        }

        // 5. Upward Venous Return RBC particles (speed driven directly by venousVelocityCmS)
        const flowSpeed = Math.max(0.06, venousVelocityCmS / 14.0);
        const visibleRbcs = Math.max(6, Math.round((1 - occFrac * 0.6) * veinRbcDrops.length));
        veinRbcDrops.forEach((d, idx) => {
          d.mesh.visible = idx < visibleRbcs;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * flowSpeed * (1 + pumpWave * 0.85));
          }
          const pt = veinReturnCurve.getPointAt(clamp01(d.t));
          d.mesh.position.set(pt.x + d.xJitter * (1 - occFrac * 0.5), pt.y, pt.z);
        });

        // 6. Valve-Sinus Stasis Vortex particles (visible during motionless sitting / stasis)
        const stasisVis = sittingHours >= 1.8 && anklePumpPerHr < 18;
        const stasisCount = stasisVis
          ? Math.max(3, Math.round(Math.min(1, sittingHours / 6) * veinVortexDrops.length))
          : 0;
        veinVortexDrops.forEach((d, idx) => {
          d.mesh.visible = idx < stasisCount;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * (0.45 + occFrac * 0.4));
          }
          d.mesh.position.copy(veinVortexCurve.getPointAt(clamp01(d.t)));
        });

        if (veinReturnArrow) {
          veinReturnArrow.group.visible = !peActive && venousVelocityCmS >= 10;
          veinReturnArrow.material.opacity = 0.32 + pumpFrac * 0.55;
        }
        if (veinPeArrow) {
          veinPeArrow.group.visible = peActive;
          veinPeArrow.material.opacity = 0.55 + Math.sin(simClock * 6.5) * 0.25;
        }
      } else if (s.organ === 'spine') {
        // =====================================================================
        // Lumbar L4-L5 Intervertebral Disc, Sponge Nutrition, Herniation & Nerve Root
        // =====================================================================
        const {
          intradiscalPressureMpa,
          spongeNutritionPct,
          posteriorBulgeMm,
          nerveRootCompressionPct,
          flexionWedgeRatio,
        } = s.spineOut;
        const gStep = s.guidedStep;
        const pressureNorm = clamp01((intradiscalPressureMpa - 0.45) / 2.05);
        const spongeFrac = clamp01(spongeNutritionPct / 100);
        const bulgeFrac = clamp01((posteriorBulgeMm - 0.5) / 5.8);
        const nerveFrac = clamp01(nerveRootCompressionPct / 100);
        const spongePulse = s.paused ? 0 : Math.sin(simClock * (1.35 + spongeFrac * 1.1));

        // 1. Upper L4 vertebra tilts forward (+Z rotation closes anterior -X wedge!) & gently compresses axially
        const l4Obj = namedParts['Vertebra_L4_Upper'];
        if (l4Obj) {
          const baseP = basePositions['Vertebra_L4_Upper'] || new THREE.Vector3(-0.52, 0.275, 0);
          l4Obj.rotation.z = flexionWedgeRatio * 0.21;
          l4Obj.position.y = baseP.y - pressureNorm * 0.055 + spongePulse * 0.008 * spongeFrac;
        }

        // 2. Concentric Annulus Fibrosus squashes subtly & shifts warm amber-coral under overload
        const annObj = namedParts['Annulus_Fibrosus_Rings'] as THREE.Mesh | undefined;
        if (annObj) {
          const baseS = baseScales['Annulus_Fibrosus_Rings'] || new THREE.Vector3(1, 1, 1);
          annObj.scale.set(
            baseS.x * (1 + pressureNorm * 0.055),
            baseS.y * (1 - pressureNorm * 0.14 + spongePulse * 0.015 * spongeFrac),
            baseS.z * (1 + pressureNorm * 0.04)
          );
          if (annObj.material instanceof THREE.MeshStandardMaterial) {
            annObj.material.emissive.copy(pressureNorm > 0.5 ? colAmber : colPine);
            annObj.material.emissiveIntensity =
              pressureNorm > 0.5 ? (pressureNorm - 0.45) * 0.28 : gStep === 0 ? 0.06 : 0;
          }
        }

        // 3. Hydrated Nucleus Pulposus compresses & migrates posteriorly (+X) during flexion wedge
        const nucObj = namedParts['Nucleus_Pulposus_Gel'] as THREE.Mesh | undefined;
        if (nucObj) {
          const baseP = basePositions['Nucleus_Pulposus_Gel'] || new THREE.Vector3(-0.46, 0, 0);
          const baseS = baseScales['Nucleus_Pulposus_Gel'] || new THREE.Vector3(1, 1, 1);
          nucObj.position.set(
            baseP.x + flexionWedgeRatio * 0.14,
            baseP.y,
            baseP.z + bulgeFrac * 0.03
          );
          nucObj.scale.set(
            baseS.x * (1 + pressureNorm * 0.05),
            baseS.y * (0.76 + spongeFrac * 0.26 - pressureNorm * 0.12 + spongePulse * 0.025 * spongeFrac),
            baseS.z * (1 + pressureNorm * 0.04)
          );
          if (nucObj.material instanceof THREE.MeshStandardMaterial) {
            nucObj.material.emissiveIntensity =
              (gStep === 0 ? 0.22 : 0.1) + spongeFrac * 0.18 + spongePulse * 0.04;
          }
        }

        // 4. Posterolateral Herniation Extrusion Lobe balloons smoothly into the intervertebral foramen
        const herniaObj = namedParts['Herniation_Extrusion_Lobe'] as THREE.Mesh | undefined;
        if (herniaObj) {
          const baseP = basePositions['Herniation_Extrusion_Lobe'] || new THREE.Vector3(0.24, 0, 0.16);
          const baseS = baseScales['Herniation_Extrusion_Lobe'] || new THREE.Vector3(1, 1, 1);
          herniaObj.visible = bulgeFrac > 0.04;
          const hScale = 0.18 + bulgeFrac * 1.12;
          const hPulse = bulgeFrac > 0.45 ? 1 + Math.sin(simClock * 4.5) * 0.035 : 1;
          herniaObj.position.set(
            baseP.x + bulgeFrac * 0.11,
            baseP.y - bulgeFrac * 0.015,
            baseP.z + bulgeFrac * 0.10
          );
          herniaObj.scale.set(
            baseS.x * hScale * hPulse,
            baseS.y * (0.42 + bulgeFrac * 0.72),
            baseS.z * (0.42 + bulgeFrac * 0.76)
          );
          if (herniaObj.material instanceof THREE.MeshStandardMaterial) {
            herniaObj.material.emissive.copy(colInflamed);
            herniaObj.material.emissiveIntensity = 0.14 + bulgeFrac * 0.38;
          }
        }

        // 5. Exiting Nerve Root & DRG deflects subtly & pulses crimson-orange when impinged!
        const nerveObj = namedParts['Nerve_Root_Sciatic'] as THREE.Mesh | undefined;
        if (nerveObj) {
          const baseP = basePositions['Nerve_Root_Sciatic'] || new THREE.Vector3(0.68, 0.18, 0.1);
          nerveObj.position.set(baseP.x + nerveFrac * 0.035, baseP.y, baseP.z + nerveFrac * 0.02);
          if (nerveObj.material instanceof THREE.MeshStandardMaterial) {
            const baseC = baseColors['Nerve_Root_Sciatic'] || new THREE.Color('#e3be5c');
            tmpColor.copy(baseC).lerp(colAlert, nerveFrac * 0.65);
            nerveObj.material.color.copy(tmpColor);
            nerveObj.material.emissive.copy(nerveFrac > 0.25 ? colAlert : colAmber);
            nerveObj.material.emissiveIntensity =
              nerveFrac > 0.22
                ? 0.18 + nerveFrac * 0.55 + Math.sin(simClock * 6.0) * 0.14 * nerveFrac
                : gStep === 3
                  ? 0.14
                  : 0.05;
          }
        }

        // 6. Sponge-Effect Endplate Osmotic Nutrient Drops (oscillate across porous endplates!)
        const activeSpongeDrops = Math.max(3, Math.round(spongeFrac * spineSpongeDrops.length));
        spineSpongeDrops.forEach((d, idx) => {
          const vis = idx < activeSpongeDrops;
          d.mesh.visible = vis;
          if (!vis) return;
          if (!s.paused) {
            d.phase += dt * d.speed * (0.35 + spongeFrac * 0.95);
          }
          // Oscillate between vertebral marrow (|y| ≈ 0.56) and disc core (|y| ≈ 0.14) across endplate (|y| ≈ 0.29)
          const cycle = 0.5 + 0.5 * Math.sin(d.phase);
          const yAbs = 0.14 + cycle * 0.42;
          d.mesh.position.set(d.x, d.side * yAbs, 0.32);
        });

        // 7. Electric Sciatic Pain Sparks racing down nerve root during impingement
        const painActive = nerveRootCompressionPct >= 22;
        const activeSparks = painActive
          ? Math.max(3, Math.round(nerveFrac * spinePainSparks.length))
          : 0;
        spinePainSparks.forEach((sp, idx) => {
          const vis = idx < activeSparks;
          sp.mesh.visible = vis;
          if (!vis) return;
          if (!s.paused) {
            sp.t = (sp.t + dt * sp.speed * (0.7 + nerveFrac * 0.9)) % 1;
          }
          sp.mesh.position.copy(spineSciaticCurve.getPointAt(clamp01(sp.t)));
        });

        // 8. Curved biomechanical force arrows
        if (spineExtrusionArrow) {
          spineExtrusionArrow.group.visible = bulgeFrac > 0.24 || gStep === 2;
          spineExtrusionArrow.material.opacity = 0.28 + bulgeFrac * 0.62;
        }
        if (spineWedgeArrow) {
          spineWedgeArrow.group.visible = flexionWedgeRatio > 0.22 || gStep === 1;
          spineWedgeArrow.material.opacity = 0.28 + flexionWedgeRatio * 0.62;
        }
      } else if (s.organ === 'gallbladder') {
        const { stoneBurdenPct } = s.gallbladderParams;
        const {
          concentrationFold,
          cckSignalPct,
          csiIndex,
          ejectionFractionPct,
          intraluminalPressureMmHg,
          neckImpactionProgress,
          bileFillLevel,
          stateId,
        } = s.gallbladderOut;

        const cckFrac = clamp01(cckSignalPct / 100);
        const csiFrac = clamp01((csiIndex - 0.65) / 1.15);
        const concFrac = clamp01((concentrationFold - 2.5) / 9.0);
        const pressFrac = clamp01((intraluminalPressureMmHg - 12) / 76);
        const impFrac = clamp01(neckImpactionProgress);
        const efFrac = clamp01(ejectionFractionPct / 75);
        const isColic = stateId === 'biliary_colic' || stateId === 'acute_cholangitis';
        const isUrgent = stateId === 'acute_cholangitis';
        const spasmWave = s.paused ? 0 : Math.sin(simClock * (isColic ? 5.6 : 1.6 + cckFrac * 1.4));

        // 1. Gallbladder wall cutaway: gentle CCK squeeze vs high-pressure distension & inflamed red rim
        const gbObj = namedParts['Gallbladder_Wall_Cutaway'];
        const gbBaseS = baseScales['Gallbladder_Wall_Cutaway'];
        if (gbObj && gbBaseS) {
          const squeeze = cckFrac * (1 - impFrac * 0.72) * 0.085;
          const distend = pressFrac * 0.08 + (bileFillLevel - 0.6) * 0.06;
          const microSpasm = isColic ? spasmWave * 0.018 * pressFrac : spasmWave * 0.008 * cckFrac;
          const sx = 1 - squeeze + distend + microSpasm;
          const sy = 1 - squeeze * 0.65 + distend * 0.8 - microSpasm * 0.6;
          gbObj.scale.set(gbBaseS.x * sx, gbBaseS.y * sy, gbBaseS.z * (1 + distend * 0.6));

          gbObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m, mIdx) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  if (isColic) {
                    m.emissive.copy(isUrgent ? colAlert : colInflamed);
                    m.emissiveIntensity =
                      (mIdx === 2 ? 0.34 : 0.16) * pressFrac +
                      (isUrgent ? (0.5 + 0.5 * spasmWave) * 0.24 : 0);
                  } else {
                    m.emissive.copy(colPine);
                    m.emissiveIntensity = s.guidedStep === 0 ? 0.06 : 0.0;
                  }
                }
              });
            }
          });
        }

        // 2. Bile lumen pool: shifts from fresh golden-olive -> thick dark supersaturated amber-brown
        const bileObj = namedParts['Bile_Lumen_Pool'] as THREE.Mesh | undefined;
        const bileBaseS = baseScales['Bile_Lumen_Pool'];
        if (bileObj && bileBaseS) {
          const fillScale = 0.66 + bileFillLevel * 0.38;
          bileObj.scale.set(
            bileBaseS.x * (0.82 + bileFillLevel * 0.20),
            bileBaseS.y * fillScale,
            bileBaseS.z * (0.85 + bileFillLevel * 0.16)
          );
          const bileMat = bileObj.material;
          if (bileMat instanceof THREE.MeshStandardMaterial) {
            const freshBile = new THREE.Color('#8eb03c');
            const denseBile = new THREE.Color('#6b5c18');
            const sludgeBile = new THREE.Color('#5a3c12');
            tmpColor.copy(freshBile).lerp(denseBile, concFrac * 0.85).lerp(sludgeBile, csiFrac * 0.65);
            bileMat.color.copy(tmpColor);
            bileMat.opacity = 0.42 + concFrac * 0.36;
            bileMat.emissive.copy(isUrgent ? colAlert : tmpColor);
            bileMat.emissiveIntensity = isUrgent ? 0.28 + (0.5 + 0.5 * spasmWave) * 0.15 : 0.14;
          }
        }

        // 3. Fundus cholesterol stones: precipitate & snowball in size with CSI + stoneBurdenPct
        const fundusStones = namedParts['Gallstones_Fundus_Cluster'];
        const fundusBaseS = baseScales['Gallstones_Fundus_Cluster'];
        if (fundusStones && fundusBaseS) {
          const stoneVis = clamp01(stoneBurdenPct / 88 + Math.max(0, csiIndex - 0.96) * 0.42);
          fundusStones.visible = stoneVis > 0.10;
          if (fundusStones.visible) {
            const sc = 0.26 + stoneVis * 0.92;
            fundusStones.scale.set(fundusBaseS.x * sc, fundusBaseS.y * sc, fundusBaseS.z * sc);
            fundusStones.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mats = Array.isArray((c as THREE.Mesh).material)
                  ? ((c as THREE.Mesh).material as THREE.Material[])
                  : [(c as THREE.Mesh).material as THREE.Material];
                mats.forEach((m) => {
                  if (m instanceof THREE.MeshStandardMaterial) {
                    m.emissive.copy(colAmber);
                    m.emissiveIntensity = s.guidedStep === 2 ? 0.24 + 0.08 * Math.sin(simClock * 3.0) : 0.08;
                  }
                });
              }
            });
          }
        }

        // 4. Impacted neck stone: slides from Hartmann's pouch (0.16, 0.24, 0.13) straight into narrow cystic neck (0.35, 0.34, 0.11)!
        const neckStone = namedParts['Impacted_Neck_Stone'];
        const neckBaseP = basePositions['Impacted_Neck_Stone'] || new THREE.Vector3(0.16, 0.24, 0.13);
        const neckBaseS = baseScales['Impacted_Neck_Stone'] || new THREE.Vector3(1, 1, 1);
        if (neckStone) {
          const showNeckStone = stoneBurdenPct >= 26 || impFrac > 0.08;
          neckStone.visible = showNeckStone;
          if (showNeckStone) {
            const jitter = isColic && !s.paused ? Math.sin(simClock * 18.0) * 0.008 * impFrac : 0;
            neckStone.position.set(
              neckBaseP.x + impFrac * 0.19 + jitter,
              neckBaseP.y + impFrac * 0.10 + jitter * 0.6,
              neckBaseP.z - impFrac * 0.02
            );
            const stScale = 0.64 + clamp01(stoneBurdenPct / 100) * 0.50;
            neckStone.scale.set(neckBaseS.x * stScale, neckBaseS.y * stScale, neckBaseS.z * stScale);
            neckStone.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mats = Array.isArray((c as THREE.Mesh).material)
                  ? ((c as THREE.Mesh).material as THREE.Material[])
                  : [(c as THREE.Mesh).material as THREE.Material];
                mats.forEach((m) => {
                  if (m instanceof THREE.MeshStandardMaterial) {
                    m.emissive.copy(isColic ? colAlert : colAmber);
                    m.emissiveIntensity = isColic ? 0.36 + (0.5 + 0.5 * spasmWave) * 0.34 : 0.10;
                  }
                });
              }
            });
          }
        }

        // 5. Hepatic bile inflow drops (active during fasting/filling)
        const inflowActive = Math.max(2, Math.round((1 - efFrac * 0.75) * gbHepaticDrops.length));
        gbHepaticDrops.forEach((p) => {
          const vis = p.idx < inflowActive && impFrac < 0.72;
          p.mesh.visible = vis;
          if (!vis) return;
          if (!s.paused) {
            p.t = (p.t + dt * p.speed) % 1;
          }
          gbHepaticInflowCurve.getPointAt(clamp01(p.t), p.mesh.position);
        });

        // 6. Concentrated bile emptying outflow drops (stalls completely when stone impacts cystic neck!)
        const outflowCount = impFrac > 0.62 ? 0 : Math.round(efFrac * gbOutflowDrops.length);
        gbOutflowDrops.forEach((p) => {
          const vis = p.idx < outflowCount;
          p.mesh.visible = vis;
          if (!vis) return;
          if (!s.paused) {
            p.t = (p.t + dt * p.speed * (0.55 + efFrac * 0.95)) % 1;
          }
          gbOutflowCurve.getPointAt(clamp01(p.t), p.mesh.position);
        });

        // 7. Duodenal CCK hormonal signal sparks rising from duodenum to gallbladder wall
        const cckCount = cckSignalPct > 14 ? Math.max(2, Math.round(cckFrac * gbCckSparks.length)) : 0;
        gbCckSparks.forEach((p) => {
          const vis = p.idx < cckCount;
          p.mesh.visible = vis;
          if (!vis) return;
          if (!s.paused) {
            p.t = (p.t + dt * p.speed * (0.5 + cckFrac * 1.15)) % 1;
          }
          gbCckCurve.getPointAt(clamp01(p.t), p.mesh.position);
        });

        if (gbCckArrow) {
          gbCckArrow.group.visible = cckFrac > 0.22 || s.guidedStep === 1 || s.guidedStep === 3;
          gbCckArrow.material.opacity = 0.18 + cckFrac * 0.72;
        }
        if (gbOutflowArrow) {
          gbOutflowArrow.group.visible = (efFrac > 0.18 || s.guidedStep === 1) && impFrac < 0.62;
          gbOutflowArrow.material.opacity = 0.20 + efFrac * 0.70;
        }
      } else if (s.organ === 'tooth') {
        const {
          plaqueMinPh,
          criticalPh,
          tubuleFluidVelUmS,
          pulpPressureMmHg,
          cariesSeverityNorm,
          fluorideShieldNorm,
          stateId,
        } = s.toothOut;
        const { thermalStimulus } = s.toothParams;

        const acidNorm = Math.min(1, Math.max(0, (criticalPh + 0.4 - plaqueMinPh) / 1.6));
        const fluidNorm = Math.min(1, Math.max(0, (tubuleFluidVelUmS - 120) / 2200));
        const pulpNorm = Math.min(1, Math.max(0, (pulpPressureMmHg - 14) / 38));
        const pulse = 0.5 + 0.5 * Math.sin(simClock * 3.8);
        const throb = 0.5 + 0.5 * Math.sin(simClock * 8.2);

        // 1. Proximal plaque biofilm & caries core swells dynamically with acid burden / low flossing
        const biofilmObj = namedParts['Biofilm_Plaque_Caries'];
        const biofilmBase = baseScales['Biofilm_Plaque_Caries'];
        if (biofilmObj && biofilmBase) {
          const bScale = 0.36 + cariesSeverityNorm * 0.88 + acidNorm * 0.06 * pulse;
          biofilmObj.scale.set(
            biofilmBase.x * bScale,
            biofilmBase.y * bScale,
            biofilmBase.z * bScale
          );
          biofilmObj.visible = cariesSeverityNorm > 0.16;
          biofilmObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m, idx) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.copy(idx === 0 ? colArterial : colAmber);
                  m.emissiveIntensity = 0.04 + acidNorm * (0.32 + pulse * 0.18);
                }
              });
            }
          });
        }

        // 2. Fluoride remineralization sheen (Fluorapatite shield) intensifies with flossing + low-rinse fluoride
        const flObj = namedParts['Fluoride_Remin_Shield'];
        if (flObj) {
          flObj.visible = fluorideShieldNorm > 0.12;
          flObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.transparent = true;
                  m.opacity = 0.08 + fluorideShieldNorm * 0.42;
                  m.emissive.copy(colPine);
                  m.emissiveIntensity = 0.10 + fluorideShieldNorm * 0.48;
                }
              });
            }
          });
        }

        // 3. Hydrodynamic dentin tubule guides brighten sharply under cold/thermal Brannstrom trigger
        const guidesObj = namedParts['Fluid_Tubule_Guides'];
        if (guidesObj) {
          guidesObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.transparent = true;
                  m.opacity = 0.25 + fluidNorm * 0.68;
                  m.emissive.setHex(0x3a9cc7);
                  m.emissiveIntensity = 0.15 + fluidNorm * (0.85 + throb * 0.45);
                }
              });
            }
          });
        }

        // 4. Pulp chamber & trigeminal nerves throb intensely in enclosed high-pressure acute pulpitis
        const pulpObj = namedParts['Pulp_Chamber_Nerves'];
        const pulpBase = baseScales['Pulp_Chamber_Nerves'];
        if (pulpObj && pulpBase) {
          const isPulpitis = stateId === 'acute_pulpitis';
          const pScale = 1 + (isPulpitis ? throb * 0.042 : pulpNorm * pulse * 0.015);
          pulpObj.scale.set(pulpBase.x * pScale, pulpBase.y * pScale, pulpBase.z * pScale);
          pulpObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m, idx) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  if (idx === 3) {
                    m.emissive.copy(isPulpitis ? colAlert : colAmber);
                    m.emissiveIntensity =
                      0.14 + Math.max(fluidNorm, pulpNorm) * (0.75 + throb * 0.55);
                  } else if (idx === 0) {
                    m.emissive.copy(isPulpitis ? colAlert : colArterial);
                    m.emissiveIntensity = isPulpitis ? 0.35 + throb * 0.45 : 0.08 + pulpNorm * 0.22;
                  }
                }
              });
            }
          });
        }

        // Acid H+ particles attacking proximal caries pit
        const activeAcid = Math.round(acidNorm * toothAcidParticles.length);
        const acidSpeed = 0.25 + acidNorm * 1.65;
        toothAcidParticles.forEach((p) => {
          const show = p.idx < activeAcid;
          p.mesh.visible = show;
          if (!show) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * acidSpeed);
          toothAcidCurve.getPointAt(p.t, p.mesh.position);
          p.mesh.scale.setScalar(0.65 + acidNorm * 0.65);
        });

        // Brannstrom hydrodynamic fluid particles rushing outward across exposed tubules
        const activeFluid = Math.round((0.12 + fluidNorm * 0.88) * toothFluidParticles.length);
        const fluidSpeed = 0.22 + fluidNorm * 2.55;
        toothFluidParticles.forEach((p) => {
          const show =
            (fluidNorm > 0.14 || s.guidedStep === 2 || thermalStimulus > 35) && p.idx < activeFluid;
          p.mesh.visible = show;
          if (!show) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * fluidSpeed);
          toothFluidCurve.getPointAt(p.t, p.mesh.position);
          p.mesh.scale.setScalar(0.65 + fluidNorm * 0.72);
        });

        // Fluoride remineralization ions depositing on enamel
        const activeFluor = Math.round(fluorideShieldNorm * toothFluorideParticles.length);
        toothFluorideParticles.forEach((p) => {
          const show = fluorideShieldNorm > 0.25 && p.idx < activeFluor;
          p.mesh.visible = show;
          if (!show) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * (0.4 + fluorideShieldNorm * 0.9));
          toothFluorideCurve.getPointAt(p.t, p.mesh.position);
          p.mesh.scale.setScalar(0.65 + fluorideShieldNorm * 0.55);
        });

        if (toothFluidArrow) {
          toothFluidArrow.group.visible = fluidNorm > 0.22 || s.guidedStep === 2;
          toothFluidArrow.material.opacity = 0.18 + fluidNorm * 0.76;
        }
      } else if (s.organ === 'thyroid') {
        const { follicleDrivePct } = s.thyroidParams;
        const { ft4PmolL, tshMIUL, bmrDeltaPct, restingHrBpm, goiterScale, colloidReserve, stateId } =
          s.thyroidOut;

        // Normalized inverse intensities: TSH log10 spans -2 (0.01) to +2 (100) -> 0..1
        const tshNorm = Math.min(1, Math.max(0, (Math.log10(Math.max(0.01, tshMIUL)) + 2) / 4));
        const t4Norm = Math.min(1, Math.max(0, (ft4PmolL - 4) / 42));
        const hrHz = restingHrBpm / 60;
        const pulse = 0.5 + 0.5 * Math.sin(simClock * Math.PI * 2 * Math.min(2.4, hrHz * 0.5));

        const glandObj = namedParts['Thyroid_Gland_Butterfly'];
        const glandBaseScale = baseScales['Thyroid_Gland_Butterfly'];
        if (glandObj && glandBaseScale) {
          const microPulse = 1 + pulse * (0.008 + t4Norm * 0.018);
          const sc = goiterScale * microPulse;
          glandObj.scale.set(
            glandBaseScale.x * sc,
            glandBaseScale.y * (1 + (goiterScale - 1) * 0.7) * microPulse,
            glandBaseScale.z * sc
          );
          glandObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              const m0 = mats[0];
              if (m0 instanceof THREE.MeshStandardMaterial) {
                const hyperGlow = stateId === 'thyroid_storm' ? 0.35 + pulse * 0.25 : t4Norm * 0.14;
                m0.emissive.copy(stateId === 'thyroid_storm' ? colAlert : colArterial);
                m0.emissiveIntensity = hyperGlow;
              }
            }
          });
        }

        const colloidObj = namedParts['Follicle_Colloid_Core'];
        const colloidBase = baseScales['Follicle_Colloid_Core'];
        if (colloidObj && colloidBase) {
          const cScale = 0.72 + colloidReserve * 0.32;
          colloidObj.scale.set(
            colloidBase.x * cScale,
            colloidBase.y * cScale,
            colloidBase.z * (0.78 + colloidReserve * 0.26)
          );
          colloidObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.copy(colAmber);
                  m.emissiveIntensity = 0.12 + t4Norm * 0.65 + (stateId === 'thyroid_storm' ? pulse * 0.35 : 0);
                }
              });
            }
          });
        }

        const epiObj = namedParts['Follicle_Epithelium_Ring'];
        const epiBase = baseScales['Follicle_Epithelium_Ring'];
        if (epiObj && epiBase) {
          const stim = Math.max(tshNorm * 0.8, Math.max(0, (follicleDrivePct - 50) / 50));
          const es = 0.96 + stim * 0.1;
          epiObj.scale.set(epiBase.x * es, epiBase.y * es, epiBase.z * es);
        }

        const pitObj = namedParts['Pituitary_Hypothalamus_Hub'];
        const pitBase = baseScales['Pituitary_Hypothalamus_Hub'];
        if (pitObj && pitBase) {
          const pitPulse = 1 + pulse * tshNorm * 0.055;
          pitObj.scale.set(pitBase.x * pitPulse, pitBase.y * pitPulse, pitBase.z * pitPulse);
          pitObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              const antMat = mats[1];
              if (antMat instanceof THREE.MeshStandardMaterial) {
                antMat.emissive.copy(tshNorm > 0.65 ? colPine : colAmber);
                antMat.emissiveIntensity = 0.04 + Math.pow(tshNorm, 1.4) * (0.75 + pulse * 0.45);
              }
            }
          });
        }

        const activeTshCount = Math.max(1, Math.round(tshNorm * thyroidTshParticles.length));
        const tshSpeedMult = 0.18 + Math.pow(tshNorm, 1.35) * 2.15;
        thyroidTshParticles.forEach((p) => {
          const active = p.idx < activeTshCount;
          p.mesh.visible = active;
          if (!active) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * tshSpeedMult);
          }
          thyroidTshCurve.getPointAt(p.t, p.mesh.position);
          const sc = 0.65 + tshNorm * 0.78;
          p.mesh.scale.setScalar(sc);
        });

        const activeT4Count = Math.max(2, Math.round((0.12 + t4Norm * 0.88) * thyroidT4Particles.length));
        const t4SpeedMult = 0.25 + t4Norm * 2.05;
        thyroidT4Particles.forEach((p) => {
          const active = p.idx < activeT4Count;
          p.mesh.visible = active;
          if (!active) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * t4SpeedMult);
          }
          thyroidT4FeedbackCurve.getPointAt(p.t, p.mesh.position);
          const sc = 0.62 + t4Norm * 0.75;
          p.mesh.scale.setScalar(sc);
        });

        const bmrNorm = Math.min(1, Math.max(0.08, (bmrDeltaPct + 40) / 115));
        const activeSysCount = Math.max(2, Math.round(bmrNorm * thyroidSystemicParticles.length));
        const sysSpeed = 0.22 + bmrNorm * 2.3;
        thyroidSystemicParticles.forEach((p) => {
          const active = p.idx < activeSysCount;
          p.mesh.visible = active;
          if (!active) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * sysSpeed);
          }
          thyroidSystemicCurve.getPointAt(p.t, p.mesh.position);
          const sc = 0.65 + bmrNorm * 0.68;
          p.mesh.scale.setScalar(sc);
        });

        if (thyroidTshArrow) {
          thyroidTshArrow.group.visible = tshNorm > 0.14 || s.guidedStep === 2;
          thyroidTshArrow.material.opacity = 0.14 + tshNorm * 0.76;
        }
        if (thyroidT4Arrow) {
          thyroidT4Arrow.group.visible = t4Norm > 0.12 || s.guidedStep === 2 || s.guidedStep === 1;
          thyroidT4Arrow.material.opacity = 0.16 + t4Norm * 0.74;
        }
      } else if (s.organ === 'pancreas') {
        const { mealGlycemicLoad, insulinSensitivityPct, bingeFatAlcoholPct } = s.pancreasParams;
        const { betaWorkload, pancreatitisIndex, trypsinAutoActivationPct, stateId } = s.pancreasOut;
        const pulse = 0.5 + 0.5 * Math.sin(simClock * 3.4);
        const fastPulse = 0.5 + 0.5 * Math.sin(simClock * 7.8);
        const isObstructed = bingeFatAlcoholPct >= 48 || pancreatitisIndex >= 0.25;
        const isAutoDigest = stateId === 'acute_pancreatitis' || trypsinAutoActivationPct >= 45;

        const pancObj = namedParts['Pancreas_Parenchyma_Shell'];
        const pancBase = baseScales['Pancreas_Parenchyma_Shell'];
        if (pancObj && pancBase) {
          const swell = 1 + pancreatitisIndex * (0.14 + pulse * 0.03);
          pancObj.scale.set(
            pancBase.x * (1 + pancreatitisIndex * 0.05),
            pancBase.y * swell,
            pancBase.z * swell
          );
          pancObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m, idx) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.copy(isAutoDigest ? colAlert : colArterial);
                  m.emissiveIntensity =
                    pancreatitisIndex * (idx === 1 ? 0.52 + fastPulse * 0.28 : 0.24 + pulse * 0.14);
                }
              });
            }
          });
        }

        const ductObj = namedParts['Main_Pancreatic_Duct'];
        const ductBase = baseScales['Main_Pancreatic_Duct'];
        if (ductObj && ductBase) {
          const ductSwell = 1 + pancreatitisIndex * 0.24;
          ductObj.scale.set(ductBase.x, ductBase.y * ductSwell, ductBase.z * ductSwell);
          ductObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.copy(isAutoDigest ? colAlert : colVenous);
                m.emissiveIntensity = isAutoDigest ? 0.35 + fastPulse * 0.4 : 0.08 + pancreatitisIndex * 0.25;
              }
            }
          });
        }

        const vaterObj = namedParts['Vater_Ampulla_Sphincter'];
        const vaterBase = baseScales['Vater_Ampulla_Sphincter'];
        if (vaterObj && vaterBase) {
          const spasm = isObstructed ? 0.86 + fastPulse * 0.09 : 1.0 + pulse * 0.03;
          vaterObj.scale.set(vaterBase.x * spasm, vaterBase.y * spasm, vaterBase.z * (1 + pancreatitisIndex * 0.18));
          vaterObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              if (mats[0] instanceof THREE.MeshStandardMaterial) {
                mats[0].emissive.copy(colAlert);
                mats[0].emissiveIntensity = 0.06 + pancreatitisIndex * (0.62 + fastPulse * 0.32);
              }
            }
          });
        }

        const stoneObj = namedParts['Gallstone_Impaction_Plug'];
        const stoneBase = baseScales['Gallstone_Impaction_Plug'];
        if (stoneObj && stoneBase) {
          const stoneVis = Math.min(1, Math.max(0, (bingeFatAlcoholPct - 35) / 45));
          stoneObj.visible = stoneVis > 0.04;
          if (stoneObj.visible) {
            const sc = 0.35 + stoneVis * 0.78;
            stoneObj.scale.set(stoneBase.x * sc, stoneBase.y * sc, stoneBase.z * sc);
          }
        }

        const isletObj = namedParts['Islet_Beta_Cluster'];
        const isletBase = baseScales['Islet_Beta_Cluster'];
        if (isletObj && isletBase) {
          const isPulse = 1 + pulse * (0.015 + betaWorkload * 0.045);
          isletObj.scale.set(isletBase.x * isPulse, isletBase.y * isPulse, isletBase.z * isPulse);
          isletObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              const betaMat = mats[1];
              if (betaMat instanceof THREE.MeshStandardMaterial) {
                const strained = insulinSensitivityPct <= 45;
                betaMat.emissive.copy(strained ? colArterial : colAmber);
                betaMat.emissiveIntensity = 0.16 + betaWorkload * (0.58 + pulse * 0.26);
              }
            }
          });
        }

        const colInactive = new THREE.Color(0x6baeb6);
        const colUnlockedSafe = new THREE.Color(0xe5ab3b);
        const colSelfDigest = new THREE.Color(0xd93c2b);
        pancreasZymogenParticles.forEach((p) => {
          if (!s.paused) {
            if (isAutoDigest) {
              p.t = p.t - dt * p.speed * (0.85 + pancreatitisIndex * 0.8);
              if (p.t < 0.08) p.t = 0.78;
            } else {
              const speedMult = 0.75 + (mealGlycemicLoad / 100) * 0.45 - pancreatitisIndex * 0.45;
              p.t = clamp01(p.t + dt * p.speed * Math.max(0.25, speedMult));
              if (isObstructed && p.t > 0.76) p.t = 0.12;
            }
          }
          const tClamped = Math.min(0.98, Math.max(0.02, p.t));
          pancreasWirsungCurve.getPointAt(tClamped, p.mesh.position);
          if (isAutoDigest) {
            p.mat.color.copy(colSelfDigest);
            p.mat.emissive.copy(colSelfDigest);
            p.mat.emissiveIntensity = 0.85 + fastPulse * 0.45;
            p.mesh.scale.setScalar(0.95 + fastPulse * 0.35);
          } else if (tClamped > 0.80) {
            p.mat.color.copy(colUnlockedSafe);
            p.mat.emissive.copy(colUnlockedSafe);
            p.mat.emissiveIntensity = 0.65;
            p.mesh.scale.setScalar(1.05);
          } else {
            p.mat.color.copy(colInactive);
            p.mat.emissive.copy(colInactive);
            p.mat.emissiveIntensity = 0.42;
            p.mesh.scale.setScalar(0.84);
          }
        });

        const activeInsCount = Math.max(4, Math.round((0.28 + betaWorkload * 0.72) * pancreasInsulinParticles.length));
        const insSpeed = 0.38 + betaWorkload * 1.45;
        pancreasInsulinParticles.forEach((p) => {
          const active = p.idx < activeInsCount;
          p.mesh.visible = active;
          if (!active) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * insSpeed);
          }
          pancreasInsulinCurve.getPointAt(p.t, p.mesh.position);
          const sc = 0.72 + betaWorkload * 0.62;
          p.mesh.scale.setScalar(sc);
        });

        if (pancreasDuctArrow) {
          pancreasDuctArrow.group.visible = s.guidedStep === 2 || s.guidedStep === 3 || isAutoDigest;
          pancreasDuctArrow.material.color.setHex(isAutoDigest ? 0xc93b2b : 0x5a9aa2);
          pancreasDuctArrow.material.emissive.setHex(isAutoDigest ? 0xc93b2b : 0x457d85);
          pancreasDuctArrow.material.opacity = isAutoDigest ? 0.72 + fastPulse * 0.22 : 0.68;
        }
        if (pancreasInsulinArrow) {
          pancreasInsulinArrow.group.visible = s.guidedStep === 0 || s.guidedStep === 1 || betaWorkload > 0.45;
          pancreasInsulinArrow.material.opacity = 0.35 + betaWorkload * 0.55;
        }
      } else if (s.organ === 'knee') {
        const { rehabSupportPct } = s.kneeParams;
        const {
          contactStressMPa,
          urateSaturationPct,
          synovialEffusionMl,
          inflammationIndex,
          cartilageWearIndex,
          urateCrystalIndex,
        } = s.kneeOut;
        const calmBreath = Math.sin(simClock * 1.15);

        const femurObj = namedParts['Femur_Distal_Condyles'];
        const femurBasePos = basePositions['Femur_Distal_Condyles'];
        if (femurObj && femurBasePos) {
          femurObj.position.y =
            femurBasePos.y -
            cartilageWearIndex * 0.055 -
            calmBreath * (0.004 + cartilageWearIndex * 0.006);
        }

        const cartObj = namedParts['Articular_Cartilage_Caps'];
        const cartBase = baseScales['Articular_Cartilage_Caps'];
        if (cartObj && cartBase) {
          cartObj.scale.set(cartBase.x, cartBase.y * (1 - cartilageWearIndex * 0.06), cartBase.z);
          cartObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.roughness = 0.18 + cartilageWearIndex * 0.3;
                m.emissive.copy(colAmber);
                m.emissiveIntensity = cartilageWearIndex * 0.16;
              }
            }
          });
        }

        const menObj = namedParts['Meniscus_C_Rings'];
        const menBase = baseScales['Meniscus_C_Rings'];
        if (menObj && menBase) {
          menObj.scale.set(
            menBase.x * (1 + cartilageWearIndex * 0.05),
            menBase.y * (1 - cartilageWearIndex * 0.16),
            menBase.z * (1 + cartilageWearIndex * 0.04)
          );
          menObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.copy(colAmber);
                m.emissiveIntensity = contactStressMPa >= 4.0 ? 0.22 + Math.abs(calmBreath) * 0.16 : 0.02;
              }
            }
          });
        }

        const ligObj = namedParts['Cruciate_Collateral_Ligaments'];
        const ligBase = baseScales['Cruciate_Collateral_Ligaments'];
        if (ligObj && ligBase) {
          ligObj.scale.set(ligBase.x, ligBase.y, ligBase.z * (1 + calmBreath * 0.008));
        }

        const synObj = namedParts['Synovial_Capsule_Cutaway'];
        const synBase = baseScales['Synovial_Capsule_Cutaway'];
        if (synObj && synBase) {
          const swellXZ = 1 + inflammationIndex * 0.07;
          synObj.scale.set(synBase.x * swellXZ, synBase.y, synBase.z * swellXZ);
          synObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.setHex(0xc45344);
                  m.emissiveIntensity = inflammationIndex * 0.34;
                }
              });
            }
          });
        }

        const patObj = namedParts['Patella_Tendon_Ref'];
        const patBasePos = basePositions['Patella_Tendon_Ref'];
        if (patObj && patBasePos) {
          patObj.position.y = patBasePos.y + (rehabSupportPct >= 70 ? 0.015 : 0);
        }

        const tophiObj = namedParts['Urate_Crystal_Tophi'];
        const tophiBase = baseScales['Urate_Crystal_Tophi'];
        if (tophiObj && tophiBase) {
          const showTophi = urateCrystalIndex > 0.03;
          tophiObj.visible = showTophi;
          if (showTophi) {
            const sc = 0.08 + urateCrystalIndex * 1.1;
            tophiObj.scale.set(tophiBase.x * sc, tophiBase.y * sc, tophiBase.z * sc);
            tophiObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const m = (c as THREE.Mesh).material;
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.setHex(0xd4a446);
                  m.emissiveIntensity = 0.25 + urateCrystalIndex * (0.4 + 0.15 * Math.sin(simClock * 4.5));
                }
              }
            });
          }
        }

        const colSynNormal = new THREE.Color(0x3a6b7c);
        const colSynInflam = new THREE.Color(0xb84a39);
        const synActive = Math.max(6, Math.round((0.45 + Math.min(1, synovialEffusionMl / 45) * 0.55) * kneeSynovialParticles.length));
        const synSpeed = 0.22 + (1 - inflammationIndex) * 0.18;
        kneeSynovialParticles.forEach((p) => {
          p.mesh.visible = p.idx < synActive;
          if (!p.mesh.visible) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * synSpeed * 2.2);
          kneeSynovialCurve.getPointAt(p.t, p.mesh.position);
          const blend = Math.min(1, Math.max(0, (synovialEffusionMl - 10) / 35));
          p.mat.color.copy(colSynNormal).lerp(colSynInflam, blend);
          p.mat.emissive.copy(p.mat.color);
        });

        const colLoadNorm = new THREE.Color(0x1e3a34);
        const colLoadOver = new THREE.Color(0xb88220);
        const loadSpd = 0.18 + cartilageWearIndex * 0.42;
        kneeLoadParticles.forEach((p) => {
          p.mesh.visible = s.guidedStep === 0 || s.guidedStep === 1 || contactStressMPa >= 3.6;
          if (!p.mesh.visible) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * loadSpd * 3.0);
          kneeLoadCurve.getPointAt(p.t, p.mesh.position);
          const ov = contactStressMPa >= 3.6 ? Math.min(1, (contactStressMPa - 3.2) / 2.2) : 0;
          p.mat.color.copy(colLoadNorm).lerp(colLoadOver, ov);
          p.mat.emissive.copy(p.mat.color);
        });

        const urateVis = urateSaturationPct > 98 || urateCrystalIndex > 0.05;
        const urateActive = Math.max(3, Math.round(urateCrystalIndex * kneeUrateParticles.length));
        kneeUrateParticles.forEach((p) => {
          p.mesh.visible = urateVis && p.idx < urateActive;
          if (!p.mesh.visible) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * (0.45 + urateCrystalIndex * 0.8));
          kneeUrateCurve.getPointAt(p.t, p.mesh.position);
          p.mat.opacity = 0.35 + urateCrystalIndex * 0.65;
          p.mesh.scale.setScalar(0.65 + urateCrystalIndex * 0.6);
        });
      } else if (s.organ === 'colon') {
        const { dietaryFiberGrams, transitSpeedPct } = s.colonParams;
        const {
          waterReabsorbedMl,
          butyrateScfaMm,
          polypRiskScore,
          barrierIntegrity,
          polypScaleIndex,
          hydrationIndex,
          stateId,
        } = s.colonOut;
        const haustraPulse = Math.sin(simClock * (0.9 + transitSpeedPct / 55));

        const haustraObj = namedParts['Colon_Muscular_Haustra'];
        const haustraBase = baseScales['Colon_Muscular_Haustra'];
        if (haustraObj && haustraBase) {
          const r = 1 + 0.012 * haustraPulse;
          haustraObj.scale.set(haustraBase.x, haustraBase.y * r, haustraBase.z * r);
        }

        const mucosaObj = namedParts['Colon_Mucosa_Folds'];
        if (mucosaObj) {
          mucosaObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.copy(colArterial);
                m.emissiveIntensity = Math.max(0, (1 - barrierIntegrity) * 0.28);
              }
            }
          });
        }

        const vascObj = namedParts['Mesenteric_Vascular_Arcade'];
        const vascBase = baseScales['Mesenteric_Vascular_Arcade'];
        if (vascObj && vascBase) {
          const vp = 1 + 0.006 * Math.sin(simClock * 3.8);
          vascObj.scale.set(vascBase.x * vp, vascBase.y * vp, vascBase.z * vp);
        }

        const mucusObj = namedParts['Mucus_Microbiota_Layer'];
        const mucusBase = baseScales['Mucus_Microbiota_Layer'];
        if (mucusObj && mucusBase) {
          mucusObj.scale.set(mucusBase.x, mucusBase.y, mucusBase.z * (0.45 + 0.65 * barrierIntegrity));
          mucusObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xe2ab3a);
                m.emissiveIntensity = dietaryFiberGrams < 12 ? 0.05 : Math.min(0.45, (butyrateScfaMm / 24) * 0.36);
              }
            }
          });
        }

        const bolusObj = namedParts['Luminal_Bolus_Content'];
        const bolusBase = baseScales['Luminal_Bolus_Content'];
        if (bolusObj && bolusBase) {
          const bScale = hydrationIndex < 0.28 ? 0.88 : hydrationIndex > 0.72 ? 1.06 : 1.0;
          bolusObj.scale.set(bolusBase.x * bScale, bolusBase.y, bolusBase.z * bScale);
        }

        const polypObj = namedParts['Polyp_Adenoma_Cluster'];
        const polypBase = baseScales['Polyp_Adenoma_Cluster'];
        if (polypObj && polypBase) {
          const showPolyp = polypRiskScore >= 22 || s.guidedStep === 3;
          polypObj.visible = showPolyp;
          if (showPolyp) {
            const ps = 0.28 + polypScaleIndex * 0.92;
            polypObj.scale.set(polypBase.x * ps, polypBase.y * ps, polypBase.z * ps);
            polypObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const m = (c as THREE.Mesh).material;
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.copy(colAlert);
                  m.emissiveIntensity =
                    stateId === 'polyp_warning'
                      ? polypScaleIndex * (0.24 + 0.16 * (0.5 + 0.5 * Math.sin(simClock * 4.2)))
                      : polypScaleIndex * 0.14;
                }
              }
            });
          }
        }

        const cryptObj = namedParts['Crypt_Magnifier_Inset'];
        const cryptBase = baseScales['Crypt_Magnifier_Inset'];
        if (cryptObj && cryptBase) {
          const cf = 1 + 0.01 * Math.sin(simClock * 1.8);
          cryptObj.scale.set(cryptBase.x * cf, cryptBase.y * cf, cryptBase.z * cf);
        }

        const colDry = new THREE.Color(0x7c5232);
        const colFormed = new THREE.Color(0xb88a5a);
        const colWatery = new THREE.Color(0x5a98a8);
        const trSpeed = 0.05 + (transitSpeedPct / 100) * 0.32;
        colonTransitParticles.forEach((p) => {
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * trSpeed * 4.0);
          colonTransitCurve.getPointAt(p.t, p.mesh.position);
          if (hydrationIndex < 0.5) {
            p.mat.color.copy(colDry).lerp(colFormed, hydrationIndex * 2);
          } else {
            p.mat.color.copy(colFormed).lerp(colWatery, (hydrationIndex - 0.5) * 2);
          }
          p.mat.emissive.copy(p.mat.color);
        });

        const waterRatio = Math.min(1.1, Math.max(0.2, waterReabsorbedMl / 1500));
        const activeWater = Math.max(3, Math.round(waterRatio * colonWaterParticles.length));
        colonWaterParticles.forEach((p) => {
          p.mesh.visible = p.idx < activeWater;
          if (!p.mesh.visible) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * waterRatio * 1.6);
          colonWaterCurve.getPointAt(p.t, p.mesh.position);
        });

        const scfaRatio = Math.min(1, Math.max(0.15, butyrateScfaMm / 25));
        const activeScfa = Math.max(2, Math.round(scfaRatio * colonScfaParticles.length));
        colonScfaParticles.forEach((p) => {
          p.mesh.visible = p.idx < activeScfa;
          if (!p.mesh.visible) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * (0.4 + scfaRatio * 1.3));
          colonScfaCurve.getPointAt(p.t, p.mesh.position);
        });
      } else if (s.organ === 'sinus') {
        const { mucosalDrynessColdPct, salineIrrigationPct } = s.sinusParams;
        const {
          ostiumPatencyPct,
          nasalResistanceKpa,
          ciliaryBeatHz,
          swellingIndex,
          mucusLevelIndex,
          congestionColorIndex,
          stateId,
        } = s.sinusOut;
        const calmBreath = Math.sin(simClock * 1.4);

        const turbObj = namedParts['Nasal_Turbinates_Triad'];
        const turbBase = baseScales['Nasal_Turbinates_Triad'];
        if (turbObj && turbBase) {
          turbObj.scale.set(
            turbBase.x * (1 + swellingIndex * 0.26),
            turbBase.y * (1 + swellingIndex * 0.12 + calmBreath * 0.012),
            turbBase.z * (1 + swellingIndex * 0.08)
          );
          turbObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xb84a39);
                m.emissiveIntensity = congestionColorIndex * 0.34;
              }
            }
          });
        }

        const liningObj = namedParts['Sinus_Mucosa_Lining'];
        const liningBase = baseScales['Sinus_Mucosa_Lining'];
        if (liningObj && liningBase) {
          const ls = 1 + swellingIndex * 0.025;
          liningObj.scale.set(liningBase.x * ls, liningBase.y * ls, liningBase.z * ls);
          liningObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              const omcMat = mats[1] ?? mats[0];
              if (omcMat instanceof THREE.MeshStandardMaterial) {
                omcMat.emissive.setHex(0xb84a39);
                omcMat.emissiveIntensity = ostiumPatencyPct < 30 ? 0.08 + swellingIndex * 0.42 : 0.03;
              }
            }
          });
        }

        const poolObj = namedParts['Sinus_Mucus_Pool'];
        const poolBase = baseScales['Sinus_Mucus_Pool'];
        const poolBasePos = basePositions['Sinus_Mucus_Pool'];
        if (poolObj && poolBase && poolBasePos) {
          poolObj.visible = mucusLevelIndex > 0.05;
          if (poolObj.visible) {
            poolObj.scale.set(poolBase.x, poolBase.y * (0.18 + mucusLevelIndex * 1.15), poolBase.z);
            poolObj.position.y = poolBasePos.y - (1 - mucusLevelIndex) * 0.08;
            const colWateryMucus = new THREE.Color(0xe4d9b5);
            const colViscousMucus = new THREE.Color(0xb87b22);
            const blend = stateId === 'acute_sinusitis' ? 1 : mucusLevelIndex;
            poolObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const m = (c as THREE.Mesh).material;
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.color.copy(colWateryMucus).lerp(colViscousMucus, blend);
                  m.transparent = true;
                  m.opacity = 0.25 + mucusLevelIndex * 0.67;
                }
              }
            });
          }
        }

        const vascObj = namedParts['Nasal_Vascular_Plexus'];
        const vascBase = baseScales['Nasal_Vascular_Plexus'];
        if (vascObj && vascBase) {
          const vs = 1 + congestionColorIndex * 0.06;
          vascObj.scale.set(vascBase.x * vs, vascBase.y * vs, vascBase.z * vs);
          vascObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              if (mats[0] instanceof THREE.MeshStandardMaterial) {
                mats[0].emissive.setHex(0xb84a39);
                mats[0].emissiveIntensity = mucosalDrynessColdPct > 60 ? 0.22 + 0.14 * Math.abs(calmBreath) : 0.04;
              }
            }
          });
        }

        const septObj = namedParts['Septum_Eustachian_Guide'];
        if (septObj) {
          septObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              const eustMat = mats[2];
              if (eustMat instanceof THREE.MeshStandardMaterial) {
                eustMat.emissive.copy(colAmber);
                eustMat.emissiveIntensity = s.guidedStep === 3 || nasalResistanceKpa > 0.75 ? 0.3 : 0.02;
              }
            }
          });
        }

        const ciliaObj = namedParts['Cilia_Mucus_Inset'];
        if (ciliaObj) {
          const ciliaRate = ciliaryBeatHz / 13.5;
          ciliaObj.rotation.z = Math.sin(simClock * Math.max(1.5, ciliaryBeatHz * 0.55)) * 0.015 * ciliaRate;
        }

        const colAirNorm = new THREE.Color(0x5a99a1);
        const colAirCong = new THREE.Color(0xc47d3b);
        const airSpeed = Math.min(1.25, Math.max(0.22, 0.28 / Math.max(0.15, nasalResistanceKpa)));
        sinusAirParticles.forEach((p) => {
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * airSpeed);
          sinusAirCurve.getPointAt(p.t, p.mesh.position);
          const cong = Math.min(1, Math.max(0, (nasalResistanceKpa - 0.25) / 0.8));
          p.mat.color.copy(colAirNorm).lerp(colAirCong, cong);
          p.mat.emissive.copy(p.mat.color);
        });

        const colOmcNorm = new THREE.Color(0x78b2a6);
        const colOmcBlk = new THREE.Color(0xc9892b);
        const omcSpeed = (ostiumPatencyPct / 100) * (ciliaryBeatHz / 13.5);
        sinusOmcParticles.forEach((p) => {
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * Math.max(0.06, omcSpeed * 1.4));
            if (ostiumPatencyPct < 24 && p.t > 0.45) p.t = 0.04;
          }
          sinusOmcCurve.getPointAt(p.t, p.mesh.position);
          const blk = Math.min(1, Math.max(0, (65 - ostiumPatencyPct) / 45));
          p.mat.color.copy(colOmcNorm).lerp(colOmcBlk, blk);
          p.mat.emissive.copy(p.mat.color);
        });

        const showSaline = s.guidedStep === 3 || salineIrrigationPct >= 55;
        const salSpeed = 0.35 + (salineIrrigationPct / 100) * 0.45;
        sinusSalineParticles.forEach((p) => {
          p.mesh.visible = showSaline;
          if (!showSaline) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * salSpeed * 1.5);
          sinusSalineCurve.getPointAt(p.t, p.mesh.position);
        });
      } else if (s.organ === 'bladder') {
        const { holdingHours } = s.bladderParams;
        const {
          intravesicalPressureCmH2O,
          urineFillLevel,
          urineConcentrationNorm,
          crystalGrowthNorm,
          neckImpactionProgress,
          ascendingUtiNorm,
        } = s.bladderOut;
        const detrusorPulse = Math.sin(simClock * 1.6);
        const pressureFrac = Math.min(1, Math.max(0, (intravesicalPressureCmH2O - 12) / 42));

        // 1. Urine_Fluid_Pool: fill height & straw -> deep amber concentration tint
        const poolObj = namedParts['Urine_Fluid_Pool'];
        const poolBase = baseScales['Urine_Fluid_Pool'];
        const poolPos = basePositions['Urine_Fluid_Pool'];
        if (poolObj && poolBase && poolPos) {
          const fillScaleY = 0.45 + urineFillLevel * 1.2;
          poolObj.scale.set(
            poolBase.x * (0.96 + urineFillLevel * 0.06),
            poolBase.y * fillScaleY,
            poolBase.z * (0.96 + urineFillLevel * 0.06)
          );
          poolObj.position.y = poolPos.y + (fillScaleY - 1.0) * 0.14;
          const colStraw = new THREE.Color(0xe5d38a);
          const colAmberDeep = new THREE.Color(0xb0731e);
          poolObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.color.copy(colStraw).lerp(colAmberDeep, urineConcentrationNorm);
                m.transparent = true;
                m.opacity = 0.42 + urineConcentrationNorm * 0.38;
              }
            }
          });
        }

        // 2. Bladder_Detrusor_Wall: radial Laplace distension + subtle congestion tint
        const wallObj = namedParts['Bladder_Detrusor_Wall'];
        const wallBase = baseScales['Bladder_Detrusor_Wall'];
        if (wallObj && wallBase) {
          const radial = 1.0 + pressureFrac * 0.08 + detrusorPulse * 0.008;
          wallObj.scale.set(wallBase.x * radial, wallBase.y * (1 + pressureFrac * 0.04), wallBase.z * radial);
          wallObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xb84a39);
                m.emissiveIntensity = Math.max(pressureFrac * 0.22, ascendingUtiNorm * 0.34);
              }
            }
          });
        }

        // 3. Calcium_Oxalate_Crystals: nucleate & scale on floor with supersaturation
        const crysObj = namedParts['Calcium_Oxalate_Crystals'];
        const crysBase = baseScales['Calcium_Oxalate_Crystals'];
        if (crysObj && crysBase) {
          crysObj.visible = crystalGrowthNorm > 0.05;
          if (crysObj.visible) {
            const cs = 0.15 + crystalGrowthNorm * 1.1;
            crysObj.scale.set(crysBase.x * cs, crysBase.y * cs, crysBase.z * cs);
            crysObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const m = (c as THREE.Mesh).material;
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.setHex(0xd49a2a);
                  m.emissiveIntensity = 0.18 + crystalGrowthNorm * 0.32;
                }
              }
            });
          }
        }

        // 4. Impacted_Neck_Calculus: scales up & descends to wedge into internal urethral orifice
        const stoneObj = namedParts['Impacted_Neck_Calculus'];
        const stoneBase = baseScales['Impacted_Neck_Calculus'];
        const stonePos = basePositions['Impacted_Neck_Calculus'];
        if (stoneObj && stoneBase && stonePos) {
          const showStone = neckImpactionProgress > 0.05 || crystalGrowthNorm > 0.42;
          stoneObj.visible = showStone;
          if (showStone) {
            const ss = 0.2 + Math.max(neckImpactionProgress, crystalGrowthNorm * 0.55) * 0.9;
            stoneObj.scale.set(stoneBase.x * ss, stoneBase.y * ss, stoneBase.z * ss);
            stoneObj.position.y = stonePos.y - neckImpactionProgress * 0.23;
            stoneObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const m = (c as THREE.Mesh).material;
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.emissive.setHex(0xb84a39);
                  m.emissiveIntensity = neckImpactionProgress * (0.28 + 0.18 * Math.abs(detrusorPulse));
                }
              }
            });
          }
        }

        // 5. Internal_Urethral_Sphincter: tonic tightening under holding/impaction
        const sphObj = namedParts['Internal_Urethral_Sphincter'];
        const sphBase = baseScales['Internal_Urethral_Sphincter'];
        if (sphObj && sphBase) {
          const tight = (holdingHours > 4.5 ? 0.05 : 0.015) + neckImpactionProgress * 0.06;
          const squeeze = 1 - tight * (0.5 + 0.5 * Math.sin(simClock * 3.2));
          sphObj.scale.set(sphBase.x * squeeze, sphBase.y, sphBase.z * squeeze);
        }

        // 6. Bladder_Trigone_Plate: shifts toward congested warm terracotta under UTI risk
        const trigObj = namedParts['Bladder_Trigone_Plate'];
        if (trigObj) {
          trigObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xb84a39);
                m.emissiveIntensity = ascendingUtiNorm * 0.38;
              }
            }
          });
        }

        // 7. Particles: bilateral ureteral drips, washout outflow & ascending UTI bacteria
        const colStrawP = new THREE.Color(0xe5d38a);
        const colAmberP = new THREE.Color(0xb0731e);
        const dripSpeed = 0.55 + (1 - urineConcentrationNorm) * 0.75;
        bladderInflowParticles.forEach((p) => {
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * dripSpeed);
          (p.side === 0 ? bladderUreterRightCurve : bladderUreterLeftCurve).getPointAt(p.t, p.mesh.position);
          p.mat.color.copy(colStrawP).lerp(colAmberP, urineConcentrationNorm);
          p.mat.emissive.copy(p.mat.color);
        });

        const showOutflow = neckImpactionProgress < 0.65;
        const outSpeed = Math.max(0.18, (1 - neckImpactionProgress) * (1.15 - urineConcentrationNorm * 0.45));
        bladderOutflowParticles.forEach((p) => {
          p.mesh.visible = showOutflow;
          if (!showOutflow) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * outSpeed);
          bladderOutflowCurve.getPointAt(p.t, p.mesh.position);
        });

        const showAscending = ascendingUtiNorm > 0.18 || s.guidedStep === 2;
        bladderAscendingParticles.forEach((p) => {
          p.mesh.visible = showAscending;
          if (!showAscending) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * (0.45 + ascendingUtiNorm * 1.15));
          bladderAscendingCurve.getPointAt(p.t, p.mesh.position);
        });
      } else if (s.organ === 'bone') {
        const { mechanicalLoadPct, calciumVitDSupplyPct } = s.boneParams;
        const {
          compressiveStrengthPct,
          fragileStrutIntegrity,
          osteoclastActivityNorm,
          osteoblastActivityNorm,
        } = s.boneOut;
        const loadPulse = Math.sin(simClock * 2.1);

        // 1. Trabecular_Fragile_Struts: visibly thin & fade translucent as porosity rises
        const fragileObj = namedParts['Trabecular_Fragile_Struts'];
        const fragileBase = baseScales['Trabecular_Fragile_Struts'];
        if (fragileObj && fragileBase) {
          const stScale = 0.38 + fragileStrutIntegrity * 0.62;
          fragileObj.scale.set(
            fragileBase.x * stScale,
            fragileBase.y * (0.65 + 0.35 * fragileStrutIntegrity),
            fragileBase.z * stScale
          );
          fragileObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.transparent = true;
                m.opacity = 0.16 + fragileStrutIntegrity * 0.84;
                m.emissive.setHex(0xb84a39);
                m.emissiveIntensity = (1 - fragileStrutIntegrity) * 0.18;
              }
            }
          });
        }

        // 2. Resorption_Lacunae_Osteoclasts: scale & terracotta highlight proportional to osteoclastRate
        const clastObj = namedParts['Resorption_Lacunae_Osteoclasts'];
        const clastBase = baseScales['Resorption_Lacunae_Osteoclasts'];
        if (clastObj && clastBase) {
          const cs = 0.78 + osteoclastActivityNorm * 0.46 + osteoclastActivityNorm * 0.06 * Math.abs(loadPulse);
          clastObj.scale.set(clastBase.x * cs, clastBase.y * cs, clastBase.z * cs);
          clastObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xb84a39);
                m.emissiveIntensity = 0.08 + osteoclastActivityNorm * 0.45;
              }
            }
          });
        }

        // 3. Osteoblast_Repair_Rim: fullness & pine-green osteoid sheen proportional to osteoblastRate
        const blastObj = namedParts['Osteoblast_Repair_Rim'];
        const blastBase = baseScales['Osteoblast_Repair_Rim'];
        if (blastObj && blastBase) {
          const bs = 0.68 + osteoblastActivityNorm * 0.48;
          blastObj.scale.set(blastBase.x * bs, blastBase.y * bs, blastBase.z * bs);
          blastObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0x4a8b7a);
                m.emissiveIntensity = 0.06 + osteoblastActivityNorm * 0.36;
              }
            }
          });
        }

        // 4. Marrow_Vascular_Sinusoids: nutrient perfusion pulse
        const marrowObj = namedParts['Marrow_Vascular_Sinusoids'];
        if (marrowObj) {
          const supplyFrac = Math.min(1, Math.max(0, (calciumVitDSupplyPct - 15) / 85));
          marrowObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0x3a6b7c);
                m.emissiveIntensity = 0.06 + supplyFrac * (0.18 + 0.08 * Math.abs(loadPulse));
              }
            }
          });
        }

        // 5. Cortical_Bone_Shell: micro-strain & fragility pallor cue
        const cortexObj = namedParts['Cortical_Bone_Shell'];
        const cortexBase = baseScales['Cortical_Bone_Shell'];
        if (cortexObj && cortexBase) {
          const strain = (mechanicalLoadPct / 100) * 0.012 * Math.sin(simClock * 2.4);
          cortexObj.scale.set(cortexBase.x * (1 + strain), cortexBase.y * (1 - strain), cortexBase.z);
          cortexObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xb84a39);
                m.emissiveIntensity = compressiveStrengthPct < 40 ? 0.14 * ((40 - compressiveStrengthPct) / 20) : 0.01;
              }
            }
          });
        }

        // 6. Particles: Wolff mechanical stress, Ca/VitD supply, and osteoclast mineral loss
        const loadSpeed = 0.35 + (mechanicalLoadPct / 100) * 1.15;
        boneLoadParticles.forEach((p) => {
          p.mesh.visible = mechanicalLoadPct >= 15 || s.guidedStep === 0;
          if (!p.mesh.visible) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * loadSpeed);
          boneLoadCurve.getPointAt(p.t, p.mesh.position);
        });

        const nutSpeed = 0.3 + (calciumVitDSupplyPct / 100) * 1.05;
        boneNutrientParticles.forEach((p) => {
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * nutSpeed);
          boneNutrientCurve.getPointAt(p.t, p.mesh.position);
        });

        const showResorb = osteoclastActivityNorm > 0.32 || s.guidedStep === 2 || s.guidedStep === 3;
        boneResorptionParticles.forEach((p) => {
          p.mesh.visible = showResorb;
          if (!showResorb) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * (0.45 + osteoclastActivityNorm * 1.25));
          boneResorptionCurve.getPointAt(p.t, p.mesh.position);
        });
      } else if (s.organ === 'muscle') {
        const {
          zLineMicrotearPct,
          edemaIndexPct,
          crampRiskPct,
          nmjFiringIntensity,
          sarcomereStrainLevel,
        } = s.muscleOut;
        const edemaFrac = Math.min(1, Math.max(0, edemaIndexPct / 100));
        const crampFrac = Math.min(1, Math.max(0, crampRiskPct / 100));
        const highFreqPulse = 0.5 + 0.5 * Math.sin(simClock * (4.5 + nmjFiringIntensity * 14));

        // 1. Sarcomere_ZLine_Bands: eccentric stretch, micro-jitter & golden-amber streaming highlight
        const zObj = namedParts['Sarcomere_ZLine_Bands'];
        const zBase = baseScales['Sarcomere_ZLine_Bands'];
        const zPos = basePositions['Sarcomere_ZLine_Bands'];
        if (zObj && zBase && zPos) {
          const jitter = zLineMicrotearPct > 35 ? Math.sin(simClock * 22) * 0.008 * sarcomereStrainLevel : 0;
          zObj.scale.set(zBase.x * (1 + sarcomereStrainLevel * 0.07), zBase.y, zBase.z);
          zObj.position.set(zPos.x + jitter, zPos.y + jitter * 0.6, zPos.z);
          zObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xd99b26);
                m.emissiveIntensity = 0.08 + sarcomereStrainLevel * 0.58;
              }
            }
          });
        }

        // 2. Microtear_Edema_Zone: scale & translucent inflammatory halo driven by edemaIndexPct
        const edObj = namedParts['Microtear_Edema_Zone'];
        const edBase = baseScales['Microtear_Edema_Zone'];
        if (edObj && edBase) {
          const es = 0.45 + edemaFrac * 0.87;
          edObj.scale.set(edBase.x * es, edBase.y * es, edBase.z * es);
          edObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.transparent = true;
                m.opacity = 0.14 + edemaFrac * 0.52;
                m.emissive.setHex(0xb84a39);
                m.emissiveIntensity = 0.06 + edemaFrac * 0.42;
              }
            }
          });
        }

        // 3. Motor_Nerve_NMJ: high-frequency neural-gold synaptic pulse synced to crampRiskPct
        const nmjObj = namedParts['Motor_Nerve_NMJ'];
        const nmjBase = baseScales['Motor_Nerve_NMJ'];
        if (nmjObj && nmjBase) {
          const ns = 1 + nmjFiringIntensity * 0.06 * highFreqPulse;
          nmjObj.scale.set(nmjBase.x * ns, nmjBase.y * ns, nmjBase.z * ns);
          nmjObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const m = (c as THREE.Mesh).material;
              if (m instanceof THREE.MeshStandardMaterial) {
                m.emissive.setHex(0xe6b94c);
                m.emissiveIntensity = 0.08 + nmjFiringIntensity * (0.25 + 0.55 * highFreqPulse);
              }
            }
          });
        }

        // 4. Muscle_Fascicle_Bundle: tetanic spasm bulge during high cramp risk
        const fascObj = namedParts['Muscle_Fascicle_Bundle'];
        const fascBase = baseScales['Muscle_Fascicle_Bundle'];
        if (fascObj && fascBase) {
          const spasm = crampFrac > 0.5 ? (crampFrac - 0.5) * 2 : 0;
          const twitch = spasm * 0.015 * Math.sin(simClock * 18);
          fascObj.scale.set(
            fascBase.x * (1 - spasm * 0.025 + twitch),
            fascBase.y * (1 + spasm * 0.045 - twitch),
            fascBase.z * (1 + spasm * 0.045)
          );
        }

        // 5. Extracted_Myofibril_Core: sliding-filament oscillation vs cramp tremor
        const myoObj = namedParts['Extracted_Myofibril_Core'];
        const myoPos = basePositions['Extracted_Myofibril_Core'];
        if (myoObj && myoPos) {
          const slide =
            crampFrac > 0.55
              ? Math.sin(simClock * 26) * 0.009 * crampFrac
              : Math.sin(simClock * 2.2) * 0.022;
          myoObj.position.x = myoPos.x + slide;
        }

        // 6. Particles: NMJ action potentials, microvascular exudate & sarcomere shear
        const nmjSpeed = 0.5 + nmjFiringIntensity * 1.9;
        muscleNmjParticles.forEach((p) => {
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * nmjSpeed);
          muscleNmjCurve.getPointAt(p.t, p.mesh.position);
        });

        const showExudate = edemaIndexPct >= 22 || s.guidedStep === 3;
        muscleExudateParticles.forEach((p) => {
          p.mesh.visible = showExudate;
          if (!showExudate) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * (0.4 + edemaFrac * 1.25));
          muscleExudateCurve.getPointAt(p.t, p.mesh.position);
        });

        const showShear = zLineMicrotearPct >= 25 || s.guidedStep === 1;
        muscleShearParticles.forEach((p) => {
          p.mesh.visible = showShear;
          if (!showShear) return;
          if (!s.paused) p.t = clamp01(p.t + dt * p.speed * (0.45 + sarcomereStrainLevel * 1.1));
          muscleShearCurve.getPointAt(p.t, p.mesh.position);
        });
      } else if (s.organ === 'tumor') {
        const { mutationLoadPct, pdl1EscapePct } = s.tumorParams;
        const {
          angiogenesisIndex,
          metastasisRiskPct,
          atypiaVisualScale,
          invasionVisualDepth,
        } = s.tumorOut;

        const mutFrac = Math.min(1, Math.max(0, mutationLoadPct / 100));
        const angioFrac = Math.min(1, Math.max(0, angiogenesisIndex / 100));
        const pdl1Frac = Math.min(1, Math.max(0, pdl1EscapePct / 100));
        const metFrac = Math.min(1, Math.max(0, metastasisRiskPct / 100));
        const pulse = 0.5 + 0.5 * Math.sin(simClock * 2.4);

        // 1. Central Tumor Atypia / CIS Cluster: shrinks down to normal monolayer height at low mutation;
        //    swells upward & turns hyperchromatic as p53 brakes fail
        const clusterObj = namedParts['Tumor_Atypia_Cluster'];
        const clusterBase = baseScales['Tumor_Atypia_Cluster'];
        const clusterPos = basePositions['Tumor_Atypia_Cluster'];
        if (clusterObj && clusterBase && clusterPos) {
          const sx = 0.92 + mutFrac * 0.16;
          const sy = atypiaVisualScale * (1 + pulse * mutFrac * 0.022);
          clusterObj.scale.set(clusterBase.x * sx, clusterBase.y * sy, clusterBase.z * (0.94 + mutFrac * 0.12));
          clusterObj.position.set(clusterPos.x, clusterPos.y - (1 - atypiaVisualScale) * 0.24, clusterPos.z);
          clusterObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              const cytoMat = mats[0];
              if (cytoMat instanceof THREE.MeshStandardMaterial) {
                cytoMat.color.copy(new THREE.Color('#E8ABA0').lerp(new THREE.Color('#B54846'), mutFrac));
                cytoMat.emissive.copy(colArterial);
                cytoMat.emissiveIntensity = mutFrac * 0.16 + invasionVisualDepth * 0.14;
              }
            }
          });
        }

        // 2. Central Basement Membrane Breach Bridge: intact golden ribbon in Normal/CIS;
        //    physically dissolves & parts as MMP invasion depth increases
        const breachObj = namedParts['Basement_Membrane_Breach'];
        const breachBase = baseScales['Basement_Membrane_Breach'];
        if (breachObj && breachBase) {
          const intactRemain = Math.max(0, 1 - invasionVisualDepth * 1.35);
          breachObj.visible = intactRemain > 0.08;
          if (breachObj.visible) {
            breachObj.scale.set(
              breachBase.x * (0.24 + intactRemain * 0.76),
              breachBase.y * (0.18 + intactRemain * 0.82),
              breachBase.z
            );
            breachObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mats = Array.isArray((c as THREE.Mesh).material)
                  ? ((c as THREE.Mesh).material as THREE.Material[])
                  : [(c as THREE.Mesh).material as THREE.Material];
                mats.forEach((m) => {
                  if (m instanceof THREE.MeshStandardMaterial) {
                    m.transparent = true;
                    m.opacity = 0.22 + intactRemain * 0.76;
                    m.emissive.copy(invasionVisualDepth > 0.08 ? colArterial : colAmber);
                    m.emissiveIntensity = 0.14 + invasionVisualDepth * 0.35;
                  }
                });
              }
            });
          }
        }

        // 3. Invasive Tumor Tongue: hidden when basement membrane intact; drives down into stroma on MMP breach
        const invObj = namedParts['Invasive_Tumor_Tongue'];
        const invBase = baseScales['Invasive_Tumor_Tongue'];
        if (invObj && invBase) {
          invObj.visible = invasionVisualDepth > 0.04;
          if (invObj.visible) {
            const sy = 0.10 + invasionVisualDepth * 0.96;
            const sx = 0.68 + invasionVisualDepth * 0.36;
            invObj.scale.set(invBase.x * sx, invBase.y * sy, invBase.z * (0.75 + invasionVisualDepth * 0.28));
            invObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mats = Array.isArray((c as THREE.Mesh).material)
                  ? ((c as THREE.Mesh).material as THREE.Material[])
                  : [(c as THREE.Mesh).material as THREE.Material];
                const m0 = mats[0];
                if (m0 instanceof THREE.MeshStandardMaterial) {
                  m0.emissive.copy(colArterial);
                  m0.emissiveIntensity = 0.12 + invasionVisualDepth * (0.28 + pulse * 0.12);
                }
              }
            });
          }
        }

        // 4. VEGF Angiogenesis Sprouts: anchored at parent stromal vessel (-0.92), buds upward toward tumor
        const angioObj = namedParts['Angiogenesis_Sprouts'];
        const angioBase = baseScales['Angiogenesis_Sprouts'];
        if (angioObj && angioBase) {
          angioObj.visible = angioFrac > 0.14;
          if (angioObj.visible) {
            const grow = Math.min(1, (angioFrac - 0.14) / 0.86);
            const sy = 0.12 + grow * 0.94;
            angioObj.scale.set(
              angioBase.x * (0.78 + grow * 0.24),
              angioBase.y * sy,
              angioBase.z * (0.82 + grow * 0.20)
            );
            angioObj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mats = Array.isArray((c as THREE.Mesh).material)
                  ? ((c as THREE.Mesh).material as THREE.Material[])
                  : [(c as THREE.Mesh).material as THREE.Material];
                mats.forEach((m) => {
                  if (m instanceof THREE.MeshStandardMaterial) {
                    m.emissive.copy(colArterial);
                    m.emissiveIntensity = 0.14 + grow * (0.34 + pulse * 0.16);
                  }
                });
              }
            });
          }
        }

        // 5. Patrolling CD8+ T Cells: vibrant & actively approaching when PD-L1 is low; recoil & dim when exhausted
        const tcellObj = namedParts['Immune_T_Cells'];
        const tcellBase = baseScales['Immune_T_Cells'];
        const tcellPos = basePositions['Immune_T_Cells'];
        if (tcellObj && tcellBase && tcellPos) {
          const activeVigour = Math.max(0.15, 1 - pdl1Frac * 0.85);
          const sc = 0.84 + activeVigour * 0.20;
          tcellObj.scale.set(tcellBase.x * sc, tcellBase.y * sc, tcellBase.z * sc);
          tcellObj.position.set(
            tcellPos.x,
            tcellPos.y + (activeVigour - 0.5) * 0.14 + Math.sin(simClock * 1.8) * 0.014 * activeVigour,
            tcellPos.z
          );
          tcellObj.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              const mats = Array.isArray((c as THREE.Mesh).material)
                ? ((c as THREE.Mesh).material as THREE.Material[])
                : [(c as THREE.Mesh).material as THREE.Material];
              const bodyMat = mats[0];
              if (bodyMat instanceof THREE.MeshStandardMaterial) {
                bodyMat.color.copy(new THREE.Color('#6c7874').lerp(new THREE.Color('#266E5E'), activeVigour));
                bodyMat.emissive.copy(colPine);
                bodyMat.emissiveIntensity = 0.04 + activeVigour * (0.28 + pulse * 0.14);
              }
            }
          });
        }

        // 6. PD-L1 Immune-Checkpoint Cloak: invisible at low escape; shimmers amber-gold as PD-L1 rises
        const pdl1Obj = namedParts['PDL1_Shield_Shell'];
        const pdl1Base = baseScales['PDL1_Shield_Shell'];
        if (pdl1Obj && pdl1Base) {
          pdl1Obj.visible = pdl1Frac > 0.22;
          if (pdl1Obj.visible) {
            const cloak = Math.min(1, (pdl1Frac - 0.22) / 0.78);
            const sc = 0.92 + cloak * 0.14;
            pdl1Obj.scale.set(pdl1Base.x * sc, pdl1Base.y * sc, pdl1Base.z * sc);
            pdl1Obj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mats = Array.isArray((c as THREE.Mesh).material)
                  ? ((c as THREE.Mesh).material as THREE.Material[])
                  : [(c as THREE.Mesh).material as THREE.Material];
                mats.forEach((m) => {
                  if (m instanceof THREE.MeshStandardMaterial) {
                    m.transparent = true;
                    m.depthWrite = false;
                    m.opacity = 0.07 + cloak * (0.24 + pulse * 0.06);
                    m.emissive.copy(colAmber);
                    m.emissiveIntensity = 0.18 + cloak * 0.42;
                  }
                });
              }
            });
          }
        }

        // 7. Stromal Blood Flow RBCs & Intravasating Metastatic Cells
        tumorBloodParticles.forEach((p) => {
          p.mesh.visible = true;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed);
          }
          tumorBloodCurve.getPointAt(p.t, p.mesh.position);
        });

        const activeMetCount = invasionVisualDepth > 0.15 ? Math.max(2, Math.round(metFrac * tumorMetastasisParticles.length)) : 0;
        const metSpeed = 0.35 + metFrac * 1.15;
        tumorMetastasisParticles.forEach((p) => {
          const active = p.idx < activeMetCount;
          p.mesh.visible = active;
          if (!active) return;
          if (!s.paused) {
            p.t = clamp01(p.t + dt * p.speed * metSpeed);
          }
          tumorMetastasisCurve.getPointAt(p.t, p.mesh.position);
          p.mesh.scale.setScalar(0.75 + metFrac * 0.48);
        });

        if (tumorInvasionArrow) {
          tumorInvasionArrow.group.visible = invasionVisualDepth > 0.1 || s.guidedStep === 2;
          tumorInvasionArrow.material.opacity = 0.18 + invasionVisualDepth * 0.72;
        }
        if (tumorVegfArrow) {
          tumorVegfArrow.group.visible = angioFrac > 0.25 || s.guidedStep === 2;
          tumorVegfArrow.material.opacity = 0.16 + angioFrac * 0.74;
        }
      } else if (s.organ === 'pelvis_male') {
        // =====================================================================
        // Male Pelvis: Spermatic Cord Axial Twist, Venous Engorgement & Testicular Ischemia
        // =====================================================================
        const { torsionAngleDeg } = s.pelvisMaleParams;
        const { arterialFlowPct, venousCongestionPct, ischemicDamagePct } = s.pelvisMaleOut;
        const twistFrac = Math.min(1, Math.max(0, torsionAngleDeg / 720));
        const flowFrac = Math.min(1, Math.max(0, arterialFlowPct / 100));
        const congFrac = Math.min(1, Math.max(0, venousCongestionPct / 100));
        const ischFrac = Math.min(1, Math.max(0, ischemicDamagePct / 100));
        // Visual axial rotation & slight upward shortening of the cord (high-riding testis!)
        const twistRad = Math.min(Math.PI * 1.15, (torsionAngleDeg / 360) * Math.PI * 0.62);
        const elevationY = Math.min(0.24, twistFrac * 0.26);

        // 1. Testis_Parenchyma & Epididymis_Head_Tail rotate together, ride higher, and swell/turn cyanotic
        for (const name of ['Testis_Parenchyma', 'Epididymis_Head_Tail']) {
          const obj = namedParts[name];
          if (!obj) continue;
          const baseP = basePositions[name] || new THREE.Vector3();
          const baseS = baseScales[name] || new THREE.Vector3(1, 1, 1);
          obj.position.set(baseP.x, baseP.y + elevationY, baseP.z);
          // Twist around Y and tilt slightly horizontal (classic transverse lie in acute torsion)
          obj.rotation.set(0, twistRad, twistFrac * 0.34);
          const swell = 1 + congFrac * 0.12;
          obj.scale.set(baseS.x * swell, baseS.y * swell, baseS.z * swell);

          if (name === 'Testis_Parenchyma') {
            obj.traverse((c) => {
              if ((c as THREE.Mesh).isMesh) {
                const mats = Array.isArray((c as THREE.Mesh).material)
                  ? ((c as THREE.Mesh).material as THREE.Material[])
                  : [(c as THREE.Mesh).material as THREE.Material];
                mats.forEach((m, mIdx) => {
                  if (m instanceof THREE.MeshStandardMaterial) {
                    if (mIdx === 1) {
                      // Lobule parenchyma tints rosy -> dark congested purple-slate as ischemia advances
                      m.color
                        .set('#e39e8c')
                        .lerp(colAlert, congFrac * 0.32)
                        .lerp(colCyanotic, Math.max(ischFrac, (1 - flowFrac) * 0.55) * 0.82);
                      m.emissive.copy(ischFrac > 0.35 ? colCyanotic : colAlert);
                      m.emissiveIntensity =
                        (1 - flowFrac) * 0.22 + (ischFrac > 0.4 ? Math.sin(simClock * 4.5) * 0.08 : 0);
                    }
                  }
                });
              }
            });
          }
        }

        // 2. Testicular_Artery & Pampiniform_Venous_Plexus twist & pinch/engorge (smooth shader feedback, zero beads)
        const artObj = namedParts['Testicular_Artery'];
        if (artObj) {
          const baseS = baseScales['Testicular_Artery'] || new THREE.Vector3(1, 1, 1);
          artObj.rotation.y = twistRad * 0.85;
          const pinch = 1.0 - (1.0 - flowFrac) * 0.34;
          artObj.scale.set(baseS.x * pinch, baseS.y * (1 - twistFrac * 0.08), baseS.z * pinch);
          artObj.traverse((c) => {
            const mesh = c as THREE.Mesh;
            if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) {
              mesh.material.color.set('#c24736').lerp(colCyanotic, (1 - flowFrac) * 0.55);
              mesh.material.emissive.copy(colArterial);
              mesh.material.emissiveIntensity = flowFrac * (0.06 + 0.04 * Math.sin(simClock * 3.8));
            }
          });
        }
        const veinObj = namedParts['Pampiniform_Venous_Plexus'];
        if (veinObj) {
          const baseS = baseScales['Pampiniform_Venous_Plexus'] || new THREE.Vector3(1, 1, 1);
          veinObj.rotation.y = twistRad * 0.85;
          const engorge = 1.0 + congFrac * 0.24;
          veinObj.scale.set(baseS.x * engorge, baseS.y * (1 - twistFrac * 0.08), baseS.z * engorge);
        }

        if (pmTwistArrow) {
          pmTwistArrow.group.visible = torsionAngleDeg >= 90;
          pmTwistArrow.material.color.copy(torsionAngleDeg >= 360 ? colAlert : colAmber);
          pmTwistArrow.material.emissive.copy(torsionAngleDeg >= 360 ? colAlert : colAmber);
          pmTwistArrow.material.opacity = 0.34 + twistFrac * 0.58;
        }
      } else if (s.organ === 'pelvis_female') {
        // =====================================================================
        // Female Pelvis: Luteal Neo-Vascularity, Capsule Rupture & Douglas Pouch Blood Pool
        // =====================================================================
        const { lutealVascularityPct, bleedingRateMlPerHr, hemoperitoneumMl, isRuptured } =
          s.pelvisFemaleOut;
        const vascFrac = Math.min(1, Math.max(0, lutealVascularityPct / 100));
        const bleedFrac = Math.min(1, Math.max(0, bleedingRateMlPerHr / 290));
        const poolFrac = Math.min(1, Math.max(0, hemoperitoneumMl / 1500));

        // 1. Corpus_Luteum_Body & Luteal_Capillary_Ring swell gently during luteal peak (Days 18-26)
        const lutObj = namedParts['Corpus_Luteum_Body'];
        if (lutObj) {
          const baseS = baseScales['Corpus_Luteum_Body'] || new THREE.Vector3(1, 1, 1);
          const sc = 0.62 + vascFrac * 0.44;
          lutObj.scale.set(baseS.x * sc, baseS.y * sc, baseS.z * sc);
        }
        const capObj = namedParts['Luteal_Capillary_Ring'];
        if (capObj) {
          const baseS = baseScales['Luteal_Capillary_Ring'] || new THREE.Vector3(1, 1, 1);
          const sc = 0.64 + vascFrac * 0.42;
          capObj.scale.set(baseS.x * sc, baseS.y * sc, baseS.z * sc);
          capObj.traverse((c) => {
            const mesh = c as THREE.Mesh;
            if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) {
              mesh.material.emissive.copy(colAlert);
              mesh.material.emissiveIntensity =
                vascFrac * 0.16 + (isRuptured ? 0.24 + Math.sin(simClock * 5.0) * 0.1 : 0);
            }
          });
        }

        // 2. Rupture_Fissure_Clot appears & pulses when rupture threshold is crossed
        const clotObj = namedParts['Rupture_Fissure_Clot'];
        if (clotObj) {
          const baseS = baseScales['Rupture_Fissure_Clot'] || new THREE.Vector3(1, 1, 1);
          clotObj.visible = isRuptured || hemoperitoneumMl > 20;
          if (clotObj.visible) {
            const sc = 0.35 + bleedFrac * 0.75 + Math.sin(simClock * 4.8) * 0.04 * bleedFrac;
            clotObj.scale.set(baseS.x * sc, baseS.y * sc, baseS.z * sc);
          }
        }

        // 3. Douglas_Pouch_Hemoperitoneum rises smoothly in Y & spreads in X/Z as blood accumulates (0..1600 mL)
        const poolObj = namedParts['Douglas_Pouch_Hemoperitoneum'];
        if (poolObj) {
          const baseP = basePositions['Douglas_Pouch_Hemoperitoneum'] || new THREE.Vector3();
          const baseS = baseScales['Douglas_Pouch_Hemoperitoneum'] || new THREE.Vector3(1, 1, 1);
          poolObj.visible = hemoperitoneumMl > 15;
          if (poolObj.visible) {
            const scY = 0.18 + Math.pow(poolFrac, 0.72) * 1.38;
            const scXZ = 0.48 + Math.pow(poolFrac, 0.65) * 0.62;
            poolObj.scale.set(baseS.x * scXZ, baseS.y * scY, baseS.z * scXZ);
            poolObj.position.set(baseP.x, baseP.y + (scY - 1.0) * 0.12, baseP.z);
          }
        }

        // 4. Active bleeding droplets cascading from ruptured luteum into Pouch of Douglas
        const activeBleed = !isRuptured
          ? 0
          : Math.max(3, Math.round(bleedFrac * pfBleedDrops.length));
        const dropSpeed = 0.42 + bleedFrac * 1.15;
        pfBleedDrops.forEach((d) => {
          d.mesh.visible = d.idx < activeBleed;
          if (!d.mesh.visible) return;
          if (!s.paused) {
            d.t = clamp01(d.t + dt * d.speed * dropSpeed);
          }
          pfBleedCurve.getPointAt(d.t, d.mesh.position);
        });

        if (pfBleedArrow) {
          pfBleedArrow.group.visible = isRuptured || s.guidedStep === 2;
          pfBleedArrow.material.opacity = isRuptured ? 0.42 + bleedFrac * 0.5 : 0.25;
        }
      }

      // Smoothly update on-demand lightweight 3D prop (e.g., fishbone_bolus inside airway)
      if (s.organ === 'airway' && s.activeProp?.propId === 'fishbone_bolus') {
        const spec = s.activeProp.spec ?? propSpecRef.current;
        if (spec) {
          const propMode = s.activeProp.mode;
          const p = clamp01(s.activeProp.progress);
          const meshNames = ['Prop_Fishbone', 'Prop_FoodBolus', 'Prop_DangerZone'] as const;
          for (const name of meshNames) {
            const mesh = propMeshesRef.current[name];
            if (!mesh) continue;
            const track = spec.meshes[name]?.animations[propMode];
            if (!track) continue;
            const st = track.start;
            const en = track.end;
            mesh.position.set(
              st.position[0] + (en.position[0] - st.position[0]) * p,
              st.position[1] + (en.position[1] - st.position[1]) * p,
              st.position[2] + (en.position[2] - st.position[2]) * p
            );
            mesh.rotation.set(
              st.rotation[0] + (en.rotation[0] - st.rotation[0]) * p,
              st.rotation[1] + (en.rotation[1] - st.rotation[1]) * p,
              st.rotation[2] + (en.rotation[2] - st.rotation[2]) * p
            );
            mesh.scale.set(
              st.scale[0] + (en.scale[0] - st.scale[0]) * p,
              st.scale[1] + (en.scale[1] - st.scale[1]) * p,
              st.scale[2] + (en.scale[2] - st.scale[2]) * p
            );
            let targetOpacity = st.opacity + (en.opacity - st.opacity) * p;
            if (
              name === 'Prop_DangerZone' &&
              propMode === 'wrong' &&
              p >= 0.95 &&
              !s.paused &&
              track.pulseAmplitude
            ) {
              const freq = track.pulseFrequencyHz ?? 1.2;
              targetOpacity = clamp01(
                targetOpacity + Math.sin(simClock * Math.PI * 2 * freq) * track.pulseAmplitude
              );
            }
            const shouldShow =
              (st.visible || en.visible) &&
              !(p <= 0 && !st.visible) &&
              !(p >= 1 && !en.visible) &&
              targetOpacity > 0.005;
            mesh.visible = shouldShow;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const mat of mats) {
              if (mat instanceof THREE.MeshStandardMaterial) {
                mat.opacity = targetOpacity;
              }
            }
          }
        }
      }

      // Smoothly lerp camera & OrbitControls target during Guided Demo step transitions
      if (camTransitioning) {
        const lerpAlpha = 1 - Math.exp(-Math.max(0.001, dt) * 4.8);
        camera.position.lerp(camGoalPos, lerpAlpha);
        controls.target.lerp(camGoalTarget, lerpAlpha);
        if (
          camera.position.distanceTo(camGoalPos) < 0.015 &&
          controls.target.distanceTo(camGoalTarget) < 0.015
        ) {
          camera.position.copy(camGoalPos);
          controls.target.copy(camGoalTarget);
          camTransitioning = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected 2D callout coordinates ~20 times/sec; transform by organPivot.matrixWorld so tilted stomach labels track cleanly!
      if (s.showLabels && now - lastCalloutSync > 48) {
        lastCalloutSync = now;
        organPivot.updateMatrixWorld();
        const rectW = renderer.domElement.clientWidth;
        const rectH = renderer.domElement.clientHeight;
        const anchors =
          s.organ === 'alveolus'
            ? ALVEOLUS_ANCHORS
            : s.organ === 'nephron'
              ? NEPHRON_ANCHORS
              : s.organ === 'stomach'
                ? STOMACH_ANCHORS
                : s.organ === 'heart'
                  ? HEART_ANCHORS
                  : s.organ === 'skin'
                    ? SKIN_ANCHORS
                    : s.organ === 'ear'
                      ? EAR_ANCHORS
                      : s.organ === 'eye'
                        ? EYE_ANCHORS
                        : s.organ === 'liver'
                          ? LIVER_ANCHORS
                          : s.organ === 'brain'
                            ? BRAIN_ANCHORS
                          : s.organ === 'immune'
                            ? IMMUNE_ANCHORS
                            : s.organ === 'airway'
                              ? AIRWAY_ANCHORS
                            : s.organ === 'vein'
                              ? VEIN_ANCHORS
                              : s.organ === 'spine'
                                ? SPINE_ANCHORS
                                : s.organ === 'thyroid'
                                  ? THYROID_ANCHORS
                                  : s.organ === 'tooth'
                                    ? TOOTH_ANCHORS
                                  : s.organ === 'gallbladder'
                                    ? GALLBLADDER_ANCHORS
                                  : s.organ === 'pancreas'
                                    ? PANCREAS_ANCHORS
                                  : s.organ === 'knee'
                                    ? KNEE_ANCHORS
                                  : s.organ === 'colon'
                                    ? COLON_ANCHORS
                                  : s.organ === 'sinus'
                                    ? SINUS_ANCHORS
                                  : s.organ === 'bladder'
                                    ? BLADDER_ANCHORS
                                  : s.organ === 'bone'
                                    ? BONE_ANCHORS
                                  : s.organ === 'muscle'
                                    ? MUSCLE_ANCHORS
                                  : s.organ === 'tumor'
                                    ? TUMOR_ANCHORS
                                  : s.organ === 'pelvis_male'
                                    ? PELVIS_MALE_ANCHORS
                                    : PELVIS_FEMALE_ANCHORS;
        const next: ProjectedCallout[] = [];
        for (const [key, coords] of Object.entries(anchors)) {
          tmpVec.set(coords[0], coords[1], coords[2]).applyMatrix4(organPivot.matrixWorld);
          tmpVec.project(camera);
          const visible =
            tmpVec.z < 1 &&
            tmpVec.x > -0.92 &&
            tmpVec.x < 0.92 &&
            tmpVec.y > -0.88 &&
            tmpVec.y < 0.88;
          next.push({
            key,
            label: s.calloutLabels[key] || key,
            x: (tmpVec.x * 0.5 + 0.5) * rectW,
            y: (-tmpVec.y * 0.5 + 0.5) * rectH,
            visible,
          });
        }
        setCallouts(next);
      }
    };

    animId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      organPivotRef.current = null;
      propRootRef.current = null;
      propMeshesRef.current = {};
      propSpecRef.current = null;
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onUserOrbitStart);
      controls.dispose();
      // Recursively free GLB scene meshes, textures, and procedural geometries/materials
      disposeObject3D(scene);
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => disposeMaterial(m));
      envRenderTarget.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [organ, modelVersion]);

  // On-demand lightweight 3D prop loader (ONLY mounts fishbone_bolus.glb inside airway when active)
  const activePropId = activeProp?.propId ?? null;
  useEffect(() => {
    const cleanupProp = () => {
      propMeshesRef.current = {};
      propSpecRef.current = null;
      if (propRootRef.current) {
        if (propRootRef.current.parent) {
          propRootRef.current.parent.remove(propRootRef.current);
        }
        disposeObject3D(propRootRef.current);
        propRootRef.current = null;
      }
    };

    if (organ !== 'airway' || activePropId !== 'fishbone_bolus') {
      cleanupProp();
      return;
    }

    let cancelled = false;

    const mountProp = async () => {
      const spec =
        stateRef.current.activeProp?.spec ??
        (await import('../data/storyboards')).FISHBONE_PROP_SPEC;
      if (cancelled || !organPivotRef.current) return;
      propSpecRef.current = spec;

      const propLoader = new GLTFLoader();
      const propUrl = `${spec.runtimeUrl}?v=${modelVersion}`;

      propLoader.load(
        propUrl,
        (gltf) => {
          if (cancelled || !organPivotRef.current) {
            disposeObject3D(gltf.scene);
            return;
          }
          cleanupProp();
          propSpecRef.current = spec;

          const root = gltf.scene;
          const [rx, ry, rz] = spec.attachment.rootPosition;
          const [rotX, rotY, rotZ] = spec.attachment.rootRotation;
          const [sx, sy, sz] = spec.attachment.rootScale;
          root.position.set(rx, ry, rz);
          root.rotation.set(rotX, rotY, rotZ);
          root.scale.set(sx, sy, sz);

          const meshes: Partial<
            Record<'Prop_Fishbone' | 'Prop_FoodBolus' | 'Prop_DangerZone', THREE.Mesh>
          > = {};

          root.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              if (
                mesh.name === 'Prop_Fishbone' ||
                mesh.name === 'Prop_FoodBolus' ||
                mesh.name === 'Prop_DangerZone'
              ) {
                meshes[mesh.name] = mesh;
              }
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  m.side = THREE.DoubleSide;
                  m.envMapIntensity = 0.65;
                  if (mesh.name === 'Prop_FoodBolus' || mesh.name === 'Prop_DangerZone') {
                    m.transparent = true;
                    m.depthWrite = false;
                  }
                }
              });
            }
          });

          propMeshesRef.current = meshes;
          propRootRef.current = root;
          organPivotRef.current.add(root);
          resetViewRef.current?.();
        },
        undefined,
        (err) => {
          if (!cancelled) {
            console.error(`3D Prop load error (${propUrl})`, err);
          }
        }
      );
    };

    mountProp();

    return () => {
      cancelled = true;
      cleanupProp();
    };
  }, [organ, modelVersion, activePropId]);

  const organCopy = t.organs[organ];
  const activeStateCopy =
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
                            : organ === 'tooth'
                              ? t.toothStates[toothOut.stateId]
                            : organ === 'gallbladder'
                              ? t.gallbladderStates[gallbladderOut.stateId]
                            : organ === 'tumor'
                              ? t.tumorStates[tumorOut.stateId]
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
                            : organ === 'tooth'
                              ? toothOut.severity
                            : organ === 'gallbladder'
                              ? gallbladderOut.severity
                            : organ === 'tumor'
                              ? tumorOut.severity
                            : organ === 'pelvis_male'
                              ? pelvisMaleOut.severity
                              : pelvisFemaleOut.severity;

  const focusedKeys = STEP_FOCUSED_CALLOUTS[organ][Math.max(0, Math.min(4, guidedStep))] || [];
  const activeStepTitle =
    guidedStep < organCopy.steps.length
      ? `${organCopy.steps[guidedStep].step} · ${organCopy.steps[guidedStep].title}`
      : `05 · ${t.alveolusFlow.outcomeTitle}`;

  return (
    <section
      className={`viewport-column ${storyboardFooterSlot ? 'has-storyboard-hud' : ''}`}
      aria-label={organCopy.title}
    >
      {presetOriginBanner && (
        <div className="preset-origin-banner" role="status" aria-live="polite">
          <div className="preset-origin-text">
            <Compass size={13} style={{ color: 'var(--accent-pine)', flexShrink: 0 }} />
            <span>
              {lang === 'zh'
                ? `已按「${presetOriginBanner.labelZh}」载入失衡参考态 · 可随时调节滑块或恢复稳态`
                : `Loaded reference state for "${presetOriginBanner.labelEn}" · Adjust sliders or reset anytime`}
            </span>
          </div>
          <div className="preset-origin-actions">
            {onResetFromBanner && (
              <button
                type="button"
                className="preset-origin-reset-btn"
                onClick={onResetFromBanner}
              >
                <RotateCcw size={11} />
                <span>{lang === 'zh' ? '恢复稳态' : 'Reset'}</span>
              </button>
            )}
            {onDismissPresetBanner && (
              <button
                type="button"
                className="preset-origin-close-btn"
                onClick={onDismissPresetBanner}
                aria-label={lang === 'zh' ? '关闭来源提示' : 'Dismiss banner'}
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="viewport-canvas-wrap">
        <div className="viewport-overlay-header">
          <h2 className="organ-heading">{organCopy.title}</h2>
          <div className="unit-tag">{organCopy.unitTag}</div>
          <p className="organ-sub">{organCopy.subtitle}</p>
          <div className="guided-focus-chip" style={{ marginTop: 7, pointerEvents: 'none' }}>
            <span>●</span>
            <span>{activeStepTitle}</span>
          </div>
        </div>

        <div className="viewport-toolbar">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowLabels((v) => !v)}
            title={t.toggleLabels}
            style={{
              background: showLabels ? 'var(--accent-pine-soft)' : undefined,
              borderColor: showLabels ? 'var(--accent-pine)' : undefined,
            }}
          >
            <Tag size={13} />
            <span>{t.toggleLabels}</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setPaused((v) => !v)}
            title={t.toggleMotion}
            aria-label={t.toggleMotion}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={handleCopySceneLink}
            title={lang === 'zh' ? '复制当前场景链接' : 'Copy scene link'}
            aria-label={lang === 'zh' ? '复制当前场景链接' : 'Copy scene link'}
            style={
              linkCopied
                ? {
                    background: 'var(--accent-pine-soft)',
                    borderColor: 'var(--accent-pine)',
                    color: 'var(--accent-pine)',
                  }
                : undefined
            }
          >
            {linkCopied ? <Check size={13} /> : <Link2 size={13} />}
            {linkCopied && (
              <span style={{ fontSize: 11.5 }}>{lang === 'zh' ? '链接已复制' : 'Copied'}</span>
            )}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => resetViewRef.current?.()}
            title="Reset camera"
            aria-label="Reset camera"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
        {isLoadingModel && !loadError && (
          <div className="viewport-loading-overlay" role="status" aria-live="polite">
            <div className="viewport-loading-card">
              <div className="viewport-loading-label">
                <span>
                  {lang === 'zh'
                    ? `正在载入 ${organCopy.shortName} 3D 剖面`
                    : `Loading ${organCopy.shortName} 3D Section`}
                </span>
                {loadProgressPct !== null && (
                  <span className="viewport-loading-pct">{loadProgressPct}%</span>
                )}
              </div>
              <div className="viewport-loading-track">
                <div
                  className={`viewport-loading-fill ${
                    loadProgressPct === null ? 'indeterminate' : ''
                  }`}
                  style={
                    loadProgressPct !== null ? { width: `${Math.max(8, loadProgressPct)}%` } : undefined
                  }
                />
              </div>
            </div>
          </div>
        )}
        {loadError && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--arterial)',
              fontSize: 13,
            }}
          >
            {loadError}
          </div>
        )}

        {showLabels && (
          <div className="callout-layer">
            {callouts.map((c) => {
              const isFocused = focusedKeys.includes(c.key);
              const isDimmed = focusedKeys.length > 0 && !isFocused;
              return (
                <div
                  key={c.key}
                  className={`callout-badge ${isFocused ? 'focused' : ''} ${isDimmed ? 'dimmed' : ''}`}
                  style={{
                    left: `${c.x}px`,
                    top: `${c.y}px`,
                    opacity: c.visible ? 1 : 0,
                  }}
                >
                  <span className="callout-dot" />
                  <span>{c.label}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="viewport-footer-bar">
          <div className="legend-pill-group">
            {organCopy.legendItems.map((item) => (
              <span key={item.key} className="legend-item">
                <span className="legend-swatch" style={{ background: item.color }} />
                {item.label}
              </span>
            ))}
          </div>

          <div className="viewport-footer-right">
            <ScaleBarBadge organ={organ} lang={lang} />
            <span className={`severity-badge ${severity}`}>
              <span>●</span>
              <span>{activeStateCopy.badge}</span>
            </span>
          </div>
        </div>

        <div
          className={`viewport-fade-curtain ${viewportTransitioning ? 'active' : ''}`}
          aria-hidden="true"
        />
      </div>

      {storyboardFooterSlot}
    </section>
  );
};
