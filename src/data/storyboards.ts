/**
 * Lazy-loaded Life Chains (6 cross-organ scenarios), Myth Labs (10 everyday myths),
 * and Fishbone 3D Prop animation specification.
 *
 * IMPORTANT: Uses type-only imports (zero runtime imports) so scripts/verify_engines.mjs
 * can transpile and import this module directly in Node without bundling.
 */
import type { OrganId } from '../i18n/translations';

export interface BilingualText {
  zh: string;
  en: string;
}

export type StoryboardParamMap = Record<string, number | string | boolean>;

export interface ExpectedMetricSpec {
  key: string;
  direction: 'up' | 'down';
  label: BilingualText;
}

export interface LifeChainScene {
  organId: OrganId;
  /** 1-based step number (1..5) */
  step: number;
  sceneTitle: BilingualText;
  organLabel: BilingualText;
  fromParams: StoryboardParamMap;
  toParams: StoryboardParamMap;
  expectedMetric: ExpectedMetricSpec;
  caption: BilingualText;
  transitionToNext: BilingualText | null;
}

export interface LifeChain {
  id: string;
  title: BilingualText;
  subtitle: BilingualText;
  tag: BilingualText;
  durationLabel: BilingualText;
  redFlag: BilingualText;
  scenes: LifeChainScene[];
}

export type MythPropId = 'fishbone_bolus';
export type MythStance = 'wrong' | 'right';

export interface MythLabScene {
  /** 1-based step number (1..5) */
  step: number;
  label: BilingualText;
  fromParams: StoryboardParamMap;
  toParams: StoryboardParamMap;
  expectedMetric: ExpectedMetricSpec;
  caption: BilingualText;
}

export interface MythLab {
  id: string;
  organId: OrganId;
  propId: MythPropId | null;
  mythClaim: BilingualText;
  organLabel: BilingualText;
  category: BilingualText;
  whyIntuitionTricks: BilingualText;
  verdict: BilingualText;
  redFlag: BilingualText;
  wrong: MythLabScene;
  right: MythLabScene;
}

export interface PropKeyframe {
  t: number;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  visible: boolean;
}

export interface PropAnimationTrack {
  description: string;
  start: PropKeyframe;
  end: PropKeyframe;
  pulseAmplitude?: number;
  pulseFrequencyHz?: number;
}

export interface PropMeshMaterialSpec {
  name: string;
  hex: string;
  emissionHex?: string;
  emissionStrength?: number;
  roughness: number;
  transparent: boolean;
  opacity: number;
}

export interface PropMeshSpec {
  role: string;
  pivot: string;
  vertexCount: number;
  triangleCount: number;
  material: PropMeshMaterialSpec;
  restPosition: [number, number, number];
  restRotation: [number, number, number];
  restScale: [number, number, number];
  restOpacity: number;
  restVisible: boolean;
  animations: {
    wrong: PropAnimationTrack;
    right: PropAnimationTrack;
  };
}

export interface PropCameraFocusPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export interface FishbonePropSpec {
  propId: 'fishbone_bolus';
  targetOrgan: 'airway';
  glbPath: string;
  runtimeUrl: string;
  builderScript: string;
  glbSizeBytes: number;
  glbSizeKB: number;
  glbMagic: string;
  exportYup: boolean;
  totalVertices: number;
  totalTriangles: number;
  attachment: {
    parent: string;
    rootPosition: [number, number, number];
    rootRotation: [number, number, number];
    rootScale: [number, number, number];
    coordinateConvention: string;
    airwayCompatibilityNote: string;
  };
  cameraFocus: {
    front: PropCameraFocusPreset;
    oblique35: PropCameraFocusPreset;
    wrongImpactCloseUp: PropCameraFocusPreset;
  };
  meshes: Record<'Prop_Fishbone' | 'Prop_FoodBolus' | 'Prop_DangerZone', PropMeshSpec>;
  auditRenders: {
    directory: string;
    files: string[];
  };
}

