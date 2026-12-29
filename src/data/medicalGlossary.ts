export type GlossaryOrganId =
  | 'alveolus'
  | 'nephron'
  | 'stomach'
  | 'heart'
  | 'skin'
  | 'ear'
  | 'eye'
  | 'liver'
  | 'brain'
  | 'airway'
  | 'vein'
  | 'spine'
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

export interface OfflineGlossaryResult {
  term: string;
  shortAnswer: string;
  mechanism: string;
  dailyTip: string;
  matched: boolean;
}

interface GlossaryEntryCopy {
  term: string;
  shortAnswer: string;
  mechanism: string;
  dailyTip: string;
}

export interface MedicalGlossaryEntry {
  id: string;
  organ: GlossaryOrganId;
  keywords: string[];
  zh: GlossaryEntryCopy;
  en: GlossaryEntryCopy;
}

export const MEDICAL_GLOSSARY: MedicalGlossaryEntry[] = [
  // ===================== 1. ALVEOLUS =====================
  {
    id: 'ficks-law',
    organ: 'alveolus',
    keywords: [
      'fick',
      'ficks law',
      '菲克定律',
      '弥散定律',
      '扩散定律',
      '血气屏障',
      'blood-gas barrier',
      'membrane thickness',
      '屏障厚度',
      'v = d',
      'd*a',
      'd·a',
      'δp/t',
      'dp/t',
      '弥散通量',
      'diffusion flux',
    ],
    zh: {
      term: '菲克弥散定律（Fick’s Law）',
      shortAnswer: '气体穿过肺泡壁的速度，与压差和面积成正比，与血气屏障厚度成反比：V̇ ∝ D · A · ΔP / T。',
      mechanism:
        '正常血气屏障仅约 0.5 μm，氧气只需 ~0.25 秒就能与红细胞平衡。一旦肺水肿或纤维化把屏障撑厚到 2 μm 以上，氧气弥散效率直接腰斩，活动后极易掉血氧。',
      dailyTip: '心衰老人夜间平躺喘憋、咳粉红泡沫痰，本质就是肺间质渗液拉厚了公式分母 T，应立即端坐垂腿并急诊处理。',
    },
    en: {
      term: 'Fick’s Law of Diffusion',
      shortAnswer: 'Gas transfer across the alveolar wall rises with surface area and pressure gradient, and drops inversely with barrier thickness: V̇ ∝ D · A · ΔP / T.',
      mechanism:
        'A healthy blood-gas barrier is only ~0.5 μm thick, letting O₂ equilibrate within ~0.25 s. Pulmonary edema or fibrosis swells T above 2 μm, sharply slashing oxygen diffusion.',
      dailyTip: 'Nighttime breathlessness when lying flat (orthopnea) reflects fluid thickening T—sitting upright lowers venous return and eases diffusion strain while awaiting care.',
    },
  },
  {
    id: 'pao2-sao2-hill',
    organ: 'alveolus',
    keywords: [
      'pao2',
      'sao2',
      'spo2',
      'hill',
      'oxyhemoglobin',
      'dissociation curve',
      '氧离曲线',
      '血氧饱和度',
      '动脉氧分压',
      'p50',
      '26.8',
      's形曲线',
      '血红蛋白',
      'hemoglobin',
    ],
    zh: {
      term: 'PaO₂ / SaO₂ 与氧离曲线（Hill 近似）',
      shortAnswer: 'PaO₂ 是溶解在血浆中的氧分压，SaO₂ 是血红蛋白载氧的饱和百分比，二者呈经典的 S 形氧离曲线。',
      mechanism:
        '曲线上段（PaO₂ 60–100 mmHg）较平坦，提供安全缓冲；但一旦 PaO₂ 跌破 60 mmHg（对应 SaO₂ ≈ 90%），进入陡降崖壁，微小的通气恶化就会让血氧断崖式坠落。',
      dailyTip: '家用指夹血氧仪静息读数持续低于 93%–94% 需提高警惕，跌破 90% 属于明确低氧警报，应尽快就医评估。',
    },
    en: {
      term: 'PaO₂, SaO₂ & Oxyhemoglobin Dissociation (Hill Curve)',
      shortAnswer: 'PaO₂ measures dissolved arterial oxygen pressure; SaO₂ is the percentage of hemoglobin saturated with O₂ along a sigmoidal curve.',
      mechanism:
        'The flat upper plateau (PaO₂ 60–100 mmHg) buffers mild drops, but below ~60 mmHg (SaO₂ ~90%) the curve plunges steeply, causing rapid desaturation.',
      dailyTip: 'A resting pulse oximeter reading persistently below 93–94% warrants attention, and readings below 90% signal urgent hypoxemia.',
    },
  },
  {
    id: 'alveolar-gas-equation',
    organ: 'alveolus',
    keywords: [
      'alveolar gas equation',
      '肺泡气方程',
      'pao2 = pio2',
      'pio2',
      'fio2',
      'paco2',
      '吸入氧浓度',
      '肺泡氧分压',
      'respiratory exchange ratio',
      '呼吸商',
    ],
    zh: {
      term: '肺泡气方程（PAO₂ = PiO₂ − PACO₂ / R）',
      shortAnswer: '用来计算肺泡内真正可用的氧分压：吸入氧越多它越高，肺泡里憋住的 CO₂ 越多它就被挤占得越低。',
      mechanism:
        '海平面空气 FiO₂ 为 21%（扣除水蒸气压 47 mmHg 后 PiO₂ ≈ 150 mmHg）。在高原大气压降低，或通气不足使 PACO₂ 飙升时，肺泡氧分压都会直接下降。',
      dailyTip: '初上高原或密闭空间感到头晕气促，核心就是 PiO₂ 下降；放慢节奏、避免剧烈运动有助于呼吸代偿。',
    },
    en: {
      term: 'Alveolar Gas Equation (PAO₂ = PiO₂ − PACO₂ / R)',
      shortAnswer: 'Estimates oxygen pressure inside the alveolus: higher inspired O₂ raises it, while retained CO₂ crowds it down.',
      mechanism:
        'At sea level (FiO₂ 21%, minus 47 mmHg water vapor), PiO₂ is ~150 mmHg. High altitude lowers PiO₂, whereas hypoventilation elevates PACO₂, shrinking PAO₂ from the other side.',
      dailyTip: 'Pace exertion at high altitude so ventilation can adapt to the lower inspired oxygen pressure.',
    },
  },
  {
    id: 'vq-ratio',
    organ: 'alveolus',
    keywords: [
      'v/q',
      'vq',
      '通气血流比',
      '通气/血流',
      'ventilation perfusion',
      '生理分流',
      'shunt',
      'transit time',
      '红细胞停留时间',
      '毛细血管血流',
    ],
    zh: {
      term: '通气 / 血流比值（V̇/Q̇）',
      shortAnswer: '衡量肺泡进气量（V̇A）与毛细血管血流量（Q̇）是否精准匹配，健康静息值约 0.84。',
      mechanism:
        '如果某片肺泡有血无气（V/Q 骤降，如痰堵或肺不张），静脉血未经氧合直接混入动脉（功能性分流）；反之有气无血（如肺栓塞）则形成无效死腔。',
      dailyTip: '术后长期卧床或长途久坐突发单侧小腿肿痛伴不明原因气短，需高度警惕肺栓塞引起的 V/Q 剧烈失调。',
    },
    en: {
      term: 'Ventilation–Perfusion Ratio (V̇/Q̇)',
      shortAnswer: 'Measures how well alveolar airflow (V̇A) matches capillary blood flow (Q̇); healthy resting ratio averages ~0.84.',
      mechanism:
        'Low V/Q (perfused but poorly ventilated alveoli) shunts unoxygenated blood into arteries; high V/Q (ventilated but blocked vessels, as in pulmonary embolism) creates dead space.',
      dailyTip: 'Sudden unexplained shortness of breath after prolonged immobility or leg swelling warrants urgent evaluation for pulmonary embolism.',
    },
  },
  {
    id: 'pulmonary-edema',
    organ: 'alveolus',
    keywords: [
      'pulmonary edema',
      '肺水肿',
      '端坐呼吸',
      'orthopnea',
      '粉红色泡沫痰',
      'pink frothy',
      '间质水肿',
    ],
    zh: {
      term: '肺水肿与端坐呼吸（Orthopnea）',
      shortAnswer: '肺毛细血管内液体漏出到肺间质和肺泡腔，像在呼吸膜上浸满积水，使换气效率急剧恶化。',
      mechanism:
        '平躺时下肢血液大量回流胸腔，抬高肺静脉压；坐起并垂下双腿则靠重力把一部分血液留在下肢，减轻肺毛细血管静水压。',
      dailyTip: '夜间睡到一半憋醒必须坐起喘气，不是普通“打呼或受凉”，应尽快评估心功能与肺部情况。',
    },
    en: {
      term: 'Pulmonary Edema & Orthopnea',
      shortAnswer: 'Fluid leaks from pulmonary capillaries into the interstitium and alveoli, flooding the gas-exchange barrier.',
      mechanism:
        'Lying flat shifts blood from the legs into the chest, raising pulmonary venous pressure; sitting upright with legs down reduces preload and eases capillary pressure.',
      dailyTip: 'Waking up gasping and needing extra pillows to breathe is a classic heart-failure warning sign—seek prompt medical review.',
    },
  },
  {
    id: 'hypercapnia-hypoventilation',
    organ: 'alveolus',
    keywords: [
      'hypercapnia',
      'hypoventilation',
      '高碳酸血症',
      '通气不足',
      'co2 潴留',
      'co2潴留',
      '排碳',
      'copd',
      '肺性脑病',
      '呼吸性酸中毒',
    ],
    zh: {
      term: '通气不足与高碳酸血症（CO₂ 潴留）',
      shortAnswer: '呼吸过浅或过慢导致 CO₂ 无法随呼气排出，动脉 PCO₂ 升高并引起血液酸化与嗜睡。',
      mechanism:
        'CO₂ 弥散能力比 O₂ 强约 20 倍，所以 CO₂ 堆积的首因通常是总通气量 V̇A 下降（公式 PACO₂ ∝ V̇CO₂ / V̇A）。严重潴留会麻醉中枢神经。',
      dailyTip: '慢阻肺患者感冒加重且出现嗜睡、烦躁或嘴唇发绀，切忌在家盲目开最大流量吸氧，应立即就医。',
    },
    en: {
      term: 'Hypoventilation & Hypercapnia (CO₂ Retention)',
      shortAnswer: 'Shallow or slow breathing fails to blow off metabolic CO₂, raising arterial PCO₂ and causing acidosis and drowsiness.',
      mechanism:
        'Because CO₂ diffuses ~20× faster than O₂, elevated PACO₂ mainly reflects low alveolar ventilation (PACO₂ ∝ V̇CO₂ / V̇A) and can depress central consciousness.',
      dailyTip: 'Drowsiness with shallow breathing in COPD requires controlled medical oxygen and ventilatory care—avoid unmonitored high-flow oxygen.',
    },
  },

  // ===================== 2. NEPHRON =====================
  {
    id: 'starling-nfp-gfr',
    organ: 'nephron',
    keywords: [
      'starling',
      'nfp',
      'gfr',
      '斯塔林',
      '净滤过压',
      '滤过压',
      '肾小球滤过率',
      'pgc',
      'pbs',
      'kf',
      '超滤过',
      'filtration pressure',
    ],
    zh: {
      term: 'Starling 滤过平衡（NFP 与 GFR）',
      shortAnswer: '肾小球像一套精密压力筛，净滤过压 NFP = PGC − (PBS + πGC)，决定每分钟产生多少原尿（GFR ≈ Kf × NFP）。',
      mechanism:
        '正常肾小球毛细血管压 PGC ≈ 55 mmHg 推动液体向外滤出，被囊内压 PBS (~15 mmHg) 与血浆胶体渗透压 πGC (~30 mmHg) 拉回，净余 ~10 mmHg 维持约 125 mL/min 的健康 GFR。',
      dailyTip: '长期高血压或严重脱水休克都会直接撼动 PGC；控制血压、避免剧烈脱水是保护肾单位的底层功夫。',
    },
    en: {
      term: 'Starling Filtration Balance (NFP & GFR)',
      shortAnswer: 'Net Filtration Pressure NFP = PGC − (PBS + πGC) drives glomerular filtration rate (GFR = Kf × NFP, normally ~125 mL/min).',
      mechanism:
        'Glomerular capillary pressure (~55 mmHg) pushes plasma outward against Bowman’s capsule pressure (~15 mmHg) and plasma oncotic pressure (~30 mmHg), leaving ~10 mmHg net drive.',
      dailyTip: 'Sustained high blood pressure stresses glomerular capillaries, while severe dehydration drops PGC—steady blood pressure and hydration protect nephrons.',
    },
  },
  {
    id: 'oncotic-pressure-albumin',
    organ: 'nephron',
    keywords: [
      'oncotic',
      'colloid osmotic',
      'πgc',
      'pi_gc',
      '胶体渗透压',
      '血浆白蛋白',
      '白蛋白',
      'albumin',
      '低蛋白水肿',
      'low protein',
    ],
    zh: {
      term: '血浆胶体渗透压（πGC）与白蛋白',
      shortAnswer: '主要由血浆白蛋白产生的“吸水拉力”（正常 ~30 mmHg），负责把水分稳稳留在血管内部。',
      mechanism:
        '当严重营养不良、肝病或大量蛋白尿拉低血浆白蛋白时，πGC 跌落，血管锁不住水，液体不仅在肾小球过度滤出，也会漏进全身皮下组织形成凹陷性水肿。',
      dailyTip: '若晨起眼睑或双下肢反复浮肿、伴尿液持久泡沫不散，建议尽快查尿常规与血浆白蛋白。',
    },
    en: {
      term: 'Plasma Oncotic Pressure (πGC) & Albumin',
      shortAnswer: 'Water-retaining osmotic pull (~30 mmHg) generated chiefly by plasma albumin to keep fluid inside blood vessels.',
      mechanism:
        'When albumin falls (nephrotic protein loss, liver failure, or severe malnutrition), πGC drops and fluid shifts out into tissues, producing pitting edema.',
      dailyTip: 'Persistent puffy eyelids, ankle swelling, or foamy urine merit a prompt urine protein and serum albumin check.',
    },
  },
  {
    id: 'sglt2-tmg',
    organ: 'nephron',
    keywords: [
      'sglt2',
      'tmg',
      'transport maximum',
      '最大转运量',
      '重吸收',
      '近曲小管',
      'proximal tubule',
      '钠-葡萄糖',
      'reabsorption',
    ],
    zh: {
      term: 'SGLT2 与葡萄糖最大转运量（TmG）',
      shortAnswer: '近曲小管壁上的“葡萄糖回收电梯”（SGLT2），正常能把滤出的糖 100% 运回血液，但满载上限约 TmG ≈ 320 mg/min。',
      mechanism:
        '健康状态下血糖被肾小球滤出后几乎全部在近曲小管回收，终尿不含糖。一旦滤过糖负荷逼近并超过转运体数量上限，多出来的糖便只能随尿液流走。',
      dailyTip: '体检若发现尿糖阳性，不能只看症状——既要测空腹与餐后血糖，也要区分是否服用了 SGLT2 抑制剂类降糖药。',
    },
    en: {
      term: 'SGLT2 Transporters & Transport Maximum (TmG)',
      shortAnswer: 'Proximal tubule sodium-glucose pumps that reclaim ~100% of filtered glucose up to a physical ceiling (TmG ~320 mg/min).',
      mechanism:
        'Under normal glycemia, urine stays glucose-free. Once filtered load saturates every SGLT2 carrier, excess glucose spills into the final urine.',
      dailyTip: 'Glucose in urine warrants blood-sugar testing—note that SGLT2-inhibitor medications intentionally lower this threshold to shed excess glucose.',
    },
  },
  {
    id: 'renal-glucose-threshold',
    organ: 'nephron',
    keywords: [
      'renal threshold',
      '肾糖阈',
      '10.0 mmol',
      '10 mmol',
      '180 mg/dl',
      '尿糖',
      'glycosuria',
      '葡萄糖溢出',
      'splay',
    ],
    zh: {
      term: '肾糖阈（Renal Glucose Threshold）',
      shortAnswer: '尿液开始漏出葡萄糖的血糖临界线，健康成人通常在 ~10.0 mmol/L（180 mg/dL）附近。',
      mechanism:
        '由于不同肾单位的 SGLT2 上限略有差异（平滑过渡 splay），血糖一过 ~10 mmol/L 就会开始出现尿糖（+ 至 ++++），提示血液糖负荷已远超正常生理范围。',
      dailyTip: '空腹血糖 ≥ 7.0 mmol/L 或餐后高过 10.0 mmol/L 时，往往在身体“毫无痛感”前就已在损伤微血管，定期筛查很关键。',
    },
    en: {
      term: 'Renal Glucose Threshold (~10.0 mmol/L / 180 mg/dL)',
      shortAnswer: 'The plasma glucose level above which nephrons can no longer reclaim all filtered sugar and glucose appears in urine.',
      mechanism:
        'Because individual nephron capacities vary slightly (renal splay), noticeable glycosuria begins near 10 mmol/L well before every carrier hits absolute TmG.',
      dailyTip: 'High blood glucose can quietly damage small vessels long before pain appears—check fasting and post-meal glucose if urine sugar shows up.',
    },
  },
  {
    id: 'osmotic-diuresis',
    organ: 'nephron',
    keywords: [
      'osmotic diuresis',
      '渗透性利尿',
      '多饮多尿',
      '三多一少',
      'polyuria',
      'polydipsia',
      '高渗脱水',
    ],
    zh: {
      term: '渗透性利尿（Osmotic Diuresis）',
      shortAnswer: '未被重吸收的葡萄糖留在肾小管尿液里，像海绵一样拉住水分不让回收，导致排尿激增与剧烈口渴。',
      mechanism:
        '尿液溶质渗透压升高会直接对抗集合管重吸收水的动力，日尿量可从 1.5 L 飙升至 3–5 L 以上，引发“多尿 → 脱水口渴 → 多饮”的恶性循环。',
      dailyTip: '高血糖引发多尿时绝不可“憋着不喝水”，应补充白开水防脱水，并尽快就医控糖。',
    },
    en: {
      term: 'Osmotic Diuresis',
      shortAnswer: 'Unabsorbed glucose inside renal tubules osmotically traps water in the urine, driving excessive urination and thirst.',
      mechanism:
        'Elevated tubular solute pressure opposes water reabsorption, pushing daily urine output from ~1.5 L toward 3–5+ L and dehydrating body cells.',
      dailyTip: 'Never restrict plain water to stop hyperglycemic urination—rehydrate with water and get prompt blood-glucose management.',
    },
  },
  {
    id: 'hypoglycemia-15-15',
    organ: 'nephron',
    keywords: [
      'hypoglycemia',
      '低血糖',
      '15-15',
      '15 15',
      '3.9 mmol',
      '3.1 mmol',
      '手抖出冷汗',
      '游离糖',
    ],
    zh: {
      term: '急性低血糖与 15-15 急救原则',
      shortAnswer: '血糖低于 3.9 mmol/L 时脑部供能告急；清醒状态下应立刻吃 15 克快速吸收糖分，15 分钟后复测。',
      mechanism:
        '低血糖会先触发肾上腺素能警报（心慌、手抖、出冷汗），若继续跌破 3.0 mmol/L 则出现意识模糊甚至昏迷。高脂高蛋白食物吸收太慢，延误救脑。',
      dailyTip: '控糖人士随身备葡萄糖片或硬糖；若患者已昏迷抽搐，严禁强行灌水喂糖以防窒息，须立刻呼救。',
    },
    en: {
      term: 'Acute Hypoglycemia & the 15-15 Rule',
      shortAnswer: 'Below 3.9 mmol/L, brain fuel drops acutely; conscious patients should take 15 g of fast simple sugar and recheck in 15 minutes.',
      mechanism:
        'Early drops trigger adrenaline symptoms (tremor, sweating, palpitations); deeper drops (<3.0 mmol/L) impair brain function. Fatty snacks slow absorption too much.',
      dailyTip: 'Carry glucose tablets or candy if using insulin/sulfonylureas; never put food or liquid into an unconscious person’s mouth—call emergency care.',
    },
  },
  {
    id: 'dka-ketoacidosis',
    organ: 'nephron',
    keywords: [
      'dka',
      'ketoacidosis',
      '酮症酸中毒',
      '酮体',
      '烂苹果',
      'kussmaul',
      '深大呼吸',
      '糖尿病酮症',
    ],
    zh: {
      term: '糖尿病酮症酸中毒（DKA）',
      shortAnswer: '胰岛素严重缺乏时，细胞用不了血糖只好疯狂分解脂肪，产生大量酸性酮体引发危及生命的代谢性酸中毒。',
      mechanism:
        '高血糖渗透性利尿造成重度脱水，同时 β-羟丁酸与乙酰乙酸堆积使血液变酸，身体被迫以深大急促呼吸（Kussmaul 呼吸）代偿排酸，呼气可带烂苹果味。',
      dailyTip: '高血糖（常 >13.9 mmol/L）叠加恶心呕吐、腹痛、深大呼吸或嗜睡，属于急诊危象，须立刻送医补液与胰岛素治疗。',
    },
    en: {
      term: 'Diabetic Ketoacidosis (DKA)',
      shortAnswer: 'Severe insulin lack forces massive fat breakdown into acidic ketones, causing dangerous dehydration and metabolic acidosis.',
      mechanism:
        'Osmotic diuresis drains fluids while accumulating ketones acidify the blood, driving deep rapid breathing (Kussmaul respirations) and a fruity acetone breath odor.',
      dailyTip: 'High blood sugar plus nausea, vomiting, belly pain, rapid deep breathing, or confusion is a medical emergency—go to the ER immediately.',
    },
  },

  // ===================== 3. STOMACH =====================
  {
    id: 'les-sphincter',
    organ: 'stomach',
    keywords: [
      'les',
      'lower esophageal sphincter',
      '食管下括约肌',
      '括约肌',
      '抗反流',
      '贲门',
      'gerd',
      '反流',
      '烧心',
      'heartburn',
    ],
    zh: {
      term: '食管下括约肌（LES）抗反流阀',
      shortAnswer: '位于食管与胃交界处的环形单向压力阀（静息压 15–25 mmHg），吞咽时放行、平时紧闭挡住胃酸。',
      mechanism:
        '食管黏膜没有胃壁那层厚黏液盾。一旦宵夜过饱、高脂餐、酒精、咖啡因或尼古丁把 LES 压降到 10 mmHg 以下，强酸便趁隙涌上食管引发烧心。',
      dailyTip: '容易反酸的人睡前 2–3 小时尽量不再进食，并少碰宵夜高脂与睡前酒，比反复吃零散胃药更治本。',
    },
    en: {
      term: 'Lower Esophageal Sphincter (LES)',
      shortAnswer: 'A muscular one-way valve (resting pressure 15–25 mmHg) at the gastroesophageal junction that blocks stomach acid from rising.',
      mechanism:
        'Unlike the stomach, the esophagus lacks a thick mucus-bicarbonate shield. Heavy fatty late meals, alcohol, nicotine, or caffeine relax LES tone below 10 mmHg, letting acid burn the lining.',
      dailyTip: 'Finish meals 2–3 hours before bed and cut back on late fatty food or alcohol to keep the LES firmly sealed.',
    },
  },
  {
    id: 'mucus-bicarbonate-barrier',
    organ: 'stomach',
    keywords: [
      'mucus-bicarbonate',
      'mucosa barrier',
      '黏液-碳酸氢盐',
      '黏液屏障',
      '黏液盾',
      '胃黏膜',
      '氢离子反弥散',
      'hco3',
      'bicarbonate',
    ],
    zh: {
      term: '胃黏液-碳酸氢盐屏障',
      shortAnswer: '覆盖在胃壁表面的凝胶防弹衣：黏液阻挡大分子胃蛋白酶，内嵌碳酸氢根把贴壁 pH 中和回接近中性（~7.0）。',
      mechanism:
        '胃腔里明明是 pH 1.5 的强盐酸，胃却不会消化自己，全靠这层紧贴上皮细胞的微环境梯度。一旦屏障变薄，H⁺ 反弥散进入黏膜就会触发充血糜烂。',
      dailyTip: '保护这层盾的关键是规律饮食、戒烟限酒、避免空腹乱吃止痛药，并规范排查幽门螺杆菌。',
    },
    en: {
      term: 'Gastric Mucus–Bicarbonate Barrier',
      shortAnswer: 'A sticky gel shield coating the stomach wall: mucus blocks pepsin while trapped bicarbonate neutralizes acid right at the cell surface (~pH 7).',
      mechanism:
        'Even though luminal gastric juice sits near pH 1.5, this microscopic pH gradient keeps the stomach from digesting itself—thinning it allows H⁺ back-diffusion and mucosal injury.',
      dailyTip: 'Protect the barrier by avoiding empty-stomach NSAIDs, limiting alcohol and smoking, and testing for H. pylori if chronic pain persists.',
    },
  },
  {
    id: 'prostaglandin-cox1-nsaids',
    organ: 'stomach',
    keywords: [
      'prostaglandin',
      'cox-1',
      'cox1',
      'nsaid',
      'nsaids',
      '前列腺素',
      '环氧合酶',
      '非甾体',
      '布洛芬',
      'ibuprofen',
      '阿司匹林',
      'aspirin',
    ],
    zh: {
      term: '前列腺素（COX-1）与 NSAIDs 伤胃机制',
      shortAnswer: '前列腺素是维持胃黏液分泌与黏膜血流的“后勤指令”；布洛芬、阿司匹林等 NSAIDs 抑制 COX-1 会直接切断这道保护。',
      mechanism:
        '止痛退烧时，非选择性 NSAIDs 既压制炎症位的 COX-2，也顺带抑制胃壁维持日常防线的 COX-1，导致黏液变薄、血流下降，空腹高酸下更易出血溃疡。',
      dailyTip: '布洛芬等药物尽量饭后服用，不与酒精同服，也不要叠加多种含同类止痛成分的复方药；若见黑便立刻停药就医。',
    },
    en: {
      term: 'Prostaglandins (COX-1) & NSAID Gastric Injury',
      shortAnswer: 'COX-1 prostaglandins sustain gastric mucus, bicarbonate, and blood flow; NSAIDs like ibuprofen or aspirin inhibit COX-1 and weaken that defense.',
      mechanism:
        'While relieving pain via COX-2, non-selective NSAIDs simultaneously suppress protective gastric COX-1, exposing a thinned mucosa to luminal hydrochloric acid.',
      dailyTip: 'Take NSAIDs with food, never combine them with alcohol or duplicate NSAID brands, and seek care immediately for black stools or sharp stomach pain.',
    },
  },
  {
    id: 'gastric-ph-shay',
    organ: 'stomach',
    keywords: [
      'gastric ph',
      '胃腔 ph',
      '胃酸',
      'hcl',
      'pepsin',
      '胃蛋白酶',
      '攻防平衡',
      'shay',
      '酸负荷',
      'acid load',
    ],
    zh: {
      term: '胃腔 pH 与黏膜攻防平衡（Shay 天平）',
      shortAnswer: '胃是否长溃疡取决于天平两端：攻击因子（胃酸 HCl、胃蛋白酶）vs 防御因子（黏液盾、血流与修复力）。',
      mechanism:
        '正常空腹胃液 pH 约 1.5–2.5，既能杀菌又能激活胃蛋白酶原。当压力熬夜、浓咖啡或幽门螺杆菌把酸负荷推高，同时防御削弱，净余量转负即诱发糜烂。',
      dailyTip: '空腹反复隐痛或夜间痛醒提示攻防失衡，应做规范检查而非长期盲目靠苏打饼干硬扛。',
    },
    en: {
      term: 'Gastric pH & Acid–Mucosa Balance',
      shortAnswer: 'Ulcer risk depends on aggressive forces (HCl acid and pepsin) weighed against mucosal defense (mucus, bicarbonate, and blood flow).',
      mechanism:
        'Fasting gastric juice sits around pH 1.5–2.5 to kill pathogens and activate pepsin; high acid drive paired with weakened defense tips net balance negative.',
      dailyTip: 'Recurring fasting or nighttime upper-abdominal burning signals mucosal imbalance—get evaluated rather than masking it indefinitely.',
    },
  },
  {
    id: 'left-lateral-posture',
    organ: 'stomach',
    keywords: [
      'left_side',
      'left-lateral',
      '左侧卧',
      '胃底',
      'fundus',
      '储酸袋',
      '体位重力',
      '右侧卧',
      'posture',
    ],
    zh: {
      term: '左侧卧位与胃底重力防反流',
      shortAnswer: '胃底偏向身体左侧：左侧卧时胃酸自然蓄在较低的胃底袋里，远离上方的食管入口（贲门）。',
      mechanism:
        '相反，平躺或右侧卧会让胃底抬高，酸液顺着重力直接浸泡并冲刷松弛的 LES 阀门，使夜间反流风险上升数倍。',
      dailyTip: '夜间泛酸烧心时，垫高床头 15° 或切换左侧卧位，是最快见效的零药物物理缓解法。',
    },
    en: {
      term: 'Left-Lateral Posture & Gastric Fundus Gravity',
      shortAnswer: 'Because the stomach fundus lies on the left, lying on your left side pools acid below the esophageal valve (LES).',
      mechanism:
        'Flat supine or right-side lying tilts the acid pool directly onto the LES, multiplying reflux episodes during sleep.',
      dailyTip: 'For nighttime reflux, elevate your upper torso ~15° or roll onto your left side for immediate gravity relief.',
    },
  },

  // ===================== 4. HEART =====================
  {
    id: 'poiseuille-law',
    organ: 'heart',
    keywords: [
      'poiseuille',
      '泊肃叶',
      '1/r4',
      '1/r^4',
      'r4',
      '四次方',
      '斑块狭窄',
      'stenosis',
      '管腔半径',
      'lad',
      '左前降支',
    ],
    zh: {
      term: '泊肃叶定律（血流阻力 ∝ 1 / r⁴）',
      shortAnswer: '血管半径只要缩窄一半，血流阻力不是翻倍，而是暴涨 16 倍——这就是冠脉斑块后期突然“断流”的物理根源。',
      mechanism:
        '轻中度斑块（<50%）还能靠微血管扩张代偿；但狭窄跨过 70% 门槛后，1/r⁴ 的非线性效应让冠脉最大供血上限断崖式塌方，一快走就心绞痛。',
      dailyTip: '控制 LDL 胆固醇、血压、血糖与戒烟，本质都是在斑块跨过 70% 悬崖前把它稳住甚至逆转。',
    },
    en: {
      term: 'Poiseuille’s Law (Resistance ∝ 1 / r⁴)',
      shortAnswer: 'Halving a vessel’s inner radius multiplies resistance 16-fold—explaining why late-stage coronary plaque causes sudden blood-flow collapse.',
      mechanism:
        'Downstream arterioles can compensate for mild (<50%) narrowing, but beyond ~70% diameter stenosis the fourth-power cliff caps maximum coronary supply sharply.',
      dailyTip: 'Managing LDL cholesterol, blood pressure, diabetes, and smoking stops plaque long before it reaches the 70% hemodynamic cliff.',
    },
  },
  {
    id: 'diastolic-coronary-perfusion',
    organ: 'heart',
    keywords: [
      'diastolic',
      '舒张期',
      '舒张供血',
      '舒张期占比',
      '灌注窗口',
      '心动过速',
      'tachycardia',
      'cardiac cycle',
    ],
    zh: {
      term: '舒张期冠脉灌注窗口',
      shortAnswer: '左心室收缩泵血时把穿行在心肌里的冠脉压扁了，因此心肌主要靠心跳间隙的“舒张期”给自己供血。',
      mechanism:
        '静息 72 次/分时舒张期占约 67%；当心率飙到 140+ 次/分，收缩期变化很小，被狠狠压扁的全是舒张期——一边耗氧暴增，一边供血时间大幅缩水。',
      dailyTip: '冠心病患者运动、情绪暴怒或熬夜狂饮浓咖啡诱发心动过速时，最容易同时拉爆心肌供需失衡。',
    },
    en: {
      term: 'Diastolic Coronary Perfusion Window',
      shortAnswer: 'Because contracting ventricular muscle squeezes its own vessels shut, the left ventricle feeds itself mainly during diastole (relaxation).',
      mechanism:
        'At 72 bpm, diastole occupies ~67% of each beat; at 140+ bpm, diastole shrinks sharply while oxygen demand climbs—squeezing supply from both ends.',
      dailyTip: 'Avoiding sudden uncontrolled heart-rate surges (extreme exertion, rage, excess stimulants) protects ischemic heart muscle.',
    },
  },
  {
    id: 'coronary-cpp',
    organ: 'heart',
    keywords: [
      'coronary perfusion pressure',
      '冠脉灌注压',
      'cpp',
      'dbp - lvedp',
      'dbp-lvedp',
      '舒张压',
      'lvedp',
    ],
    zh: {
      term: '冠脉灌注压（CPP ≈ 舒张压 − LVEDP）',
      shortAnswer: '把血液推进左室心肌冠脉的净压力差，主要由主动脉舒张压决定（正常约 65 mmHg）。',
      mechanism:
        '由于冠脉灌注发生在舒张期，舒张压过低（如过度降压、大出血或休克）或心室舒张末压过高，都会直接削弱心肌的供血驱动力。',
      dailyTip: '老年人降压讲究平稳适度，避免把舒张压猛降到 60 mmHg 以下导致头晕或心肌灌注不足。',
    },
    en: {
      term: 'Coronary Perfusion Pressure (CPP ≈ DBP − LVEDP)',
      shortAnswer: 'The net driving pressure pushing blood into left ventricular coronary arteries during diastole (normally ~65 mmHg).',
      mechanism:
        'If diastolic blood pressure falls too low (shock or overly aggressive blood-pressure lowering) or ventricular filling pressure rises, myocardial perfusion suffers.',
      dailyTip: 'Blood-pressure treatment should lower systolic pressure smoothly without crashing diastolic pressure dangerously low.',
    },
  },
  {
    id: 'rpp-myocardial-demand',
    organ: 'heart',
    keywords: [
      'rpp',
      'rate-pressure product',
      '心率血压乘积',
      '心肌耗氧',
      'hr * sbp',
      'hr×sbp',
      '供需失衡',
      'supply/demand',
      'supply demand',
    ],
    zh: {
      term: '心率血压乘积（RPP = HR × SBP）',
      shortAnswer: '衡量心脏干活有多费氧的经典指标：心跳越快、收缩压越高，心肌耗氧量就成倍攀升。',
      mechanism:
        '正常心肌提取率已接近极限，耗氧上升几乎全靠增加冠脉血流量来满足。一旦斑块锁死供给上限，高 RPP 立刻导致供需比跌破 0.78，诱发缺血胸痛。',
      dailyTip: '运动出现胸闷时立刻停步静坐，就是为了最快速度同时把 HR 和 SBP 降下来，拉低心肌耗氧。',
    },
    en: {
      term: 'Rate–Pressure Product (RPP = HR × SBP)',
      shortAnswer: 'A bedside index of myocardial oxygen demand: faster heart rate and higher systolic blood pressure multiply the heart’s workload.',
      mechanism:
        'Because heart muscle already extracts most oxygen from blood at rest, higher RPP demands proportional coronary flow—blocked arteries quickly tip into ischemia.',
      dailyTip: 'Stopping to rest during chest tightness lowers both HR and SBP right away, cutting oxygen demand within minutes.',
    },
  },
  {
    id: 'angina-coronary-reserve',
    organ: 'heart',
    keywords: [
      'angina',
      '心绞痛',
      '劳力性心绞痛',
      'coronary flow reserve',
      '冠脉血流储备',
      '心肌缺血',
      'ischemia',
    ],
    zh: {
      term: '冠脉血流储备与劳力性心绞痛',
      shortAnswer: '健康冠脉运动时能把血流放大 3–4 倍；斑块吞掉这份储备后，一上楼快走就会因暂时缺血出现压榨性胸闷。',
      mechanism:
        '缺血心肌转向无氧酵解，乳酸与腺苷堆积刺激心脏痛觉神经，常表现为胸骨后闷压感，可向左肩、下颌或上腹放射，休息 3–5 分钟多可缓解。',
      dailyTip: '新发劳力性胸闷绝不能“硬扛练通”，应尽快心内科评估冠脉状况。',
    },
    en: {
      term: 'Coronary Flow Reserve & Exertional Angina',
      shortAnswer: 'Healthy coronaries triple or quadruple flow during exertion; when plaque eats away that reserve, brisk activity triggers transient chest pressure.',
      mechanism:
        'Oxygen-starved myocardium accumulates lactate and adenosine that activate visceral pain fibers—typically a heavy substernal squeeze eased by 3–5 minutes of rest.',
      dailyTip: 'New or worsening exertional chest pressure requires prompt cardiac evaluation—never push through it.',
    },
  },
  {
    id: 'acute-mi',
    organ: 'heart',
    keywords: [
      'myocardial infarction',
      'acute coronary',
      '心肌梗死',
      '心梗',
      '急性冠脉',
      '压榨痛',
      '斑块破裂',
      '血栓',
    ],
    zh: {
      term: '急性心肌梗死（斑块破裂血栓闭塞）',
      shortAnswer: '不稳定斑块表面破裂后瞬间诱发血小板凝集，把冠脉堵死，下游心肌在缺血 20–30 分钟后开始不可逆坏死。',
      mechanism:
        '与劳力性心绞痛不同，急性心梗常在静息时突发，胸痛持续超过 15 分钟且休息不缓解，常伴大汗、濒死感、恶心或呼吸困难。',
      dailyTip: '记住核心铁律：时间就是心肌！持续胸痛 >15 分钟立刻拨打急救电话，原地静卧，绝不自行驾车。',
    },
    en: {
      term: 'Acute Myocardial Infarction (Heart Attack)',
      shortAnswer: 'An unstable plaque ruptures and forms a clot that abruptly seals the coronary artery, causing heart muscle death within minutes.',
      mechanism:
        'Unlike brief exertional angina, heart-attack pain strikes even at rest, lasts >15 minutes without relief, and often brings cold sweats, nausea, or breathlessness.',
      dailyTip: 'Time is muscle: call an ambulance immediately for unrelieved chest pain >15 minutes—never drive yourself.',
    },
  },

  // ===================== 5. SKIN =====================
  {
    id: 'hypothalamic-set-point',
    organ: 'skin',
    keywords: [
      'set point',
      'setpoint',
      '调定点',
      '下丘脑',
      'hypothalamus',
      'preoptic',
      '视前区',
      'pge2',
      '致热原',
      'pyrogen',
    ],
    zh: {
      term: '下丘脑体温调定点（Set Point）',
      shortAnswer: '位于大脑下丘脑的“人体空调温控器”，平时定在 37.0°C；感染时前列腺素 E₂ 会主动把它拨高到 38.5–39.5°C。',
      mechanism:
        '当调定点突然上移，原本正常的 37.5°C 在大脑看来反而“太冷”，于是下令收缩体表血管、立毛肌竖起并寒战产热，直到核心体温追上新目标。',
      dailyTip: '布洛芬、对乙酰氨基酚之所以能退烧，本质是抑制中枢 PGE₂ 把调定点拨回 37°C，因此只对发热有效、对中暑无效。',
    },
    en: {
      term: 'Hypothalamic Thermal Set Point',
      shortAnswer: 'The brain’s built-in thermostat (~37.0°C); during infection, prostaglandin E₂ intentionally dials it up to 38.5–39.5°C.',
      mechanism:
        'Once raised, a normal 37.5°C body feels “too cold” to the hypothalamus, triggering vasoconstriction and shivering until core heat climbs to the new target.',
      dailyTip: 'Fever reducers work by lowering this thermostat back to 37°C—which is why they help infection fever but fail in heatstroke.',
    },
  },
  {
    id: 'fever-vs-heatstroke',
    organ: 'skin',
    keywords: [
      'heatstroke',
      'hyperthermia',
      '热射病',
      '中暑',
      '发热与中暑',
      '发热',
      'fever',
      'defervescence',
      '退热',
    ],
    zh: {
      term: '发热（Fever）vs 中暑热射病（Heatstroke）',
      shortAnswer: '发热是“温控器主动调高”，热射病是“温控器仍定在 37°C，但散热系统彻底崩溃导致机身过热烧毁”。',
      mechanism:
        '高温高湿下身体拼命扩血管出汗仍排不掉热量，核心体温冲破 40°C 并破坏血脑屏障与凝血系统，表现为意识模糊、谵妄或抽搐。',
      dailyTip: '疑似热射病严禁靠退烧药拖延：立刻脱离高温、脱衣浇冷水 + 强风直吹，同步拨打急救电话。',
    },
    en: {
      term: 'Fever vs. Heatstroke (Hyperthermia)',
      shortAnswer: 'Fever is a deliberate thermostat reset; heatstroke is cooling failure while the thermostat is still trying to stay at 37.0°C.',
      mechanism:
        'When heat gain outstrips evaporative cooling, core temperature surpasses 40°C, injuring brain cells, kidneys, and clotting pathways.',
      dailyTip: 'Antipyretics do not treat heatstroke—cool aggressively with water and airflow immediately while calling emergency care.',
    },
  },
  {
    id: 'vasomotor-piloerection',
    organ: 'skin',
    keywords: [
      'vasodilation',
      'vasoconstriction',
      'piloerection',
      '血管舒缩',
      '血管阀',
      '寒战',
      '鸡皮疙瘩',
      '立毛肌',
      'arrector pili',
      'shivering',
    ],
    zh: {
      term: '皮肤血管阀与寒战立毛反应',
      shortAnswer: '皮肤毛细血管像散热阀门：冷时收缩变苍白保住核心热量，热时扩张泛红把热量送到体表散掉。',
      mechanism:
        '核心体温低于调定点时，交感神经收缩体表小动脉、拉紧立毛肌起鸡皮疙瘩并驱动骨骼肌寒战产热；退热期调定点回落后，血管重新扩张并大汗散热。',
      dailyTip: '发热寒战期手脚冰凉不要死捂厚被“逼汗”，也不要酒精擦浴（易经皮吸收中毒并引起血管骤缩）。',
    },
    en: {
      term: 'Cutaneous Vasomotor Tone & Shivering',
      shortAnswer: 'Skin capillaries act as thermal valves: constricting to save core heat during chills and dilating to flush heat outward during cooling.',
      mechanism:
        'When core temperature lags below set point, sympathetic nerves constrict skin vessels, raise hairs (goosebumps), and trigger shivering; once set point drops, vessels open and sweating begins.',
      dailyTip: 'During fever chills, keep comfortably covered without heavy bundling, and avoid alcohol rubs which risk toxicity and shivering rebound.',
    },
  },
  {
    id: 'evaporative-cooling-humidity',
    organ: 'skin',
    keywords: [
      'evaporative',
      'evaporation',
      'humidity',
      '蒸发散热',
      '相对湿度',
      '汗腺',
      'eccrine',
      '汽化潜热',
      '闷湿',
      '湿球',
    ],
    zh: {
      term: '蒸发散热与高湿环境崩溃',
      shortAnswer: '每蒸发 1 克汗水能带走约 2.4 kJ 热量；但空气湿度超过 75%–85% 时，汗珠只能挂在皮肤上滴落，散热效率暴跌。',
      mechanism:
        '当气温逼近或超过皮肤温度（~35°C）时，辐射和对流散热全部失效甚至倒吸热量，蒸发成了唯一救命通道。高湿直接堵死这条通道。',
      dailyTip: '桑拿天不要盲目硬扛户外高强度跑步；打开风扇加快空气流动，能显著帮汗液蒸发带走热量。',
    },
    en: {
      term: 'Evaporative Cooling & High-Humidity Failure',
      shortAnswer: 'Every gram of evaporated sweat removes ~2.4 kJ of heat, but above 75–85% relative humidity sweat drips instead of evaporating.',
      mechanism:
        'Once air temperature approaches or exceeds skin temperature (~35°C), dry radiation and convection stop working—leaving sweat evaporation as the sole heat exit.',
      dailyTip: 'Respect muggy heat advisories: reduce outdoor exertion and use fans plus water misting to restore evaporative heat loss.',
    },
  },
  {
    id: 'dry-heat-loss-balance',
    organ: 'skin',
    keywords: [
      'dry heat loss',
      'radiation',
      'convection',
      '辐射',
      '对流',
      '净产热',
      '热平衡',
      'net heat balance',
      'skin temp',
      '体表皮温',
    ],
    zh: {
      term: '干散热（辐射/对流）与人体净热平衡',
      shortAnswer: '体温能否稳住，取决于“代谢产热”是否等于“干散热 + 蒸发散热”；净热平衡持续为正时核心体温就会失控爬升。',
      mechanism:
        '干散热依赖皮肤温度高于环境气温（T_skin > T_ambient）。一旦环境气温高达 38°C 反超皮温，干散热转为负值，空气反而往身体里灌热。',
      dailyTip: '高温预警天待在阴凉通风或空调环境、及时补充电解质水，就是为了把净热平衡稳回零附近。',
    },
    en: {
      term: 'Dry Heat Loss (Radiation/Convection) & Net Heat Balance',
      shortAnswer: 'Core temperature stays steady only when metabolic heat equals dry plus evaporative heat loss; sustained positive balance drives dangerous overheating.',
      mechanism:
        'Dry heat loss requires skin to be warmer than surrounding air. When air hits 38°C+, dry loss turns negative and the environment actually heats the body.',
      dailyTip: 'Seek shade or air-conditioned breaks and sip electrolyte fluids during heatwaves to prevent heat accumulation.',
    },
  },

  // ===================== 6. EAR =====================
  {
    id: 'semicircular-canals-endolymph',
    organ: 'ear',
    keywords: [
      'semicircular',
      'endolymph',
      '半规管',
      '内淋巴',
      '后半规管',
      '陀螺仪',
      '惯性',
      '角速度',
      'gyroscope',
    ],
    zh: {
      term: '半规管与内淋巴惯性（人体三维陀螺仪）',
      shortAnswer: '内耳三对互相垂直的半规管充满内淋巴液，转头时液体因惯性滞后流动，让大脑瞬间感知旋转方向与速度。',
      mechanism:
        '只要头部停止转动，正常内淋巴会在 1–2 秒内停下，嵴帽回正，旋转感立刻消失。后半规管位于最低垂位置，最容易接住脱落耳石。',
      dailyTip: '正常转头引起的轻微瞬间摆动头停即止；若静止不动却天旋地转，说明内耳或中枢平衡通路出了异常。',
    },
    en: {
      term: 'Semicircular Canals & Endolymph Inertia',
      shortAnswer: 'Three orthogonal fluid-filled canals act as biological gyroscopes: endolymph lags behind head rotation to signal angular motion.',
      mechanism:
        'Once the head stops turning, healthy endolymph settles within 1–2 seconds and motion sensation ends. The lowest-hanging posterior canal is most prone to catching loose debris.',
      dailyTip: 'Normal balance sensing stops immediately when your head stops moving; persistent spinning signals a vestibular or central disorder.',
    },
  },
  {
    id: 'otoliths-utricle',
    organ: 'ear',
    keywords: [
      'otolith',
      'otoconia',
      'utricle',
      '耳石',
      '碳酸钙',
      '椭圆囊',
      '耳石膜',
      'macula',
      '耳石脱落',
    ],
    zh: {
      term: '耳石（碳酸钙结晶）与椭圆囊',
      shortAnswer: '正常牢牢粘在椭圆囊耳石膜上的微米级碳酸钙“小砝码”，专门感应重力和坐电梯之类的直线加减速。',
      mechanism:
        '老化、熬夜疲劳、缺钙/低维 D 或头部磕碰可能让部分耳石松脱，一旦顺着重力掉进只管旋转的后半规管，就成了诱发假旋转的“捣乱石子”。',
      dailyTip: '耳石和“耳屎”完全无关，也不是肾结石；规律作息、适当日照与补足维生素 D 有助降低复发率。',
    },
    en: {
      term: 'Otoliths (Otoconia) & Utricle',
      shortAnswer: 'Microscopic calcium carbonate crystals normally anchored on the utricular macula to sense gravity and linear acceleration.',
      mechanism:
        'Aging, fatigue, low vitamin D, or head bumps can dislodge crystals into the posterior semicircular canal, where they hijack rotation sensing.',
      dailyTip: 'Otoliths have nothing to do with earwax—good sleep, head-injury prevention, and healthy vitamin D levels help reduce recurrence.',
    },
  },
  {
    id: 'cupula-nystagmus',
    organ: 'ear',
    keywords: [
      'cupula',
      'nystagmus',
      '壶腹嵴帽',
      '嵴帽',
      '毛细胞',
      '眼震',
      '假旋转',
      'hair cell',
    ],
    zh: {
      term: '壶腹嵴帽偏斜与眼震（Nystagmus）',
      shortAnswer: '嵴帽是半规管里的弹性“风向标”；脱落耳石顺重力滑行拖拽内淋巴顶弯嵴帽，骗大脑以为天旋地转并引发眼球不自主跳动。',
      mechanism:
        '前庭-眼动反射（VOR）会根据嵴帽信号自动反向转动眼球以稳定画面；当头已静止而耳石仍在下滑 20–45 秒时，眼球便持续节律性跳动（眼震）。',
      dailyTip: '医生做 Dix-Hallpike 诱发试验时观察到的眼震方向，正是精准判断耳石掉在左侧还是右侧哪条半规管的金标准。',
    },
    en: {
      term: 'Cupula Deflection & Nystagmus',
      shortAnswer: 'The cupula is a gelatinous vane over vestibular hair cells; falling crystals drag endolymph, bending it to trigger false spinning and rhythmic eye beats (nystagmus).',
      mechanism:
        'The vestibulo-ocular reflex moves the eyes to stabilize vision during head turns—so a false cupula deflection while still produces involuntary torsional nystagmus for 20–45 seconds.',
      dailyTip: 'Clinicians read the exact nystagmus pattern during a Dix-Hallpike test to identify which ear and canal holds the crystals.',
    },
  },
  {
    id: 'bppv-vertigo',
    organ: 'ear',
    keywords: [
      'bppv',
      '耳石症',
      '位置性眩晕',
      '管结石症',
      'canalolithiasis',
      '良性阵发性',
      '翻身眩晕',
    ],
    zh: {
      term: '良性阵发性位置性眩晕（BPPV / 耳石症）',
      shortAnswer: '最常见的眩晕原因：翻身、躺下或抬头时突发剧烈天旋地转，但保持静止通常不到 1 分钟就自行平息。',
      mechanism:
        '它是纯物理机械问题（游离耳石在半规管里滑动），不损伤听力，也不伴口齿不清或肢体无力；一旦耳石沉底不再滑动，眩晕即停。',
      dailyTip: '典型耳石症首选专业手法复位，切勿盲目输液“通血管”或自行暴力甩头。',
    },
    en: {
      term: 'Benign Paroxysmal Positional Vertigo (BPPV)',
      shortAnswer: 'The most common cause of vertigo: brief (<1 min) intense spinning triggered by rolling in bed, lying down, or looking up.',
      mechanism:
        'It is purely mechanical—loose otoconia sliding in a semicircular canal—without hearing loss, slurred speech, or limb weakness.',
      dailyTip: 'Targeted repositioning maneuvers cure most BPPV quickly; IV infusions cannot dissolve inner-ear crystals.',
    },
  },
  {
    id: 'epley-maneuver',
    organ: 'ear',
    keywords: [
      'epley',
      '手法复位',
      '重力复位',
      '复位',
      '总脚',
      'common crus',
      'repositioning',
    ],
    zh: {
      term: 'Epley 重力手法复位',
      shortAnswer: '按固定角度顺序分 4 步慢转头部，像走迷宫一样借助重力把脱落耳石沿着后半规管送回椭圆囊“收纳仓”。',
      mechanism:
        '每步停留约 30–60 秒让结晶沉到下一段弯道，最终翻过总脚落回椭圆囊并被溶解吸收，一次规范复位成功率常超过 80%。',
      dailyTip: '建议先由耳鼻喉或神经科医生明确患侧与管别后再复位，避免方向做反加重恶心。',
    },
    en: {
      term: 'Epley Canalith Repositioning Maneuver',
      shortAnswer: 'A 4-step sequence of timed head turns using gravity to guide loose crystals out of the posterior canal back into the utricle.',
      mechanism:
        'Holding each angle for 30–60 seconds lets crystals settle around the arch and drop through the common crus, resolving vertigo in >80% of typical cases.',
      dailyTip: 'Have a clinician confirm which side and canal is affected first so the maneuver is performed in the right direction.',
    },
  },
  {
    id: 'be-fast-stroke',
    organ: 'ear',
    keywords: [
      'be fast',
      'befast',
      '中风',
      '卒中',
      'stroke',
      '中枢性眩晕',
      '构音障碍',
      '复视',
      '共济失调',
    ],
    zh: {
      term: 'BE FAST 卒中快速识别法则',
      shortAnswer: '用来将“良性耳石症”与“致命脑卒中”划清界限的六项红旗：平衡失调、视物模糊/重影、口角歪斜、单侧肢体无力、言语含糊、立刻急救。',
      mechanism:
        '小脑或脑干（后循环）缺血出血也会表现为剧烈眩晕，但通常持续数小时不因头静而停，且合并上述中枢神经定位体征。',
      dailyTip: '只要命中 BE FAST 任何一项，立刻拨打急救电话，记清发病时间，切忌在家观察或自行做复位操。',
    },
    en: {
      term: 'BE FAST Stroke Warning Screen',
      shortAnswer: 'Six urgent red flags separating central stroke from benign ear vertigo: Balance loss, Eyes (double/blurry vision), Face droop, Arm weakness, Speech slurring, Time to call EMS.',
      mechanism:
        'Cerebellar or brainstem strokes can mimic vertigo, yet usually persist for hours even while still and accompany central neurological deficits.',
      dailyTip: 'Any BE FAST sign requires immediate emergency ambulance transport—record symptom onset time and never delay at home.',
    },
  },

  // ===================== 7. EYE =====================
  {
    id: 'aqueous-humor',
    organ: 'eye',
    keywords: [
      'aqueous humor',
      'aqueous',
      '房水',
      '睫状体',
      'ciliary body',
      '前房',
      'anterior chamber',
      '房水循环',
    ],
    zh: {
      term: '房水循环（Aqueous Humor）',
      shortAnswer: '由睫状体持续分泌的清澈营养液，流经瞳孔进入前房滋养无血管的晶状体和角膜，再从前房角排出。',
      mechanism:
        '眼球像一只靠房水进出维持饱满度的精密水球：生成速率与排出阻力保持动态平衡，才能把眼压稳在 10–21 mmHg。',
      dailyTip: '房水并不是眼泪！流再多眼泪也排不掉眼球内部的房水，眼压升高必须靠眼科药物或激光打通内部排水口。',
    },
    en: {
      term: 'Aqueous Humor Circulation',
      shortAnswer: 'Clear fluid secreted by the ciliary body that flows through the pupil into the anterior chamber to nourish the lens and cornea before draining.',
      mechanism:
        'Balanced production and drainage maintain intraocular pressure at 10–21 mmHg; blocked drainage turns a closed eyeball into a pressurized chamber.',
      dailyTip: 'Aqueous humor is separate from tears—crying or using lubricating drops cannot relieve high internal eye pressure.',
    },
  },
  {
    id: 'trabecular-angle',
    organ: 'eye',
    keywords: [
      'trabecular',
      'schlemm',
      '小梁网',
      '施莱姆管',
      '前房角',
      '房角',
      'angle width',
      'outflow',
      '排水口',
    ],
    zh: {
      term: '前房角与小梁网（Trabecular Meshwork）',
      shortAnswer: '位于角膜与虹膜夹角处的“微孔地漏”，负责把约 85% 的房水滤入施莱姆管回到静脉循环。',
      mechanism:
        '正常房角宽敞（30°–40°），房水顺畅排走；若天生眼球偏短、远视或晶状体增厚使房角窄于 20°，瞳孔一散大就容易把地漏盖死。',
      dailyTip: '40 岁以上、有青光眼家族史或远视人群，体检时建议加查一次前房角与眼压，提前摸清自身解剖条件。',
    },
    en: {
      term: 'Anterior Chamber Angle & Trabecular Meshwork',
      shortAnswer: 'The microscopic drainage sieve between cornea and iris that filters ~85% of aqueous humor into Schlemm’s canal.',
      mechanism:
        'Wide angles (30–40°) drain smoothly; anatomically narrow angles (<20°), common in farsighted or older eyes, can seal shut when the pupil dilates.',
      dailyTip: 'Adults over 40—especially those with farsightedness or a family history of glaucoma—benefit from periodic eye pressure and angle checks.',
    },
  },
  {
    id: 'goldmann-iop',
    organ: 'eye',
    keywords: [
      'goldmann',
      'iop',
      '眼压',
      '眼内压',
      '戈德曼',
      'intraocular pressure',
      '10-21',
      'mmhg',
      'outflow facility',
    ],
    zh: {
      term: '戈德曼方程与眼内压（IOP）',
      shortAnswer: 'IOP = Pv + F / C：眼压等于静脉背压加上“房水生成量 ÷ 排出通畅度”，正常范围 10–21 mmHg。',
      mechanism:
        '当房角闭合把分母排出通畅度 C 压缩到原来的 1/7，即使房水生成量没变，眼压也会瞬间飙升到 45–60 mmHg，眼球摸起来硬如额头。',
      dailyTip: '单次眼压正常不能彻底排除青光眼，而急性剧烈眼痛伴眼球发硬则几乎肯定处于危险高眼压状态。',
    },
    en: {
      term: 'Goldmann Equation & Intraocular Pressure (IOP)',
      shortAnswer: 'IOP = Pv + F / C: internal eye pressure equals venous back-pressure plus aqueous production divided by outflow facility (normal 10–21 mmHg).',
      mechanism:
        'If angle closure collapses outflow facility C to a fraction of normal, IOP skyrockets to 45–60 mmHg even at normal fluid production.',
      dailyTip: 'A painful, rock-hard eye signals acutely elevated IOP and demands immediate ophthalmic treatment.',
    },
  },
  {
    id: 'pupil-dilation-block',
    organ: 'eye',
    keywords: [
      'pupil',
      'dilation',
      'pupillary block',
      '瞳孔散大',
      '瞳孔阻滞',
      '关灯刷手机',
      '暗室',
      'iris',
      '虹膜',
    ],
    zh: {
      term: '暗室瞳孔散大与瞳孔阻滞',
      shortAnswer: '黑暗环境里虹膜向外收缩拉大瞳孔，周边虹膜像拉开的窗帘堆在角落里，直接顶死窄房角。',
      mechanism:
        '同时半散大的瞳孔缘紧贴晶状体前表面，阻碍后房房水绕过瞳孔，后房压力把虹膜向前顶凸（虹膜膨隆），进一步锁死小梁网。',
      dailyTip: '晚上看手机或看电视务必开一盏柔和背景灯，避免在漆黑环境里长时间低头盯屏。',
    },
    en: {
      term: 'Dark-Room Pupil Dilation & Pupillary Block',
      shortAnswer: 'In darkness, the iris retracts to widen the pupil, bunching peripheral iris tissue right into a narrow drainage angle.',
      mechanism:
        'A mid-dilated pupil also hugs the lens surface, trapping fluid behind the iris and bowing it forward to seal the trabecular meshwork.',
      dailyTip: 'Always keep a soft ambient room light on when reading screens at night—avoid prolonged scrolling in pitch darkness.',
    },
  },
  {
    id: 'angle-closure-glaucoma',
    organ: 'eye',
    keywords: [
      'glaucoma',
      'angle-closure',
      'angle closure',
      '青光眼',
      '闭角型青光眼',
      '虹视',
      'rainbow halo',
      'halo',
      '眼胀',
    ],
    zh: {
      term: '急性闭角型青光眼与“虹视”',
      shortAnswer: '房角突然闭锁引发的眼科急诊：眼压暴涨把房水压进角膜引起水肿，看灯光出现彩虹光圈，并伴剧烈眼痛头痛恶心。',
      mechanism:
        '由于三叉神经和迷走神经反射，急性青光眼常伪装成“偏头痛”或“急性胃肠炎”，耽误数小时就可能造成永久视力损伤。',
      dailyTip: '头痛恶心若同时伴随单眼发红、胀痛、视物发雾或看灯现彩虹圈，第一时间冲眼科急诊，不要按感冒或偏头痛硬扛。',
    },
    en: {
      term: 'Acute Angle-Closure Glaucoma & Rainbow Halos',
      shortAnswer: 'An ophthalmic emergency where sudden angle blockage spikes IOP, forcing fluid into the cornea (producing rainbow halos around lights) with severe eye pain and nausea.',
      mechanism:
        'Trigeminal and vagal pain reflexes frequently disguise acute glaucoma as a migraine or stomach flu—costing precious hours of sight.',
      dailyTip: 'Headache and nausea paired with a painful red eye, hazy vision, or halos around lights require emergency eye care immediately.',
    },
  },
  {
    id: 'optic-nerve-cupping',
    organ: 'eye',
    keywords: [
      'optic nerve',
      'cupping',
      '视神经',
      '视乳头',
      '视野缺损',
      'optic disc',
      '不可逆失明',
      '筛板',
    ],
    zh: {
      term: '视神经乳头受压与不可逆视野缺损',
      shortAnswer: '超高眼压从内部向后压迫眼球最薄弱的视神经出口，掐断神经纤维的营养与血供，损伤一旦发生便无法再生。',
      mechanism:
        '青光眼通常先悄悄蚕食周边视野，中心视力最后才垮掉；急性高压则可在短时间内引发视神经乳头水肿与迅速萎缩。',
      dailyTip: '视神经不可再生，青光眼防治的核心永远是“早降眼压、守住残存视神经”。',
    },
    en: {
      term: 'Optic Nerve Compression & Irreversible Vision Loss',
      shortAnswer: 'Excessive eye pressure crushes and starves retinal ganglion fibers exiting the optic disc; once lost, these neurons cannot regenerate.',
      mechanism:
        'Chronic glaucoma quietly steals peripheral vision first, whereas acute pressure spikes can damage the optic nerve head within hours.',
      dailyTip: 'Because optic nerve fibers cannot regrow, rapid pressure reduction and early screening are the only ways to preserve sight.',
    },
  },

  // ===================== 8. LIVER =====================
  {
    id: 'aldh2-ethanol',
    organ: 'liver',
    keywords: [
      'aldh2',
      'adh',
      '乙醇',
      '乙醛脱氢酶',
      '亚洲红脸',
      'asian flush',
      '喝酒脸红',
      'ethanol',
    ],
    zh: {
      term: '乙醇代谢与 ALDH2 缺陷（红脸基因）',
      shortAnswer: '肝脏解酒分两步：乙醇 →（ADH）→ 乙醛 →（ALDH2）→ 乙酸。约 30%–45% 东亚人天生 ALDH2 活性不足，卡在剧毒乙醛这一步。',
      mechanism:
        'ALDH2*2 变异使酶活性跌去大半，喝一点酒就会让血中乙醛飙升，引起面部毛细血管扩张潮红、心跳狂飙和头晕。',
      dailyTip: '酒量不是靠“练”改变基因的！喝酒脸红人群继续饮酒，食管癌与肝损伤风险远高于常人，最稳妥的选择是少喝或不喝。',
    },
    en: {
      term: 'Ethanol Metabolism & ALDH2 Deficiency (Alcohol Flush)',
      shortAnswer: 'Liver alcohol clearance takes two steps: ethanol → (ADH) → acetaldehyde → (ALDH2) → acetate. ALDH2 deficiency traps toxic acetaldehyde in the bloodstream.',
      mechanism:
        'Common in East Asian populations, the ALDH2*2 variant slashes enzyme activity, causing rapid acetaldehyde buildup, facial vasodilation, and racing heart rate.',
      dailyTip: 'You cannot “train away” an enzyme variant—flushing signals markedly higher esophageal cancer and liver risk with continued drinking.',
    },
  },
  {
    id: 'acetaldehyde-toxicity',
    organ: 'liver',
    keywords: [
      'acetaldehyde',
      '乙醛',
      '1类致癌物',
      '致癌',
      '宿醉',
      '潮红',
      'acetaldehyde load',
    ],
    zh: {
      term: '乙醛毒性（Acetaldehyde Toxicity）',
      shortAnswer: '酒精代谢途中生成的剧毒中间产物，被世卫组织列为 1 类明确致癌物，是宿醉、脸红与黏膜 DNA 损伤的元凶。',
      mechanism:
        '乙醛能与蛋白质和 DNA 形成加合物，诱发基因突变与氧化应激，同时直接刺激血管扩张与组胺释放。',
      dailyTip: '不存在“喝浓茶或蜂蜜水秒解乙醛”的捷径；控制饮酒总量、绝不空腹猛灌，才能减少乙醛暴露。',
    },
    en: {
      term: 'Acetaldehyde Toxicity',
      shortAnswer: 'A reactive, Group-1 carcinogenic intermediate of alcohol metabolism responsible for flushing, hangover symptoms, and DNA adducts.',
      mechanism:
        'Acetaldehyde binds directly to cellular proteins and DNA, triggering mutations, oxidative stress, and vessel dilation.',
      dailyTip: 'No tea or home remedy instantly clears acetaldehyde—limiting total intake and avoiding binge drinking are the only real safeguards.',
    },
  },
  {
    id: 'acetaminophen-cyp2e1',
    organ: 'liver',
    keywords: [
      'acetaminophen',
      'paracetamol',
      'tylenol',
      'cyp2e1',
      '对乙酰氨基酚',
      '扑热息痛',
      '泰诺',
      '感冒药',
      '复方感冒药',
    ],
    zh: {
      term: '对乙酰氨基酚与 CYP2E1 酶诱导',
      shortAnswer: '常见退烧止痛核心成分（安全上限通常 ≤ 4000 mg/日），但混吃多种复方感冒药或叠加饮酒会激活 CYP2E1 放大肝毒性。',
      mechanism:
        '正常剂量下约 90% 经无毒途径排出，仅少量走 CYP2E1 生成有毒代谢物 NAPQI；酒精会强烈诱导 CYP2E1 表达，让毒物产量成倍暴涨。',
      dailyTip: '吃任何复方感冒药前务必核对通用名，别把“感康、白加黑、泰诺、999”等含同类成分的药叠加服用，服药期严禁饮酒。',
    },
    en: {
      term: 'Acetaminophen (Paracetamol) & CYP2E1 Induction',
      shortAnswer: 'A widely used fever/pain reliever safe within daily limits, yet stacking hidden combination cold meds or mixing with alcohol turns it acutely hepatotoxic.',
      mechanism:
        'Normally ~90% clears harmlessly while a small fraction enters CYP2E1 to form toxic NAPQI; alcohol induces CYP2E1, diverting far more drug down the toxic path.',
      dailyTip: 'Check every cold/flu label for acetaminophen/paracetamol, never stack duplicate products, and avoid alcohol while taking it.',
    },
  },
  {
    id: 'napqi-toxic-metabolite',
    organ: 'liver',
    keywords: [
      'napqi',
      '有毒中间体',
      '肝细胞坏死',
      '氧化应激',
      'napqi overflow',
      '代谢物',
    ],
    zh: {
      term: '有毒中间代谢物 NAPQI',
      shortAnswer: '对乙酰氨基酚经 CYP2E1 转化产生的强活性毒物，一旦超出肝脏谷胱甘肽解毒能力，就会直接攻击肝细胞线粒体。',
      mechanism:
        '未被中和的 NAPQI 会与肝细胞关键酶共价结合，触发线粒体崩解与大面积细胞坏死，且早期 24 小时内症状隐蔽，极易被误以为只是“感冒没好”。',
      dailyTip: '若怀疑误服超量对乙酰氨基酚，即使当时还没明显不适，也应立刻携带药盒急诊，黄金解毒窗内使用乙酰半胱氨酸（NAC）可救命。',
    },
    en: {
      term: 'NAPQI (Toxic Acetaminophen Metabolite)',
      shortAnswer: 'A reactive intermediate generated via CYP2E1 that attacks liver cell proteins and mitochondria once glutathione runs out.',
      mechanism:
        'Unbound NAPQI triggers oxidative collapse and centrilobular necrosis—often with deceptively mild nausea during the first 24 hours.',
      dailyTip: 'Suspected acetaminophen overdose requires immediate ER evaluation even if you feel fine; early N-acetylcysteine (NAC) antidote saves livers.',
    },
  },
  {
    id: 'glutathione-gsh',
    organ: 'liver',
    keywords: [
      'glutathione',
      'gsh',
      '谷胱甘肽',
      '解毒盾',
      'nac',
      '乙酰半胱氨酸',
      '空腹',
      'fasting',
    ],
    zh: {
      term: '谷胱甘肽（GSH）解毒储备',
      shortAnswer: '肝细胞里的核心抗氧化“解毒盾”，专门第一时间中和 NAPQI 等有毒代谢物。',
      mechanism:
        '长时间空腹（>12–16 小时）、营养不良或酗酒会提前耗薄 GSH 库存；一旦储备跌破 25%–30%，残余防线瞬间击穿，肝坏死风险陡增。',
      dailyTip: '发烧没胃口时也要尽量少量进食碳水与蛋白，切忌饿着肚子反复大剂量叠加退烧药。',
    },
    en: {
      term: 'Glutathione (GSH) Detox Shield',
      shortAnswer: 'The liver’s primary intracellular antioxidant reserve that neutralizes toxic NAPQI into harmless excretable compounds.',
      mechanism:
        'Prolonged fasting (>12–16 h), malnutrition, or alcohol use drains GSH stores; once reserves fall below ~25–30%, NAPQI overwhelms hepatocytes.',
      dailyTip: 'When sick with fever, try to take light nourishment and stay strictly within labeled acetaminophen dosing.',
    },
  },
  {
    id: 'liver-zone3-necrosis',
    organ: 'liver',
    keywords: [
      'zone 3',
      'centrilobular',
      '3区',
      '3 区',
      '中央静脉',
      '肝小叶',
      'dili',
      '药物性肝损伤',
      'necrosis',
      '急性肝衰竭',
    ],
    zh: {
      term: '肝小叶 3 区（中央静脉周）坏死',
      shortAnswer: '肝小叶血流最末端区域：血氧最低、CYP2E1 酶浓度却最高，因此药物中毒或缺血时总是最先阵亡。',
      mechanism:
        '门脉血从外围 1 区流向中央静脉 3 区，到达 3 区时氧气已所剩无几，而产毒酶最密集，造就了对乙酰氨基酚与酒精联合损伤的经典靶点。',
      dailyTip: '服药或饮酒后若出现明显乏力、尿色深如浓茶、眼白发黄或右上腹胀痛，须立即停用可疑药物并急查肝功能。',
    },
    en: {
      term: 'Hepatic Lobule Zone 3 (Centrilobular) Necrosis',
      shortAnswer: 'The innermost ring around the central vein: lowest oxygen supply yet highest CYP2E1 density, making it first to fail in drug toxicity.',
      mechanism:
        'Blood flows from outer Zone 1 inward to Zone 3, leaving Zone 3 oxygen-poor right where NAPQI generation peaks.',
      dailyTip: 'Dark tea-colored urine, yellowing eyes, marked fatigue, or right-upper-quadrant pain after medications or drinking demand urgent liver tests.',
    },
  },

  // ===================== 9. BRAIN =====================
  {
    id: 'monro-kellie-doctrine',
    organ: 'brain',
    keywords: [
      'monro-kellie',
      'monro kellie',
      '门罗-凯利',
      '门罗凯利',
      '刚性颅腔',
      '定容',
      'v_brain',
      'v_csf',
      'cranial vault',
    ],
    zh: {
      term: '门罗-凯利学说（Monro–Kellie Doctrine）',
      shortAnswer: '成年人的颅骨是封闭刚性硬壳，内部总容积恒定：脑组织 + 血液 + 脑脊液 = 常数，任何新增血肿都必须挤占别人空间。',
      mechanism:
        '早期颅内出血会先通过把脑脊液和静脉血挤出颅腔来维持压力平稳；但这两份代偿空间非常有限，一旦挤干，每多几毫升血都会引爆颅内压。',
      dailyTip: '因为颅腔没有向外膨胀的余地，头外伤后哪怕外表只肿个小包，也绝不能轻视颅内隐匿出血风险。',
    },
    en: {
      term: 'Monro–Kellie Doctrine',
      shortAnswer: 'Inside the rigid adult skull, total volume is fixed (Brain + Blood + CSF = constant)—any growing hematoma must displace another compartment.',
      mechanism:
        'Early bleeding squeezes out CSF and venous blood to keep pressure deceptively steady, but once that buffer is exhausted, every extra milliliter spikes pressure steeply.',
      dailyTip: 'Because the skull cannot expand, even a minor-looking scalp bump deserves careful symptom monitoring for 24–48 hours.',
    },
  },
  {
    id: 'icp-compliance-curve',
    organ: 'brain',
    keywords: [
      'icp',
      'intracranial pressure',
      '颅内压',
      '脑压',
      '顺应性',
      'compliance',
      '指数曲线',
      '代偿拐点',
      'csf buffer',
      '脑脊液缓冲',
    ],
    zh: {
      term: '颅内压（ICP）与指数失代偿曲线',
      shortAnswer: '正常颅内压仅 7–15 mmHg；血肿体积与颅内压不是直线上升，而是“前期平缓假象 → 越过拐点骤然冲天”的指数悬崖。',
      mechanism:
        '0–40 mL 出血阶段脑脊液代偿让压力只轻度升到 ~17 mmHg；越过 ~48 mL 拐点后顺应性崩溃，ICP 迅速飙过 30–60 mmHg，压迫全脑血流。',
      dailyTip: '正因为早期曲线平缓具有高度欺骗性，头外伤急救的关键是在跌下右侧悬崖之前完成头颅 CT 排查。',
    },
    en: {
      term: 'Intracranial Pressure (ICP) & Exponential Compliance Curve',
      shortAnswer: 'Normal ICP is 7–15 mmHg; as a hematoma grows, ICP stays deceptively flat at first then rockets upward exponentially past the compensation cliff.',
      mechanism:
        'CSF displacement buffers the first ~40 mL of volume; beyond ~48 mL compliance collapses and ICP surges past 30–60 mmHg, choking brain perfusion.',
      dailyTip: 'Because early signs are subtle, getting timely head CT evaluation before decompensation saves lives.',
    },
  },
  {
    id: 'cerebral-cpp',
    organ: 'brain',
    keywords: [
      'cerebral perfusion pressure',
      '脑灌注压',
      'cpp',
      'map - icp',
      'map-icp',
      '平均动脉压',
      '脑缺血',
    ],
    zh: {
      term: '脑灌注压（CPP = 平均动脉压 MAP − 颅内压 ICP）',
      shortAnswer: '把动脉血顶进颅腔滋养脑组织的净驱动压，成人正常需维持在 60–70 mmHg 以上。',
      mechanism:
        '当颅内压从 10 mmHg 飙升到 50 mmHg，即便血压看似正常（MAP ≈ 85），脑灌注压也会被压扁到 35 mmHg，引发广泛脑缺血水肿，反过来再推高 ICP。',
      dailyTip: '疑似急性颅高压患者切忌随意服降压药猛降血压，以免把本就吃紧的脑灌注压彻底压垮。',
    },
    en: {
      term: 'Cerebral Perfusion Pressure (CPP = MAP − ICP)',
      shortAnswer: 'The net pressure driving oxygenated blood into brain tissue, normally kept above 60–70 mmHg.',
      mechanism:
        'When ICP climbs to 50 mmHg, even a normal mean arterial pressure (~85 mmHg) leaves CPP critically low at 35 mmHg, triggering ischemia and further brain swelling.',
      dailyTip: 'Never give unprescribed blood-pressure-lowering pills during suspected raised ICP—maintaining cerebral perfusion requires specialist care.',
    },
  },
  {
    id: 'epidural-lucid-interval',
    organ: 'brain',
    keywords: [
      'lucid interval',
      'epidural hematoma',
      '中间清醒期',
      '硬膜外血肿',
      '脑膜中动脉',
      '太阳穴',
      '24-48',
      '24–48',
    ],
    zh: {
      term: '硬膜外血肿与“中间清醒期”（Lucid Interval）',
      shortAnswer: '太阳穴附近撞击伤及脑膜中动脉时，伤者常在短暂昏懵后完全清醒如常，却在数小时后随着血肿攒大突然昏迷。',
      mechanism:
        '这段看似平安的窗口正对应门罗-凯利曲线的前半段脑脊液代偿期；因为出血速度仍持续推进，一旦耗尽缓冲就会在极短时间内急转直下。',
      dailyTip: '头外伤后 24–48 小时内须有人陪伴定时唤醒确认意识，严禁服安眠药或饮酒掩盖早期嗜睡信号。',
    },
    en: {
      term: 'Epidural Hematoma & the Lucid Interval',
      shortAnswer: 'A classic trap after temple impact: brief initial daze followed by a deceptively normal awake period before rapid coma as arterial bleeding fills the skull.',
      mechanism:
        'The awake window reflects temporary CSF buffering under the Monro–Kellie curve; once compensation runs out, pressure surges abruptly.',
      dailyTip: 'Ensure 24–48 hours of attentive observation after a head blow and avoid sedatives or alcohol that hide early drowsiness.',
    },
  },
  {
    id: 'midline-shift-herniation',
    organ: 'brain',
    keywords: [
      'herniation',
      'midline shift',
      '脑疝',
      '中线移位',
      '瞳孔不等大',
      '瞳孔散大',
      '动眼神经',
      '喷射性呕吐',
      'brainstem',
      '脑干',
    ],
    zh: {
      term: '中线移位与脑疝（Brain Herniation）',
      shortAnswer: '单侧血肿把脑组织推过颅腔中线，最终把颞叶挤进脑干旁狭小裂口，压迫呼吸心跳中枢与动眼神经，属于最高级别神经外科危象。',
      mechanism:
        '动眼神经受压会导致同侧瞳孔固定散大、对光反射消失；脑干受压则触发剧烈喷射性呕吐、昏迷加深与呼吸节律紊乱。',
      dailyTip: '头外伤后一旦出现一侧瞳孔明显散大、叫不醒或喷射性呕吐，争分夺秒急救手术减压，每一分钟都决定生死。',
    },
    en: {
      term: 'Midline Shift & Brain Herniation',
      shortAnswer: 'A life-threatening crisis where unilateral mass pressure shoves brain tissue across the midline and squeezes the brainstem and oculomotor nerve.',
      mechanism:
        'Oculomotor compression produces a fixed dilated pupil on the injured side, while brainstem compression causes projectile vomiting, deepening coma, and breathing arrest.',
      dailyTip: 'Unequal pupils, forceful vomiting, or worsening unresponsiveness after head trauma require immediate emergency EMS and neurosurgical decompression.',
    },
  },
  {
    id: 'head-elevation-cushing',
    organ: 'brain',
    keywords: [
      'head elevation',
      '床头抬高',
      '30°',
      '30度',
      'cushing',
      '库欣三联征',
      '颈静脉回流',
      '头低位',
    ],
    zh: {
      term: '头颈中立抬高 30° 与库欣三联征',
      shortAnswer: '在排除颈椎损伤前提下，保持头颈中立并轻度抬高约 30° 有助于颈静脉血顺重力回流，降低颅内静脉淤血与 ICP。',
      mechanism:
        '若颅内压危及脑干，身体会启动最后的绝地求生反射——库欣三联征（血压骤升、心率反常减慢、呼吸不规则），提示脑疝已迫在眉睫。',
      dailyTip: '遇到疑似颅内出血伤者，严禁头低脚高位，也不要随意扭转脖子或强行喂水喂药。',
    },
    en: {
      term: '30° Head Elevation & Cushing’s Triad',
      shortAnswer: 'When spine-safe, keeping the head neutral and gently elevated ~30° promotes jugular venous drainage and helps ease intracranial pressure.',
      mechanism:
        'Extreme ICP compressing the brainstem triggers Cushing’s triad—widening hypertension, paradoxical bradycardia, and irregular breathing—signaling imminent herniation.',
      dailyTip: 'Never place a head-injury patient head-down, avoid twisting the neck, and give nothing by mouth while waiting for EMS.',
    },
  },

  // ===================== 10. VEIN (DEEP VEIN VALVE & DVT) =====================
  {
    id: 'calf-muscle-pump',
    organ: 'vein',
    keywords: [
      '肌肉泵',
      '小腿肌肉泵',
      '第二心脏',
      '比目鱼肌',
      '腓肠肌',
      'calf muscle pump',
      'skeletal muscle pump',
      'venous valve',
      '静脉瓣膜',
      '单向瓣膜',
      '静水压',
      '90 mmhg',
      '25 mmhg',
    ],
    zh: {
      term: '小腿肌肉泵与双叶静脉瓣膜（“第二心脏”）',
      shortAnswer: '小腿比目鱼肌/腓肠肌收缩挤压埋在肌腹间的深静脉，配合单向双叶静脉瓣膜防止血液反流，把脚踝处 ~90 mmHg 的重力静水压骤降至 ~25 mmHg。',
      mechanism:
        '人直立或端坐时，下肢深静脉要对抗近 1.2 米高的血液重力柱。走路或勾绷脚踝时肌肉周期性挤空静脉血、松弛时瓣膜自动闭合兜住血柱，这是下肢静脉对抗重力回流心脏的核心动力。',
      dailyTip: '久坐办公或乘长途交通工具时，不要等腿麻才动——每小时起身走 2 分钟或坐着做 20–30 次踝泵运动就能持续激活“第二心脏”。',
    },
    en: {
      term: 'Calf Muscle Pump & Bicuspid Venous Valves ("Second Heart")',
      shortAnswer: 'Soleus and gastrocnemius contractions squeeze deep calf veins while one-way bicuspid valves block gravity backflow, cutting ankle venous pressure from ~90 to ~25 mmHg.',
      mechanism:
        'When upright or seated, leg veins must lift blood against a ~1.2 m hydrostatic column. Rhythmic muscle pumping empties valve sinuses upward while valves snap shut during relaxation.',
      dailyTip: 'During desk work or long flights, stand briefly or perform 20–30 full ankle pumps every hour to keep your calf pump running.',
    },
  },
  {
    id: 'virchow-triad-dvt',
    organ: 'vein',
    keywords: [
      'virchow',
      '魏尔啸',
      '三联征',
      'dvt',
      '深静脉血栓',
      'deep vein thrombosis',
      '瓣窦',
      'valve sinus',
      '涡流',
      '血流瘀滞',
      'stasis',
      '经济舱综合征',
      '红血栓',
    ],
    zh: {
      term: 'Virchow 三联征与深静脉血栓（DVT）',
      shortAnswer: '血栓形成的三大推手——血流瘀滞、血管内皮损伤与血液高凝状态；久坐不动最直接点燃的正是“瓣窦内血流瘀滞”。',
      mechanism:
        '失去小腿肌肉泵后，静脉瓣膜背面的壶腹状瓣窦（Valve Sinus）成为低氧涡流死角，凝血因子难以被冲走，红细胞与纤维蛋白迅速交织成暗红色血栓（DVT），向上蔓延堵塞整条深静脉。',
      dailyTip: '久坐超过 2–4 小时叠加少喝水（血液浓缩）、翘二郎腿（腘静脉受压）、术后卧床或服含雌激素药物时，DVT 风险成倍上升。',
    },
    en: {
      term: 'Virchow’s Triad & Deep Vein Thrombosis (DVT)',
      shortAnswer: 'The three drivers of venous clotting—blood stasis, endothelial injury, and hypercoagulability; prolonged sitting directly ignites valve-sinus stasis.',
      mechanism:
        'Without calf muscle pumping, deep valve-sinus pockets turn into hypoxic low-shear eddies where clotting factors accumulate, weaving fibrin and red cells into an occlusive deep venous clot.',
      dailyTip: 'Sitting >2–4 hours combined with dehydration, crossed legs, recent surgery, or estrogen therapy multiplies DVT risk.',
    },
  },
  {
    id: 'dvt-no-massage-heat',
    organ: 'vein',
    keywords: [
      '肺栓塞',
      'pe',
      'pulmonary embolism',
      '热敷',
      '按摩',
      '揉捏',
      '推拿',
      '血栓脱落',
      '栓子',
      'embolus',
      '严禁热敷按摩',
      '单侧小腿肿痛',
    ],
    zh: {
      term: '单侧小腿肿痛严禁热敷按摩与急性肺栓塞（PE）',
      shortAnswer: '刚形成的深静脉红血栓极脆弱，仅松散附着在瓣膜口袋内；热敷扩张血管或外力揉按挤压会瞬间把血栓挤脱，直冲肺动脉主干引发致命肺栓塞！',
      mechanism:
        '下肢深静脉一路向上汇聚进下腔静脉 → 右心房 → 右心室 → 肺动脉，中途没有任何“滤网”。脱落的大块栓子堵死肺动脉会立刻导致剧烈胸痛、突发气短、咯血、晕厥甚至猝死。',
      dailyTip: '单侧小腿突发不明原因粗肿、压痛、发紧发热，宁可先按 DVT 警惕：绝不热水泡脚、绝不揉按推拿、减少走动，尽快到医院做下肢静脉彩超。',
    },
    en: {
      term: 'No Massage/Heat in Unilateral Calf Swelling & Pulmonary Embolism (PE)',
      shortAnswer: 'Fresh deep venous clots are loosely anchored inside valve sinuses; hot compresses dilate the vein and massage shear dislodges the clot straight to the lungs.',
      mechanism:
        'Deep leg veins drain unobstructed via the IVC and right heart directly into the pulmonary arteries. A lodged embolus cuts off lung perfusion, causing sudden chest pain, dyspnea, collapse, or death.',
      dailyTip: 'Treat sudden one-sided calf swelling and pain as suspected DVT until proven otherwise: no massage, no hot soak, minimize ambulation, and get a venous ultrasound.',
    },
  },
  {
    id: 'ankle-pump-exercise',
    organ: 'vein',
    keywords: [
      '踝泵',
      '踝泵运动',
      'ankle pump',
      '勾脚',
      '绷脚',
      '勾脚背',
      '绷脚尖',
      '每小时',
      '预防血栓',
    ],
    zh: {
      term: '每小时踝泵运动（Ankle Pump Exercise）',
      shortAnswer: '端坐或平躺时用力将脚尖向小腿方向勾到极限保持 3 秒、再向下绷直脚尖保持 3 秒，每小时做 20–30 次，是最简单有效的“移动防栓开关”。',
      mechanism:
        '完整的背伸（勾脚）与跖屈（绷脚）会交替强烈拉伸并收缩比目鱼肌与腓肠肌，让深静脉流速瞬间提升 3–5 倍，把瓣窦里的滞留红细胞与活化的凝血因子冲刷回心脏。',
      dailyTip: '坐长途高铁/飞机、加班写代码或术后卧床期，把每小时 20–30 次慢节奏全幅度踝泵养成固定习惯，同时少量多次喝温水。',
    },
    en: {
      term: 'Hourly Ankle Pump Exercise',
      shortAnswer: 'Pulling toes fully upward toward your shin (3 s) then pointing toes fully downward (3 s) for 20–30 reps every hour—a zero-equipment DVT shield.',
      mechanism:
        'Full dorsiflexion and plantarflexion forcefully contract the soleus and gastrocnemius, boosting deep venous flow velocity 3–5× and flushing hypoxic valve pockets clean.',
      dailyTip: 'Pair 20–30 full-range ankle pumps every hour with steady hydration during flights, long drives, desk marathons, or bed rest.',
    },
  },
  {
    id: 'wells-calf-swelling-sign',
    organ: 'vein',
    keywords: [
      'wells',
      '3 cm',
      '3cm',
      '周径差',
      '单侧肿胀',
      '下肢超声',
      'd-二聚体',
      'd-dimer',
      '静脉超声',
    ],
    zh: {
      term: '单侧小腿周径差 ≥ 3 cm 与下肢静脉彩超',
      shortAnswer: '双侧小腿同一位置周径相差 ≥ 3 cm（单侧明显更粗、按压深部胀痛）是临床 Wells DVT 评分的核心警示体征，确诊首选无创下肢深静脉超声。',
      mechanism:
        '深静脉主干被血栓堵塞后，远端毛细血管静水压飙升，水分被迫渗入组织间隙，导致单侧小腿发硬增粗；配合 D-二聚体与血管加压超声可快速明确诊断并启动规范抗凝。',
      dailyTip: '对称性双脚微肿多与久站、低蛋白或心肾相关；而“单侧突发肿痛”尤其久坐/术后出现时，首要排查 DVT！',
    },
    en: {
      term: 'Unilateral Calf Swelling (≥3 cm) & Venous Doppler Ultrasound',
      shortAnswer: 'One calf measuring ≥3 cm larger than the other with deep tenderness is a key Wells DVT red flag; noninvasive venous compression ultrasound is the first-line test.',
      mechanism:
        'Venous outflow blockage spikes capillary hydrostatic pressure, pushing fluid into calf tissues. Timely ultrasound and D-dimer testing allow safe anticoagulation before embolization.',
      dailyTip: 'Symmetric ankle puffiness often reflects posture or fluid retention, whereas sudden one-sided calf swelling demands prompt DVT evaluation.',
    },
  },

  // ===================== 11. SPINE (INTERVERTEBRAL DISC) =====================
  {
    id: 'spine-sponge-effect',
    organ: 'spine',
    keywords: [
      '海绵效应',
      'sponge effect',
      '软骨终板',
      'cartilaginous endplate',
      'endplate',
      '渗透营养',
      '无血管',
      'avascular',
      '椎间盘营养',
      '回弹吸水',
    ],
    zh: {
      term: '椎间盘“海绵效应”与软骨终板渗透营养',
      shortAnswer: '成年人的椎间盘几乎没有血管，全靠“受压挤出代谢废物 → 减压回弹吸入水分与葡萄糖”的交替泵送来维生。',
      mechanism:
        '营养物质需先经上下椎体骨松质微血管抵达多孔软骨终板，再随日常行走、翻身与姿势切换产生的压力起伏渗入髓核。连续数小时静坐高压会让海绵一直处于“拧干”状态，加速椎间盘脱水退变。',
      dailyTip: '每坐 40–50 分钟起身走动或伸展 2 分钟，就是给腰椎间盘做一次免费的“海绵换水”。',
    },
    en: {
      term: 'Intervertebral Disc “Sponge Effect” & Endplate Diffusion',
      shortAnswer: 'Adult intervertebral discs are virtually avascular; they stay nourished by cyclic loading (expelling waste) and unloading (imbibing water and glucose).',
      mechanism:
        'Nutrients diffuse from vertebral bone capillaries across porous hyaline cartilaginous endplates into the nucleus pulposus. Hours of static compression keep the sponge wrung dry, starving disc cells and hastening dehydration.',
      dailyTip: 'Stand up and walk 2 minutes every 40–50 minutes to cycle fluid and nutrients back into your lumbar discs.',
    },
  },
  {
    id: 'spine-annulus-nucleus',
    organ: 'spine',
    keywords: [
      '纤维环',
      'annulus fibrosus',
      'annulus',
      '髓核',
      'nucleus pulposus',
      'nucleus',
      '蛋白聚糖',
      'proteoglycan',
      '同心胶原环',
      'lamellae',
    ],
    zh: {
      term: '纤维环包裹髓核（同心胶原环 + 富水凝胶核心）',
      shortAnswer: '椎间盘像一只精密液压避震垫：外层是 15–25 层交叉缠绕的致密纤维环，里面牢牢锁着含水量约 80% 的果冻状髓核。',
      mechanism:
        '髓核富含亲水蛋白聚糖，直立受压时把垂直重力均匀转化为向四周扩张的张力，由交叉 ±30° 排列的纤维环兜住。但后外侧纤维环天生偏薄，且后纵韧带在此收窄，成为长期弯腰最易撕裂的薄弱口。',
      dailyTip: '维持脊柱中立微前凸能让上下椎体均匀压在整块“液压垫”上，避免单侧纤维环反复过载。',
    },
    en: {
      term: 'Annulus Fibrosus & Nucleus Pulposus',
      shortAnswer: 'Each disc acts like a hydraulic shock absorber: concentric crisscross collagen rings (annulus) tightly contain a ~80%-water proteoglycan gel core (nucleus).',
      mechanism:
        'Under axial load, the hydrated nucleus distributes pressure evenly outward into tension across the ±30° braided annular lamellae. Because the posterolateral annulus is thinner and less buttressed by the narrow PLL, flexion forces push the gel there first.',
      dailyTip: 'Keeping neutral lumbar lordosis loads the cushion uniformly instead of overstressing the thinner posterolateral wall.',
    },
  },
  {
    id: 'spine-nachemson-intradiscal-pressure',
    organ: 'spine',
    keywords: [
      '椎间盘内压',
      'intradiscal pressure',
      'nachemson',
      'mpa',
      '力臂杠杆',
      'lever arm',
      '葛优躺',
      '直腿弯腰',
      '前屈楔形',
    ],
    zh: {
      term: '椎间盘内压与腰背杠杆效应（Nachemson 规律）',
      shortAnswer: '腰椎受力并不等于手里提的重量——直腿弯腰或塌腰葛优躺会把上身力臂拉长，让 L4–L5 椎间盘内压暴涨至直立时的 2–4 倍。',
      mechanism:
        '直立时腰椎间盘内压约 0.5 MPa；葛优躺/久坐塌腰反弓升至 0.9–1.2 MPa；直腿弯腰搬 20 kg 重物时，竖脊肌需以极短内力臂对抗长外力臂，把椎间盘瞬间压破 2.2 MPa，同时形成“前窄后宽”的楔形挤压。',
      dailyTip: '不是越“瘫”越护腰：有支撑的微前凸坐姿与直立行走，椎间盘压力远低于无支撑塌腰或葛优躺。',
    },
    en: {
      term: 'Intradiscal Pressure & Spinal Lever Mechanics (Nachemson)',
      shortAnswer: 'Disc stress is far greater than the weight in your hands: slouching or straight-leg bending lengthens the lever arm and spikes L4–L5 pressure 2–4× above standing.',
      mechanism:
        'Standing disc pressure averages ~0.5 MPa; slouched sitting climbs to ~0.9–1.2 MPa; bending straight-legged with 20 kg drives pressure past 2.2 MPa while wedging the anterior vertebral lips together.',
      dailyTip: 'Lounging slumped is not restful for your discs—supported neutral sitting or upright walking carries far less disc stress.',
    },
  },
  {
    id: 'spine-hip-hinge-squat',
    organ: 'spine',
    keywords: [
      '屈髋屈膝',
      'hip hinge',
      'hip-hinge',
      '硬拉',
      '搬重物',
      '护腰姿势',
      '核心收紧',
      '中立位',
      '腰椎前凸',
    ],
    zh: {
      term: '屈髋屈膝（Hip Hinge）与核心腹压护腰',
      shortAnswer: '搬重物时让重物贴紧身体、折叠髋关节与膝关节、腰背保持中立挺直，把力臂缩到最短并把负荷交给强壮的臀腿肌群。',
      mechanism:
        '屈髋屈膝消除了腰椎前侧楔形角，配合轻度收紧腹部核心形成“腹内压气囊”，可将同等 20 kg 负重下的 L4–L5 椎间盘内压削减约 45%–50%，让髓核稳稳留在纤维环中心。',
      dailyTip: '捡掉在地上的小物件也尽量单膝微屈或屈髋，搬重箱务必“贴身、屈髋屈膝、不拧腰”。',
    },
    en: {
      term: 'Hip-Hinge Squatting & Core Bracing',
      shortAnswer: 'Keep the load close, fold at your hips and knees, and hold a neutral braced spine so your glutes and legs—not your lumbar annulus—do the lifting.',
      mechanism:
        'Hip-hinge mechanics eliminate anterior vertebral wedging and slash the external moment arm, cutting L4–L5 intradiscal pressure roughly in half for the same 20 kg load.',
      dailyTip: 'Use a gentle hip hinge even for light floor pickups, and never twist your torso while lifting heavy loads.',
    },
  },
  {
    id: 'spine-nerve-root-sciatica',
    organ: 'spine',
    keywords: [
      '神经根受压',
      'nerve root',
      '坐骨神经痛',
      'sciatica',
      '背根神经节',
      'drg',
      '后外侧突出',
      'herniation',
      '马尾综合征',
      'cauda equina',
      '足下垂',
    ],
    zh: {
      term: '髓核后外侧突出、神经根压迫与马尾红旗',
      shortAnswer: '髓核突破后外侧纤维环后，直接顶压椎间孔出口的腰神经根与背根神经节（DRG），引发从臀部沿大腿后外侧直窜小腿/足底的放射麻痛（坐骨神经痛）。',
      mechanism:
        '机械压迫叠加髓核内容物引发的化学性神经根炎，会令神经异常放电。若巨大突出向中央压迫马尾神经，会引发鞍区（会阴部）麻木、大小便失禁/尿潴留或足下垂——这是必须急诊手术减压的绝对红旗。',
      dailyTip: '普通腰痛切忌盲目暴力正骨踩背；一旦出现会阴麻木、大小便异常或脚背勾不起来（足下垂），立即急诊！',
    },
    en: {
      term: 'Posterolateral Disc Herniation, Sciatica & Cauda Equina Red Flag',
      shortAnswer: 'Extruded nucleus material presses on the exiting lumbar nerve root and Dorsal Root Ganglion (DRG), shooting electric pain or numbness down the leg (sciatica).',
      mechanism:
        'Mechanical compression plus local chemical inflammation triggers radicular pain. Massive central compression of the cauda equina causes saddle numbness, bowel/bladder dysfunction, or foot drop—an emergency surgical red flag.',
      dailyTip: 'Avoid aggressive forceful back manipulation during acute sciatica; go to the ER immediately for saddle numbness, bladder/bowel loss, or foot drop.',
    },
  },
  // =========================================================================
  // AIRWAY / EPIGLOTTIS & HEIMLICH
  // =========================================================================
  {
    id: 'airway-epiglottis',
    organ: 'airway',
    keywords: [
      '会厌',
      '会厌软骨',
      '吞咽反射',
      '咽喉十字路口',
      '喉口',
      '误吸',
      'epiglottis',
      'swallowing reflex',
      'deglutition',
      'laryngeal inlet',
      'aspiration',
    ],
    zh: {
      term: '会厌软骨与吞咽反射（Epiglottis）',
      shortAnswer: '会厌是位于舌根后方、气管入口上方的树叶状弹性软骨瓣膜，吞咽瞬间向下翻盖严密挡住气管，把食物安全导流进后方食管。',
      mechanism:
        '呼吸时咽喉前方的气管与后方的食管共用咽部十字路口，会厌竖直敞开让空气畅通；吞咽启动后，喉头上提、会厌向后下方盖紧喉口且声带同步闭合，整个协同反射仅耗时不到 1 秒。',
      dailyTip: '咀嚼吞咽时突然大笑、急说话或仰头猛喝，会打乱会厌闭合节拍，是食物呛入气管的最常见诱因。',
    },
    en: {
      term: 'Epiglottis & Swallowing Reflex',
      shortAnswer: 'A leaf-shaped elastic cartilage lid above the windpipe that folds backward during swallowing to seal the airway and route food safely into the esophagus.',
      mechanism:
        'At rest the epiglottis stands upright so air flows freely into the anterior trachea. As swallowing fires, the larynx elevates, vocal cords adduct, and the epiglottis folds down like a trapdoor in under a second.',
      dailyTip: 'Laughing, talking abruptly, or gasping with a full mouth breaks this split-second timing and lets food slip into the larynx.',
    },
  },
  {
    id: 'airway-glottis-impaction',
    organ: 'airway',
    keywords: [
      '声门',
      '声门裂',
      '声带',
      '异物嵌顿',
      '喝水怼深',
      '吞饭团',
      '拍背',
      'glottis',
      'vocal cords',
      'impaction',
      'drinking water',
      'wedging',
    ],
    zh: {
      term: '声门裂嵌顿与“喝水/吞饭怼深”陷阱',
      shortAnswer: '声门裂是成人上气道最狭窄的关口；异物卡在喉口时喝水、吞饭团或直立乱拍背，会顺重力把异物怼进更深的气管狭缝。',
      mechanism:
        '气管开口就在食管正前方，喝下的水或吞咽动作无法“绕开”卡在声门的异物，反而增加向下的流体与机械推力，甚至让液体堵死仅剩的通气缝隙，使部分梗阻瞬间恶化为完全窒息。',
      dailyTip: '卡喉或卡鱼刺时严禁喝醋、吞馒头/米饭或猛灌水，也不要伸手指进深咽盲抠。',
    },
    en: {
      term: 'Glottic Impaction & The Water/Food Push Trap',
      shortAnswer: 'The glottis (between the vocal cords) is the narrowest gate of the adult upper airway—drinking water or swallowing rice pushes a wedged bolus deeper instead of washing it away.',
      mechanism:
        'Because the trachea opens directly in front of the esophagus, liquid or swallowed food adds downward hydrostatic and mechanical force, sealing any remaining air gap and converting partial choking into total asphyxia.',
      dailyTip: 'Never wash a choking bolus down with water or bread, and never perform blind finger sweeps deep in the throat.',
    },
  },
  {
    id: 'airway-cough-boundary',
    organ: 'airway',
    keywords: [
      '有效咳嗽',
      '能大力咳嗽',
      '不完全梗阻',
      '完全梗阻',
      '海姆立克征',
      '失声',
      'effective cough',
      'partial obstruction',
      'complete obstruction',
      'silent choking',
      'universal choking sign',
    ],
    zh: {
      term: '有效咳嗽 vs 沉默完全梗阻（核心分界）',
      shortAnswer: '还能响亮咳嗽、能出声吸气时属于不完全梗阻，绝不要乱拍背或乱按肚子；一旦发不出声、无气流、双手掐脖，立刻启动急救。',
      mechanism:
        '完整的自主咳嗽会先深吸气再瞬间爆发呼气，能在声门下方产生 65–100+ cmH₂O 高压和 4–8 L/s 峰值射流，排异力量大于徒手冲击；外力干扰反而打断咳嗽节律甚至震落异物卡得更深。',
      dailyTip: '记住金标准：能咳出声就站旁鼓励用力咳，发不出声（沉默掐脖）立刻海姆立克。',
    },
    en: {
      term: 'Effective Cough vs. Silent Complete Obstruction',
      shortAnswer: 'If the person can cough loudly and speak, do not slap their back or thrust—encourage coughing; once they turn silent and clutch their throat, act immediately.',
      mechanism:
        'A vigorous spontaneous cough draws air in first and blasts subglottic pressure up to 65–100+ cmH₂O with peak expiratory flows of 4–8 L/s, outperforming external thrusts while avoiding downward displacement.',
      dailyTip: 'Golden triage rule: loud cough = stay close and encourage coughing; silent throat-clutching = immediate Heimlich thrusts.',
    },
  },
  {
    id: 'airway-boyle-frc',
    organ: 'airway',
    keywords: [
      '波义耳定律',
      'P1V1',
      'P1·V1',
      '功能残气量',
      'FRC',
      '气枪',
      '膈肌',
      '横膈膜',
      '胸内压',
      'boyle',
      'functional residual capacity',
      'diaphragm',
      'air cannon',
      'intrathoracic pressure',
    ],
    zh: {
      term: '波义耳定律与肺功能残气量（P₁V₁ = P₂V₂）',
      shortAnswer: '哪怕呼完气，双肺里仍存着约 2.3 L 功能残气量（FRC）；上腹冲击瞬间顶升膈肌压缩肺容积，把双肺变成高压“气枪”。',
      mechanism:
        '根据理想气体等温波义耳定律 P₁·V₁ = P₂·V₂，气道被异物封死后胸腔构成密闭气室；膈肌猛然上顶压缩 ΔV，胸内与声门下气压在 0.2 秒内骤冲 50–100 cmH₂O，产生自下而上的爆破射流顶飞异物。',
      dailyTip: '海姆立克不是靠“按压喉咙”，而是靠顶升横膈膜把肺底自带的 2.3 L 空气瞬间打成向上的气压炮。',
    },
    en: {
      term: 'Boyle’s Law & Functional Residual Capacity (FRC)',
      shortAnswer: 'Even after breathing out, the lungs hold ~2.3 L of residual air (FRC); lifting the diaphragm compresses this sealed volume into an upward air-cannon.',
      mechanism:
        'By Boyle’s Law (P₁·V₁ = P₂·V₂), compressing a sealed thoracic volume by ΔV spikes subglottic air pressure to 50–100 cmH₂O within 0.2 seconds, popping the lodged bolus upward like a cork.',
      dailyTip: 'Heimlich thrusts work by compressing trapped lung air from below—which is why the fist pushes inward and upward against the upper abdomen.',
    },
  },
  {
    id: 'airway-heimlich-technique',
    organ: 'airway',
    keywords: [
      '海姆立克',
      '腹部冲击',
      '上腹冲击',
      '肚脐上方两横指',
      '剑突下',
      '剪刀石头布',
      'heimlich',
      'abdominal thrust',
      'epigastric',
      'xiphoid',
    ],
    zh: {
      term: '海姆立克上腹冲击法与精准定位',
      shortAnswer: '站于清醒成人背后环抱，一手握拳将拇指侧（拳眼）抵在肚脐上方两横指、胸骨剑突下方软区，另一手包住拳头向内上方快速有力冲击。',
      mechanism:
        '按压点偏高会撞断胸骨剑突伤及肝脏，偏低则压在骨盆肠管无法有效顶升横膈膜；唯有精准抵住上腹中线向内上方呈约 45° 发力，才能把力量高效传给膈肌穹窿。',
      dailyTip: '记住口诀定位“肚脐上两指、胸骨下软窝”，每次冲击干净利落、连续重复直到异物排出或患者失去意识。',
    },
    en: {
      term: 'Heimlich Abdominal Thrusts & Landmark',
      shortAnswer: 'Stand behind a conscious adult, place the thumb-side of a fist two fingers above the navel (well below the xiphoid tip), grasp it with the other hand, and thrust briskly inward and upward.',
      mechanism:
        'Too high risks fracturing the xiphoid or bruising the liver; too low pushes on lower bowel instead of elevating the diaphragm dome. An inward-upward ~45° vector maximizes subdiaphragmatic pressure transfer.',
      dailyTip: 'Aim midline above the navel and below the sternum; repeat distinct sharp thrusts until the airway clears or the victim becomes unresponsive.',
    },
  },
  {
    id: 'airway-special-populations',
    organ: 'airway',
    keywords: [
      '婴儿',
      '1岁以下',
      '拍背压胸',
      '孕妇',
      '肥胖',
      '胸部冲击',
      '昏迷',
      'CPR',
      '心肺复苏',
      'infant',
      'pregnant',
      'chest thrust',
      'unconscious',
    ],
    zh: {
      term: '特殊人群与昏迷急救转换（婴儿 / 孕妇 / CPR）',
      shortAnswer: '1 岁以下婴儿严禁腹部冲击（改用 5 次头低拍背 + 5 次两乳头连线下方胸部按压）；孕妇或极度肥胖者改用胸部冲击；一旦昏迷倒地立刻转心肺复苏 CPR。',
      mechanism:
        '婴儿肝脏相对硕大且腹壁脆弱，腹部冲击极易造成内脏破裂；孕妇腹部冲击会危及胎儿。任何窒息者一旦缺氧失去意识，肌肉松弛，标准胸外按压本身就能产生强劲胸内压并维持心脑血供。',
      dailyTip: '成功实施腹部冲击脱险后，仍建议就医排查隐匿腹腔脏器挫伤；昏迷后每次开放气道前若清晰看见口腔异物再取出，切勿盲抠。',
    },
    en: {
      term: 'Special Populations & Unconscious CPR Transition',
      shortAnswer: 'Never give abdominal thrusts to infants under 1 year (alternate 5 head-down back blows + 5 chest thrusts); use chest thrusts for late pregnancy/severe obesity; start CPR immediately if unresponsive.',
      mechanism:
        'An infant’s relatively large liver is easily injured by abdominal thrusts, and pregnancy precludes abdominal compression. Once hypoxia causes collapse, standard CPR chest compressions both circulate blood and generate expulsive thoracic pressure.',
      dailyTip: 'After any successful Heimlich rescue, seek medical evaluation for occult abdominal bruising; if unconscious, check the mouth before rescue breaths and remove only clearly visible objects.',
    },
  },

  // ===================== IMMUNE (ANAPHYLAXIS & LARYNGEAL EDEMA) =====================
  {
    id: 'mast-cell-degranulation',
    organ: 'immune',
    keywords: [
      'mast cell',
      'degranulation',
      'ige',
      'fcεri',
      'fceri',
      '肥大细胞',
      '脱颗粒',
      '交联',
      '致敏',
      '过敏原',
      'allergen',
      'i型超敏',
    ],
    zh: {
      term: '肥大细胞脱颗粒与 IgE 交联',
      shortAnswer: '埋伏在黏膜与微血管旁的“免疫手雷”（肥大细胞）表面插满特异性 IgE 抗体；一旦再次遇到同一过敏原将相邻 IgE 桥联，几秒内引爆释放海量组胺与白三烯。',
      mechanism:
        '首次接触过敏原（如花生、海鲜、青霉素、蜂毒）时免疫系统完成致敏，在肥大细胞表面装好 IgE 扳机；再次暴露引发钙离子内流与囊泡融合，短时间内将预存组胺倾泻入组织与血管。',
      dailyTip: '既往有过严重过敏史者务必明确记录过敏原，外出就餐严格核对配料表，并随身携带医嘱急救肾上腺素笔。',
    },
    en: {
      term: 'Mast Cell Degranulation & IgE Cross-Linking',
      shortAnswer: 'Perivascular sentinel cells primed with allergen-specific IgE antibodies; re-exposure cross-links adjacent IgE receptors and detonates massive histamine and leukotriene release within seconds.',
      mechanism:
        'Prior sensitization arms FcεRI receptors on mucosal and perivascular mast cells with IgE. Upon re-exposure, allergen bridging triggers rapid Ca²⁺ influx and exocytosis of preformed inflammatory granules.',
      dailyTip: 'Anyone with prior severe allergies should strictly track trigger ingredients, wear medical ID, and carry prescribed epinephrine auto-injectors.',
    },
  },
  {
    id: 'histamine-distributive-shock',
    organ: 'immune',
    keywords: [
      'histamine',
      '组胺',
      '血管暴扩',
      '分布性休克',
      '过敏性休克',
      'anaphylactic shock',
      'anaphylaxis',
      'svr',
      '通透性',
      '血浆外渗',
      'map',
      '休克',
    ],
    zh: {
      term: '组胺风暴、血管暴扩与分布性休克',
      shortAnswer: '大量组胺激活血管内皮 H1 受体，一方面让全身小动脉瞬间松弛暴扩（外周阻力 SVR 塌方），另一方面撕开内皮间隙致血浆外渗，双重夹击把血压（MAP）拽进休克深渊。',
      mechanism:
        '短时间内高达 30%–40% 的血管内血浆可渗漏入组织间隙，同时扩张的血管床像突然变宽的河道，回心血量锐减导致脑与心脏灌注崩溃（头晕、眼前发黑、意识模糊）。',
      dailyTip: '疑似过敏性休克时在气道允许前提下让患者平躺并轻垫高双腿以助静脉回流，切忌强行扶起站立以免诱发“空心室”心跳骤停。',
    },
    en: {
      term: 'Histamine Storm, Vasodilation & Distributive Shock',
      shortAnswer: 'Massive histamine activates endothelial H1 receptors—collapsing systemic vascular resistance (SVR) while tearing open capillary gaps so plasma floods out into tissues, crashing blood pressure.',
      mechanism:
        'Up to 35% of intravascular plasma can shift into the interstitium within minutes as arterioles dilate widely, starving venous return and plunging MAP below 65 mmHg.',
      dailyTip: 'During suspected anaphylactic shock, lay the person flat with legs elevated (if breathing allows) and never abruptly stand them upright.',
    },
  },
  {
    id: 'laryngeal-angioedema-stridor',
    organ: 'immune',
    keywords: [
      'laryngeal edema',
      'angioedema',
      'stridor',
      '喉头水肿',
      '声嘶',
      '声音嘶哑',
      '喉紧',
      '喘鸣',
      '声门',
      'glottis',
      'reinke',
      '窒息',
    ],
    zh: {
      term: '喉头水肿与吸气性喘鸣（Stridor）',
      shortAnswer: '声门上区与声带黏膜下层极其疏松，组胺引发血浆渗出后几分钟内就会肿成“水枕”挤闭狭窄声门；按泊肃叶 1/r⁴ 规律，气道半径减半阻力暴涨 16 倍。',
      mechanism:
        '气流被强行挤过发肿的窄缝时发出高调刺耳的吸气性哨音（喘鸣），伴随声音嘶哑、喉咙发紧、吞咽口水困难，是上气道即将彻底封死的最高危窒息信号。',
      dailyTip: '过敏伴随任何一丝声嘶、喉紧、清嗓费力或吸气喘鸣，绝非普通“上火或咽炎”，必须按最高级别窒息急症立刻抢救！',
    },
    en: {
      term: 'Laryngeal Angioedema & Inspiratory Stridor',
      shortAnswer: 'Loose supraglottic and vocal-fold submucosa swells rapidly with leaked plasma, sealing the narrow glottic airway—by Poiseuille’s 1/r⁴ law, halving radius multiplies airflow resistance 16-fold.',
      mechanism:
        'Turbulent air forced through a swollen glottic slit produces high-pitched inspiratory stridor alongside hoarseness and throat tightness, warning of imminent asphyxiation.',
      dailyTip: 'Hoarseness, throat tightness, or stridor during an allergy is an airway emergency—never dismiss it as a mild sore throat.',
    },
  },
  {
    id: 'im-epinephrine-rescue',
    organ: 'immune',
    keywords: [
      'epinephrine',
      'adrenaline',
      'epipen',
      '肾上腺素',
      '肌注',
      '大腿前外侧',
      'α1',
      'a1',
      'β2',
      'b2',
      '0.3 mg',
      '0.3mg',
    ],
    zh: {
      term: '大腿外侧肌注肾上腺素（一线救命药）',
      shortAnswer: '严重过敏唯一能同时逆转休克与窒息的特效一线药：α₁ 受体强效缩血管升压并给喉黏膜消肿，β₂ 受体舒张痉挛支气管并稳住肥大细胞停止脱颗粒。',
      mechanism:
        '首选大腿前外侧股外侧肌注射（成人常用 0.3–0.5 mg），此处血流丰富、吸收比皮下快数倍且安全避开大神经血管；必要时在急救指导下 5–15 分钟可重复给药。',
      dailyTip: '“怀疑严重过敏时，早打肾上腺素比犹豫等观察安全得多”——抗组胺药和激素只能辅助，绝不能替代肾上腺素！',
    },
    en: {
      term: 'Intramuscular Epinephrine (First-Line Rescue)',
      shortAnswer: 'The only drug that simultaneously reverses both shock and airway closure: α₁ vasoconstriction restores MAP and shrinks laryngeal edema, while β₂ activation opens bronchi and stabilizes mast cells.',
      mechanism:
        'Injecting into the outer mid-thigh (vastus lateralis, typically 0.3–0.5 mg in adults) delivers peak blood levels far faster than subcutaneous tissue and avoids major neurovascular trunks.',
      dailyTip: 'When anaphylaxis is suspected, prompt IM epinephrine saves lives—antihistamines and steroids are slow adjuncts and never substitutes.',
    },
  },
  {
    id: 'biphasic-anaphylaxis',
    organ: 'immune',
    keywords: [
      'biphasic',
      '双相反应',
      '二次反弹',
      '氯雷他定',
      '西替利嗪',
      '抗组胺',
      'antihistamine',
      '留观',
      '空心室',
    ],
    zh: {
      term: '抗组胺药局限与“双相过敏反应”',
      shortAnswer: '口服抗组胺药仅缓解皮肤瘙痒风团、起效需 30–60 分钟，救不了休克与喉水肿；且严重过敏即便经肾上腺素缓解，1–12 小时内仍可能卷土重来（双相反应）。',
      mechanism:
        '早期脱颗粒后，肥大细胞新合成的白三烯与细胞因子会募集更多炎症细胞，在肾上腺素迅速代谢后诱发二次气道水肿与低血压反弹。',
      dailyTip: '凡是发生过严重过敏或使用过肾上腺素，即使症状完全消退，也必须立刻去急诊规范留观至少 4–6 小时！',
    },
    en: {
      term: 'Antihistamine Limits & Biphasic Anaphylaxis',
      shortAnswer: 'Oral antihistamines take 30–60 min and only ease hives/itch—they cannot stop shock or airway closure. Even after epinephrine relief, a second crisis can rebound 1–12 hours later.',
      mechanism:
        'While injected epinephrine clears within minutes, newly synthesized leukotrienes and recruited inflammatory cells can drive a delayed secondary surge of edema and hypotension.',
      dailyTip: 'Always proceed to emergency care for 4–6+ hours of monitoring after any anaphylactic episode or epinephrine injection, even if symptoms fully resolve.',
    },
  },

  // ===================== PELVIS MALE (TESTICULAR TORSION) =====================
  {
    id: 'bell-clapper-deformity',
    organ: 'pelvis_male',
    keywords: [
      'bell-clapper',
      'bell clapper',
      '钟摆畸形',
      '高位鞘膜',
      '鞘膜囊',
      'tunica vaginalis',
      '提睾肌',
      'cremaster',
    ],
    zh: {
      term: '钟摆畸形（Bell-clapper Deformity）与高位鞘膜附着',
      shortAnswer: '正常睾丸后缘固定在阴囊后壁上；若鞘膜异常高位包裹住精索，睾丸就像大钟里的钟锤一样悬空，极易在夜间低温或运动时绕轴扭转。',
      mechanism:
        '提睾肌呈螺旋状包裹精索，受冷刺激、剧烈运动或睡眠中不自主收缩时，悬空无固定的睾丸会被顺势“拧转”180°–720°。这种解剖变异多为双侧存在。',
      dailyTip: '发生过单侧扭转甚至可疑“间歇性自行缓解剧痛”的青少年，医生手术复位时常需同步预防性固定对侧睾丸，防止日后再扭。',
    },
    en: {
      term: 'Bell-Clapper Deformity & High Tunica Attachment',
      shortAnswer: 'When the tunica vaginalis attaches high on the spermatic cord rather than anchoring the testis posteriorly, the testis hangs freely like a bell clapper and can twist easily.',
      mechanism:
        'Spiral cremasteric muscle spasms (often during sleep, cold exposure, or sudden exertion) can rotate an unanchored testis 180–720 deg around its vascular stalk. This anatomy is usually bilateral.',
      dailyTip: 'Because the anatomy is typically bilateral, surgical exploration for torsion usually fixes the contralateral testis prophylactically as well.',
    },
  },
  {
    id: 'testicular-torsion-6h-window',
    organ: 'pelvis_male',
    keywords: [
      '睾丸扭转',
      '精索扭转',
      'testicular torsion',
      'spermatic cord',
      '6小时',
      '黄金6小时',
      '保睾',
      'golden window',
      'salvage',
    ],
    zh: {
      term: '精索/睾丸扭转与“黄金 6 小时”保睾窗',
      shortAnswer: '精索是给睾丸供血的唯一生命索；绕轴拧紧 ≥360° 会瞬间切断动脉供血，6 小时内复位保睾率达 90%–100%，超过 12 小时常不可逆坏死。',
      mechanism:
        '壁薄低压的蔓状静脉丛在 180° 时率先受压淤血肿胀，使坚韧白膜内的压力暴涨；拧到 ≥360° 后动脉彻底断流，生精上皮对缺氧极度敏感，6 小时后迅速滑向不可逆坏死。',
      dailyTip: '青少年突发单侧阴囊剧痛（尤其深夜痛醒）绝不能因害羞硬扛到天亮——时间就是睾丸，立刻急诊！',
    },
    en: {
      term: 'Spermatic Cord Torsion & 6-Hour Golden Window',
      shortAnswer: 'Twisting the spermatic cord >=360 deg seals off the testis’ sole blood supply: detorsion within 6 hours saves 90–100%, whereas delays past 12 hours usually cause irreversible loss.',
      mechanism:
        'Low-pressure pampiniform veins choke first (~180 deg), driving intense swelling inside the rigid tunica albuginea before arterial flow collapses completely (>=360 deg).',
      dailyTip: 'Never wait until morning out of embarrassment for sudden one-sided scrotal pain—every hour past 6 hours sharply reduces salvage.',
    },
  },
  {
    id: 'prehn-sign-doppler',
    organ: 'pelvis_male',
    keywords: [
      'prehn',
      '托举',
      '托起不缓解',
      '彩超',
      'doppler',
      '彩色多普勒',
      '血流信号',
      '附睾炎',
      'epididymitis',
    ],
    zh: {
      term: '阴囊彩超（Color Doppler）与“托起不缓解”鉴别',
      shortAnswer: '普通附睾炎多伴发热尿痛、血供反增、托高阴囊略缓；睾丸扭转突发剧痛、托起不缓解（Prehn 征阴性），急诊阴囊彩超可见睾丸血流明显减少或完全消失。',
      mechanism:
        '发炎是血管扩张充血，托起减轻精索牵拉会稍舒服；扭转是机械绞窄断流，托起反而可能加重精索张力。彩色多普勒无创、几分钟出结果，是急诊首选检查。',
      dailyTip: '切勿凭肉眼或症状自行当成“发炎”吃消炎药或热敷，只有急诊彩超看到明确正常血流才能放心排除扭转。',
    },
    en: {
      term: 'Scrotal Color Doppler & Prehn Sign Distinction',
      shortAnswer: 'Unlike epididymitis (increased blood flow, often eased slightly by elevation), testicular torsion causes abrupt unrelieved pain with absent or severely reduced arterial flow on Doppler ultrasound.',
      mechanism:
        'Mechanical strangulation cuts perfusion regardless of elevation; rapid bedside color Doppler detects the absent intratesticular signal within minutes without radiation.',
      dailyTip: 'Never self-treat sudden scrotal pain as infection with heat or antibiotics—urgent color Doppler is the fastest, safest way to rule out torsion.',
    },
  },
  {
    id: 'pampiniform-venous-first',
    organ: 'pelvis_male',
    keywords: [
      '蔓状静脉丛',
      'pampiniform',
      '静脉先闭塞',
      '白膜',
      'tunica albuginea',
      '淤血水肿',
      '横位睾丸',
    ],
    zh: {
      term: '蔓状静脉丛先闭塞与白膜筋膜室效应',
      shortAnswer: '精索初拧 180° 时，薄壁低压静脉最先被勒扁，动脉血仍勉强泵入却回不去，导致坚韧白膜内像充气爆表的轮胎一样剧烈胀痛与淤血。',
      mechanism:
        '睾丸外覆致密无弹性的白膜，静脉回流受阻引发的组织液渗出迅速推高内部压力，进一步反压微动脉，加速全睾丸缺血紫绀与上提横位。',
      dailyTip: '早期（180°–270°）疼痛往往已经非常剧烈甚至伴恶心呕吐，这正是白膜高压发出的黄金抢救信号！',
    },
    en: {
      term: 'Pampiniform Venous-First Occlusion & Tunica Albuginea Pressure',
      shortAnswer: 'At ~180 deg twist, thin low-pressure veins collapse first while arterial inflow briefly continues—trapping blood inside the rigid tunica albuginea and causing intense swelling and pain.',
      mechanism:
        'Intratesticular compartment pressure climbs rapidly, choking microcirculation even before full 360–540 deg arterial strangulation completes.',
      dailyTip: 'Severe sudden pain with nausea or a high-riding testis is an early compartment alarm—seek emergency care immediately.',
    },
  },

  // ===================== PELVIS FEMALE (CORPUS LUTEUM RUPTURE) =====================
  {
    id: 'corpus-luteum-neoangiogenesis',
    organ: 'pelvis_female',
    keywords: [
      '黄体',
      'corpus luteum',
      '黄体期',
      'luteal',
      '毛细血管',
      '经前期',
      '排卵后',
      '黄体破裂',
    ],
    zh: {
      term: '排卵后黄体与脆弱新生毛细血管网',
      shortAnswer: '排卵后卵泡壁塌陷形成富含黄体素的“黄体”（周期第 18–26 天最饱满），其囊壁布满极度丰富且缺乏弹力肌层的新生毛细血管。',
      mechanism:
        '正常黄体在月经来潮前会自然萎缩；但在经前充血高峰期，一旦遭遇剧烈运动、腹部撞击、用力排便或同房等腹压骤升，薄壁血管瞬间撕裂便会引发持续腹腔内出血。',
      dailyTip: '月经来潮前 7–10 天属于黄体充血高峰窗，应尽量避免腹部猛烈撞击或过度剧烈的核心爆发冲击，出现突发单侧下腹剧痛绝不硬扛。',
    },
    en: {
      term: 'Corpus Luteum & Fragile Neo-Angiogenic Capillaries',
      shortAnswer: 'After ovulation (peaking cycle days 18–26), the ruptured follicle turns into a hormone-producing corpus luteum packed with dense, thin-walled new capillaries.',
      mechanism:
        'Because these newly sprouted vessels lack sturdy muscular walls, sudden intra-abdominal pressure surges or pelvic impact can tear the luteal capsule and trigger continuous internal bleeding.',
      dailyTip: 'In the 7–10 days before a period, watch out for sudden one-sided lower-abdominal tearing pain after strenuous exercise or impact—never dismiss it as routine cramps.',
    },
  },
  {
    id: 'pouch-of-douglas-tenesmus',
    organ: 'pelvis_female',
    keywords: [
      '道格拉斯窝',
      '直肠子宫陷凹',
      'pouch of douglas',
      'rectouterine',
      '肛门坠胀',
      'tenesmus',
      '腹腔内出血',
      'hemoperitoneum',
      '盆腔积液',
    ],
    zh: {
      term: '直肠子宫陷凹（道格拉斯窝）积血与“肛门坠胀感”',
      shortAnswer: '直肠子宫陷凹是女性站立或半卧时腹盆腔的最低凹槽；黄体破裂的游离血液受重力汇集于此，直接刺激直肠前壁引发强烈的“想解大便却解不出”坠胀感。',
      mechanism:
        '腹腔内出血最初被腹壁遮挡肉眼看不见（不像外伤流血），但积血超过 200–400 mL 就会产生腹膜刺激征与直肠压迫坠胀，急诊超声可第一时间扫出清晰的液性暗区。',
      dailyTip: '突发下腹剧痛如果同时伴随明显的肛门坠胀、头晕心慌或面色苍白，是腹腔内出血的强烈警报，须立刻平卧送医！',
    },
    en: {
      term: 'Pouch of Douglas Hemoperitoneum & Rectal Fullness',
      shortAnswer: 'The rectouterine pouch (Pouch of Douglas) is the lowest pocket of the female pelvis; free blood from a ruptured luteum pools there against the rectum, creating an urgent bowel-fullness sensation.',
      mechanism:
        'Internal bleeding stays hidden behind the abdominal wall, yet 200–400+ mL of pooled blood irritates the peritoneum and rectum and shows immediately as free fluid on pelvic ultrasound.',
      dailyTip: 'Lower-abdominal tearing pain paired with rectal fullness/pressure or lightheadedness strongly signals internal bleeding—seek emergency ultrasound immediately.',
    },
  },
  {
    id: 'shock-index-occult-bleed',
    organ: 'pelvis_female',
    keywords: [
      '休克指数',
      'shock index',
      '失血性休克',
      'hr/sbp',
      '头晕冷汗',
      '止痛药',
      '布洛芬',
      '掩盖病情',
    ],
    zh: {
      term: '休克指数（SI = 心率 / 收缩压）与“止痛药掩盖陷阱”',
      shortAnswer: '年轻女性血管代偿力强，失血 500–800 mL 时血压仍可能看似正常，但心率已率先飙升（休克指数 >0.9–1.0），表现为头晕、出冷汗与起身眼前发黑。',
      mechanism:
        '自行服用布洛芬等止痛药只会麻痹痛觉神经，既止不住破裂血管的出血，还可能影响血小板功能；一旦代偿崩溃，血压会断崖下跌进入危险失血性休克。',
      dailyTip: '突发单侧下腹撕裂痛绝不先吃止痛药睡觉，也不热敷小腹——保持平卧安静，第一时间急诊超声并监测血压心率。',
    },
    en: {
      term: 'Shock Index (HR / SBP) & the Painkiller Masking Trap',
      shortAnswer: 'Healthy young adults compensate for 500–800 mL of hidden blood loss by racing their heart rate before blood pressure falls—pushing Shock Index above 0.9–1.0 with dizziness and cold sweats.',
      mechanism:
        'Self-medicating with NSAIDs masks pain while intraperitoneal bleeding continues unchecked (and NSAIDs mildly impair platelet aggregation), risking abrupt hemodynamic collapse.',
      dailyTip: 'Never take painkillers or apply heat to sudden severe one-sided lower-abdominal pain—lie flat and get urgent emergency assessment.',
    },
  },
  {
    id: 'ectopic-pregnancy-ruleout',
    organ: 'pelvis_female',
    keywords: [
      '异位妊娠',
      '宫外孕',
      'ectopic',
      'hcg',
      '妊娠试验',
      '急诊超声',
      '育龄',
    ],
    zh: {
      term: '育龄女性腹痛“急诊超声 + hCG”双排查底线',
      shortAnswer: '黄体破裂与致命的异位妊娠（宫外孕）破裂在突发腹痛、肛门坠胀和盆腔积血上几乎一模一样，必须第一时间联合盆腔超声与血/尿 hCG 鉴别。',
      mechanism:
        '输卵管妊娠破裂的出血速度往往更为凶猛，且部分患者误把不规则少量出血当成“正常月经”。几分钟即可出结果的 hCG 检测是急诊避免漏诊宫外孕的生命保险锁。',
      dailyTip: '无论是否自认为有怀孕可能，育龄期女性突发下腹剧痛就诊时都应坦诚配合急诊超声与 hCG 检查，保障精准抢救。',
    },
    en: {
      term: 'Urgent Pelvic Ultrasound + hCG Rule-Out for Ectopic Pregnancy',
      shortAnswer: 'Ruptured ectopic pregnancy and corpus luteum rupture share nearly identical tearing pain, rectal fullness, and pelvic free fluid—requiring both urgent ultrasound and hCG testing.',
      mechanism:
        'Tubal ectopic rupture can cause catastrophic hemorrhage, even when prior light spotting was mistaken for a menstrual period. Rapid hCG reliably separates the two within minutes.',
      dailyTip: 'Always welcome a rapid hCG test alongside emergency pelvic ultrasound for acute reproductive-age lower-abdominal pain.',
    },
  },

  // ===================== THYROID (FOLLICLE & HPT TSH FEEDBACK) =====================
  {
    id: 'thyroid-hpt-inverse-tsh',
    organ: 'thyroid',
    keywords: [
      'tsh',
      '促甲状腺激素',
      '负反馈',
      'hpt',
      '下丘脑-垂体',
      '反向调节',
      '司令部催促声',
      '对数负反馈',
      'negative feedback',
      'pituitary',
      '体检单',
    ],
    zh: {
      term: '垂体 TSH 与 HPT 轴对数负反馈（反向调节规律）',
      shortAnswer: 'TSH 是腺垂体发给甲状腺的“催促声”，与血液中甲状腺激素（FT4/FT3）永远呈反向变化：甲减 FT4↓ 时 TSH 反向飙高，甲亢 FT4↑ 时 TSH 被压到接近 0。',
      mechanism:
        '垂体对血液游离 FT4 极其敏感，遵循 log₁₀(TSH) ≈ a − b·FT4 对数-线性负反馈：FT4 只要微小下降，TSH 就会成倍飙升；FT4 升高则迅速把垂体“捂嘴噤声”。因此 TSH 往往是最灵敏的早期甲功哨兵。',
      dailyTip: '读体检单牢记“反向口诀”：TSH 箭头向上（↑）多为甲减，TSH 箭头向下（↓ 甚至 <0.01）多为甲亢，切莫看反！',
    },
    en: {
      term: 'Pituitary TSH & HPT Log-Linear Negative Feedback',
      shortAnswer: 'TSH is the pituitary’s urging command to the thyroid and moves opposite to circulating FT4: low FT4 (hypothyroidism) spikes TSH sky-high, while high FT4 (hyperthyroidism) suppresses TSH near zero.',
      mechanism:
        'Because log₁₀(TSH) varies inversely with FT4, small drops in thyroid output multiply TSH dramatically, making TSH the earliest and most sensitive screening marker on a thyroid panel.',
      dailyTip: 'Never read TSH backward: HIGH TSH generally signals hypothyroidism, whereas SUPPRESSED (~0) TSH signals hyperthyroidism.',
    },
  },
  {
    id: 'thyroid-t3-t4-metabolic-throttle',
    organ: 'thyroid',
    keywords: [
      't3',
      't4',
      'ft3',
      'ft4',
      '甲状腺激素',
      '代谢油门',
      '基础代谢率',
      'bmr',
      '产热',
      'β1',
      'beta-1',
      '交感',
      'metabolic throttle',
    ],
    zh: {
      term: '甲状腺激素（T3/T4）与全身代谢油门',
      shortAnswer: '甲状腺分泌的 T4 在外周组织转化为高活性 T3，直接进入细胞核加速线粒体产热和 Na⁺/K⁺ 泵耗能，同时上调心肌 β₁ 受体密度，掌控产热、心率与交感兴奋度。',
      mechanism:
        'T3 过高让细胞长期高转速空转（怕热多汗、消瘦、心悸手抖、暴躁失眠）；T3 不足则全身降速进入低电量模式（怕冷、嗜睡抑郁、浮肿变胖、反应变慢）。',
      dailyTip: '长期不明原因的情绪剧变、消瘦或嗜睡发胖，别一味自责“性格差/太懒”，一管甲功五项就能排除代谢油门故障。',
    },
    en: {
      term: 'Thyroid Hormones (T3/T4) & Systemic Metabolic Throttle',
      shortAnswer: 'T4 converts peripherally into potent T3, entering cell nuclei to boost mitochondrial heat and Na⁺/K⁺-ATPase burn (BMR) while upregulating cardiac β₁ adrenergic receptors.',
      mechanism:
        'Excess T3 drives heat intolerance, weight loss, tremors, tachycardia, and irritability; deficient T3 slows metabolism into coldness, fatigue, puffiness, and low mood.',
      dailyTip: 'Persistent unexplained mood shifts, tremor, or sluggish weight gain merit a quick thyroid blood panel rather than self-blame.',
    },
  },
  {
    id: 'thyroid-follicle-colloid-iodine',
    organ: 'thyroid',
    keywords: [
      '滤泡',
      '胶质',
      'colloid',
      '甲状腺球蛋白',
      'thyroglobulin',
      '摄碘',
      '缺碘',
      '大脖子病',
      'goiter',
      '加碘盐',
      'follicle',
      'iodine',
    ],
    zh: {
      term: '甲状腺滤泡、胶质腔（Colloid）与碘原料',
      shortAnswer: '甲状腺由数百万个微球滤泡组成：单层滤泡上皮细胞主动泵入饮食中的碘，合成甲状腺球蛋白储存在中央琥珀色胶质腔中，足够缓冲 2–3 个月用量。',
      mechanism:
        '若长期严重缺碘，滤泡造不出足够 T4，血中 FT4 下降触发垂体疯狂分泌 TSH，持续刺激滤泡上皮增生肥大，形成肉眼可见的颈前弥漫性肿大（地方性甲状腺肿/大脖子病）。',
      dailyTip: '健康成人使用正规加碘盐即可稳稳满足每日约 120–150 μg 需求；确诊甲亢者则需遵医嘱改为无碘盐、减少海带紫菜等高碘摄入。',
    },
    en: {
      term: 'Thyroid Follicle, Colloid Lumen & Dietary Iodine',
      shortAnswer: 'Microscopic epithelial rings trap blood iodide to synthesize thyroglobulin stored in golden colloid lumens—holding a 2–3 month hormone reserve.',
      mechanism:
        'Chronic iodine shortage starves T4 production, spiking TSH which drives compensatory follicular hyperplasia and visible neck enlargement (endemic goiter).',
      dailyTip: 'Standard iodized salt comfortably meets healthy adult needs (~150 μg/day), whereas active hyperthyroidism requires limiting high-iodine foods per medical advice.',
    },
  },
  {
    id: 'thyroid-panel-five-items',
    organ: 'thyroid',
    keywords: [
      '甲功五项',
      '甲功',
      'tpoab',
      'trab',
      '桥本',
      'graves',
      '优甲乐',
      '左甲状腺素',
      'thyroid panel',
      'hashimoto',
      'levothyroxine',
    ],
    zh: {
      term: '甲功五项（TSH / FT3 / FT4 / TT3 / TT4）与自身抗体',
      shortAnswer: '排查甲亢或甲减最经典、高性价比的静脉抽血组合，看清外周激素水平（FT3/FT4）与垂体司令部指令（TSH）是否匹配。',
      mechanism:
        '加查 TPOAb/TgAb 有助识别最常见的甲减病因——桥本氏自身免疫性甲状腺炎；加查 TRAb（促甲状腺激素受体抗体）则是锁定 Graves 病甲亢的核心证据。',
      dailyTip: '查甲功前一天尽量避免熬夜饮酒与剧烈波动；已在服左甲状腺素者复查时需与医生确认抽血前是否照常服药。',
    },
    en: {
      term: 'Thyroid Blood Panel (TSH, FT3, FT4) & Autoantibodies',
      shortAnswer: 'A simple, inexpensive blood test pairing pituitary TSH with circulating free T3/T4 to pinpoint hypothyroidism or hyperthyroidism accurately.',
      mechanism:
        'Adding TPOAb helps diagnose Hashimoto autoimmune thyroiditis (leading cause of hypothyroidism), while TRAb confirms Graves disease (autoantibodies mimicking TSH).',
      dailyTip: 'If unexplained fatigue, depression-like lethargy, tremors, or sudden weight swings persist, ask your doctor for a routine thyroid panel.',
    },
  },
  {
    id: 'thyroid-storm-emergency',
    organ: 'thyroid',
    keywords: [
      '甲状腺危象',
      '甲亢危象',
      'thyroid storm',
      '阿司匹林',
      'aspirin',
      '黏液性水肿昏迷',
      'myxedema',
      '房颤',
      '高热',
    ],
    zh: {
      term: '甲状腺危象（Thyroid Storm）与阿司匹林禁忌',
      shortAnswer: '重度未控甲亢叠加感染、手术或擅自停药引发的致死性代谢风暴：高热 >39°C、心率 >140 次/分或房颤、大汗呕吐、烦躁谵妄，属最高级内分泌急诊。',
      mechanism:
        '巨量游离 T3 与儿茶酚胺共振导致高热循环衰竭。特别注意：严禁用阿司匹林退烧，因为水杨酸会把血浆转运蛋白上结合的 T4/T3 置换出来，瞬间推高游离活性激素让危象雪上加霜！',
      dailyTip: '甲亢患者务必规律服药、绝不擅自骤停；若突发高热、心跳过速或意识模糊，立刻急诊抢救，严禁自行吃阿司匹林。',
    },
    en: {
      term: 'Thyroid Storm Emergency & Aspirin Contraindication',
      shortAnswer: 'A life-threatening hypermetabolic crisis triggered when uncontrolled hyperthyroidism collides with infection, surgery, or abrupt drug stoppage—causing fever >39°C, HR >140 bpm/AFib, and delirium.',
      mechanism:
        'Avoid aspirin for fever control: salicylates displace thyroid hormones from plasma binding proteins, acutely spiking free active T3/T4 and worsening the storm.',
      dailyTip: 'Never abruptly stop antithyroid drugs, and seek immediate emergency hospital care for high fever, racing pulse >140 bpm, or confusion.',
    },
  },

  // ===================== TUMOR (CARCINOGENESIS, BASEMENT MEMBRANE & SCREENING) =====================
  {
    id: 'tumor-basement-membrane',
    organ: 'tumor',
    keywords: [
      '基底膜',
      '原位癌',
      '浸润癌',
      '良性',
      '恶性',
      'basement membrane',
      'carcinoma in situ',
      'cis',
      'invasive',
      'iv型胶原',
    ],
    zh: {
      term: '基底膜（Basement Membrane）与原位癌 / 浸润癌分界',
      shortAnswer: '铺在上皮细胞层与下方结缔组织/血管之间的致密薄带（富含 IV 型胶原），是病理学判定“原位癌（0 期）”与“浸润性恶性肿瘤”的核心防线。',
      mechanism:
        '上皮层本身没有血管。只要异常增生的癌细胞还老老实实待在基底膜上方（原位癌），就没有通道进入血管和淋巴管发生远端转移，完整手术/内镜切除后接近临床治愈；一旦分泌蛋白酶（MMP）溶解基底膜向下浸润，即正式跨入侵袭与转移高危区。',
      dailyTip: '防癌早筛的核心目标不是“永不长息肉或结节”，而是把病变拦截在基底膜完整或早期局灶阶段。',
    },
    en: {
      term: 'Basement Membrane & Carcinoma in Situ vs. Invasive Cancer',
      shortAnswer: 'A dense type-IV collagen boundary separating avascular epithelium above from vascularized stroma below—the defining histological dividing line between Stage 0 in-situ lesions and invasive malignancy.',
      mechanism:
        'Because epithelial layers lack blood vessels, abnormal cells confined above an intact basement membrane (carcinoma in situ) cannot access systemic circulation for distant metastasis; complete excision yields near-100% cure rates. Breaching this barrier unlocks stromal invasion and metastasis.',
      dailyTip: 'Effective cancer screening aims to intercept precancerous polyps or Stage 0/I lesions before the basement membrane is breached.',
    },
  },
  {
    id: 'tumor-p53-guardian',
    organ: 'tumor',
    keywords: [
      'p53',
      '抑癌基因',
      '原癌基因',
      '凋亡',
      '细胞周期',
      '刹车',
      '突变',
      'tumor suppressor',
      'apoptosis',
      'mutation',
    ],
    zh: {
      term: '抑癌基因 p53（基因组卫士）与细胞周期刹车',
      shortAnswer: '人体细胞内最关键的“质检员与刹车片”：当 DNA 复制出错受损时，p53 会立刻叫停分裂进行修复；若损坏无法挽回，则果断启动程序性凋亡（细胞自毁）。',
      mechanism:
        '癌变并非一次突变瞬间发生，而是长期暴露（吸烟、慢性炎症、病毒持续感染、年龄累积）导致“油门（原癌基因）”卡死且“刹车（p53 等抑癌基因）”双双失灵的多年多步累积结果。失去刹车后，细胞核增大深染、无序堆叠（丧失接触抑制）。',
      dailyTip: '戒烟限酒、接种 HPV/乙肝疫苗、根除幽门螺杆菌、控制慢性炎症，本质上就是减少 DNA 反复受损与突变累积速度。',
    },
    en: {
      term: 'p53 Tumor Suppressor ("Guardian of the Genome")',
      shortAnswer: 'A master cellular brake that halts cell division when DNA is damaged—giving enzymes time to repair errors or triggering programmed cell death (apoptosis) if damage is irreparable.',
      mechanism:
        'Carcinogenesis is a multi-step accumulation over years: sustained insults (smoking, chronic inflammation, persistent viruses) eventually activate oncogene accelerators while disabling tumor-suppressor brakes like p53, causing enlarged hyperchromatic nuclei and uncontrolled piling.',
      dailyTip: 'Quitting smoking, HPV/HBV vaccination, and treating chronic infections directly slow DNA mutation accumulation at the source.',
    },
  },
  {
    id: 'tumor-mmp-vegf-metastasis',
    organ: 'tumor',
    keywords: [
      'mmp',
      '基质金属蛋白酶',
      'vegf',
      '新生血管',
      '血管生成',
      '转移',
      'angiogenesis',
      'metastasis',
      'intravasation',
    ],
    zh: {
      term: 'MMP 破膜蛋白酶、VEGF 血管劫持与远端转移',
      shortAnswer: '晚期癌难治的物理三连击：先分泌 MMP 溶解基底膜往下钻，再释放 VEGF 诱骗毛细血管长出新分支抢夺营养，最后借血管/淋巴管随血流播散至远端器官。',
      mechanism:
        '肿瘤长到约 1–2 mm 以上中心就会缺氧，此时癌细胞大量分泌血管内皮生长因子（VEGF），迫使周围正常血管向肿瘤长出歪扭、渗漏的新生血管网——既提供源源不断的养分，又为癌细胞钻入血管（血行转移）和淋巴管打开“高速公路”。',
      dailyTip: '正是因为突破基底膜并接通血管后转移风险陡升，各类肿瘤晚期五年生存率才远低于原位/早期阶段。',
    },
    en: {
      term: 'MMP Proteases, VEGF Neo-Angiogenesis & Metastasis',
      shortAnswer: 'The lethal triad driving advanced cancer: MMP enzymes dissolve the basement membrane, VEGF hijacks host capillaries to feed tumor growth, and leaky neo-vessels open blood/lymphatic highways for distant spread.',
      mechanism:
        'Beyond ~1–2 mm, oxygen diffusion limits tumor size. Hypoxic tumor cells secrete VEGF to sprout tortuous, permeable vessels that simultaneously deliver nutrients and allow invasive tumor cells to intravasate into circulation.',
      dailyTip: 'Once vascular access and distant metastasis begin, local surgery alone cannot eradicate disseminated cells—explaining the sharp survival gap between early and late stages.',
    },
  },
  {
    id: 'tumor-pdl1-immune-escape',
    organ: 'tumor',
    keywords: [
      'pd-l1',
      'pd-1',
      'pdl1',
      '免疫逃逸',
      't细胞',
      '免疫检查点',
      '免疫治疗',
      'immune escape',
      'checkpoint',
      'cd8',
    ],
    zh: {
      term: 'PD-L1“免疫免检牌”与 T 细胞免疫逃逸',
      shortAnswer: '人体每天都在产生零星突变细胞，平时靠巡逻 CD8+ T 细胞及时清除；狡猾的癌细胞会在表面高表达 PD-L1 蛋白，与 T 细胞的 PD-1 刹车受体握手伪装成“自己人免检”。',
      mechanism:
        'PD-1/PD-L1 本是正常组织防止免疫系统误伤自己的“通行证”。癌细胞盗用这张通行证后，巡逻 T 细胞就会被催眠耗竭、停止杀伤。现代免疫检查点抑制剂（PD-1/PD-L1 单抗）正是通过撕掉这张伪装通行证，重新唤醒人体自身 T 细胞围剿肿瘤。',
      dailyTip: '免疫治疗虽为部分晚期肿瘤带来突破，但远不如在早期通过科学筛查完整切除来得稳妥、低成本且创伤小。',
    },
    en: {
      term: 'PD-L1 Checkpoint Camouflage & T-Cell Immune Escape',
      shortAnswer: 'Patrolling CD8+ T cells routinely eliminate aberrant cells, but advanced tumors overexpress surface PD-L1 to engage T-cell PD-1 brakes—issuing a fake "self / do-not-attack" pass.',
      mechanism:
        'Normal tissues use PD-L1 to prevent autoimmunity. By hijacking this checkpoint, tumor cells induce T-cell exhaustion. Modern PD-1/PD-L1 checkpoint inhibitors work by blocking this handshake and reawakening anti-tumor immunity.',
      dailyTip: 'While immunotherapy is a major advance, intercepting early localized lesions via guideline-based screening remains far simpler and more curative.',
    },
  },
  {
    id: 'tumor-nodule-vs-cancer',
    organ: 'tumor',
    keywords: [
      '肺结节',
      '甲状腺结节',
      '息肉',
      '结节',
      '磨玻璃',
      'nodule',
      'polyp',
      'thyroid nodule',
      'lung nodule',
    ],
    zh: {
      term: '体检结节 / 息肉 ≠ 癌症（分层随访原则）',
      shortAnswer: '肺结节、甲状腺结节、乳腺结节和胃肠息肉本质上只是影像或内镜看到的“小团块/小隆起”描述词，90% 以上属良性炎症、瘢痕、囊肿或惰性病变，绝不等同于癌。',
      mechanism:
        '高分辨率超声和薄层 CT 的普及让微小结节检出率大幅上升。医生会依据大小、边界、钙化/实性成分、TI-RADS/BI-RADS 分级与动态倍增速度分层处理：低危结节只需规范随访，仅高危可疑病灶才需穿刺活检或微创干预。',
      dailyTip: '看到报告写“结节”先别崩溃，更别轻信“散结神药”；带原片找对应专科按指南决定复查周期即可。',
    },
    en: {
      term: 'Incidental Nodules & Polyps Are NOT Automatically Cancer',
      shortAnswer: 'Terms like lung nodule, thyroid nodule, or polyp simply describe a small localized spot on imaging or endoscopy—over 90% are benign scars, cysts, or inflammatory tissue.',
      mechanism:
        'High-resolution ultrasound and thin-slice CT detect tiny benign lesions frequently. Clinicians stratify risk using size, morphology, standardized grading (e.g., TI-RADS/BI-RADS), and interval growth—reserving biopsy or surgery for genuinely suspicious lesions.',
      dailyTip: 'Never panic over a small benign-appearing nodule or buy unproven "nodule-dissolving" pills—follow structured specialist surveillance.',
    },
  },
  {
    id: 'tumor-markers-vs-screening',
    organ: 'tumor',
    keywords: [
      '肿瘤标志物',
      '早筛',
      '低剂量ct',
      'ldct',
      '胃肠镜',
      'hpv',
      'tct',
      'afp',
      'cea',
      '钼靶',
      'tumor marker',
      'screening',
      'colonoscopy',
    ],
    zh: {
      term: '肿瘤标志物局限与分人群早筛金标准',
      shortAnswer: '不存在“抽一管肿瘤标志物查遍全身癌”的捷径！大多数血液肿瘤标志物在早期癌里正常（易漏诊），而在良性炎症、吸烟、熬夜时却会虚高（徒增恐慌）。',
      mechanism:
        '真正能降低癌症死亡率的早筛必须针对特定器官与高危年龄/人群：如 45–50+ 重度吸烟/高危人群行低剂量胸部 CT（LDCT）；40–45+ 或家族史人群行胃肠镜；适龄女性行宫颈 HPV+TCT 与乳腺超声/钼靶；乙肝/肝硬化高危人群每 6 个月行肝脏超声+AFP。',
      dailyTip: '年轻健康、无家族史与高危暴露人群无需盲目做昂贵 PET-CT 或全套肿瘤标志物；把钱花在适龄高危金标准项目上。',
    },
    en: {
      term: 'Tumor Marker Myths vs. Risk-Stratified Gold-Standard Screening',
      shortAnswer: 'No single tube of blood tumor markers can reliably screen the whole body for early cancer—markers frequently miss early tumors (false negatives) and spike from benign inflammation (false positives).',
      mechanism:
        'Proven mortality-reducing screening targets specific organs and eligible risk groups: LDCT for older heavy smokers/high-risk adults (45–50+), endoscopy for 40–45+ or family history, cervical HPV+TCT, age-appropriate breast imaging, and 6-month liver ultrasound + AFP strictly for chronic HBV/cirrhosis.',
      dailyTip: 'Healthy young adults without risk factors should avoid wasteful whole-body PET-CT or shotgun tumor-marker panels.',
    },
  },

  // ===================== PANCREAS (ISLET BETA CELLS & ACUTE PANCREATITIS) =====================
  {
    id: 'pancreas-islet-beta-insulin',
    organ: 'pancreas',
    keywords: [
      '胰岛',
      '胰岛β细胞',
      'β细胞',
      '胰岛素',
      '开锁钥匙',
      'GLUT4',
      'islet',
      'beta cell',
      'insulin',
      'langerhans',
    ],
    zh: {
      term: '胰岛 β 细胞与胰岛素“开锁钥匙”（GLUT4）',
      shortAnswer: '散落在胰腺实质内仅占 2% 体积的 Langerhans 胰岛是全身血糖总控台；其中 β 细胞分泌的胰岛素就像“开锁钥匙”，打开肌肉与肝脏细胞的 GLUT4 通道让葡萄糖进入供能或储存。',
      mechanism:
        '进食后血糖升高触发 β 细胞钙离子内流并释放胰岛素，胰岛素结合外周靶细胞受体后，把细胞内储存的 GLUT4 葡萄糖转运体推向细胞膜表面，血液中的葡萄糖才能顺利入胞，防止高血糖毒害血管与神经。',
      dailyTip: '肌肉是全身最大的血糖“海绵仓库”：保持基础肌肉量与餐后轻活动，能显著减轻胰岛 β 细胞的分泌压力。',
    },
    en: {
      term: 'Islet Beta Cells & Insulin "Key" (GLUT4)',
      shortAnswer: 'Although Islets of Langerhans make up only ~2% of pancreatic mass, their beta cells secrete insulin—the molecular key that opens GLUT4 glucose doors on skeletal muscle and liver cells.',
      mechanism:
        'Rising blood glucose triggers beta-cell exocytosis of insulin, which binds peripheral receptors and translocates GLUT4 transporters to the cell membrane so glucose clears safely from blood into cells.',
      dailyTip: 'Skeletal muscle is your largest glucose sink—preserving muscle mass and taking brief post-meal walks drastically eases beta-cell workload.',
    },
  },
  {
    id: 'pancreas-glucose-rollercoaster',
    organ: 'pancreas',
    keywords: [
      '血糖过山车',
      '高GI',
      '精制碳水',
      '反应性低血糖',
      '餐后困倦',
      '晕碳',
      'glycemic',
      'rollercoaster',
      'reactive hypoglycemia',
      'food coma',
    ],
    zh: {
      term: '高 GI 血糖过山车与反应性低血糖（晕碳）',
      shortAnswer: '空腹猛灌含糖饮料或纯精白米面时，血糖 45 分钟垂直冲顶，迫使 β 细胞“超调”狂喷胰岛素，结果 2–3 小时后把血糖砸穿至 <3.9 mmol/L，引发餐后嗜睡、心慌手抖与更猛烈的吃甜渴望。',
      mechanism:
        '精制高 GI 碳水缺乏膳食纤维与蛋白缓冲，迅速排空进入小肠吸收入血；胰岛素脉冲滞后且过量，峰值过后仍在猛烈拉低血糖，导致大脑短时能量断档（餐后犯困）和肾上腺素反跳（心慌出虚汗）。',
      dailyTip: '最简单的削峰习惯：同一顿饭改为“先吃蔬菜 → 再吃蛋肉豆制品 → 最后吃主食”，餐后血糖峰值就能明显变平缓。',
    },
    en: {
      term: 'High-GI Glucose Rollercoaster & Reactive Hypoglycemia',
      shortAnswer: 'Refined high-GI carbs spike blood sugar steeply within 45 minutes, provoking an insulin overshoot that crashes glucose below 3.9 mmol/L 2–3 hours later—causing drowsiness, shakiness, and sugar cravings.',
      mechanism:
        'Without fiber or protein slowing gastric emptying, rapid glucose influx drives exaggerated insulin release whose lingering action pulls blood sugar below baseline.',
      dailyTip: 'Simple peak-flattening habit: eat fibrous vegetables first, protein/healthy fats second, and starchy carbs last.',
    },
  },
  {
    id: 'pancreas-insulin-resistance',
    organ: 'pancreas',
    keywords: [
      '胰岛素抵抗',
      'HOMA-IR',
      '锁芯生锈',
      '餐后散步',
      '糖尿病前期',
      'insulin resistance',
      'prediabetes',
      'post-meal walk',
    ],
    zh: {
      term: '胰岛素抵抗与餐后散步 15 分钟',
      shortAnswer: '长期高糖高脂、久坐与内脏脂肪堆积会让肌/肝细胞表面的胰岛素受体“锁芯生锈”——β 细胞拼命多配 2–3 倍钥匙（高胰岛素血症）依然打不开门，最终 β 细胞过劳衰竭迈向 2 型糖尿病。',
      mechanism:
        '餐后 15–30 分钟内进行 15 分钟中等步速散步，骨骼肌收缩可通过不依赖胰岛素的 AMPK 通路直接将 GLUT4 推上细胞膜，把餐后血糖峰直接“削平一截”，让过劳的 β 细胞喘口气。',
      dailyTip: '别等空腹血糖超标才警惕：腰围增粗、餐后极度犯困、体检甘油三酯偏高或黑棘皮，都是早期胰岛素抵抗信号。',
    },
    en: {
      term: 'Insulin Resistance & the 15-Minute Post-Meal Walk',
      shortAnswer: 'Chronic glycemic surges, sitting, and visceral fat "rust" insulin receptors so beta cells must pump 2–3× more insulin just to keep glucose down—eventually exhausting the islets.',
      mechanism:
        'A 15-minute walk after eating activates contraction-driven AMPK signaling, bringing GLUT4 to muscle membranes independent of insulin and cleanly blunting the glucose spike.',
      dailyTip: 'Early resistance often hides behind normal fasting glucose—watch for post-meal crashes, rising waist circumference, or high triglycerides.',
    },
  },
  {
    id: 'pancreas-vater-ampulla-autodigestion',
    organ: 'pancreas',
    keywords: [
      'Vater壶腹',
      '壶腹',
      'Oddi括约肌',
      '主胰管',
      '酶原',
      '自我消化',
      '腺泡',
      'vater',
      'ampulla',
      'oddi',
      'wirsung',
      'trypsinogen',
      'autodigestion',
    ],
    zh: {
      term: 'Vater 壶腹、酶原保险锁与胰腺“自我消化”',
      shortAnswer: '胰腺 98% 是制造强效蛋白酶/脂肪酶的外分泌腺泡，平时全部处于“未激活酶原保险态”，经主胰管（Wirsung 管）与胆总管共用的 Vater 壶腹排入十二指肠才安全解锁。',
      mechanism:
        '暴饮暴食叠加高脂油腻与烈酒时，一方面胆囊收缩素（CCK）令胰液暴增，另一方面烈酒诱发 Oddi 括约肌痉挛或微小胆石嵌顿堵死 Vater 壶腹。胰管高压返流冲破保险，胰蛋白酶原在胰腺内部提前激活并级联引爆脂肪酶/弹性蛋白酶，直接“消化自己”导致组织坏死！',
      dailyTip: '胆结石人群与高甘油三酯人群是暴食型急性胰腺炎最高危群体，节日聚餐务必严控大油大酒。',
    },
    en: {
      term: 'Ampulla of Vater, Zymogen Safety Lock & Autodigestion',
      shortAnswer: '98% of the pancreas consists of exocrine acini making potent digestive enzymes stored as inactive zymogens, safely unlocked only after exiting the Ampulla of Vater into the duodenum.',
      mechanism:
        'Binge high-fat meals plus alcohol surge pancreatic secretion while causing Sphincter of Oddi spasm or gallstone impaction at the shared biliary-pancreatic outlet. Intraductal hypertension prematurely activates trypsin inside the gland, triggering necrotic self-digestion.',
      dailyTip: 'People with gallstones or high triglycerides face the highest risk—avoid heavy greasy feasts combined with binge drinking.',
    },
  },
  {
    id: 'pancreas-acute-pancreatitis-er',
    organ: 'pancreas',
    keywords: [
      '急性胰腺炎',
      '坏死性胰腺炎',
      '束带状',
      '淀粉酶',
      '脂肪酶',
      '腹部CT',
      '禁食禁水',
      'pancreatitis',
      'lipase',
      'amylase',
      'band-like pain',
    ],
    zh: {
      term: '急性胰腺炎急诊红旗：束带状剧痛、禁食禁水与血清脂肪酶',
      shortAnswer: '大油大酒聚餐后突发持续剧烈中上腹刀割痛、向腰背呈束带状放射且前倾弯腰稍缓，伴反复呕吐：绝不吃止痛药、绝不喝水进食硬扛，立刻急诊查血清淀粉酶/脂肪酶（>3 倍上限）与腹部 CT！',
      mechanism:
        '重症坏死性急性胰腺炎会迅速引发“第三间隙”巨量液体渗漏（低血容量休克）、全身炎症风暴（SIRS）及多器官衰竭；此时哪怕喝几口水都会经迷走/激素反射再次刺激胰液分泌加重自我消化，必须急诊绝对禁食禁水并快速静脉补液监护。',
      dailyTip: '记住两条铁律：中上腹剧痛向后背放射 + 弯腰抱膝稍缓 ＝ 立刻急诊，不吞止痛药、不喝热水硬撑。',
    },
    en: {
      term: 'Acute Pancreatitis ER Red Flags: Band-Like Pain, NPO & Lipase',
      shortAnswer: 'Relentless knife-like epigastric pain radiating like a band to the back after heavy fat/alcohol—slightly eased by leaning forward—demands immediate ER evaluation for serum lipase/amylase (>3× ULN) and abdominal CT.',
      mechanism:
        'Severe necrotizing pancreatitis rapidly triggers massive third-space fluid loss, shock, and multi-organ failure. Even sipping water stimulates pancreatic enzyme secretion, and OTC painkillers mask deterioration.',
      dailyTip: 'Ironclad rule: zero food, zero water, zero self-medicated painkillers—go straight to the ER.',
    },
  },
  // ===================== GALLBLADDER (BILE CONCENTRATION, STONES & COLIC) =====================
  {
    id: 'gb-bile-concentration',
    organ: 'gallbladder',
    keywords: [
      '胆汁浓缩',
      '5-10倍',
      '5–10倍',
      '吸水浓缩',
      '肝脏制造胆汁',
      'bile concentration',
      'hepatic bile',
      'gallbladder mucosa',
    ],
    zh: {
      term: '胆汁浓缩机制（肝脏制造 · 胆囊吸水 5–10 倍）',
      shortAnswer: '胆汁由肝细胞 24 小时持续分泌，胆囊并非“造胆汁工厂”，而是通过黏膜主动泵出 Na⁺ 与水分，将稀薄肝胆汁浓缩 5–10 倍暂存。',
      mechanism:
        '空腹时 Oddi 括约肌关闭，肝胆汁经胆囊管折返入胆囊，黏膜皱襞（蜂窝状绒毛）高效重吸收水分与电解质，使胆汁酸与胆固醇浓度大幅提升，待进食时高效乳化脂肪。',
      dailyTip: '正因胆囊持续吸水浓缩，若长时间空腹不排空，囊内胆汁就会越浓缩越黏稠，埋下析出结石的隐患。',
    },
    en: {
      term: 'Bile Concentration (Liver Secretion · 5–10× Water Reabsorption)',
      shortAnswer: 'Liver hepatocytes continuously manufacture dilute bile; the gallbladder acts as a concentrating reservoir, actively pumping out Na⁺ and water to concentrate bile 5–10×.',
      mechanism:
        'Between meals, a closed Sphincter of Oddi diverts hepatic bile into the gallbladder, where honeycomb mucosal folds reabsorb water and electrolytes while retaining bile salts and cholesterol.',
      dailyTip: 'Because concentration continues throughout fasting, skipping meals for >12–16 hours turns stored bile overly dense and lithogenic.',
    },
  },
  {
    id: 'gb-cck-oddi',
    organ: 'gallbladder',
    keywords: [
      'CCK',
      '胆囊收缩素',
      'Oddi',
      '奥狄括约肌',
      '乳化脂肪',
      'cholecystokinin',
      'sphincter of oddi',
      'emulsification',
    ],
    zh: {
      term: '胆囊收缩素（CCK）与 Oddi 括约肌协同排空',
      shortAnswer: '当含适量油脂的食物进入十二指肠，肠黏膜 I 细胞释放 CCK：一边推动胆囊平滑肌收缩，一边舒张 Oddi 括约肌，让浓缩胆汁精准注入肠道乳化脂肪。',
      mechanism:
        '饮食中的长链脂肪酸和氨基酸是触发 CCK 最强的生理开关。若长期极端零脂节食，CCK 几乎不分泌，胆囊“只进不出”失去规律换水。',
      dailyTip: '健康减脂不必谈油色变：早餐保留一颗鸡蛋、少许坚果或少量烹调油，就足以温和激活 CCK 排空胆囊。',
    },
    en: {
      term: 'Cholecystokinin (CCK) & Sphincter of Oddi Emptying',
      shortAnswer: 'Dietary fat entering the duodenum triggers I-cells to release CCK, which contracts the gallbladder wall while relaxing the Sphincter of Oddi to squirt bile into the gut for fat emulsification.',
      mechanism:
        'Long-chain fatty acids and amino acids are the primary physiological triggers for CCK. Zero-fat diets starve the gallbladder of this signal, causing chronic bile stasis.',
      dailyTip: 'Modest healthy fat at breakfast (e.g., an egg, a few nuts, or a drizzle of olive oil) gently triggers CCK and keeps bile cycling.',
    },
  },
  {
    id: 'gb-csi-cholesterol-stone',
    organ: 'gallbladder',
    keywords: [
      'CSI',
      '胆固醇饱和指数',
      '过饱和',
      '胆固醇结石',
      '胆结石',
      '胆泥',
      '不吃早饭',
      '零脂',
      'cholesterol saturation index',
      'gallstone',
      'supersaturation',
    ],
    zh: {
      term: '胆固醇饱和指数（CSI）与空腹胆固醇结石',
      shortAnswer: '衡量胆固醇在胆汁盐-卵磷脂微胶粒中溶解程度的比值：CSI > 1.0 代表胆汁过饱和，多余胆固醇会析出结晶并逐步滚雪球长成胆结石。',
      mechanism:
        '空腹超过 12–16 小时（如长期不吃早饭）、极端零脂节食或极速暴瘦时，胆囊滞留时间拉长、过度吸水浓缩，微胶粒托不住游离胆固醇，结晶与黏蛋白凝胶聚集便形成泥沙样及块状胆固醇结石。',
      dailyTip: '规律三餐（尤其是吃早饭）与循序渐进减重（每周不超过 0.5–1 kg）是预防胆固醇结石的核心原则。',
    },
    en: {
      term: 'Cholesterol Saturation Index (CSI) & Cholesterol Gallstones',
      shortAnswer: 'Ratio comparing actual bile cholesterol to its micellar solubility limit: once CSI exceeds 1.0 (supersaturation), cholesterol precipitates into crystals that snowball into gallstones.',
      mechanism:
        'Fasting >12–16 hours, zero-fat dieting, or crash weight loss over-concentrates stagnant bile until bile-salt/lecithin micelles can no longer hold cholesterol in solution.',
      dailyTip: 'Regular meals (including breakfast) and gradual weight loss prevent CSI supersaturation and stone nucleation.',
    },
  },
  {
    id: 'gb-biliary-colic-murphy',
    organ: 'gallbladder',
    keywords: [
      '胆绞痛',
      '胆囊颈',
      '嵌顿',
      '卡石',
      'Murphy',
      '墨菲征',
      '哈特曼袋',
      'biliary colic',
      'murphy sign',
      'cystic duct',
      'impaction',
    ],
    zh: {
      term: '餐后胆绞痛、胆囊颈卡石与 Murphy 征',
      shortAnswer: '油腻大餐引发 CCK 猛烈收缩，把结石推进狭窄的胆囊颈/螺旋瓣处死死卡住（嵌顿），腔内压飙升引爆右上腹剧烈绞痛并放射至右肩背。',
      mechanism:
        '胆囊出口被堵后，平滑肌持续强力等长收缩令壁张力急剧上升；若进展为急性胆囊炎，医生按压右侧肋缘下并嘱深吸气时，发炎胆囊触碰手指会引起剧痛屏气，即“Murphy 征阳性”。',
      dailyTip: '已有胆结石者应避免夜间暴饮暴食与高油大餐；发作胆绞痛切忌喝油“排石”或盲目吃止痛药硬扛。',
    },
    en: {
      term: 'Postprandial Biliary Colic, Neck Impaction & Murphy Sign',
      shortAnswer: 'A greasy meal triggers strong CCK contraction that wedges a stone into the narrow cystic duct neck, spiking wall pressure and causing severe RUQ pain radiating to the right shoulder/back.',
      mechanism:
        'When obstruction persists into acute cholecystitis, pressing below the right costal margin during deep inspiration causes sudden painful inspiratory arrest (positive Murphy’s sign).',
      dailyTip: 'People with gallstones should avoid heavy fatty feasts; never attempt oil flushes during colic.',
    },
  },
  {
    id: 'gb-charcot-cholangitis',
    organ: 'gallbladder',
    keywords: [
      'Charcot',
      '夏科三联征',
      'Charcot三联征',
      '化脓性胆管炎',
      '急性胆管炎',
      '高热寒战',
      '黄疸',
      '急诊红旗',
      'cholangitis',
      'charcot triad',
      'jaundice',
    ],
    zh: {
      term: 'Charcot 三联征与急性化脓性胆管炎（急诊红旗）',
      shortAnswer: '“右上腹剧痛 + 高热寒战 + 皮肤/眼白发黄（黄疸）”三大信号同时出现，提示结石梗阻胆道合并严重化脓性感染，必须立即急诊救治。',
      mechanism:
        '胆道高压梗阻使肠道细菌逆行繁殖并冲破胆血屏障进入血液，极易在数小时内恶化为感染性休克与意识模糊（Reynolds 五联征），需急诊抗感染及 ERCP/引流减压。',
      dailyTip: '右上腹痛若持续超过 6 小时，或叠加发烧寒战、尿色深茶、眼白发黄，立刻前往急诊科，绝不拖延过夜。',
    },
    en: {
      term: 'Charcot’s Triad & Acute Suppurative Cholangitis (ER Red Flag)',
      shortAnswer: 'The emergency triad of RUQ abdominal pain + high fever with shaking chills + jaundice (yellow eyes/skin), signaling obstructed, infected bile ducts requiring immediate ER care.',
      mechanism:
        'High biliary pressure forces bacteria into the bloodstream, risking rapid septic shock and mental-status decline (Reynolds’ pentad); urgent IV antibiotics and biliary decompression (ERCP) save lives.',
      dailyTip: 'Seek immediate emergency care if RUQ pain lasts >6 hours or is accompanied by fever, chills, dark tea-colored urine, or yellowing eyes.',
    },
  },

  // ===================== TOOTH (STEPHAN pH, DENTIN FLUID & CARIES PREVENTION) =====================
  {
    id: 'tooth-stephan-ph-curve',
    organ: 'tooth',
    keywords: [
      'stephan',
      'stephan曲线',
      '临界ph',
      '5.5',
      '脱矿',
      '再矿化',
      '牙菌斑',
      '产酸',
      '小口慢抿',
      '奶茶',
      'demineralization',
      'remineralization',
      'critical ph',
    ],
    zh: {
      term: 'Stephan pH 曲线与牙釉质 5.5 临界脱矿线',
      shortAnswer: '进食可发酵糖后，牙菌斑细菌在几分钟内产酸把牙面 pH 压破 5.5 临界线，导致牙釉质羟磷灰石晶体溶出钙磷离子（脱矿）；随后需靠唾液缓冲 30–40 分钟才能拉回安全区启动再矿化。',
      mechanism:
        '普通牙釉质羟磷灰石 Ca₁₀(PO₄)₆(OH)₂ 在 pH < 5.5 时溶解速率大于沉淀速率。如果把含糖饮料/零食放在手边每隔 20 分钟小口慢抿，唾液根本来不及把 pH 拉回 5.5 以上，牙齿全天泡在酸海里无暇修复，毁牙速度远超一次吃完正餐。',
      dailyTip: '甜食甜饮尽量随正餐一次吃完并喝清水漱口，把牙面每天处于 pH < 5.5 的累计“泡酸时间”压到最低。',
    },
    en: {
      term: 'Stephan pH Curve & Enamel Critical pH 5.5',
      shortAnswer: 'Within minutes of sugar intake, plaque bacteria generate acids that drop tooth-surface pH below 5.5, dissolving calcium and phosphate out of enamel; saliva then needs 30–40 minutes to buffer pH back up for remineralization.',
      mechanism:
        'Hydroxyapatite crystals dissolve whenever surface pH falls below ~5.5. Sipping sugary drinks every 20 minutes repeatedly resets the Stephan drop so enamel stays submerged in acid all day with zero recovery window.',
      dailyTip: 'Keep sugary drinks or snacks consolidated with meals and rinse with water instead of sipping slowly throughout the day.',
    },
  },
  {
    id: 'tooth-brannstrom-hydrodynamic',
    organ: 'tooth',
    keywords: [
      'brannstrom',
      'brännström',
      '流体力学',
      '牙本质小管',
      '冰水',
      '酸倒牙',
      '牙齿敏感',
      '牙本质过敏',
      'dentin tubules',
      'hydrodynamic',
      'sensitivity',
    ],
    zh: {
      term: 'Brännström 牙本质小管流体力学敏感理论',
      shortAnswer: '暴露的牙本质内每平方毫米密布数万根直通牙髓神经的微米级小管；喝冰水、吸冷风或吃甜酸时，管内液体瞬间热缩或渗透流动，机械拉扯髓角神经末梢引发尖锐酸痛。',
      mechanism:
        '牙本质小管本身几乎没有神经直达表面，而是靠管内液体的微米级快速移动充当“机械传声筒”，瞬间变形刺激牙髓-牙本质交界处的 A-δ 机械感受神经，产生刺激撤除后几秒即止的尖锐“酸倒牙”感。',
      dailyTip: '横着大力“拉锯式”刷牙会磨出楔状缺损暴露牙本质小管；应改用软毛巴氏刷牙法，并配合含氟或封闭小管成分的抗敏感牙膏。',
    },
    en: {
      term: 'Brännström Hydrodynamic Theory of Dentin Sensitivity',
      shortAnswer: 'Exposed dentin contains tens of thousands of micron-wide fluid-filled tubules per mm² leading straight to the pulp; cold water or sweet stimuli trigger rapid fluid shifts that mechanically tug pulp nerve endings.',
      mechanism:
        'Rapid outward fluid flow across open tubules deforms A-delta mechanoreceptors at the pulp-dentin border, causing sharp twinges that stop quickly once the cold or sweet trigger is removed.',
      dailyTip: 'Avoid aggressive horizontal scrubbing that notches away cervical enamel; use gentle Bass brushing and fluoride/tubule-occluding toothpaste.',
    },
  },
  {
    id: 'tooth-fluoride-remine-spit-dont-rinse',
    organ: 'tooth',
    keywords: [
      '氟磷灰石',
      '含氟牙膏',
      '少漱口',
      '氟离子',
      '吐沫',
      'fluoride',
      'fluorapatite',
      'spit don',
      'remineralize',
    ],
    zh: {
      term: '氟磷灰石再矿化与“刷完少漱口”机制',
      shortAnswer: '含氟牙膏中的 F⁻ 离子嵌入脱矿微孔，将牙面羟磷灰石转化为更致密耐酸的氟磷灰石（Ca₁₀(PO₄)₆F₂），把临界脱矿 pH 从 5.5 压低到约 4.5–4.8！',
      mechanism:
        '刷牙后如果用大量清水反复狂漱，会瞬间把口腔内刚建立起的微量氟离子浓度冲走，再矿化修复收益骤减；仅吐掉多余泡沫（或用极少一口水轻抿吐出）能让低浓度氟离子在牙面多停留数小时，持续修复早期白斑微孔。',
      dailyTip: '成人坚持使用含氟牙膏（1000–1450 ppm），睡前刷完吐净泡沫尽量少漱口（Spit, don’t rinse），让氟离子整夜守卫牙釉质。',
    },
    en: {
      term: 'Fluorapatite Remineralization & “Spit, Don’t Rinse”',
      shortAnswer: 'Fluoride ions (F⁻) integrate into enamel micro-pores to form tighter, acid-resistant fluorapatite (Ca₁₀(PO₄)₆F₂), lowering the critical demineralization pH from 5.5 down to ~4.5–4.8.',
      mechanism:
        'Vigorous rinsing with lots of water immediately washes away surface fluoride reservoirs. Spitting out excess foam without heavy rinsing keeps protective fluoride ions on enamel for hours to heal early white-spot lesions.',
      dailyTip: 'Use fluoride toothpaste (1000–1450 ppm) twice daily and simply spit out foam without heavy rinsing—especially before sleep.',
    },
  },
  {
    id: 'tooth-interproximal-floss',
    organ: 'tooth',
    keywords: [
      '牙线',
      '邻面',
      '牙缝',
      '邻面龋',
      '黑缝',
      'floss',
      'interproximal',
      'proximal caries',
    ],
    zh: {
      term: '邻面牙缝盲区与每日牙线防龋',
      shortAnswer: '普通牙刷毛再细也只能清理约 60% 牙面，两颗牙紧密贴合的邻面牙缝几乎完全是刷毛盲区；长期滞留的邻面菌斑会悄悄蚀出“表面看不见、里面已烂空”的邻面龋。',
      mechanism:
        '牙线呈 C 字形贴紧两侧牙面上下刮擦，能物理破坏邻面致密成熟生物膜、断绝细菌产酸窝点，同时让唾液和含氟牙膏顺利渗入牙缝完成再矿化。正确使用牙线不会把牙缝变大。',
      dailyTip: '每天至少睡前用 1 次牙线（先用牙线再刷牙，或刷完紧接用牙线），牙签无法替代牙线且易戳伤牙龈乳头。',
    },
    en: {
      term: 'Interproximal Blind Spots & Daily Flossing',
      shortAnswer: 'Toothbrush bristles clean only ~60% of tooth surfaces and cannot reach tight contact walls between teeth, where undisturbed plaque silently excavates hidden interproximal cavities.',
      mechanism:
        'Wrapping floss in a C-shape against each proximal wall physically disrupts acid-producing biofilm and opens access for salivary buffering and topical fluoride—without widening healthy tooth gaps.',
      dailyTip: 'Floss every tight contact at least once nightly before brushing; wooden toothpicks cannot clean plaque film and injure gum papillae.',
    },
  },
  {
    id: 'tooth-acute-pulpitis-emergency',
    organ: 'tooth',
    keywords: [
      '牙髓炎',
      '夜间痛',
      '跳痛',
      '平躺',
      '根管治疗',
      '开髓',
      '髓腔内压',
      'pulpitis',
      'root canal',
      'nocturnal',
      'throbbing',
    ],
    zh: {
      term: '急性牙髓炎（硬壳闭腔高压与夜间平躺跳痛）',
      shortAnswer: '深龋细菌侵入被坚硬牙本质严密包裹的牙髓腔，炎性水肿无处膨胀导致髓腔内压飙升挤压神经，表现为“冷热刺激撤去后仍持续剧痛 + 夜间平躺头部充血时剧烈跳痛”。',
      mechanism:
        '与“刺激一走就停”的牙本质敏感不同，不可逆牙髓炎已造成牙髓组织充血坏死趋势，抗敏感牙膏和口服消炎药无法穿透封闭硬壳消除感染；只有牙医开髓减压、彻底清理根管并严密封闭（根管治疗）才能保住患牙。',
      dailyTip: '一旦出现冷热后持续痛超过数十秒或夜间平躺跳痛醒来，立刻挂口腔科牙体牙髓科，切忌吃止痛药拖到根尖化脓。',
    },
    en: {
      term: 'Acute Pulpitis (Rigid-Chamber Pressure & Nocturnal Throbbing)',
      shortAnswer: 'When deep caries invades the rigid, dentin-enclosed pulp chamber, inflammatory swelling has nowhere to expand—spiking intrapulpal pressure to cause lingering pain after cold/hot contact and severe throbbing when lying flat at night.',
      mechanism:
        'Lying supine increases cranial venous blood flow, further elevating pressure inside the inflamed pulp chamber. Neither desensitizing toothpaste nor oral antibiotics alone can cure irreversible pulpitis; prompt dental decompression and root canal therapy save the tooth.',
      dailyTip: 'Lingering pain after thermal triggers or nocturnal throbbing when lying down requires prompt dental care—do not wait for the nerve to die.',
    },
  },

  // ===================== KNEE =====================
  {
    id: 'knee-meniscus-hoop-stress',
    organ: 'knee',
    keywords: [
      '半月板',
      '环向张力',
      '纤维软骨',
      '楔形',
      '减震',
      '机械交锁',
      'meniscus',
      'hoop stress',
      'fibrocartilage',
      'locking',
    ],
    zh: {
      term: 'C 形楔状半月板与环向应力卸荷',
      shortAnswer:
        '膝关节内外侧两枚外厚内薄的 C 形纤维软骨垫片，负责把垂直体重转化为环向张力、增大股骨-胫骨接触面积，将软骨峰值接触应力压低近一半。',
      mechanism:
        '股骨髁呈球面而胫骨平台较平，若无半月板嵌合，载荷会集中在极小接触点上。楔形半月板紧密贴合两者间隙，压缩时向外周胶原环传递张力；其外周 1/3 有少量血供（红区），而内侧 2/3 无血供（白区），一旦深蹲扭转撕裂极难自愈。',
      dailyTip: '避免屈膝深蹲时膝盖内扣扭转；若出现关节突然卡死伸不直（机械交锁），应及时至骨科检查半月板。',
    },
    en: {
      term: 'C-Shaped Wedge Meniscus & Hoop-Stress Distribution',
      shortAnswer:
        'Two wedge-profile fibrocartilage pads between femur and tibia that convert vertical body weight into circumferential hoop stress, broadening contact area and nearly halving peak cartilage pressure.',
      mechanism:
        'Because rounded femoral condyles sit on a flat tibial plateau, the wedge-shaped menisci fill the geometric mismatch. Only the outer peripheral rim ("red zone") carries blood supply, so inner "white zone" tears from loaded twisting heal poorly.',
      dailyTip: 'Avoid deep twisting squats with inward knee collapse, and seek orthopedic evaluation if sudden mechanical locking occurs.',
    },
  },
  {
    id: 'knee-hyaline-cartilage-nutrition',
    organ: 'knee',
    keywords: [
      '透明软骨',
      '关节软骨',
      '软骨磨损',
      '滑液营养',
      '挤压回弹',
      'hyaline cartilage',
      'articular cartilage',
      'synovial nutrition',
    ],
    zh: {
      term: '透明软骨（3.2–3.6 mm）与滑液挤压滋养',
      shortAnswer:
        '覆盖在股骨髁与胫骨平台表面的光滑淡蓝白色软骨层，摩擦系数比冰面还低，且内部几乎无血管和神经，依靠关节适度活动时的“挤压-回弹”吸收滑液营养。',
      mechanism:
        '软骨基质富含蛋白聚糖与水分，承重时排出代谢废物、卸载时像海绵一样回吸滑液养分。长期久坐不动会切断这种泵送循环，而肌力不足时的过度高冲击则会磨穿软骨暴露软骨下骨痛觉神经。',
      dailyTip: '游泳、平地骑行与快走配合股四头肌力量训练，是滋养透明软骨最理想的双赢组合。',
    },
    en: {
      term: 'Hyaline Articular Cartilage (3.2–3.6 mm) & Synovial Pumping',
      shortAnswer:
        'The ultra-smooth, avascular bearing cap coating femoral condyles and the tibial plateau—slicker than ice—which absorbs nutrients from synovial fluid through gentle cyclical loading and unloading.',
      mechanism:
        'Rich in water-binding proteoglycans, hyaline cartilage squeezes out waste under light load and draws in fresh synovial nutrients upon release. Both chronic immobility and unguarded high-impact stress accelerate degeneration.',
      dailyTip: 'Low-impact cycling, swimming, and brisk walking paired with quad strengthening nourish cartilage without overloading it.',
    },
  },
  {
    id: 'knee-urate-420-msu-crystals',
    organ: 'knee',
    keywords: [
      '血尿酸',
      '420',
      '过饱和',
      '单钠尿酸盐',
      'MSU',
      '痛风结晶',
      '痛风石',
      'uric acid',
      '420 umol',
      'supersaturation',
      'monosodium urate',
      'tophi',
    ],
    zh: {
      term: '血尿酸 420 μmol/L 溶解阈值与针状 MSU 结晶',
      shortAnswer:
        '37℃ 下人体体液中单钠尿酸盐（MSU）的物理饱和上限约为 420 μmol/L（~7.0 mg/dL）；超过此线进入过饱和态，尤其遇关节受凉或脱水时便析出尖锐针状结晶。',
      mechanism:
        '尿酸盐溶解度对温度高度敏感——膝关节、足趾等外周关节温度略低于核心体温，当血尿酸持续 >420 μmol/L 或叠加饮酒（抑制尿酸排泄并升高乳酸）、高果糖饮品与高嘌呤大餐时，针状结晶迅速在滑膜缘与微裂软骨面成核沉积。',
      dailyTip: '足量饮白水、限酒限果糖甜饮并做好膝部保暖，配合医生指导下长期达标管理，才能真正减少结晶析出。',
    },
    en: {
      term: '420 μmol/L Urate Solubility Threshold & Needle-Like MSU Crystals',
      shortAnswer:
        'At 37°C, monosodium urate (MSU) reaches saturation in plasma and joint fluid near 420 μmol/L (~7.0 mg/dL); above this line—especially with local cooling or dehydration—sharp needle-like crystals precipitate.',
      mechanism:
        'Urate solubility falls noticeably as peripheral joint temperature drops. High purine intake, alcohol (which blocks renal urate excretion), fructose beverages, and dehydration push fluid into supersaturation, seeding MSU needles along the synovium.',
      dailyTip: 'Steady hydration, limiting alcohol and sugary drinks, keeping joints warm, and medically guided urate management prevent crystal nucleation.',
    },
  },
  {
    id: 'knee-gout-synovitis-effusion',
    organ: 'knee',
    keywords: [
      '滑膜炎',
      '关节积液',
      'NLRP3',
      'IL-1',
      '滑膜',
      '热敷误区',
      'synovitis',
      'synovial effusion',
      'inflammasome',
    ],
    zh: {
      term: '急性滑膜炎、关节腔积液与严禁热敷原则',
      shortAnswer:
        '正常膝关节仅含 2–4 mL 润滑滑液；当针状尿酸盐结晶或软骨碎屑刺激滑膜激活 NLRP3/IL-1β 炎症通路，血管渗液暴增至 25–65 mL 形成红肿热痛积液。',
      mechanism:
        '急性滑膜炎期滑膜毛细血管已处于高度扩张、通透性暴增状态。此时若误信偏方热敷、泡脚或用力揉按，会进一步加速血浆蛋白与炎性细胞外渗，让肿胀与剧痛成倍放大。',
      dailyTip: '急性红肿发烫期记住“制动 + 抬高 + 禁热敷揉按”，并及时至风湿免疫科或骨科规范评估。',
    },
    en: {
      term: 'Acute Synovitis, Joint Effusion & Why Heat Worsens Flares',
      shortAnswer:
        'A healthy knee holds just 2–4 mL of lubricating synovial fluid; MSU needles or wear debris trigger NLRP3/IL-1β inflammation that floods the cavity with 25–65 mL of tense, hot fluid.',
      mechanism:
        'During an acute flare, synovial capillaries are already maximally dilated and leaky. Applying hot compresses or aggressive massage increases blood flow and capillary leak, sharply amplifying swelling and pain.',
      dailyTip: 'During an acutely hot, swollen flare: rest, elevate, skip heat and massage, and seek prompt medical evaluation.',
    },
  },
  {
    id: 'knee-septic-arthritis-redflag',
    organ: 'knee',
    keywords: [
      '化脓性关节炎',
      '红肿热痛',
      '发热寒战',
      '急诊红旗',
      '穿刺抽液',
      'septic arthritis',
      'red flag',
      'hot swollen joint',
    ],
    zh: {
      term: '急性红肿热痛 + 发热：必排化脓性关节炎急诊红旗',
      shortAnswer:
        '单侧膝关节突发剧烈红肿、皮温滚烫且伴有全身发热（≥38.0–38.5℃）或寒战时，必须立刻急诊排查细菌感染引起的急性化脓性关节炎，绝不能当普通痛风在家硬扛！',
      mechanism:
        '化脓性关节炎外观可与急性痛风高度相似，但细菌毒素与中性粒细胞释放的蛋白酶可在 24–48 小时内不可逆溶毁透明软骨并威胁生命；唯有急诊医生检查及必要时无菌关节液化验能准确鉴别。',
      dailyTip: '铁律：红肿滚烫的膝盖一旦叠加发热或寒战，立刻前往急诊，不拖延、不盲目热敷或自行吞止痛退烧药掩盖病情。',
    },
    en: {
      term: 'Hot Swollen Joint + Fever: Urgent Septic Arthritis Red Flag',
      shortAnswer:
        'An acutely red, hot, severely swollen knee accompanied by fever (≥38.0–38.5°C) or chills is a medical emergency—go straight to the ER to rule out bacterial septic arthritis rather than assuming routine gout.',
      mechanism:
        'Septic arthritis can closely mimic an acute gout flare on the outside, yet bacterial toxins and inflammatory enzymes can permanently destroy articular cartilage within 24–48 hours and cause sepsis. Clinical assessment and sterile joint fluid testing are essential.',
      dailyTip: 'Ironclad rule: hot swollen knee + fever or chills = immediate ER evaluation—never wait it out at home.',
    },
  },

  // ===================== COLON =====================
  {
    id: 'colon-water-reabsorption-bristol',
    organ: 'colon',
    keywords: [
      '布里斯托',
      '布里斯托分型',
      '水分回吸收',
      '结肠袋',
      '半月襞',
      'bristol',
      'haustra',
      'water reabsorption',
      'chyme',
    ],
    zh: {
      term: '结肠水分回吸收与布里斯托大便分型（Bristol Scale）',
      shortAnswer:
        '每天约 1500 mL 液态食糜进入结肠，黏膜主动泵回钠并渗透回吸约 1350 mL 水分；布里斯托 1–7 型直观反映水分回收是否适度（3.5–4.5 型柔软香蕉状最理想）。',
      mechanism:
        '结肠袋与半月襞通过慢节律分节搅拌延长食糜与黏膜接触时间：停留 24–36 小时回收 ~1350 mL 水得成形软便；超过 65 小时过度抽干（>1460 mL）沦为 1–2 型羊粪便秘，短于 10 小时回收不足（<850 mL）则成 6–7 型水样腹泻。',
      dailyTip: '日常如厕后扫一眼大便形态，就是最直接免费的“结肠吸水节律仪表盘”。',
    },
    en: {
      term: 'Colonic Water Reabsorption & Bristol Stool Scale',
      shortAnswer:
        'The colon reclaims ~1350 mL/day of water from ~1500 mL liquid chyme; the 1–7 Bristol Scale directly reflects net hydration (Types 3.5–4.5 smooth soft sausage are optimal).',
      mechanism:
        'Active epithelial Na+ transport pulls water osmotically into mesenteric veins. Optimal 24–36 h transit yields formed soft stool; >65 h over-extracts water into hard Bristol 1–2 pellets, while <10 h leaves watery Bristol 6–7 diarrhea.',
      dailyTip: 'A quick glance at stool form is a free daily dashboard of your hydration, fiber, and colonic transit pace.',
    },
  },
  {
    id: 'colon-scfa-butyrate-microbiota',
    organ: 'colon',
    keywords: [
      '丁酸',
      '短链脂肪酸',
      'SCFA',
      '膳食纤维',
      '肠道菌群',
      '益生元',
      'butyrate',
      'microbiota',
      'dietary fiber',
      'prebiotic',
    ],
    zh: {
      term: '膳食纤维、肠道菌群与丁酸（SCFA）',
      shortAnswer:
        '人体无法直接消化膳食纤维，但结肠共生厌氧菌会将其发酵为短链脂肪酸——核心代表“丁酸”直接为结肠上皮细胞提供约 70% 的能量并抑制黏膜慢性炎症。',
      mechanism:
        '摄入 25–35 g/天多样化蔬果全谷豆类时，结肠腔内丁酸浓度稳定在 15–25 mM，促进上皮紧密连接与杯状细胞分泌黏液；若长期低纤维，菌群产丁酸骤降（<8 mM）并被迫反向降解宿主黏液屏障。',
      dailyTip: '益生元（天然植物纤维）是菌群的“口粮”——先喂饱自带的好菌，比盲目吞单株补剂更持久。',
    },
    en: {
      term: 'Dietary Fiber, Microbiota & Butyrate (SCFA)',
      shortAnswer:
        'Undigested plant fiber is fermented by colonic commensal bacteria into short-chain fatty acids—chiefly butyrate, which supplies ~70% of colonocyte energy and calms mucosal inflammation.',
      mechanism:
        'At 25–35 g/day fiber intake, luminal butyrate reaches 15–25 mM, reinforcing tight junctions and goblet-cell mucin output; chronic fiber deprivation drops butyrate <8 mM and drives microbes to erode host mucus.',
      dailyTip: 'Diverse whole vegetables, whole grains, and legumes are the daily fuel that keeps native beneficial flora thriving.',
    },
  },
  {
    id: 'colon-crypt-dual-mucus-barrier',
    organ: 'colon',
    keywords: [
      '结肠隐窝',
      'Lieberkuhn',
      '杯状细胞',
      '双层黏液',
      '黏液屏障',
      'crypt',
      'goblet cell',
      'mucus barrier',
      'mucin',
    ],
    zh: {
      term: '结肠隐窝（Lieberkühn 隐窝）、杯状细胞与双层黏液屏障',
      shortAnswer:
        '结肠黏膜表面布满试管状下陷的隐窝，其壁上密集的杯状细胞不断分泌黏蛋白（MUC2），在肠壁表面铺就“内层致密无菌 + 外层共生菌栖息”的双层防护墙。',
      mechanism:
        '内层黏液孔隙极细，能把万亿肠道细菌稳稳挡在距离上皮细胞几十微米之外，既允许水分、电解质和丁酸自由穿过，又防止细菌直接贴壁引发免疫风暴与隐窝干细胞损伤。',
      dailyTip: '规律高纤饮食与避免滥用广谱抗生素，是守住结肠双层黏液屏障的两大基石。',
    },
    en: {
      term: 'Crypts of Lieberkuhn, Goblet Cells & Dual Mucus Barrier',
      shortAnswer:
        'Tubular mucosal crypts lined with goblet cells secrete MUC2 mucin to build a dual shield: a dense bacteria-free inner layer protecting colonocytes and a looser outer layer housing commensals.',
      mechanism:
        'The tight inner gel physically keeps trillions of luminal microbes away from epithelial surfaces while allowing water, electrolytes, and butyrate to diffuse freely into crypt cells.',
      dailyTip: 'Consistent dietary fiber and avoiding unnecessary broad-spectrum antibiotics help keep this dual barrier resilient.',
    },
  },
  {
    id: 'colon-ors-diarrhea-dehydration',
    organ: 'colon',
    keywords: [
      '口服补液盐',
      'ORS',
      '渗透性腹泻',
      '腹泻脱水',
      '电解质',
      'oral rehydration',
      'diarrhea',
      'dehydration',
    ],
    zh: {
      term: '急性腹泻与口服补液盐（ORS）机制',
      shortAnswer:
        '腹泻时结肠来不及回收水分会导致水、钠、钾急速流失；标准口服补液盐利用肠道 SGLT1 钠-葡萄糖共转运体，在腹泻期仍能高效拉动水分与电解质回吸收入血。',
      mechanism:
        '肠上皮的 SGLT1 通道每转运 1 分子葡萄糖同时带入 2 分子钠离子并牵引水分渗透进入血液，即使在感染毒素刺激分泌的腹泻状态下仍保持活性，因此少量多次喝 ORS 远比单喝白开水或含糖饮料更防休克。',
      dailyTip: '拉肚子最怕脱水而非“饿一顿”；若出现高热、脓血便、剧烈腹痛或少尿头晕，必须立即就医。',
    },
    en: {
      term: 'Acute Diarrhea & Oral Rehydration Solution (ORS)',
      shortAnswer:
        'Rapid diarrhea prevents colonic water uptake, causing fast fluid/electrolyte loss; balanced ORS harnesses intact intestinal SGLT1 sodium-glucose cotransporters to pull water safely back into blood.',
      mechanism:
        'Even during secretory or osmotic diarrhea, pairing precise sodium and glucose concentrations activates SGLT1 uptake, outperforming plain water or sugary drinks in preventing dehydration and hypokalemia.',
      dailyTip: 'Hydration beats fasting during diarrhea—and high fever, bloody stools, severe pain, or low urine output require urgent care.',
    },
  },
  {
    id: 'colon-adenoma-colonoscopy-screening',
    organ: 'colon',
    keywords: [
      '腺瘤',
      '腺瘤性息肉',
      '有蒂息肉',
      '无蒂息肉',
      '结肠镜',
      '肠镜早筛',
      '便血',
      'adenoma',
      'polyp',
      'colonoscopy',
      'hematochezia',
    ],
    zh: {
      term: '腺瘤性息肉演变窗口与 45 岁起结肠镜早筛',
      shortAnswer:
        '绝大多数结直肠癌并非突然出现，而是从无痛的良性腺瘤性息肉历经 5–10 年缓慢演变而来；一般风险人群从 45 岁起定期做结肠镜，可在癌变前直接镜下切除息肉。',
      mechanism:
        '结肠隐窝底部干细胞在长期慢性炎症与基因突变累积下形成向肠腔突出的有蒂或无蒂腺瘤；早期不引起疼痛或梗阻，因此依靠年龄筛查与对便血、持续排便习惯改变、消瘦贫血等红旗信号的高度警觉至关重要。',
      dailyTip: '便血绝不能默认只是痔疮；年满 45 岁（有直系亲属肠癌史更早）把结肠镜纳入常规体检，性价比极高。',
    },
    en: {
      term: 'Adenoma-Carcinoma Sequence & Age-45+ Colonoscopy Screening',
      shortAnswer:
        'Most colorectal cancers evolve slowly over 5–10+ years from painless benign adenomatous polyps; routine screening starting at age 45 lets colonoscopy spot and remove polyps before cancer develops.',
      mechanism:
        'Accumulated crypt stem-cell mutations generate pedunculated or sessile adenomas projecting into the lumen. Because early lesions are typically silent, age-based screening and prompt workup of hematochezia, persistent bowel shifts, weight loss, or anemia are key.',
      dailyTip: 'Never assume rectal bleeding is merely hemorrhoids; schedule baseline screening at age 45+ (earlier with family history).',
    },
  },

  // ===================== SINUS =====================
  {
    id: 'sinus-ostiomeatal-complex',
    organ: 'sinus',
    keywords: [
      '窦口鼻道复合体',
      'OMC',
      '上颌窦开口',
      '泊肃叶',
      'r^4',
      'ostiomeatal complex',
      'sinus ostium',
      'poiseuille',
    ],
    zh: {
      term: '窦口鼻道复合体（OMC）与泊肃叶 r⁴ 陡崖',
      shortAnswer:
        '额窦、前组筛窦与上颌窦共同汇入中鼻道的一处 2–4 mm 狭小引流立交桥；由于流体导通率与半径四次方（r⁴）成正比，黏膜轻度水肿即可让引流通气断崖塌方。',
      mechanism:
        '半径缩窄为原来的 70% 时，0.7⁴ ≈ 24%，通气引流能力瞬间跌掉四分之三！因此 OMC 是各类鼻窦炎和真空性窦闷最核心的解剖瓶颈。',
      dailyTip: '过敏或感冒初期趁水肿尚轻时温和等渗洗鼻与湿化，能有效防止窦口滑过 r⁴ 堵塞拐点。',
    },
    en: {
      term: 'Ostiomeatal Complex (OMC) & Poiseuille r⁴ Cliff',
      shortAnswer:
        'The narrow 2–4 mm shared drainage crossroads in the middle meatus serving the frontal, anterior ethmoid, and maxillary sinuses—where Poiseuille’s r⁴ law turns modest swelling into abrupt blockage.',
      mechanism:
        'Reducing ostium radius to 70% drops conductance to 0.7⁴ ≈ 24%, explaining why slight mucosal edema rapidly seals sinus ventilation and drainage.',
      dailyTip: 'Early gentle isotonic saline care during mild flares helps keep OMC patency safely above the collapse threshold.',
    },
  },
  {
    id: 'sinus-mucociliary-escalator',
    organ: 'sinus',
    keywords: [
      '黏液纤毛扶梯',
      '纤毛摆频',
      '溶胶层',
      '凝胶层',
      '逆重力',
      'mucociliary escalator',
      'ciliary beat',
      'periciliary sol',
    ],
    zh: {
      term: '黏液-纤毛扶梯（12–15 Hz 逆重力清运）',
      shortAnswer:
        '鼻窦与鼻腔表面由“底层水样溶胶层 + 顶层黏液凝胶毯 + 12–15 Hz 节律摆动纤毛”组成的自动清洁传送带，能把上颌窦底部的黏液逆重力推向高位自然窦口排出。',
      mechanism:
        '上颌窦自然开口位于内侧壁高处而非最低点，无法靠重力流干；干冷脱水或重度炎症会抽干水样层、令纤毛摆频跌破 6 Hz，导致分泌物蓄积变稠。',
      dailyTip: '保持室内湿度 45%–55%、充足饮水及 37℃ 等渗盐水护理，核心就是保护纤毛脚下的水样溶胶层。',
    },
    en: {
      term: 'Mucociliary Escalator (12–15 Hz Uphill Clearance)',
      shortAnswer:
        'A self-cleaning conveyor of cilia beating 12–15 times per second inside a watery periciliary sol layer to push an overlying dust-trapping mucus gel blanket uphill out of the maxillary sinus ostium.',
      mechanism:
        'Because the maxillary ostium sits high on the medial wall, gravity cannot drain the sinus; cold dry air dehydrates the sol layer and slows cilia below 6 Hz, causing mucus stasis.',
      dailyTip: 'Indoor humidity (45%–55%), hydration, and lukewarm isotonic saline preserve the watery layer cilia need to beat.',
    },
  },
  {
    id: 'sinus-turbinates-nasal-cycle',
    organ: 'sinus',
    keywords: [
      '鼻甲',
      '下鼻甲',
      '静脉海绵体',
      '鼻周期',
      'turbinate',
      'concha',
      'nasal cycle',
      'venous plexus',
    ],
    zh: {
      term: '三对卷曲鼻甲与生理性“鼻周期”',
      shortAnswer:
        '鼻腔侧壁伸出的上、中、下三对海螺状卷曲结构，借下鼻甲丰富的静脉海绵体丛将干冷空气瞬间加温至近 37℃ 并加湿至近饱和，同时左右交替微调通气形成正常“鼻周期”。',
      mechanism:
        '自主神经每 2–6 小时令左右下鼻甲海绵体温和交替充血与收缩，使两侧黏膜轮流承担主力加温加湿并获得湿润修复，因此轻微左右交替微堵属正常生理现象。',
      dailyTip: '过敏或感冒时下鼻甲海绵体剧烈肿胀会让鼻腔阻力成倍飙升，切勿自行长期依赖不明缩血管滴鼻液以免诱发反跳肿胀。',
    },
    en: {
      term: 'Scrolled Nasal Turbinates & Physiological Nasal Cycle',
      shortAnswer:
        'Three paired curved lateral-wall shelves whose rich venous erectile plexuses warm and humidify inspired air near 37°C while alternating mild fullness every 2–6 hours in a normal nasal cycle.',
      mechanism:
        'Autonomic alternating engorgement lets each side of the nose share air-conditioning workload and recover mucosal moisture without compromising total airflow.',
      dailyTip: 'Normal alternating slight tightness is distinct from persistent obstruction; avoid unguided chronic use of topical decongestants.',
    },
  },
  {
    id: 'sinus-kiesselbach-plexus',
    organ: 'sinus',
    keywords: [
      '利特尔区',
      'Kiesselbach',
      '鼻出血',
      '流鼻血',
      '动脉丛',
      'little area',
      'epistaxis',
    ],
    zh: {
      term: '利特尔区（Kiesselbach 动脉丛）与前鼻出血',
      shortAnswer:
        '位于鼻中隔前下方、多支动脉末端交汇而成的浅表微血管网，黏膜菲薄且直面干冷气流，是日常 90% 左右前鼻出血的常见部位。',
      mechanism:
        '空气过度干燥结痂或手指揉抠容易撕裂表浅微血管；急救止血应身体微前倾低头、用拇食指捏紧鼻翼软骨部持续压迫 10 分钟，而非仰头让血倒流呛咳。',
      dailyTip: '若反复单侧鼻涕带血丝（非单纯干燥擦破）或压迫 15–20 分钟仍血流不止，应及时耳鼻喉科就诊。',
    },
    en: {
      term: 'Kiesselbach’s Arterial Plexus (Little’s Area)',
      shortAnswer:
        'A superficial network of converging arteries on the anterior-inferior nasal septum covered by thin mucosa—responsible for roughly 90% of routine anterior nosebleeds.',
      mechanism:
        'Dry crusting or nose picking easily abrades these superficial vessels; first aid leans forward (never tilted back) while pinching the soft nasal wings firmly for 10 continuous minutes.',
      dailyTip: 'Persistent unilateral blood-streaked mucus or bleeding that will not stop after 15–20 minutes of firm pressure needs ENT evaluation.',
    },
  },
  {
    id: 'sinus-eustachian-reflux-saline',
    organ: 'sinus',
    keywords: [
      '咽鼓管',
      '洗鼻',
      '等渗盐水',
      '擤鼻涕',
      '中耳反流',
      'eustachian tube',
      'saline irrigation',
      'nose blowing',
    ],
    zh: {
      term: '咽鼓管咽口保护与安全等渗洗鼻',
      shortAnswer:
        '咽鼓管咽口开在鼻咽部侧壁、直通中耳鼓室；双侧紧捏猛擤或高压硬冲会把鼻咽高压分泌物反向压入中耳，安全洗鼻必须张嘴前倾、轻柔低压力并使用 37℃ 无菌/煮沸放凉等渗盐水。',
      mechanism:
        '张嘴微低头可让软腭自然封闭口腔通路并避免吞咽/憋压动作，使等渗盐水顺着重力从上侧鼻孔流入、经后鼻孔绕过鼻中隔后缘由下侧鼻孔温和流出，不向咽鼓管加压。',
      dailyTip: '单侧鼻孔完全堵死时切忌用力猛挤洗鼻瓶；洗鼻用水严禁使用未煮沸的生自来水。',
    },
    en: {
      term: 'Eustachian Tube Protection & Safe Isotonic Saline Irrigation',
      shortAnswer:
        'The Eustachian tubes open in the lateral nasopharynx straight to the middle ear; forceful bilateral blowing or high-pressure squeezing drives secretions backward, whereas open-mouth gentle ~37°C isotonic rinsing stays low-pressure and safe.',
      mechanism:
        'Leaning forward with the mouth gently open elevates the soft palate and prevents pressure spikes, letting lukewarm isotonic saline loop cleanly behind the septum and drain out the opposite nostril.',
      dailyTip: 'Never use raw tap water for nasal rinsing, and never squeeze forcefully against a completely sealed nostril.',
    },
  },
  // ===================== 24. BLADDER =====================
  {
    id: 'bladder-laplace-compliance',
    organ: 'bladder',
    keywords: ['顺应性', '拉普拉斯', '逼尿肌', 'compliance', 'Laplace', 'detrusor'],
    zh: {
      term: '膀胱顺应性与拉普拉斯定律',
      shortAnswer: '逼尿肌在充盈 100–380 mL 时通过平滑肌适应性舒张维持低内压平台的能力。',
      mechanism:
        '根据拉普拉斯公式 P = 2T / r，随着充盈半径 r 增大，逼尿肌通过肌丝重排使壁张力 T 仅轻微上升，从而在容积增加数百毫升时把膀胱内压稳定在 8–15 cmH₂O，保护上尿路免受高压反流。',
      dailyTip: '不要频繁把膀胱撑到极限（>450–500 mL），长期超负荷牵拉会损伤逼尿肌弹性并增加残余尿。',
    },
    en: {
      term: 'Bladder Compliance & Law of Laplace',
      shortAnswer: "The detrusor's ability to accommodate 100–380 mL of urine with minimal pressure rise.",
      mechanism:
        "By Laplace's relation P = 2T / r, adaptive smooth muscle relaxation matches wall tension T to expanding radius r, keeping intravesical pressure flat at 8–15 cmH2O and shielding the kidneys from back-pressure.",
      dailyTip: 'Avoid routinely stretching the bladder past 450–500 mL, which degrades detrusor tone and elevates residual urine.',
    },
  },
  {
    id: 'bladder-trigone-antireflux',
    organ: 'bladder',
    keywords: ['膀胱三角区', '输尿管口', '抗反流', 'trigone', 'ureteral orifice', 'reflux'],
    zh: {
      term: '膀胱三角区与壁内抗反流机制',
      shortAnswer: '位于膀胱后下壁、衔接左右输尿管口与尿道内口的光滑无皱襞倒三角区域。',
      mechanism:
        '双侧输尿管斜行穿过膀胱后壁肌层约 1.5–2 cm 后才开口于三角区两上角。当膀胱充盈或排尿内压升高时，肌壁自然压扁这段壁内隧道，形成单向活瓣防止尿液逆流回肾盂；同时三角区神经感受器高度密集，是炎症与结石刺激最敏感的部位。',
      dailyTip: '出现持续尿频尿急、排尿末刺痛，往往是膀胱三角区黏膜充血激惹的典型信号。',
    },
    en: {
      term: 'Bladder Trigone & Intramural Anti-Reflux Valve',
      shortAnswer: 'The smooth, wrinkle-free posterior triangle linking both ureteral orifices to the internal urethral orifice.',
      mechanism:
        'Each ureter tunnels obliquely through the detrusor wall before opening at the upper trigone corners; rising intravesical pressure compresses this intramural segment like a one-way valve against reflux. Rich sensory innervation makes the trigone exquisitely sensitive to inflammation or stones.',
      dailyTip: 'Urgency and end-of-void burning typically reflect irritation of the densely innervated trigone mucosa.',
    },
  },
  {
    id: 'bladder-cystometrogram',
    organ: 'bladder',
    keywords: ['膀胱测压曲线', '排尿反射', 'cystometrogram', 'micturition reflex'],
    zh: {
      term: '膀胱测压曲线（Cystometrogram）',
      shortAnswer: '记录膀胱充盈容积与腔内压对应关系的经典生理曲线。',
      mechanism:
        '曲线呈典型三段形态：初充盈微升（0–50 mL）→ 平坦低压顺应性平台（50–380 mL，约 8–15 cmH₂O）→ 越过 ~400 mL 排尿反射阈值后的陡升段，盆神经牵张传入激活骶髓排尿中枢并触发逼尿肌收缩波。',
      dailyTip: '在初尿意到中等尿意之间（200–350 mL）排尿最符合顺应性曲线的省力区间。',
    },
    en: {
      term: 'Cystometrogram & Micturition Reflex',
      shortAnswer: 'The classic pressure-volume plot tracing intravesical pressure during bladder filling.',
      mechanism:
        'It features an initial rise (0–50 mL), a flat compliance plateau (50–380 mL at 8–15 cmH2O), and a steep upswing past ~400 mL where stretch afferents engage the sacral micturition reflex.',
      dailyTip: 'Voiding in the 200–350 mL comfort zone keeps bladder pressure low and detrusor workload minimal.',
    },
  },
  {
    id: 'bladder-oxalate-supersaturation',
    organ: 'bladder',
    keywords: ['草酸钙', '过饱和度', '结晶', '结石成核', 'oxalate', 'supersaturation', 'calculus'],
    zh: {
      term: '草酸钙相对过饱和度与结石成核',
      shortAnswer: '衡量尿液中草酸与钙离子是否超过溶解度极限而自发析出晶体的指标。',
      mechanism:
        '相对过饱和指数 RS > 1.0 时溶液失稳，先析出八面体/双锥形草酸钙微晶；若持续少饮水、高钠高草酸饮食且排空缓慢，微晶不断聚集长大至 RS > 1.65 区间形成棘状结石，滑入膀胱颈或输尿管即可造成剧痛或梗阻。',
      dailyTip: '保持全天足量饮水与低盐饮食，比盲目戒奶更能有效压低尿液草酸钙过饱和度。',
    },
    en: {
      term: 'Calcium Oxalate Relative Supersaturation',
      shortAnswer: 'An index measuring whether urinary calcium and oxalate exceed solubility and precipitate crystals.',
      mechanism:
        'Above RS = 1.0, polyhedral micro-crystals nucleate; sustained dehydration, high sodium/oxalate intake, and urinary stasis push RS above 1.65, driving crystal aggregation into spiculated calculi.',
      dailyTip: 'Consistent hydration and sodium moderation lower supersaturation far more effectively than eliminating dietary calcium.',
    },
  },
  {
    id: 'bladder-washout-residual',
    organ: 'bladder',
    keywords: ['残余尿', '机械冲刷', '上行感染', 'residual urine', 'washout', 'UTI'],
    zh: {
      term: '排尿机械冲刷与残余尿滞留',
      shortAnswer: '排尿后膀胱内未能排净的滞留尿量（正常 <15 mL）及其对菌群清除的影响。',
      mechanism:
        '健康尿路依靠每 2–3.5 小时一次的彻底排空，以尿流剪切力带走经尿道口逆行附着的大肠杆菌等菌群。长期憋尿或出口梗阻使残余尿升至 50–120 mL，滞留尿液为细菌提供恒温培养基，显著推高急性膀胱炎与逆行肾盂肾炎风险。',
      dailyTip: '排尿时放松盆底不仓促中断，配合规律饮水，是维持极低残余尿与高冲刷效率的关键。',
    },
    en: {
      term: 'Voiding Washout & Post-Void Residual Urine',
      shortAnswer: 'The volume remaining after urination (normal <15 mL) and its role in bacterial clearance.',
      mechanism:
        'Regular complete emptying every 2–3.5 hours flushes ascending urethral bacteria away. Over-distension or outlet blockage leaves 50–120 mL of stagnant residual urine that accelerates bacterial doubling and ascending UTI risk.',
      dailyTip: 'Avoid rushing urination or habitual multi-hour holding to preserve low residual volume and steady washout.',
    },
  },
  // ===================== 25. BONE =====================
  {
    id: 'wolff-law-sclerostin',
    organ: 'bone',
    keywords: ['Wolff定律', '硬化素', 'Sclerostin', '负重', '力学刺激', '成骨'],
    zh: {
      term: 'Wolff 定律与硬化素（Sclerostin）',
      shortAnswer: '骨骼会按所承受的力学应力方向定向加粗骨小梁，长期缺乏负重则会主动拆减骨量。',
      mechanism:
        '步行、跳跃和抗阻训练使骨微管内液体产生剪切力，唤醒包埋在骨基质中的骨细胞，下调硬化素（Sclerostin）分泌，解除对 Wnt/β-catenin 通路的抑制，从而促进成骨细胞沿主压与主张应力轨迹铺设新骨。',
      dailyTip: '把快走与每周 2–3 次抗阻训练结合，比单纯静态补钙更能把矿物质“锁”进承力骨小梁。',
    },
    en: {
      term: "Wolff's Law & Sclerostin",
      shortAnswer: 'Bone continuously adapts its internal trabecular architecture along lines of mechanical stress—strengthening under load and thinning during disuse.',
      mechanism:
        'Dynamic weight-bearing drives canalicular fluid shear across osteocytes, suppressing sclerostin release and unlocking Wnt/beta-catenin signaling to stimulate osteoblast bone formation along principal stress arcades.',
      dailyTip: 'Combine brisk walking with 2–3 weekly resistance sessions so mechanical strain directs minerals into load-bearing bone.',
    },
  },
  {
    id: 'bmu-rankl-opg',
    organ: 'bone',
    keywords: ['BMU', 'RANKL', 'OPG', '破骨细胞', '成骨细胞', '骨重塑'],
    zh: {
      term: 'BMU 偶联重塑与 RANKL/OPG 比值',
      shortAnswer: '破骨「拆旧」与成骨「填新」构成的动态平衡开关，RANKL 越高破骨越猛。',
      mechanism:
        '基本多细胞单位（BMU）先由多核破骨细胞在骨表面溶出 Howship 吸收陷窝，再由成骨细胞填补类骨质并矿化。雌激素通过上调护骨素（OPG）中和 RANKL 来约束破骨；绝经后雌激素骤降或糖皮质激素会推高 RANKL/OPG 比值，造成持续骨流失。',
      dailyTip: '围绝经期及长期使用激素人群需格外重视骨量监测与日常抗阻、防跌倒管理。',
    },
    en: {
      term: 'BMU Coupling & RANKL/OPG Ratio',
      shortAnswer: 'The molecular thermostat balancing osteoclast bone demolition against osteoblast reconstruction.',
      mechanism:
        'Inside each Basic Multicellular Unit (BMU), osteoclasts carve Howship resorption lacunae before osteoblasts refill osteoid. Estrogen boosts decoy receptor OPG to restrain RANKL; postmenopausal estrogen drop or steroids raise RANKL/OPG and drive net resorption.',
      dailyTip: 'Postmenopausal adults and long-term steroid users benefit from proactive DXA tracking and resistance exercise.',
    },
  },
  {
    id: 'ca-vitd-pth-axis',
    organ: 'bone',
    keywords: ['甲状旁腺素', 'PTH', '维生素D', '钙', '继发甲旁亢', '血钙'],
    zh: {
      term: '钙–维生素 D–甲状旁腺素（PTH）轴',
      shortAnswer: '身体为死守血钙稳定而设的负反馈轴，钙维D不足时会以「拆骨补血钙」为代价。',
      mechanism:
        '活性维生素 D（1,25-(OH)₂D₃）负责打开肠道钙吸收通道。若摄入不足或长期缺乏日照，血钙轻度下行即触发甲状旁腺分泌 PTH，刺激破骨释放骨钙并减少肾脏排钙，导致血钙看似正常却持续掏空骨库。',
      dailyTip: '优先保证奶制品、豆腐和深绿叶菜等膳食钙，并搭配温和户外日照以维持维生素 D 水平。',
    },
    en: {
      term: 'Calcium–Vitamin D–PTH Axis',
      shortAnswer: 'A homeostatic feedback loop that protects blood calcium even at the expense of dismantling skeletal mineral.',
      mechanism:
        'Active vitamin D (calcitriol) drives intestinal calcium absorption. When calcium or vitamin D runs low, parathyroid hormone (PTH) rises, accelerating osteoclast resorption to keep serum calcium normal while gradually emptying trabecular reserves.',
      dailyTip: 'Pair calcium-rich foods with sensible daylight exposure so dietary calcium is actually absorbed.',
    },
  },
  {
    id: 'who-bmd-tscore',
    organ: 'bone',
    keywords: ['T值', '骨密度', 'DXA', 'WHO', '骨量减少', '骨质疏松'],
    zh: {
      term: 'WHO 骨密度 T 值标准',
      shortAnswer: '将受检者骨密度与健康青年峰值均值比较的标准差（SD）刻度。',
      mechanism:
        '通过双能 X 线吸收测定法（DXA）测量腰椎与股骨近端骨密度：T ≥ -1.0 SD 属正常；-1.0 ~ -2.5 SD 为骨量减少（Osteopenia）；T ≤ -2.5 SD 达骨质疏松阈值（Osteoporosis）；若伴脆性骨折则属重度骨质疏松。',
      dailyTip: '超声测脚跟只能作初筛参考，评估真实骨折风险应以医院规范 DXA 报告为准。',
    },
    en: {
      term: 'WHO BMD T-Score Criteria',
      shortAnswer: 'A standard-deviation (SD) benchmark comparing bone mineral density against healthy young-adult peak bone mass.',
      mechanism:
        'Measured via dual-energy X-ray absorptiometry (DXA) at hip and lumbar spine: T >= -1.0 SD is normal, -1.0 to -2.5 SD defines osteopenia, and T <= -2.5 SD defines osteoporosis (severe when accompanied by fragility fracture).',
      dailyTip: 'Heel ultrasound is only a rough screen; central hip/spine DXA is the clinical standard for tracking bone density.',
    },
  },
  {
    id: 'gibson-ashby-porosity',
    organ: 'bone',
    keywords: ['抗压强度', '孔隙率', '骨小梁', '平方律', '脆性骨折', 'Gibson-Ashby'],
    zh: {
      term: '松质骨孔隙率与抗压强度平方律',
      shortAnswer: '骨密度每掉一小截，抗压强度按平方断崖式暴跌，横向细小梁断裂是脆性核心。',
      mechanism:
        '松质骨符合多孔固体 Gibson-Ashby 力学关系（抗压强度近似正比于表观密度平方）。正常松质骨孔隙率约 58–68%；当破骨穿孔使孔隙率升至 78% 以上，失去横向拉结的纵梁极易受压屈曲，轻度跌倒即可骨折。',
      dailyTip: '骨量偏低人群除了补足营养与肌力，更要同步消除浴室湿滑、松动地毯等跌倒隐患。',
    },
    en: {
      term: 'Trabecular Porosity & Quadratic Strength Law',
      shortAnswer: 'Spongy bone strength falls nonlinearly—roughly with the square of apparent density—making strut perforation disproportionately hazardous.',
      mechanism:
        'Following Gibson-Ashby cellular solid mechanics, healthy cancellous bone has ~58–68% porosity. Once osteoclasts perforate transverse tie-struts and porosity climbs past 78%, remaining vertical struts buckle easily under minor fall loads.',
      dailyTip: 'For low bone mass, pairing muscle/balance training with home fall-proofing directly protects fragile trabeculae.',
    },
  },
  // ===================== 26. MUSCLE =====================
  {
    id: 'sarcomere-zline',
    organ: 'muscle',
    keywords: ['肌节', 'Z线', 'A带', 'I带', 'sarcomere', 'Z-line'],
    zh: {
      term: '肌节与 Z 线（Sarcomere & Z-Line）',
      shortAnswer: '骨骼肌最基本的收缩功能单元，两侧由 Z 线锚定细肌丝，中间为粗细肌丝交错的明暗横纹。',
      mechanism:
        '每条肌原纤维由数百个肌节首尾相连组成。收缩时粗肌丝（肌球蛋白，构成暗带 A 带）消耗 ATP 牵拉细肌丝（肌动蛋白，构成明带 I 带）向中央滑行，拉近两侧 Z 线；但在大负荷离心拉长时，Z 线承受最高机械剪切，最先出现锯齿状微撕裂（Z-line streaming）。',
      dailyTip: '循序渐进提升训练负荷能让 Z 线及细胞骨架逐步加固，避免一次性突击大重量导致严重微撕裂。',
    },
    en: {
      term: 'Sarcomere & Z-Line',
      shortAnswer: 'The fundamental contractile unit of skeletal muscle, bounded by Z-discs anchoring actin filaments between alternating A- and I-bands.',
      mechanism:
        "Myofibrils stack hundreds of sarcomeres in series. Myosin cross-bridges (A-band) hydrolyze ATP to pull actin filaments (I-band) inward, shortening the distance between Z-lines. Under high eccentric stretch, Z-lines bear peak mechanical shear and are the first site of zigzag 'Z-line streaming' microtears.",
      dailyTip: 'Gradual load progression reinforces sarcomere cytoskeletons and reduces abrupt micro-disruption.',
    },
  },
  {
    id: 'eccentric-doms',
    organ: 'muscle',
    keywords: ['离心收缩', 'DOMS', '延迟性酸痛', '乳酸', 'eccentric'],
    zh: {
      term: '离心收缩与延迟性肌肉酸痛（DOMS）',
      shortAnswer: '肌肉边发力边被拉长的刹车式收缩，其微撕裂后 24–72 小时达峰的修复炎症才是 DOMS 真因。',
      mechanism:
        '下坡跑、慢放杠铃等离心动作单位肌纤维承受的机械张力高于向心发力，易引起 Z 线微撕裂和局部轻度水肿。免疫细胞清理受损蛋白并释放前列腺素等致敏介质需要时间，因此酸痛在 24–72 小时才达到顶峰，而非运动后 1 小时内就已清除的乳酸。',
      dailyTip: '面对 DOMS，温和步行、足量补水蛋白和睡眠比暴力拍打按压更有助于恢复。',
    },
    en: {
      term: 'Eccentric Contraction & DOMS',
      shortAnswer: 'Forceful lengthening under load whose Z-line microtears trigger a 24–72 h inflammatory soreness peak—not trapped lactic acid.',
      mechanism:
        'Eccentric braking (downhill running, slow lowering) imposes higher tension per active fiber than concentric lifting, disrupting Z-lines and triggering delayed macrophage cleanup and nociceptor sensitization peaking at 24–72 h, long after blood lactate returns to baseline (~1 h).',
      dailyTip: 'Light active movement, hydration, protein, and sleep resolve DOMS faster than aggressive deep pummeling.',
    },
  },
  {
    id: 'nmj-motor-cramp',
    organ: 'muscle',
    keywords: ['运动终板', 'NMJ', '抽筋', '痉挛', '高尔基腱器官', 'cramp'],
    zh: {
      term: '运动终板（NMJ）与神经源性抽筋',
      shortAnswer: '运动神经轴突末梢与肌膜交界的突触结构；疲劳脱水致脊髓抑制失衡时，此处高频放电引发抽筋。',
      mechanism:
        '正常收缩时，肌梭（Ia）负责兴奋募集，高尔基腱器官（Ib）负责防拉伤制动。当局部疲劳叠加脱水与电解质失衡时，Ia 兴奋飙升而 Ib 抑制减弱，脊髓 α 运动神经元持续高频放电并在 NMJ 释放乙酰胆碱，导致受累肌束强直痉挛。',
      dailyTip: '抽筋当下做缓慢持续的反向拉伸，可激活高尔基腱器官的 Ib 抑制反射让痉挛迅速松解。',
    },
    en: {
      term: 'Neuromuscular Junction (NMJ) & Neurogenic Cramp',
      shortAnswer: 'The synaptic endplate where motor axons fire onto muscle fibers; spinal reflex imbalance during fatigue/dehydration drives painful cramping.',
      mechanism:
        'Muscle spindles (Ia) drive excitation while Golgi tendon organs (Ib) supply inhibitory braking. Fatigue plus fluid-electrolyte depletion tilts this spinal balance toward runaway alpha-motor firing and acetylcholine release at the NMJ, locking fibers into sustained spasm.',
      dailyTip: 'A slow, gentle passive stretch opposing the cramp loads the Golgi tendon organ and switches off the spasm reflex.',
    },
  },
  {
    id: 'peace-and-love',
    organ: 'muscle',
    keywords: ['PEACE', 'LOVE', '扭伤', '拉伤', '热敷', '揉搓', '水肿'],
    zh: {
      term: '软组织损伤 PEACE & LOVE 原则',
      shortAnswer: '《英国运动医学杂志》2020 提出的现代软组织损伤管理框架：急性期控肿保护，亚急性期渐进负荷。',
      mechanism:
        '急性期 PEACE（保护 Protection、抬高 Elevation、避免过早大剂量强抗炎阻断修复 Avoid anti-inflammatories、适度加压 Compression、科普 Education）聚焦保护破裂微血管的止血凝块，严禁 48h 内热敷猛揉加重渗出；亚急性期 LOVE（渐进负荷 Load、积极心态 Optimism、促进血运 Vascularisation、主动锻炼 Exercise）引导新生胶原沿受力方向整齐重排。',
      dailyTip: '伤后头 48 小时牢记“停热敷、不猛揉、先抬高保护”；有弹响、畸形或无法承重时务必及时就医。',
    },
    en: {
      term: 'PEACE & LOVE Soft-Tissue Framework',
      shortAnswer: 'The BJSM 2020 evidence-based framework guiding acute swelling protection (PEACE) and subacute progressive remodeling (LOVE).',
      mechanism:
        'Acute PEACE (Protection, Elevation, Avoid unnecessary early heavy anti-inflammatories, Compression, Education) shields fragile capillary clots from vasodilation or mechanical shear caused by early heat or rubbing. Subacute LOVE (Load, Optimism, Vascularisation, Exercise) aligns healing collagen fibers along functional stress lines.',
      dailyTip: 'Skip heat and deep rubbing for the first 48 h; seek prompt evaluation if you heard a pop, see deformity, or cannot bear weight.',
    },
  },
  {
    id: 'supercompensation',
    organ: 'muscle',
    keywords: ['超量恢复', '卫星细胞', '修复周期', 'supercompensation'],
    zh: {
      term: '超量恢复（Supercompensation）',
      shortAnswer: '肌肉在适度微损伤后，经由炎症清理与蛋白合成修复至略高于原有承载水平的生理适应现象。',
      mechanism:
        '温和可控的微撕裂会激活肌膜下卫星细胞增殖并上调肌原纤维蛋白合成，同时保留高效微循环灌注；但若单次负荷过猛、脱水严重或急性期因误揉热敷导致大面积血肿水肿，炎症清除会被大幅拖慢，超量恢复反而转为过度训练或结构损伤。',
      dailyTip: '训练后的营养、补水与睡眠同样是“练出来”的一部分——恢复质量直接决定下一次进步。',
    },
    en: {
      term: 'Supercompensation',
      shortAnswer: 'The adaptive rebound in which appropriately stressed muscle fibers remodel slightly stronger than baseline after controlled recovery.',
      mechanism:
        'Well-dosed micro-strain activates satellite cells and myofibrillar protein synthesis without overwhelming microvascular clearance. Conversely, excessive tearing, dehydration, or secondary hematoma from poor acute care stalls remodeling and extends downtime.',
      dailyTip: 'Hydration, nutrition, and sleep are active phases of training—recovery quality governs the adaptive gain.',
    },
  },
];

