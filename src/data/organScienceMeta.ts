import type { OrganId } from '../i18n/types';

export type ScaleTier = 'micro' | 'meso' | 'macro';

export interface OrganScaleMeta {
  /** Real physical size of the primary 3D anatomical cutaway (Chinese) */
  dimensionLabelZh: string;
  /** Real physical size of the primary 3D anatomical cutaway (English) */
  dimensionLabelEn: string;
  /** Concise scale bar tick label (e.g. "100 μm", "5 mm", "2 cm") */
  barLengthLabel: string;
  /** Intuitive everyday size analogy (Chinese) */
  analogyZh: string;
  /** Intuitive everyday size analogy (English) */
  analogyEn: string;
  /** Biological scale tier: micro (μm), meso (mm), macro (cm) */
  scaleTier: ScaleTier;
}

export interface GoverningLawItem {
  nameZh: string;
  nameEn: string;
  formula: string;
  meaningZh: string;
  meaningEn: string;
}

export interface OrganScienceBasis {
  /** 1-3 core physical/physiological laws actually implemented in src/engines/<organ>.ts */
  governingLaws: GoverningLawItem[];
  /** Authoritative textbook chapter topics (no fabricated page numbers or DOIs) */
  textbookRefsZh: string[];
  textbookRefsEn: string[];
  /** 2-3 honest simplifications stating what this educational model omits */
  simplificationsZh: string[];
  simplificationsEn: string[];
}

export interface OrganScienceMeta {
  scale: OrganScaleMeta;
  science: OrganScienceBasis;
}