export const LIFE_CHAINS: LifeChain[] = [
  {
    "id": "late-night-feast",
    "title": {
      "zh": "重油宵夜 + 吃完躺平",
      "en": "Heavy Late-Night Meal + Lying Flat"
    },
    "subtitle": {
      "zh": "从反酸烧心到胆胰高压，一顿深夜大餐如何推倒四座消化多米诺",
      "en": "How a greasy midnight meal and lying flat topple four digestive dominoes from reflux to biliary-pancreatic pressure"
    },
    "tag": {
      "zh": "消化连锁",
      "en": "Digestive"
    },
    "durationLabel": {
      "zh": "4 幕连锁",
      "en": "4 Scenes"
    },
    "redFlag": {
      "zh": "若突发持续剧烈上腹或右上腹绞痛、向腰背部放射、伴频繁呕吐、高热寒战、皮肤巩膜黄染或呕血黑便，须立即前往急诊评估，切勿自行硬扛或盲目服用止痛药掩盖症状。",
      "en": "Seek immediate emergency evaluation for sudden severe upper or right-upper abdominal pain radiating to the back, persistent vomiting, high fever with chills, jaundice, or vomiting blood/black stools—do not wait it out or mask pain."
    },
    "scenes": [
      {
        "organId": "stomach",
        "step": 3,
        "sceneTitle": {
          "zh": "饱餐平躺击穿贲门抗反流屏障",
          "en": "Lying Flat Breaches the LES Anti-Reflux Barrier"
        },
        "organLabel": {
          "zh": "胃黏膜",
          "en": "Stomach"
        },
        "fromParams": {
          "acidLoad": 4,
          "lesTone": 20,
          "posture": "upright"
        },
        "toParams": {
          "acidLoad": 7.4,
          "lesTone": 9,
          "posture": "flat_right"
        },
        "expectedMetric": {
          "key": "refluxRiskPct",
          "direction": "up",
          "label": {
            "zh": "胃酸反流风险",
            "en": "Acid Reflux Risk"
          }
        },
        "caption": {
          "zh": "重油食物延缓胃排空并降低下食管括约肌（LES）静息张力；吃完立刻平躺或右侧卧会让强酸池直接浸没贲门，使重力抗反流防线迅速失守。",
          "en": "High-fat meals delay gastric emptying and lower resting lower esophageal sphincter (LES) pressure. Lying flat or on the right side immerses the cardia directly in the gastric acid pool, neutralizing gravity protection."
        },
        "transitionToNext": {
          "zh": "满载油脂的食糜紧接着涌入十二指肠，触发强烈的缩胆囊素（CCK）信号，迫使久未排空的胆囊骤然发力。",
          "en": "Fat-rich chyme soon enters the duodenum, triggering an intense cholecystokinin (CCK) surge that forces an over-concentrated gallbladder to contract sharply."
        }
      },
      {
        "organId": "gallbladder",
        "step": 3,
        "sceneTitle": {
          "zh": "高脂信号猛推浓缩胆囊痉挛",
          "en": "Greasy Meal Triggers Biliary Colic Spasm"
        },
        "organLabel": {
          "zh": "胆囊",
          "en": "Gallbladder"
        },
        "fromParams": {
          "fastingHours": 6,
          "mealFatGrams": 18,
          "stoneBurdenPct": 18
        },
        "toParams": {
          "fastingHours": 14,
          "mealFatGrams": 64,
          "stoneBurdenPct": 72
        },
        "expectedMetric": {
          "key": "intraluminalPressureMmHg",
          "direction": "up",
          "label": {
            "zh": "胆囊腔内压",
            "en": "Gallbladder Pressure"
          }
        },
        "caption": {
          "zh": "长时间未进食使胆汁被过度浓缩、胆固醇析出淤积；深夜重油引发剧烈 CCK 收缩，一旦胆泥或结石卡入狭窄的胆囊颈管，囊壁等容痉挛会让腔内压飙升。",
          "en": "Prolonged fasting hyper-concentrates bile past cholesterol solubility. When a greasy meal triggers forceful CCK contraction against sludge or stones wedged in the cystic neck, intraluminal pressure spikes rapidly."
        },
        "transitionToNext": {
          "zh": "胆总管与主胰管在十二指肠乳头（Vater 壶腹）汇合共用出口，胆道高压或括约肌痉挛会立刻顶高上游胰管压力。",
          "en": "Because the common bile duct and main pancreatic duct share the Ampulla of Vater outlet, biliary pressure spikes or Sphincter of Oddi spasm immediately back up into the pancreas."
        }
      },
      {
        "organId": "pancreas",
        "step": 4,
        "sceneTitle": {
          "zh": "共同通道受阻诱发胰酶管内自激活",
          "en": "Ductal Hypertension Ignites Premature Enzyme Activation"
        },
        "organLabel": {
          "zh": "胰腺",
          "en": "Pancreas"
        },
        "fromParams": {
          "mealGlycemicLoad": 42,
          "bingeFatAlcoholPct": 12
        },
        "toParams": {
          "mealGlycemicLoad": 76,
          "bingeFatAlcoholPct": 86
        },
        "expectedMetric": {
          "key": "intraductalPressureMmHg",
          "direction": "up",
          "label": {
            "zh": "主胰管内压",
            "en": "Pancreatic Duct Pressure"
          }
        },
        "caption": {
          "zh": "高脂暴食叠加酒精既猛推腺泡分泌大量消化酶，又易诱发 Oddi 括约肌痉挛；当主胰管内压越过安全阈值，原本失活的胰蛋白酶原会在腺体内提前自激活并引发自我消化风险。",
          "en": "Heavy fat and alcohol simultaneously drive acinar enzyme secretion and provoke Sphincter of Oddi spasm. Once main pancreatic duct pressure exceeds the safety threshold, trypsinogen can prematurely activate inside the gland."
        },
        "transitionToNext": {
          "zh": "伴随宵夜下肚的酒精与代谢底物随后沿门静脉汇入肝小叶，把最后一棒氧化压力压向肝细胞中央 3 带。",
          "en": "Ethanol and lipid substrates absorbed from the meal travel via the portal vein directly into hepatic lobules, shifting oxidative stress onto Zone 3 hepatocytes."
        }
      },
      {
        "organId": "liver",
        "step": 3,
        "sceneTitle": {
          "zh": "深夜饮酒叠加空腹消耗肝内抗氧化护盾",
          "en": "Late-Night Ethanol Depletes Hepatic GSH Reserves"
        },
        "organLabel": {
          "zh": "肝小叶",
          "en": "Liver"
        },
        "fromParams": {
          "alcoholUnits": 0,
          "fastingHours": 4
        },
        "toParams": {
          "alcoholUnits": 6,
          "fastingHours": 16
        },
        "expectedMetric": {
          "key": "gshReservePct",
          "direction": "down",
          "label": {
            "zh": "谷胱甘肽储备",
            "en": "Glutathione (GSH) Reserve"
          }
        },
        "caption": {
          "zh": "空腹间隔拉长会先削薄肝内谷胱甘肽（GSH）基线储备，深夜饮酒又进一步激活肝小叶中央 3 带氧化代谢并加速乙醛累积，令肝细胞解毒缓冲空间明显缩水。",
          "en": "Long gaps without balanced nutrition erode baseline hepatic glutathione (GSH), while late-night alcohol drives acetaldehyde buildup and Zone 3 oxidative drain, shrinking the liver's detoxification margin."
        },
        "transitionToNext": null
      }
    ]
  },
  {
    "id": "all-nighter-desk",
    "title": {
      "zh": "熬夜高盐外卖 + 久坐 8 小时",
      "en": "All-Nighter Salty Takeout + 8h Sitting"
    },
    "subtitle": {
      "zh": "静止的小腿、塌陷的腰椎、紧绷的冠脉与暗室瞳孔——通宵赶工的全身连锁账单",
      "en": "Motionless calves, compressed discs, strained coronaries, and dark-room pupils—the full physiological bill of an all-nighter"
    },
    "tag": {
      "zh": "熬夜久坐",
      "en": "Sedentary"
    },
    "durationLabel": {
      "zh": "4 幕连锁",
      "en": "4 Scenes"
    },
    "redFlag": {
      "zh": "若出现单侧小腿突发明显肿胀压痛、胸痛胸闷或突发呼吸困难、下肢放射痛伴排尿排便异常，或暗室后突发剧烈眼胀头痛伴视物虹视，须立即就医评估；怀疑下肢深静脉血栓时切忌用力按摩或热敷小腿。",
      "en": "Seek urgent medical care for sudden unilateral calf swelling/tenderness, chest tightness or shortness of breath, radiating leg pain with bladder/bowel changes, or acute eye pain with halos in dim light. Never forcefully massage or heat a suspected DVT calf."
    },
    "scenes": [
      {
        "organId": "vein",
        "step": 3,
        "sceneTitle": {
          "zh": "小腿肌泵停摆引发深静脉瓣膜窦淤血",
          "en": "Idle Calf Pump Triggers Valve-Sinus Venous Stasis"
        },
        "organLabel": {
          "zh": "下肢深静脉",
          "en": "Deep Vein"
        },
        "fromParams": {
          "sittingHours": 0.5,
          "anklePumpPerHr": 25
        },
        "toParams": {
          "sittingHours": 8,
          "anklePumpPerHr": 0
        },
        "expectedMetric": {
          "key": "thrombusOcclusionPct",
          "direction": "up",
          "label": {
            "zh": "瓣膜窦血栓占比",
            "en": "Thrombus Occlusion"
          }
        },
        "caption": {
          "zh": "连续 8 小时不动会关停“第二心脏”小腿肌泵，下肢深静脉承受接近完整的静水压柱；血流骤缓使瓣膜窦陷入局部缺氧，纤维蛋白与红细胞更容易在死水区聚集成栓。",
          "en": "Eight motionless hours shut down the calf skeletal-muscle pump, exposing deep leg veins to the full hydrostatic column. Sluggish blood pools inside hypoxic valve sinuses, accelerating thrombus formation."
        },
        "transitionToNext": {
          "zh": "下肢纹丝不动的同时，久坐者的骨盆不自觉后倾塌腰，把持续剪切与压缩负荷直接压在 L4–L5 椎间盘上。",
          "en": "While the legs stay immobile, pelvic posterior tilt flattens the lumbar curve and shifts sustained compressive shear onto the L4–L5 intervertebral disc."
        }
      },
      {
        "organId": "spine",
        "step": 3,
        "sceneTitle": {
          "zh": "持续塌腰前屈掐断椎间盘“海绵营养”",
          "en": "Static Slouching Starves Disc Sponge Nutrition"
        },
        "organLabel": {
          "zh": "腰椎间盘",
          "en": "Lumbar Spine"
        },
        "fromParams": {
          "lumbarFlexionDeg": 0,
          "loadAndHoldKg": 0,
          "hipHingeAndBreakPct": 80
        },
        "toParams": {
          "lumbarFlexionDeg": 34,
          "loadAndHoldKg": 8,
          "hipHingeAndBreakPct": 10
        },
        "expectedMetric": {
          "key": "spongeNutritionPct",
          "direction": "down",
          "label": {
            "zh": "椎间盘海绵营养",
            "en": "Disc Sponge Nutrition"
          }
        },
        "caption": {
          "zh": "成人椎间盘缺乏直接血供，依靠姿势交替加压与减压的“海绵效应”经软骨终板交换养分；长期前屈久坐不仅推高椎间盘内压、将髓核向后外侧挤出，还让营养扩散效率大幅下降。",
          "en": "Adult intervertebral discs are avascular and rely on cyclic loading and unloading to draw nutrients across cartilaginous endplates. Sustained slumped flexion elevates intradiscal pressure, pushes the nucleus posteriorly, and starves osmotic exchange."
        },
        "transitionToNext": {
          "zh": "熬夜交感神经持续亢奋，叠加高盐重口外卖带来的水钠负荷，正同步推高夜间动脉压与心率。",
          "en": "Sleep deprivation elevates sympathetic drive while high-sodium takeout expands vascular tension, pushing nocturnal heart rate and blood pressure upward together."
        }
      },
      {
        "organId": "heart",
        "step": 3,
        "sceneTitle": {
          "zh": "高盐加熬夜双重挤压冠脉舒张期灌注",
          "en": "Tachycardia & High BP Compress Diastolic Perfusion"
        },
        "organLabel": {
          "zh": "心脏与冠脉",
          "en": "Heart"
        },
        "fromParams": {
          "heartRate": 72,
          "systolicBp": 118,
          "diastolicBp": 76
        },
        "toParams": {
          "heartRate": 132,
          "systolicBp": 154,
          "diastolicBp": 94
        },
        "expectedMetric": {
          "key": "diastolicFractionPct",
          "direction": "down",
          "label": {
            "zh": "舒张期灌注占比",
            "en": "Diastolic Perfusion Share"
          }
        },
        "caption": {
          "zh": "心率与收缩压同时攀升会抬高心肌耗氧量；更重要的是，心率加快主要削减舒张期占比，而左室冠状动脉绝大多数供血恰恰发生在舒张期，供需余量由此被双向夹窄。",
          "en": "Rising heart rate and systolic pressure elevate myocardial oxygen demand via the rate-pressure product. Simultaneously, tachycardia disproportionately shortens diastole—the exact phase when left coronary perfusion occurs."
        },
        "transitionToNext": {
          "zh": "收工后关灯躺下再刷会儿手机，暗环境与交感张力共同放大瞳孔，在眼部上演熬夜的最后一环压力测试。",
          "en": "Scrolling a phone in pitch darkness after finishing work dilates the pupil under sympathetic tone, placing the final mechanical stress test on ocular drainage."
        }
      },
      {
        "organId": "eye",
        "step": 3,
        "sceneTitle": {
          "zh": "关灯看屏令窄房角周边虹膜拥挤升压",
          "en": "Dark-Room Pupil Dilation Crowds Narrow Angles"
        },
        "organLabel": {
          "zh": "眼前房角",
          "en": "Eye Angle"
        },
        "fromParams": {
          "ambientLightPct": 75,
          "angleWidthDeg": 18,
          "aqueousProduction": 1
        },
        "toParams": {
          "ambientLightPct": 5,
          "angleWidthDeg": 18,
          "aqueousProduction": 1.15
        },
        "expectedMetric": {
          "key": "iopMmHg",
          "direction": "up",
          "label": {
            "zh": "眼内压 (IOP)",
            "en": "Intraocular Pressure"
          }
        },
        "caption": {
          "zh": "暗光下瞳孔散大时，周边虹膜会向房角方向折叠堆积；对先天前房角偏窄的人群而言，小梁网房水排出通道会骤然变窄，依戈德曼房水动力学公式引发眼内压迅速上冲。",
          "en": "In dim light, pupillary dilation bunches peripheral iris tissue toward the drainage angle. In anatomically narrow angles, this crowds the trabecular meshwork and drives a steep Goldmann intraocular pressure spike."
        },
        "transitionToNext": null
      }
    ]
  },
  {
    "id": "fever-alcohol-med",
    "title": {
      "zh": "发烧捂汗 + 吃退烧药喝酒",
      "en": "Bundling Up for Fever + Antipyretics with Alcohol"
    },
    "subtitle": {
      "zh": "从鼻窦引流堵塞、厚被困热到肝细胞毒理叠加，常见感冒自救里的三步高危误区",
      "en": "From sinus ostium blockage and trapped heat under blankets to hepatic toxic synergy—three high-risk fever self-care traps"
    },
    "tag": {
      "zh": "发热误区",
      "en": "Fever Traps"
    },
    "durationLabel": {
      "zh": "3 幕连锁",
      "en": "3 Scenes"
    },
    "redFlag": {
      "zh": "若持续高热不退伴意识模糊、抽搐、呼吸急促、颈项强直或剧烈面部肿痛，或怀疑过量叠加含对乙酰氨基酚药物并伴恶心呕吐、右上腹痛，须立即急诊评估，并携带全部已服药盒供医生核对成分。",
      "en": "Seek emergency care immediately for persistent high fever with confusion, seizures, rapid breathing, stiff neck, severe facial swelling, or suspected acetaminophen stacking/overdose with nausea or right-upper abdominal pain—bring all medication packages."
    },
    "scenes": [
      {
        "organId": "sinus",
        "step": 3,
        "sceneTitle": {
          "zh": "感染水肿按半径四次方锁死鼻窦引流口",
          "en": "Mucosal Edema Seals the Narrow Sinus Ostium"
        },
        "organLabel": {
          "zh": "鼻腔与鼻窦",
          "en": "Sinus"
        },
        "fromParams": {
          "allergenIrritantLoad": 15,
          "mucosalDrynessColdPct": 20,
          "salineIrrigationPct": 70
        },
        "toParams": {
          "allergenIrritantLoad": 86,
          "mucosalDrynessColdPct": 74,
          "salineIrrigationPct": 12
        },
        "expectedMetric": {
          "key": "ostiumPatencyPct",
          "direction": "down",
          "label": {
            "zh": "窦口通畅度",
            "en": "Sinus Ostium Patency"
          }
        },
        "caption": {
          "zh": "上呼吸道炎症与干燥刺激令窦口鼻道复合体（OMC）黏膜充血肿胀；按泊肃叶半径四次方定律，直径仅 2–4 mm 的引流口只要轻微水肿，通畅度便骤降并拖慢纤毛摆动。",
          "en": "Viral irritation and dry air swell the ostiomeatal complex mucosa. Because conductance scales with radius to the fourth power, modest swelling abruptly collapses the narrow 2–4 mm drainage ostium and slows ciliary clearance."
        },
        "transitionToNext": {
          "zh": "伴随感染释放的致热原上调下丘脑体温调定点，发冷寒战让人钻进厚被“捂汗”，把皮肤散热通道彻底锁死。",
          "en": "Inflammatory pyrogens reset the hypothalamic thermal set point, and chills often prompt bundling under heavy blankets that seal off cutaneous heat dissipation."
        }
      },
      {
        "organId": "skin",
        "step": 4,
        "sceneTitle": {
          "zh": "厚被高湿微环境让汗液蒸发散热失灵",
          "en": "Trapped High Humidity Disables Evaporative Cooling"
        },
        "organLabel": {
          "zh": "皮肤与体温",
          "en": "Skin & Thermoregulation"
        },
        "fromParams": {
          "setPointC": 37.8,
          "coreTempC": 38.5,
          "ambientTempC": 24,
          "humidityPct": 45
        },
        "toParams": {
          "setPointC": 37.2,
          "coreTempC": 39.6,
          "ambientTempC": 38,
          "humidityPct": 88
        },
        "expectedMetric": {
          "key": "evapEfficiencyPct",
          "direction": "down",
          "label": {
            "zh": "汗液蒸发散热效率",
            "en": "Evaporative Cooling Efficiency"
          }
        },
        "caption": {
          "zh": "真正带走热量的是汗液“蒸发吸热”，而不是把皮肤捂湿；被窝内闷热高湿会压缩空气水蒸气压差，让蒸发冷却效率暴跌、干散热受阻，反而迫使核心体温继续蓄热。",
          "en": "Cooling requires sweat evaporation, not merely being drenched. A hot, saturated blanket microclimate flattens the vapor-pressure gradient, collapsing evaporative cooling efficiency and trapping core heat."
        },
        "transitionToNext": {
          "zh": "为了尽快退热止痛，若同时叠加多种含对乙酰氨基酚的复方感冒药，又在少食状态下饮酒“驱寒”，肝脏代谢通路将迎来致命夹击。",
          "en": "Trying to break the fever faster by stacking acetaminophen-containing cold remedies alongside alcohol while under-eating triggers a severe toxic convergence in the liver."
        }
      },
      {
        "organId": "liver",
        "step": 4,
        "sceneTitle": {
          "zh": "酒精叠药耗空谷胱甘肽引发 NAPQI 溢出",
          "en": "Alcohol + Stacked Acetaminophen Overwhelms GSH"
        },
        "organLabel": {
          "zh": "肝小叶",
          "en": "Liver"
        },
        "fromParams": {
          "alcoholUnits": 0,
          "acetaminophenMg": 500,
          "fastingHours": 4
        },
        "toParams": {
          "alcoholUnits": 4,
          "acetaminophenMg": 4000,
          "fastingHours": 14
        },
        "expectedMetric": {
          "key": "zone3NecrosisRiskPct",
          "direction": "up",
          "label": {
            "zh": "肝 3 带细胞损伤风险",
            "en": "Zone 3 Liver Injury Risk"
          }
        },
        "caption": {
          "zh": "当对乙酰氨基酚摄入超载且遭遇酒精诱导 CYP2E1 酶时，更多药物会被推向有毒中间体 NAPQI；一旦空腹与氧化消耗击穿谷胱甘肽（GSH）护盾，肝小叶中央 3 带细胞将面临急性坏死风险。",
          "en": "Excess acetaminophen combined with ethanol-induced CYP2E1 shunts more drug into toxic NAPQI. Once fasting and oxidative demand exhaust glutathione (GSH), unneutralized NAPQI directly injures pericentral Zone 3 hepatocytes."
        },
        "transitionToNext": null
      }
    ]
  },
  {
    "id": "metabolic-decade",
    "title": {
      "zh": "高糖高嘌呤饮食的连锁负荷",
      "en": "High-Sugar & High-Purine Chain Load"
    },
    "subtitle": {
      "zh": "含糖饮料、重口宵夜与低饮水习惯，如何在胰岛、肾单位、膝关节与膀胱间逐级放大",
      "en": "How sugary drinks, purine-rich meals, and low hydration cascade across the pancreas, nephrons, knee joint, and bladder"
    },
    "tag": {
      "zh": "代谢负荷",
      "en": "Metabolic"
    },
    "durationLabel": {
      "zh": "4 幕连锁",
      "en": "4 Scenes"
    },
    "redFlag": {
      "zh": "若出现极度口渴多尿伴呼吸深快或意识嗜睡、单关节红肿热痛合并高热、剧烈腰腹绞痛向会阴放射，或伴寒战高热及肉眼血尿、排尿困难，须及时前往医院接受规范化验与评估。",
      "en": "Seek prompt medical care for extreme thirst/polyuria with rapid deep breathing or drowsiness, a hot swollen joint with fever, severe flank-to-groin colic, or fever/chills with visible hematuria or inability to void."
    },
    "scenes": [
      {
        "organId": "pancreas",
        "step": 3,
        "sceneTitle": {
          "zh": "高糖负荷与胰岛素抵抗拉高餐后血糖平台",
          "en": "Glycemic Surge Meets Peripheral Insulin Resistance"
        },
        "organLabel": {
          "zh": "胰岛",
          "en": "Pancreas"
        },
        "fromParams": {
          "mealGlycemicLoad": 38,
          "insulinSensitivityPct": 92
        },
        "toParams": {
          "mealGlycemicLoad": 84,
          "insulinSensitivityPct": 30
        },
        "expectedMetric": {
          "key": "peakGlucoseMmolL",
          "direction": "up",
          "label": {
            "zh": "餐后峰值血糖",
            "en": "Peak Postprandial Glucose"
          }
        },
        "caption": {
          "zh": "长期高升糖负荷迫使胰岛 β 细胞反复高强度分泌，外周骨骼肌与肝脏胰岛素敏感性逐渐钝化；即便胰岛素代偿性飙升，餐后血糖仍会冲高并滞留于高位平台。",
          "en": "Chronic high-glycemic loads overwork islet beta cells while blunting peripheral GLUT4 sensitivity. Even with compensatory hyperinsulinemia, postprandial glucose climbs higher and stays elevated far longer."
        },
        "transitionToNext": {
          "zh": "居高不下的血浆葡萄糖随血流涌入肾小球滤过膜，把近端肾小管的重吸收转运体推向过载边缘。",
          "en": "Persistently elevated plasma glucose floods the glomerular filtration barrier, pushing proximal tubule transporters toward saturation."
        }
      },
      {
        "organId": "nephron",
        "step": 3,
        "sceneTitle": {
          "zh": "血糖跨过肾糖阈触发 SGLT2 饱和与渗透性利尿",
          "en": "Renal Threshold Spillover Drives Osmotic Diuresis"
        },
        "organLabel": {
          "zh": "肾单位",
          "en": "Nephron"
        },
        "fromParams": {
          "bloodGlucose": 5.2,
          "glomerularPressure": 55
        },
        "toParams": {
          "bloodGlucose": 15.2,
          "glomerularPressure": 60
        },
        "expectedMetric": {
          "key": "urineGlucoseExcretion",
          "direction": "up",
          "label": {
            "zh": "尿糖漏出速率",
            "en": "Urine Glucose Spillover"
          }
        },
        "caption": {
          "zh": "当血糖突破约 10 mmol/L 肾糖阈，滤过的葡萄糖超出近端小管 SGLT2 最大转运极限（TmG）；漏入终尿的葡萄糖在管腔内拉扯水分，引发渗透性利尿并加重肾小球高滤过压力。",
          "en": "Once plasma glucose crosses the ~10 mmol/L renal threshold, filtered glucose exceeds proximal SGLT2 transport maximum (TmG). Unreabsorbed glucose pulls water into the tubule via osmotic diuresis while straining glomerular filtration."
        },
        "transitionToNext": {
          "zh": "与高糖并行的果糖及高嘌呤摄入会进一步推高血尿酸并竞争肾脏排泄，一旦跨过溶解极限便在关节腔内析出针状结晶。",
          "en": "Coexisting fructose and purine loads elevate serum uric acid while competing for renal excretion, driving urate above its solubility limit inside peripheral joints."
        }
      },
      {
        "organId": "knee",
        "step": 3,
        "sceneTitle": {
          "zh": "血尿酸过饱和在膝关节析出针状结晶与积液",
          "en": "Urate Supersaturation Sparks Crystal Synovitis"
        },
        "organLabel": {
          "zh": "膝关节",
          "en": "Knee Joint"
        },
        "fromParams": {
          "jointLoadIndex": 32,
          "serumUricAcidUmolL": 340,
          "rehabSupportPct": 80
        },
        "toParams": {
          "jointLoadIndex": 52,
          "serumUricAcidUmolL": 580,
          "rehabSupportPct": 32
        },
        "expectedMetric": {
          "key": "synovialEffusionMl",
          "direction": "up",
          "label": {
            "zh": "关节腔积液量",
            "en": "Synovial Effusion Volume"
          }
        },
        "caption": {
          "zh": "当血尿酸高于约 420 μmol/L 生理溶解度阈值，尤其叠加局部偏凉、脱水或机械微损伤时，尿酸钠（MSU）结晶会在滑膜与软骨表面析出，激活 NLRP3 炎症反应并引起关节腔积液骤增。",
          "en": "Above ~420 umol/L—especially with cooling, dehydration, or mechanical micro-stress—monosodium urate (MSU) needles precipitate in the joint, activating NLRP3 inflammation and driving rapid synovial effusion."
        },
        "transitionToNext": {
          "zh": "高溶质排泄负荷向下汇入下尿路，若同时饮水偏少且习惯久憋排尿，膀胱里的结晶与细菌风险便会同步放大。",
          "en": "High solute loads empty into the lower urinary tract, where inadequate fluid intake and prolonged urine holding amplify crystallization and bacterial growth."
        }
      },
      {
        "organId": "bladder",
        "step": 3,
        "sceneTitle": {
          "zh": "低饮水与久憋尿推高结晶过饱和与滞留风险",
          "en": "Low Hydration & Holding Accelerate Crystal Nucleation"
        },
        "organLabel": {
          "zh": "膀胱",
          "en": "Bladder"
        },
        "fromParams": {
          "dailyWaterL": 2.1,
          "holdingHours": 2.5,
          "stoneUtiLoadPct": 10
        },
        "toParams": {
          "dailyWaterL": 0.75,
          "holdingHours": 6,
          "stoneUtiLoadPct": 68
        },
        "expectedMetric": {
          "key": "oxalateSupersatIndex",
          "direction": "up",
          "label": {
            "zh": "尿液结晶过饱和指数",
            "en": "Crystal Supersaturation Index"
          }
        },
        "caption": {
          "zh": "饮水不足使抗利尿激素（ADH）强力浓缩尿液，推高尿渗透压与溶质过饱和度；长时间憋尿同时削弱排尿机械冲刷、增加残余尿量，为微结石聚集与上行感染制造窗口。",
          "en": "Low fluid intake drives ADH-mediated urine concentration past crystal nucleation thresholds. Prolonged holding further weakens voiding washout and raises residual urine, compounding stone and ascending UTI risks."
        },
        "transitionToNext": null
      }
    ]
  },
  {
    "id": "acute-sports-72h",
    "title": {
      "zh": "突发运动拉伤的 72 小时与长期骨骼适应",
      "en": "72h Acute Sports Strain & Long-Term Bone Adaptation"
    },
    "subtitle": {
      "zh": "急性期瞎揉热敷如何放大水肿、拖垮膝关节减震，又为何“彻底躺平不动”反伤骨密度",
      "en": "How early massage/heat worsens muscle edema, overloads knee cartilage, and why prolonged total disuse erodes bone density"
    },
    "tag": {
      "zh": "运动康复",
      "en": "Sports Rehab"
    },
    "durationLabel": {
      "zh": "3 幕连锁",
      "en": "3 Scenes"
    },
    "redFlag": {
      "zh": "若受伤瞬间听到明显“啪”响、关节迅速肿胀畸形、完全无法承重行走、患肢远端麻木发凉，或突发剧烈骨痛疑及骨折，须立即停止活动并前往骨科/急诊影像排查。",
      "en": "Stop immediately and seek orthopedic/ER imaging for an audible pop at injury, rapid joint deformity or severe swelling, inability to bear weight, distal numbness/coldness, or suspected fracture."
    },
    "scenes": [
      {
        "organId": "muscle",
        "step": 4,
        "sceneTitle": {
          "zh": "离心拉伤后过早热敷猛揉成倍放大血肿水肿",
          "en": "Early Heat & Aggressive Massage Amplify Acute Edema"
        },
        "organLabel": {
          "zh": "骨骼肌纤维",
          "en": "Skeletal Muscle"
        },
        "fromParams": {
          "eccentricLoadPct": 45,
          "hydrationElectrolytePct": 86,
          "acuteCareMistakePct": 5
        },
        "toParams": {
          "eccentricLoadPct": 90,
          "hydrationElectrolytePct": 58,
          "acuteCareMistakePct": 88
        },
        "expectedMetric": {
          "key": "edemaIndexPct",
          "direction": "up",
          "label": {
            "zh": "局部渗出与水肿指数",
            "en": "Local Edema Index"
          }
        },
        "caption": {
          "zh": "突发高强度离心收缩会撕裂肌节 Z 线并造成毛细血管微渗血；前 24–48 小时内盲目热敷、涂活血酒大力揉搓，会扩张微血管并冲垮脆弱止血栓，显著加重组织间液渗出并拉长恢复期。",
          "en": "Sudden high-eccentric overload tears sarcomere Z-lines and micro-capillaries. Applying heat or vigorous massage within 24–48 hours vasodilates vessels and disrupts fragile hemostatic plugs, multiplying local edema and delaying recovery."
        },
        "transitionToNext": {
          "zh": "股四头肌与周围肌群因水肿疼痛失去主动吸能与对线控制后，落地和上下楼的机械冲击会直接转嫁给膝关节软骨。",
          "en": "When swollen, painful thigh muscles lose eccentric shock absorption and neuromuscular alignment, impact loads transfer directly onto knee cartilage and menisci."
        }
      },
      {
        "organId": "knee",
        "step": 2,
        "sceneTitle": {
          "zh": "肌肉保护掉线令胫股关节接触应力陡升",
          "en": "Lost Muscular Offload Spikes Joint Contact Stress"
        },
        "organLabel": {
          "zh": "膝关节",
          "en": "Knee Joint"
        },
        "fromParams": {
          "jointLoadIndex": 32,
          "rehabSupportPct": 80
        },
        "toParams": {
          "jointLoadIndex": 88,
          "rehabSupportPct": 22
        },
        "expectedMetric": {
          "key": "contactStressMPa",
          "direction": "up",
          "label": {
            "zh": "胫股关节接触应力",
            "en": "Tibiofemoral Contact Stress"
          }
        },
        "caption": {
          "zh": "健康的股四头肌与本体感觉控制能分担可观的胫股关节剪切与压缩力；缺乏支撑保护时贸然深蹲或硬扛高冲击，会让接触应力跃升至软骨磨损区，诱发半月板过载与机械性滑膜炎。",
          "en": "Strong quadriceps and proprioceptive control offload substantial tibiofemoral shear and compression. Returning to high-impact loads without muscular support pushes contact stress into the cartilage wear zone."
        },
        "transitionToNext": {
          "zh": "不过在急性期度过之后，若因畏痛而长期彻底废用卧床、撤掉一切渐进式负重刺激，骨骼也会按力学适应规律开始流失骨量。",
          "en": "Yet once the acute phase settles, prolonged total immobilization removes the mechanical shear signals bone tissue needs to maintain its architecture."
        }
      },
      {
        "organId": "bone",
        "step": 2,
        "sceneTitle": {
          "zh": "长期废用卸载打破沃尔夫定律骨重塑平衡",
          "en": "Prolonged Unloading Tips Wolff's Law Remodeling Negative"
        },
        "organLabel": {
          "zh": "骨小梁",
          "en": "Trabecular Bone"
        },
        "fromParams": {
          "mechanicalLoadPct": 72,
          "calciumVitDSupplyPct": 86,
          "remodelingImbalancePct": 16
        },
        "toParams": {
          "mechanicalLoadPct": 20,
          "calciumVitDSupplyPct": 46,
          "remodelingImbalancePct": 38
        },
        "expectedMetric": {
          "key": "netRemodelingBalance",
          "direction": "down",
          "label": {
            "zh": "骨重塑净平衡",
            "en": "Net Bone Remodeling Balance"
          }
        },
        "caption": {
          "zh": "依据沃尔夫定律，骨细胞需要适度负重诱发的流体剪切力来抑制硬化蛋白并驱动成骨；长期久卧卸载叠加钙与维生素 D 不足，会使破骨吸收持续压过成骨修复，导致骨小梁变细、抗压强度按密度平方下滑。",
          "en": "Under Wolff's Law, osteocytes require weight-bearing fluid shear to suppress sclerostin and stimulate osteogenesis. Chronic disuse unloading plus low calcium/vitamin D lets osteoclast resorption outpace formation, thinning trabeculae and cutting strength quadratically."
        },
        "transitionToNext": null
      }
    ]
  },
  {
    "id": "golden-window-er",
    "title": {
      "zh": "为什么这 4 种急症一分钟都不能拖",
      "en": "Why These 4 Emergencies Cannot Wait a Minute"
    },
    "subtitle": {
      "zh": "冠脉四次方阻断、颅腔代偿悬崖、声门完全窒息与 6 小时精索缺血——四个非线性崩盘时间窗",
      "en": "Coronary r^4 collapse, intracranial compliance cliff, silent choking, and the 6-hour torsion clock—four nonlinear emergency windows"
    },
    "tag": {
      "zh": "急诊时间窗",
      "en": "ER Windows"
    },
    "durationLabel": {
      "zh": "4 幕连锁",
      "en": "4 Scenes"
    },
    "redFlag": {
      "zh": "压榨性胸痛伴冷汗气促、头部撞击后意识转差或瞳孔不等大、完全无法发声呼吸的异物卡喉，以及青少年/成年男性突发剧烈阴囊睾丸痛，均属最高优先级急症：立即呼叫急救并启动对应现场急救或直奔急诊，切勿等待观察。",
      "en": "Crushing chest pain with diaphoresis, worsening alertness or unequal pupils after head trauma, silent inability to breathe/speak from choking, or sudden severe scrotal pain are top-priority emergencies: call emergency services immediately—never wait and watch."
    },
    "scenes": [
      {
        "organId": "heart",
        "step": 4,
        "sceneTitle": {
          "zh": "冠脉重度闭塞按半径四次方击穿心肌供氧",
          "en": "Critical LAD Stenosis Collapses Myocardial O2 Supply"
        },
        "organLabel": {
          "zh": "冠状动脉",
          "en": "Coronary"
        },
        "fromParams": {
          "heartRate": 72,
          "plaqueStenosisPct": 10,
          "systolicBp": 118,
          "diastolicBp": 76
        },
        "toParams": {
          "heartRate": 112,
          "plaqueStenosisPct": 86,
          "systolicBp": 104,
          "diastolicBp": 64
        },
        "expectedMetric": {
          "key": "supplyDemandRatio",
          "direction": "down",
          "label": {
            "zh": "心肌供需氧比",
            "en": "Myocardial O2 Supply/Demand"
          }
        },
        "caption": {
          "zh": "泊肃叶定律决定血管阻力与半径四次方成反比；斑块破裂形成血栓把管腔压窄过临界点后，冠脉血流储备瞬间断崖式塌陷，心肌在极短时间内便面临不可逆缺血坏死。",
          "en": "By Poiseuille's Law, vascular resistance scales inversely with radius to the fourth power. Once plaque rupture and thrombus narrow the lumen past the critical threshold, coronary flow reserve collapses and myocardial necrosis progresses rapidly."
        },
        "transitionToNext": {
          "zh": "冠脉闭塞是肉眼看不见的血流悬崖，而刚性颅骨内还藏着另一种更具欺骗性的指数崩盘——早期看似清醒，代偿耗尽后瞬间危及生命。",
          "en": "Just as coronary narrowing hides behind a steep resistance cliff, the rigid skull harbors a deceptive exponential compliance cliff where early alertness masks impending catastrophe."
        }
      },
      {
        "organId": "brain",
        "step": 4,
        "sceneTitle": {
          "zh": "颅内脑脊液缓冲耗尽触发指数级颅高压",
          "en": "Exhausted CSF Buffer Unleashes Exponential ICP Spike"
        },
        "organLabel": {
          "zh": "刚性颅腔",
          "en": "Intracranial Vault"
        },
        "fromParams": {
          "hematomaMl": 0,
          "bleedRateMlPerHr": 0,
          "headElevationDeg": 30
        },
        "toParams": {
          "hematomaMl": 78,
          "bleedRateMlPerHr": 28,
          "headElevationDeg": 10
        },
        "expectedMetric": {
          "key": "icpMmHg",
          "direction": "up",
          "label": {
            "zh": "颅内压 (ICP)",
            "en": "Intracranial Pressure"
          }
        },
        "caption": {
          "zh": "根据门罗-凯利定律，硬膜外血肿初期靠挤出脑脊液缓冲制造出“中间清醒期”；一旦代偿容积耗尽，极小的额外出血便会让颅内压垂直跃升，压垮脑灌注压并把脑干推向脑疝。",
          "en": "Under the Monro-Kellie doctrine, CSF displacement initially buffers an expanding epidural hematoma during a deceptive lucid interval. Once that buffer runs out, small added volume drives an exponential ICP surge that crushes cerebral perfusion and risks herniation."
        },
        "transitionToNext": {
          "zh": "颅内压悬崖以分钟至小时计，而一旦异物完全封死声门气道，留给大脑缺氧的容错窗口会瞬间压缩到短短几分钟。",
          "en": "While intracranial decompensation unfolds over minutes to hours, complete glottic foreign-body occlusion shrinks the brain's hypoxia window to just a few minutes."
        }
      },
      {
        "organId": "airway",
        "step": 4,
        "sceneTitle": {
          "zh": "完全性声门卡喉令气道通气归零",
          "en": "Complete Glottic Obstruction Cuts Airflow Near Zero"
        },
        "organLabel": {
          "zh": "咽喉气道",
          "en": "Airway"
        },
        "fromParams": {
          "swallowPhasePct": 10,
          "obstructionPct": 0,
          "intervention": "none",
          "thrustForcePct": 0
        },
        "toParams": {
          "swallowPhasePct": 12,
          "obstructionPct": 88,
          "intervention": "none",
          "thrustForcePct": 0
        },
        "expectedMetric": {
          "key": "airflowPct",
          "direction": "down",
          "label": {
            "zh": "剩余气道通气量",
            "en": "Remaining Airway Airflow"
          }
        },
        "caption": {
          "zh": "异物完全卡死声门时，患者无法吸气发声或有效咳嗽，残余气流迅速跌至谷底；此时喝水或直立拍背反而会把异物楔得更深，必须立即借助海姆立克冲击波义耳定律冲出异物。",
          "en": "Complete glottic impaction eliminates effective coughing and drops airflow near zero. Drinking water or upright back-slapping wedges the bolus deeper—immediate Heimlich abdominal thrusts use Boyle's Law subglottic pressure to expel it."
        },
        "transitionToNext": {
          "zh": "除心、脑、气道之外，泌尿生殖系统同样存在常因害羞忍痛而错失的“6 小时黄金挽救窗”——精索扭转的缺血坏死绝不会自动好转。",
          "en": "Beyond heart, brain, and airway, urologic emergencies carry an equally unforgiving 6-hour ischemia clock that is tragically missed when patients try to wait out the pain."
        }
      },
      {
        "organId": "pelvis_male",
        "step": 4,
        "sceneTitle": {
          "zh": "精索绞窄超过 6 小时令睾丸挽救率断崖下跌",
          "en": "Spermatic Cord Torsion Beyond 6h Crashes Salvage Odds"
        },
        "organLabel": {
          "zh": "精索与睾丸",
          "en": "Spermatic Cord"
        },
        "fromParams": {
          "torsionAngleDeg": 0,
          "elapsedHours": 0,
          "bellClapperLaxity": 20
        },
        "toParams": {
          "torsionAngleDeg": 450,
          "elapsedHours": 10,
          "bellClapperLaxity": 82
        },
        "expectedMetric": {
          "key": "salvageRatePct",
          "direction": "down",
          "label": {
            "zh": "睾丸挽救概率",
            "en": "Testicular Salvage Probability"
          }
        },
        "caption": {
          "zh": "精索旋转超过 360° 后，薄壁静脉最先受压淤血并抬高白膜内压力，继而彻底阻断睾丸动脉血供；发作 6 小时内复位挽救率极高，拖延越过 8–12 小时后不可逆缺血坏死风险陡增。",
          "en": "Once the spermatic cord twists past 360 degrees, thin-walled veins occlude first and compartment swelling chokes off arterial inflow. Salvage probability stays high within 6 hours but falls steeply after 8–12 hours of delay."
        },
        "transitionToNext": null
      }
    ]
  }
];