const ORGAN_FALLBACK_META: Record<
  GlossaryOrganId,
  { zhName: string; enName: string; zhCore: string; enCore: string; zhTip: string; enTip: string }
> = {
  alveolus: {
    zhName: '肺泡换气与血氧模块',
    enName: 'Alveolar Gas Exchange',
    zhCore: '围绕肺泡通气（V̇A）、Fick 血气屏障弥散（1/T）、V/Q 匹配与血红蛋白氧离曲线展开。',
    enCore: 'Centers on alveolar ventilation (V̇A), Fick diffusion across barrier thickness (1/T), V/Q matching, and the Hill O₂ curve.',
    zhTip: '可在左侧拖动通气量或屏障厚度滑块，对照 3D 肺泡与血氧曲线直观验证该片段的因果关系。',
    enTip: 'Adjust ventilation or membrane thickness sliders on the left to visually verify how this concept shifts 3D gas exchange and SaO₂.',
  },
  nephron: {
    zhName: '肾单位滤过与血糖模块',
    enName: 'Nephron Filtration & Glucose',
    zhCore: '围绕 Starling 净滤过压（PGC − PBS − πGC）、近曲小管 SGLT2 重吸收上限（TmG）与 10 mmol/L 肾糖阈展开。',
    enCore: 'Centers on Starling filtration pressure, proximal tubule SGLT2 reabsorption capacity (TmG), and the ~10 mmol/L renal glucose threshold.',
    zhTip: '可试试把血糖分别调到 3.1（低血糖）和 15.8（渗透性利尿），结合 3D 滤过与重吸收颗粒验证。',
    enTip: 'Try setting blood glucose to 3.1 (hypoglycemia) vs. 15.8 mmol/L (osmotic diuresis) to watch filtration and spillover in 3D.',
  },
  stomach: {
    zhName: '胃酸屏障与抗反流模块',
    enName: 'Gastric Acid & Reflux Barrier',
    zhCore: '围绕胃酸/胃蛋白酶攻击、黏液-碳酸氢盐防线（前列腺素 COX-1）、LES 阀门压力与体位重力（左侧卧 vs 平躺）展开。',
    enCore: 'Centers on gastric acid load, the COX-1 mucus-bicarbonate barrier, LES valve tone, and gravity posture (left-side vs. flat/right).',
    zhTip: '切换左侧卧与平躺/右侧卧，或调低黏液屏障模拟空腹 NSAIDs，可直接观察胃酸与黏膜的即时变化。',
    enTip: 'Toggle left-side vs. flat/right posture or lower mucus integrity to simulate NSAID exposure directly in the 3D stomach.',
  },
  heart: {
    zhName: '冠脉供血与心肌耗氧模块',
    enName: 'Coronary Perfusion & Myocardium',
    zhCore: '围绕舒张期灌注窗口、泊肃叶定律（阻力 ∝ 1/r⁴）斑块狭窄、冠脉灌注压与 RPP 心肌耗氧平衡展开。',
    enCore: 'Centers on diastolic filling time, Poiseuille plaque resistance (1/r⁴), coronary perfusion pressure, and RPP oxygen demand.',
    zhTip: '把斑块狭窄拖到 68%–86% 并提高心率，就能看到供需比跌破警戒线与下游心肌缺血变色。',
    enTip: 'Raise plaque stenosis toward 68–86% alongside heart rate to watch supply-demand collapse and myocardial ischemia.',
  },
  skin: {
    zhName: '皮肤体温调节与热平衡模块',
    enName: 'Skin Thermoregulation',
    zhCore: '围绕下丘脑调定点（区分发热与热射病）、皮肤血管阀、寒战立毛以及高湿下的蒸发散热效率展开。',
    enCore: 'Centers on hypothalamic set point (fever vs. heatstroke), cutaneous vasomotor valves, shivering, and humidity-limited sweat evaporation.',
    zhTip: '对比“调定点 39.2°C 寒战升温”与“调定点 37.0°C + 86% 高湿中暑”，能一眼看清为何退烧药对热射病无效。',
    enTip: 'Compare set point 39.2°C (fever chill) against set point 37.0°C at 86% humidity (heatstroke) to see why fever pills fail in heatstroke.',
  },
  ear: {
    zhName: '内耳前庭与耳石症模块',
    enName: 'Inner Ear & BPPV Vestibular System',
    zhCore: '围绕半规管内淋巴惯性、椭圆囊耳石脱落、嵴帽假偏斜、Epley 重力复位与 BE FAST 中风红旗展开。',
    enCore: 'Centers on semicircular canal inertia, dislodged otoconia, false cupula deflection, Epley repositioning, and BE FAST stroke screening.',
    zhTip: '可切换“躺平翻身”与 Epley 1–4 步复位，观察耳石沿后半规管滚回椭圆囊的全过程。',
    enTip: 'Step through bed-roll attack and Epley stages 1–4 to watch loose crystals roll back into the utricle.',
  },
  eye: {
    zhName: '眼球房水与青光眼模块',
    enName: 'Ocular Aqueous Humor & Glaucoma',
    zhCore: '围绕房水循环、暗室瞳孔散大引发窄房角闭锁、戈德曼眼压方程与视神经受压风险展开。',
    enCore: 'Centers on aqueous humor drainage, dark-room pupil dilation crowding narrow angles, the Goldmann IOP equation, and optic-nerve stress.',
    zhTip: '把环境光照拖暗并缩小前房角宽度，即可在 3D 剖面中看到虹膜堆积堵死小梁网与眼压飙升。',
    enTip: 'Dim ambient light with a narrow angle width to watch peripheral iris crowding block outflow and spike IOP in 3D.',
  },
  liver: {
    zhName: '肝小叶代谢与药物解毒模块',
    enName: 'Hepatic Lobule & Detoxification',
    zhCore: '围绕乙醇/ALDH2 乙醛蓄积、对乙酰氨基酚经 CYP2E1 生成 NAPQI、谷胱甘肽（GSH）解毒盾与 3 区坏死展开。',
    enCore: 'Centers on ethanol/ALDH2 acetaldehyde buildup, acetaminophen CYP2E1-to-NAPQI flux, glutathione (GSH) reserves, and Zone 3 necrosis.',
    zhTip: '试试开启 ALDH2 缺陷或叠加酒精与大剂量对乙酰氨基酚，直接观察 GSH 护盾消耗与中央静脉 3 区警报。',
    enTip: 'Toggle ALDH2 deficiency or combine alcohol with high-dose acetaminophen to see GSH depletion and Zone 3 stress.',
  },
  brain: {
    zhName: '刚性颅腔与脑压模块',
    enName: 'Monro–Kellie Skull & ICP',
    zhCore: '围绕门罗-凯利定容学说、脑脊液早期缓冲造成的“中间清醒期”、指数颅内压悬崖与脑疝红旗展开。',
    enCore: 'Centers on the rigid-skull Monro–Kellie doctrine, early CSF buffering (lucid interval), the exponential ICP cliff, and herniation signs.',
    zhTip: '把血肿体积从 30 mL 慢慢拉到 75 mL，可以直观看到“前期脑压假平稳 → 越过拐点暴涨与中线移位”。',
    enTip: 'Drag hematoma volume from 30 mL to 75 mL to witness the deceptive lucid plateau turn into a steep ICP surge and midline shift.',
  },
  airway: {
    zhName: '气道会厌与海姆立克模块',
    enName: 'Airway Epiglottis & Heimlich',
    zhCore: '围绕吞咽时会厌翻盖护气管、异物卡喉喝水/拍背易怼深、能大力咳嗽别干预分界，以及波义耳定律（P₁V₁ = P₂V₂）顶升膈肌把肺变气枪展开。',
    enCore: 'Centers on epiglottic closure during swallowing, why water/upright slapping wedges boluses deeper, the loud-cough vs silent-choking rule, and Boyle’s Law diaphragmatic air-cannon thrusts.',
    zhTip: '试试对比“不完全梗阻鼓励咳嗽”与“喝水/乱拍背”，再在完全梗阻下拉动上腹冲击力度，直观看到肺内气压飙升冲出异物。',
    enTip: 'Compare encouraging strong coughing vs drinking water in partial blockage, then raise abdominal thrust force in complete choking to see Boyle’s Law expel the bolus.',
  },
  vein: {
    zhName: '下肢深静脉瓣膜与肌肉泵模块',
    enName: 'Deep Vein Valves & Calf Pump',
    zhCore: '围绕小腿比目鱼肌肌肉泵、单向双叶静脉瓣膜、久坐瓣窦瘀滞致深静脉血栓（DVT）、每小时踝泵运动以及严禁热敷按摩防肺栓塞（PE）展开。',
    enCore: 'Centers on the calf muscle pump, one-way bicuspid valves, prolonged sitting DVT stasis, hourly ankle pumps, and avoiding massage/heat to prevent pulmonary embolism.',
    zhTip: '对比“久坐 8.5h 零踝泵”与“每小时 25 次踝泵”，再拖动按摩力度滑块，可以直观看到血栓形成与脱落直冲肺动脉的全过程。',
    enTip: 'Compare 8.5h motionless sitting vs. 25 ankle pumps/hr, then raise massage force to watch clot detachment toward the pulmonary artery.',
  },
  spine: {
    zhName: '脊柱椎间盘与神经根模块',
    enName: 'Lumbar Disc & Nerve Root Biomechanics',
    zhCore: '围绕纤维环包裹髓核、软骨终板海绵效应营养交换、直腿弯腰/葛优躺后外侧突出压迫神经根，以及屈髋屈膝护腰机制展开。',
    enCore: 'Centers on annular containment of the nucleus pulposus, cartilaginous endplate sponge-effect nutrition, posterolateral herniation under slouching/bending, and hip-hinge lifting.',
    zhTip: '对比“葛优躺/直腿弯腰”与“屈髋屈膝搬重物”，可直接观察椎间盘内压、髓核突出与坐骨神经根受压的剧烈反差。',
    enTip: 'Compare straight-leg bending or slouching against hip-hinge squatting to see intradiscal pressure, herniation, and nerve-root relief in 3D.',
  },
  immune: {
    zhName: '过敏与喉头水肿模块',
    enName: 'Anaphylaxis & Laryngeal Edema',
    zhCore: '围绕 IgE 交联肥大细胞脱颗粒、组胺风暴致血管暴扩休克、喉头声门水肿窒息（1/r⁴ 阻力）与肌注肾上腺素一线急救展开。',
    enCore: 'Centers on IgE-driven mast cell degranulation, histamine distributive shock, laryngeal angioedema (1/r⁴ airway obstruction), and first-line IM epinephrine rescue.',
    zhTip: '先把过敏原拉高到 88% 观察声门肿胀与血压暴跌，再一键切换“肌注 0.3 mg 肾上腺素”对比血管收缩与气道重启。',
    enTip: 'Raise allergen trigger to 88% to see glottic swelling and MAP collapse, then toggle 0.3 mg IM epinephrine to compare rapid reversal.',
  },
  pelvis_male: {
    zhName: '精索与睾丸扭转模块（男性专属）',
    enName: 'Spermatic Cord & Testicular Torsion (Male)',
    zhCore: '围绕钟摆畸形高位鞘膜、精索绕轴扭转（静脉先闭塞→动脉断流）、黄金 6 小时保睾时间窗与急诊阴囊彩超展开。',
    enCore: 'Centers on bell-clapper anatomy, spermatic cord rotation (venous-first occlusion -> arterial cutoff), the 6-hour golden salvage window, and urgent Doppler ultrasound.',
    zhTip: '把扭转角拉到 360° 再把延误时间从 4 小时拖到 14 小时，可直观看到睾丸血供消失、紫绀肿胀与保睾率断崖跌落。',
    enTip: 'Rotate cord torsion to 360 deg and slide delay from 4h to 14h to watch arterial cutoff, ischemic cyanosis, and the 6-hour salvage cliff.',
  },
  pelvis_female: {
    zhName: '卵巢黄体破裂与盆腔血管急症（女性专属）',
    enName: 'Ovarian Corpus Luteum Rupture (Female)',
    zhCore: '围绕排卵后黄体脆弱新生毛细血管、经前期外力/腹压撕裂、道格拉斯窝盆腔积血（肛门坠胀）、休克指数与急诊超声/hCG 双排查展开。',
    enCore: 'Centers on hypervascular late-luteal capillaries, pressure/impact rupture, Pouch of Douglas hemoperitoneum (rectal fullness), Shock Index, and ER ultrasound + hCG rule-out.',
    zhTip: '在周期第 23 天提高腹压撞击与延误小时数，可直观看到黄体裂口渗血、道格拉斯窝血池上涨与休克指数预警。',
    enTip: 'On cycle day 23, raise impact and delay hours to see luteal fissure bleeding, rising Pouch of Douglas hemoperitoneum, and Shock Index alerts.',
  },
  thyroid: {
    zhName: '甲状腺滤泡与 TSH 负反馈轴模块',
    enName: 'Thyroid Follicle & Pituitary TSH Axis',
    zhCore: '围绕滤泡胶质腔合成 T3/T4 代谢油门、HPT 轴对数负反馈（甲减 TSH↑↑ / 甲亢 TSH→0）、甲功五项排查与甲状腺危象红旗展开。',
    enCore: 'Centers on follicular colloid T3/T4 metabolic control, inverse HPT log-linear TSH feedback (high TSH in hypo, zero TSH in hyper), thyroid blood panels, and thyroid storm red flags.',
    zhTip: '试着在“模拟甲减”和“模拟甲亢”之间一键切换，观察 3D 垂体 TSH 信号流与 FT4/TSH 倒置曲线如何完全反向奔跑。',
    enTip: 'Toggle between Hypothyroid and Hyperthyroid presets to watch pituitary TSH flow and the FT4-vs-TSH curve move in exact opposite directions.',
  },
  tumor: {
    zhName: '上皮细胞癌变、基底膜分界与科学早筛专题',
    enName: 'Epithelial Carcinogenesis, Basement Membrane & Screening',
    zhCore: '围绕 p53 分子刹车失灵、基底膜（原位癌 vs 浸润癌）核心分界、MMP 破膜与 VEGF 血管劫持、PD-L1 免疫逃逸以及分人群早筛金标准展开。',
    enCore: 'Centers on p53 brake failure, the basement membrane boundary (carcinoma in situ vs. invasive cancer), MMP/VEGF angiogenesis, PD-L1 immune escape, and risk-stratified screening standards.',
    zhTip: '对比“原位癌（基底膜完整）”与“基底膜破口浸润”，直观观察 3D 基底膜溶解、新生血管芽生与五年生存率悬崖的变化。',
    enTip: 'Compare Carcinoma in Situ (intact basement membrane) against Invasive Breach to see MMP dissolution, VEGF sprouting, and the survival cliff in 3D.',
  },
  pancreas: {
    zhName: '胰腺胰岛 β 细胞与急性胰腺炎模块',
    enName: 'Pancreas Islets, Insulin Resistance & Acute Pancreatitis',
    zhCore: '围绕内分泌胰岛 β 细胞胰岛素“开锁”、高 GI 血糖过山车与胰岛素抵抗，以及外分泌主胰管/Vater 壶腹梗阻引爆消化酶提前激活“自我消化”（急性胰腺炎）展开。',
    enCore: 'Centers on endocrine beta-cell insulin signaling, high-GI glucose rollercoasters & insulin resistance, plus exocrine Wirsung duct / Ampulla of Vater obstruction causing premature enzyme autodigestion (acute pancreatitis).',
    zhTip: '可在“高 GI 过山车”“胰岛素抵抗”与“暴饮暴食急性胰腺炎”预设间切换，直观观察餐后 4 小时血糖曲线与 3D Vater 壶腹结石堵口返流。',
    enTip: 'Switch between High-GI Rollercoaster, Insulin Resistance, and Acute Pancreatitis presets to inspect the 4-hour glucose curve alongside 3D Ampulla of Vater impaction.',
  },
  gallbladder: {
    zhName: '胆囊浓缩胆汁与胆结石模块',
    enName: 'Gallbladder Bile Concentration & Gallstones',
    zhCore: '围绕肝脏造胆汁与胆囊吸水浓缩 5–10 倍、餐后油脂激活 CCK 规律排空、长期空腹致胆固醇过饱和（CSI > 1.0）析晶结石，以及油腻大餐卡石胆绞痛与 Charcot 三联征急诊红旗展开。',
    enCore: 'Centers on hepatic bile concentration (5–10×), fat-triggered CCK emptying, fasting cholesterol supersaturation (CSI > 1.0) into gallstones, postprandial neck impaction colic, and Charcot triad red flags.',
    zhTip: '试着把空腹时长拖到 18h 观察底部胆固醇结石析出长大，再提高单餐油脂到 65g 直观看到结石被 CCK 猛缩卡进胆囊颈的全过程。',
    enTip: 'Drag fasting duration to 18h to watch cholesterol stones precipitate in the fundus, then raise meal fat to 65g to see CCK contraction wedge a stone into the narrow cystic neck.',
  },
  tooth: {
    zhName: '牙齿磨牙纵剖、Stephan 酸蚀与防龋模块',
    enName: 'Molar Enamel, Stephan pH Curve & Caries Prevention',
    zhCore: '围绕牙菌斑产酸压破 pH 5.5 临界脱矿线（Stephan 曲线）、全天慢抿甜饮泡酸海、Brännström 牙本质小管流体力学敏感、每日牙线+含氟少漱口再矿化与急性牙髓炎夜间跳痛分界展开。',
    enCore: 'Centers on plaque acid dropping surface pH below 5.5 (Stephan curve), all-day sweet sipping, Brännström dentin tubule hydrodynamics, flossing + low-rinse fluoride remineralization, and acute pulpitis red flags.',
    zhTip: '试试对比“每日 3 餐稳态”与“11 次/日慢抿甜饮”，再调高冰水刺激观察 3D 牙本质小管流体流速与 Stephan pH 曲线的剧烈变化。',
    enTip: 'Compare 3 regular meals against 11 sips/day of sweet drinks, then raise cold thermal stimulus to watch 3D dentin tubule fluid flow and the Stephan pH curve.',
  },
  knee: {
    zhName: '膝关节半月板、透明软骨与痛风结晶模块',
    enName: 'Knee Joint: Meniscus Cushioning & Gout Crystals',
    zhCore: '围绕透明软骨与 C 形半月板环向减震机制、深蹲爬楼过载剪切磨损、血尿酸 420 μmol/L 溶解阈值与针状 MSU 结晶析出、滑膜炎积液与股四头肌卸荷护膝及化脓性关节炎急诊红旗展开。',
    enCore: 'Centers on hyaline cartilage & C-meniscus hoop-stress shock absorption, deep-squat shear wear, the 420 μmol/L urate solubility threshold precipitating needle-like MSU crystals, acute synovial effusion, quadriceps offloading, and septic arthritis ER red flags.',
    zhTip: '试试把关节负荷拉到 88 观察半月板压缩与接触应力飙升，或将血尿酸拉过 420 μmol/L 至 580 直观看到滑膜缘针状尿酸盐结晶析出与滑膜充血积液。',
    enTip: 'Raise joint load to 88 to inspect meniscus compression and stress surge, or push serum uric acid past 420 to 580 μmol/L to watch needle-like MSU crystals precipitate along the inflamed synovium.',
  },
  colon: {
    zhName: '结直肠水分回收、肠道菌群与息肉早筛模块',
    enName: 'Colon Water Recovery, Microbiota & Polyp Screening',
    zhCore: '围绕每日 1500→150 mL 结肠水电解质回吸收、膳食纤维喂养共生菌产丁酸（SCFA）加固隐窝双层黏液屏障、慢传输便秘 vs 急性水样腹泻（ORS 补液），以及 45 岁起结肠镜拦截腺瘤息肉展开。',
    enCore: 'Centers on daily 1500→150 mL colonic water reclamation, fiber-driven microbial butyrate (SCFA) fueling crypt dual-mucus barriers, slow constipation vs acute diarrhea (ORS), and age-45+ colonoscopy adenoma interception.',
    zhTip: '对比“高纤稳态(Bristol 4)”“久坐低纤慢传输便秘”与“急性腹泻”预设，再切至“腺瘤息肉早筛预警”观察降结肠息肉与 24–36 h 吸水曲线变化。',
    enTip: 'Compare High-Fiber Balance, Slow Constipation, Acute Diarrhea, and Adenoma Screening presets to see descending-colon polyps and the 24–36 h water-absorption curve.',
  },
  sinus: {
    zhName: '鼻腔鼻甲、鼻窦 OMC 与黏液纤毛清运模块',
    enName: 'Nasal Cavity, Paranasal Sinuses & Mucociliary Clearance',
    zhCore: '围绕三对卷曲鼻甲温湿滤清、12–15 Hz 黏液-纤毛扶梯逆重力清运、2–4 mm 窦口鼻道复合体（OMC）泊肃叶 r⁴ 堵塞陡崖，以及咽鼓管保护与安全等渗洗鼻展开。',
    enCore: 'Centers on scrolled turbinate air conditioning, 12–15 Hz uphill mucociliary transport, the Poiseuille r⁴ blockage cliff at the 2–4 mm Ostiomeatal Complex (OMC), and safe isotonic saline hygiene.',
    zhTip: '对比“清润通畅稳态”“花粉过敏充血”与“OMC 闭塞窦腔积液”预设，观察 3D 上颌窦液面上升、鼻甲肿胀与 r⁴ 导通曲线的断崖变化。',
    enTip: 'Compare Clear Warm Drainage, Pollen Allergy Congestion, and OMC Occlusion presets to watch 3D maxillary fluid pooling, turbinate swelling, and the steep r⁴ conductance cliff.',
  },
  bladder: {
    zhName: '膀胱顺应性、泌尿结石与上行感染模块',
    enName: 'Bladder Compliance, Calculi & Ascending UTI',
    zhCore: '围绕逼尿肌拉普拉斯低压储尿平台（P = 2T/r）、少饮水 ADH 浓缩致草酸钙过饱和析晶、憋尿中断冲刷与残余尿诱发上行感染，以及颈部结石嵌顿急诊红旗展开。',
    enCore: 'Centers on Laplace low-pressure detrusor compliance, ADH-driven oxalate supersaturation crystalluria, holding-induced washout failure & ascending UTI, and bladder-neck stone impaction red flags.',
    zhTip: '对比“充足饮水规律排尿”“少喝水浓缩析晶”与“久憋尿急性膀胱炎”预设，观察 3D 尿液液面变色、微晶沉积与测压曲线拐点。',
    enTip: 'Compare Hydrated Regular Voiding, Low-Water Crystalluria, and Holding & Acute Cystitis presets to watch 3D urine concentration, crystal deposition, and the cystometrogram knee.',
  },
  bone: {
    zhName: '骨骼重塑、钙维D-PTH 轴与骨质疏松模块',
    enName: 'Bone Remodeling, Ca/VitD-PTH Axis & Osteoporosis',
    zhCore: '围绕 Wolff 力学负荷抑制硬化素成骨、钙维D-PTH 轴“拆骨补血钙”、BMU 破骨/成骨偶联失衡，以及松质骨抗压强度平方律断崖与防跌倒防护展开。',
    enCore: 'Centers on Wolff mechanotransduction, secondary PTH bone resorption under Ca/VitD deficit, BMU RANKL/OPG uncoupling, and the quadratic cancellous strength cliff below T = -2.5.',
    zhTip: '对比“稳健重塑”“久坐缺维D”与“绝经后骨质疏松”预设，观察 3D 横向骨小梁变细淡出与 WHO T 值抗压强度陡降曲线。',
    enTip: 'Compare Robust Remodeling, Sedentary & Low VitD, and Postmenopausal Osteoporosis presets to see 3D fragile trabeculae thin out along the quadratic strength curve.',
  },
  muscle: {
    zhName: '骨骼肌微撕裂、抽筋与急性扭伤处置模块',
    enName: 'Skeletal Muscle DOMS, NMJ Cramp & Acute Sprain Care',
    zhCore: '围绕肌节 Z 线离心剪切引发 24–72 h 延迟酸痛（DOMS，非乳酸残留）、疲劳脱水致运动终板（NMJ）高频放电抽筋，以及急性期 PEACE & LOVE 与严禁 48h 内热敷猛揉展开。',
    enCore: 'Centers on eccentric Z-line streaming causing 24–72 h DOMS (not leftover lactate), fatigue/dehydration NMJ cramping, and PEACE & LOVE acute care vs. early heat/rubbing edema escalation.',
    zhTip: '对比“离心超负荷 DOMS”“脱水疲劳痛性抽筋”与“急性扭伤 + 误揉热敷”预设，直观观察 0–120 h 实线与虚线水肿曲线的鲜明分叉。',
    enTip: 'Compare Eccentric DOMS, Dehydration Cramp, and Acute Sprain + Early Heat/Rub presets to see how wrong acute care splits the 0–120 h edema curve.',
  },
};

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[₀]/g, '0')
    .replace(/[₁]/g, '1')
    .replace(/[₂²]/g, '2')
    .replace(/[₃³]/g, '3')
    .replace(/[₄⁴]/g, '4')
    .replace(/[₅⁵]/g, '5')
    .replace(/[₆⁶]/g, '6')
    .replace(/[₇⁷]/g, '7')
    .replace(/[₈⁸]/g, '8')
    .replace(/[₉⁹]/g, '9')
    .replace(/[−–—]/g, '-')
    .replace(/[·•×]/g, ' ')
    .replace(/\u0307/g, '')
    .replace(/[()（）【】[\]「」『』《》,:;!?，。：；！？'"“”‘’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTokens(normalized: string): string[] {
  const words = normalized.split(' ').filter((w) => w.length >= 2);
  const cjkRuns = normalized.match(/[\u4e00-\u9fff]{2,}/g) ?? [];
  const grams: string[] = [];
  for (const run of cjkRuns) {
    if (run.length <= 4) {
      grams.push(run);
    }
    for (let i = 0; i < run.length - 1; i += 1) {
      grams.push(run.slice(i, i + 2));
    }
  }
  return Array.from(new Set([...words, ...grams]));
}

function scoreEntry(
  entry: MedicalGlossaryEntry,
  normQuery: string,
  compactQuery: string,
  queryTokens: string[],
  organ: string
): number {
  let score = 0;

  const candidateTerms = [
    ...entry.keywords,
    entry.zh.term,
    entry.en.term,
  ];

  for (const rawKw of candidateTerms) {
    const normKw = normalizeText(rawKw);
    const compactKw = normKw.replace(/\s+/g, '');
    if (!normKw || compactKw.length < 2) continue;

    if (normQuery === normKw || compactQuery === compactKw) {
      score = Math.max(score, 120 + Math.min(30, compactKw.length * 2));
      continue;
    }

    if (normQuery.includes(normKw) || (compactKw.length >= 3 && compactQuery.includes(compactKw))) {
      // Longer keyword hits are far more specific than short tokens
      score = Math.max(score, 42 + Math.min(48, compactKw.length * 5));
      continue;
    }

    if (compactQuery.length >= 2 && (normKw.includes(normQuery) || compactKw.includes(compactQuery))) {
      const ratio = compactQuery.length / Math.max(1, compactKw.length);
      score = Math.max(score, Math.round(30 + ratio * 45));
    }
  }

  // Secondary fuzzy overlap against term + shortAnswer + mechanism for longer highlighted phrases
  if (queryTokens.length > 0) {
    const haystack = normalizeText(
      `${entry.keywords.join(' ')} ${entry.zh.term} ${entry.en.term} ${entry.zh.shortAnswer} ${entry.en.shortAnswer}`
    );
    let tokenHits = 0;
    for (const tok of queryTokens) {
      if (tok.length >= 2 && haystack.includes(tok)) {
        tokenHits += tok.length >= 4 ? 2 : 1;
      }
    }
    score += Math.min(36, tokenHits * 6);
  }

  // Same-organ disambiguation boost (critical for shared abbreviations like CPP on heart vs brain)
  if (score > 0 && entry.organ === organ) {
    score += 18;
  }

  return score;
}

export function lookupOfflineExplanation(
  selectedText: string,
  organ: string,
  lang: 'zh' | 'en'
): OfflineGlossaryResult {
  const cleaned = selectedText.trim();
  const normQuery = normalizeText(cleaned);
  const compactQuery = normQuery.replace(/\s+/g, '');
  const queryTokens = extractTokens(normQuery);

  let bestEntry: MedicalGlossaryEntry | null = null;
  let bestScore = 0;

  if (compactQuery.length >= 2) {
    for (const entry of MEDICAL_GLOSSARY) {
      const score = scoreEntry(entry, normQuery, compactQuery, queryTokens, organ);
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }
  }

  // Require solid confidence so unrelated sentences gracefully fall back instead of hallucinating a wrong term
  if (bestEntry && bestScore >= 36) {
    const copy = bestEntry[lang];
    return {
      term: copy.term,
      shortAnswer: copy.shortAnswer,
      mechanism: copy.mechanism,
      dailyTip: copy.dailyTip,
      matched: true,
    };
  }

  const organKey = (
    organ in ORGAN_FALLBACK_META ? organ : 'alveolus'
  ) as GlossaryOrganId;
  const fallback = ORGAN_FALLBACK_META[organKey];
  const preview =
    cleaned.length > 42 ? `${cleaned.slice(0, 42).trim()}…` : cleaned || fallback[lang === 'zh' ? 'zhName' : 'enName'];

  if (lang === 'zh') {
    return {
      term: `词条检索 ·「${preview}」`,
      shortAnswer: `离线词库暂未精确收录这段完整表述；当前位于「${fallback.zhName}」，可尝试仅划选其中的核心术语或公式缩写（如 Fick、PaO₂、SGLT2、LES、Poiseuille、ALDH2、ICP 等）。`,
      mechanism: `${fallback.zhCore} 如需对任意整句做自由问答与追问，可点击右上角设置接入 Gemini 或 OpenAI 兼容接口（密钥仅存本地）。`,
      dailyTip: fallback.zhTip,
      matched: false,
    };
  }

  return {
    term: `Glossary Lookup · “${preview}”`,
    shortAnswer: `No exact offline entry matched this full phrase in ${fallback.enName}. Try highlighting a specific term or formula (e.g., Fick, PaO₂, SGLT2, LES, Poiseuille, ALDH2, ICP).`,
    mechanism: `${fallback.enCore} For free-form Q&A on arbitrary sentences, configure a Gemini or OpenAI-compatible key in AI Settings (stored locally only).`,
    dailyTip: fallback.enTip,
    matched: false,
  };
}
