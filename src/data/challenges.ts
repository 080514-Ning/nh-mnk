export type ChallengeOrganId =
  | 'alveolus'
  | 'nephron'
  | 'stomach'
  | 'heart'
  | 'skin'
  | 'ear'
  | 'eye'
  | 'liver'
  | 'brain'
  | 'vein'
  | 'spine'
  | 'airway'
  | 'immune'
  | 'pelvis_male'
  | 'pelvis_female'
  | 'thyroid'
  | 'tumor'
  | 'pancreas'
  | 'gallbladder'
  | 'tooth'
  | 'knee'
  | 'colon'
  | 'sinus'
  | 'bladder'
  | 'bone'
  | 'muscle';

export interface ClinicalChallengeCopy {
  scenario: string;
  options: [string, string, string];
  explanation: string;
  takeaway: string;
}

export interface ClinicalChallenge {
  id: string;
  organ: ChallengeOrganId;
  /** 3D camera step (0-4) to focus when the user answers */
  stepIndex: 0 | 1 | 2 | 3 | 4;
  zh: ClinicalChallengeCopy;
  en: ClinicalChallengeCopy;
  correctIndex: 0 | 1 | 2;
  /** Exact engine params applied to the 3D organ upon answering so the user visually verifies WHY */
  verifyParams: Record<string, number | string | boolean>;
}