export const MYTH_LABS: MythLab[] = [
  {
    "id": "fishbone-swallow-rice",
    "organId": "airway",
    "propId": "fishbone_bolus",
    "mythClaim": {
      "zh": "卡鱼刺吞一大口饭团或喝醋就能顺下去？",
      "en": "Can swallowing a ball of rice or drinking vinegar push a fishbone safely down?"
    },
    "organLabel": {
      "zh": "咽喉气道",
      "en": "Pharynx & Airway"
    },
    "category": {
      "zh": "异物急救",
      "en": "Airway Safety"
    },
    "whyIntuitionTricks": {
      "zh": "人直觉把咽喉当成光滑水管，以为靠大团食物的推力或醋的酸度就能把异物冲走或泡软。",
      "en": "Intuition treats the throat like a smooth pipe where a dense bolus can sweep debris away or vinegar can soften bone on contact."
    },
    "verdict": {
      "zh": "吞饭团会把浅表尖刺挤入深层肌壁并加剧梗阻风险，醋液停留数秒根本无法软化鱼骨；立刻停止吞咽进食、保持气道通畅并就医直视或喉镜取出才是安全路径。",
      "en": "Forcing food down drives a sharp bone deeper into soft tissue and worsens obstruction while brief vinegar contact cannot soften bone; stopping all swallowing, keeping the airway clear, and seeking clinical removal under direct vision or laryngoscopy prevents secondary impaction."
    },
    "redFlag": {
      "zh": "若出现呼吸困难、声音嘶哑、吞口水剧痛、胸骨后疼痛或咳血，请立即前往急诊耳鼻喉科处理。",
      "en": "Seek emergency ENT care immediately for breathing difficulty, hoarseness, severe pain when swallowing saliva, chest pain, or coughing blood."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "吞饭团强行下压",
        "en": "Force Down with Rice"
      },
      "fromParams": {
        "swallowPhasePct": 12,
        "obstructionPct": 42,
        "intervention": "none",
        "thrustForcePct": 0
      },
      "toParams": {
        "swallowPhasePct": 78,
        "obstructionPct": 58,
        "intervention": "drink_water_slap",
        "thrustForcePct": 0
      },
      "expectedMetric": {
        "key": "effectiveObstructionPct",
        "direction": "up",
        "label": {
          "zh": "有效梗阻与嵌顿程度",
          "en": "Effective Impaction & Obstruction"
        }
      },
      "caption": {
        "zh": "致密食团叠加吞咽肌收缩产生向下楔入推力，会把原本停在扁桃体或舌根的浅表鱼刺顶入深层咽壁或食管狭窄处。醋在咽喉仅掠过数秒，几乎无法改变鱼骨硬度，反而刺激受损黏膜。",
        "en": "A dense food bolus plus swallowing peristalsis applies downward wedging force that drives a superficial bone deeper into pharyngeal muscle or esophageal constrictions. Vinegar passes in seconds—too brief to soften bone—while irritating abraded mucosa."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "停止吞咽、就医取出",
        "en": "Stop Swallowing & Seek Removal"
      },
      "fromParams": {
        "swallowPhasePct": 24,
        "obstructionPct": 48,
        "intervention": "none",
        "thrustForcePct": 0
      },
      "toParams": {
        "swallowPhasePct": 0,
        "obstructionPct": 0,
        "intervention": "none",
        "thrustForcePct": 0
      },
      "expectedMetric": {
        "key": "airflowPct",
        "direction": "up",
        "label": {
          "zh": "气道有效通气率",
          "en": "Effective Airway Airflow"
        }
      },
      "caption": {
        "zh": "立即停止进食和反复空咽，减少咽部肌肉对尖刺的挤压；保持平静呼吸，让异物停留在浅表可见位置。及时就医在直视或喉镜下精准钳出，即可迅速解除梗阻并恢复通气。",
        "en": "Halting all food and repeated dry swallows stops pharyngeal muscles from driving the bone deeper while preserving open breathing. Clinical removal under direct visualization or laryngoscopy clears the foreign body cleanly without tissue migration."
      }
    }
  },
  {
    "id": "sprain-hot-massage",
    "organId": "muscle",
    "propId": null,
    "mythClaim": {
      "zh": "脚踝或肌肉刚扭伤，立刻热敷用力揉搓能散瘀好得快？",
      "en": "Should you apply heat and massage a fresh sprain right away to clear bruising?"
    },
    "organLabel": {
      "zh": "骨骼肌与软组织",
      "en": "Skeletal Muscle & Soft Tissue"
    },
    "category": {
      "zh": "运动损伤",
      "en": "Sports Injury"
    },
    "whyIntuitionTricks": {
      "zh": "温热和按揉能短暂掩盖痛觉，让人误以为“活血散开”就能加速修复。",
      "en": "Warmth and rubbing briefly gate pain signals, creating the illusion that pushing fluid around speeds tissue repair."
    },
    "verdict": {
      "zh": "急性期热敷与大力揉搓会扩张破裂的微血管并扯裂脆弱凝血栓，导致出血和水肿翻倍；早期制动保护、适度加压与抬高患肢才能稳住渗出、缩短恢复周期。",
      "en": "Early heat and forceful massage dilate torn microvessels and shear fragile hemostatic plugs, multiplying bleeding and edema; acute protection, gentle compression, and elevation stabilize extravasation and shorten recovery."
    },
    "redFlag": {
      "zh": "若关节明显畸形、完全无法承重行走、剧烈肿胀持续加重或远端肢体发麻发凉，应尽快就医排除骨折或韧带完全撕裂。",
      "en": "Seek prompt medical evaluation if there is visible deformity, inability to bear weight, rapidly worsening swelling, or numbness and coldness below the injury."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "急性期热敷与强力揉搓",
        "en": "Early Heat & Vigorous Massage"
      },
      "fromParams": {
        "eccentricLoadPct": 82,
        "hydrationElectrolytePct": 72,
        "acuteCareMistakePct": 12
      },
      "toParams": {
        "eccentricLoadPct": 90,
        "hydrationElectrolytePct": 64,
        "acuteCareMistakePct": 92
      },
      "expectedMetric": {
        "key": "edemaIndexPct",
        "direction": "up",
        "label": {
          "zh": "局部渗出与水肿指数",
          "en": "Local Extravasation & Edema"
        }
      },
      "caption": {
        "zh": "扭伤后最初 24–48 小时内，撕裂的肌纤维和毛细血管正依赖初生血小板栓止血。此时热敷扩张血管、揉搓施加机械剪切力，会直接诱发二次渗血与显著组织水肿。",
        "en": "In the first 24–48 hours after strain, torn fibers and capillaries rely on fragile fibrin-platelet plugs. Heat dilates vessels and vigorous rubbing applies shear stress, triggering secondary bleeding and steep interstitial swelling."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "保护制动与循证减肿",
        "en": "Protect, Elevate & Load Gradually"
      },
      "fromParams": {
        "eccentricLoadPct": 84,
        "hydrationElectrolytePct": 68,
        "acuteCareMistakePct": 75
      },
      "toParams": {
        "eccentricLoadPct": 62,
        "hydrationElectrolytePct": 82,
        "acuteCareMistakePct": 5
      },
      "expectedMetric": {
        "key": "edemaIndexPct",
        "direction": "down",
        "label": {
          "zh": "局部渗出与水肿指数",
          "en": "Local Extravasation & Edema"
        }
      },
      "caption": {
        "zh": "遵循急性期保护、抬高患肢与温和弹力加压原则，可降低局部毛细血管静水压并稳住止血栓。避开早期热揉刺激后，渗出峰值得以压低，后续胶原重塑更顺畅。",
        "en": "Protecting the joint, elevating the limb, and applying light compression lower capillary hydrostatic pressure and preserve hemostasis. Avoiding early heat and deep rubbing curbs peak edema so orderly tissue remodeling can begin."
      }
    }
  },
  {
    "id": "fever-sweat-blanket",
    "organId": "skin",
    "propId": null,
    "mythClaim": {
      "zh": "发烧了赶紧裹紧厚棉被捂出一身汗就能退烧？",
      "en": "Does bundling tightly under heavy blankets sweat a fever out faster?"
    },
    "organLabel": {
      "zh": "皮肤与体温调节",
      "en": "Skin & Thermoregulation"
    },
    "category": {
      "zh": "体温物理",
      "en": "Thermoregulation"
    },
    "whyIntuitionTricks": {
      "zh": "人们常在退热期看到“出汗后烧退了”，便把退热结果倒置成退热原因。",
      "en": "Because sweating accompanies natural defervescence, people invert cause and effect and assume forced sweating lowers the fever."
    },
    "verdict": {
      "zh": "棉被内高温高湿会同时锁死对流与蒸发两条散热通道，令核心体温继续蓄热攀升；保持环境通风透气、穿着轻薄并补充水分，汗液有效蒸发才能把热量带走。",
      "en": "Hot, humid air trapped under heavy bedding blocks both convective and evaporative heat loss, causing core heat to accumulate; light breathable layers, airflow, and hydration let evaporation actually dissipate heat."
    },
    "redFlag": {
      "zh": "若持续高热不退、意识模糊、抽搐、呼吸急促、剧烈头痛颈强或婴幼儿精神萎靡，请立即就医。",
      "en": "Seek urgent medical care for persistent high fever, confusion, seizures, rapid breathing, severe headache with neck stiffness, or lethargy in infants."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "厚被闷捂阻断散热",
        "en": "Heavy Blankets Trap Heat"
      },
      "fromParams": {
        "setPointC": 37.5,
        "coreTempC": 38.4,
        "ambientTempC": 24,
        "humidityPct": 45
      },
      "toParams": {
        "setPointC": 37.5,
        "coreTempC": 39.6,
        "ambientTempC": 37,
        "humidityPct": 90
      },
      "expectedMetric": {
        "key": "netHeatBalanceW",
        "direction": "up",
        "label": {
          "zh": "体内净蓄热功率",
          "en": "Net Body Heat Accumulation"
        }
      },
      "caption": {
        "zh": "紧裹棉被会把体表微环境推向高温高湿，皮肤与空气温差近乎归零，饱和水蒸气让汗液只流淌却难以汽化吸热。净热平衡由负转正，反而把机体推向脱水与高热蓄积。",
        "en": "Heavy bedding turns the skin microclimate hot and vapor-saturated, collapsing the skin-to-air gradient so sweat drips without evaporating. Net heat balance flips positive, driving dehydration and dangerous core heat retention."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "通风透气助蒸发散热",
        "en": "Breathable Cooling & Airflow"
      },
      "fromParams": {
        "setPointC": 37.5,
        "coreTempC": 39.5,
        "ambientTempC": 36,
        "humidityPct": 88
      },
      "toParams": {
        "setPointC": 37.5,
        "coreTempC": 38.2,
        "ambientTempC": 24,
        "humidityPct": 45
      },
      "expectedMetric": {
        "key": "netHeatBalanceW",
        "direction": "down",
        "label": {
          "zh": "体内净蓄热功率",
          "en": "Net Body Heat Accumulation"
        }
      },
      "caption": {
        "zh": "寒战期适度保暖后，进入高热或退热阶段应保持室温适宜、空气流通与衣物轻薄透气。较低的环境湿度让汗液高效汽化带走潜热，配合规律补液可安全拉低净热负荷。",
        "en": "Once chills subside, cool ventilated air and light breathable clothing restore both dry heat transfer and vapor-pressure gradients. Sweat evaporates efficiently to carry away latent heat while steady fluids replace losses."
      }
    }
  },
  {
    "id": "cold-med-alcohol",
    "organId": "liver",
    "propId": null,
    "mythClaim": {
      "zh": "吃感冒药或退烧药配点小酒，只要没喝醉就没事？",
      "en": "Are a few drinks with cold or fever medicine harmless as long as you don't feel drunk?"
    },
    "organLabel": {
      "zh": "肝脏与肝小叶",
      "en": "Liver & Hepatic Lobule"
    },
    "category": {
      "zh": "代谢安全",
      "en": "Metabolic Safety"
    },
    "whyIntuitionTricks": {
      "zh": "肝脏缺乏痛觉神经，早期化学损伤无声无息，容易让人把“当下没醉没痛”当成安全信号。",
      "en": "Because liver parenchyma lacks pain receptors, early biochemical injury is silent and feels indistinguishable from being fine."
    },
    "verdict": {
      "zh": "酒精会诱导肝小叶三区 CYP2E1 酶并叠加空腹消耗谷胱甘肽（GSH），让含对乙酰氨基酚成分代谢出的有毒中间体 NAPQI 瞬间溢出；用药期严格禁酒、避免重复叠加复方成分并保持正常进食才能守住肝脏解毒防线。",
      "en": "Ethanol induces Zone 3 CYP2E1 and drains glutathione (GSH)—especially during fasting—causing toxic NAPQI from acetaminophen-containing remedies to overflow; abstaining from alcohol, avoiding duplicate combination ingredients, and maintaining nutrition keep the hepatic shield intact."
    },
    "redFlag": {
      "zh": "若服药后饮酒或怀疑误服重叠成分，出现持续恶心呕吐、右上腹隐痛、皮肤眼白发黄或极度乏力，请立即就医并带上全部药盒供医生核对。",
      "en": "Seek immediate medical attention—and bring all medication packages—if nausea, vomiting, right upper abdominal pain, jaundice, or severe fatigue follow alcohol and medication overlap."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "饮酒且空腹叠加代谢负荷",
        "en": "Alcohol + Fasting Metabolic Overload"
      },
      "fromParams": {
        "alcoholUnits": 0,
        "aldh2Deficient": false,
        "acetaminophenMg": 2400,
        "fastingHours": 6
      },
      "toParams": {
        "alcoholUnits": 3,
        "aldh2Deficient": false,
        "acetaminophenMg": 3500,
        "fastingHours": 13
      },
      "expectedMetric": {
        "key": "zone3NecrosisRiskPct",
        "direction": "up",
        "label": {
          "zh": "肝小叶三区损伤风险",
          "en": "Zone 3 Hepatocyte Injury Risk"
        }
      },
      "caption": {
        "zh": "乙醇诱导 CYP2E1 把更多对乙酰氨基酚分流为高活性毒性代谢物 NAPQI，而长时间空腹又削薄了肝细胞谷胱甘肽（GSH）储备。GSH 一旦跌破阈值，未中和的 NAPQI 会直接攻击肝小叶三区线粒体。",
        "en": "Ethanol upregulates CYP2E1, shunting more acetaminophen into reactive NAPQI while prolonged fasting erodes baseline glutathione (GSH). Once GSH drops below its safety floor, unneutralized NAPQI damages Zone 3 hepatocyte mitochondria."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "全程禁酒、防叠加与正常进食",
        "en": "Alcohol-Free & Fed GSH Defense"
      },
      "fromParams": {
        "alcoholUnits": 3,
        "aldh2Deficient": false,
        "acetaminophenMg": 3500,
        "fastingHours": 13
      },
      "toParams": {
        "alcoholUnits": 0,
        "aldh2Deficient": false,
        "acetaminophenMg": 1500,
        "fastingHours": 4
      },
      "expectedMetric": {
        "key": "gshReservePct",
        "direction": "up",
        "label": {
          "zh": "肝细胞谷胱甘肽（GSH）储备",
          "en": "Hepatic GSH Reserve"
        }
      },
      "caption": {
        "zh": "服药期间完全避开酒精饮品、仔细核对复方感冒药成分以免无意叠加，同时保持规律饮食以维持充足 GSH 储备。肝脏的主要无毒结合通路保持畅通，三区细胞便不易承受氧化风暴。",
        "en": "Avoiding alcohol completely, checking multi-symptom labels to prevent accidental ingredient stacking, and eating regularly preserve hepatic GSH reserves. Non-toxic conjugation pathways stay dominant, keeping Zone 3 injury risk near baseline."
      }
    }
  },
  {
    "id": "decongestant-spray-abuse",
    "organId": "sinus",
    "propId": null,
    "mythClaim": {
      "zh": "鼻塞就天天猛喷减充血通鼻喷雾，喷完立刻通气最管用？",
      "en": "Is using decongestant nasal spray daily the best fix because it clears congestion instantly?"
    },
    "organLabel": {
      "zh": "鼻腔与鼻窦",
      "en": "Nasal Cavity & Sinuses"
    },
    "category": {
      "zh": "呼吸黏膜",
      "en": "Mucosal Physics"
    },
    "whyIntuitionTricks": {
      "zh": "强效缩血管喷雾在几分钟内带来立竿见影的通畅感，很容易掩盖停药后更凶猛的反跳肿胀。",
      "en": "Rapid vasoconstriction delivers instant airflow within minutes, masking the deeper rebound swelling that builds once the effect wears off."
    },
    "verdict": {
      "zh": "频繁滥用缩血管减充血喷雾会诱发黏膜反跳性充血与纤毛干涸，按泊肃叶定律 r⁴ 关系令鼻阻力与窦口阻塞成倍恶化；温和等渗生理盐水冲洗与湿润护理才能恢复纤毛摆动与自然引流。",
      "en": "Overusing topical vasoconstrictor sprays triggers rebound mucosal edema and dries the periciliary layer, multiplying airway resistance via Poiseuille's r⁴ law; warm isotonic saline irrigation and humidification restore ciliary beat and natural ostium drainage."
    },
    "redFlag": {
      "zh": "若鼻塞已超过一周且停喷即彻底堵死，或伴随高热、面部单侧剧烈胀痛、眼眶肿胀或视力变化，请及时就诊耳鼻喉科。",
      "en": "See an ENT clinician if severe congestion persists beyond a week or rebounds immediately after spray wears off, or urgently for high fever, severe unilateral facial pain, orbital swelling, or vision changes."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "频繁滥用致反跳性肿胀",
        "en": "Rebound Edema from Overuse"
      },
      "fromParams": {
        "allergenIrritantLoad": 42,
        "mucosalDrynessColdPct": 35,
        "salineIrrigationPct": 40
      },
      "toParams": {
        "allergenIrritantLoad": 88,
        "mucosalDrynessColdPct": 84,
        "salineIrrigationPct": 8
      },
      "expectedMetric": {
        "key": "nasalResistanceKpa",
        "direction": "up",
        "label": {
          "zh": "鼻腔气道阻力",
          "en": "Nasal Airway Resistance"
        }
      },
      "caption": {
        "zh": "血管平滑肌受体脱敏后会出现更严重的反跳性充血水肿，同时黏膜干涩拖慢纤毛摆动频率。由于气流阻力与管腔半径四次方成反比，轻微额外肿胀就足以让鼻腔与窦口近乎封死。",
        "en": "Receptor desensitization triggers rebound vasodilation and swelling while mucosal desiccation slows ciliary beat frequency. Because airflow resistance scales inversely with radius to the fourth power (r⁴), modest extra edema sharply seals the nasal passage and sinus ostium."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "温生理盐水冲洗与湿润",
        "en": "Isotonic Saline & Humidification"
      },
      "fromParams": {
        "allergenIrritantLoad": 68,
        "mucosalDrynessColdPct": 78,
        "salineIrrigationPct": 12
      },
      "toParams": {
        "allergenIrritantLoad": 38,
        "mucosalDrynessColdPct": 24,
        "salineIrrigationPct": 88
      },
      "expectedMetric": {
        "key": "ostiumPatencyPct",
        "direction": "up",
        "label": {
          "zh": "窦口引流通畅度",
          "en": "Ostium Drainage Patency"
        }
      },
      "caption": {
        "zh": "使用温和等渗生理盐水物理冲走表面致敏物与黏稠分泌物，并补充纤毛周围溶胶层水分。黏膜水肿回落与纤毛摆动提速共同重新打开狭窄的窦口鼻道复合体。",
        "en": "Warm isotonic saline mechanically washes away surface irritants and thickened mucus while rehydrating the periciliary sol layer. Reduced mucosal thickness and restored ciliary beating reopen the narrow ostiomeatal complex."
      }
    }
  },
  {
    "id": "vinegar-dissolve-stone",
    "organId": "bladder",
    "propId": null,
    "mythClaim": {
      "zh": "少喝水憋尿不怕长结石，真长了多喝醋就能融化冲掉？",
      "en": "Is low water intake harmless—and can drinking vinegar dissolve urinary stones?"
    },
    "organLabel": {
      "zh": "膀胱与泌尿道",
      "en": "Bladder & Urinary Tract"
    },
    "category": {
      "zh": "泌尿流体",
      "en": "Urinary Physics"
    },
    "whyIntuitionTricks": {
      "zh": "厨房里醋能除水垢，让人把体内复杂的消化与肾脏缓冲过程简化成了“倒醋洗水壶”。",
      "en": "Vinegar removes kettle scale in the kitchen, leading people to picture the urinary tract as a pipe that vinegar can directly descale."
    },
    "verdict": {
      "zh": "食醋经消化代谢和血液缓冲后根本不会以强酸抵达尿路溶石，反而是少喝水与长时间憋尿会推高尿液过饱和度并促进结石成核；规律足量饮水与及时排尿冲刷才是降低结晶析出的核心物理机制。",
      "en": "Dietary vinegar is metabolized and buffered long before reaching urine and cannot dissolve calcium oxalate stones, whereas dehydration and urine holding drive solute supersaturation; steady hydration and timely voiding dilute urine and flush micro-crystals."
    },
    "redFlag": {
      "zh": "若突发腰腹部剧烈绞痛、肉眼血尿、排尿中断困难或伴随寒战高热，请立即前往急诊评估是否存在结石梗阻或尿路感染。",
      "en": "Seek urgent medical care for sudden severe flank or abdominal colic, visible blood in urine, inability to pass urine, or fever with chills."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "少喝水憋尿叠加结晶浓缩",
        "en": "Low Fluid & Urine Holding"
      },
      "fromParams": {
        "dailyWaterL": 1.8,
        "holdingHours": 3,
        "stoneUtiLoadPct": 22
      },
      "toParams": {
        "dailyWaterL": 0.6,
        "holdingHours": 7.5,
        "stoneUtiLoadPct": 86
      },
      "expectedMetric": {
        "key": "oxalateSupersatIndex",
        "direction": "up",
        "label": {
          "zh": "草酸钙相对过饱和指数",
          "en": "Oxalate Supersaturation Index"
        }
      },
      "caption": {
        "zh": "饮水不足迫使肾脏高度浓缩尿液，草酸钙迅速跨过成核过饱和阈值；长时间憋尿延长晶体滞留与聚集时间，同时削弱排尿冲刷并抬高膀胱内压与感染风险。",
        "en": "Low fluid intake forces steep medullary urine concentration, pushing calcium oxalate well past its nucleation threshold. Prolonged holding gives crystals time to aggregate while raising intravesical pressure and bacterial colonization risk."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "均匀足量饮水、及时排尿",
        "en": "Steady Hydration & Timely Voiding"
      },
      "fromParams": {
        "dailyWaterL": 0.75,
        "holdingHours": 6.5,
        "stoneUtiLoadPct": 72
      },
      "toParams": {
        "dailyWaterL": 2.6,
        "holdingHours": 2.2,
        "stoneUtiLoadPct": 18
      },
      "expectedMetric": {
        "key": "oxalateSupersatIndex",
        "direction": "down",
        "label": {
          "zh": "草酸钙相对过饱和指数",
          "en": "Oxalate Supersaturation Index"
        }
      },
      "caption": {
        "zh": "全天分次足量饮水可将尿渗透压稀释回安全区间，把草酸钙拉回到不易析出结晶的低饱和状态。按时排尿维持顺畅水流冲刷，显著减少微晶滞留与逆行定植机会。",
        "en": "Spreading adequate water intake across the day dilutes urine osmolality and pulls calcium oxalate back below the crystallization zone. Timely voiding maintains gentle hydrodynamic washout and minimizes residual stasis."
      }
    }
  },
  {
    "id": "heavy-leg-massage",
    "organId": "vein",
    "propId": null,
    "mythClaim": {
      "zh": "久坐后一条腿突然肿胀酸痛，用力按摩揉捏能活血化瘀？",
      "en": "Should you vigorously massage a leg that suddenly swells and aches after long sitting?"
    },
    "organLabel": {
      "zh": "下肢深静脉",
      "en": "Lower-Limb Deep Vein"
    },
    "category": {
      "zh": "血管急症",
      "en": "Vascular Safety"
    },
    "whyIntuitionTricks": {
      "zh": "腿胀发紧很容易被当成普通肌肉劳损，让人下意识想靠大力推拿把“淤堵”揉散。",
      "en": "A tight, aching calf feels just like routine muscle soreness, tempting people to knead away the stiffness."
    },
    "verdict": {
      "zh": "久坐后单侧小腿突发肿痛高度提示深静脉血栓形成，此时用力按揉或热敷产生的机械剪切力极易把新鲜血栓挤脱、顺血流冲向肺动脉引发致命肺栓塞；平时应靠规律踝泵预防淤滞，一旦出现单侧肿痛必须立刻停止按揉、保持患肢制动并尽快做血管超声排查。",
      "en": "Sudden unilateral calf swelling and pain after immobility raises concern for deep vein thrombosis, where forceful massage or heat can shear a friable clot loose into the pulmonary arteries; rhythmic ankle pumps belong to prevention during sitting, whereas an acutely swollen leg requires immediately stopping massage, resting the limb, and urgent vascular imaging."
    },
    "redFlag": {
      "zh": "若单侧小腿突发肿胀压痛、皮温升高，尤其伴随突发胸痛、呼吸困难、咯血或晕厥，请立刻拨打急救电话或前往急诊。",
      "en": "Call emergency services immediately if unilateral leg swelling and tenderness are accompanied by sudden chest pain, shortness of breath, coughing blood, or fainting."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "大力按揉单侧肿胀小腿",
        "en": "Forceful Massage on Swollen Calf"
      },
      "fromParams": {
        "sittingHours": 8.5,
        "anklePumpPerHr": 0,
        "calfMassageForce": 0
      },
      "toParams": {
        "sittingHours": 8.5,
        "anklePumpPerHr": 0,
        "calfMassageForce": 82
      },
      "expectedMetric": {
        "key": "peEmbolismRiskPct",
        "direction": "up",
        "label": {
          "zh": "血栓脱落肺栓塞风险",
          "en": "Clot-Detachment PE Risk"
        }
      },
      "caption": {
        "zh": "长时间静坐缺乏小腿肌泵挤压，深静脉瓣膜窦内已形成质地脆弱的新鲜血栓。外力强行揉捏叠加血流冲击会直接剪断松散的血栓近端尾段，令肺栓塞脱落风险陡然飙升。",
        "en": "Prolonged immobility shuts down the calf muscle pump, allowing a fragile fibrin-RBC thrombus to grow inside deep valve sinuses. External squeezing applies direct mechanical shear to the loose proximal clot tail, causing embolism risk to spike."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "立刻停揉制动、尽快超声排查",
        "en": "Halt Massage & Seek Vascular Scan"
      },
      "fromParams": {
        "sittingHours": 8.5,
        "anklePumpPerHr": 0,
        "calfMassageForce": 75
      },
      "toParams": {
        "sittingHours": 8.5,
        "anklePumpPerHr": 0,
        "calfMassageForce": 0
      },
      "expectedMetric": {
        "key": "peEmbolismRiskPct",
        "direction": "down",
        "label": {
          "zh": "血栓脱落肺栓塞风险",
          "en": "Clot-Detachment PE Risk"
        }
      },
      "caption": {
        "zh": "发现单侧不明原因肿痛后，第一时间撤除按揉与热敷外力、保持患肢相对静止并及时就医检查，可立即消除人为剪切脱落风险。日常预防则应在久坐前中每小时做规律踝泵与起身走动。",
        "en": "Immediately halting massage and heat while keeping the swollen leg calm removes external shear stress until clinicians evaluate the vein by Doppler ultrasound. Save rhythmic ankle pumps and walking breaks for prevention during prolonged sitting."
      }
    }
  },
  {
    "id": "bend-waist-lift",
    "organId": "spine",
    "propId": null,
    "mythClaim": {
      "zh": "地上搬重物直接直腿弯腰顺手拎起，比蹲下来搬更省事？",
      "en": "Is bending straight at the waist to grab a heavy box easier than squatting down?"
    },
    "organLabel": {
      "zh": "腰椎与椎间盘",
      "en": "Lumbar Spine & Disc"
    },
    "category": {
      "zh": "脊柱力学",
      "en": "Spine Mechanics"
    },
    "whyIntuitionTricks": {
      "zh": "直腿弯腰少动了膝盖和髋部，让人误以为动作幅度小、能耗低就更轻松。",
      "en": "Keeping the knees straight feels quicker and spares leg effort, hiding the massive mechanical lever magnifying load at the lower back."
    },
    "verdict": {
      "zh": "直腿弯腰拉长了重物与腰椎支点的力臂，把竖脊肌反作用力与 L4-L5 椎间盘内压放大数倍并向后挤压髓核；屈髋屈膝贴近身体搬运能大幅缩短力臂、稳住中立脊柱并保护神经根。",
      "en": "Straight-leg bending lengthens the lever arm from the lumbar fulcrum, multiplying L4–L5 intradiscal pressure and wedging the nucleus pulposus backward; hip-hinging with bent knees keeps the load close, preserves neutral alignment, and spares the nerve root."
    },
    "redFlag": {
      "zh": "若搬物后出现沿臀部向腿脚放射的电击样剧痛、下肢麻木无力，或出现会阴部麻木与大小便控制异常，请立即就医。",
      "en": "Seek urgent care for sharp radiating leg pain, leg numbness or weakness, saddle-area numbness, or any change in bowel or bladder control after lifting."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "直腿大幅弯腰硬拎",
        "en": "Straight-Leg Waist Bend"
      },
      "fromParams": {
        "lumbarFlexionDeg": 6,
        "loadAndHoldKg": 0,
        "hipHingeAndBreakPct": 75
      },
      "toParams": {
        "lumbarFlexionDeg": 50,
        "loadAndHoldKg": 20,
        "hipHingeAndBreakPct": 6
      },
      "expectedMetric": {
        "key": "intradiscalPressureMpa",
        "direction": "up",
        "label": {
          "zh": "L4-L5 椎间盘内压",
          "en": "L4-L5 Intradiscal Pressure"
        }
      },
      "caption": {
        "zh": "腰椎前屈使上身重心与重物远离支点，形成极不利的费力杠杆，竖脊肌必须爆发巨大拉力才能平衡力矩。椎体前缘楔形闭合同时把高压髓核挤向后外侧纤维环与神经根。",
        "en": "Lumbar flexion shifts upper-body and load mass far ahead of the spine, forcing erector spinae muscles to generate huge compressive counter-torque. Anterior vertebral wedging drives the pressurized nucleus posteriorly toward the annulus and nerve root."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "屈髋屈膝贴身起吊",
        "en": "Close-Body Hip-Hinge Lift"
      },
      "fromParams": {
        "lumbarFlexionDeg": 52,
        "loadAndHoldKg": 20,
        "hipHingeAndBreakPct": 8
      },
      "toParams": {
        "lumbarFlexionDeg": 8,
        "loadAndHoldKg": 20,
        "hipHingeAndBreakPct": 92
      },
      "expectedMetric": {
        "key": "intradiscalPressureMpa",
        "direction": "down",
        "label": {
          "zh": "L4-L5 椎间盘内压",
          "en": "L4-L5 Intradiscal Pressure"
        }
      },
      "caption": {
        "zh": "搬运同样 20 kg 重物时，让重物紧贴躯干、收紧核心并用髋膝伸展发力，可将外力力臂压到最短。腰椎维持接近中立的生理前凸，椎间盘峰值内压与后突幅度同步大幅下降。",
        "en": "Lifting the exact same 20 kg load close to the torso with core bracing and hip-knee extension minimizes the external lever arm. Keeping near-neutral lumbar lordosis sharply lowers peak intradiscal pressure and posterior disc bulge."
      }
    }
  },
  {
    "id": "dark-room-phone",
    "organId": "eye",
    "propId": null,
    "mythClaim": {
      "zh": "睡前关灯侧躺摸黑刷手机，顶多眼睛有点累、歇会儿就好？",
      "en": "Does scrolling your phone in a pitch-dark room only cause temporary eye tiredness?"
    },
    "organLabel": {
      "zh": "眼球与房水循环",
      "en": "Eye & Aqueous Outflow"
    },
    "category": {
      "zh": "眼压流体",
      "en": "Ocular Pressure"
    },
    "whyIntuitionTricks": {
      "zh": "调低屏幕亮度后眼睛不再刺眼，让人误以为暗室看屏已经消除了光学与眼压风险。",
      "en": "Dimming the screen stops glare discomfort, making pitch-dark scrolling feel gentle even while the pupil remains widely dilated."
    },
    "verdict": {
      "zh": "全黑环境会让瞳孔显著散大、周边虹膜向房角堆积，对天生浅前房或窄房角人群可能阻塞小梁网排水并令眼压飙升；开启柔和环境背景光、保持合理视距与作息才能维持瞳孔适度缩小与房水顺畅外流。",
      "en": "Pitch darkness dilates the pupil and bunches peripheral iris tissue into the drainage angle—potentially blocking trabecular outflow and spiking intraocular pressure in anatomically narrow eyes; adding soft ambient light keeps the pupil smaller and aqueous outflow unobstructed."
    },
    "redFlag": {
      "zh": "若关灯用眼后突发眼眶胀痛、同侧头痛恶心、视物模糊或看灯光出现彩虹光晕，请立即前往眼科急诊测眼压。",
      "en": "Seek emergency ophthalmic evaluation right away for sudden eye ache, same-side headache with nausea, blurred vision, or rainbow halos around lights."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "窄房角暗室散瞳刷屏",
        "en": "Dark-Room Dilation (Narrow Angle)"
      },
      "fromParams": {
        "ambientLightPct": 72,
        "angleWidthDeg": 15,
        "aqueousProduction": 1.05
      },
      "toParams": {
        "ambientLightPct": 6,
        "angleWidthDeg": 15,
        "aqueousProduction": 1.1
      },
      "expectedMetric": {
        "key": "iopMmHg",
        "direction": "up",
        "label": {
          "zh": "眼内压（IOP）",
          "en": "Intraocular Pressure (IOP)"
        }
      },
      "caption": {
        "zh": "周围环境全黑促使瞳孔散大，增厚的周边虹膜挤入原本狭小的前房角并挡住小梁网排水通道。按 Goldmann 房水动力学方程，外流系数骤降会让密闭眼球内的眼压迅速冲高。",
        "en": "Pitch darkness triggers pupil dilation that crowds thickened peripheral iris tissue into a narrow anterior chamber angle, obstructing trabecular drainage. By the Goldmann equation, falling outflow facility drives intraocular pressure sharply upward."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "开启柔和背景光用眼",
        "en": "Add Soft Ambient Lighting"
      },
      "fromParams": {
        "ambientLightPct": 6,
        "angleWidthDeg": 15,
        "aqueousProduction": 1.1
      },
      "toParams": {
        "ambientLightPct": 70,
        "angleWidthDeg": 15,
        "aqueousProduction": 1
      },
      "expectedMetric": {
        "key": "iopMmHg",
        "direction": "down",
        "label": {
          "zh": "眼内压（IOP）",
          "en": "Intraocular Pressure (IOP)"
        }
      },
      "caption": {
        "zh": "即便房角解剖宽度本身不变，打开柔和环境光也能通过瞳孔对光反射把虹膜向中央拉平，瞬间腾出房角排水间隙。房水经小梁网与 Schlemm 管重新顺畅回流，眼压随之回稳。",
        "en": "Even with identical narrow angle anatomy, turning on soft ambient lighting engages the pupillary light reflex to flatten the iris centrally and clear the drainage angle. Restored trabecular outflow brings intraocular pressure back down."
      }
    }
  },
  {
    "id": "postmeal-lie-flat",
    "organId": "stomach",
    "propId": null,
    "mythClaim": {
      "zh": "刚吃完大餐立刻平躺或右侧卧歇会儿，血流集中到胃里助消化？",
      "en": "Does lying flat right after a big meal help your stomach digest faster?"
    },
    "organLabel": {
      "zh": "胃与食管下括约肌",
      "en": "Stomach & LES Valve"
    },
    "category": {
      "zh": "消化反流",
      "en": "Digestive Mechanics"
    },
    "whyIntuitionTricks": {
      "zh": "饭后犯困让躺平显得格外舒服，让人忽略了胃和食管连接处其实是一道高度依赖重力的流体阀门。",
      "en": "Post-meal drowsiness makes lying flat feel restorative, hiding the fact that the gastroesophageal junction relies heavily on gravity to keep acid below the valve."
    },
    "verdict": {
      "zh": "饱餐后立刻平躺或右侧卧会消除重力落差，把高酸食糜直接浸泡在偏松弛的食管下括约肌（LES）开口上；餐后保持直立缓行或必要时采用左侧卧位，利用解剖重力袋把酸液兜在胃底下方才能显著压低反流风险。",
      "en": "Lying flat or on the right side right after a heavy meal removes the gravity drop and bathes a relaxed lower esophageal sphincter (LES) directly in acid; staying upright—or resting on the left side when lying down later—traps the acid pool below the cardia in the gastric fundus."
    },
    "redFlag": {
      "zh": "若反复烧心反酸伴随吞咽困难或梗阻感、呕血、黑便、不明原因体重下降或胸痛疑似心脏问题，请及时就医排查。",
      "en": "Seek prompt medical care for persistent reflux with difficulty swallowing, vomiting blood, black tarry stools, unexplained weight loss, or chest pain."
    },
    "wrong": {
      "step": 1,
      "label": {
        "zh": "饱餐后立刻平躺或右侧卧",
        "en": "Lie Flat Right After Eating"
      },
      "fromParams": {
        "acidLoad": 7.4,
        "lesTone": 11,
        "mucosaBarrier": 86,
        "posture": "upright"
      },
      "toParams": {
        "acidLoad": 7.8,
        "lesTone": 9,
        "mucosaBarrier": 84,
        "posture": "flat_right"
      },
      "expectedMetric": {
        "key": "refluxRiskPct",
        "direction": "up",
        "label": {
          "zh": "胃食管酸反流风险",
          "en": "Gastroesophageal Reflux Risk"
        }
      },
      "caption": {
        "zh": "高脂饱餐使胃内充盈压升高并诱发食管下括约肌短暂松弛。此时立刻平躺或右侧卧，胃酸液面直接淹没贲门阀门，静水压推动酸液与胃蛋白酶逆流灼伤食管黏膜。",
        "en": "A heavy meal elevates intragastric pressure and promotes transient LES relaxation. Lying flat or on the right side immerses the cardia directly beneath the acid pool, letting hydrostatic pressure push acid and pepsin up into the esophagus."
      }
    },
    "right": {
      "step": 2,
      "label": {
        "zh": "餐后保持直立或缓步",
        "en": "Stay Upright After Meals"
      },
      "fromParams": {
        "acidLoad": 7.6,
        "lesTone": 9,
        "mucosaBarrier": 84,
        "posture": "flat_right"
      },
      "toParams": {
        "acidLoad": 7.2,
        "lesTone": 14,
        "mucosaBarrier": 86,
        "posture": "upright"
      },
      "expectedMetric": {
        "key": "refluxRiskPct",
        "direction": "down",
        "label": {
          "zh": "胃食管酸反流风险",
          "en": "Gastroesophageal Reflux Risk"
        }
      },
      "caption": {
        "zh": "餐后保持直立坐姿或轻度散步让重力把酸池稳稳压在贲门下方，并借助食管蠕动与唾液中和廓清偶发反流；若夜间确需卧床休息，左侧卧也能利用胃大弯解剖位置减少酸液接触括约肌。",
        "en": "Remaining upright or taking a gentle walk lets gravity hold the acid pool well below the cardia while esophageal clearance stays effective; when resting later, a left-side posture also cradles acid lower in the greater curvature away from the LES."
      }
    }
  }
];