export const ORGAN_SCIENCE_META: Record<OrganId, OrganScienceMeta> = {
  alveolus: {
    scale: {
      dimensionLabelZh: '单囊直径 ~200 μm · 气血屏障 ~0.5 μm',
      dimensionLabelEn: 'Sac ~200 μm dia · Barrier ~0.5 μm',
      barLengthLabel: '100 μm',
      analogyZh: '约 2~3 根头发丝并排宽度',
      analogyEn: 'About 2–3 human hairs side by side',
      scaleTier: 'micro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '肺泡气体方程',
          nameEn: 'Alveolar Gas Equation',
          formula: 'PAO₂ = (760 − 47) × FiO₂ − PACO₂ / 0.8',
          meaningZh: '决定肺泡内氧分压上限：高海拔或低通气使 PACO₂ 升高时，氧气空间被直接挤压。',
          meaningEn: 'Sets alveolar O₂ pressure: lower inspired O₂ or CO₂ retention directly crowds out alveolar oxygen.',
        },
        {
          nameZh: 'Fick 扩散定律（屏障厚度项）',
          nameEn: "Fick's Law of Diffusion",
          formula: 'V̇O₂ ∝ ΔP / T  (T₀ = 0.5 μm)',
          meaningZh: '氧气跨膜速率与气血屏障厚度 T 成反比，肺水肿使 T 增厚会直接拖慢平衡速度。',
          meaningEn: 'Gas flux scales inversely with barrier thickness T; interstitial edema slows capillary equilibration.',
        },
        {
          nameZh: 'Hill 氧离解方程',
          nameEn: 'Hill Oxyhemoglobin Equation',
          formula: 'SaO₂ = 100 · PO₂ⁿ / (PO₂ⁿ + P₅₀ⁿ),  P₅₀ = 26.8 mmHg, n = 2.7',
          meaningZh: '刻画血红蛋白 S 形结合特性：PaO₂ 跌破 60 mmHg 拐点后，血氧饱和度进入陡降悬崖。',
          meaningEn: 'Captures the sigmoidal Hb-O₂ curve: once PaO₂ falls below ~60 mmHg, SaO₂ drops steeply.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》呼吸生理：肺泡通气、气体弥散与 O₂/CO₂ 运输（第 40–41 章）',
        '人卫版《生理学》呼吸章节：肺换气、通气/血流比值与氧离曲线',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Principles of Gas Exchange & Transport (Ch. 40–41)',
        'PMPH Physiology — Pulmonary Gas Exchange, V/Q Matching & Oxyhemoglobin Dissociation',
      ],
      simplificationsZh: [
        '采用单室稳态集总参数近似，固定代谢产 CO₂（200 mL/min）、呼吸商 R = 0.8 与混合静脉 PO₂ = 40 mmHg。',
        '未纳入 pH/体温/2,3-DPG 引起的 Bohr 氧离曲线右移，也未模拟肺重力分区不均或病理性解剖分流。',
        '数值仅供理解弥散与通气因果方向，不替代血气分析、指脉氧判读或个体化氧疗方案。',
      ],
      simplificationsEn: [
        'Uses a single-compartment steady-state approximation with fixed V̇CO₂ (200 mL/min), R = 0.8, and PvO₂ = 40 mmHg.',
        'Omits Bohr shifts from pH, temperature, or 2,3-DPG, as well as regional gravity-dependent V/Q heterogeneity.',
        'Outputs illustrate causal direction only and do not substitute for arterial blood gas testing or oxygen therapy guidance.',
      ],
    },
  },

  nephron: {
    scale: {
      dimensionLabelZh: '肾小球直径 ~150–200 μm',
      dimensionLabelEn: 'Glomerulus ~150–200 μm dia',
      barLengthLabel: '100 μm',
      analogyZh: '约 2 根头发丝粗细，一侧肾脏藏有约 100 万个',
      analogyEn: 'About 2 hair widths across; ~1 million per kidney',
      scaleTier: 'micro',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Starling 有效滤过压与 GFR',
          nameEn: 'Starling Net Filtration Pressure & GFR',
          formula: 'NFP = PGC − (PBS + πGC),  GFR = Kf × NFP  (Kf = 12.5 mL/min/mmHg)',
          meaningZh: '毛细血管血压推液体滤出，囊内压（15 mmHg）与血浆胶体渗透压拉回水分，差值驱动滤过率。',
          meaningEn: 'Capillary hydrostatic pressure drives filtration against Bowman pressure (15 mmHg) and oncotic pull.',
        },
        {
          nameZh: '近端小管 SGLT2 葡萄糖转运极限（TmG）',
          nameEn: 'Proximal Tubule SGLT2 Transport Maximum',
          formula: 'Filtered = GFR × [Glu],  TmG ≈ 320 mg/min (Threshold ≈ 10 mmol/L)',
          meaningZh: '血糖超过约 10 mmol/L 时转运体渐趋饱和，多余葡萄糖漏入终尿并触发渗透性利尿。',
          meaningEn: 'Above ~10 mmol/L plasma glucose, SGLT2 carriers saturate and unabsorbed glucose spills into urine, pulling water.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》泌尿生理：肾小球滤过与肾小管重吸收（第 27–28 章）',
        '人卫版《生理学》尿的生成和排出：有效滤过压、肾糖阈与渗透性利尿',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Glomerular Filtration & Tubular Reabsorption (Ch. 27–28)',
        'PMPH Physiology — Urine Formation, Effective Filtration Pressure & Renal Glucose Threshold',
      ],
      simplificationsZh: [
        '将双肾约两百万个肾单位集总为单一等效滤过/重吸收模型，固定囊内压 PBS = 15 mmHg 与超滤系数 Kf。',
        '未模拟入/出球小动脉肌源性自身调节、RAAS 激素反馈、ADH 集合管浓缩及 SGLT2 抑制剂药物效应。',
        '模型中尿糖加号与日尿量为教学估算，不能替代临床空腹血糖、糖化血红蛋白（HbA1c）或肾功能检查。',
      ],
      simplificationsEn: [
        'Lumps ~2 million nephrons into a single equivalent unit with fixed Bowman pressure (15 mmHg) and Kf.',
        'Omits afferent/efferent arteriolar autoregulation, RAAS feedback, ADH modulation, and SGLT2-inhibitor pharmacology.',
        'Dipstick grades and urine volume are illustrative estimates, not substitutes for HbA1c, eGFR, or clinical urinalysis.',
      ],
    },
  },

  stomach: {
    scale: {
      dimensionLabelZh: '充盈胃体长轴 ~25 cm · 黏液层 ~0.5 mm',
      dimensionLabelEn: 'Stomach ~25 cm long · Mucus ~0.5 mm',
      barLengthLabel: '5 cm',
      analogyZh: '空腹约拳头大，饱餐可舒张至小号橄榄球大小',
      analogyEn: 'Fist-sized when empty; expands to a small rugby ball after meals',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '下食管括约肌（LES）抗反流与体位静水压模型',
          nameEn: 'LES Anti-Reflux Barrier & Postural Hydrostatics',
          formula: 'RefluxRisk ∝ PostureGravity × (1 − LES_tone) × AcidDrive',
          meaningZh: '胃底位于人体左侧：左侧卧借助重力把胃酸兜在胃底，平躺或右侧卧则让酸液直接浸泡贲门。',
          meaningEn: 'Because the fundus sits on the left, left-lateral posture pools acid away from the LES, whereas supine/right-lateral immerses it.',
        },
        {
          nameZh: 'Shay 黏膜攻防天平（黏液-碳酸氢盐屏障）',
          nameEn: 'Mucosal Defense vs. Acid-Pepsin Balance',
          formula: 'NetBalance = MucosaBarrier − AcidAttack,  pH ∈ [1.2, 4.5]',
          meaningZh: '胃壁靠前列腺素维持黏液凝胶与 HCO₃⁻ 中和层；空腹 NSAIDs 抑制 COX-1 后屏障变薄，氢离子逆向弥散损伤黏膜。',
          meaningEn: 'Prostaglandin-maintained mucus-HCO₃⁻ gel neutralizes luminal H⁺; COX-1 blockade thins defense and permits H⁺ back-diffusion.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》消化道运动与胃液分泌调节（第 64–66 章）',
        '人卫版《生理学》消化与吸收：胃液成分、黏液-碳酸氢盐屏障与食管下括约肌',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — GI Motility & Gastric Secretion (Ch. 64–66)',
        'PMPH Physiology — Gastric Acid Secretion, Mucus-Bicarbonate Barrier & LES Mechanics',
      ],
      simplificationsZh: [
        '用静态体位系数（直立 0.18 / 左侧卧 0.30 / 平躺右侧 1.0）近似胃内酸液相对贲门的静水压暴露，未做三维自由液面 CFD。',
        '未纳入幽门螺杆菌（H. pylori）感染、食管裂孔疝、胃排空延迟或抑酸药（PPI/H2RA）药代动力学。',
        '仅供理解体位与黏膜屏障的物理/生理逻辑，反酸、黑便或持续上腹痛需经消化内科评估。',
      ],
      simplificationsEn: [
        'Approximates postural acid contact with discrete hydrostatic weights rather than 3D free-surface fluid dynamics.',
        'Omits Helicobacter pylori infection, hiatal hernia anatomy, delayed gastric emptying, and PPI/H2RA kinetics.',
        'Educational only; persistent reflux, melena, or epigastric pain requires clinical gastroenterology evaluation.',
      ],
    },
  },

  heart: {
    scale: {
      dimensionLabelZh: '成人心脏纵径 ~12 cm · 冠脉内径 ~3.5 mm',
      dimensionLabelEn: 'Heart ~12 cm tall · LAD ~3.5 mm lumen',
      barLengthLabel: '3 cm',
      analogyZh: '大小与本人微握的拳头相当',
      analogyEn: 'Roughly the size of your own clenched fist',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Poiseuille 冠脉狭窄四次方阻力律',
          nameEn: "Poiseuille's 4th-Power Stenosis Law",
          formula: 'R_stenosis ∝ (1 / r⁴ − 1),  r = 1 − Stenosis%',
          meaningZh: '血管半径受斑块挤压缩小到一半时，血流阻力可飙升 16 倍；静息靠储备代偿，狭窄超 70% 后供血上限断崖下跌。',
          meaningEn: 'Halving lumen radius raises resistance 16-fold; vasodilator reserve masks mild plaque until >70% stenosis caps flow steeply.',
        },
        {
          nameZh: '舒张期冠脉灌注窗口与心率-血压乘积（RPP）',
          nameEn: 'Diastolic Perfusion Window & Rate-Pressure Product',
          formula: 'CPP = DBP − LVEDP,  Demand ∝ HR × SBP',
          meaningZh: '左心室心肌主要靠舒张期灌注；心率飙升会优先压缩舒张期时间，同时抬高心肌耗氧量。',
          meaningEn: 'Left ventricular myocardium perfuses mainly in diastole; tachycardia shrinks diastole while raising O₂ demand (HR × SBP).',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》心动周期力学与冠状动脉循环（第 9、21 章）',
        '人卫版《生理学》血液循环：心动周期、冠脉血流特点与心肌耗氧',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Cardiac Cycle & Coronary Circulation (Ch. 9 & 21)',
        'PMPH Physiology — Cardiac Mechanics, Diastolic Coronary Flow & Myocardial O₂ Demand',
      ],
      simplificationsZh: [
        '采用稳态集总冠脉储备公式（固定 LVEDP = 10 mmHg）近似单支前降支（LAD）狭窄，未模拟侧支循环与微血管病变。',
        '未建立斑块纤维帽破裂、急性血栓级联凝固动力学或 12 导联心电图 ST 段演变的电生理模型。',
        '切勿依据模型读数自行评估胸痛风险；胸骨后压榨痛、大汗或放射痛属急诊红旗，应立即呼叫急救。',
      ],
      simplificationsEn: [
        'Models single-vessel LAD flow reserve with fixed LVEDP (10 mmHg), omitting collateral vessels and microvascular disease.',
        'Does not simulate vulnerable plaque rupture, acute thrombosis cascades, or 12-lead ECG electrophysiology.',
        'Never use outputs to triage chest pain; crushing substernal pain, diaphoresis, or radiation warrants emergency care.',
      ],
    },
  },

  skin: {
    scale: {
      dimensionLabelZh: '表皮+真皮剖块厚 ~2.5 mm',
      dimensionLabelEn: 'Epidermis + Dermis ~2.5 mm thick',
      barLengthLabel: '1 mm',
      analogyZh: '约 2 枚硬币叠放的厚度',
      analogyEn: 'Roughly the thickness of two stacked coins',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: '下丘脑调定点误差控制',
          nameEn: 'Hypothalamic Set-Point Error Control',
          formula: 'ΔT = T_core − T_setpoint',
          meaningZh: '发烧上升期调定点突然抬高，ΔT < 0 令身体误判“太冷”，引发血管收缩与寒战；中暑则是调定点正常但散热崩盘。',
          meaningEn: 'Fever raises the set point so ΔT < 0 triggers chills and vasoconstriction; heatstroke overwhelms cooling at a normal set point.',
        },
        {
          nameZh: '干散热与湿度受限蒸发散热平衡',
          nameEn: 'Dry & Humidity-Limited Evaporative Heat Balance',
          formula: 'Q_net = Q_met − [Q_dry(T_skin − T_air) + Q_evap(Sweat, RH)]',
          meaningZh: '气温高于皮温时干散热反转为吸热，只能靠出汗蒸发；相对湿度超 75% 时水汽难蒸发，核心体温迅速失控。',
          meaningEn: 'When air exceeds skin temperature, dry loss reverses into heat gain; above ~75% RH, sweat fails to evaporate and core heat spikes.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》体温调节与发热机制（第 74 章）',
        '人卫版《生理学》能量代谢与体温：下丘脑调定点、皮肤血管舒缩与发汗散热',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Body Temperature Regulation & Fever (Ch. 74)',
        'PMPH Physiology — Thermoregulation, Hypothalamic Set Point & Evaporative Cooling',
      ],
      simplificationsZh: [
        '未纳入风速对流系数、太阳短波辐射热负荷、衣物热阻及出汗脱水导致的血容量下降。',
        '基础产热与寒战产热采用简化功率项近似，未区分个体体型、年龄或汗腺热习服差异。',
        '仅用于区分发热与热射病散热原理；高热伴意识模糊、无汗或抽搐须立即降温并送医。',
      ],
      simplificationsEn: [
        'Omits wind convection velocity, solar radiation load, clothing insulation, and progressive sweat-induced dehydration.',
        'Metabolic and shivering heat terms are simplified wattage estimates without individual acclimatization variance.',
        'Educational only; hyperthermia with confusion, anhidrosis, or seizures is a medical emergency.',
      ],
    },
  },

  ear: {
    scale: {
      dimensionLabelZh: '后半规管环径 ~6.5 mm · 骨迷路宽 ~18 mm',
      dimensionLabelEn: 'Posterior Canal ~6.5 mm · Labyrinth ~18 mm',
      barLengthLabel: '5 mm',
      analogyZh: '整套平衡陀螺仪仅约一颗黄豆大小',
      analogyEn: 'The entire balance gyroscope is roughly the size of a soybean',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: '半规管内淋巴惯性与壶腹嵴帽偏转',
          nameEn: 'Endolymph Inertia & Cupula Deflection',
          formula: 'θ_gyro ≈ 15.8 × ω_turn + 0.2°',
          meaningZh: '正常转头时内淋巴因惯性短暂滞后，推弯嵴帽毛细胞向大脑报告角速度；静止时即刻回零。',
          meaningEn: 'During normal head turns, endolymph lag deflects cupular hair cells to encode angular velocity, returning to zero at rest.',
        },
        {
          nameZh: '后半规管管石症重力牵引与 Epley 复位轨迹',
          nameEn: 'Canalolithiasis Gravity Drag & Epley Trajectory',
          formula: 'Vertigo ∝ OtolithBurden × f(HeadPitch) × TurnSpeed,  Stage 1→4: s ∈ [0.42, 0.99]',
          meaningZh: '脱落碳酸钙耳石在仰头/翻身时顺重力滚落，像活塞拽动内淋巴产生 20–45 秒短暂剧烈天旋地转；Epley 四步利用重力将其导回椭圆囊。',
          meaningEn: 'Loose otoconia slide under gravity during head pitch/roll, dragging endolymph for brief 20–45 s vertigo; Epley stages guide them back to the utricle.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》前庭觉与身体平衡控制（第 56 章）',
        'AAO-HNS 良性阵发性位置性眩晕（BPPV）临床实践指南与人卫版《生理学》前庭器官章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Vestibular Sensations & Equilibrium (Ch. 56)',
        'AAO-HNS Clinical Practice Guideline for BPPV & PMPH Physiology Vestibular System',
      ],
      simplificationsZh: [
        '仅模拟最常见的后半规管管石症（Canalolithiasis），未涵盖水平/上半规管变异、嵴帽结石症或中枢性前庭病变。',
        'Epley 复位位置与眼震频率为分段参数化近似，未对微米级颗粒-内淋巴黏性耦合做流体力学积分。',
        '切勿凭本演示自行诊断眩晕；若伴复视、口齿不清、肢体无力或剧烈头痛，须立即排查脑卒中等中枢急症。',
      ],
      simplificationsEn: [
        'Models only the most common posterior-canal canalolithiasis, omitting horizontal/anterior variants, cupulolithiasis, and central vertigo.',
        'Epley arc positions and nystagmus rates are parameterized stages rather than particle-fluid Stokes-flow simulations.',
        'Do not self-diagnose vertigo; diplopia, dysarthria, limb weakness, or severe headache require urgent stroke evaluation.',
      ],
    },
  },

  eye: {
    scale: {
      dimensionLabelZh: '成人眼轴长 ~24 mm · 前房深 ~3 mm',
      dimensionLabelEn: 'Axial Length ~24 mm · AC Depth ~3 mm',
      barLengthLabel: '5 mm',
      analogyZh: '约半颗乒乓球直径大小',
      analogyEn: 'Roughly the size of a small walnut or half a ping-pong ball',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: '瞳孔光反射与浅前房虹膜堆积',
          nameEn: 'Pupillary Light Reflex & Peripheral Iris Crowding',
          formula: 'd_pupil = 2.5 + 5.1 × (1 − Light)^1.35 mm,  θ_eff = θ₀ − Δθ_crowd',
          meaningZh: '暗环境下瞳孔散大、周边虹膜折叠增厚；宽房角仍有余量，但天生浅前房窄房角会迅速被堵死。',
          meaningEn: 'Darkness dilates the pupil and bunches peripheral iris tissue; wide angles stay clear, while narrow angles crowd shut.',
        },
        {
          nameZh: 'Goldmann 眼压平衡方程',
          nameEn: 'Goldmann Intraocular Pressure Equation',
          formula: 'IOP = Pv + F / C  (Pv ≈ 9 mmHg)',
          meaningZh: '房水生成速率 F 与小梁网流出流畅度 C 决定眼压；房角骤闭使 C 断崖下跌，眼压可在数小时内飙破 45 mmHg 压迫视神经。',
          meaningEn: 'Intraocular pressure balances aqueous inflow F against outflow facility C; angle closure collapses C and spikes IOP onto the optic nerve.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》眼流体系统与眼内压调节（第 50 章）',
        '人卫版《生理学》视觉器官章节与 AAO 青光眼临床实践指南主题',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Fluid System of the Eye & IOP (Ch. 50)',
        'PMPH Physiology Visual System & AAO Preferred Practice Pattern for Primary Angle Closure',
      ],
      simplificationsZh: [
        '采用修正 Goldmann 稳态方程，固定上巩膜静脉压 Pv = 9 mmHg，未单独拆分葡萄膜巩膜旁路流出。',
        '未模拟晶状体随年龄增厚引起的前移力学、瞳孔阻滞瞬态压差或视网膜神经节细胞长期轴浆损伤。',
        '仅供理解暗环境与窄房角交互机制；突发眼胀头痛、虹视、恶心呕吐属眼科急症，须立即急诊降眼压。',
      ],
      simplificationsEn: [
        'Uses a steady-state modified Goldmann equation with fixed episcleral venous pressure (9 mmHg) and omits uveoscleral outflow split.',
        'Does not model age-related lens vault biomechanics, transient pupillary block gradients, or chronic axonal neuropathy.',
        'Educational only; acute eye pain, halos, headache, and nausea are an ophthalmic emergency requiring immediate IOP reduction.',
      ],
    },
  },

  liver: {
    scale: {
      dimensionLabelZh: '经典肝小叶直径 ~1.5 mm',
      dimensionLabelEn: 'Hepatic Lobule ~1.5 mm across',
      barLengthLabel: '500 μm',
      analogyZh: '约半粒芝麻大小，全肝由数十万个六边形小叶拼成',
      analogyEn: 'About half a sesame seed; hundreds of thousands tile the liver',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: '乙醇 ADH / ALDH2 两步代谢瓶颈',
          nameEn: 'Ethanol ADH / ALDH2 Metabolic Bottleneck',
          formula: 'Ethanol —(ADH)→ Acetaldehyde —(ALDH2)→ Acetate',
          meaningZh: 'ALDH2 基因缺陷使乙醛清除受阻约 3.4 倍，喝酒上脸不是“酒量好”，而是毒性乙醛在血液中急剧堆积。',
          meaningEn: 'ALDH2 deficiency bottlenecks acetaldehyde clearance ~3.4×; facial flushing signals toxic acetaldehyde buildup, not tolerance.',
        },
        {
          nameZh: '对乙酰氨基酚 II 相饱和与谷胱甘肽（GSH）耗竭',
          nameEn: 'Phase II Saturation & Zone 3 Glutathione Depletion',
          formula: 'NAPQI_demand ∝ Dose_excess^1.55 × (1 + 0.14·Alcohol),  GSH_rem = GSH_base − Drain',
          meaningZh: '过量叠加感冒药或空腹饮酒诱导 CYP2E1 产生大量毒性 NAPQI；当中央静脉旁 3 区 GSH 跌破 30% 时引发肝细胞坏死。',
          meaningEn: 'Overdose, fasting, or alcohol-induced CYP2E1 shunts acetaminophen into toxic NAPQI; once Zone 3 GSH falls below ~30%, necrosis surges.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》肝脏代谢功能与解毒（第 71 章）',
        '《Goodman & Gilman 治疗学的药理学基础》对乙酰氨基酚肝毒性与酒精代谢章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — The Liver as an Organ (Ch. 71)',
        'Goodman & Gilman Pharmacological Basis of Therapeutics — Acetaminophen & Ethanol Metabolism',
      ],
      simplificationsZh: [
        '将复杂的肝小叶 1–3 区血流氧梯度与多相药代动力学简化为 24 小时累积剂量与空腹 GSH 基线模型。',
        '未考虑慢性饮酒肝硬化、基础病毒性肝炎、体质量差异或 N-乙酰半胱氨酸（NAC）解毒动力学。',
        '切勿依据模型计算个人安全服药剂量；疑似叠加超量服用解热镇痛药请立即携药盒就医。',
      ],
      simplificationsEn: [
        'Condenses lobular oxygen gradients and multi-compartment pharmacokinetics into a 24-hour cumulative dose and fasting GSH model.',
        'Omits chronic cirrhosis, viral hepatitis, body-weight scaling, and N-acetylcysteine (NAC) rescue kinetics.',
        'Never use outputs to calculate personal drug dosing; suspected acetaminophen overdose requires immediate emergency evaluation.',
      ],
    },
  },

  brain: {
    scale: {
      dimensionLabelZh: '成人颅腔前后径 ~16 cm · 脑容积 ~1400 mL',
      dimensionLabelEn: 'Cranial Vault ~16 cm · Brain ~1400 mL',
      barLengthLabel: '4 cm',
      analogyZh: '约一颗小哈密瓜大小的封闭刚性骨盒',
      analogyEn: 'A rigid bony vault roughly the size of a small melon',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Monro-Kellie 刚性颅腔定容假说',
          nameEn: 'Monro-Kellie Doctrine',
          formula: 'V_brain + V_blood + V_CSF + V_hematoma = Constant',
          meaningZh: '前 ~42 mL 血肿靠挤出脑脊液缓冲，颅压看似平稳（危险的“中间清醒期”）；缓冲耗尽后颅压呈指数悬崖暴涨。',
          meaningEn: 'Displacing CSF buffers the first ~42 mL (the deceptive lucid interval); once exhausted, ICP climbs an exponential cliff.',
        },
        {
          nameZh: '脑灌注压方程（CPP）',
          nameEn: 'Cerebral Perfusion Pressure Equation',
          formula: 'CPP = MAP − ICP  (MAP ≈ 85 mmHg)',
          meaningZh: '推动血液进脑的净压力等于平均动脉压减颅内压；ICP 飙升会掐断脑供血并迫使脑干向下移位形成脑疝。',
          meaningEn: 'Net blood-driving pressure into the brain equals MAP minus ICP; surging ICP starves perfusion and drives brainstem herniation.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》脑血流量、脑脊液与颅内压调节（第 62 章）',
        'ATLS 颅脑创伤急救原则与人卫版《外科学》颅内压增高和脑疝章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Cerebral Blood Flow, CSF & ICP (Ch. 62)',
        'ATLS Head Trauma Guidelines & PMPH Surgery — Intracranial Hypertension and Brain Herniation',
      ],
      simplificationsZh: [
        '固定平均动脉压 MAP = 85 mmHg，未纳入 Cushing 反射引起的代偿性血压飙升与心动过缓动态反馈。',
        '未区分硬膜外、硬膜下与脑实质出血的解剖形态差异，也未考虑老年人脑萎缩导致的额外颅腔代偿空间。',
        '头部撞击后即使当下清醒，只要出现进行性头痛、呕吐、嗜睡或瞳孔不等大，必须立即急诊头颅 CT 检查。',
      ],
      simplificationsEn: [
        'Holds MAP constant at 85 mmHg, omitting dynamic Cushing reflex hypertension and bradycardia feedback.',
        'Does not differentiate epidural, subdural, and parenchymal geometries or age-related cerebral atrophy reserve.',
        'After head trauma, progressive headache, vomiting, drowsiness, or unequal pupils warrant immediate emergency CT.',
      ],
    },
  },

  immune: {
    scale: {
      dimensionLabelZh: '喉腔声门剖面 ~35 mm（肥大细胞放大 ~15 μm）',
      dimensionLabelEn: 'Larynx Cutaway ~35 mm (Mast Cell ~15 μm inset)',
      barLengthLabel: '10 mm',
      analogyZh: '声门裂仅约半节小指宽，黏膜肿胀数毫米即可逼近窒息',
      analogyEn: 'Glottic slit is barely half a pinky wide; a few mm of edema threatens airflow',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'I 型超敏反应肥大细胞脱颗粒动力学',
          nameEn: 'IgE-Mediated Mast Cell Degranulation Kinetics',
          formula: 'Histamine(t) ∝ Load × (0.46 + 0.54·(1 − e⁻ᵗ/⁷·⁵))',
          meaningZh: '过敏原交联 IgE 后在数分钟内爆发式释放组胺，引起全身小动脉扩张、毛细血管渗漏与血压骤降（分布性休克）。',
          meaningEn: 'Allergen-IgE cross-linking triggers explosive histamine release within minutes, causing vasodilation, capillary leak, and MAP crash.',
        },
        {
          nameZh: 'Poiseuille 上气道水肿四次方阻力律与肾上腺素拮抗',
          nameEn: "Poiseuille's Upper-Airway Resistance & Epinephrine Rescue",
          formula: 'R_airway / R₀ = (r₀ / r)⁴,  Epi 0.3 mg IM: α₁↑ SVR + β₂↑ Bronchodilation',
          meaningZh: '喉部疏松黏膜每肿厚几毫米，通气阻力就按半径四次方暴增至数十倍；大腿外侧肌注肾上腺素可双向逆转休克与喉水肿。',
          meaningEn: 'Laryngeal edema multiplies airflow resistance as 1/r⁴; IM epinephrine restores α₁ vascular tone and β₂ airway/mast-cell stability.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》免疫与超敏反应章节（第 35 章）',
        'WAO 2020 严重过敏反应（Anaphylaxis）指导意见与人卫版《医学免疫学》I 型超敏反应',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Resistance of the Body to Infection & Allergy (Ch. 35)',
        'WAO 2020 Anaphylaxis Guidance — First-Line Intramuscular Epinephrine & Airway Pathophysiology',
      ],
      simplificationsZh: [
        '将组胺、白三烯、血小板活化因子（PAF）等多介质级联集总为单一组胺爆发指数，未模拟双相迟发过敏反应。',
        '肾上腺素剂量按成人标准 0.3 mg 大腿外侧肌注归一化，未涵盖儿童按体重给药或静脉输注方案。',
        '出现声音嘶哑、喉头紧缩、喘鸣或头晕晕厥等严重过敏征象时，须立即急救处理并呼叫 120/急救服务。',
      ],
      simplificationsEn: [
        'Lumps histamine, leukotrienes, and PAF cascades into one mediator burst index and omits biphasic late reactions.',
        'Normalizes epinephrine around an adult 0.3 mg IM reference, excluding pediatric weight-based or IV dosing protocols.',
        'Hoarseness, throat tightness, stridor, or syncope after allergen exposure require immediate emergency intervention.',
      ],
    },
  },

  airway: {
    scale: {
      dimensionLabelZh: '咽喉至膈肌矢状剖面 ~28 cm · 声门裂宽 ~12 mm',
      dimensionLabelEn: 'Pharynx-to-Diaphragm ~28 cm · Glottis ~12 mm',
      barLengthLabel: '5 cm',
      analogyZh: '声门窄口仅约一颗大号蓝莓直径，异物卡死即断气',
      analogyEn: 'The glottic choke point is roughly the width of a large blueberry',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Boyle 气体定律（海姆立克胸内气炮压力）',
          nameEn: "Boyle's Law (Heimlich Subglottic Air-Cannon)",
          formula: 'ΔP = 1033 × (ΔV / (V_FRC − ΔV)) × 0.34 cmH₂O  (V_FRC ≈ 2.3 L)',
          meaningZh: '向内向上冲击上腹顶起膈肌，瞬间压缩肺内约 2.3 L 功能残气量，产生高压向上气流把异物“顶飞”。',
          meaningEn: 'Inward-upward abdominal thrusts elevate the diaphragm, compressing ~2.3 L functional residual air into an upward clearing jet.',
        },
        {
          nameZh: '非完全梗阻有效咳嗽阈值',
          nameEn: 'Partial vs. Complete Obstruction Cough Threshold',
          formula: 'Airflow% ∝ (1 − Obstruction%)^1.55  (Obstruction < 68% ⇒ effective cough)',
          meaningZh: '能发声咳嗽说明气道未完全堵死，鼓励用力咳嗽远比拍背/喝水安全；灌水或直立拍背反而靠重力把异物楔得更深。',
          meaningEn: 'Audible coughing means airflow remains sufficient for self-clearance; water or upright back slaps wedge the bolus deeper.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》肺通气力学与吞咽反射（第 38、64 章）',
        'AHA / ERC 异物气道梗阻（FBAO）国际急救指南主题',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Pulmonary Ventilation & Deglutition (Ch. 38 & 64)',
        'AHA / ERC Foreign-Body Airway Obstruction (FBAO) First-Aid Guidelines',
      ],
      simplificationsZh: [
        '将胸壁顺应性与声门漏气简化为固定传递系数（0.34），未区分成人、孕妇/肥胖者（改胸部冲击）与 1 岁以下婴儿手法差异。',
        '未模拟声带痉挛、鱼刺等锐器刺穿黏膜的局部解剖力学，也未纳入意识丧失后转入 CPR 的流程。',
        '真实气道梗阻急救请严格遵循最新红十字会/AHA 实操培训指南，施救后均建议就医排查内脏或咽喉损伤。',
      ],
      simplificationsEn: [
        'Uses a lumped chest-wall transfer factor (0.34) and does not separate adult, pregnancy/obesity chest-thrust, or infant protocols.',
        'Omits laryngospasm, sharp foreign-body mucosal perforation mechanics, and unconsciousness transition to CPR.',
        'Real choking emergencies must follow certified AHA/Red Cross hands-on protocols and post-rescue medical evaluation.',
      ],
    },
  },

  vein: {
    scale: {
      dimensionLabelZh: '小腿深静脉管径 ~8 mm · 瓣膜段长 ~4 cm',
      dimensionLabelEn: 'Deep Calf Vein ~8 mm dia · Segment ~4 cm',
      barLengthLabel: '10 mm',
      analogyZh: '管腔粗细约一根珍珠奶茶吸管',
      analogyEn: 'Roughly the diameter of a bubble-tea straw',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: '下肢静脉静水压柱与小腿肌泵定律',
          nameEn: 'Venous Hydrostatic Column & Skeletal Muscle Pump',
          formula: 'P_ankle ≈ 90 mmHg (static) → 25–34 mmHg (20–30 ankle pumps/h)',
          meaningZh: '静坐时重力在脚踝堆积近 90 mmHg 静水压；收缩小腿肌挤压单向瓣膜，像接力水泵把淤血泵回心脏。',
          meaningEn: 'Motionless sitting builds ~90 mmHg hydrostatic load at the ankle; rhythmic calf pumping empties one-way valves back to the heart.',
        },
        {
          nameZh: 'Virchow 血栓三要素（淤滞项）与剪切脱落风险',
          nameEn: "Virchow's Triad (Stasis) & Embolic Shear Risk",
          formula: 'Occlusion% = 94 · (1 − exp(−(Stasis / 5.4)^1.85))',
          meaningZh: '超过 2 小时不动令瓣膜窦陷入缺氧淤滞并滋生血栓；此时暴力按摩或热敷小腿会施加剪切力，把松脆血栓冲进肺动脉引发肺栓塞。',
          meaningEn: 'Immobilization >2 h fosters hypoxic valve-sinus clots; massaging or heating a swollen DVT calf shears clots toward the lungs (PE).',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》静脉回流、静脉瓣膜与骨骼肌泵（第 15 章）',
        '人卫版《病理学》血栓形成（Virchow 三要素）与《外科学》深静脉血栓章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Venous Valves & Skeletal Muscle Pump (Ch. 15)',
        'PMPH Pathology — Thrombosis (Virchow Triad) & Vascular Surgery DVT / Pulmonary Embolism',
      ],
      simplificationsZh: [
        '聚焦 Virchow 三要素中的“血流淤滞”与机械揉按脱落，未定量纳入高凝状态（肿瘤/术后/口服雌激素/抗磷脂抗体）或内皮损伤。',
        '未模拟抗凝药物干预或 D-二聚体/下肢加压超声的诊断阈值曲线。',
        '单侧小腿突发肿胀（周径差 ≥ 3 cm）、压痛发热严禁按摩热敷，伴胸痛气促应立即急诊排查肺栓塞。',
      ],
      simplificationsEn: [
        'Focuses on venous stasis and mechanical shear, omitting hypercoagulability factors (malignancy, surgery, estrogen, thrombophilia).',
        'Does not model anticoagulation pharmacology or clinical D-dimer / duplex ultrasound diagnostic pathways.',
        'Never massage or apply heat to a unilaterally swollen, tender calf; dyspnea or chest pain requires emergency PE rule-out.',
      ],
    },
  },

  spine: {
    scale: {
      dimensionLabelZh: 'L4–L5 椎体宽 ~4.5 cm · 椎间盘厚 ~10 mm',
      dimensionLabelEn: 'L4–L5 Vertebra ~4.5 cm wide · Disc ~10 mm thick',
      barLengthLabel: '2 cm',
      analogyZh: '椎间盘厚度约两块叠起的橡皮擦，却承托上半身全部杠杆力',
      analogyEn: 'A disc barely 1 cm thick absorbs the entire upper-body lever torque',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Nachemson / Wilke 椎间盘内压杠杆模型',
          nameEn: 'Nachemson / Wilke Intradiscal Pressure Model',
          formula: 'P_disc = P₀ (0.48 MPa) + P_flexion + Load × LeverArm',
          meaningZh: '弯腰直腿搬重物时重心远离支点，竖脊肌被迫产生数倍拉力平衡力矩，L4–L5 盘内压可从 0.5 MPa 暴涨至 2.2+ MPa；屈髋屈膝可将力臂减半以上。',
          meaningEn: 'Straight-leg bending lengthens the moment arm, spiking L4–L5 pressure from ~0.5 to >2.2 MPa; hip-hinging sharply shortens the lever.',
        },
        {
          nameZh: '无血管椎间盘“海绵泵”渗透营养机制',
          nameEn: 'Avascular Disc Sponge-Effect Osmotic Diffusion',
          formula: 'Nutrition% = 100 − Penalty(P_sustained) − Penalty(StaticCreep)',
          meaningZh: '成人椎间盘几乎无血管，依赖交替受压与卸载通过软骨终板“吸水吐水”换营养；久坐瘫坐持续高压会让髓核脱水退变。',
          meaningEn: 'Adult discs lack blood vessels and rely on cyclic load/unload fluid pumping across endplates; static slumped pressure starves them.',
        },
      ],
      textbookRefsZh: [
        'Nachemson (1976) & Wilke et al. (1999) 活体腰椎间盘内压生物力学研究主题',
        'Urban & Roberts (2003) 椎间盘退变与终板渗透营养及人卫版《外科学》腰椎间盘突出症章节',
      ],
      textbookRefsEn: [
        'Nachemson & Wilke In-Vivo Lumbar Intradiscal Pressure Biomechanics',
        'Urban & Roberts Intervertebral Disc Nutrition & Degeneration; Adams & Dolan Spine Mechanics',
      ],
      simplificationsZh: [
        '以 L4–L5 单节段矢状面屈曲与后外侧突出作为代表，未纳入轴向扭转剪切、小关节突退变或椎管天生狭窄差异。',
        '神经根压迫百分比仅反映机械占位趋势，未包含髓核化学性神经根炎（磷脂酶 A2/TNF-α）导致的无明显突出却剧痛现象。',
        '出现下肢肌力进行性下降、足下垂或鞍区麻木、大小便失禁（马尾综合征）须立即急诊骨科/脊柱外科评估。',
      ],
      simplificationsEn: [
        'Represents L4–L5 sagittal flexion only, omitting axial torsion, facet arthropathy, and congenital spinal stenosis.',
        'Nerve compression models mechanical bulge without chemical radiculitis (inflammatory cytokines causing pain despite modest bulge).',
        'Progressive leg weakness, foot drop, or saddle numbness/incontinence (cauda equina) require urgent surgical evaluation.',
      ],
    },
  },

  thyroid: {
    scale: {
      dimensionLabelZh: '单侧腺叶高 ~5 cm（滤泡放大直径 ~200 μm）',
      dimensionLabelEn: 'Lobe ~5 cm tall (Follicle inset ~200 μm)',
      barLengthLabel: '2 cm',
      analogyZh: '整座“代谢油门”如一只轻伏在气管前的小蝴蝶',
      analogyEn: 'Shaped like a small butterfly resting across the front of the trachea',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '下丘脑-垂体-甲状腺轴（HPT）对数线性负反馈律',
          nameEn: 'HPT-Axis Log-Linear Negative Feedback Law',
          formula: 'log₁₀(TSH) ≈ 0.27 − 0.145 × (FT4 − 16.5)',
          meaningZh: 'FT4 每小幅变动，垂体 TSH 就呈十倍级反向放大：因此甲减看化验单是“TSH 飙高、FT4 偏低”，甲亢则是“TSH 压到近零”。',
          meaningEn: 'Pituitary TSH amplifies small FT4 shifts logarithmically in reverse: hypothyroidism shows high TSH/low FT4; hyperthyroidism suppresses TSH.',
        },
        {
          nameZh: 'T3 核受体代谢与心肌 β₁ 受体上调',
          nameEn: 'T3 Metabolic Drive & Myocardial β₁ Upregulation',
          formula: 'BMRΔ% ∝ (FT4 − 16.5),  HR_rest = 72 + 0.88·BMRΔ% + Sympathetic × β₁_sens',
          meaningZh: '甲状腺素不仅拉高全身基础耗氧，还增加心肌肾上腺素受体数量，使甲亢遇感染或应激时易滑向甲状腺危象。',
          meaningEn: 'Thyroid hormone elevates BMR and upregulates cardiac β₁ receptors, amplifying catecholamine surges into thyroid storm under stress.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》甲状腺代谢激素与 HPT 轴反馈调节（第 77 章）',
        '人卫版《生理学》内分泌章节与 ATA 甲状腺疾病诊疗指南科普主题',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Thyroid Metabolic Hormones (Ch. 77)',
        'PMPH Physiology Endocrine System & ATA Thyroid Dysfunction Guidelines',
      ],
      simplificationsZh: [
        '采用稳态原发性甲功模型，未涵盖中枢性（垂体/下丘脑病变）甲减、亚临床异常或结合球蛋白（TBG）波动影响。',
        '碘供应因子仅作平滑经验近似，未细化急性 Wolff-Chaikoff 阻滞与 Jod-Basedow 效应的时间窗动力学。',
        '化验单参考区间因检测平台和孕期而异，切勿自行增减优甲乐或抗甲状腺药物剂量。',
      ],
      simplificationsEn: [
        'Models primary thyroid axis steady state only, omitting central pituitary disorders, TBG shifts, and subclinical trajectories.',
        'Iodine effects are smoothed rather than resolving acute Wolff-Chaikoff escape or Jod-Basedow time courses.',
        'Lab reference ranges vary by assay and pregnancy; never self-adjust levothyroxine or antithyroid medications.',
      ],
    },
  },

  tooth: {
    scale: {
      dimensionLabelZh: '磨牙牙冠宽 ~10 mm · 牙本质小管 ~2 μm',
      dimensionLabelEn: 'Molar Crown ~10 mm wide · Tubules ~2 μm',
      barLengthLabel: '5 mm',
      analogyZh: '牙冠宽度约一颗花生仁，内部藏着数万根微米级神经液管',
      analogyEn: 'Crown is roughly peanut-sized, packed with tens of thousands of micron tubules',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Stephan 菌斑 pH 曲线与脱矿临界 pH',
          nameEn: 'Stephan Plaque pH Curve & Critical Demineralization pH',
          formula: 'pH_crit = 5.52 (Hydroxyapatite) → 4.80 (Fluorapatite)',
          meaningZh: '每次抿甜饮都会把菌斑 pH 砸到 5.5 以下持续约半小时；少量多频全天小口啜饮，比一顿集中吃完伤牙得多。',
          meaningEn: 'Each sugar sip drops plaque pH below 5.5 for ~30 min; frequent sipping keeps enamel in a continuous acid bath.',
        },
        {
          nameZh: 'Brännström 牙本质流体动力学假说与闭腔髓压',
          nameEn: 'Brännström Hydrodynamic Theory & Closed-Chamber Pulp Pressure',
          formula: 'FluidVel ∝ ThermalStimulus × LesionExposure;  P_pulp ∈ [10, 58] mmHg',
          meaningZh: '冷热酸甜引起暴露的牙本质小管内液体急速流动，牵拉神经末梢触发瞬痛；一旦龋坏穿髓，硬壳内血管充血无处泄压，夜间平躺剧烈跳痛。',
          meaningEn: 'Thermal/osmotic shifts drive rapid fluid flow in open dentin tubules; once inflamed inside a rigid chamber, pulp pressure surges with throbbing pain.',
        },
      ],
      textbookRefsZh: [
        'Stephan (1940) 菌斑 pH 动力学与 Brännström 牙本质敏感流体动力学理论',
        '人卫版《牙体牙髓病学》龋病脱矿/再矿化机制与急性牙髓炎章节',
      ],
      textbookRefsEn: [
        'Stephan (1940) Plaque pH Kinetics & Brännström Hydrodynamic Theory of Dentin Sensitivity',
        'Cariology & Endodontics — Enamel Demineralization/Remineralization & Acute Pulpitis',
      ],
      simplificationsZh: [
        '将 120 分钟典型进食/啜饮窗口外推至全天 12 小时累计酸浴时间，未区分个体唾液流速、口干症或胃食管反流酸蚀。',
        '未模拟根尖周脓肿扩散或牙周袋骨吸收等牙周病机制。',
        '已形成实质龋洞或出现自发痛、夜间痛时，刷牙含氟无法逆转牙髓炎，须尽快由口腔科规范治疗。',
      ],
      simplificationsEn: [
        'Extrapolates a 120-minute intake window to daily acid exposure, omitting xerostomia, individual salivary flow, and reflux erosion.',
        'Does not model periapical abscess spread or periodontal bone loss.',
        'Once frank cavitation or spontaneous nocturnal pain occurs, fluoride cannot reverse pulpitis; prompt dental care is required.',
      ],
    },
  },

  gallbladder: {
    scale: {
      dimensionLabelZh: '胆囊长 ~8 cm × 宽 ~3.5 cm · 胆囊管宽 ~3 mm',
      dimensionLabelEn: 'Gallbladder ~8 × 3.5 cm · Cystic Duct ~3 mm',
      barLengthLabel: '2 cm',
      analogyZh: '约一颗小鸭梨大小，出口颈部细如半根吸管',
      analogyEn: 'Roughly the size of a small pear with a narrow straw-sized neck',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '胆汁浓缩指数与 Admirand-Small 胆固醇饱和度（CSI）',
          nameEn: 'Bile Concentration & Cholesterol Saturation Index (CSI)',
          formula: 'Fold = 2.6 + 9.2·(1 − e⁻ʰ/⁸·⁸),  CSI > 1.0 ⇒ Crystal Nucleation',
          meaningZh: '长期不吃早餐或极低脂饮食令胆囊超 12 小时不排空，黏膜持续抽水使胆汁高度浓缩，胆固醇越过胶束溶解度析出滚雪球成石。',
          meaningEn: 'Fasting >12 h or zero-fat diets halt emptying; mucosal water reabsorption concentrates bile past CSI 1.0 so cholesterol crystals precipitate.',
        },
        {
          nameZh: '十二指肠 CCK 收缩与颈部嵌顿等长痉挛压',
          nameEn: 'Duodenal CCK Contraction & Neck-Impaction Wall Tension',
          formula: 'CCK% ∝ 1 − exp(−(Fat / 24)^1.25),  P_lumen = P₀ + P_spasm(CCK × Block)',
          meaningZh: '油腻大餐触发大量 CCK 强力挤压胆囊；一旦结石卡死狭窄胆囊颈，囊壁对着死胡同猛烈收缩，腔内压飙升引发右上腹剧烈胆绞痛。',
          meaningEn: 'Fatty meals surge CCK to contract the gallbladder; if a stone wedges the cystic neck, isometric spasm spikes pressure into biliary colic.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》肝脏胆汁分泌与胆囊排空调节（第 65 章）',
        '东京指南（TG18）急性胆囊炎/胆管炎分级原则与人卫版《外科学》胆道结石章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Secretion of Bile & Gallbladder Emptying (Ch. 65)',
        'Tokyo Guidelines (TG18) for Acute Cholecystitis/Cholangitis & Admirand–Small Cholesterol Solubility',
      ],
      simplificationsZh: [
        '以最常见的胆固醇结石为例，未单独建模胆色素结石（溶血/感染相关）或胆囊息肉病变。',
        '结石直径与颈部嵌顿进度为连续教学映射，真实临床中小结石（<5 mm）反而更易滑入胆总管诱发梗阻或胰腺炎。',
        '右上腹剧痛超 6 小时不缓解，或伴寒战高热、眼白皮肤发黄（Charcot 三联征）须立即急诊，严禁硬扛或盲目“排石偏方”。',
      ],
      simplificationsEn: [
        'Focuses on cholesterol gallstones and omits pigment stones (hemolysis/infection) or gallbladder polyps.',
        'Maps stone growth continuously; clinically, small mobile stones (<5 mm) often carry higher common-bile-duct migration risk.',
        'Right-upper-quadrant pain lasting >6 h, fever/chills, or jaundice (Charcot triad) requires urgent care; avoid unproven "flush" remedies.',
      ],
    },
  },

  pancreas: {
    scale: {
      dimensionLabelZh: '胰腺全长 ~15 cm（胰岛放大直径 ~150 μm）',
      dimensionLabelEn: 'Pancreas ~15 cm long (Islet inset ~150 μm)',
      barLengthLabel: '3 cm',
      analogyZh: '横卧胃后约一根香蕉长短，却同时肩负血糖与强力消化酶工厂',
      analogyEn: 'Roughly banana-length behind the stomach, housing microscopic islets and enzyme ducts',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '餐后血糖过山车与外周胰岛素抵抗（HOMA-IR）',
          nameEn: 'Postprandial Glycemic Excursion & HOMA-IR Model',
          formula: 'HOMA-IR ≈ 0.85 × (100 / Sens%)^1.08,  PeakGlu = Fasting + Spike(GL) + IR_penalty',
          meaningZh: '高升糖精制碳水引爆胰岛素过冲，敏感人群易在餐后 2–3 小时跌入反应性低血糖犯困；外周 GLUT4 失灵则令血糖长期滞留高位。',
          meaningEn: 'High-GI loads trigger insulin overshoot and 2–3 h reactive dips; peripheral insulin resistance forces hyperinsulinemia yet leaves glucose high.',
        },
        {
          nameZh: 'Vater 壶腹共同通道高压与胰蛋白酶原提前自激活',
          nameEn: 'Ampulla of Vater Obstruction & Trypsinogen Auto-Activation',
          formula: 'P_duct > 36 mmHg ⇒ Trypsinogen → Trypsin (Intrapancreatic Activation)',
          meaningZh: '正常消化酶以无活性酶原锁在管内直到进小肠才解锁；暴饮暴食加酗酒令 Oddi 括约肌痉挛、管压飙破 40 mmHg，酶原在胰腺内提前引爆。',
          meaningEn: 'Digestive enzymes stay locked as inactive zymogens until reaching the duodenum; binge fat/alcohol spikes duct pressure >40 mmHg, triggering autodigestion.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》胰腺外分泌（第 65 章）与胰岛素/血糖稳态（第 79 章）',
        '修订版亚特兰大急性胰腺炎分类标准与人卫版《内科学》糖尿病/急性胰腺炎章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Pancreatic Secretion (Ch. 65) & Insulin (Ch. 79)',
        'Revised Atlanta Classification of Acute Pancreatitis & PMPH Internal Medicine',
      ],
      simplificationsZh: [
        '餐后 0–240 分钟血糖与胰岛素曲线采用分段高斯-指数近似，未完整模拟肠促胰素（GLP-1/GIP）与胰高血糖素反向调节。',
        '未纳入 1 型糖尿病自身免疫 β 细胞衰竭、高甘油三酯血症（>11.3 mmol/L）单独诱发胰腺炎等特殊路径。',
        '暴饮暴食或饮酒后突发上腹刀割样剧痛向腰背部放射、伴剧烈呕吐须立即禁食禁水急诊，切勿自行吃止痛药硬扛。',
      ],
      simplificationsEn: [
        'Approximates 0–240 min glucose/insulin curves with Gaussian-exponential envelopes, omitting GLP-1/GIP and glucagon dynamics.',
        'Does not model Type 1 autoimmune beta-cell loss or isolated hypertriglyceridemic pancreatitis.',
        'Sudden severe epigastric pain radiating to the back with vomiting after binge eating/drinking is an emergency; stay NPO and seek care.',
      ],
    },
  },

  tumor: {
    scale: {
      dimensionLabelZh: '上皮层厚 ~150–300 μm · 基底膜厚 ~0.1 μm',
      dimensionLabelEn: 'Epithelium ~150–300 μm · Basement Membrane ~0.1 μm',
      barLengthLabel: '100 μm',
      analogyZh: '决定原位癌与浸润癌生死分界的基底膜，薄至头发丝的千分之一',
      analogyEn: 'The basement membrane dividing Stage 0 from invasion is ~1/1000th a hair thick',
      scaleTier: 'micro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '基底膜完整性临界拐点（原位癌 vs 浸润癌）',
          nameEn: 'Basement Membrane Breach Inflection (CIS vs. Invasive)',
          formula: 'Score ≤ 42 (Intact BM): 5-yr ~96–99%;  > 42 (MMP Breach): Metastasis↑',
          meaningZh: '只要异常细胞仍被薄如蝉翼的 IV 型胶原基底膜锁在上皮层内，就接触不到深层血管淋巴管，早筛切除治愈率极高。',
          meaningEn: 'While atypical clones stay above the intact Type IV collagen basement membrane, vascular spread is ~0% and early excision is highly curative.',
        },
        {
          nameZh: 'VEGF 新生血管与 PD-1/PD-L1 免疫逃逸',
          nameEn: 'VEGF Angiogenesis & PD-1/PD-L1 Immune Escape',
          formula: 'ImmuneClearance% = 96 − 0.76·PDL1% − 14·BreachFrac',
          meaningZh: '穿破基底膜后肿瘤释放 VEGF 拉来毛细血管供氧与出逃，同时高表达 PD-L1 给巡逻 CD8⁺ T 细胞“踩刹车”。',
          meaningEn: 'Post-breach VEGF recruits stromal blood vessels while PD-L1 camouflage puts the brakes on patrolling CD8⁺ cytotoxic T cells.',
        },
      ],
      textbookRefsZh: [
        'Hanahan & Weinberg《Hallmarks of Cancer》肿瘤演进与免疫逃逸经典框架',
        '《Robbins & Cotran 病理学基础》肿瘤章节及 USPSTF / 国家癌症中心循证早筛指南主题',
      ],
      textbookRefsEn: [
        'Hanahan & Weinberg — Hallmarks of Cancer (Cell) Multi-Step Carcinogenesis & Immune Evasion',
        'Robbins & Cotran Pathologic Basis of Disease & USPSTF / NCCN Evidence-Based Screening Guidelines',
      ],
      simplificationsZh: [
        '展示的是上皮源性实体瘤的共性组织学演进示意，不同癌种（如甲状腺癌 vs 胰腺癌）真实 5 年生存率与演进速度差异极大。',
        '将复杂的抑癌基因（p53/Rb）、基质金属蛋白酶（MMP）与肿瘤微环境压缩为 3 个连续教学参数。',
        '本模型旨在阐明循证防癌早筛的生物学原理，不替代个体化肿瘤筛查方案、病理分期或肿瘤科诊疗决策。',
      ],
      simplificationsEn: [
        'Illustrates a generic epithelial carcinoma continuum; real 5-year survival varies dramatically across cancer types.',
        'Compresses multi-gene driver mutations, MMP families, and stromal immunology into three educational sliders.',
        'Explains why evidence-based early screening works; it does not replace personalized screening, staging, or oncology care.',
      ],
    },
  },

  pelvis_male: {
    scale: {
      dimensionLabelZh: '睾丸纵径 ~4.5 cm · 精索剖段 ~8 cm',
      dimensionLabelEn: 'Testis ~4.5 cm long · Spermatic Cord ~8 cm',
      barLengthLabel: '2 cm',
      analogyZh: '睾丸大小约一颗鸽蛋，全靠上方一根扭转即断血的精索悬吊',
      analogyEn: 'Roughly pigeon-egg sized, suspended by a single twist-vulnerable vascular cord',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '静脉先闭、动脉后断的精索扭转梯度',
          nameEn: 'Venous-First Occlusion & Arterial Cutoff Gradient',
          formula: '180–270°: Venous Congestion First;  ≥ 360°: Arterial Flow < 20%',
          meaningZh: '薄壁低压的精索静脉最先被拧瘪，令白膜腔内压力暴涨并进一步掐断高压动脉血供。',
          meaningEn: 'Thin-walled veins collapse first, swelling pressure inside the rigid tunica albuginea until muscular arterial inflow shuts off.',
        },
        {
          nameZh: '6 小时黄金挽救时间窗（Logistic 衰减曲线）',
          nameEn: '6-Hour Golden Salvage Window',
          formula: 'Salvage% = 100 / (1 + (t / t₅₀)^k)  (Complete Torsion t₅₀ ≈ 8.3 h)',
          meaningZh: '发病 6 小时内手术复位保睾率可达 90%+，拖延超过 12 小时坏死率急剧飙升，时间就是器官。',
          meaningEn: 'Surgical detorsion within 6 hours achieves ~90%+ salvage; delays past 12 hours drive steep irreversible necrosis.',
        },
      ],
      textbookRefsZh: [
        '《Campbell-Walsh-Wein 泌尿外科学》急诊阴囊与睾丸扭转章节',
        '人卫版《外科学》泌尿男生殖系统急症与彩色多普勒超声评估原则',
      ],
      textbookRefsEn: [
        'Campbell-Walsh-Wein Urology — Acute Scrotum & Testicular Torsion Salvage Window',
        'PMPH Surgery — Spermatic Cord Torsion & Emergency Color Doppler Ultrasound',
      ],
      simplificationsZh: [
        '挽救率曲线依据临床回顾性统计趋势拟合（<6 h 约 90%+、>12 h 骤降），个体真实耐受缺血时间因扭转紧度与间歇复位而异。',
        '未纳入附睾睾丸炎、精索静脉曲张或腹股沟嵌顿疝的鉴别诊断算法。',
        '青少年及男性夜间或运动后突发单侧阴囊剧痛（可伴恶心呕吐）严禁热敷或不好意思拖延，必须立即急诊泌尿外科做彩超。',
      ],
      simplificationsEn: [
        'Salvage curve reflects clinical time-window trends; real tissue viability varies with twist tightness and intermittent detorsion.',
        'Does not perform differential diagnosis against epididymo-orchitis, varicocele, or incarcerated hernia.',
        'Sudden unilateral scrotal pain—especially at night or after exercise—requires immediate emergency urology/Doppler evaluation.',
      ],
    },
  },

  pelvis_female: {
    scale: {
      dimensionLabelZh: '子宫长 ~7.5 cm · 成熟黄体 ~2.5 cm',
      dimensionLabelEn: 'Uterus ~7.5 cm · Corpus Luteum ~2.5 cm',
      barLengthLabel: '2 cm',
      analogyZh: '子宫约一颗小鹅蛋，黄体期卵巢上充血的黄体如一颗紧绷的樱桃',
      analogyEn: 'Uterus is roughly egg-sized; a peak-luteal corpus luteum is a taut cherry-sized vascular sac',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '黄体期新生血管峰值与囊壁破裂阈值',
          nameEn: 'Luteal Neo-Angiogenesis Peak & Rupture Threshold',
          formula: 'Vascularity(d) ∝ exp(−((d − 22) / 3.8)²),  Stress = Vasc × Impact ≥ 0.34',
          meaningZh: '排卵后第 19–25 天黄体毛细血管极度丰富且壁薄；此时剧烈撞击、用力排便或同房使腹压骤升，易撕裂包膜引发腹腔内出血。',
          meaningEn: 'Days 19–25 peak fragile luteal capillaries; sudden abdominal pressure spikes can tear the capsule into intraperitoneal bleeding.',
        },
        {
          nameZh: '隐匿内出血休克指数（Shock Index）预警',
          nameEn: 'Occult Hemorrhage Shock Index Warning',
          formula: 'SI = HR / SBP  (Normal 0.5–0.7; > 0.9 Occult Bleed; ≥ 1.0 Shock)',
          meaningZh: '年轻女性代偿力强，失血 750 mL 前血压常看似正常，但心率已抢先狂飙；血液积聚道格拉斯窝会引起肛门坠胀感。',
          meaningEn: 'Young adults hold blood pressure steady early while HR rises first; blood pooling in the Pouch of Douglas triggers rectal pressure.',
        },
      ],
      textbookRefsZh: [
        '《Williams 妇科学》卵巢黄体破裂、急腹症与异位妊娠鉴别章节',
        '人卫版《妇产科学》卵巢黄体破裂与失血性休克监测原则',
      ],
      textbookRefsEn: [
        'Williams Gynecology — Ruptured Corpus Luteum, Hemoperitoneum & Ectopic Pregnancy Rule-Out',
        'PMPH Obstetrics & Gynecology — Luteal Hemorrhage & Shock Index Monitoring',
      ],
      simplificationsZh: [
        '假设 28 天标准月经周期（第 14 天排卵），未覆盖周期不规律、多囊卵巢或凝血功能异常/抗凝用药人群。',
        '血红蛋白下降模拟计入了急性期血液稀释滞后效应，但不能替代动态血常规与急诊盆腔超声检查。',
        '黄体期突发下腹剧痛伴肛门坠胀、头晕冷汗严禁盲目吃止痛药掩盖病情，须立即急诊并同步查血/尿 hCG 排除宫外孕。',
      ],
      simplificationsEn: [
        'Assumes a 28-day cycle (ovulation Day 14), omitting irregular cycles, PCOS, and coagulopathy or anticoagulant use.',
        'Hemoglobin drop accounts qualitatively for hemodilution lag and cannot replace serial CBC and emergency pelvic ultrasound.',
        'Sudden lower abdominal pain with rectal pressure or dizziness requires emergency care and hCG testing to rule out ectopic pregnancy.',
      ],
    },
  },

  knee: {
    scale: {
      dimensionLabelZh: '股骨髁宽 ~7.5 cm · 透明软骨厚 ~3.5 mm',
      dimensionLabelEn: 'Femoral Condyle ~7.5 cm · Cartilage ~3.5 mm',
      barLengthLabel: '2 cm',
      analogyZh: '承担数倍体重的软骨垫层仅约 2 枚硬币厚，且内部没有血管再生慢',
      analogyEn: 'Shock-absorbing hyaline cartilage is barely 2 coins thick and avascular',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '股四头肌减载与胫股接触应力模型',
          nameEn: 'Quadriceps Offload & Tibiofemoral Contact Stress',
          formula: 'EffectiveLoad = Load × (1 − 0.36 × RehabSupport%),  σ_contact ∈ [1.1, 7.8] MPa',
          meaningZh: '强健的股四头肌与半月板环向张力可分担约三成以上冲击载荷；深蹲急停或肌力薄弱时接触应力骤升加速软骨磨损。',
          meaningEn: 'Strong quadriceps and meniscus hoop stress offload >30% of impact; unguarded deep-flexion loading spikes contact stress and wear.',
        },
        {
          nameZh: '血尿酸 420 μmol/L 生理溶解度阈值与晶体析出',
          nameEn: '420 μmol/L Monosodium Urate Solubility Threshold',
          formula: 'Saturation% = (UA / Threshold_eff) × 100%,  Threshold₀ = 420 μmol/L',
          meaningZh: '37°C 时血尿酸溶解上限约 420 μmol/L；受凉脱水会进一步压低局部溶解度，析出的针状尿酸盐晶体激活 NLRP3 炎症小体引发痛风剧痛与积液。',
          meaningEn: 'Plasma urate saturates near 420 μmol/L (lower when cold/dehydrated); needle-like MSU crystals trigger NLRP3 acute gout synovitis.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》嘌呤/尿酸代谢与滑膜关节力学主题',
        '人卫版《外科学》膝关节半月板/骨关节炎与《内科学》痛风晶体性关节炎章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Purine/Urate Metabolism & Joint Mechanics',
        'PMPH Orthopedics & Internal Medicine — Meniscal Load Sharing & Acute Gouty Synovitis',
      ],
      simplificationsZh: [
        '将膝关节力学集总为单轴胫股接触应力，未单独计算髌股关节压力或前/后交叉韧带（ACL/PCL）断裂不稳力学。',
        '尿酸盐溶解度受关节局部温度、pH 与既往微痛风石影响，部分患者血尿酸在急性发作期也可能短暂回落至 420 以下。',
        '关节突发红肿热痛伴发热、完全不能负重或交锁卡顿须及时骨科/风湿免疫科就诊，排除化脓性关节炎或韧带撕裂。',
      ],
      simplificationsEn: [
        'Lumps knee mechanics into tibiofemoral stress without separate patellofemoral or ACL/PCL instability kinematics.',
        'Local temperature, pH, and existing tophi modulate flares; serum urate can even dip transiently during an acute gout attack.',
        'Hot swollen joints with fever, inability to bear weight, or mechanical locking require prompt clinical evaluation to rule out septic arthritis.',
      ],
    },
  },

  colon: {
    scale: {
      dimensionLabelZh: '结肠管径 ~5.5 cm（肠隐窝放大深 ~300 μm）',
      dimensionLabelEn: 'Colon Lumen ~5.5 cm (Crypt inset ~300 μm)',
      barLengthLabel: '2 cm',
      analogyZh: '肠管粗细约手腕大小，每天从约 1.5 L 食糜中精密回收 90% 水分',
      analogyEn: 'Roughly wrist-wide, reclaiming ~90% of 1.5 L daily chyme water',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '结肠传输时间-水分重吸收指数动力学',
          nameEn: 'Transit-Time Water Reabsorption Kinetics',
          formula: 'W_abs = W_max·(1 − e⁻ᵏ·ᵗ)  (1500 mL inflow; 24–36 h ⇒ ~1350 mL, Bristol 4)',
          meaningZh: '传输过慢（>65 h）被抽干成硬球便秘（Bristol 1–2）；传输过快（<10 h）来不及吸水呈水样腹泻（Bristol 6–7）。',
          meaningEn: 'Slow transit (>65 h) over-desiccates stool (Bristol 1–2); rapid transit (<10 h) cuts absorption short into diarrhea (Bristol 6–7).',
        },
        {
          nameZh: '膳食纤维发酵短链脂肪酸（丁酸）黏液屏障',
          nameEn: 'Dietary Fiber → Butyrate (SCFA) Mucin Barrier',
          formula: 'Butyrate (mM) ∝ Fiber^0.88  (~70% Colonocyte ATP + MUC2 Barrier)',
          meaningZh: '有益菌发酵膳食纤维产出的丁酸是肠上皮主力燃料；长期低纤维会饿瘦菌群，迫使细菌啃噬内层无菌黏液屏障。',
          meaningEn: 'Commensal fermentation of fiber generates butyrate (~70% of colonocyte fuel), sustaining goblet-cell MUC2 mucus defense.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》结肠运动、水电解质吸收与排便反射（第 64、66 章）',
        '人卫版《生理学》大肠消化吸收章节及结直肠腺瘤-癌变序列筛查共识主题',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Colonic Absorption & Motility (Ch. 64 & 66)',
        'PMPH Physiology Large Intestine Function & Colorectal Adenoma-Carcinoma Screening Guidelines',
      ],
      simplificationsZh: [
        '以 1500 mL/日回盲部食糜输入为基准，未纳入霍乱毒素等主动分泌性腹泻（超越吸收上限）或炎症性肠病（IBD）免疫机制。',
        '息肉风险评分仅为展示低纤维、慢性炎症与适龄肠镜（≥45 岁）关联的科普指数，不等于个体患癌概率预测。',
        '出现便血/黑便、大便习惯或性状持续改变、不明原因消瘦贫血应及时消化内科评估，切勿仅靠通便保健品掩盖。',
      ],
      simplificationsEn: [
        'Baselines 1500 mL/day ileocecal inflow and omits secretory diarrheas (e.g., enterotoxins) or inflammatory bowel disease immunology.',
        'Polyp risk score illustrates why fiber and age ≥45 screening colonoscopy matter; it is not an individualized cancer risk calculator.',
        'Rectal bleeding, persistent bowel-habit changes, or unexplained weight loss/anemia warrant prompt gastroenterology evaluation.',
      ],
    },
  },

  sinus: {
    scale: {
      dimensionLabelZh: '鼻腔高 ~5 cm · 窦口鼻道复合体（OMC）仅 ~2–4 mm',
      dimensionLabelEn: 'Nasal Cavity ~5 cm · OMC Ostium ~2–4 mm',
      barLengthLabel: '10 mm',
      analogyZh: '整座上颌窦的排水高窗仅约半颗绿豆宽，微肿即堵',
      analogyEn: 'The maxillary sinus drainage port is barely half a mung bean wide',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Poiseuille 鼻窦口与鼻气道四次方传导律',
          nameEn: "Poiseuille's r⁴ Ostium & Nasal Airway Conductance",
          formula: 'Patency% ∝ r_OMC⁴,  R_nasal = 0.18 / r_airway⁴  (kPa/L/s)',
          meaningZh: 'OMC 窦口天然仅 2–4 mm 且位于上颌窦高处；黏膜哪怕只肿厚不到 1 mm，通畅度就按半径四次方骤降并形成负压或积脓高压。',
          meaningEn: 'Because the OMC port is only 2–4 mm wide, slight mucosal edema collapses drainage conductance as r⁴ and traps vacuum or exudate pressure.',
        },
        {
          nameZh: '纤毛黏液毯清运速率（12–15 Hz）',
          nameEn: 'Mucociliary Escalator Beat Frequency (12–15 Hz)',
          formula: 'Drainage ∝ Patency% × (CBF / 13.5 Hz)',
          meaningZh: '上颌窦排水必须靠纤毛逆重力“刷”向高位窦口；干冷空气脱水令纤毛跌破 6 Hz 罢工，温热等渗生理盐水冲洗可冲走过敏原并恢复摆动。',
          meaningEn: 'Maxillary mucus clears uphill via 12–15 Hz ciliary beating; dry cold air stalls cilia (<6 Hz), whereas warm isotonic saline restores sweep.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》上呼吸道加温加湿与鼻阻力章节（第 38 章）',
        '人卫版《耳鼻咽喉头颈外科学》窦口鼻道复合体（OMC）与黏液纤毛清除机制',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Upper Airway Conditioning & Nasal Resistance (Ch. 38)',
        'Otolaryngology — Ostiomeatal Complex (OMC) Drainage & Mucociliary Clearance',
      ],
      simplificationsZh: [
        '采用单侧上颌窦/OMC 等效阻力近似，未模拟鼻中隔偏曲、鼻息肉占位或鼻周期左右交替充血节律。',
        '未区分病毒性上感、细菌性急性鼻窦炎与真菌球鼻窦炎的微生物动力学。',
        '洗鼻必须使用煮沸冷却水或无菌生理盐水（严禁用生自来水）；若伴高热、眶周红肿视力改变或剧烈头痛须立即急诊。',
      ],
      simplificationsEn: [
        'Models an equivalent maxillary-OMC pathway, omitting septal deviation, nasal polyps, and alternating nasal-cycle congestion.',
        'Does not distinguish viral, bacterial, or fungal sinus microbiology.',
        'Always use sterile or boiled-cooled water for saline irrigation (never raw tap water); orbital swelling, vision changes, or high fever require urgent care.',
      ],
    },
  },

  bladder: {
    scale: {
      dimensionLabelZh: '充盈膀胱径 ~9 cm（排尿阈值 ~400 mL）',
      dimensionLabelEn: 'Filled Bladder ~9 cm dia (Urge ~400 mL)',
      barLengthLabel: '3 cm',
      analogyZh: '充盈至想上厕所时约一个标准马克杯容量（350–400 mL）',
      analogyEn: 'At strong urge, holds roughly one standard coffee mug (350–400 mL)',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: '膀胱充盈压力容积曲线（Cystometrogram）与 Laplace 顺应平台',
          nameEn: 'Cystometrogram & Laplace Compliance Plateau',
          formula: 'P = 2T / r  (50–380 mL plateau ~9–15 cmH₂O; steep rise > 400 mL)',
          meaningZh: '逼尿肌凭借平滑肌应力松弛在 400 mL 内保持低压储尿；长期憋尿拉伤弹性后会抬高压力平台、增多残余尿并减弱排尿冲刷。',
          meaningEn: 'Detrusor stress-relaxation keeps pressure flat (~9–15 cmH₂O) up to ~400 mL; chronic holding stiffens the wall and increases residual urine.',
        },
        {
          nameZh: 'ADH 尿液渗透压浓缩与草酸钙相对过饱和度',
          nameEn: 'ADH Urine Concentration & Calcium Oxalate Supersaturation',
          formula: 'Osm ∈ [250, 1180] mOsm/kg,  RSS_Ox > 1.0 (Nucleation) / > 1.65 (Stone)',
          meaningZh: '饮水不足令尿液渗透压飙升至 1000+ mOsm/kg，草酸钙越过溶解阈值析出微晶；同时排尿冲刷骤减使逆行细菌快速倍增。',
          meaningEn: 'Low fluid intake concentrates urine >1000 mOsm/kg, driving oxalate crystallization while reduced voiding washout accelerates bacterial growth.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》排尿反射、膀胱测压曲线与尿液浓缩机制（第 26、31 章）',
        '人卫版《生理学》尿的浓缩稀释与排尿反射及《外科学》泌尿系结石章节',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Micturition Cystometrogram & Urine Concentration (Ch. 26 & 31)',
        'PMPH Physiology Urine Concentration/Micturition & Urology Nephrolithiasis/UTI Principles',
      ],
      simplificationsZh: [
        '以最常见的草酸钙结石与逆行尿路感染为代表，未区分尿酸石/感染石、良性前列腺增生（BPH）梗阻或神经源性膀胱。',
        '模型按健康成人肾浓缩能力设定饮水与渗透压关系，心衰、严重肾功能不全患者需遵医嘱限水，不可盲目大量喝水。',
        '出现排尿剧痛肉眼血尿、急性尿潴留或腰痛伴寒战高热（警惕肾盂肾炎）应尽快泌尿外科或急诊就医。',
      ],
      simplificationsEn: [
        'Focuses on calcium oxalate stones and ascending UTI, omitting uric-acid stones, prostatic obstruction (BPH), and neurogenic bladder.',
        'Assumes normal renal/cardiac handling; heart or advanced kidney disease patients must follow clinician fluid limits.',
        'Gross hematuria, acute urinary retention, or flank pain with fever/chills (possible pyelonephritis) require prompt medical evaluation.',
      ],
    },
  },

  bone: {
    scale: {
      dimensionLabelZh: '股骨头直径 ~4.8 cm · 单根骨小梁厚 ~150 μm',
      dimensionLabelEn: 'Femoral Head ~4.8 cm · Trabecula ~150 μm',
      barLengthLabel: '2 cm',
      analogyZh: '股骨头如一颗高尔夫球，内部却是顺着受力线编织的微米级桁架',
      analogyEn: 'Golf-ball-sized femoral head braced internally by micron-thin stress trusses',
      scaleTier: 'macro',
    },
    science: {
      governingLaws: [
        {
          nameZh: 'Wolff 骨重塑定律与 RANKL/OPG 偶联平衡',
          nameEn: "Wolff's Law & RANKL/OPG Remodeling Balance",
          formula: 'NetBalance = Osteoblast(Load, Ca/VitD) − Osteoclast(RANKL, PTH, Disuse)',
          meaningZh: '负重挤压刺激骨细胞抑制硬化蛋白，指挥成骨细胞沿主应力线加厚骨小梁；久坐废用、缺钙维 D 或绝经后雌激素骤降则令破骨细胞失控“拆墙”。',
          meaningEn: 'Mechanical loading signals osteoblasts to reinforce stress trusses; disuse, low Ca/Vit D, or estrogen drop lets osteoclast resorption outpace repair.',
        },
        {
          nameZh: 'Gibson-Ashby 多孔固体平方强度律与 WHO T 值',
          nameEn: 'Gibson-Ashby Quadratic Strength Law & WHO T-Score',
          formula: 'Strength% ∝ ρ_rel² × Quality,  Risk_10yr ∝ 3.5 · e⁻⁰·⁶⁷·ᵀ  (T ≤ −2.5 Osteoporosis)',
          meaningZh: '松质骨抗压强度与表观密度呈平方关系：骨量看似只丢三成，承重强度却已腰斩，每降 1 个 T 值骨折风险约翻倍。',
          meaningEn: 'Cancellous bone strength scales roughly with density squared: modest bone loss cuts strength sharply and roughly doubles fracture risk per −1 SD.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》甲状旁腺素、维生素 D、钙磷代谢与骨重塑（第 80 章）',
        'WHO 双能 X 线骨密度（DXA）T 值分级标准与 Gibson-Ashby 蜂窝固体力学原理',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — PTH, Vitamin D, Calcium & Bone Remodeling (Ch. 80)',
        'WHO DXA BMD T-Score Criteria & Gibson-Ashby Cellular Solids Mechanics',
      ],
      simplificationsZh: [
        '将长达数年的骨重塑动态压缩为稳态 T 值与强度映射，未纳入个体峰值骨量遗传基线、跌倒力学或双膦酸盐等药物干预。',
        '10 年骨折风险曲线为阐明指数增长规律的教学函数，不能替代临床完整 FRAX 评分或 DXA 骨密度检测。',
        '老年人轻微跌倒或弯腰后突发髋部/腰背剧痛、身高变矮驼背须及时骨科检查，严禁在确诊脆性骨折前强行负重。',
      ],
      simplificationsEn: [
        'Maps multi-year remodeling into steady-state T-score and strength curves, omitting peak bone mass genetics, fall mechanics, and antiresorptive drugs.',
        'The 10-year fracture curve illustrates exponential scaling and does not replace formal FRAX scoring or DXA scans.',
        'Hip or spine pain after minor falls, height loss, or kyphosis warrants orthopedic evaluation before attempting weight-bearing.',
      ],
    },
  },

  muscle: {
    scale: {
      dimensionLabelZh: '单条肌束宽 ~2 mm（放大肌节长 ~2.2 μm）',
      dimensionLabelEn: 'Fascicle ~2 mm wide (Sarcomere inset ~2.2 μm)',
      barLengthLabel: '1 mm',
      analogyZh: '肉眼可见的肌丝束仅如牙签粗细，由上万个微米级滑动马达串联',
      analogyEn: 'A toothpick-thin fascicle bundles thousands of micron-scale sarcomere motors',
      scaleTier: 'meso',
    },
    science: {
      governingLaws: [
        {
          nameZh: '离心收缩肌节 Z 线微撕裂与 24–72 h DOMS 峰值',
          nameEn: 'Eccentric Z-Line Microtear & 24–72 h DOMS Trajectory',
          formula: 'Microtear% ∝ EccentricLoad^1.55,  Peak DOMS ≈ 36–48 h',
          meaningZh: '运动产生的乳酸几小时内即清除；真正导致一两天后延迟酸痛的，是离心拉长下肌节 Z 线微损伤引发的修复性炎症水肿。',
          meaningEn: 'Lactate clears within hours; 24–72 h DOMS arises from eccentric Z-line microtears and localized remodeling inflammation.',
        },
        {
          nameZh: '急性期错误热敷/强揉渗出放大与 PEACE & LOVE 原则',
          nameEn: 'Acute Microvascular Rebound & PEACE & LOVE Recovery',
          formula: 'Edema% = BaseExudate × (1 + 1.28·Mistake^1.15),  Cramp ∝ HydrationDeficit^1.38',
          meaningZh: '拉伤/剧烈微损后 24–48 小时内大力揉搓或热敷会扩张破损微血管、冲散血小板栓子，成倍放大肿胀并拉长恢复期；脱水缺电解质则诱发 α 运动神经元异常高频放电抽筋。',
          meaningEn: 'Early heat or aggressive massage dilates torn capillaries and multiplies edema; hydration/electrolyte deficits disinhibit α-motor firing into cramps.',
        },
      ],
      textbookRefsZh: [
        '《Guyton & Hall 医学生理学》骨骼肌肌丝滑行与神经肌肉接头兴奋传递（第 6–7 章）',
        'Dubois & Esculier (BJSM 2020) 软组织损伤管理 PEACE & LOVE 循证框架',
      ],
      textbookRefsEn: [
        'Guyton & Hall Textbook of Medical Physiology — Skeletal Muscle Contraction & NMJ Excitation (Ch. 6–7)',
        'Dubois & Esculier (BJSM 2020) — Soft-Tissue Injury Management PEACE & LOVE Framework',
      ],
      simplificationsZh: [
        '将轻度运动后 DOMS 与急性微血管渗出纳入同一连续恢复模型，未区分完全肌腱/肌腹 III 度断裂或骨筋膜室综合征。',
        '抽筋风险融合了神经肌肉疲劳与水电解质失衡假说，未涵盖血管跛行或腰椎神经受压导致的夜间腿抽筋。',
        '运动后若尿色呈酱油/浓茶色（警惕横纹肌溶解），或局部迅猛瘀紫肿胀、触及凹陷缺损，须立即就医，切勿强行拉伸或揉按。',
      ],
      simplificationsEn: [
        'Models DOMS and acute microvascular exudate on one continuum, excluding full-thickness tears or compartment syndrome.',
        'Blends neuromuscular fatigue and electrolyte cramp drivers without vascular claudication or lumbar radiculopathy.',
        'Dark cola-colored urine (rhabdomyolysis warning), rapid bruising/swelling, or a palpable muscle defect requires immediate medical evaluation.',
      ],
    },
  },
};