export const ORGAN_CHALLENGES: Record<ClinicalChallenge['organ'], ClinicalChallenge[]> = {
  alveolus: [
    {
      id: 'alveolus-orthopnea-edema',
      organ: 'alveolus',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        ventilation: 5.2,
        membraneThickness: 2.3,
        bloodFlow: 5.6,
        inspiredO2Pct: 21,
      },
      zh: {
        scenario:
          '家里有心衰病史的老人半夜突然憋醒、咳嗽带痰，一平躺就喘不上气，坐起来垫高枕头才稍好。此时最先该做什么？',
        options: [
          '立刻让老人平躺静卧，减少体力消耗',
          '保持端坐位、双腿下垂并开窗通风，同时立刻呼救就医',
          '赶紧喂一大杯热水润喉，再观察到天亮',
        ],
        explanation:
          '平躺会让下肢回心血量增加，肺毛细血管静水压飙升，液体渗入肺间质使血气屏障从 0.5 μm 增厚至 >2 μm。按 Fick 定律，弥散速率与厚度成反比，平躺与大量饮水都会进一步加重肺水肿。',
        takeaway: '端坐呼吸是急性左心衰肺水肿的典型红旗：坐起垂腿减少回心血量，并立即急诊处理。',
      },
      en: {
        scenario:
          'An older relative with heart failure wakes up gasping at night, coughing and unable to breathe flat, feeling slightly better only when sitting upright. What should you do first?',
        options: [
          'Lay them completely flat so they can conserve energy',
          'Keep them upright with legs dangling, open a window, and call emergency care immediately',
          'Give a large glass of warm water to soothe the cough and wait until morning',
        ],
        explanation:
          'Lying flat increases venous return to the lungs, pushing fluid into the interstitium and thickening the blood-gas barrier from 0.5 μm to >2 μm. By Fick’s Law, thicker barriers slash O₂ diffusion; lying flat or drinking extra fluid worsens pulmonary edema.',
        takeaway: 'Orthopnea signals acute pulmonary edema: sit upright with legs lowered to cut venous preload and seek emergency care.',
      },
    },
    {
      id: 'alveolus-copd-hypoventilation',
      organ: 'alveolus',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        ventilation: 2.0,
        membraneThickness: 0.9,
        bloodFlow: 4.8,
        inspiredO2Pct: 21,
      },
      zh: {
        scenario:
          '老慢支（COPD）患者感冒后呼吸变浅变慢、唇色发暗，还出现嗜睡、说话含糊。家里有制氧机，下列做法哪项最稳妥？',
        options: [
          '警惕 CO₂ 潴留与通气衰竭，立即送医，切勿自行调到高流量纯氧猛吸',
          '马上把家用制氧机开到最大档猛吸，直到血氧飙到 100%',
          '以为是感冒困倦，盖好被子让他先睡一觉再说',
        ],
        explanation:
          '肺泡通气量跌至 2.0 L/min 时，CO₂ 排不出去导致肺泡与动脉 PCO₂ 急剧升高（肺性脑病先兆）。对慢性高碳酸血症患者，盲目高流量吸氧反而可能抑制低氧驱动并加重 V/Q 失调，加剧 CO₂ 麻醉。',
        takeaway: '慢阻肺合并嗜睡、呼吸浅慢是高碳酸血症危象：需急诊控制性氧疗与通气支持，切忌在家盲目猛吸高流量氧。',
      },
      en: {
        scenario:
          'A person with long-standing COPD catches a cold and becomes drowsy and confused, with shallow breathing and dusky lips. They have a home oxygen concentrator. What is safest?',
        options: [
          'Suspect CO₂ retention and ventilatory failure—seek emergency care and avoid cranking oxygen to maximum flow',
          'Turn the home concentrator to maximum flow until SpO₂ reaches 100%',
          'Assume they are just tired from the cold and let them sleep it off',
        ],
        explanation:
          'When alveolar ventilation drops to ~2.0 L/min, CO₂ accumulates rapidly, causing hypercapnia and drowsiness. In chronic CO₂ retainers, uncontrolled high-flow oxygen can worsen V/Q mismatch and deepen CO₂ narcosis.',
        takeaway: 'Drowsiness with shallow breathing in COPD warns of hypercapnic respiratory failure—get urgent medical care rather than unmonitored high-flow O₂.',
      },
    },
  ],

  nephron: [
    {
      id: 'nephron-acute-hypoglycemia',
      organ: 'nephron',
      stepIndex: 4,
      correctIndex: 2,
      verifyParams: {
        bloodGlucose: 3.1,
        glomerularPressure: 54,
        oncoticPressure: 30,
      },
      zh: {
        scenario:
          '控糖中的家人午饭吃太少，饭后散步时突然手抖、出冷汗、心慌发虚，测指尖血糖 3.1 mmol/L，但人还清醒。此时最先该吃什么？',
        options: [
          '先吃一块无糖全麦面包或坚果，避免血糖升太快',
          '赶紧喝一大杯纯牛奶加巧克力，既顶饱又补能量',
          '立即补充约 15 克快速吸收的游离糖（如葡萄糖片、含糖果汁或方糖），15 分钟后复测',
        ],
        explanation:
          '血糖跌破 3.9 mmol/L 已触发交感神经危警，脑细胞几乎完全依赖葡萄糖供能。全麦、脂肪或高蛋白食物胃排空慢，会拖延升糖窗口；必须按「15-15 原则」先用单糖/含糖饮料迅速拉回安全线。',
        takeaway: '清醒低血糖先救脑：立刻摄入 15 g 快速糖分，15 分钟复测血糖，平稳后再补复合碳水。',
      },
      en: {
        scenario:
          'A family member taking diabetes medication skipped part of lunch and now feels shaky, sweaty, and lightheaded with a fingerstick glucose of 3.1 mmol/L, though still awake. What should they take first?',
        options: [
          'Whole-wheat crackers or nuts so blood sugar rises slowly',
          'A glass of whole milk and dark chocolate for lasting energy',
          '15 grams of fast-acting simple sugar (glucose tabs, regular juice, or sugar water), then recheck in 15 minutes',
        ],
        explanation:
          'Below 3.9 mmol/L, brain fuel supply is acutely threatened and sympathetic alarm kicks in. Fat, fiber, and protein slow gastric absorption; the 15-15 rule uses fast simple carbohydrates first to restore blood glucose rapidly.',
        takeaway: 'For conscious hypoglycemia (<3.9 mmol/L), give 15 g fast sugar immediately and recheck in 15 minutes.',
      },
    },
    {
      id: 'nephron-diabetic-polyuria',
      organ: 'nephron',
      stepIndex: 3,
      correctIndex: 1,
      verifyParams: {
        bloodGlucose: 15.8,
        glomerularPressure: 60,
        oncoticPressure: 30,
      },
      zh: {
        scenario:
          '近几周总觉得口干、夜里频繁起夜排尿，体重也莫名掉秤，今天自测随机血糖高达 15.8 mmol/L。下面哪种应对思路是对的？',
        options: [
          '尿多是因为水喝多了，赶紧少喝水憋住就能减少排尿',
          '说明血糖已突破 10 mmol/L 肾糖阈引发渗透性利尿，应补充白开水并尽快就医查血糖与酮体',
          '只要没有疼痛就只是上火，多喝几杯鲜榨果汁润燥即可',
        ],
        explanation:
          '当血糖超过 ~10.0 mmol/L 肾糖阈，近曲小管 SGLT2 转运体满负荷，多余葡萄糖漏入终尿并像海绵一样把水分一起拖出体外（渗透性利尿）。此时强行限水会加速高渗脱水，喝含糖果汁更会火上浇油。',
        takeaway: '高血糖伴多饮多尿是肾糖阈溢出的渗透性利尿信号：补白水防脱水、尽快就医排查糖尿病及酮症。',
      },
      en: {
        scenario:
          'Over the past few weeks you have felt constantly thirsty, woken up repeatedly to urinate, and lost weight unexpectedly. A random glucose check reads 15.8 mmol/L. What is the right move?',
        options: [
          'Cut back on drinking water so you stop urinating so often',
          'Recognize osmotic diuresis above the ~10 mmol/L renal threshold—hydrate with plain water and see a doctor promptly for glucose and ketone testing',
          'Drink fresh fruit juice to replenish lost fluids and energy',
        ],
        explanation:
          'Above ~10.0 mmol/L, proximal tubule SGLT2 transporters saturate; spilled glucose traps water in the urine (osmotic diuresis). Restricting water accelerates severe dehydration, while sugary juice drives blood glucose even higher.',
        takeaway: 'Polyuria and thirst at high glucose mean osmotic diuresis: drink plain water and get prompt clinical evaluation for diabetes and ketones.',
      },
    },
  ],

  stomach: [
    {
      id: 'stomach-night-reflux-posture',
      organ: 'stomach',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        acidLoad: 7.4,
        lesTone: 9,
        mucosaBarrier: 84,
        posture: 'left_side',
      },
      zh: {
        scenario:
          '吃完夜宵不到一小时躺下，胸口很快泛起烧心和酸水倒流。此时身边没有抑酸药，哪种临时动作最合乎解剖原理？',
        options: [
          '抬高上半身或转为左侧卧位，借助胃底天然位置把胃酸留在低处',
          '转身右侧卧，再喝一大杯热牛奶“中和并包住胃酸”',
          '平躺深呼吸忍一忍，等胃慢慢排空',
        ],
        explanation:
          '胃底位于人体左侧：左侧卧时胃底低于贲门（LES），像一个天然储酸袋把胃酸留在下方；平躺或右侧卧会让酸液直接浸泡松弛的 LES 阀门。牛奶虽短暂稀释，但其脂肪与蛋白质反而延缓胃排空并刺激后续胃酸分泌。',
        takeaway: '夜间烧心别右侧卧也别靠猛喝牛奶：垫高上身或左侧卧，利用重力立刻降低胃酸倒流。',
      },
      en: {
        scenario:
          'Less than an hour after a late meal, you lie down and feel burning acid rising into your chest with no antacids nearby. Which immediate adjustment matches stomach anatomy?',
        options: [
          'Elevate your upper body or roll onto your left side so the gastric fundus sits below the cardia',
          'Roll onto your right side and drink a large glass of warm milk to coat the acid',
          'Stay flat on your back and breathe deeply until the stomach empties',
        ],
        explanation:
          'The gastric fundus sits on the left: left-side lying creates a gravity pocket below the lower esophageal sphincter (LES), whereas flat or right-side lying pools acid directly against a relaxed LES. Milk briefly buffers pH but its fat and protein trigger rebound acid secretion.',
        takeaway: 'For nighttime heartburn, elevate your torso or lie on your left side—gravity works faster and safer than a late glass of milk.',
      },
    },
    {
      id: 'stomach-empty-ibuprofen',
      organ: 'stomach',
      stepIndex: 1,
      correctIndex: 2,
      verifyParams: {
        acidLoad: 7.2,
        lesTone: 19,
        mucosaBarrier: 32,
        posture: 'upright',
      },
      zh: {
        scenario:
          '连着熬夜加班没吃早饭，偏头痛发作想吃一片布洛芬（NSAIDs）顶住。为什么医生反复提醒这类止痛药尽量不要空腹单服？',
        options: [
          '空腹吃会完全不被吸收，药效归零',
          '布洛芬本身是强碱，会直接腐蚀食管',
          '它会抑制 COX-1 减少前列腺素合成，削薄胃黏液-碳酸氢盐盾，空腹高酸下更易引发黏膜糜烂出血',
        ],
        explanation:
          '胃壁靠前列腺素维持厚实的黏液-碳酸氢盐屏障与黏膜血流。布洛芬等 NSAIDs 会抑制 COX-1，使屏障完整度骤降；若恰好空腹、胃腔酸度极强（pH 跌至 ~1.5），氢离子反弥散极易灼伤胃壁。',
        takeaway: '服布洛芬等 NSAIDs 前尽量先进食垫胃，且避免叠加酒精或长期自行大剂量服用；若出现黑便或剧烈上腹痛须立即停药就医。',
      },
      en: {
        scenario:
          'You skipped breakfast after an all-nighter and reach for ibuprofen (an NSAID) for a throbbing headache. Why do clinicians warn against taking NSAIDs on an empty stomach?',
        options: [
          'Empty stomachs block ibuprofen absorption completely so it will not work',
          'Ibuprofen is strongly alkaline and burns the esophagus on contact',
          'It inhibits COX-1 prostaglandins, thinning the protective mucus-bicarbonate shield right when fasting gastric acid is strongest',
        ],
        explanation:
          'Prostaglandins maintain gastric mucus, bicarbonate secretion, and mucosal blood flow. NSAIDs suppress COX-1 and strip down this defense; combined with high fasting acidity, H⁺ ions back-diffuse into the mucosa and trigger erosion or ulcer bleeding.',
        takeaway: 'Take NSAIDs with food whenever possible, avoid combining with alcohol, and stop immediately if severe epigastric pain or black tarry stools occur.',
      },
    },
  ],

  heart: [
    {
      id: 'heart-exertional-angina',
      organ: 'heart',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        heartRate: 118,
        plaqueStenosisPct: 68,
        systolicBp: 146,
        diastolicBp: 84,
      },
      zh: {
        scenario:
          '快步上楼或顶风快走时，胸骨后突然像压了块石头般闷痛，甚至牵扯左肩发沉。此时最正确的现场做法是？',
        options: [
          '立刻停步坐下休息，降低心率与心肌耗氧；若数分钟未缓解或加重，立即呼叫急救',
          '咬牙加快走完这几层楼，“活动开让血液通畅”就好了',
          '原地做几个深蹲和扩胸运动，帮心脏泵血',
        ],
        explanation:
          '当冠脉斑块狭窄接近 70%，按泊肃叶定律（阻力 ∝ 1/r⁴）血流上限已被锁死；继续快走或运动会推高心率与血压（耗氧指数飙升），同时压缩舒张期冠脉供血窗口，让缺血迅速恶化。',
        takeaway: '劳力性胸闷压榨痛是心肌供需失衡的明确警报：立刻停下静坐减负，切忌硬扛“活动开”，并尽快心内科排查冠脉狭窄。',
      },
      en: {
        scenario:
          'While hurrying up stairs into a cold wind, you feel a heavy, squeezing tightness behind your breastbone radiating toward your left shoulder. What should you do immediately?',
        options: [
          'Stop and sit down immediately to lower heart rate and O₂ demand; call emergency services if it persists or worsens',
          'Push through the last flight of stairs to “get the blood flowing”',
          'Do arm stretches and deep squats to help pump blood through the chest',
        ],
        explanation:
          'With ~70% coronary stenosis, Poiseuille’s Law (resistance ∝ 1/r⁴) caps maximum blood supply. Extra exertion drives up heart rate and systolic pressure (higher demand) while shortening diastole (less coronary filling), deepening ischemia.',
        takeaway: 'Exertional chest pressure signals myocardial supply-demand mismatch: stop and rest immediately—never try to walk it off.',
      },
    },
    {
      id: 'heart-acute-mi-redflag',
      organ: 'heart',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        heartRate: 108,
        plaqueStenosisPct: 86,
        systolicBp: 132,
        diastolicBp: 72,
      },
      zh: {
        scenario:
          '静坐看电视时突发持续胸口压榨痛超过 15 分钟，伴大汗淋漓、恶心发慌，休息后丝毫不缓解。以下哪种行动最能救命？',
        options: [
          '自己开车冲去医院，或者先躺下观察半小时看会不会自己好',
          '立刻拨打急救电话（120/911）呼叫救护车，保持原地静坐或半卧位等待',
          '猛喝几杯浓茶和热水暖胃，以为是胃痉挛',
        ],
        explanation:
          '静息下持续 >15 分钟的压榨性胸痛伴冷汗，高度提示重度斑块破裂形成血栓（狭窄逼近 90%–100%），下游心肌正在按分钟坏死。自行驾车极易在途中突发室颤晕厥，唯有救护车具备除颤与直通胸痛中心能力。',
        takeaway: '持续胸痛 >15 分钟伴大汗是急性心梗红旗：原地静卧、立刻打急救电话，绝不自行驾车或硬等。',
      },
      en: {
        scenario:
          'While sitting quietly watching TV, crushing chest pain starts and lasts over 15 minutes with cold sweats and nausea, unrelieved by rest. Which action saves the most lives?',
        options: [
          'Drive yourself straight to the hospital or lie down for 30 minutes to see if it fades',
          'Call emergency services (911/120) for an ambulance immediately and rest still while waiting',
          'Drink hot tea assuming it is a stomach spasm',
        ],
        explanation:
          'Rest chest pain lasting >15 minutes with sweating strongly points to acute plaque rupture and near-total coronary occlusion, where heart muscle dies by the minute. Driving yourself risks fatal arrhythmia behind the wheel; ambulances bring defibrillation and direct cath-lab triage.',
        takeaway: 'Unrelieved chest pain >15 min with sweating is a heart-attack red flag: call an ambulance right away—never drive yourself.',
      },
    },
  ],

  skin: [
    {
      id: 'skin-fever-rising-chills',
      organ: 'skin',
      stepIndex: 0,
      correctIndex: 1,
      verifyParams: {
        setPointC: 39.2,
        coreTempC: 37.6,
        ambientTempC: 22,
        humidityPct: 45,
      },
      zh: {
        scenario:
          '发烧刚开始时体温才 37.6°C，人却手脚冰凉、直打哆嗦起鸡皮疙瘩。家里老人说“赶紧捂两床厚被子发汗退烧”，这样对吗？',
        options: [
          '对，必须厚被子捂到满头大汗，体温才会降下来',
          '不对！此时是下丘脑调定点上调引起的“体温上升期寒战”，适度盖单被保暖即可，切忌死捂厚被阻断后续散热',
          '应该立刻用冰水全身猛浇，强行把皮肤冻凉',
        ],
        explanation:
          '感染致热原把下丘脑调定点拉高到 ~39.2°C，大脑误以为 37.6°C 太冷，于是收缩皮肤血管并寒战产热。此时强行捂厚被会导致核心体温冲得更高（儿童甚至诱发高热惊厥）；冰水猛浇则会加重寒战产热。',
        takeaway: '寒战手脚凉说明体温还在往上冲：轻柔保暖提高舒适度，等进入出汗退热期再减少衣物利散热，绝不“捂汗”。',
      },
      en: {
        scenario:
          'At the start of a fever, core temperature is 37.6°C, yet you have icy hands, goosebumps, and shivering chills. Should you pile on heavy blankets to “sweat the fever out”?',
        options: [
          'Yes—bundle under thick duvets until drenched in sweat to break the fever',
          'No—an elevated hypothalamic set point is driving shivering heat gain; use light comfort layers only and never trap heat with heavy bundling',
          'Pour ice water over your body to force skin temperature down immediately',
        ],
        explanation:
          'Pyrogens raise the hypothalamic set point toward ~39.2°C, so the brain perceives 37.6°C as cold and triggers vasoconstriction and shivering. Heavy bundling traps heat and risks dangerous temperature spikes, while ice water intensifies shivering.',
        takeaway: 'Chills mean your fever is still climbing: stay comfortably covered without bundling, and lighten layers once sweating begins.',
      },
    },
    {
      id: 'skin-muggy-heatstroke',
      organ: 'skin',
      stepIndex: 2,
      correctIndex: 2,
      verifyParams: {
        setPointC: 37.0,
        coreTempC: 40.3,
        ambientTempC: 38,
        humidityPct: 86,
      },
      zh: {
        scenario:
          '桑拿天（气温 38°C、湿度 86%）户外奔波后，同伴突然体温飙破 40°C、说话胡言乱语、站立不稳。此时首要急救措施是什么？',
        options: [
          '赶紧喂两颗布洛芬退烧药，帮他把体温降下来',
          '让他在阴凉处坐着慢慢喝热姜茶发汗',
          '立刻呼救并现场强力物理降温（脱除多余衣物、冷水淋身/湿毛巾冷敷颈腋腹股沟并强风吹拂）',
        ],
        explanation:
          '热射病（中暑）时下丘脑调定点仍停在 37.0°C，根本不是致热原引起的，因此退烧药无效甚至伤肝肾！高湿环境让汗液蒸发效率崩溃，必须立刻靠冷水传导与强风蒸发抢在脑和脏器受损前把核心体温拉下来。',
        takeaway: '高热伴意识异常是致命热射病：退烧药无效，先降温再转运——冷水 + 强风 + 立刻呼叫急救。',
      },
      en: {
        scenario:
          'After strenuous activity in 38°C heat and 86% humidity, a companion’s temperature climbs past 40°C and they become confused and unsteady. What is the top priority?',
        options: [
          'Give two ibuprofen tablets immediately to bring the fever down',
          'Have them sit in the shade sipping hot tea to induce sweating',
          'Call emergency services and start rapid active cooling right away (remove outer layers, douse with cool water/cold packs at neck, armpits, groin, and fan vigorously)',
        ],
        explanation:
          'In heatstroke, the hypothalamic set point is still normal (37.0°C), so antipyretics like ibuprofen do not work and can harm stressed kidneys and liver. High humidity cripples passive sweat evaporation—only rapid physical cooling rescues the brain.',
        takeaway: 'Core temp >40°C with confusion is heatstroke: skip fever pills, cool aggressively with water and airflow, and call emergency care.',
      },
    },
  ],

  ear: [
    {
      id: 'ear-bppv-bed-roll',
      organ: 'ear',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        otolithBurden: 75,
        headPitchDeg: 108,
        headTurnSpeed: 1.5,
        epleyStage: 0,
      },
      zh: {
        scenario:
          '清晨在床上往右一翻身，天花板瞬间剧烈旋转，恶心想吐；但一动不动稳住头，不到 40 秒天旋地转就完全停了，手脚力气和说话都正常。最对症的解决方式是？',
        options: [
          '说明脑血管堵了，马上连续输液“活血通血管”一周',
          '高度符合良性耳石症（BPPV），去耳鼻喉/神经科做 Epley 重力手法复位，把滚入半规管的耳石送回椭圆囊',
          '每天使劲左右甩头，把内耳液体“甩匀”',
        ],
        explanation:
          '典型耳石症源于碳酸钙耳石脱落后坠入后半规管，翻身时受重力拖拽内淋巴顶弯壶腹嵴帽，引发 <1 分钟的短暂假旋转。输液溶解不了结晶，唯有精准的重力手法复位（Epley）才能几分钟内治本。',
        takeaway: '与头位变化强相关、持续不足 1 分钟的剧烈旋转多为耳石症：手法复位是对因解法，别盲目挂水“通血管”。',
      },
      en: {
        scenario:
          'Rolling onto your right side in bed triggers intense room-spinning vertigo and nausea, yet holding still stops the spin completely within 40 seconds—with normal speech and limb strength. What actually fixes the root cause?',
        options: [
          'A week of IV “blood-thinning” infusions for clogged brain vessels',
          'A guided Epley canalith repositioning maneuver at ENT/neurology to roll loose crystals out of the posterior canal back into the utricle',
          'Shaking your head briskly side to side every morning to level the inner-ear fluid',
        ],
        explanation:
          'Classic BPPV happens when loose calcium carbonate otoconia slide through the posterior semicircular canal during head tilts, dragging endolymph and bending the cupula for <60 seconds. IV drips cannot dissolve crystals; Epley gravity repositioning clears them directly.',
        takeaway: 'Brief (<1 min) head-position-triggered spinning without neurological deficits points to BPPV—targeted Epley repositioning solves the mechanics.',
      },
    },
    {
      id: 'ear-stroke-befast',
      organ: 'ear',
      stepIndex: 4,
      correctIndex: 0,
      verifyParams: {
        otolithBurden: 0,
        headPitchDeg: 0,
        headTurnSpeed: 0.8,
        epleyStage: 0,
      },
      zh: {
        scenario:
          '家里长辈突然头晕持续了 3 个小时丝毫不缓解，即使一动不动还是晕，而且说话大舌头、看东西重影、走路像踩棉花往一侧偏。此时应该？',
        options: [
          '触发 BE FAST 卒中红旗！高度警惕后循环脑中风，立即呼叫急救送往卒中中心，严禁自行做耳石复位',
          '照着网上的视频在家给他做 Epley 耳石复位操',
          '吃一片晕车药先睡一晚，明天再看',
        ],
        explanation:
          '真正的耳石症单次发作一般不足 1 分钟，绝不会引起持续数小时眩晕叠加构音障碍、复视或共济失调。这些中枢神经缺损直指小脑或脑干供血受阻（后循环卒中），溶栓与取栓分秒必争。',
        takeaway: '持续眩晕叠加 BE FAST（平衡失调、复视、口角歪斜、肢体无力、言语含糊）= 立刻急诊排查脑卒中！',
      },
      en: {
        scenario:
          'An older family member develops nonstop vertigo lasting 3 hours even while lying perfectly still, along with slurred speech, double vision, and veering to one side when standing. What must you do?',
        options: [
          'Treat it as a BE FAST stroke emergency—call an ambulance to a stroke center immediately and do NOT attempt home ear maneuvers',
          'Follow an online Epley maneuver video at home to reset their inner ear',
          'Give motion-sickness medicine and let them rest overnight',
        ],
        explanation:
          'Benign ear-crystal vertigo lasts under a minute and never causes slurred speech, double vision, or limb/gait ataxia. Sustained vertigo plus central signs signals possible posterior-circulation (cerebellar/brainstem) stroke where every minute counts.',
        takeaway: 'Continuous vertigo plus any BE FAST sign (Balance, Eyes, Face, Arm, Speech) demands immediate emergency stroke evaluation.',
      },
    },
  ],

  eye: [
    {
      id: 'eye-dark-phone-glaucoma',
      organ: 'eye',
      stepIndex: 2,
      correctIndex: 2,
      verifyParams: {
        ambientLightPct: 4,
        angleWidthDeg: 14,
        aqueousProduction: 1.1,
      },
      zh: {
        scenario:
          '关灯侧躺刷手机一小时后，一只眼突然剧烈胀痛发红、看台灯周围出现彩虹般的光晕（虹视），还伴随同侧头痛和想吐。最紧迫的判断是？',
        options: [
          '只是刷手机用眼疲劳，滴点清凉缓解疲劳眼药水、早点睡就行',
          '多半是着凉引起胃肠感冒和偏头痛，吃片止痛药忍一忍',
          '高度警惕急性闭角型青光眼发作！立即开灯并火速前往眼科急诊降眼压',
        ],
        explanation:
          '暗室中瞳孔散大，周边虹膜堆积变厚，对天生前房角偏窄的人群会瞬间堵死小梁网排水口。房水只进不出导致眼压从 14 mmHg 暴涨至 45–60 mmHg，角膜水肿引发“虹视”，高压直接压迫视神经并经三叉神经诱发剧烈头痛恶心。',
        takeaway: '暗处突发单眼胀痛 + 看灯现彩虹光圈 + 恶心头痛 = 急性闭角型青光眼红旗，数小时可致不可逆失明，立刻眼科急诊！',
      },
      en: {
        scenario:
          'After scrolling your phone in a pitch-dark room for an hour, one eye turns red and painfully hard, lights show rainbow halos around them, and you feel a severe same-sided headache and nausea. What is the urgent call?',
        options: [
          'Simple digital eye strain—use cooling eye drops and go to sleep',
          'Likely a stomach bug triggering a migraine—take a painkiller and rest',
          'Suspect acute angle-closure glaucoma—turn the lights on and go to an eye emergency room immediately',
        ],
        explanation:
          'Darkness dilates the pupil and bunches the peripheral iris against a narrow drainage angle, sealing off the trabecular meshwork. Trapped aqueous humor spikes intraocular pressure from ~14 to 50+ mmHg, causing corneal halos, optic-nerve compression, and reflex nausea.',
        takeaway: 'Sudden painful red eye + rainbow halos + headache/nausea after darkness is an angle-closure glaucoma emergency—seek immediate ophthalmic care.',
      },
    },
    {
      id: 'eye-delay-drops-danger',
      organ: 'eye',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        ambientLightPct: 6,
        angleWidthDeg: 12,
        aqueousProduction: 1.2,
      },
      zh: {
        scenario:
          '如果长辈出现上述眼胀、视物雾蒙蒙、同侧偏头痛，把“看灯有彩虹圈”当成普通老花眼或白内障，自行滴抗疲劳眼药水或吃止痛药硬扛到后天，最危险的后果是什么？',
        options: [
          '持续超高眼压会在短短数小时至数天内不可逆压坏视神经纤维，导致永久性视野缺损甚至失明',
          '最多多疼两天，等眼压自己退下去视力就会完全恢复如初',
          '只会导致暂时流泪发红，不会伤及眼底视神经',
        ],
        explanation:
          '眼压飙破 50 mmHg 时，眼球后极最薄弱的筛板与视神经乳头承受持续机械压迫与缺血。神经节细胞轴突一旦死亡便无法再生；止痛药只能掩盖痛觉，丝毫打不开堵死的房角排水口。',
        takeaway: '急性高眼压是抢救视力的急诊，止痛药和普通眼药水无法降眼压——绝不拖延，也不在暗室长时间低头看屏。',
      },
      en: {
        scenario:
          'If someone mistakes acute eye ache, foggy vision, and rainbow halos for ordinary fatigue or cataracts—using over-the-counter drops or painkillers for two days—what is the gravest danger?',
        options: [
          'Sustained extreme eye pressure irreversibly crushes optic nerve fibers within hours to days, causing permanent vision loss or blindness',
          'Only extra discomfort; once the ache fades, vision returns completely to normal',
          'Temporary tearing and redness with no effect on the back of the eye',
        ],
        explanation:
          'At 50+ mmHg, intraocular pressure compresses and starves the optic nerve head at the lamina cribrosa. Dead retinal ganglion cells cannot regenerate, and painkillers only mask symptoms while the blocked angle keeps pressure sky-high.',
        takeaway: 'Never mask acute eye pain and halos with painkillers or OTC drops—rapid medical pressure lowering is the only way to save optic nerve fibers.',
      },
    },
  ],

  liver: [
    {
      id: 'liver-asian-flush-myth',
      organ: 'liver',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        alcoholUnits: 4,
        aldh2Deficient: true,
        acetaminophenMg: 0,
        fastingHours: 6,
      },
      zh: {
        scenario:
          '酒局上有人喝两口就满脸通红、心跳加速，旁人劝酒说“脸红说明代谢快，多练几次酒量就练出来了”。从肝脏代谢机制看，真相是？',
        options: [
          '确实说明酒精分解特别快，只要练出耐受就更护肝',
          '恰恰相反！这是乙醛脱氢酶（ALDH2）活性缺陷导致 1 类致癌物乙醛在体内大量堆积的警报，越“练”损伤越重',
          '脸红只是轻微皮肤过敏，喝点浓茶就能完全解掉乙醛',
        ],
        explanation:
          '乙醇先经 ADH 转为剧毒乙醛，再靠 ALDH2 转为无害乙酸。东亚人群高发的 ALDH2 变异会让乙醛代谢卡死，乙醛扩张血管引起潮红心悸，同时直接损伤 DNA 与肝细胞——“酒量练大”只是大脑钝化，乙醛毒性一分未减。',
        takeaway: '喝酒脸红是天生的乙醛蓄积预警，不是能喝也不是能练：拒酒减量才是最实在的护肝与防癌策略。',
      },
      en: {
        scenario:
          'Someone turns bright red with a racing pulse after just a few sips of alcohol, and friends say “flushing means fast metabolism—keep practicing to build tolerance.” What is the real liver physiology?',
        options: [
          'Flushing proves rapid alcohol clearance and protects the liver once tolerance develops',
          'The opposite: ALDH2 enzyme deficiency is causing toxic, carcinogenic acetaldehyde to pile up—“practicing” increases DNA and liver damage',
          'It is just mild skin warmth that strong tea neutralizes immediately',
        ],
        explanation:
          'Ethanol converts first into toxic acetaldehyde, which requires ALDH2 to clear into harmless acetate. In ALDH2 deficiency, acetaldehyde surges, triggering flushing and tachycardia while damaging hepatocytes and DNA; “tolerance” only dulls symptoms, not toxicity.',
        takeaway: 'Alcohol flush is a genetic acetaldehyde alarm—not a sign of good metabolism. Cutting back or avoiding alcohol protects both liver and esophagus.',
      },
    },
    {
      id: 'liver-coldmed-tylenol-alcohol',
      organ: 'liver',
      stepIndex: 3,
      correctIndex: 2,
      verifyParams: {
        alcoholUnits: 3,
        aldh2Deficient: false,
        acetaminophenMg: 4800,
        fastingHours: 14,
      },
      zh: {
        scenario:
          '感冒发烧没胃口饿了半天，为了好得快同时吃了两种复方感冒药，晚上又补了一片退烧药，睡前还喝了两杯酒“发汗”。这组操作最致命的风险在于？',
        options: [
          '只是胃里有点泛酸，多喝点热水就能把药排干净',
          '两种感冒药会互相抵消，导致退烧失败',
          '叠加超量对乙酰氨基酚 + 空腹 + 酒精诱导 CYP2E1，会瞬间掏空谷胱甘肽（GSH），诱发肝小叶 3 区急性肝衰竭',
        ],
        explanation:
          '多数复方感冒药都隐含对乙酰氨基酚，混吃极易突破 4000 mg/日红线；酒精还会诱导 CYP2E1 酶把更多药物转化为剧毒中间体 NAPQI，而长时间空腹让肝脏解毒盾 GSH 本就见底，最终导致暴发性肝坏死。',
        takeaway: '吃感冒退烧药必看成分表：绝不叠加含对乙酰氨基酚的药物，服药前后严禁饮酒，并避免空腹大剂量服用。',
      },
      en: {
        scenario:
          'You have barely eaten all day with a bad cold, take two different multi-symptom cold remedies plus an extra acetaminophen pill, and have a couple of drinks at night to “sweat it out.” What is the gravest danger?',
        options: [
          'Mild stomach acidity that extra water will easily wash away',
          'The cold medicines cancel each other out so the fever stays high',
          'Hidden acetaminophen overdose + fasting + alcohol-induced CYP2E1 depletes glutathione (GSH), triggering acute Zone 3 liver necrosis',
        ],
        explanation:
          'Many combination cold medicines already contain acetaminophen—stacking them pushes daily intake past toxic limits. Alcohol induces CYP2E1 to generate more toxic NAPQI while fasting drains the liver’s GSH shield, causing rapid centrilobular liver injury.',
        takeaway: 'Always check active ingredients: never stack acetaminophen-containing cold meds, never mix them with alcohol, and respect daily dose caps.',
      },
    },
  ],

  brain: [
    {
      id: 'brain-lucid-interval-watch',
      organ: 'brain',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        hematomaMl: 32,
        bleedRateMlPerHr: 18,
        headElevationDeg: 30,
      },
      zh: {
        scenario:
          '骑车摔倒磕到太阳穴，当时短暂懵了几秒，很快清醒过来觉得“只是起了个包、头有点胀，现在好好的”。回家后最稳妥的做法是？',
        options: [
          '既然现在能走能说就完全没事，锁门倒头睡到明天下午',
          '高度警惕硬膜外血肿的“中间清醒期”：尽快就医评估，且 24–48 小时内必须有人陪同严密观察意识变化',
          '赶紧吃两片强效安眠药和止痛药好好休息',
        ],
        explanation:
          '按门罗-凯利定容学说，颅骨像刚性保险箱。早期出血（0–40 mL）会被挤出的脑脊液悄悄缓冲，颅内压看似平稳，让人误以为没事（中间清醒期）；一旦缓冲耗尽，颅内压会在短时间内指数飙升引发致命脑疝。',
        takeaway: '头部撞击后“暂时清醒”不等于安全：远离镇静安眠药、24–48 小时持续观察，有头痛加重或嗜睡立刻急诊头颅 CT。',
      },
      en: {
        scenario:
          'After falling off a bike and striking your temple, you felt dazed for a few seconds but quickly felt clear-headed with only a mild ache and a bump. What is the safest plan at home?',
        options: [
          'Since you can walk and talk normally, lock the bedroom door and sleep undisturbed until tomorrow afternoon',
          'Watch for an epidural hematoma “lucid interval”: seek medical evaluation and ensure 24–48 hours of close observation without sedatives',
          'Take a strong sleeping pill and painkiller right away so you can rest deeply',
        ],
        explanation:
          'Under the Monro-Kellie doctrine, the skull is a rigid fixed volume. Early bleeding (0–40 mL) is masked as CSF squeezes out, keeping ICP deceptively mild (the lucid interval). Once that buffer runs dry, ICP rockets upward exponentially.',
        takeaway: 'Feeling fine right after a head impact does not rule out intracranial bleeding: avoid sedatives and monitor closely for 24–48 hours.',
      },
    },
    {
      id: 'brain-herniation-emergency',
      organ: 'brain',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        hematomaMl: 76,
        bleedRateMlPerHr: 28,
        headElevationDeg: 15,
      },
      zh: {
        scenario:
          '头部磕碰几小时后，伤者突然剧烈头痛加重、呈喷射状呕吐、喊名字越来越难叫醒，仔细看一侧瞳孔比另一侧明显散大。此刻必须？',
        options: [
          '立即呼叫急救并火速行急诊头颅 CT 与神经外科抢救！在确保颈椎安全前提下保持气道通畅、头颈中立微抬约 30°',
          '以为是吃坏东西胃肠不适，喂点止吐药和温水继续观察',
          '把头放低垫高双脚，帮助血液往大脑流',
        ],
        explanation:
          '剧烈头痛 + 喷射性呕吐 + 意识进行性下降 + 单侧瞳孔散大，说明颅内压已冲破代偿拐点并压迫动眼神经与脑干（小脑幕切迹疝危象）。头低脚高会阻断颈静脉回流、让颅内压雪上加霜；喂水极易误吸窒息。',
        takeaway: '头外伤后出现喷射性呕吐、嗜睡难醒或瞳孔不等大 = 脑疝最高级红旗：立即急救、禁食水、严禁头低位，争分夺秒做 CT 与减压。',
      },
      en: {
        scenario:
          'Hours after a head injury, the person develops worsening headache, forceful vomiting, growing drowsiness, and one pupil noticeably larger than the other. What must happen immediately?',
        options: [
          'Call emergency services for immediate CT and neurosurgical rescue! Keep the airway clear, neck neutral, and head gently elevated ~30° if spine-safe',
          'Give anti-nausea medicine and water assuming a stomach upset',
          'Lower the head and elevate the feet to send more blood to the brain',
        ],
        explanation:
          'Worsening headache, projectile vomiting, declining alertness, and an unequal dilated pupil signal exhausted cranial compliance and impending brainstem herniation compressing the oculomotor nerve. Lowering the head blocks venous outflow and spikes ICP further; oral fluids risk aspiration.',
        takeaway: 'Projectile vomiting, deepening drowsiness, or unequal pupils after head trauma is a brain-herniation emergency—call EMS immediately, nothing by mouth, never head-down.',
      },
    },
  ],

  vein: [
    {
      id: 'vein-unilateral-calf-swelling-no-massage',
      organ: 'vein',
      stepIndex: 3,
      correctIndex: 1,
      verifyParams: {
        sittingHours: 8.5,
        anklePumpPerHr: 0,
        calfMassageForce: 76,
      },
      zh: {
        scenario:
          '坐了 9 小时红眼航班落地后，发现左小腿比右小腿明显粗了一圈、发胀压痛、皮肤微微发烫。你以为是久坐抽筋水肿，家人提议“热水泡脚再使劲揉按疏通一下”，正确做法是？',
        options: [
          '立刻用 45°C 热水泡脚并请人用力推拿小腿肚，把淤血揉散',
          '严禁热敷、严禁按摩揉捏！减少患肢剧烈活动，尽快前往医院行下肢深静脉超声排查深静脉血栓（DVT）',
          '立刻快跑 3 公里把小腿“活动开”，促进血液循环',
        ],
        explanation:
          '长途久坐失去小腿肌肉泵极易在深静脉瓣窦内长出脆弱的红血栓（DVT），导致单侧小腿突发肿胀压痛。此时热敷扩张血管或外力揉捏、剧烈奔跑，极易把尚未机化牢固的血栓整块挤脱，顺下腔静脉直冲右心与肺动脉主干，诱发致命急性肺栓塞（PE）！',
        takeaway: '久坐/术后单侧小腿突发肿痛 = DVT 高危信号：绝不热敷、绝不按摩、绝不猛跑，尽快医院做静脉超声。',
      },
      en: {
        scenario:
          'After a 9-hour cramped flight, your left calf is noticeably thicker than the right, aching, tight, and slightly warm. Your family suggests soaking in hot water and massaging it deeply to relieve the “cramp.” What is the safe action?',
        options: [
          'Soak in hot water and massage the calf firmly to break up the stagnation',
          'NEVER massage or apply heat! Keep the leg still and go promptly for a leg venous Doppler ultrasound to rule out DVT',
          'Go for a brisk 3 km run to get blood moving again',
        ],
        explanation:
          'Hours of motionless sitting shut down the calf muscle pump, breeding a fragile red clot inside deep venous valve sinuses (DVT) that causes unilateral calf swelling and pain. Heat vasodilation or massage shear can dislodge the clot straight up to the pulmonary arteries—triggering fatal pulmonary embolism (PE).',
        takeaway: 'Sudden one-sided calf swelling and pain after prolonged sitting is a DVT red flag: no massage, no hot compress—get urgent venous ultrasound.',
      },
    },
    {
      id: 'vein-hourly-ankle-pump',
      organ: 'vein',
      stepIndex: 0,
      correctIndex: 0,
      verifyParams: {
        sittingHours: 6.0,
        anklePumpPerHr: 28,
        calfMassageForce: 0,
      },
      zh: {
        scenario:
          '连续赶工写代码或坐 8 小时高铁/长途航班，实在没法频繁离开座位走动。哪种简单动作最符合生理学原理，能直接预防深静脉血栓？',
        options: [
          '每小时做 20–30 次“勾脚背→绷脚尖”完整踝泵运动，配合适量喝水，主动激活小腿比目鱼肌肌肉泵',
          '全程翘二郎腿并把腿紧紧蜷在座位下方，减少腿部晃动',
          '少喝水避免跑厕所，一直静坐到目的地再活动',
        ],
        explanation:
          '下肢深静脉埋在小腿比目鱼肌与腓肠肌之间，配合单向双叶瓣膜组成人体的“第二心脏”。每小时主动勾绷脚踝 20–30 次，就能周期性挤压深静脉，把静水压从 ~90 mmHg 骤降至 ~25 mmHg 并冲刷瓣窦死角；而翘二郎腿压迫腘静脉 + 少喝水血液浓缩，恰好凑齐血栓高危组合。',
        takeaway: '久坐防血栓三件套：每小时 20–30 次完整踝泵、多喝水防血液浓缩、不翘二郎腿。',
      },
      en: {
        scenario:
          'During an 8-hour flight or marathon desk session when you cannot walk around freely, which simple habit directly prevents deep vein thrombosis physiologically?',
        options: [
          'Perform 20–30 full ankle pumps (flex foot up, point toes down) every hour plus stay hydrated to fire the calf muscle pump',
          'Keep your legs tightly crossed under the seat to minimize movement',
          'Avoid drinking water so you do not have to get up until arrival',
        ],
        explanation:
          'Deep leg veins run inside the soleus and gastrocnemius muscles with one-way bicuspid valves—forming your "second heart." Hourly ankle pumps squeeze deep veins, cutting ankle venous pressure from ~90 to ~25 mmHg and flushing valve sinuses, whereas crossed legs and dehydration accelerate Virchow stasis.',
        takeaway: 'Desk & flight DVT shield: 20–30 full ankle pumps every hour, stay hydrated, and uncross your legs.',
      },
    },
  ],

  spine: [
    {
      id: 'spine-geyou-slouch-sponge',
      organ: 'spine',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        lumbarFlexionDeg: 32,
        loadAndHoldKg: 6,
        hipHingeAndBreakPct: 12,
      },
      zh: {
        scenario:
          '周末在沙发上“葛优躺”追剧或塌腰伏案赶作业连续 3 小时，虽然没搬任何重物，站起来时却觉得下腰僵痛、甚至隐隐往臀部发酸。背后的椎间盘生理机制是？',
        options: [
          '只是腰部肌肉受凉，继续半瘫着贴暖宝宝最利于椎间盘回弹',
          '塌腰反弓让前侧椎体楔形压迫、把髓核持续挤向后外侧薄弱区，同时静态高压锁死了椎间盘的“海绵效应”营养交换——每隔 40–50 分钟起身走动并维持中立位才是根本解法',
          '成人椎间盘内布满粗大血管，静坐不动时血流灌注反而最充足',
        ],
        explanation:
          '成人椎间盘几乎没有血管，全靠行走与姿势切换时的“受压排废 → 减压吸水”海绵效应经软骨终板交换葡萄糖和水分。葛优躺与久坐塌腰不仅让椎间盘内压升至直立时的 1.8–2.2 倍，还把髓核持续往后外侧挤压，一边让纤维环慢性劳损，一边让椎间盘陷入缺水缺氧。',
        takeaway: '“葛优躺”看似省力实则最伤腰：每 45 分钟起身伸展走动 2 分钟，给椎间盘做一次“海绵回弹换水”。',
      },
      en: {
        scenario:
          'After 3 uninterrupted hours of slouched sofa lounging or slumped desk work—without lifting anything heavy—your lower back feels stiff and aches into one glute when standing up. What is happening inside the lumbar disc?',
        options: [
          'Only chilled back muscles—staying slouched with a heat patch lets the disc recover fastest',
          'Lumbar kyphotic slouching wedges the front of the disc, pushing the nucleus posterolaterally while static pressure stalls the sponge-effect nutrient exchange—standing and walking every 45 min with neutral lordosis addresses the cause',
          'Adult discs have dense arteries, so motionless sitting maximizes nutrient blood flow',
        ],
        explanation:
          'Adult intervertebral discs are virtually avascular; they rely on cyclic loading and unloading ("sponge effect") across porous cartilaginous endplates to pump fluid and glucose. Slouching elevates intradiscal pressure ~2× above standing while steadily wedging the nucleus backward into thinner posterior annular rings.',
        takeaway: 'Slouching feels effortless to muscles while starving and wedging the disc: stand and walk 2 minutes every 45 minutes to re-hydrate the sponge.',
      },
    },
    {
      id: 'spine-lift-hip-hinge',
      organ: 'spine',
      stepIndex: 4,
      correctIndex: 0,
      verifyParams: {
        lumbarFlexionDeg: 8,
        loadAndHoldKg: 20,
        hipHingeAndBreakPct: 92,
      },
      zh: {
        scenario:
          '地上有一箱约 20 公斤的饮用水或快递需要搬上桌。哪种发力姿势最能防止髓核被瞬间挤破后外侧纤维环、顶到坐骨神经根？',
        options: [
          '贴近重物、屈髋屈膝下蹲、收紧核心保持腰背挺直中立，把箱子抱紧身体用臀腿垂直发力站起',
          '双腿打直直接弯腰一把拎起，顺势猛地拧腰把箱子甩上桌，减少膝盖弯曲',
          '离箱子半米远弯着腰伸直双臂抓起，让手臂把重量分担掉',
        ],
        explanation:
          '腰椎前屈配直腿提重会把上半身与重物的力臂拉长数倍，椎间盘内压可飙升至 2.2–2.5 MPa，并在前侧形成剧烈楔形挤压、把髓核狠狠推向后外侧神经根。屈髋屈膝并让重物紧贴躯干能把力臂缩到最短、保持脊柱中立，让椎间盘压力直接砍半且受力均匀。',
        takeaway: '搬重物护腰口诀：贴近重物、屈髋屈膝、腰背打直、臀腿发力、绝不弯腰加拧腰！',
      },
      en: {
        scenario:
          'You need to lift a 20 kg crate of water from the floor onto a table. Which lifting strategy best prevents an acute posterolateral disc herniation onto the sciatic nerve root?',
        options: [
          'Step close, hinge at the hips and bend your knees, brace your core with a neutral spine, hug the box tight, and drive up with glutes and legs',
          'Keep legs straight, round your lower back to grab it quickly, and twist your torso onto the table to spare your knees',
          'Stand half a meter back and reach forward with straight arms so your arms carry the load',
        ],
        explanation:
          'Straight-leg bending multiplies the anterior lever arm and wedges L4–L5 anteriorly, spiking intradiscal pressure above 2.2 MPa and driving the nucleus toward the exiting nerve root—especially if combined with twisting. Hip-hinge squatting with the load close cuts disc pressure roughly in half and preserves uniform axial loading.',
        takeaway: 'Lift safe: load close, hinge hips & bend knees, brace neutral spine, drive with legs—never combine heavy bending with twisting.',
      },
    },
  ],

  airway: [
    {
      id: 'airway-coughable-no-water',
      organ: 'airway',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        swallowPhasePct: 12,
        obstructionPct: 48,
        intervention: 'encourage_cough',
        thrustForcePct: 0,
      },
      zh: {
        scenario:
          '聚餐吃年糕时，同伴突然呛到涨红了脸，但依然能发出响亮的剧烈咳嗽、也能用力吸进气。有人端来热茶喊“快喝水顺下去”，还有人想站在后面拍他的背。此时最稳妥的做法是？',
        options: [
          '赶紧喝一大口温水或吞口米饭，把卡住的食物顺进食管',
          '切忌喂水、切忌吞饭也别乱拍背！站在身旁密切守护，鼓励他身体微前倾继续用力咳嗽，直到异物自行咳出',
          '马上用力直立拍打后背并伸手指进嘴里盲抠',
        ],
        explanation:
          '能大力咳嗽说明气道仍留有通气缝隙（不完全梗阻），人体主动深吸气后的爆发式咳嗽气压可达 65–95 cmH₂O，排异效率远超徒手外力。此时喂水、吞饭团或直立拍背，反而可能把异物顺势往下怼进声门深处，把“能咳出”变成致命完全窒息！',
        takeaway: '能用力咳嗽、能发声时 = 严禁喂水、吞饭或乱拍背，身旁守护并鼓励其继续用力咳嗽。',
      },
      en: {
        scenario:
          'At dinner, a friend chokes on chewy rice cake. Their face turns red, yet they are still coughing loudly and pulling air in. Someone offers warm tea to “wash it down” while another moves to slap their upright back. What is safest?',
        options: [
          'Have them drink a big gulp of water or swallow rice to push it into the esophagus',
          'Give NO water and do NOT slap their back—stay right beside them, lean them slightly forward, and encourage strong coughing until it clears',
          'Slap their upright back firmly and sweep blindly inside the mouth with your fingers',
        ],
        explanation:
          'A loud, forceful cough proves airflow still passes around the bolus (partial obstruction), generating 65–95 cmH₂O of natural clearing pressure—stronger than external maneuvers. Drinking water, swallowing food, or upright slapping risks wedging the object deeper into complete blockage.',
        takeaway: 'If the person can cough forcefully and speak, never give water or interfere—stay close and encourage continuous coughing.',
      },
    },
    {
      id: 'airway-silent-heimlich-cannon',
      organ: 'airway',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        swallowPhasePct: 10,
        obstructionPct: 92,
        intervention: 'heimlich_thrust',
        thrustForcePct: 86,
      },
      zh: {
        scenario:
          '几秒后，若异物彻底卡死声门，伤者突然双手紧掐脖子、完全发不出声音、张嘴想咳却毫无气流、口唇迅速发青（意识仍清醒）。此刻必须立即？',
        options: [
          '立刻让旁人拨打 120，同时站到伤者背后环抱上腹，拳眼顶在肚脐上方两横指（胸骨剑突下），向内上方快速有力冲击（海姆立克法）',
          '继续温柔劝他自己多咳几声，或者扶他仰面平躺休息',
          '双手握拳重击其胸骨正中或猛压肚脐以下小腹',
        ],
        explanation:
          '发不出声、无咳嗽气流且双手掐脖（海姆立克征）意味着完全气道梗阻，黄金抢救窗仅约 4 分钟。上腹向内上方冲击可顶升横膈膜、瞬间压缩肺内约 2.3 L 功能残气量，按波义耳定律（P₁V₁ = P₂V₂）把胸腔瞬间加压成“生物气枪”，把卡死的异物向上顶出声门。',
        takeaway: '完全失声掐脖窒息 = 立刻海姆立克上腹内上冲击（肚脐上两指）；一旦失去意识倒地，立刻转标准心肺复苏（CPR）并呼叫 120。',
      },
      en: {
        scenario:
          'Seconds later, the bolus seals the glottis completely: the person clutches their throat silently, cannot speak or cough, moves no air, and turns bluish while still conscious. What must you do immediately?',
        options: [
          'Have someone call EMS while standing behind them to deliver quick inward-and-upward abdominal thrusts (Heimlich) two fingers above the navel, below the breastbone',
          'Keep waiting calmly for them to cough on their own or lay them flat on their back',
          'Press below the navel over the lower pelvis or keep offering sips of water',
        ],
        explanation:
          'Silent throat-clutching (universal choking sign) signals complete airway blockage with roughly a 4-minute brain hypoxia window. Inward-upward subdiaphragmatic thrusts elevate the diaphragm, compressing ~2.3 L of residual lung air via Boyle’s Law (P₁V₁ = P₂V₂) into an upward air-cannon jet that pops the bolus out.',
        takeaway: 'Silent complete choking = immediate inward-upward Heimlich thrusts above the navel; if the person collapses unconscious, start CPR right away and call EMS.',
      },
    },
  ],

  immune: [
    {
      id: 'immune-laryngeal-stridor-epi',
      organ: 'immune',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        allergenLoad: 88,
        minutesElapsed: 14,
        epinephrineDoseMg: 0,
      },
      zh: {
        scenario:
          '聚餐误食含花生酱的甜点不到 10 分钟，同伴浑身冒出大片风团，突然声音发哑、说“喉咙发紧像卡了东西”，吸气时带刺耳哨音，脸色苍白发晕。此时最先该做什么？',
        options: [
          '赶紧喂两片抗过敏药（如氯雷他定）配两大口温水顺气，先坐着观察半小时',
          '立刻呼叫急救（120/911），若备有肾上腺素笔第一时间在大腿前外侧肌注 0.3 mg，同时让其平躺（如无明显端坐困难可垫高双腿）',
          '以为是吃太急呛到了，立刻用力拍背并催吐把花生吐出来',
        ],
        explanation:
          '过敏合并“声音嘶哑、喉紧、吸气喘鸣或头晕低血压”已是致命的严重过敏反应（Anaphylaxis）：肥大细胞疯狂释放组胺，一边让全身血管暴扩致血压塌方，一边让疏松的声门黏膜剧烈水肿，按 1/r⁴ 规律气道几分钟内即可彻底堵死。口服抗组胺药起效慢（30–60 分钟）且完全无法升压消肿，唯有肌注肾上腺素（α₁ 缩血管消肿 + β₂ 舒张支气管）能第一时间救命！',
        takeaway: '过敏一旦出现声嘶、喉紧、喘鸣或头晕眼前发黑 = 立刻急救 + 首选大腿外侧肌注肾上腺素，绝不用口服抗组胺药拖延！',
      },
      en: {
        scenario:
          'Less than 10 minutes after accidentally eating a peanut dessert, a friend breaks out in hives, suddenly turns hoarse, says their throat feels tight, makes a high-pitched wheeze on inhalation, and feels faint. What must happen first?',
        options: [
          'Give two oral antihistamine tablets with water and watch for 30 minutes',
          'Call emergency services immediately, inject 0.3 mg intramuscular epinephrine into the outer mid-thigh right away if available, and lay them flat (legs elevated if tolerated)',
          'Slap their back and try to induce vomiting to clear the peanuts',
        ],
        explanation:
          'Hoarseness, throat tightness, inspiratory stridor, and dizziness mean life-threatening anaphylaxis: massive mast-cell histamine release dilates systemic vessels (shock) while swelling loose laryngeal tissue—slashing airway patency via 1/r⁴ resistance within minutes. Oral antihistamines take 30–60 min and cannot reverse shock or laryngeal edema; IM epinephrine (α₁ vasoconstriction/decongestion + β₂ bronchodilation) is the only immediate lifesaver.',
        takeaway: 'Hoarseness, throat tightness, stridor, or dizziness during an allergic reaction demands immediate EMS + outer-thigh IM epinephrine—never wait on antihistamine pills.',
      },
    },
    {
      id: 'immune-epi-posture-biphasic',
      organ: 'immune',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        allergenLoad: 88,
        minutesElapsed: 14,
        epinephrineDoseMg: 0.3,
      },
      zh: {
        scenario:
          '刚才那位同伴大腿肌注 0.3 mg 肾上腺素 5 分钟后，喉咙发紧和头晕明显缓解、风团消退，他觉得“药太神了、已经完全好了”，打算自己站起来走回家休息。正确做法是？',
        options: [
          '绝不能放行或让他猛然站起！必须保持平卧等待急救送医留观（通常 4–6 小时以上），防范肾上腺素代谢后致命的“双相反应”反弹',
          '既然喉咙不紧了就说明危机彻底解除，在家多喝点水早点睡即可',
          '赶紧扶他站起来走动几步，活动筋骨帮血液循环',
        ],
        explanation:
          '肾上腺素在体内代谢极快（半衰期仅数分钟），而肥大细胞与迟发炎症因子可能在 1–12 小时后卷土重来，引发二次喉头水肿与休克（双相反应）；此外，休克尚未彻底补液稳定时猛然站立会因重力抽空回心血量，诱发致命的“空心室综合征”心跳骤停。',
        takeaway: '打完肾上腺素症状好转 ≠ 警报解除：保持平卧勿猛站，务必前往急诊规范留观，严防二次反弹！',
      },
      en: {
        scenario:
          'Five minutes after receiving 0.3 mg IM epinephrine in the outer thigh, the friend’s throat tightness and dizziness ease markedly. They say “I feel fine now” and try to stand up and head home. What is the right call?',
        options: [
          'Keep them lying flat (do NOT let them jump upright) and transport to the ER for observation (typically 4–6+ hours) to guard against lethal biphasic rebound',
          'Since breathing feels easy again, the danger is completely over—let them walk home and rest',
          'Help them stand up and walk around to stimulate circulation',
        ],
        explanation:
          'Epinephrine wears off quickly, whereas late-phase mediators can trigger a second wave of laryngeal edema and shock 1–12 hours later (biphasic anaphylaxis). Standing upright abruptly during distributive vasodilation can also empty venous return and trigger fatal “empty ventricle” cardiac arrest.',
        takeaway: 'Rapid relief after IM epinephrine does not end the emergency: stay supine (avoid abrupt standing) and go straight to the ER for observation.',
      },
    },
  ],

  pelvis_male: [
    {
      id: 'pelvis-male-night-pain-window',
      organ: 'pelvis_male',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        torsionAngleDeg: 360,
        elapsedHours: 3.5,
        bellClapperLaxity: 80,
      },
      zh: {
        scenario:
          '凌晨 2 点，17 岁男生睡梦中突然被一侧阴囊剧痛痛醒，伴小腹牵扯痛与恶心想吐，用手托起阴囊疼痛丝毫不缓解。他不好意思叫醒家人，打算吃片止痛药忍到天亮再去医院。最关键的正确决定是？',
        options: [
          '青春期多半是上火或普通附睾发炎，先热敷吃消炎药睡到天亮再说',
          '立刻叫醒家人火速前往急诊行阴囊彩色多普勒超声！高度警惕精索/睾丸扭转，黄金保睾窗口仅 6 小时，硬扛到天亮极易永久坏死切除',
          '自己用力揉按阴囊，试图把发紧的筋“揉松”',
        ],
        explanation:
          '精索绕纵轴扭转 ≥360° 会先勒断静脉回流、迅速切断睾丸动脉血供。缺血 6 小时内手术复位保睾率高达 90%–100%，超过 12 小时保睾率跌破 20%！夜间突发剧痛、托举不缓解（Prehn 征阴性）是典型红旗，害羞硬扛或热敷揉按都会错过黄金时间窗。',
        takeaway: '单侧阴囊突发剧痛（尤其夜间痛醒、托起不缓解）= 黄金 6 小时急诊：绝不害羞硬扛、绝不热敷，立刻急诊彩超！',
      },
      en: {
        scenario:
          'At 2:00 AM, a 17-year-old wakes up with sudden severe pain on one side of the scrotum, lower-abdominal ache, and nausea; lifting the scrotum brings no relief. Embarrassed to wake family, he plans to take a painkiller and wait until morning. What is the critical right call?',
        options: [
          'Likely simple epididymitis—apply a warm compress, take painkillers, and wait until morning',
          'Wake family and go to the ER immediately for urgent scrotal color Doppler ultrasound! Suspect testicular torsion—the golden salvage window is only 6 hours',
          'Firmly massage the scrotum at home to loosen the tight cord',
        ],
        explanation:
          'Spermatic cord rotation >=360 deg chokes venous outflow and cuts off testicular arterial supply. Surgical detorsion within 6 hours saves 90–100% of testes, but waiting past 12 hours drops salvage below 20%. Waiting out of embarrassment or using heat wastes the irreversible clock.',
        takeaway: 'Sudden one-sided scrotal pain (waking from sleep, unrelieved by elevation) is a 6-hour emergency—skip embarrassment and get urgent Doppler ultrasound now.',
      },
    },
    {
      id: 'pelvis-male-pain-fading-necrosis',
      organ: 'pelvis_male',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        torsionAngleDeg: 540,
        elapsedHours: 14,
        bellClapperLaxity: 85,
      },
      zh: {
        scenario:
          '某青年突发单侧阴囊剧痛后误当发炎硬扛了 14 个小时，下午突然觉得“好像没那么钻心痛了，只是阴囊依然又红又肿”。这种疼痛减轻最危险的可能真相是？',
        options: [
          '绝非自行痊愈！持续完全缺血超过 12 小时后，睾丸实质与感觉神经末梢已发生坏死而“失去痛觉”，必须立刻急诊评估处理以防继发感染与对侧固定保护',
          '说明精索自己完全解开了，不用再去医院',
          '说明炎症正在消退，在家继续冰敷观察三天即可',
        ],
        explanation:
          '精索完全扭转（540°）超过 12 小时后，缺血坏死会同步破坏睾丸内的感觉神经纤维，造成“剧痛反而变钝”的致命假象（假性缓解）。此时不仅患侧睾丸极难保住，坏死组织还可诱发抗精子抗体或感染，且解剖变异（钟摆畸形）多为双侧，仍需急诊探查并预防性固定对侧睾丸。',
        takeaway: '扭转剧痛硬扛十余小时后突然“变钝”往往是组织坏死的信号，不是自愈——任何突发阴囊剧痛都必须第一时间就医。',
      },
      en: {
        scenario:
          'After enduring sudden one-sided scrotal pain for 14 hours assuming it was an infection, the sharp pain suddenly seems duller even though the scrotum stays swollen and tense. What is the most dangerous explanation?',
        options: [
          'NOT spontaneous recovery—after >12 hours of complete ischemia, testicular tissue and pain nerve endings undergo necrosis; urgent surgical evaluation is still mandatory',
          'The cord untwisted on its own and no hospital visit is needed',
          'The inflammation is resolving—continue home ice packs for three days',
        ],
        explanation:
          'Beyond 12 hours of 540-deg arterial cutoff, ischemic death silences intratesticular pain receptors, creating a deceptive lull. Urgent surgical care is still vital to evaluate viability, prevent necrotic complications, and fix the contralateral testis since bell-clapper anatomy is usually bilateral.',
        takeaway: 'Pain dulling after 12+ hours of severe scrotal pain can signal ischemic necrosis rather than recovery—never wait out sudden scrotal pain.',
      },
    },
  ],

  pelvis_female: [
    {
      id: 'pelvis-female-luteal-painkiller-trap',
      organ: 'pelvis_female',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        cycleDay: 23,
        intraAbdominalImpact: 76,
        delayHours: 3,
      },
      zh: {
        scenario:
          '距离下次月经还有 5 天（周期第 23 天），女生高强度跳绳/腹部受撞后突发右侧下腹撕裂样剧痛，同时觉得总想解大便（肛门坠胀感）、有点头晕冒冷汗。她以为是“提前痛经”，打算吃两片布洛芬卧床硬忍。最危险的误区在于？',
        options: [
          '只是普通痛经提前了，吃强效止痛药配热水袋热敷小腹就能睡过去',
          '绝不能吃止痛药掩盖病情或热敷！经前期黄体血管极脆，突发单侧下腹撕裂痛 + 肛门坠胀/头晕冷汗高度提示黄体破裂腹腔内出血（且须同步排除异位妊娠），必须立刻急诊妇科超声！',
          '喝一大杯红糖姜水并揉按疼痛处把淤血揉散',
        ],
        explanation:
          '排卵后第 18–26 天成熟黄体富含脆弱的新生毛细血管，剧烈运动或外力撞击极易撕裂出血。血液受重力下沉积聚在盆腔最低点（直肠子宫陷凹）刺激直肠前壁，造成极具提示意义的“肛门坠胀感”；止痛药会掩盖腹痛却止不住内出血，热敷和揉按更会加速出血诱发失血性休克！',
        takeaway: '经前突发单侧下腹撕裂痛 + 肛门坠胀/头晕冷汗 = 盆腔内出血急诊红旗：绝不吃止痛药硬扛、绝不热敷揉腹，立刻急诊超声并查 hCG！',
      },
      en: {
        scenario:
          'Five days before her expected period (cycle day 23), after intense jumping/impact, a woman feels sudden tearing right lower-abdominal pain, an urgent feeling of needing a bowel movement (rectal fullness), and lightheaded cold sweats. Assuming early cramps, she plans to take ibuprofen and use a heating pad. What is the critical danger?',
        options: [
          'It is just early period cramps—strong painkillers and a heating pad will settle it',
          'NEVER mask it with painkillers or heat! Late-luteal tearing pain + rectal fullness + dizziness signals possible corpus luteum rupture with internal bleeding (and must rule out ectopic pregnancy)—go straight to the ER for pelvic ultrasound and hCG test',
          'Drink hot ginger tea and massage the painful area to clear stagnation',
        ],
        explanation:
          'Days 18–26 feature a thin-walled, hypervascular corpus luteum prone to tearing under impact. Free blood pools in the Pouch of Douglas right against the rectum (causing rectal fullness/tenesmus). Painkillers hide the warning while bleeding silently progresses toward shock, and heat/massage worsen bleeding.',
        takeaway: 'Sudden one-sided lower-belly tearing pain + rectal pressure/dizziness before your period is an internal-bleeding red flag—no painkillers, no heat, go immediately for ER ultrasound & hCG.',
      },
    },
    {
      id: 'pelvis-female-ectopic-ruleout',
      organ: 'pelvis_female',
      stepIndex: 3,
      correctIndex: 2,
      verifyParams: {
        cycleDay: 24,
        intraAbdominalImpact: 88,
        delayHours: 6,
      },
      zh: {
        scenario:
          '接上题，患者被家人火速送到急诊后，医生在安排急诊盆腔超声的同时，第一时间要求查尿/血妊娠试验（hCG）。患者疑惑“我又没打算怀孕、只是怀疑黄体破裂，为什么要查妊娠指标”？最科学的医学原因是什么？',
        options: [
          '只是医院常规多开一项检查，可以直接拒绝不做',
          '用来判断黄体破裂后需不需要吃退烧药',
          '异位妊娠（宫外孕）破裂与黄体破裂在症状和超声积血表现上高度相似且同样致命，但后续抢救方案截然不同——对育龄期女性腹痛查 hCG 是保命的黄金安全底线',
        ],
        explanation:
          '输卵管妊娠（异位妊娠）破裂同样表现为突发单侧下腹撕裂痛、道格拉斯窝盆腔积血与失血性休克，有时甚至发生在“以为只是月经推迟几天或刚来过少量假月经”的女性身上。快速查血/尿 hCG 几分钟即可明确区分黄体破裂与致命宫外孕破裂，是全球急诊医学铁律。',
        takeaway: '育龄女性突发下腹剧痛就医时，主动配合血/尿 hCG + 盆腔超声双排查，才能既防黄体大出血、又不漏致命异位妊娠！',
      },
      en: {
        scenario:
          'At the ER for suspected corpus luteum rupture, the clinician orders an immediate pregnancy test (blood/urine hCG) alongside pelvic ultrasound. Why is checking hCG non-negotiable even if pregnancy seems unlikely?',
        options: [
          'It is just optional routine paperwork that can safely be skipped',
          'It decides whether fever medicine should be given',
          'Ruptured ectopic pregnancy mimics corpus luteum rupture almost identically (one-sided pain + pelvic hemoperitoneum) yet can be rapidly fatal and demands distinct urgent management—ruling out ectopic pregnancy via hCG is a life-saving ER rule',
        ],
        explanation:
          'Ruptured tubal ectopic pregnancy presents with the exact same sudden unilateral pain, Pouch of Douglas blood pooling, and hemorrhagic shock—sometimes even with irregular spotting mistaken for a period. A rapid hCG test separates the two within minutes and prevents missed life-threatening rupture.',
        takeaway: 'For any reproductive-age acute lower-abdominal pain, rapid hCG + pelvic ultrasound together protect against both luteal hemorrhage and missed ectopic pregnancy.',
      },
    },
  ],

  thyroid: [
    {
      id: 'thyroid-tsh-inverse-trap',
      organ: 'thyroid',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        follicleDrivePct: 18,
        iodineSupplyPct: 85,
        sympatheticStressPct: 10,
      },
      zh: {
        scenario:
          '近半年总觉得睡不够、极度怕冷、情绪低落提不起劲，吃得不多却莫名变胖脸肿。去医院抽血查甲功五项，化验单显示「TSH 明显飙高（↑↑），FT4 偏低（↓）」。这份报告最准确的生理含义是？',
        options: [
          'TSH 箭头向上代表“甲状腺激素太高了”，属于甲亢，必须赶紧严格忌碘并吃抑制甲状腺的药',
          '正好相反！TSH 是腺垂体发出的“反向催促声”——因为甲状腺分泌不足（甲减，FT4 偏低），垂体急得拉高 TSH 拼命催促，应遵内分泌医嘱评估甲减替代治疗',
          '只是近期压力大睡不好，TSH 偏高说明精力旺盛无需处理',
        ],
        explanation:
          '下丘脑-垂体-甲状腺轴遵循经典的对数-线性负反馈：血液游离 FT4 越低，对腺垂体的抑制越弱，垂体就会疯狂分泌 TSH 喊甲状腺“快干活”。因此甲减呈现“FT4↓、TSH↑↑”，而甲亢才是“FT4↑、TSH 压到接近 0”，新手看体检单最容易把 TSH 箭头方向理解反！',
        takeaway: '体检单铁律：TSH 与甲状腺功能高低永远“反着走”——TSH 飙高配 FT4 低是甲减，TSH 趋零配 FT4 高是甲亢。',
      },
      en: {
        scenario:
          'For six months you have felt constantly exhausted, cold, low-spirited, and puffy with unexplained weight gain. A thyroid blood panel shows markedly HIGH TSH (↑↑) and LOW Free T4 (↓). What does this result mean physiologically?',
        options: [
          'High TSH means excess thyroid hormone (hyperthyroidism), so you must cut iodine and suppress the thyroid',
          'The exact opposite: TSH is the pituitary’s inverse urging signal—low FT4 (hypothyroidism) removes negative feedback, driving TSH sky-high; see an endocrinologist to evaluate thyroid hormone replacement',
          'High TSH simply indicates stress and excess energy, requiring no follow-up',
        ],
        explanation:
          'The HPT axis runs on log-linear negative feedback: when thyroid follicles underproduce FT4 (hypothyroidism), the pituitary shouts louder and drives TSH upward. Conversely, excess FT4 in hyperthyroidism suppresses TSH near zero. Misreading high TSH as hyperthyroidism is the #1 lab-report trap.',
        takeaway: 'Lab rule of thumb: pituitary TSH moves opposite to thyroid output—HIGH TSH + low FT4 = hypothyroidism; near-ZERO TSH + high FT4 = hyperthyroidism.',
      },
    },
    {
      id: 'thyroid-hyper-mood-panel-check',
      organ: 'thyroid',
      stepIndex: 1,
      correctIndex: 0,
      verifyParams: {
        follicleDrivePct: 84,
        iodineSupplyPct: 105,
        sympatheticStressPct: 35,
      },
      zh: {
        scenario:
          '最近三个月无缘无故变得极其暴躁易怒、夜里失眠、平举双手能看到细微发抖、静息心跳动辄 110 次/分，明明吃得比以前多还瘦了 10 斤、特别怕热多汗。最明智的第一步做法是？',
        options: [
          '别只归咎于“脾气差或焦虑症”，尽快去医院抽一管血查“甲功五项”（TSH、FT3、FT4 等），同时暂避浓咖啡、高碘食物与剧烈运动',
          '觉得自己只是性格急躁、工作太累，买几杯冰美式提神并加大高强度夜跑发泄情绪',
          '认为消瘦说明体质虚弱，天天狂吃海带紫菜汤和大补保健品',
        ],
        explanation:
          '甲状腺激素 T3/T4 是全身细胞的代谢油门：一旦过量（甲亢），细胞线粒体产热飙升导致怕热消瘦，同时心肌 β₁ 受体密度大增令心率飙升、手抖心悸且交感神经过度兴奋引发暴躁失眠。此时喝浓咖啡或剧烈运动会火上浇油拉爆心脏，吃高碘海带更会给失控滤泡“送弹药”！',
        takeaway: '不明原因情绪暴躁 + 手抖心悸 + 怕热消瘦，或持续嗜睡抑郁 + 怕冷浮肿变胖：先花一管血查甲功五项，别盲目归咎于性格或懒惰！',
      },
      en: {
        scenario:
          'Over the past three months you have become unusually irritable and sleepless, noticed a fine hand tremor and a resting pulse around 110 bpm, felt hot and sweaty, and lost weight despite eating more. What is the smartest first step?',
        options: [
          'Do not dismiss it as just bad temper or anxiety—get a blood thyroid panel (TSH, FT3, FT4) promptly while pausing strong coffee, high-iodine kelp, and intense workouts',
          'Blame stress and drink extra espresso while doing intense late-night sprints to blow off steam',
          'Assume you are run down and eat large amounts of iodine-rich seaweed soup every day',
        ],
        explanation:
          'Excess T3/T4 pushes the body’s metabolic throttle wide open—spiking basal heat, weight loss, sympathetic agitation, and cardiac β₁ receptor sensitivity (tachycardia and tremor). Extra caffeine and intense workouts risk arrhythmia, while megadose iodine fuels overactive follicles further.',
        takeaway: 'Unexplained irritability, tremor, heat intolerance, and weight loss—or chronic fatigue, low mood, and coldness—warrant a quick thyroid blood panel before blaming personality or willpower.',
      },
    },
  ],

  tumor: [
    {
      id: 'tumor-4mm-lung-nodule-panic',
      organ: 'tumor',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        mutationLoadPct: 36,
        mmpInvasionPct: 0,
        pdl1EscapePct: 12,
      },
      zh: {
        scenario:
          '28 岁平时不吸烟，单位体检做胸部 CT 意外报告「右肺下叶 4 mm 实性小结节，边界清晰」。刷短视频越看越慌，此时最科学理性的处理方式是？',
        options: [
          '查出结节就等于早期肺癌！立刻要求医生直接微创切掉，或者每 1 个月复查一次高剂量 CT 并买“散结保健品”天天吃',
          '保持冷静：绝大多数 <5–6 mm 的孤立小结节是陈旧炎症、淋巴结或良性增生，绝不等于癌！携带影像胶片/电子片请呼吸科或胸外科评估风险，低危结节按医嘱规范随访即可',
          '花几千元抽一管“全身肿瘤标志物 12 项”代替复查，只要血液指标正常就再也不用理会任何医生建议',
        ],
        explanation:
          '高分辨率 CT 在健康成年人中检出微小肺结节的比例极高，其中 90% 以上为良性炎性瘢痕、肺内淋巴结或惰性微小结节。盲目高频做 CT 会累积无谓辐射，“散结神药”毫无循证依据，而良恶性的组织学本质取决于细胞是否异型增生并突破基底膜，需由专科医生结合大小、密度、形态与动态变化分层管理。',
        takeaway: '体检发现肺结节、甲状腺结节或息肉绝不等于癌；低危微小结节按专科指南规范随访，严防恐癌焦虑与过度手术。',
      },
      en: {
        scenario:
          'A healthy 28-year-old non-smoker gets an incidental chest CT report: "4 mm smooth solid nodule in the right lower lobe." What is the most evidence-based response?',
        options: [
          'A nodule equals early lung cancer—demand immediate surgery, repeat high-dose CT every month, and take herbal "nodule-dissolving" supplements',
          'Stay calm: the vast majority of small <5–6 mm nodules are benign scars, lymph nodes, or inflammation—NOT cancer. Have a pulmonologist or thoracic surgeon review the actual scan and follow standard risk-stratified guidelines',
          'Buy a pricey multi-cancer blood tumor-marker panel instead; if blood markers are normal, ignore all future clinical follow-up',
        ],
        explanation:
          'Modern CT detects tiny nodules in a large share of healthy adults, and over 90% are benign inflammatory granulomas or intrapulmonary lymph nodes. Frequent unnecessary scans add radiation without benefit, and "nodule-dissolving" pills lack evidence. True malignancy hinges on cellular atypia and basement membrane invasion assessed by guideline-based imaging or pathology.',
        takeaway: 'A lung nodule, thyroid nodule, or polyp is NOT automatically cancer—rely on specialist risk stratification rather than panic or overtreatment.',
      },
    },
    {
      id: 'tumor-parents-52-colonoscopy',
      organ: 'tumor',
      stepIndex: 1,
      correctIndex: 0,
      verifyParams: {
        mutationLoadPct: 58,
        mmpInvasionPct: 6,
        pdl1EscapePct: 22,
      },
      zh: {
        scenario:
          '父母今年 52 岁，平时饮食偏油腻、偶有便血被当成痔疮，且从未做过胃肠镜。亲戚推荐花 3000 元买“抽一管血查遍全身 20 种癌的肿瘤标志物豪华套餐”。你应该给父母怎么安排？',
        options: [
          '婉拒“抽血查遍全身癌”套餐，直接安排消化内科做一次「无痛胃肠镜」——既能明确便血原因，更能在腺瘤息肉或原位癌尚未突破基底膜时镜下直接切除、一次截断癌变链',
          '先花 3000 元抽血查肿瘤标志物最省事无痛苦，只要 CEA 没超标就说明胃肠道绝对没有问题，不用折腾做肠镜',
          '既然平时没剧烈腹痛，等以后出现明显消瘦或排便困难时再去做肠镜也不迟',
        ],
        explanation:
          '结直肠癌 80% 以上由良性腺瘤性息肉经 5–10 年缓慢演进而来。常规肿瘤标志物（如 CEA、CA19-9）对早期癌与癌前息肉敏感度很低，极易漏诊（假阴性）或因良性炎症虚高引发恐慌（假阳性）；而 40–45 岁以上人群做一次规范胃肠镜，能直接看清黏膜并把癌前息肉/原位病变在冲破基底膜前当场切净！',
        takeaway: '别迷信“一管血查遍全身癌”：40–45 岁以上（尤其有便血或家族史）筛查消化道肿瘤的金标准是规范胃肠镜，把息肉切在基底膜破口之前。',
      },
      en: {
        scenario:
          'Your 52-year-old parents have never had an endoscopy and occasionally dismiss mild rectal bleeding as hemorrhoids. A relative pitches a pricey "single blood draw for 20 tumor markers to screen the whole body." What should you recommend?',
        options: [
          'Skip the broad tumor-marker blood package and schedule a proper sedated colonoscopy/gastroscopy—it directly inspects the mucosa and removes precancerous polyps or in-situ lesions before they ever breach the basement membrane',
          'Take the broad blood tumor-marker panel first; as long as CEA is normal, the colon is guaranteed cancer-free and colonoscopy is unnecessary',
          'Wait until severe abdominal pain, bowel obstruction, or noticeable weight loss appears before considering a colonoscopy',
        ],
        explanation:
          'Over 80% of colorectal cancers develop slowly from adenomatous polyps over 5–10 years. Serum tumor markers like CEA have poor sensitivity for early lesions (frequent false negatives) and often rise in benign inflammation. Starting around age 40–45, direct endoscopic screening both detects early lesions and removes precancerous polyps before basement membrane invasion occurs.',
        takeaway: 'A tube of tumor markers cannot screen the whole body for early cancer—colonoscopy around age 40–45+ is the gold standard that stops colorectal cancer before it invades.',
      },
    },
  ],

  pancreas: [
    {
      id: 'pancreas-postmeal-rollercoaster',
      organ: 'pancreas',
      stepIndex: 1,
      correctIndex: 0,
      verifyParams: {
        mealGlycemicLoad: 92,
        insulinSensitivityPct: 84,
        bingeFatAlcoholPct: 16,
      },
      zh: {
        scenario:
          '中午空腹喝完一大杯全糖奶茶配大份精白米盖浇饭，1 小时后眼皮直打架、昏沉犯困，不到 3 小时又心慌手抖饿得发虚、特别想再啃甜食。这背后的生理机制与最有效的破解法是？',
        options: [
          '高 GI 精制碳水让血糖垂直冲顶，迫使胰岛 β 细胞“超调”狂喷胰岛素把血糖砸穿至低谷（反应性低血糖）；改为“先吃蔬菜和蛋白质、最后吃主食”并餐后散步 15 分钟即可明显削平峰值',
          '说明胃肠吸收太差或天生低血糖，应该饭前先喝一杯蜂蜜水并把白米饭份量加倍',
          '只要体检空腹血糖没超标就完全安全，天天这样冲峰不会对胰岛 β 细胞造成长期负担',
        ],
        explanation:
          '精制糖与白米饭吸收极快，餐后 45 分钟血糖垂直飙升突破 10 mmol/L，胰岛 β 细胞被迫超量分泌胰岛素“紧急灭火”，结果过量的胰岛素持续把血糖拉低至 <3.9 mmol/L，触发脑能量骤降（犯困）与交感警报（心慌手抖求糖）。长年累月反复超调会让外周细胞对胰岛素脱敏（锁芯生锈＝胰岛素抵抗），最终拖垮 β 细胞！先菜肉垫底可延缓胃排空，餐后轻步走 15 分钟能通过肌肉收缩不依赖胰岛素直接吃掉血糖。',
        takeaway: '防血糖过山车与胰岛素抵抗：先蔬菜蛋白、最后吃主食，再加餐后散步 15 分钟，轻松帮胰岛 β 细胞减负。',
      },
      en: {
        scenario:
          'After an empty-stomach sugary milk tea and a huge bowl of refined white rice, you crash into heavy drowsiness an hour later—then feel shaky, sweaty, and desperate for sweets 2.5 hours later. What explains this, and what fixes it best?',
        options: [
          'High-GI refined carbs spike glucose vertically, forcing beta cells to overshoot insulin and crash blood sugar below 3.9 mmol/L (reactive hypoglycemia); eat vegetables & protein before carbs and walk 15 minutes after meals',
          'Your gut absorbs poorly—drink honey water before meals and double the white rice portion',
          'As long as fasting glucose looks normal on a yearly checkup, daily glycemic spikes do not strain beta cells',
        ],
        explanation:
          'Rapidly absorbed refined carbs send postprandial glucose past 10 mmol/L, provoking an exaggerated insulin surge that overshoots and drags blood sugar into a reactive dip—causing food coma followed by adrenergic shakiness and sugar cravings. Years of hyperinsulinemia desensitize peripheral GLUT4 receptors (insulin resistance). Fiber and protein first blunt gastric emptying, while a 15-minute post-meal walk lets contracting muscle clear glucose directly.',
        takeaway: 'Flatten the glucose rollercoaster: vegetables and protein first, carbs last, plus a 15-minute walk after eating.',
      },
    },
    {
      id: 'pancreas-binge-acute-pancreatitis-redflag',
      organ: 'pancreas',
      stepIndex: 3,
      correctIndex: 1,
      verifyParams: {
        mealGlycemicLoad: 74,
        insulinSensitivityPct: 60,
        bingeFatAlcoholPct: 94,
      },
      zh: {
        scenario:
          '聚餐暴吃红油火锅、大块肥肉又猛灌烈酒后，半夜突发持续剧烈的中上腹“刀割样”绞痛，像一条束带放射到后腰背，身体前倾弯腰抱膝才稍缓，并反复恶心呕吐。此时唯一安全的应对是？',
        options: [
          '当成急性胃炎或吃撑，赶紧吞两片止痛药、猛喝几大杯温热水冲一冲，忍到天亮再去医院',
          '高度警惕急性胰腺炎（消化酶在胰管内提前激活“自我消化”），严禁吃止痛药、严禁喝水进食，立即急诊查血清淀粉酶/脂肪酶与腹部 CT',
          '自己用力顺时针按揉中上腹帮助胃排空，再喝一杯浓茶解油腻',
        ],
        explanation:
          '胰腺外分泌腺泡制造的强效消化酶平时处于“未激活酶原保险态”，经主胰管从 Vater 壶腹排入十二指肠才解锁。暴饮暴食的高脂与烈酒既刺激胰液暴增，又诱发 Oddi 括约肌痉挛或胆石堵死出口，胰管高压冲破保险，胰蛋白酶在腺体内提前激活直接开始“自我消化”引爆坏死性胰腺炎！喝水进食会再次刺激胰液分泌火上浇油，擅自吃止痛药则会掩盖腹膜炎与休克进展。',
        takeaway: '大油大酒后中上腹持续剧烈刀割痛 + 束带状向腰背放射 + 弯腰稍缓：绝不喝水、绝不吃止痛药硬扛，立刻急诊查脂肪酶/淀粉酶与腹部 CT！',
      },
      en: {
        scenario:
          'Hours after bingeing on fatty hotpot and heavy liquor, you develop relentless, knife-like upper-central abdominal pain radiating like a band to your back, easing slightly only when leaning forward, alongside repeated vomiting. What is the only safe action?',
        options: [
          'Treat it as gastritis: swallow strong painkillers, drink several glasses of warm water, and wait until morning',
          'Suspect acute pancreatitis (premature enzyme autodigestion): take NOTHING by mouth (no water, no food, no painkillers) and go straight to the ER for serum lipase/amylase and abdominal CT',
          'Massage the upper belly firmly to speed digestion and sip strong tea to cut the grease',
        ],
        explanation:
          'Pancreatic acinar enzymes are normally locked as inactive zymogens until reaching the duodenum via the Ampulla of Vater. Heavy fat and alcohol simultaneously surge secretion and trigger Sphincter of Oddi spasm or gallstone impaction—spiking duct pressure so trypsin activates inside the pancreas and digests the gland itself. Drinking water or eating fuels further enzyme release, while painkillers mask shock and necrosis.',
        takeaway: 'Severe band-like epigastric pain radiating to the back after heavy fat/alcohol (relieved slightly by leaning forward) is an ER emergency: zero food/water/painkillers—get urgent serum lipase/amylase and CT.',
      },
    },
  ],
  gallbladder: [
    {
      id: 'gb-skip-breakfast-zero-fat-stone',
      organ: 'gallbladder',
      stepIndex: 2,
      correctIndex: 1,
      verifyParams: {
        fastingHours: 18,
        mealFatGrams: 2,
        stoneBurdenPct: 52,
      },
      zh: {
        scenario:
          '为了快速减重，小陈连续半年“不吃早饭 + 午餐全水煮无油（零脂）”，每天空腹长达 17 小时。体检超声却查出胆囊内多发泥沙样胆固醇结石。从生理机制看，为什么“滴油不沾”反而更容易长胆固醇结石？',
        options: [
          '因为胆囊本身停止制造胆汁，导致胆囊壁纤维化变成石头',
          '因为胆汁由肝脏持续分泌，长期空腹且缺乏油脂触发胆囊收缩素（CCK），胆囊只进不出、胆汁被过度浓缩 10 倍以上，胆固醇过饱和析出结晶并滚雪球长大',
          '因为水煮菜里的草酸直接进入胆囊与胆汁发生钙化反应',
        ],
        explanation:
          '胆汁是肝脏 24 小时持续制造的，胆囊只负责“吸水浓缩 5–10 倍并暂存”。只有当含适量油脂的食物进入十二指肠，才会触发胆囊收缩素（CCK）让胆囊规律排空。长期空腹 >12–16 小时或极端零脂节食会让浓缩胆汁变成一潭死水，胆固醇饱和指数（CSI）突破 1.0，析出结晶并逐渐滚成胆固醇结石。',
        takeaway: '规律吃早饭、每餐保留少量健康油脂（如一颗鸡蛋、几颗坚果或一勺橄榄油），才是帮胆囊定时“换水排空”、防结石的最稳妥习惯。',
      },
      en: {
        scenario:
          'To lose weight rapidly, someone skips breakfast every day and eats strictly fat-free boiled lunches—fasting ~17 hours daily. Ultrasound then reveals cholesterol gallstones and sludge. Physiologically, why does zero-fat prolonged fasting promote cholesterol stones?',
        options: [
          'The gallbladder stops manufacturing bile and its wall turns directly into stone',
          'The liver keeps secreting bile continuously; without meal fat to trigger duodenal CCK, the gallbladder rarely empties, over-concentrating bile (>10×) until cholesterol supersaturates (CSI > 1.0) and crystallizes into stones',
          'Oxalates from boiled vegetables enter the gallbladder directly and calcify',
        ],
        explanation:
          'Hepatocytes produce bile around the clock while the gallbladder concentrates it 5–10× between meals. Dietary fat entering the duodenum triggers cholecystokinin (CCK) to empty the sac. Fasting >12–16 hours or eating zero fat causes stasis and supersaturation (CSI > 1.0), precipitating cholesterol monohydrate crystals that snowball into gallstones.',
        takeaway: 'Eating breakfast regularly with modest healthy fats (such as an egg, nuts, or olive oil) triggers gentle CCK emptying and prevents stagnant supersaturated bile.',
      },
    },
    {
      id: 'gb-postprandial-colic-charcot-redflag',
      organ: 'gallbladder',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        fastingHours: 20,
        mealFatGrams: 72,
        stoneBurdenPct: 95,
      },
      zh: {
        scenario:
          '已知有胆结石的长辈昨晚吃了顿红烧肉加火锅，餐后 1 小时突发右上腹剧烈绞痛并向右肩背放射（深吸气按压右上腹痛得屏气）；到了次日凌晨不仅没缓解，还开始高烧 39.4℃、剧烈寒战，家人发现他的眼白明显发黄。此时最正确的处理是？',
        options: [
          '立刻送急诊！右上腹痛 + 高热寒战 + 黄疸已凑齐“Charcot 三联征”，高度提示结石嵌顿合并急性化脓性胆管炎，绝不能居家硬扛或只吃止痛药',
          '这是普通吃撑引起的胃痉挛，喝杯热牛奶、吃两片布洛芬再捂被子睡到天亮观察',
          '立刻多喝几勺香油或生橄榄油“润肠排石”，把结石冲下来就不痛了',
        ],
        explanation:
          '油腻大餐触发大量 CCK 猛烈收缩胆囊，极易把结石卡死在狭窄的胆囊颈或胆总管，腔内压暴涨引爆胆绞痛与 Murphy 征。若嵌顿不解并继发胆道细菌逆行感染，就会出现危及生命的急性化脓性胆管炎（Charcot 三联征：腹痛、高热寒战、黄疸），可能迅速进展为感染性休克；喝油只会再次激发 CCK 猛缩雪上加霜！',
        takeaway: '油腻餐后右上腹绞痛切忌喝油排石或盲目止痛；一旦疼痛持续 >6 小时，或出现高热寒战、皮肤眼白发黄（Charcot 三联征），立即急诊！',
      },
      en: {
        scenario:
          'A relative with known gallstones develops severe right upper quadrant pain radiating to the right back an hour after a heavy, fatty hotpot meal. By early morning the pain has not eased, temperature spikes to 39.4°C with shaking chills, and the eyes look yellow. What is the right action?',
        options: [
          'Go to the emergency room immediately! RUQ pain + high fever/chills + jaundice equals Charcot’s triad, signaling life-threatening acute suppurative cholangitis—never wait it out or mask with painkillers',
          'Treat it as greasy indigestion with warm milk, ibuprofen, and sleep until morning',
          'Drink several spoonfuls of cooking oil to lubricate and flush the gallstone out',
        ],
        explanation:
          'A fatty feast triggers a massive CCK surge that forcefully wedges a stone into the narrow cystic neck or common bile duct, spiking intraluminal pressure (biliary colic / positive Murphy sign). Persistent obstruction invites ascending bacterial infection—acute suppurative cholangitis (Charcot triad)—which can rapidly trigger septic shock. Drinking oil only drives stronger CCK spasm.',
        takeaway: 'Never try oil flushes or mask prolonged biliary pain: persistent RUQ pain >6 hours or Charcot’s triad (pain + fever/chills + jaundice) requires immediate emergency care.',
      },
    },
  ],

  tooth: [
    {
      id: 'tooth-sipping-vs-single-meal',
      organ: 'tooth',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        sugarExposureFreq: 11,
        flossFluoridePct: 26,
        thermalStimulus: 26,
      },
      zh: {
        scenario:
          '同样是喝一杯 500 mL 的含糖奶茶：方式 A 是配着午饭 15 分钟内喝完再喝几口清水；方式 B 是放在办公桌上从早到晚每隔 20 分钟小口慢抿，喝足一整天。从牙釉质 Stephan 曲线看，哪种方式更毁牙？',
        options: [
          '方式 A 一次喝完糖浓度瞬间最高，最毁牙；方式 B 每次只喝一小口对牙齿最温和',
          '方式 B“一整天小口慢抿”毁牙严重得多！每次喝糖都会让牙菌斑产酸把牙面 pH 压破 5.5 临界脱矿线持续 30–40 分钟，慢抿一整天等于让牙釉质全天泡在酸海里完全没空再矿化',
          '只要奶茶本身总糖量相同，一次喝完和分十次喝对蛀牙风险完全一样',
        ],
        explanation:
          '蛀牙的核心不是“吃了一口多甜”，而是“牙齿在 pH < 5.5 酸海里泡了多少分钟”。牙菌斑分解糖后几分钟内就能把牙面 pH 压到 4.5–5.0 溶出钙磷离子，唾液碳酸氢盐通常需要 30–40 分钟才能把 pH 拉回安全区启动再矿化。如果每隔 20 分钟抿一口甜饮，pH 刚要抬头又被压回酸海，全天净脱矿时间暴涨数倍！',
        takeaway: '护牙铁律：宁可随正餐集中吃完甜食饮品并清水漱口，也绝不把奶茶/可乐/零食放在手边“一整天小口慢抿”。',
      },
      en: {
        scenario:
          'Compare two ways of drinking the same 500 mL sweet milk tea: Method A finishes it within 15 minutes during lunch followed by plain water; Method B sips a tiny mouthful every 20 minutes all workday. According to the Stephan pH curve, which destroys enamel far faster?',
        options: [
          'Method A hits the highest peak sugar concentration at once and causes far more cavities than gentle sipping',
          'Method B (all-day sipping) is dramatically worse! Every sip drops plaque pH below the 5.5 demineralization threshold for 30–40 minutes—sipping all day keeps enamel submerged in acid with zero time to remineralize',
          'Since total sugar grams are identical, cavity risk is exactly the same either way',
        ],
        explanation:
          'Caries depends more on cumulative minutes below critical pH 5.5 than on total sugar mass. Plaque bacteria drop surface pH within minutes, and saliva needs 30–40 minutes to buffer it back up. Sipping every 20 minutes repeatedly resets the Stephan curve downward, turning the whole day into nonstop calcium-phosphate dissolution.',
        takeaway: 'Dental rule: consolidate sweets or sugary drinks with a meal and rinse with water—never sip sweet beverages slowly all day long.',
      },
    },
    {
      id: 'tooth-pulpitis-vs-sensitivity',
      organ: 'tooth',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        sugarExposureFreq: 10,
        flossFluoridePct: 12,
        thermalStimulus: 96,
      },
      zh: {
        scenario:
          '以前喝冰水只是短暂酸一下、吐掉冰水几秒就不痛了；但这周开始吃冷热食物后牙痛持续十多分钟不退，昨晚一平躺上床整侧牙床像心跳一样剧烈跳痛、甚至牵连太阳穴睡不着。这说明病变已经进展到了哪一步，该怎么办？',
        options: [
          '已从可逆的牙本质敏感恶化为“急性牙髓炎”——细菌突破牙本质侵入封闭牙髓腔，夜间平躺头部充血令硬壳内牙髓腔压力飙升压迫神经，抗敏感牙膏和消炎药无法根治，必须尽快挂口腔科行规范开髓引流/根管治疗',
          '只是普通“上火”或牙本质过敏，换支抗敏感牙膏、吃两盒头孢配清火中成药忍过这几天就会自己好',
          '说明这颗牙彻底没救了，只能立刻买强效止痛药硬扛等神经自己烂死就不痛了',
        ],
        explanation:
          '喝冰水“刺激在就酸、刺激撤就停”是暴露的牙本质小管流体瞬间拉扯神经末梢（Brännström 流体力学敏感）；而“冷热刺激撤去后仍持续剧痛 + 夜间平躺加重自发跳痛”则是不可逆牙髓炎的铁证！牙髓被坚硬的牙本质死死封在硬壳里无处膨胀，平躺血流增加瞬间引爆腔内高压。靠抗生素/硬扛等牙神经坏死只会让感染顺根管穿透根尖孔引发根尖周脓肿甚至颌面部蜂窝织炎！',
        takeaway: '分界红线：刺激撤走就停＝敏感/浅中龋（尽快补牙）；刺激后持续痛 + 夜间平躺剧烈跳痛＝牙髓炎，立刻口腔科规范治疗，绝不靠吃消炎药硬扛！',
      },
      en: {
        scenario:
          'Previously, ice water caused only a brief 2-second twinge that vanished immediately. This week, however, hot or cold triggers throbbing pain that lingers for 15+ minutes—and last night lying flat in bed made the whole jaw pound in sync with your heartbeat. What has happened, and what should you do?',
        options: [
          'It has progressed from reversible dentin sensitivity to irreversible acute pulpitis: infection has reached the rigid enclosed pulp chamber, where lying flat increases head blood flow and spikes intrapulpal pressure—seek prompt dental care (pulp drainage / root canal), as toothpaste or oral antibiotics cannot cure it',
          'It is still routine tooth sensitivity or “internal heat”; switch to desensitizing toothpaste and take over-the-counter antibiotics until it settles',
          'Wait it out with strong painkillers until the nerve dies on its own so the pain disappears',
        ],
        explanation:
          'Brief sharp pain that stops as soon as cold water leaves reflects Brännström hydrodynamic fluid movement in exposed dentin tubules. Lingering pain after a stimulus—and especially spontaneous nocturnal throbbing worse when lying flat—means inflammation inside the rigid pulp chamber is crushing nerves. Waiting for the nerve to necrose lets bacteria escape through the root apex into jawbone abscesses.',
        takeaway: 'Key boundary: brief pain only during cold contact = dentin sensitivity or shallow caries (fill early); lingering pain + worse nocturnal throbbing when lying flat = pulpitis—see a dentist promptly.',
      },
    },
  ],

  knee: [
    {
      id: 'knee-deep-squat-stair-overload',
      organ: 'knee',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        jointLoadIndex: 88,
        serumUricAcidUmolL: 360,
        rehabSupportPct: 26,
      },
      zh: {
        scenario:
          '长期久坐办公后突然跟风打卡“每天 150 个全深蹲 + 爬 20 层楼梯”，两周后下楼梯时膝盖内侧酸痛发紧、下蹲有弹响。背后的力学机制与最科学的应对是？',
        options: [
          '说明关节太久没活动“生锈”了，咬牙继续加大深蹲与爬楼量把软骨磨顺滑就好',
          '股四头肌尚薄弱时高频深蹲爬楼使接触应力飙破 4.5 MPa，反复夹挤半月板与透明软骨；应立刻减停高冲击深蹲爬楼，改在无痛范围内练直腿抬高/浅静蹲强肌卸荷，若出现卡住交锁或打软腿及时骨科评估',
          '从此彻底卧床少走路，24 小时紧绑最硬的护膝代替大腿肌肉支撑',
        ],
        explanation:
          '平路步行膝关节接触应力约 1.5–2 MPa，而缺乏肌力保护的反复全深蹲与爬楼会把接触应力推破 5 MPa，对半月板后角与透明软骨造成持续剪切磨损。透明软骨几乎无血管再生能力，带痛硬练只会加速撕裂；但彻底不动又会让软骨失去滑液营养并加重肌萎缩。暂停高冲击、无痛练强股四头肌才是治本卸荷之道。',
        takeaway: '护膝的底层逻辑是“减高冲击 + 练强股四头肌”，出现机械交锁或打软腿红旗应及时看骨科。',
      },
      en: {
        scenario:
          'After months of desk work, you suddenly jump into 150 deep squats and 20 flights of stairs daily. Two weeks later, walking downstairs causes deep medial knee ache and clicking. What explains this, and what is the smartest response?',
        options: [
          'The joint is just rusty—push through more squats and stairs until the cartilage smooths out',
          'With weak quadriceps, repeated deep squats and stairs spike tibiofemoral stress past 4.5 MPa, shearing the meniscus and hyaline cartilage; pause high-impact squats/stairs, build quad strength in painless ranges, and seek orthopedic care if locking or giving-way occurs',
          'Stop walking altogether and wear a tight rigid knee brace 24/7 to replace thigh muscles',
        ],
        explanation:
          'Unguarded deep flexion and stair impact drive contact stress above 5 MPa directly into the meniscus and avascular hyaline cartilage. Pushing through pain accelerates wear, while total immobility starves cartilage of synovial exchange and weakens thigh stabilizers. Pausing high-impact overload while strengthening the quadriceps offloads the joint safely.',
        takeaway: 'Protect knees by trimming deep impact and building quadriceps strength—see orthopedics promptly for locking or instability.',
      },
    },
    {
      id: 'knee-acute-gout-fever-redflag',
      organ: 'knee',
      stepIndex: 2,
      correctIndex: 2,
      verifyParams: {
        jointLoadIndex: 42,
        serumUricAcidUmolL: 580,
        rehabSupportPct: 35,
      },
      zh: {
        scenario:
          '既往体检血尿酸常在 560 μmol/L 左右，昨晚海鲜啤酒夜宵又吹了一夜空调，凌晨膝关节骤然剧痛、红肿发亮、摸起来滚烫。以下做法中唯一安全且符合生理机制的是？',
        options: [
          '立刻用滚烫热水敷膝盖并用活血药酒大力揉按，把关节里的尿酸结晶“揉化冲散”',
          '照常晨跑出汗排酸，同时不管有没有发烧都在家硬扛几天等消肿',
          '这是血尿酸跨过 420 μmol/L 过饱和线叠加受凉析出针状 MSU 结晶引爆的急性滑膜炎：立即制动抬高患肢、严禁热敷揉按、足量饮白水并尽快规范就医；若伴高热寒战则立即急诊排除化脓性关节炎',
        ],
        explanation:
          '血尿酸超过 420 μmol/L 溶解极限后，高嘌呤/酒精叠加夜间受凉降温会迅速在滑膜缘析出针状单钠尿酸盐结晶，引爆 NLRP3 炎症风暴与大量滑膜充血积液。热敷与大力揉按会进一步扩张充血血管、成倍加剧肿痛；更关键的是，若单关节红肿滚烫同时合并高热寒战，必须立刻急诊排查会在 24–48 小时内毁坏软骨的化脓性关节炎！',
        takeaway: '急性红肿热痛膝关节：严禁热敷揉按，制动抬高并尽快就医；合并发热寒战立刻急诊排查化脓性关节炎！',
      },
      en: {
        scenario:
          'With baseline serum uric acid around 560 μmol/L, you have a late-night seafood-and-beer meal under cold AC and wake at 3 AM with an intensely painful, red, hot, swollen knee. Which response is both physiologically sound and safe?',
        options: [
          'Apply very hot compresses and massage the knee vigorously to dissolve and flush out the crystals',
          'Go for a morning jog to sweat out uric acid and wait it out at home even if a fever starts',
          'Urate above the 420 μmol/L solubility line plus cooling precipitated needle-like MSU crystals and acute synovitis: rest and elevate immediately, avoid heat or massage, hydrate with plain water, and seek prompt medical care—or immediate ER if fever/chills occur to rule out septic arthritis',
        ],
        explanation:
          'Supersaturated urate (>420 μmol/L) precipitates needle-like MSU crystals more readily when joints chill, triggering intense synovial capillary leak and effusion. Heat and forceful massage worsen vascular leak and pain. Crucially, a hot swollen joint paired with fever or chills is a medical emergency requiring urgent ER evaluation to rule out destructive bacterial septic arthritis.',
        takeaway: 'Hot swollen knee: never heat or massage—rest, elevate, seek prompt care, and go straight to the ER if fever or chills develop.',
      },
    },
  ],

  colon: [
    {
      id: 'colon-low-fiber-constipation-detox-tea',
      organ: 'colon',
      stepIndex: 2,
      correctIndex: 0,
      verifyParams: {
        dietaryFiberGrams: 10,
        transitSpeedPct: 20,
        mucosaRiskLoadPct: 30,
      },
      zh: {
        scenario:
          '长期久坐、爱吃外卖精米面且几乎不吃青菜的上班族，经常 3–4 天才排一次布里斯托 1–2 型干硬羊粪便。想从生理机制根本改善，最科学安全的做法是？',
        options: [
          '1–2 周内循序将蔬菜/全谷/豆类膳食纤维提升至 25–30 g/天并同步足量饮水、配合每日步行与晨起规律如厕，借纤维锁水与产丁酸温和恢复 24–36 h 传输窗',
          '每天网购含番泻叶、大黄的“网红清肠排毒茶”强行拉稀，把肠道“宿便”彻底排空',
          '彻底戒断喝水并猛啃纯干麦麸，靠粗糙干渣把大便硬顶出来',
        ],
        explanation:
          '结肠滞留超过 65 小时后，黏膜会持续把食糜里的水分抽干（回吸收 >1460 mL）变成干硬球，同时低纤维让肠道菌群缺乏发酵底物、丁酸跌破 8 mM 削弱黏液屏障。循序补充多样膳食纤维并同步足量饮水，既能靠可溶性纤维像海绵锁水软化粪便，又能让菌群产丁酸滋养隐窝黏膜；而长期滥用含蒽醌类（番泻叶/大黄）的刺激性清肠茶会损伤肠神经并诱发结肠黑变病，缺水干吃粗纤维则更易加重干堵胀气。',
        takeaway: '破解慢传输便秘的黄金组合：循序加纤维 + 同步足量喝水 + 规律运动与晨起如厕，拒绝长期依赖刺激性清肠茶。',
      },
      en: {
        scenario:
          'A sedentary office worker eating mostly refined takeout with almost no vegetables passes hard, dry Bristol Type 1–2 pellets every 3–4 days. Which approach fixes the underlying physiology most safely?',
        options: [
          'Gradually increase diverse plant fiber (vegetables, whole grains, legumes) to 25–30 g/day over 1–2 weeks alongside generous hydration, daily walking, and a relaxed morning toilet routine',
          'Drink online herbal "detox" teas containing senna and rhubarb every day to flush out "toxic retained stool"',
          'Cut back on water and eat dry coarse bran alone to scrape stool downward',
        ],
        explanation:
          'When colonic transit stretches beyond 65 hours, mucosa keeps extracting water (>1460 mL/day) into hard dry pellets while low fiber starves commensals of butyrate. Pairing gradual fiber with ample water lets soluble fiber trap moisture and boosts butyrate-driven mucus protection; chronic stimulant anthraquinone teas risk rebound motility dependence and melanosis coli, while dry bran without water worsens impaction.',
        takeaway: 'Restore the 24–36 h window safely with gradual fiber + ample water + daily movement—not chronic stimulant detox teas.',
      },
    },
    {
      id: 'colon-age45-polyp-bleeding-screening',
      organ: 'colon',
      stepIndex: 3,
      correctIndex: 1,
      verifyParams: {
        dietaryFiberGrams: 11,
        transitSpeedPct: 34,
        mucosaRiskLoadPct: 86,
      },
      zh: {
        scenario:
          '一位 48 岁、平时饮食偏爱加工肉制品且从未做过肠镜的成年人，近 1 个月反复发现大便表面带有暗红色血丝、原本规律的排便变得时而便秘时而稀软，但肚子完全不疼。最理性的应对是？',
        options: [
          '肚子不疼说明肯定没事，大便带血八成只是“上火长痔疮”，自己买点外用药膏抹抹观察半年再说',
          '牢记“腺瘤息肉与早期病变大多无痛”且年龄已超 45 岁，立即预约消化内科评估并尽快完善结肠镜检查（发现腺瘤息肉可在镜下及时切除阻断进展）',
          '只要在家吃几盒益生菌、少吃辣椒，等血丝暂时消失就完全不用去医院',
        ],
        explanation:
          '绝大多数结直肠癌由良性腺瘤性息肉历经 5–10 年缓慢演变而来，早期几乎不痛不痒！年龄 ≥45 岁叠加反复暗红便血与持续排便习惯改变，属于明确的消化科红旗信号——把便血一律当成“老痔疮”硬拖，是延误结直肠早筛最常见的原因。高质量结肠镜既能查明出血来源，还能在发现有蒂或无蒂腺瘤息肉时直接微创切除，从源头打断癌变链条。',
        takeaway: '无痛≠安全，便血≠必是痔疮：年满 45 岁常规筛查，遇到便血、黑便或持续排便习惯突变，尽快就诊消化科评估肠镜！',
      },
      en: {
        scenario:
          'A 48-year-old adult who eats plenty of processed meats and has never had a colonoscopy notices recurring dark-red streaks on stool and alternating constipation/loose stools for a month—yet feels zero abdominal pain. What is the safest action?',
        options: [
          'Assume painless bleeding is simply hemorrhoids from stress, apply over-the-counter ointment, and wait six months',
          'Recognize that adenomas and early lesions are usually painless—book a prompt gastroenterology visit for colonoscopy evaluation (which can also remove polyps on the spot)',
          'Take probiotic capsules and avoid spicy food; skip the doctor once bleeding temporarily pauses',
        ],
        explanation:
          'Most colorectal cancers evolve silently over 5–10+ years from painless adenomatous polyps. Age >=45 combined with persistent hematochezia and a month-long bowel habit shift are clear red flags—dismissing rectal bleeding as routine hemorrhoids is a major cause of delayed care. Colonoscopy directly identifies the source and removes adenomas before progression.',
        takeaway: 'Painless does not mean safe, and bleeding is not automatically hemorrhoids: screen from age 45+ and evaluate persistent blood or bowel changes promptly.',
      },
    },
  ],

  sinus: [
    {
      id: 'sinus-dry-blockage-safe-rinse',
      organ: 'sinus',
      stepIndex: 3,
      correctIndex: 1,
      verifyParams: {
        allergenIrritantLoad: 42,
        mucosalDrynessColdPct: 86,
        salineIrrigationPct: 18,
      },
      zh: {
        scenario:
          '冬天暖气房呆了几天，鼻腔干塞发闷、脸颊隐隐胀痛，感觉深处有稠鼻涕怎么都出不来。以下哪种日常护理最符合鼻窦与咽鼓管生理机制？',
        options: [
          '双侧同时捏紧鼻孔使劲猛擤，再直接接一杯自来水加两勺家用食盐用力猛灌洗鼻',
          '改善室内湿度并多饮温水，身体前倾微张嘴，用约 37℃ 煮沸放凉水/无菌水配制的等渗生理盐水轻柔冲洗，并单侧交替温和清鼻',
          '把高浓度盐水狠狠压进完全堵死的一侧鼻孔，听到耳朵嗡的一声通了才算洗干净',
        ],
        explanation:
          '干冷空气会抽干纤毛底层的水样溶胶层，令纤毛摆频跌破 6 Hz、窦口鼻道复合体（OMC）受阻形成负压闷胀。双侧猛擤或蛮力高压灌洗会把鼻咽部高压分泌物反向冲进咽鼓管咽口伤及中耳，生自来水与过咸食盐则会刺激黏膜并带来污染风险；温热等渗生理盐水在张嘴前倾低压力下既能恢复纤毛润滑层，又能安全冲走稠涕。',
        takeaway: '安全护鼻铁律：37℃ 无菌/煮沸放凉水配等渗盐水、张嘴前倾轻柔冲洗、单侧交替温和擤鼻，绝不双侧猛擤或用生水硬冲！',
      },
      en: {
        scenario:
          'After several days in a dry heated winter room, your nose feels dry and stuffed with dull cheek pressure and thick mucus that will not budge. Which daily care step best respects sinus and Eustachian tube physiology?',
        options: [
          'Pinch both nostrils shut and blow as hard as possible, then forcefully flush with raw tap water and two spoons of table salt',
          'Humidify the room, hydrate well, lean forward with mouth gently open, rinse softly with lukewarm (~37°C) sterile or boiled-cooled isotonic saline, and clear gently one nostril at a time',
          'Squeeze hypertonic saline hard against a fully blocked nostril until your ear pops',
        ],
        explanation:
          'Dry air desiccates the watery periciliary sol layer, dropping ciliary beat below 6 Hz and narrowing the 2–4 mm OMC. Forceful bilateral blowing or high-pressure squeezing drives secretions backward into the Eustachian tube toward the middle ear, while raw tap water and overly salty mixes risk contamination and mucosal injury.',
        takeaway: 'Safe nasal hygiene: ~37°C sterile/boiled-cooled isotonic saline, open-mouth gentle forward tilt, and gentle one-side-at-a-time clearing.',
      },
    },
    {
      id: 'sinus-omc-blockage-redflag',
      organ: 'sinus',
      stepIndex: 2,
      correctIndex: 2,
      verifyParams: {
        allergenIrritantLoad: 92,
        mucosalDrynessColdPct: 78,
        salineIrrigationPct: 10,
      },
      zh: {
        scenario:
          '重感冒鼻塞浓涕持续十多天后不但没好，反而突然高烧、一低头额头和脸颊就剧烈跳痛，今天早晨还发现一侧眼皮明显红肿、看东西微微重影。此时最正确的决定是？',
        options: [
          '普通鼻窦闷胀很常见，继续在家喝热水硬扛几天再观察',
          '自己加倍猛冲洗鼻并用力按压红肿的眼眶周围帮助“排脓”',
          '高度警惕窦口闭塞积液并发眶周感染蔓延（明确急诊红旗），绝不挤压按揉，立刻前往医院急诊耳鼻喉/眼科评估',
        ],
        explanation:
          '筛窦与眼眶之间仅隔一层极薄的筛骨纸样板，额窦上方紧邻前颅底。当 2–4 mm 窦口鼻道复合体（OMC）严重闭塞形成高压化脓积液时，一旦出现高热、眼眶周围红肿、复视或视力改变，属于明确的眶内并发症急诊红旗，延误或按压会加速感染扩散，必须立刻急诊就医。',
        takeaway: '鼻窦炎遇到眼眶红肿/复视/视力变化、持续高热剧烈头痛或反复单侧血涕：立即就医/急诊，绝不硬扛！',
      },
      en: {
        scenario:
          'After more than 10 days of heavy congestion and thick mucus, symptoms suddenly worsen with high fever, severe throbbing brow/cheek pain worse on bending forward, and new redness/swelling around one eyelid with mild double vision. What is the safest decision?',
        options: [
          'Wait a few more days at home with hot tea since sinus pressure is common',
          'Press firmly around the swollen eyelid and flush forcefully to push trapped mucus out',
          'Recognize this as an urgent orbital/sinus red flag—do not press or delay, and seek immediate emergency ENT/ophthalmology evaluation',
        ],
        explanation:
          'Only a paper-thin lamina papyracea bone separates the ethmoid sinuses from the eye orbit, and the frontal sinus borders the anterior cranial fossa. High fever with periorbital swelling or double vision signals potential orbital spread from a pressurized occluded sinus and requires urgent emergency evaluation.',
        takeaway: 'Periorbital swelling, vision changes, persistent high fever with severe headache, or persistent unilateral bloody discharge are immediate medical red flags.',
      },
    },
  ],

  bladder: [
    {
      id: 'bladder-crystalluria-hydration',
      organ: 'bladder',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        dailyWaterL: 0.85,
        holdingHours: 4.0,
        stoneUtiLoadPct: 38,
      },
      zh: {
        scenario:
          '一位程序员连续多天全天只喝不到 0.9 L 水、高盐饮食，尿色持续深琥珀黄但暂无发烧和排尿中断。从物理化学机制看，此时膀胱腔内最先发生的关键变化是什么？',
        options: [
          '膀胱顺应性平台立即彻底崩溃，内压瞬间冲破 50 cmH₂O',
          'ADH 浓缩使尿液渗透压与草酸钙相对过饱和度越过 1.0，底部开始析出多面体微结晶',
          '双侧输尿管壁内段抗反流活瓣立刻逆向开放并停止产尿',
        ],
        explanation:
          '饮水不足首先通过 ADH 作用抬高尿液渗透压（可突破 900 mOsm/kg），使草酸钙离子活度积越过 1.0 溶解极限而进入微晶成核区；此时膀胱容积尚在顺应性平台内，内压并不会瞬间飙升。',
        takeaway: '高浓缩尿液先撬动的是溶质过饱和析晶，分次补水将尿色回调至淡黄是最早也最省力的干预节点。',
      },
      en: {
        scenario:
          'A developer drinks less than 0.9 L of water daily with a salty diet, noticing persistently dark amber urine but no fever or stream blockage. What is the primary early physicochemical change inside the bladder?',
        options: [
          'The Laplace compliance plateau immediately collapses and pressure spikes above 50 cmH2O',
          'ADH-driven concentration pushes urine osmolality and calcium oxalate supersaturation past 1.0, initiating polyhedral micro-crystal nucleation',
          'Both intramural ureteral valves reverse open and halt renal urine production',
        ],
        explanation:
          'Dehydration first elevates urine osmolality above 900 mOsm/kg via ADH, pushing calcium oxalate relative supersaturation past the 1.0 nucleation threshold while bladder volume remains within the low-pressure plateau.',
        takeaway: 'Supersaturated crystalluria precedes mechanical obstruction; restoring steady hydration early breaks the nucleation cascade.',
      },
    },
    {
      id: 'bladder-holding-washout-uti',
      organ: 'bladder',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        dailyWaterL: 1.15,
        holdingHours: 6.8,
        stoneUtiLoadPct: 72,
      },
      zh: {
        scenario:
          '长途乘车连续憋尿近 7 小时且饮水偏少，排尿时开始出现尿频、尿急、灼痛和排尿不尽感。为什么此时“怕痛而干脆少喝水”反而会让情况恶化？',
        options: [
          '少喝水叠加憋尿会彻底中断机械冲刷，使残余尿中细菌密度与尿液浓缩刺激同步放大',
          '少喝水会让膀胱容积迅速超过 650 mL 导致逼尿肌断裂',
          '少喝水会直接把尿道外括约肌永久锁定在松弛状态',
        ],
        explanation:
          '尿路防御高度依赖周期性排尿冲刷。憋尿已使残余尿升高、细菌在滞留尿液中快速增殖；此时若因怕痛而减少饮水，尿液进一步浓缩、排尿冲刷中断，不仅加重三角区黏膜烧灼痉挛，还增加上行累及肾盂的风险。',
        takeaway: '在无完全性尿潴留的前提下，规律补水恢复尿流冲刷并及时就医评估，远优于忍痛限水。',
      },
      en: {
        scenario:
          'After holding urine for nearly 7 hours on a trip with modest fluid intake, burning dysuria, urgency, and incomplete emptying develop. Why does restricting water to avoid painful voids backfire?',
        options: [
          'Fluid restriction halts mechanical washout, concentrating chemical irritants and bacterial density inside stagnant residual urine',
          'Drinking less immediately expands bladder volume past 650 mL and ruptures the detrusor',
          'Fluid restriction permanently paralyzes the external skeletal sphincter',
        ],
        explanation:
          'Lower urinary defense depends on periodic flow washout. Once holding leaves elevated residual urine harboring multiplying bacteria, cutting fluids intensifies trigone irritation and raises ascending infection risk.',
        takeaway: 'When urinary outflow is not blocked, steady hydration restores washout while prompt clinical evaluation guides safe care.',
      },
    },
  ],

  bone: [
    {
      id: 'bone-wolff-disuse-vitd',
      organ: 'bone',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        mechanicalLoadPct: 28,
        calciumVitDSupplyPct: 48,
        remodelingImbalancePct: 26,
      },
      zh: {
        scenario:
          '一位长期室内伏案办公、极少晒太阳且几乎不运动的上班族，体检抽血显示「血钙正常」，却在骨密度筛查中发现股骨颈 T 值为 -1.7 SD（骨量减少）。哪项生理机制最准确解释了这一现象？',
        options: [
          '血钙正常说明骨骼一定不缺钙，T 值偏低只能归因于仪器测量误差',
          '缺乏负重使骨细胞硬化素升高抑制成骨，同时低维D触发继发 PTH 升高，通过拆解松质骨来代偿维持血钙正常',
          '骨骼在成年后已经停止代谢，只要每天多喝浓骨头汤即可让骨密度迅速翻倍',
        ],
        explanation:
          '血钙是人体优先死守的稳态指标。当维生素 D 与钙供给不足时，甲状旁腺素（PTH）升高并激活破骨细胞「拆骨补血钙」；叠加久坐缺少 Wolff 力学刺激导致成骨下降，便会出现「血钙表面正常、骨小梁悄悄流失」的骨量减少状态。',
        takeaway: '血钙正常 ≠ 骨头不缺钙；力学负重 + 钙与维生素 D 必须协同发力。',
      },
      en: {
        scenario:
          'An indoor office worker with minimal sunlight and little weight-bearing exercise has a normal serum calcium lab, yet DXA screening shows a femoral neck T-score of -1.7 SD (osteopenia). Which physiological mechanism best explains this?',
        options: [
          'Normal serum calcium guarantees normal bone mineral stores, so the T-score must be measurement noise',
          'Disuse elevates sclerostin to blunt osteogenesis, while low vitamin D raises secondary PTH that strips trabecular bone to keep serum calcium normal',
          'Adult bone is metabolically inert, and drinking bone broth quickly doubles bone mineral density',
        ],
        explanation:
          'The body fiercely defends serum calcium via PTH-driven bone resorption whenever intestinal Ca/VitD absorption falls short. Combined with sedentary unloading that suppresses Wolff-driven osteoblast activity, trabecular bone thins silently while blood calcium stays normal.',
        takeaway: 'Normal blood calcium can mask bone depletion; mechanical loading and Ca/VitD supply must work together.',
      },
    },
    {
      id: 'bone-quadratic-strength-cliff',
      organ: 'bone',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        mechanicalLoadPct: 30,
        calciumVitDSupplyPct: 52,
        remodelingImbalancePct: 76,
      },
      zh: {
        scenario:
          '绝经后女性因雌激素下降导致 RANKL/OPG 比值升高、破骨亢进。当股骨颈表观骨密度仅下降约 30%（T 值跌至约 -2.7 SD）时，为什么骨骼抗压强度却暴跌超过 60%，轻微滑倒就可能髋部骨折？',
        options: [
          '松质骨抗压强度近似与表观密度平方成正比，且次级横向细骨小梁穿孔断裂后，纵向支柱极易发生失稳屈曲',
          '因为骨质疏松只影响外层骨膜颜色，与内部骨小梁三维连通性无关',
          '抗压强度与骨密度严格呈 1:1 线性关系，下降 30% 只会损失 30% 强度',
        ],
        explanation:
          '依据多孔蜂窝固体力学（Gibson-Ashby 平方律），松质骨抗压强度近似与表观密度平方成正比；更致命的是，破骨亢进会优先打断横向连接细小梁，使剩余主支柱长细比骤增而发生欧拉屈曲崩塌，形成断崖式脆性下跌。',
        takeaway: '微架构连通性至关重要：骨量丢失一小步，抗压强度下跌一大截。',
      },
      en: {
        scenario:
          'After menopause, estrogen decline elevates the RANKL/OPG ratio and accelerates osteoclast resorption. When femoral neck apparent bone density drops by roughly 30% (T-score around -2.7 SD), why does compressive strength plummet by over 60%?',
        options: [
          'Cancellous strength scales roughly with apparent density squared, and perforation of transverse tie-struts leaves vertical columns prone to sudden buckling',
          'Osteoporosis only alters outer periosteal pigmentation without affecting internal 3D trabecular connectivity',
          'Bone strength scales strictly 1:1 with mineral density, so a 30% drop only reduces strength by 30%',
        ],
        explanation:
          'By Gibson-Ashby cellular solid mechanics, spongy bone strength scales approximately with apparent density squared. Worse still, osteoclast hyper-resorption severs transverse cross-braces first, doubling unsupported strut length and triggering abrupt Euler buckling.',
        takeaway: '3D trabecular connectivity magnifies bone loss: modest density declines trigger steep drops in fracture resistance.',
      },
    },
  ],

  muscle: [
    {
      id: 'muscle-doms-eccentric-lactate',
      organ: 'muscle',
      stepIndex: 1,
      correctIndex: 1,
      verifyParams: {
        eccentricLoadPct: 84,
        hydrationElectrolytePct: 76,
        acuteCareMistakePct: 15,
      },
      zh: {
        scenario:
          '久未爬山的小李周末徒步下山 3 小时，当晚腿部只觉得微累，但到了第 2 天（约 40 小时后）大腿前侧剧烈酸痛、下楼打颤。最符合生理机制的解释与稳妥做法是？',
        options: [
          '下山产生了大量未排出的乳酸，立刻用高档筋膜枪猛击痛点 30 分钟“排酸”',
          '下坡离心收缩造成肌节 Z 线微撕裂并引发 24–72h 修复炎症（DOMS），宜低强度主动恢复、补水与充足睡眠',
          '说明下肢肌腱已经完全断裂，必须立即用滚烫毛巾热敷并涂活血酒大力揉开',
        ],
        explanation:
          '下坡步行中股四头肌反复执行离心刹车，极易引发肌节 Z 线微撕裂，并在 24–72 小时迎来延迟性炎症酸痛峰值；血乳酸早已在运动后约 1 小时恢复基线，暴力猛击反而加重微血管渗出。',
        takeaway: '延迟酸痛的核心是离心微撕裂后的修复炎症，温和主动恢复与休息比暴力“排酸”更有效。',
      },
      en: {
        scenario:
          'After a steep 3-hour downhill hike following months off, Alex feels mildly tired that night, yet 40 hours later develops intense quadriceps soreness going downstairs. Which explanation and response best fits physiology?',
        options: [
          'Trapped lactic acid is still sitting in the muscle—use a high-speed massage gun aggressively for 30 minutes to flush it out.',
          'Eccentric downhill braking caused sarcomere Z-line microtears with a 24–72 h repair inflammation peak (DOMS); choose gentle active recovery, hydration, and sleep.',
          'The tendon has completely ruptured—apply very hot compresses and rub vigorously with alcohol liniment immediately.',
        ],
        explanation:
          'Downhill walking loads the quadriceps eccentrically, shearing sarcomere Z-lines and triggering 24–72 h DOMS inflammation. Blood lactate clears within ~1 hour post-exercise, whereas forceful pummeling can worsen local seepage.',
        takeaway: 'DOMS reflects Z-line remodeling inflammation rather than leftover lactate; light movement and rest outperform aggressive pounding.',
      },
    },
    {
      id: 'muscle-acute-sprain-peace-love',
      organ: 'muscle',
      stepIndex: 3,
      correctIndex: 0,
      verifyParams: {
        eccentricLoadPct: 92,
        hydrationElectrolytePct: 60,
        acuteCareMistakePct: 90,
      },
      zh: {
        scenario:
          '篮球急停变向时不慎拉伤/扭伤，3 小时后局部开始明显肿胀发紧。对照 PEACE & LOVE 软组织损伤原则，伤后头 24–48 小时最应避免的误区是？',
        options: [
          '立即热敷、涂擦活血酒并大力揉搓“散淤”，这会扩张破裂微血管并冲散脆弱血栓，令水肿血肿成倍加重',
          '先停止跑跳保护患处（P）、将肢体适度抬高（E）并观察是否有红旗症状',
          '在排除严重断裂且肿胀稳定后，于专业指导下循序渐进恢复轻度活动（L）',
        ],
        explanation:
          '急性损伤头 48 小时内破裂毛细血管正在建立初步止血网，热敷、活血酒和重手揉搓会直接放大局部血流量并破坏血痂，把水肿峰值拉高、恢复时间从数天拖长至近两周。',
        takeaway: '急性期先守住保护、抬高、控肿，把热敷与深层手法留到出血与肿胀彻底稳定之后。',
      },
      en: {
        scenario:
          'Three hours after an acute basketball cut causes a painful sprain/strain with visible swelling, which action violates PEACE & LOVE principles most severely during the first 24–48 hours?',
        options: [
          "Applying immediate heat packs, hot liniment, and vigorous rubbing to 'disperse the bruise'—dilating broken capillaries and dislodging fragile clots.",
          'Protecting the limb from impact (P), gently elevating it (E), and screening for urgent red flags.',
          'Gradually reintroducing pain-guided mobility and loading (L) under guidance once swelling stabilizes and severe rupture is ruled out.',
        ],
        explanation:
          'During the initial 24–48 h hemostatic window, early heat and vigorous kneading dilate damaged microvessels and shear fibrin plugs, multiplying interstitial edema and dragging out functional recovery.',
        takeaway: 'Protect, elevate, and control swelling for the first 48 h before introducing heat or deep manual work.',
      },
    },
  ],
};