export const FISHBONE_PROP_SPEC: FishbonePropSpec = {
  "propId": "fishbone_bolus",
  "targetOrgan": "airway",
  "glbPath": "public/models/props/fishbone_bolus.glb",
  "runtimeUrl": "./models/props/fishbone_bolus.glb",
  "builderScript": "blender/build_prop_fishbone.py",
  "glbSizeBytes": 59976,
  "glbSizeKB": 58.57,
  "glbMagic": "glTF",
  "exportYup": false,
  "totalVertices": 1232,
  "totalTriangles": 2436,
  "attachment": {
    "parent": "organPivot (same parent/world space as airway.glb, zero extra offset/rotation/scale)",
    "rootPosition": [
      0,
      0,
      0
    ],
    "rootRotation": [
      0,
      0,
      0
    ],
    "rootScale": [
      1,
      1,
      1
    ],
    "coordinateConvention": "+Y superior (up), -Y inferior (down), -X anterior (epiglottis/trachea), +X posterior (esophagus/spine), +Z mid-sagittal cutaway facing camera",
    "airwayCompatibilityNote": "Positioned in hypopharynx / upper esophageal inlet (+X side), fully clear of airway.glb Epiglottis_Flap and tracheal Food_Bolus_Object (-0.14, 0.34, 0.04)."
  },
  "cameraFocus": {
    "front": {
      "position": [
        0.18,
        0.58,
        3.25
      ],
      "target": [
        0.18,
        0.55,
        0
      ]
    },
    "oblique35": {
      "position": [
        1.85,
        0.96,
        2.55
      ],
      "target": [
        0.18,
        0.55,
        0
      ]
    },
    "wrongImpactCloseUp": {
      "position": [
        0.55,
        0.48,
        2.75
      ],
      "target": [
        0.28,
        0.42,
        0
      ]
    }
  },
  "meshes": {
    "Prop_Fishbone": {
      "role": "Slender curved ivory-white fishbone (#EDE9DC) with subtle proximal Y-fork and 3 fine barbule ribs",
      "pivot": "geometric_center",
      "vertexCount": 336,
      "triangleCount": 652,
      "material": {
        "name": "Mat_Prop_FishboneIvory",
        "hex": "#EDE9DC",
        "roughness": 0.35,
        "transparent": false,
        "opacity": 1
      },
      "restPosition": [
        0.295,
        0.69,
        -0.026
      ],
      "restRotation": [
        0,
        0,
        -0.3
      ],
      "restScale": [
        1,
        1,
        1
      ],
      "restOpacity": 1,
      "restVisible": true,
      "animations": {
        "wrong": {
          "description": "Forced downward by swallowed food bolus and tilted steeper so the acute tip pierces deeper through the posterior esophageal muscular wall into Prop_DangerZone.",
          "start": {
            "t": 0,
            "position": [
              0.295,
              0.69,
              -0.026
            ],
            "rotation": [
              0,
              0,
              -0.3
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 1,
            "visible": true
          },
          "end": {
            "t": 1,
            "position": [
              0.455,
              0.335,
              -0.02
            ],
            "rotation": [
              0,
              0,
              -0.6
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 1,
            "visible": true
          }
        },
        "right": {
          "description": "Remains superficially lodged at t=0, then gently lifts superiorly and slightly anteriorly/outward through the open pharynx cutaway representing safe visualization and clinical forceps removal.",
          "start": {
            "t": 0,
            "position": [
              0.295,
              0.69,
              -0.026
            ],
            "rotation": [
              0,
              0,
              -0.3
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 1,
            "visible": true
          },
          "end": {
            "t": 1,
            "position": [
              0.145,
              1.01,
              0.015
            ],
            "rotation": [
              0,
              0,
              -0.06
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 1,
            "visible": true
          }
        }
      }
    },
    "Prop_FoodBolus": {
      "role": "Soft semi-translucent warm-beige chewed rice/food bolus (#E2D4B0) positioned superior to Prop_Fishbone",
      "pivot": "geometric_center",
      "vertexCount": 642,
      "triangleCount": 1280,
      "material": {
        "name": "Mat_Prop_FoodBolusRice",
        "hex": "#E2D4B0",
        "roughness": 0.52,
        "transparent": true,
        "opacity": 0.82
      },
      "restPosition": [
        0.2,
        0.96,
        -0.042
      ],
      "restRotation": [
        0,
        0,
        0
      ],
      "restScale": [
        1,
        1,
        1
      ],
      "restOpacity": 0.82,
      "restVisible": true,
      "animations": {
        "wrong": {
          "description": "Becomes visible (opacity 0.85) and descends along the pharyngeal-esophageal axis, gently elongating as it enters the narrow esophagus and pressing directly onto the proximal end of Prop_Fishbone.",
          "start": {
            "t": 0,
            "position": [
              0.2,
              0.96,
              -0.042
            ],
            "rotation": [
              0,
              0,
              0
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 0.85,
            "visible": true
          },
          "end": {
            "t": 1,
            "position": [
              0.335,
              0.552,
              -0.036
            ],
            "rotation": [
              0,
              0,
              -0.2
            ],
            "scale": [
              0.92,
              1.08,
              0.94
            ],
            "opacity": 0.85,
            "visible": true
          }
        },
        "right": {
          "description": "No rice/bread swallowed; bolus stays hidden throughout safe clinical management.",
          "start": {
            "t": 0,
            "position": [
              0.2,
              0.96,
              -0.042
            ],
            "rotation": [
              0,
              0,
              0
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 0,
            "visible": false
          },
          "end": {
            "t": 1,
            "position": [
              0.2,
              0.96,
              -0.042
            ],
            "rotation": [
              0,
              0,
              0
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 0,
            "visible": false
          }
        }
      }
    },
    "Prop_DangerZone": {
      "role": "Restrained translucent low-saturation amber-terracotta warning band (#C97438 / #C46336) contoured along the deeper posterior esophageal muscular wall",
      "pivot": "geometric_center",
      "vertexCount": 254,
      "triangleCount": 504,
      "material": {
        "name": "Mat_Prop_DangerZoneAmber",
        "hex": "#C97438",
        "emissionHex": "#C46336",
        "emissionStrength": 0.36,
        "roughness": 0.45,
        "transparent": true,
        "opacity": 0.3
      },
      "restPosition": [
        0.544,
        0.346,
        -0.01
      ],
      "restRotation": [
        0,
        0,
        0
      ],
      "restScale": [
        1,
        1,
        1
      ],
      "restOpacity": 0.3,
      "restVisible": true,
      "animations": {
        "wrong": {
          "description": "Opacity rises smoothly from 0.15 to 0.55 (with optional subtle 0.06 sinusoidal pulse at t=1) as the fishbone pierces into the posterior muscular wall danger zone.",
          "start": {
            "t": 0,
            "position": [
              0.544,
              0.346,
              -0.01
            ],
            "rotation": [
              0,
              0,
              0
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 0.15,
            "visible": true
          },
          "end": {
            "t": 1,
            "position": [
              0.544,
              0.346,
              -0.01
            ],
            "rotation": [
              0,
              0,
              0
            ],
            "scale": [
              1.04,
              1.02,
              1.04
            ],
            "opacity": 0.55,
            "visible": true
          },
          "pulseAmplitude": 0.06,
          "pulseFrequencyHz": 1.2
        },
        "right": {
          "description": "Warning halo fades gently as the superficially lodged fishbone is lifted safely without deepening esophageal wall trauma.",
          "start": {
            "t": 0,
            "position": [
              0.544,
              0.346,
              -0.01
            ],
            "rotation": [
              0,
              0,
              0
            ],
            "scale": [
              1,
              1,
              1
            ],
            "opacity": 0.18,
            "visible": true
          },
          "end": {
            "t": 1,
            "position": [
              0.544,
              0.346,
              -0.01
            ],
            "rotation": [
              0,
              0,
              0
            ],
            "scale": [
              0.98,
              0.98,
              0.98
            ],
            "opacity": 0.06,
            "visible": true
          }
        }
      }
    }
  },
  "auditRenders": {
    "directory": "scratch/prop_audit",
    "files": [
      "scratch/prop_audit/front.png",
      "scratch/prop_audit/angle35.png",
      "scratch/prop_audit/side.png",
      "scratch/prop_audit/top_or_back.png",
      "scratch/prop_audit/wrong_end.png"
    ]
  }
};
