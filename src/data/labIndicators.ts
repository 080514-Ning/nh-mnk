import type { OrganId } from '../i18n/translations';

export type PresetParamsOverride = Record<string, number | string | boolean>;

export interface OrganPresetTarget {
  organId: OrganId;
  /** 0..4 maps to unified 5-step causal flow 01..05 */
  step: 0 | 1 | 2 | 3 | 4;
  paramsOverride: PresetParamsOverride;
  labelZh: string;
  labelEn: string;
  jumpReasonZh: string;
  jumpReasonEn: string;
}

export interface OrganDriverNote {
  organId: OrganId;
  roleZh: string;
  roleEn: string;
}

export type LabCategory =
  | 'metabolism'
  | 'cardiopulmonary'
  | 'hepatic_gi'
  | 'renal_urinary'
  | 'endocrine_bone'
  | 'hematology_immune';

export type LabDirectionKey = 'high' | 'low' | 'abnormal' | 'normal';

export interface LabDeviationConfig {
  direction: LabDirectionKey;
  /** Whether this direction generally represents an imbalance/risk state vs physiological homeostasis */
  isPathologic: boolean;
  labelZh: string;
  labelEn: string;
  shortActionZh: string;
  shortActionEn: string;
  mechanismZh: string;
  mechanismEn: string;
  /** Symptoms or body manifestations typically seen when this organ-driven deviation occurs */
  manifestationsZh: string[];
  manifestationsEn: string[];
  targets: OrganPresetTarget[];
  redFlagZh: string;
  redFlagEn: string;
}

export interface LabNumericRange {
  lowMax?: number;
  highMin?: number;
  step?: number;
  placeholderZh: string;
  placeholderEn: string;
}

export interface LabIndicatorItem {
  id: string;
  category: LabCategory;
  nameZh: string;
  nameEn: string;
  shortCode: string;
  aliases: string[];
  unit: string;
  refRangeZh: string;
  refRangeEn: string;
  /** Explicit physiological logic: which organs' mechanics govern this marker */
  organDrivers: OrganDriverNote[];
  numericCheck?: LabNumericRange;
  deviations: LabDeviationConfig[];
}

export const LAB_REF_DISCLAIMER = {
  zh: '一般成人参考区间，具体以检验科报告单为准；单项数值波动需结合生理状态与医生复查判断。',
  en: 'General adult reference range only; always verify against your lab report and clinical follow-up.',
};

export const LAB_CATEGORY_LABELS: Record<LabCategory | 'all', { zh: string; en: string }> = {
  all: { zh: '全部指标', en: 'All Markers' },
  metabolism: { zh: '糖脂尿酸', en: 'Metabolism' },
  hepatic_gi: { zh: '肝胆胰消化', en: 'Hepatic & GI' },
  cardiopulmonary: { zh: '心肺血压', en: 'Cardiopulmonary' },
  renal_urinary: { zh: '肾脏泌尿', en: 'Renal & Urinary' },
  endocrine_bone: { zh: '内分泌眼骨', en: 'Endocrine, Eye & Bone' },
  hematology_immune: { zh: '血常规与筛查', en: 'Blood & Screening' },
};

export const LAB_INDICATORS: LabIndicatorItem[] = [
  {
    id: 'alt_ast',
    category: 'hepatic_gi',
    nameZh: '谷丙 / 谷草转氨酶',
    nameEn: 'ALT / AST Transaminases',
    shortCode: 'ALT / AST',
    aliases: ['ALT', 'AST', 'GPT', 'GOT', '肝功能', '转氨酶', 'liver enzyme', 'transaminase'],
    unit: 'U/L',
    refRangeZh: '约 0–40 U/L（一般成人参考区间，具体以检验科报告单为准）',
    refRangeEn: 'Approx. 0–40 U/L (general adult reference; follow your lab report)',
    organDrivers: [
      {
        organId: 'liver',
        roleZh: '肝小叶 3 区细胞膜完整时酶留存胞内；代谢耗竭受损即释放入血',
        roleEn: 'Intact Zone-3 hepatocytes retain transaminases; cellular injury leaks them into blood',
      },
      {
        organId: 'gallbladder',
        roleZh: '胆道梗阻胆汁反压可继发肝细胞膜通透性增高',
        roleEn: 'Biliary outflow pressure secondarily stresses hepatocyte membranes',
      },
    ],
    numericCheck: {
      lowMax: 4.9,
      highMin: 40.1,
      step: 1,
      placeholderZh: '输入 ALT 数值，如 85',
      placeholderEn: 'Enter ALT value, e.g. 85',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑',
        labelEn: 'High ↑',
        shortActionZh: '进入肝脏解毒失衡演示',
        shortActionEn: 'Open Liver Overload 3D',
        mechanismZh:
          '肝细胞内富含 ALT/AST；酒精与对乙酰氨基酚叠加耗竭谷胱甘肽（GSH）导致 3 区肝细胞坏死，或胆道结石高压反流时，转氨酶大量漏入血液。',
        mechanismEn:
          'Hepatocytes store abundant ALT/AST; GSH depletion from alcohol/acetaminophen injury or biliary back-pressure leaks these enzymes into blood.',
        manifestationsZh: ['轻度升高常无明显感觉', '明显受损时出现乏力厌油、右上腹隐胀、尿色深黄'],
        manifestationsEn: ['Often silent when mild', 'Fatigue, nausea, dull RUQ fullness, dark urine if marked'],
        targets: [
          {
            organId: 'liver',
            step: 3,
            paramsOverride: {
              alcoholUnits: 4,
              aldh2Deficient: false,
              acetaminophenMg: 3600,
              fastingHours: 14,
            },
            labelZh: '肝脏 · 谷胱甘肽耗竭（3 区损伤）',
            labelEn: 'Liver · Zone-3 GSH Depletion',
            jumpReasonZh: '演示酒药叠加耗尽 GSH 盾牌后 3 区肝细胞受损机制',
            jumpReasonEn: 'Demonstrate Zone-3 hepatocyte injury after GSH depletion',
          },
          {
            organId: 'gallbladder',
            step: 3,
            paramsOverride: { fastingHours: 16, mealFatGrams: 64, stoneBurdenPct: 82 },
            labelZh: '胆囊 · 胆道高压淤积牵连',
            labelEn: 'Gallbladder · Biliary Back-Pressure',
            jumpReasonZh: '演示胆道排空受阻如何反压波及肝脏',
            jumpReasonEn: 'Demonstrate biliary pressure stressing hepatic outflow',
          },
        ],
        redFlagZh:
          '若转氨酶飙升（>正常上限 5–10 倍）伴眼白发黄、极度乏力、持续呕吐或凝血异常，须立即急诊排查急性肝损伤。',
        redFlagEn:
          'Marked elevation (5–10× ULN) with jaundice, severe fatigue, persistent vomiting, or bleeding needs immediate ER evaluation.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '偏低 ↓',
        labelEn: 'Low ↓',
        shortActionZh: '对照肝脏正常稳态演示',
        shortActionEn: 'View Healthy Liver Baseline',
        mechanismZh:
          '转氨酶本身主要待在肝细胞内部，血液中数值偏低通常代表肝细胞膜完整、无明显破坏，一般无单独病理意义（极少数见于维生素 B6 缺乏）。',
        mechanismEn:
          'Because transaminases normally stay inside hepatocytes, low serum values generally indicate intact liver cells rather than disease (rarely Vit B6 deficit).',
        manifestationsZh: ['通常属于正常生理稳态表现，无特异性不适'],
        manifestationsEn: ['Typically represents intact hepatic homeostasis without symptoms'],
        targets: [
          {
            organId: 'liver',
            step: 0,
            paramsOverride: {
              alcoholUnits: 0,
              aldh2Deficient: false,
              acetaminophenMg: 0,
              fastingHours: 4,
            },
            labelZh: '肝脏 · 正常解毒稳态对照',
            labelEn: 'Liver · Healthy Lobule Homeostasis',
            jumpReasonZh: '对照谷胱甘肽充沛、肝细胞完整时的稳态运行',
            jumpReasonEn: 'Compare normal hepatocyte integrity and GSH reserve',
          },
        ],
        redFlagZh: '单纯转氨酶偏低无需焦虑，若伴慢性营养不良或广泛肝病史再由医生综合评估。',
        redFlagEn: 'Isolated low ALT/AST rarely signals harm; discuss only if part of chronic illness.',
      },
    ],
  },
  {
    id: 'tbil',
    category: 'hepatic_gi',
    nameZh: '总胆红素 / 直接胆红素',
    nameEn: 'Total / Direct Bilirubin',
    shortCode: 'TBIL / DBIL',
    aliases: ['TBIL', 'DBIL', 'IBIL', '胆红素', '黄疸', 'bilirubin', 'jaundice'],
    unit: 'μmol/L',
    refRangeZh: '总胆红素约 3.4–20.5 μmol/L（一般成人参考区间，具体以检验科报告单为准）',
    refRangeEn: 'TBIL approx. 3.4–20.5 μmol/L (general adult reference; follow your lab report)',
    organDrivers: [
      {
        organId: 'gallbladder',
        roleZh: '胆道是结合胆红素排入肠道的唯一出口，结石嵌顿即致反流入血',
        roleEn: 'Biliary ducts are the sole exit for conjugated bilirubin; stone impaction backs it into blood',
      },
      {
        organId: 'liver',
        roleZh: '肝细胞负责摄取并葡萄糖醛酸化转化游离胆红素',
        roleEn: 'Hepatocytes uptake and conjugate unconjugated bilirubin for excretion',
      },
    ],
    numericCheck: {
      lowMax: 3.3,
      highMin: 20.6,
      step: 0.5,
      placeholderZh: '输入 TBIL 数值，如 38',
      placeholderEn: 'Enter TBIL value, e.g. 38',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑',
        labelEn: 'High ↑',
        shortActionZh: '进入胆道梗阻演示',
        shortActionEn: 'Open Biliary Obstruction 3D',
        mechanismZh:
          '肝细胞转化能力下降或胆石堵塞胆管出口时，胆红素无法顺利排入十二指肠而逆流入血，沉积在巩膜与皮肤引发黄染。',
        mechanismEn:
          'Impaired hepatocyte conjugation or gallstone duct obstruction prevents bile excretion, backing bilirubin into blood and staining sclera/skin.',
        manifestationsZh: ['皮肤与眼白发黄（黄疸）', '尿色加深呈浓茶色，梗阻明显时大便颜色变浅发白'],
        manifestationsEn: ['Yellowing of eyes/skin (jaundice)', 'Dark tea-colored urine; pale stools in obstruction'],
        targets: [
          {
            organId: 'gallbladder',
            step: 3,
            paramsOverride: { fastingHours: 20, mealFatGrams: 72, stoneBurdenPct: 96 },
            labelZh: '胆囊 · 胆管结石嵌顿梗阻',
            labelEn: 'Gallbladder · Duct Impaction',
            jumpReasonZh: '演示结石完全堵死排空通道导致的胆道高压与淤胆',
            jumpReasonEn: 'Demonstrate complete stone obstruction and biliary back-pressure',
          },
          {
            organId: 'liver',
            step: 2,
            paramsOverride: {
              alcoholUnits: 4,
              aldh2Deficient: true,
              acetaminophenMg: 2400,
              fastingHours: 12,
            },
            labelZh: '肝脏 · 肝细胞处理过载',
            labelEn: 'Liver · Hepatocellular Overload',
            jumpReasonZh: '对照肝小叶代谢承压时胆红素清除受限机制',
            jumpReasonEn: 'Compare reduced hepatic clearance under toxic stress',
          },
        ],
        redFlagZh:
          '黄疸伴右上腹剧痛与寒战高热（Charcot 三联征）属急性化脓性胆管炎危象，须立刻急诊处理。',
        redFlagEn:
          'Jaundice with RUQ pain and fever/chills (Charcot triad) signals acute cholangitis—seek ER care immediately.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '偏低 ↓',
        labelEn: 'Low ↓',
        shortActionZh: '对照胆道畅通稳态',
        shortActionEn: 'View Clear Biliary Flow',
        mechanismZh:
          '胆红素数值偏低说明胆道排泄通畅、无胆汁淤积或溶血负荷，临床上通常没有独立病理意义。',
        mechanismEn:
          'Low bilirubin reflects unimpeded biliary clearance and absence of cholestasis; it generally carries no clinical concern.',
        manifestationsZh: ['属于胆汁代谢通畅的正常状态，无特殊症状'],
        manifestationsEn: ['Normal unobstructed bile clearance; asymptomatic'],
        targets: [
          {
            organId: 'gallbladder',
            step: 0,
            paramsOverride: { fastingHours: 6, mealFatGrams: 18, stoneBurdenPct: 8 },
            labelZh: '胆囊 · 正常节律排空稳态',
            labelEn: 'Gallbladder · Normal Bile Flow',
            jumpReasonZh: '查看规律进餐时胆囊顺畅排空的稳态基准',
            jumpReasonEn: 'Review normal physiological gallbladder emptying',
          },
        ],
        redFlagZh: '单纯总胆红素偏低一般无害，无需特殊干预。',
        redFlagEn: 'Isolated low total bilirubin is benign and requires no treatment.',
      },
    ],
  },
  {
    id: 'fpg',
    category: 'metabolism',
    nameZh: '空腹血糖',
    nameEn: 'Fasting Plasma Glucose',
    shortCode: 'FPG / GLU',
    aliases: ['FPG', 'GLU', 'FBG', '血糖', '空腹血糖', 'glucose', 'blood sugar'],
    unit: 'mmol/L',
    refRangeZh: '约 3.9–6.1 mmol/L（一般成人参考区间，具体以检验科报告单为准）',
    refRangeEn: 'Approx. 3.9–6.1 mmol/L (general adult reference; follow your lab report)',
    organDrivers: [
      {
        organId: 'pancreas',
        roleZh: '胰岛 β 细胞分泌胰岛素与外周敏感性决定血糖入细胞清除效率',
        roleEn: 'Pancreatic β-cell insulin output and sensitivity govern blood glucose clearance',
      },
      {
        organId: 'nephron',
        roleZh: '血糖突破约 10 mmol/L 肾糖阈时，肾小管 SGLT2 饱和触发尿糖溢出与多尿',
        roleEn: 'Above ~10 mmol/L renal threshold, SGLT2 saturates and spills glucose into urine',
      },
    ],
    numericCheck: {
      lowMax: 3.89,
      highMin: 6.11,
      step: 0.1,
      placeholderZh: '输入空腹血糖，如 7.8 或 3.2',
      placeholderEn: 'Enter FPG, e.g. 7.8 or 3.2',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (>6.1)',
        labelEn: 'High ↑ (>6.1)',
        shortActionZh: '进入胰腺抵抗 / 肾糖阈演示',
        shortActionEn: 'Open Hyperglycemia 3D',
        mechanismZh:
          '外周胰岛素抵抗或 β 细胞代偿不足使葡萄糖滞留血中；超过 ~10 mmol/L 肾糖阈后，肾小管重吸收饱和，糖分拖走水分导致渗透性利尿。',
        mechanismEn:
          'Insulin resistance or β-cell fatigue leaves glucose elevated; above ~10 mmol/L, nephron SGLT2 saturates, dragging water into urine.',
        manifestationsZh: ['口渴多饮、夜尿及总尿量明显增多', '餐后犯困乏力，严重长期高糖可伴体重下降与视物模糊'],
        manifestationsEn: ['Thirst and high-volume urination', 'Post-meal lethargy; weight loss or blurry vision if severe'],
        targets: [
          {
            organId: 'pancreas',
            step: 1,
            paramsOverride: {
              mealGlycemicLoad: 78,
              insulinSensitivityPct: 28,
              bingeFatAlcoholPct: 24,
            },
            labelZh: '胰腺 · 胰岛素抵抗高血糖态',
            labelEn: 'Pancreas · Insulin Resistance',
            jumpReasonZh: '演示胰岛素敏感性跌至 28% 时血糖居高不下曲线',
            jumpReasonEn: 'Demonstrate persistent hyperglycemia at 28% insulin sensitivity',
          },
          {
            organId: 'nephron',
            step: 2,
            paramsOverride: { bloodGlucose: 13.5, glomerularPressure: 58, oncoticPressure: 30 },
            labelZh: '肾单位 · 肾糖阈饱和尿糖溢出',
            labelEn: 'Nephron · SGLT2 Saturation',
            jumpReasonZh: '演示血糖 13.5 mmol/L 突破肾糖阈引发渗透性多尿',
            jumpReasonEn: 'Demonstrate osmotic diuresis at 13.5 mmol/L blood glucose',
          },
        ],
        redFlagZh:
          '血糖 >16.7 mmol/L 伴恶心呕吐、呼吸深快带烂苹果味或意识模糊，须立即急诊排查酮症酸中毒（DKA）。',
        redFlagEn:
          'Glucose >16.7 mmol/L with vomiting, rapid deep breathing, fruity odor, or confusion warrants immediate ER care for DKA.',
      },
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓ (<3.9)',
        labelEn: 'Low ↓ (<3.9)',
        shortActionZh: '进入血糖过山车反跳演示',
        shortActionEn: 'Open Reactive Dip 3D',
        mechanismZh:
          '脑组织极度依赖血糖供能；高升糖饮食后胰岛素过度延迟分泌或空腹/药物过量使血糖跌破 3.9 mmol/L，触发交感警报与中枢缺糖。',
        mechanismEn:
          'Delayed insulin overshoot after refined carbs, prolonged fasting, or excess medication drops glucose below 3.9 mmol/L, starving brain fuel.',
        manifestationsZh: ['心慌手抖、出冷汗、强烈饥饿感', '严重跌破 3.0 mmol/L 时出现头晕黑矇、言语含糊甚至昏迷'],
        manifestationsEn: ['Palpitations, tremor, cold sweats, sudden hunger', 'Confusion, slurred speech, or fainting below 3.0 mmol/L'],
        targets: [
          {
            organId: 'pancreas',
            step: 1,
            paramsOverride: {
              mealGlycemicLoad: 92,
              insulinSensitivityPct: 84,
              bingeFatAlcoholPct: 16,
            },
            labelZh: '胰腺 · 高升糖反跳低谷态',
            labelEn: 'Pancreas · Reactive Hypoglycemia Dip',
            jumpReasonZh: '演示胰岛素峰值滞后把血糖压出低谷的过山车曲线',
            jumpReasonEn: 'Demonstrate insulin overshoot creating a reactive glucose nadir',
          },
          {
            organId: 'nephron',
            step: 2,
            paramsOverride: { bloodGlucose: 3.1, glomerularPressure: 54, oncoticPressure: 30 },
            labelZh: '肾单位 · 低血糖滤过对照',
            labelEn: 'Nephron · Low-Glucose Baseline',
            jumpReasonZh: '对照血糖 3.1 mmol/L 时的低血糖滤过态',
            jumpReasonEn: 'Compare nephron filtration during 3.1 mmol/L hypoglycemia',
          },
        ],
        redFlagZh:
          '低血糖伴意识不清或抽搐时严禁强行灌水防呛咳窒息，须立即拨打 120 静脉推注葡萄糖。',
        redFlagEn:
          'Never force fluids into a drowsy/unconscious person with hypoglycemia—call emergency services immediately.',
      },
    ],
  },
  {
    id: 'hba1c',
    category: 'metabolism',
    nameZh: '糖化血红蛋白',
    nameEn: 'Glycated Hemoglobin',
    shortCode: 'HbA1c',
    aliases: ['HbA1c', 'A1C', '糖化', '糖化血红蛋白', 'glycated hemoglobin'],
    unit: '%',
    refRangeZh: '约 4.0%–6.0%（一般成人参考区间，具体以检验科报告单为准）',
    refRangeEn: 'Approx. 4.0%–6.0% (general adult reference; follow your lab report)',
    organDrivers: [
      {
        organId: 'pancreas',
        roleZh: '过去 2–3 个月胰岛素调控长期血糖暴露水平的综合积分反映',
        roleEn: 'Integrates 2–3 months of pancreatic insulin glucose control',
      },
      {
        organId: 'nephron',
        roleZh: '长期高糖暴露持续冲击肾小球微血管基底膜与高滤过负荷',
        roleEn: 'Chronic hyperglycemia stresses glomerular microvessels and filtration load',
      },
    ],
    numericCheck: {
      lowMax: 3.95,
      highMin: 6.05,
      step: 0.1,
      placeholderZh: '输入 HbA1c，如 6.8',
      placeholderEn: 'Enter HbA1c %, e.g. 6.8',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (>6.0%)',
        labelEn: 'High ↑ (>6.0%)',
        shortActionZh: '进入慢性糖代谢失衡演示',
        shortActionEn: 'Open Chronic Glycemic Load 3D',
        mechanismZh:
          '红细胞在持续高血糖血浆中浸泡 2–3 个月，血红蛋白非酶糖化比例攀升，反映长期胰岛素抵抗与全身微血管糖毒性负荷。',
        mechanismEn:
          'Persistent plasma hyperglycemia over 2–3 months increases non-enzymatic glycation of hemoglobin and microvascular stress.',
        manifestationsZh: ['早期多隐匿无症状', '长期偏高易伴口渴多尿、伤口愈合慢、手足麻木或视物模糊'],
        manifestationsEn: ['Often silent early on', 'Chronic elevation links to thirst, slow healing, numbness, or blurry vision'],
        targets: [
          {
            organId: 'pancreas',
            step: 4,
            paramsOverride: {
              mealGlycemicLoad: 82,
              insulinSensitivityPct: 24,
              bingeFatAlcoholPct: 20,
            },
            labelZh: '胰腺 · 慢性胰岛素抵抗闭环',
            labelEn: 'Pancreas · Chronic Resistance',
            jumpReasonZh: '载入长期高负荷 + 低敏感性的胰腺代谢失衡态',
            jumpReasonEn: 'Load chronic high glycemic load and low insulin sensitivity',
          },
          {
            organId: 'nephron',
            step: 1,
            paramsOverride: { bloodGlucose: 12.8, glomerularPressure: 62, oncoticPressure: 28 },
            labelZh: '肾单位 · 肾小球高滤过负荷',
            labelEn: 'Nephron · Hyperfiltration Stress',
            jumpReasonZh: '查看长期高血糖如何增加肾小球毛细血管滤过负担',
            jumpReasonEn: 'See how persistent high glucose burdens glomerular filtration',
          },
        ],
        redFlagZh:
          '若 ≥6.5% 或短期显著跃升并伴明显消瘦、多饮多尿或视力变化，应尽快至内分泌科系统评估糖耐量与微血管指标。',
        redFlagEn:
          'HbA1c ≥6.5% or rapid rises with weight loss, thirst, or visual change require prompt endocrine assessment.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '偏低 ↓ (<4.0%)',
        labelEn: 'Low ↓ (<4.0%)',
        shortActionZh: '对照平衡糖代谢稳态',
        shortActionEn: 'View Balanced Glucose 3D',
        mechanismZh:
          '通常反映近期平均血糖平稳偏低；但若低于 4.0%，需留意是否合并反复低血糖发作，或因溶血/失血导致红细胞寿命缩短造成“假性偏低”。',
        mechanismEn:
          'Usually reflects low average glucose, though values <4.0% warrant checking for frequent hypoglycemia or shortened red-cell lifespan (anemia/hemolysis).',
        manifestationsZh: ['健康人群多无不适；若伴反复空腹心慌冷汗需排查低血糖或贫血'],
        manifestationsEn: ['Usually benign; check for recurrent hypoglycemia or anemia if symptomatic'],
        targets: [
          {
            organId: 'pancreas',
            step: 0,
            paramsOverride: {
              mealGlycemicLoad: 36,
              insulinSensitivityPct: 95,
              bingeFatAlcoholPct: 8,
            },
            labelZh: '胰腺 · 平稳糖代谢稳态对照',
            labelEn: 'Pancreas · Balanced Meal Curve',
            jumpReasonZh: '对照高敏感性、低升糖负荷的平稳血糖曲线',
            jumpReasonEn: 'Compare stable glycemia with high insulin sensitivity',
          },
        ],
        redFlagZh: '若合并频繁低血糖晕厥或面色苍白乏力（贫血），请及时就医查血常规与血糖谱。',
        redFlagEn: 'Evaluate promptly if paired with recurrent fainting/sweats or anemia signs.',
      },
    ],
  },
  {
    id: 'uric_acid',
    category: 'metabolism',
    nameZh: '血尿酸',
    nameEn: 'Serum Uric Acid',
    shortCode: 'UA / SUA',
    aliases: ['UA', 'SUA', '尿酸', '血尿酸', '痛风', 'uric acid', 'gout'],
    unit: 'μmol/L',
    refRangeZh: '约 150–420 μmol/L（420 μmol/L 为体温 37℃ 下的生理溶解度过饱和红线，以报告单为准）',
    refRangeEn: 'Approx. 150–420 μmol/L (420 μmol/L is physiological saturation threshold at 37°C)',
    organDrivers: [
      {
        organId: 'knee',
        roleZh: '超过 420 μmol/L 溶解度极限后，关节滑膜析出针状尿酸盐结晶引发痛风',
        roleEn: 'Above 420 μmol/L solubility, needle-like urate crystals precipitate inside joint synovium',
      },
      {
        organId: 'bladder',
        roleZh: '约 70% 尿酸经泌尿道排出，饮水不足尿液浓缩易析出尿酸性结石',
        roleEn: ' ~70% excretes via urine; underhydration concentrates urine into urate crystals',
      },
    ],
    numericCheck: {
      lowMax: 149.9,
      highMin: 420.1,
      step: 10,
      placeholderZh: '输入血尿酸，如 540',
      placeholderEn: 'Enter UA (μmol/L), e.g. 540',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (>420)',
        labelEn: 'High ↑ (>420)',
        shortActionZh: '进入关节析晶 / 尿路结晶演示',
        shortActionEn: 'Open Gout & Crystal 3D',
        mechanismZh:
          '血尿酸超越 420 μmol/L 饱和溶解度后，在体温略低的外周关节滑膜或浓缩尿液中迅速析出针状 MSU 结晶，激活中性粒细胞剧烈炎症。',
        mechanismEn:
          'Above 420 μmol/L saturation, needle-like MSU crystals precipitate in cooler joint synovium or concentrated urine, triggering intense synovitis.',
        manifestationsZh: ['深夜突发单关节（大脚趾/踝/膝）红肿热痛、触碰剧痛', '尿路尿酸结晶增多，严重时诱发肾绞痛或血尿'],
        manifestationsEn: ['Sudden fiery swollen mono-joint flare at night', 'Urinary urate crystals or stone flank colic'],
        targets: [
          {
            organId: 'knee',
            step: 2,
            paramsOverride: {
              jointLoadIndex: 42,
              serumUricAcidUmolL: 580,
              rehabSupportPct: 35,
            },
            labelZh: '膝关节 · 580 μmol/L 尿酸析晶痛风',
            labelEn: 'Knee · 580 μmol/L Gout Flare',
            jumpReasonZh: '载入 580 μmol/L 演示针状结晶析出与滑膜积液暴发',
            jumpReasonEn: 'Load 580 μmol/L urate crystal precipitation and effusion',
          },
          {
            organId: 'bladder',
            step: 1,
            paramsOverride: { dailyWaterL: 0.85, holdingHours: 4.5, stoneUtiLoadPct: 48 },
            labelZh: '膀胱 · 低饮水尿液结晶过饱和',
            labelEn: 'Bladder · Concentrated Crystalluria',
            jumpReasonZh: '演示饮水偏少时尿液浓缩加速结晶聚集',
            jumpReasonEn: 'Demonstrate urinary crystal growth under low hydration',
          },
        ],
        redFlagZh:
          '急性单关节红肿热痛伴高热寒战须急诊排除化脓性关节炎；伴剧烈腰腹绞痛或肉眼血尿须排查泌尿系结石梗阻。',
        redFlagEn:
          'Hot swollen joint with high fever needs urgent septic arthritis rule-out; severe flank pain or visible blood in urine needs stone evaluation.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '偏低 ↓ (<150)',
        labelEn: 'Low ↓ (<150)',
        shortActionZh: '对照关节无结晶稳态',
        shortActionEn: 'View Crystal-Free Joint 3D',
        mechanismZh:
          '低于 420 μmol/L 远未触及溶解度上限，关节内不会析出痛风结晶；轻度偏低常见于素食、降尿酸达标期或妊娠期稀释（极低 <120 需留意肾小管重吸收异常）。',
        mechanismEn:
          'Well below the 420 μmol/L crystallization line, urate crystals do not form; mild low values often reflect diet or urate-lowering therapy.',
        manifestationsZh: ['不会引发痛风结晶发作，一般无特异性症状'],
        manifestationsEn: ['No urate crystal precipitation; typically asymptomatic'],
        targets: [
          {
            organId: 'knee',
            step: 2,
            paramsOverride: {
              jointLoadIndex: 32,
              serumUricAcidUmolL: 340,
              rehabSupportPct: 80,
            },
            labelZh: '膝关节 · 正常溶解度无析晶态',
            labelEn: 'Knee · Normal Urate Solubility',
            jumpReasonZh: '对照 340 μmol/L 时滑液清亮无结晶的保护基线',
            jumpReasonEn: 'Compare crystal-free synovial baseline at 340 μmol/L',
          },
        ],
        redFlagZh: '若未使用降尿酸药却持续 <120 μmol/L，可于门诊复查肾小管功能排除罕见肾性低尿酸血症。',
        redFlagEn: 'Persistent unexplained UA <120 μmol/L without medication can be checked at a routine clinic visit.',
      },
    ],
  },
  {
    id: 'creatinine_egfr',
    category: 'renal_urinary',
    nameZh: '血肌酐 / 估算肾小球滤过率',
    nameEn: 'Serum Creatinine / eGFR',
    shortCode: 'Scr / eGFR',
    aliases: ['Scr', 'Cr', 'CREA', 'eGFR', 'GFR', '肌酐', '肾功能', 'creatinine'],
    unit: 'mL/min (eGFR)',
    refRangeZh: 'eGFR 通常 ≥90 mL/min/1.73m²；血肌酐约 44–106 μmol/L（因肌肉量差异，以报告单为准）',
    refRangeEn: 'eGFR typically ≥90 mL/min/1.73m²; Scr ~44–106 μmol/L by muscle mass',
    organDrivers: [
      {
        organId: 'nephron',
        roleZh: '肾小球有效滤过压与功能肾单位总量直接决定肌酐清除速率（eGFR）',
        roleEn: 'Glomerular net filtration pressure and functional nephron count directly set eGFR',
      },
      {
        organId: 'bladder',
        roleZh: '下尿路结石或尿潴留反压会抬高肾小囊内压，继发肾后性滤过率下降',
        roleEn: 'Lower urinary obstruction transmits back-pressure into Bowman’s capsule, dropping GFR',
      },
    ],
    numericCheck: {
      lowMax: 89.9,
      highMin: 130,
      step: 1,
      placeholderZh: '输入 eGFR 数值，如 58',
      placeholderEn: 'Enter eGFR value, e.g. 58',
    },
    deviations: [
      {
        direction: 'low',
        isPathologic: true,
        labelZh: 'eGFR 偏低 / 肌酐偏高 ↓',
        labelEn: 'Low eGFR / High Scr ↓',
        shortActionZh: '进入肾小球低滤过演示',
        shortActionEn: 'Open Low GFR 3D',
        mechanismZh:
          '入球血流灌注不足、肾小球硬化受损或下尿路梗阻反压时，有效滤过压与清除率下滑，代谢废物肌酐滞留血中。',
        mechanismEn:
          'Reduced glomerular perfusion, nephron injury, or post-renal outflow back-pressure drops filtration rate and retains creatinine in blood.',
        manifestationsZh: ['早中期多无明显痛感', '显著下降时可见尿量减少、眼睑/下肢浮肿、血压升高与乏力恶心'],
        manifestationsEn: ['Often silent early on', 'Reduced urine output, ankle/eyelid swelling, high BP, fatigue if advanced'],
        targets: [
          {
            organId: 'nephron',
            step: 0,
            paramsOverride: { bloodGlucose: 6.5, glomerularPressure: 42, oncoticPressure: 32 },
            labelZh: '肾单位 · 有效滤过压下滑态',
            labelEn: 'Nephron · Low Net Filtration',
            jumpReasonZh: '演示肾小球毛细血管压跌至 42 mmHg 时 eGFR 骤降',
            jumpReasonEn: 'Demonstrate steep eGFR drop when glomerular pressure falls to 42 mmHg',
          },
          {
            organId: 'bladder',
            step: 3,
            paramsOverride: { dailyWaterL: 0.65, holdingHours: 7.4, stoneUtiLoadPct: 88 },
            labelZh: '膀胱 · 尿路梗阻肾后反压',
            labelEn: 'Bladder · Post-Renal Back-Pressure',
            jumpReasonZh: '演示下尿路结石/憋尿梗阻如何形成向上反压',
            jumpReasonEn: 'Demonstrate urinary outflow blockage raising upstream pressure',
          },
        ],
        redFlagZh:
          '短期内尿量骤减（少尿/无尿）、全身水肿气促、血压骤升或血钾升高，属急性肾损伤红旗，须立刻急诊。',
        redFlagEn:
          'Sudden oliguria, swelling/dyspnea, severe hypertension, or high potassium signals acute kidney injury—seek ER care immediately.',
      },
      {
        direction: 'high',
        isPathologic: false,
        labelZh: 'eGFR 偏高 / 肌酐偏低 ↑',
        labelEn: 'High eGFR / Low Scr ↑',
        shortActionZh: '对照肾小球高滤过 vs 稳态',
        shortActionEn: 'View Nephron Filtration 3D',
        mechanismZh:
          '多数情况下表示肾小球滤过储备良好（或体型偏瘦/肌肉量少使肌酐生成偏低）；但糖尿病极早期可出现代偿性“高滤过”，长期反而加重肾小球压力。',
        mechanismEn:
          'Often reflects strong filtration reserve or lower muscle mass; in early diabetes, however, glomerular hyperfiltration can quietly overload capillaries.',
        manifestationsZh: ['本身多无症状；合并高血压或高血糖时应关注尿微量白蛋白'],
        manifestationsEn: ['Usually asymptomatic; check urine albumin if diabetic or hypertensive'],
        targets: [
          {
            organId: 'nephron',
            step: 0,
            paramsOverride: { bloodGlucose: 5.2, glomerularPressure: 55, oncoticPressure: 30 },
            labelZh: '肾单位 · 正常滤过稳态基准',
            labelEn: 'Nephron · Normal Starling Balance',
            jumpReasonZh: '对照正常有效滤过压与 125 mL/min 稳态滤过',
            jumpReasonEn: 'Compare normal net filtration pressure and baseline GFR',
          },
        ],
        redFlagZh: '若合并明显多尿或泡沫尿，建议加查空腹血糖与尿白蛋白/肌酐比值（UACR）。',
        redFlagEn: 'Pair with glucose and urine albumin checks if foamy urine or polyuria is present.',
      },
    ],
  },
  {
    id: 'urinalysis',
    category: 'renal_urinary',
    nameZh: '尿常规（尿糖 / 尿蛋白 / 结晶）',
    nameEn: 'Urinalysis (Glucose / Protein / Crystals)',
    shortCode: 'URINE',
    aliases: ['尿常规', '尿糖', '尿蛋白', '尿结晶', '尿隐血', 'PRO', 'GLU', 'urinalysis', 'proteinuria'],
    unit: '定性 (- ~ ++++)',
    refRangeZh: '尿糖 (-)、尿蛋白 (-)、无明显异常结晶或红白细胞（具体以检验科报告单为准）',
    refRangeEn: 'Negative glucose/protein, no excess crystals or cells (follow your lab report)',
    organDrivers: [
      {
        organId: 'nephron',
        roleZh: '肾小球滤过膜拦住血浆蛋白、近端小管 SGLT2 回收全部葡萄糖',
        roleEn: 'Glomerular barrier retains plasma proteins; proximal tubules reabsorb filtered glucose',
      },
      {
        organId: 'bladder',
        roleZh: '饮水量与排尿间隔决定尿液浓缩度、结晶析出与细菌滞留风险',
        roleEn: 'Hydration and voiding intervals govern urine concentration, crystals, and UTI risk',
      },
    ],
    deviations: [
      {
        direction: 'abnormal',
        isPathologic: true,
        labelZh: '阳性 / 结晶增多 (+)',
        labelEn: 'Positive / Crystals (+)',
        shortActionZh: '进入肾小管溢出 / 膀胱浓缩演示',
        shortActionEn: 'Open Urinalysis Imbalance 3D',
        mechanismZh:
          '尿糖 (+) 源于血糖突破肾糖阈致小管重吸收饱和；持续尿蛋白 (+) 提示滤过屏障渗漏；结晶/白细胞增多常由少饮水尿浓缩与久憋尿诱发。',
        mechanismEn:
          'Glycosuria signals tubular glucose saturation; persistent proteinuria warns of barrier leak; crystals/WBCs follow concentrated stagnant urine.',
        manifestationsZh: ['尿液泡沫细密久不消散（蛋白尿线索）或发黏招蚁（尿糖）', '尿色深黄浑浊、尿频尿急排尿灼痛（结晶或感染）'],
        manifestationsEn: ['Persistent fine foam (protein) or high volume (glucose)', 'Dark cloudy urine, urgency, or burning dysuria'],
        targets: [
          {
            organId: 'nephron',
            step: 2,
            paramsOverride: { bloodGlucose: 14.2, glomerularPressure: 58, oncoticPressure: 20 },
            labelZh: '肾单位 · 尿糖溢出与低胶渗压',
            labelEn: 'Nephron · Glycosuria & Low Oncotic',
            jumpReasonZh: '演示尿糖阳性与滤过膜失衡的肾单位内部过程',
            jumpReasonEn: 'Demonstrate glycosuria and Starling filtration imbalance',
          },
          {
            organId: 'bladder',
            step: 1,
            paramsOverride: { dailyWaterL: 0.85, holdingHours: 5.2, stoneUtiLoadPct: 62 },
            labelZh: '膀胱 · 尿液浓缩结晶与感染',
            labelEn: 'Bladder · Concentrated Crystals & UTI',
            jumpReasonZh: '载入少饮水+憋尿态，直观观察结晶长大与逆行感染',
            jumpReasonEn: 'Load low-water + holding state showing crystal growth and UTI risk',
          },
        ],
        redFlagZh:
          '伴肉眼血尿（尤其无痛性）、泡沫尿合并下肢水肿，或尿痛伴寒战高热腰痛，须尽快肾内/泌尿专科排查。',
        redFlagEn:
          'Visible blood in urine, persistent foam with leg swelling, or dysuria with fever/flank pain warrants prompt medical workup.',
      },
      {
        direction: 'normal',
        isPathologic: false,
        labelZh: '阴性 / 清亮稳态 (-)',
        labelEn: 'Negative / Clear (-)',
        shortActionZh: '对照泌尿稀释稳态演示',
        shortActionEn: 'View Clear Urinary Flow 3D',
        mechanismZh:
          '肾小球滤过膜屏障完整、肾小管糖重吸收未过载，且饮水充足、规律排空令尿液处于低渗透压防结晶区。',
        mechanismEn:
          'Intact glomerular filtration barrier, unsaturated tubular reabsorption, and regular dilute voiding keep crystals and bacteria flushed out.',
        manifestationsZh: ['尿色淡黄清亮、排尿顺畅无痛、无持久泡沫'],
        manifestationsEn: ['Pale straw clear urine, comfortable voiding, no persistent foam'],
        targets: [
          {
            organId: 'bladder',
            step: 0,
            paramsOverride: { dailyWaterL: 2.1, holdingHours: 2.5, stoneUtiLoadPct: 8 },
            labelZh: '膀胱 · 充足饮水冲刷稳态',
            labelEn: 'Bladder · Healthy Dilute Flushing',
            jumpReasonZh: '对照日饮水 2.1L、规律排尿时的防结晶稳态',
            jumpReasonEn: 'Compare dilute crystal-free baseline at 2.1 L daily hydration',
          },
        ],
        redFlagZh: '留取尿常规应避开经期并取清洁中段尿；若反复偶发隐血建议复查排除一过性运动或污染因素。',
        redFlagEn: 'Use clean midstream samples outside menstruation; recheck transient isolated findings.',
      },
    ],
  },
  {
    id: 'tsh',
    category: 'endocrine_bone',
    nameZh: '促甲状腺激素',
    nameEn: 'Thyroid-Stimulating Hormone',
    shortCode: 'TSH',
    aliases: ['TSH', 'FT4', 'FT3', '甲功', '甲状腺', '甲亢', '甲减', 'thyroid'],
    unit: 'mIU/L',
    refRangeZh: '约 0.4–4.0 mIU/L（垂体-甲状腺反向调节：甲减 TSH 升、甲亢 TSH 降，以报告单为准）',
    refRangeEn: 'Approx. 0.4–4.0 mIU/L (inverse feedback: high in hypothyroid, low in hyperthyroid)',
    organDrivers: [
      {
        organId: 'thyroid',
        roleZh: '甲状腺滤泡 FT4/FT3 对垂体施加负反馈——甲状腺“怠工”则 TSH 飙升，“超频”则 TSH 被压低',
        roleEn: 'Thyroid FT4/FT3 inversely governs pituitary TSH—low output raises TSH, excess suppresses it',
      },
      {
        organId: 'heart',
        roleZh: '甲状腺素直接调节心肌 β 受体敏感性与静息心率输出',
        roleEn: 'Thyroid hormone directly scales cardiac β-receptor sensitivity and resting heart rate',
      },
    ],
    numericCheck: {
      lowMax: 0.39,
      highMin: 4.01,
      step: 0.1,
      placeholderZh: '输入 TSH，如 8.5 或 0.08',
      placeholderEn: 'Enter TSH, e.g. 8.5 or 0.08',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑（甲减倾向）',
        labelEn: 'High ↑ (Hypothyroid)',
        shortActionZh: '进入甲状腺甲减演示',
        shortActionEn: 'Open Hypothyroidism 3D',
        mechanismZh:
          '甲状腺滤泡合成 FT4/FT3 减少，对垂体的负反馈刹车松开，垂体猛烈分泌 TSH 试图催产，同时全身基础代谢率走低。',
        mechanismEn:
          'Low thyroid FT4/FT3 releases pituitary negative feedback, surging TSH while systemic basal metabolism slows.',
        manifestationsZh: ['畏寒怕冷、乏力犯困、反应略迟钝', '体重轻度增加、皮肤干燥、便秘或心率偏慢'],
        manifestationsEn: ['Cold intolerance, fatigue, sluggishness', 'Mild weight gain, dry skin, constipation, slower pulse'],
        targets: [
          {
            organId: 'thyroid',
            step: 2,
            paramsOverride: {
              follicleDrivePct: 18,
              iodineSupplyPct: 85,
              sympatheticStressPct: 10,
            },
            labelZh: '甲状腺 · 滤泡不足与 TSH 飙升',
            labelEn: 'Thyroid · Hypothyroid TSH Surge',
            jumpReasonZh: '载入滤泡驱动 18% 观察负反馈解除后 TSH 跃升',
            jumpReasonEn: 'Load 18% follicle drive showing compensatory TSH surge',
          },
        ],
        redFlagZh:
          '若出现极度嗜睡、低体温、心率过慢或明显黏液性水肿，须尽快急诊排查黏液性水肿昏迷。',
        redFlagEn:
          'Extreme drowsiness, hypothermia, severe bradycardia, or marked swelling warrants urgent ER evaluation.',
      },
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓（甲亢倾向）',
        labelEn: 'Low ↓ (Hyperthyroid)',
        shortActionZh: '进入甲状腺甲亢演示',
        shortActionEn: 'Open Hyperthyroidism 3D',
        mechanismZh:
          '甲状腺滤泡过度分泌 FT4/FT3，强力负反馈将垂体 TSH 压近 0，同时全身交感神经亢奋、产热飙升、静息心率明显加快。',
        mechanismEn:
          'Excess FT4/FT3 strongly suppresses pituitary TSH near zero while accelerating heart rate, heat output, and sympathetic tone.',
        manifestationsZh: ['心悸手抖、怕热多汗、静息心率偏快', '食欲旺盛却消瘦、易焦躁失眠、大便次数增多'],
        manifestationsEn: ['Palpitations, fine hand tremor, heat intolerance, sweating', 'Weight loss despite appetite, restlessness, fast pulse'],
        targets: [
          {
            organId: 'thyroid',
            step: 3,
            paramsOverride: {
              follicleDrivePct: 84,
              iodineSupplyPct: 105,
              sympatheticStressPct: 35,
            },
            labelZh: '甲状腺 · 甲亢高代谢与 TSH 抑制',
            labelEn: 'Thyroid · Hyperthyroid Suppression',
            jumpReasonZh: '载入滤泡驱动 84% 演示 TSH 被压低与静息心率飙升',
            jumpReasonEn: 'Load 84% follicle drive suppressing TSH and raising resting HR',
          },
          {
            organId: 'heart',
            step: 0,
            paramsOverride: {
              heartRate: 132,
              plaqueStenosisPct: 10,
              systolicBp: 138,
              diastolicBp: 78,
            },
            labelZh: '心脏 · 甲亢驱使窦性心动过速',
            labelEn: 'Heart · Thyroid-Driven Tachycardia',
            jumpReasonZh: '对照高心率如何压缩冠脉舒张充盈时间',
            jumpReasonEn: 'Compare diastolic compression under thyroid-driven tachycardia',
          },
        ],
        redFlagZh:
          '甲亢合并高热 >39℃、心率 >140 次/分、大汗烦躁谵妄或剧烈吐泻，属甲状腺危象，必须立刻急诊。',
        redFlagEn:
          'High fever >39°C, HR >140 bpm, agitation/delirium, or severe diarrhea in hyperthyroidism is a thyroid storm emergency.',
      },
    ],
  },
  {
    id: 'ldl_tg',
    category: 'metabolism',
    nameZh: '低密度脂蛋白 / 甘油三酯',
    nameEn: 'LDL-C / Triglycerides',
    shortCode: 'LDL-C / TG',
    aliases: ['LDL', 'LDL-C', 'TG', '血脂', '胆固醇', '甘油三酯', 'cholesterol', 'triglyceride'],
    unit: 'mmol/L',
    refRangeZh: '一般低危成人 LDL-C <3.4、TG <1.7 mmol/L（心血管高危人群目标更严格，以报告单为准）',
    refRangeEn: 'General low-risk adults: LDL-C <3.4, TG <1.7 mmol/L (lower targets if high CV risk)',
    organDrivers: [
      {
        organId: 'heart',
        roleZh: '过量 LDL-C 浸润动脉内膜形成斑块，按泊肃叶 1/r⁴ 定律急剧削减冠脉血流量',
        roleEn: 'Excess LDL-C builds arterial plaques that slash coronary flow by Poiseuille’s 1/r⁴ law',
      },
      {
        organId: 'pancreas',
        roleZh: '重度高甘油三酯（>5.6 mmol/L）在胰腺微循环水解产生游离脂肪酸诱发胰腺炎',
        roleEn: 'Severe hypertriglyceridemia (>5.6 mmol/L) triggers toxic fatty-acid injury in pancreatic capillaries',
      },
    ],
    numericCheck: {
      lowMax: 1.0,
      highMin: 3.41,
      step: 0.1,
      placeholderZh: '输入 LDL-C 数值，如 4.6',
      placeholderEn: 'Enter LDL-C (mmol/L), e.g. 4.6',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑',
        labelEn: 'High ↑',
        shortActionZh: '进入冠脉斑块 / 高脂胰腺演示',
        shortActionEn: 'Open Plaque & Lipid 3D',
        mechanismZh:
          '过量 LDL-C 长期沉积于冠脉内皮下形成脂质斑块缩窄管腔；极高甘油三酯则堵塞胰腺微循环并激活胰酶自消化。',
        mechanismEn:
          'Excess LDL-C narrows coronary lumens via subendothelial plaques; extreme triglycerides choke pancreatic microcirculation and trigger pancreatitis.',
        manifestationsZh: ['动脉斑块形成期常多年无痛无感', '管腔狭窄 >70% 可现劳力性胸闷压榨；极高 TG 可突发剧烈上腹痛'],
        manifestationsEn: ['Silent for years during plaque buildup', 'Exertional chest tightness at >70% stenosis; severe epigastric pain if TG triggers pancreatitis'],
        targets: [
          {
            organId: 'heart',
            step: 2,
            paramsOverride: {
              heartRate: 96,
              plaqueStenosisPct: 68,
              systolicBp: 142,
              diastolicBp: 86,
            },
            labelZh: '心脏 · 68% 冠脉斑块狭窄态',
            labelEn: 'Heart · 68% Coronary Stenosis',
            jumpReasonZh: '演示脂质斑块收窄管腔后血流储备暴跌机制',
            jumpReasonEn: 'Demonstrate coronary flow reserve loss at 68% stenosis',
          },
          {
            organId: 'pancreas',
            step: 3,
            paramsOverride: {
              mealGlycemicLoad: 74,
              insulinSensitivityPct: 58,
              bingeFatAlcoholPct: 88,
            },
            labelZh: '胰腺 · 重度高脂胰腺炎警戒',
            labelEn: 'Pancreas · Hyperlipidemic Risk',
            jumpReasonZh: '演示高脂负荷叠加诱发胰蛋白酶提前激活',
            jumpReasonEn: 'Demonstrate heavy lipid load activating pancreatic autodigestion',
          },
        ],
        redFlagZh:
          '甘油三酯 >5.6 mmol/L 且突发持续上腹剧痛向背部放射，须立即急诊排查急性胰腺炎；伴劳力性胸痛须尽早心内评估。',
        redFlagEn:
          'High TG with severe upper abdominal pain radiating to the back requires ER pancreatitis check; exertional chest pain needs cardiac evaluation.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '偏低 ↓',
        labelEn: 'Low ↓',
        shortActionZh: '对照冠脉畅通稳态',
        shortActionEn: 'View Clear Coronary 3D',
        mechanismZh:
          '动脉粥样硬化视角下 LDL-C 处于较低区间通常有利于血管保护；仅当未用药却异常极低（如合并消瘦/甲亢/营养不良）时才需关注原发消耗因素。',
        mechanismEn:
          'Lower LDL-C generally protects arterial walls; only extreme unexplained drops alongside weight loss or hyperthyroidism warrant workup.',
        manifestationsZh: ['多数属血管低负荷保护状态，无不适症状'],
        manifestationsEn: ['Generally vascular-protective and asymptomatic'],
        targets: [
          {
            organId: 'heart',
            step: 2,
            paramsOverride: {
              heartRate: 72,
              plaqueStenosisPct: 0,
              systolicBp: 118,
              diastolicBp: 76,
            },
            labelZh: '心脏 · 零斑块畅通冠脉稳态',
            labelEn: 'Heart · Clear Coronary Baseline',
            jumpReasonZh: '对照管腔通畅、无斑块阻力时的正常冠脉灌注',
            jumpReasonEn: 'Compare unobstructed coronary perfusion at 0% stenosis',
          },
        ],
        redFlagZh: '若伴明显不明原因消瘦、慢性腹泻或心悸怕热，可同步排查甲亢或吸收不良。',
        redFlagEn: 'If paired with unexplained weight loss or diarrhea, check thyroid and nutrition status.',
      },
    ],
  },
  {
    id: 'blood_pressure',
    category: 'cardiopulmonary',
    nameZh: '血压（收缩压 / 舒张压）',
    nameEn: 'Blood Pressure (SBP / DBP)',
    shortCode: 'BP / SBP',
    aliases: ['BP', 'SBP', 'DBP', '血压', '高血压', '低血压', 'hypertension', 'blood pressure'],
    unit: 'mmHg',
    refRangeZh: '静息正常参考 <120/80 mmHg；≥140/90 偏高、<90/60 偏低（以规范测量为准）',
    refRangeEn: 'Resting normal <120/80 mmHg; ≥140/90 high, <90/60 low',
    organDrivers: [
      {
        organId: 'heart',
        roleZh: '心输出量与外周动脉阻力共同决定血压；舒张压同时直接驱动冠脉灌注',
        roleEn: 'Cardiac output and vascular resistance set BP; diastolic BP drives coronary perfusion',
      },
      {
        organId: 'nephron',
        roleZh: '高血压冲击肾小球毛细血管，肾脏水钠排泄又反向调控长期血容量',
        roleEn: 'High BP strains glomerular capillaries while renal fluid balance sets long-term pressure',
      },
      {
        organId: 'immune',
        roleZh: '速发过敏组胺风暴使全身小动脉骤扩渗漏，可在数分钟内击穿血压底线',
        roleEn: 'Anaphylactic histamine surge dilates vessels and crashes MAP within minutes',
      },
    ],
    numericCheck: {
      lowMax: 89.9,
      highMin: 140,
      step: 2,
      placeholderZh: '输入收缩压（高压），如 158 或 84',
      placeholderEn: 'Enter systolic BP (mmHg), e.g. 158 or 84',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (≥140/90)',
        labelEn: 'High ↑ (≥140/90)',
        shortActionZh: '进入心脏后负荷 / 肾高压演示',
        shortActionEn: 'Open Hypertension 3D',
        mechanismZh:
          '外周小动脉阻力持续升高迫使左心室克服更大后负荷射血，心肌耗氧攀升，并把高压直接传导至脑与肾小球毛细血管网。',
        mechanismEn:
          'Elevated arterial resistance forces higher left-ventricular afterload and O₂ demand while transmitting pressure into cerebral and glomerular beds.',
        manifestationsZh: ['多数轻中度高血压被称为“无声杀手”，常无明显症状', '显著飙升时可现后枕部胀痛、头晕耳鸣、胸闷心悸'],
        manifestationsEn: ['Often completely silent early on', 'Occipital headache, dizziness, tinnitus, or chest tightness when markedly elevated'],
        targets: [
          {
            organId: 'heart',
            step: 3,
            paramsOverride: {
              heartRate: 98,
              plaqueStenosisPct: 48,
              systolicBp: 164,
              diastolicBp: 98,
            },
            labelZh: '心脏 · 164/98 mmHg 高后负荷态',
            labelEn: 'Heart · 164/98 mmHg Afterload',
            jumpReasonZh: '载入高血压叠加斑块态，观察心肌耗氧飙升',
            jumpReasonEn: 'Load hypertension + stenosis showing elevated O₂ demand',
          },
          {
            organId: 'nephron',
            step: 0,
            paramsOverride: { bloodGlucose: 5.6, glomerularPressure: 68, oncoticPressure: 30 },
            labelZh: '肾单位 · 肾小球高灌注冲击',
            labelEn: 'Nephron · High Capillary Load',
            jumpReasonZh: '演示入球高压传入肾小球毛细血管的力学压力',
            jumpReasonEn: 'Demonstrate elevated hydrostatic load inside the glomerulus',
          },
        ],
        redFlagZh:
          '血压 ≥180/120 mmHg 伴剧烈头痛、胸痛、视物模糊、气短或肢体麻木无力，属高血压急症，立刻拨打 120。',
        redFlagEn:
          'BP ≥180/120 mmHg with severe headache, chest pain, blurry vision, dyspnea, or weakness is an emergency—call 120/911.',
      },
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓ (<90/60)',
        labelEn: 'Low ↓ (<90/60)',
        shortActionZh: '进入血管扩张休克 / 低灌注演示',
        shortActionEn: 'Open Hypotension 3D',
        mechanismZh:
          '有效血容量骤失（失血/脱水）或全身血管异常扩张（过敏性休克）使平均动脉压跌破脑与冠脉灌注临界线。',
        mechanismEn:
          'Acute volume loss or widespread vasodilation drops MAP below cerebral and coronary perfusion floors.',
        manifestationsZh: ['起身眼前发黑、头晕站立不稳、耳鸣乏力', '急性休克时皮肤湿冷苍白、心率急促、尿量骤减或晕厥'],
        manifestationsEn: ['Graying vision on standing, lightheadedness', 'Clammy skin, rapid pulse, low urine output, or fainting in shock'],
        targets: [
          {
            organId: 'immune',
            step: 1,
            paramsOverride: { allergenLoad: 82, minutesElapsed: 12, epinephrineDoseMg: 0 },
            labelZh: '免疫 · 血管扩张分布性低血压',
            labelEn: 'Immune · Vasodilatory Shock',
            jumpReasonZh: '演示组胺扩血管渗漏如何迅速击穿平均动脉压',
            jumpReasonEn: 'Demonstrate histamine vasodilation crashing MAP',
          },
          {
            organId: 'heart',
            step: 1,
            paramsOverride: {
              heartRate: 112,
              plaqueStenosisPct: 24,
              systolicBp: 86,
              diastolicBp: 52,
            },
            labelZh: '心脏 · 低舒张压冠脉灌注不足',
            labelEn: 'Heart · Low Diastolic Perfusion',
            jumpReasonZh: '演示舒张压跌至 52 mmHg 时冠脉充盈驱动下降',
            jumpReasonEn: 'Demonstrate reduced coronary filling pressure at 52 mmHg DBP',
          },
        ],
        redFlagZh:
          '低血压伴持续晕厥、皮肤湿冷、黑便/剧烈腹痛或过敏喉紧皮疹，立刻平卧抬腿并拨打 120。',
        redFlagEn:
          'Hypotension with fainting, clammy skin, GI/pelvic bleeding, or hives/throat tightness: lie flat, raise legs, call 120/911.',
      },
    ],
  },
  {
    id: 'spo2',
    category: 'cardiopulmonary',
    nameZh: '静息指脉血氧饱和度',
    nameEn: 'Resting Pulse Oximetry',
    shortCode: 'SpO₂',
    aliases: ['SpO2', 'SaO2', '血氧', '血氧饱和度', 'oximetry', 'oxygen saturation'],
    unit: '%',
    refRangeZh: '海平面健康成人静息约 95%–100%（慢性肺病基线可能略低，以医生告知为准）',
    refRangeEn: 'Healthy adults at sea level: ~95%–100% (chronic lung baselines may differ)',
    organDrivers: [
      {
        organId: 'alveolus',
        roleZh: '肺泡通气量、血气屏障厚度（Fick 定律）与 V/Q 匹配直接决定动脉血氧饱和度',
        roleEn: 'Alveolar ventilation, barrier thickness (Fick’s Law), and V/Q ratio directly govern SaO₂',
      },
      {
        organId: 'airway',
        roleZh: '上气道通畅度是氧气进入肺泡的前置阀门',
        roleEn: 'Upper airway patency is the upstream gateway feeding oxygen into alveoli',
      },
    ],
    numericCheck: {
      lowMax: 94.9,
      highMin: 95,
      step: 1,
      placeholderZh: '输入血氧 %，如 91',
      placeholderEn: 'Enter SpO₂ %, e.g. 91',
    },
    deviations: [
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓ (<95%)',
        labelEn: 'Low ↓ (<95%)',
        shortActionZh: '进入肺泡缺氧 / 气道梗阻演示',
        shortActionEn: 'Open Hypoxia 3D',
        mechanismZh:
          '肺间质水肿使血气屏障增厚（弥散速率与厚度成反比）、肺泡低通气或气道阻塞，都会把动脉血氧推入氧解离曲线陡降段。',
        mechanismEn:
          'Interstitial edema thickening the diffusion barrier, hypoventilation, or airway obstruction drops oxygenation onto the steep Hb dissociation slope.',
        manifestationsZh: ['呼吸急促、胸闷气短、平躺喘憋加重', '明显缺氧时口唇甲床青紫、心率加快、头晕嗜睡'],
        manifestationsEn: ['Shortness of breath, rapid breathing, orthopnea', 'Cyanotic lips/nails, racing pulse, drowsiness when severe'],
        targets: [
          {
            organId: 'alveolus',
            step: 1,
            paramsOverride: {
              ventilation: 2.8,
              membraneThickness: 1.9,
              bloodFlow: 5.0,
              inspiredO2Pct: 21,
            },
            labelZh: '肺泡 · 血气屏障增厚低氧态',
            labelEn: 'Alveolus · Thickened Barrier Hypoxia',
            jumpReasonZh: '载入 1.9 μm 增厚屏障 + 低通气观察 SaO₂ 下滑',
            jumpReasonEn: 'Load 1.9 μm thickened barrier + low ventilation hypoxia state',
          },
          {
            organId: 'airway',
            step: 2,
            paramsOverride: {
              swallowPhasePct: 40,
              obstructionPct: 78,
              intervention: 'none',
              thrustForcePct: 0,
            },
            labelZh: '气道 · 上气道梗阻通气衰减',
            labelEn: 'Airway · Mechanical Obstruction',
            jumpReasonZh: '演示气道机械狭窄时气流急剧跌落',
            jumpReasonEn: 'Demonstrate rapid airflow drop during airway obstruction',
          },
        ],
        redFlagZh:
          '暖手复测静息仍 ≤92%–93%，或伴口唇发紫、三凹征、端坐呼吸或意识模糊，立刻急诊吸氧评估。',
        redFlagEn:
          'Confirmed resting SpO₂ ≤92%–93% (warm hand) or cyanosis, labored breathing, or drowsiness requires immediate emergency care.',
      },
      {
        direction: 'high',
        isPathologic: false,
        labelZh: '饱和 / 正常高值 (95–100%)',
        labelEn: 'Saturated / Normal (95–100%)',
        shortActionZh: '对照肺泡高效换气稳态',
        shortActionEn: 'View Optimal Alveolus 3D',
        mechanismZh:
          '血氧饱和度物理上限为 100%，静息 95%–100% 说明 0.5 μm 薄血气屏障与 V/Q 匹配运行良好（仅慢性 CO₂ 潴留 COPD 患者吸氧时需遵医嘱控目标 88%–92%，切忌盲目高流量纯氧）。',
        mechanismEn:
          '100% is the physical saturation ceiling; 95%–100% reflects thin 0.5 μm diffusion and healthy V/Q (chronic CO₂-retaining COPD targets 88%–92% under physician guidance).',
        manifestationsZh: ['呼吸平缓省力，无缺氧表现'],
        manifestationsEn: ['Effortless normal breathing without hypoxia'],
        targets: [
          {
            organId: 'alveolus',
            step: 0,
            paramsOverride: {
              ventilation: 4.2,
              membraneThickness: 0.5,
              bloodFlow: 5.0,
              inspiredO2Pct: 21,
            },
            labelZh: '肺泡 · 0.5 μm 高效弥散稳态',
            labelEn: 'Alveolus · Healthy Gas Exchange',
            jumpReasonZh: '对照正常通气与薄屏障下的 98% 氧合基线',
            jumpReasonEn: 'Compare healthy ~98% oxygenation at 0.5 μm barrier',
          },
        ],
        redFlagZh: '老慢支（COPD）患者出现嗜睡时切忌自行猛调高流量纯氧追求 100%，以免加重 CO₂ 麻醉。',
        redFlagEn: 'Do not crank uncontrolled high-flow oxygen toward 100% in drowsy COPD patients (CO₂ retention risk).',
      },
    ],
  },
  {
    id: 'spirometry_fev1',
    category: 'cardiopulmonary',
    nameZh: '肺活量 / 一秒率',
    nameEn: 'Spirometry (FVC / FEV1)',
    shortCode: 'FEV1 / FVC',
    aliases: ['FEV1', 'FVC', '肺功能', '肺活量', '一秒率', 'spirometry', 'COPD', '哮喘'],
    unit: '%',
    refRangeZh: 'FEV1/FVC 通常 ≥70%，FVC 与 FEV1 ≥80% 预计值（以肺功能室报告为准）',
    refRangeEn: 'Typically FEV1/FVC ≥70% and FVC/FEV1 ≥80% predicted (follow lab report)',
    organDrivers: [
      {
        organId: 'alveolus',
        roleZh: '每分钟肺泡有效通气量受阻会直接推高动脉 PCO₂ 引发呼吸性酸中毒',
        roleEn: 'Restricted alveolar ventilation directly raises PaCO₂ and CO₂ retention',
      },
      {
        organId: 'airway',
        roleZh: '气道管腔狭窄（阻塞性）显著拉升呼气阻力、压低一秒用力呼气容积',
        roleEn: 'Narrowed airways (obstructive) surge expiratory resistance and cut FEV1',
      },
    ],
    numericCheck: {
      lowMax: 69.9,
      highMin: 70,
      step: 1,
      placeholderZh: '输入 FEV1/FVC %，如 62',
      placeholderEn: 'Enter FEV1/FVC %, e.g. 62',
    },
    deviations: [
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓ (<70%)',
        labelEn: 'Low ↓ (<70%)',
        shortActionZh: '进入低通气 CO₂ 潴留演示',
        shortActionEn: 'Open Hypoventilation 3D',
        mechanismZh:
          '小气道痉挛或肺泡弹性回缩受损使呼气流速减慢、残气滞留，有效肺泡通气量下滑并逐渐引起二氧化碳排出障碍。',
        mechanismEn:
          'Airway narrowing or lost elastic recoil slows forced exhalation, trapping air and impairing alveolar CO₂ clearance.',
        manifestationsZh: ['活动后气短、呼气拉长或喘息哮鸣', '急性加重时呼吸浅快、胸闷、CO₂ 潴留致嗜睡头痛'],
        manifestationsEn: ['Exertional dyspnea, wheezing, prolonged exhalation', 'Morning headache or drowsiness during CO₂ retention'],
        targets: [
          {
            organId: 'alveolus',
            step: 3,
            paramsOverride: {
              ventilation: 2.0,
              membraneThickness: 0.9,
              bloodFlow: 4.8,
              inspiredO2Pct: 21,
            },
            labelZh: '肺泡 · 低通气与 CO₂ 潴留',
            labelEn: 'Alveolus · CO₂ Retention',
            jumpReasonZh: '载入 2.0 L/min 低通气演示 PCO₂ 攀升与换气衰竭',
            jumpReasonEn: 'Load 2.0 L/min hypoventilation showing CO₂ buildup',
          },
          {
            organId: 'airway',
            step: 2,
            paramsOverride: {
              swallowPhasePct: 12,
              obstructionPct: 62,
              intervention: 'encourage_cough',
              thrustForcePct: 20,
            },
            labelZh: '气道 · 管腔狭窄通气受限',
            labelEn: 'Airway · Airflow Limitation',
            jumpReasonZh: '演示气道口径缩小导致的通气阻力飙升',
            jumpReasonEn: 'Demonstrate high resistance from narrowed airway caliber',
          },
        ],
        redFlagZh:
          '出现静息喘息不能平卧、说话不成句、哮鸣音加重或嗜睡含糊，须立即急诊。',
        redFlagEn:
          'Unable to speak full sentences, severe wheezing, orthopnea, or drowsiness requires immediate ER care.',
      },
      {
        direction: 'high',
        isPathologic: false,
        labelZh: '充沛 / 正常高值 (≥70%)',
        labelEn: 'Strong / Normal (≥70%)',
        shortActionZh: '对照气道通畅换气稳态',
        shortActionEn: 'View Clear Airway 3D',
        mechanismZh:
          '气道弹性与通气储备充沛，规律有氧运动者肺活量常高于预计值 100%，属良好心肺功能体现。',
        mechanismEn:
          'Strong airway patency and ventilatory reserve; regular aerobic training often yields FVC/FEV1 above 100% predicted.',
        manifestationsZh: ['日常与运动通气游刃有余，无气流受限表现'],
        manifestationsEn: ['Comfortable ventilatory reserve during rest and exercise'],
        targets: [
          {
            organId: 'alveolus',
            step: 0,
            paramsOverride: {
              ventilation: 5.0,
              membraneThickness: 0.5,
              bloodFlow: 5.2,
              inspiredO2Pct: 21,
            },
            labelZh: '肺泡 · 充沛通气稳态对照',
            labelEn: 'Alveolus · Strong Ventilation',
            jumpReasonZh: '对照高通气储备下的氧合与 CO₂ 清除效率',
            jumpReasonEn: 'Compare strong ventilation and crisp CO₂ clearance',
          },
        ],
        redFlagZh: '注意：极少数限制性肺病（肺容积整体变小）FVC 下降时，FEV1/FVC 比值可能看似正常或偏高，需结合 FVC 预计值百分比同看。',
        redFlagEn: 'Note: Restrictive patterns can keep FEV1/FVC ratio high while FVC itself drops—always read both together.',
      },
    ],
  },
  {
    id: 'iop',
    category: 'endocrine_bone',
    nameZh: '眼压',
    nameEn: 'Intraocular Pressure',
    shortCode: 'IOP',
    aliases: ['IOP', '眼压', '青光眼', '高眼压', 'glaucoma', 'intraocular pressure'],
    unit: 'mmHg',
    refRangeZh: '约 10–21 mmHg（双眼差值一般 <5 mmHg，具体以眼科检查为准）',
    refRangeEn: 'Approx. 10–21 mmHg (general adult reference; follow ophthalmology report)',
    organDrivers: [
      {
        organId: 'eye',
        roleZh: '睫状体房水生成速率与前房角小梁网排出通畅度的动态压差决定眼压',
        roleEn: 'Balance between ciliary aqueous production and trabecular angle outflow sets IOP',
      },
    ],
    numericCheck: {
      lowMax: 9.9,
      highMin: 21.1,
      step: 1,
      placeholderZh: '输入眼压 mmHg，如 28',
      placeholderEn: 'Enter IOP (mmHg), e.g. 28',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (>21 mmHg)',
        labelEn: 'High ↑ (>21 mmHg)',
        shortActionZh: '进入暗光窄房角高眼压演示',
        shortActionEn: 'Open Angle-Closure 3D',
        mechanismZh:
          '暗环境下瞳孔散大令周边虹膜堆积挤压窄前房角，堵死小梁网排水口；房水只进不出使眼压急剧飙升，压迫视神经纤维。',
        mechanismEn:
          'Dark-room pupil dilation crowds a narrow anterior chamber angle, blocking trabecular drainage and rapidly spiking IOP against the optic nerve.',
        manifestationsZh: ['眼球发胀发硬、看灯光现彩虹圈（虹视）与雾视', '急性发作伴同侧剧烈偏头痛、眼红畏光甚至恶心呕吐'],
        manifestationsEn: ['Firm aching eye, rainbow halos around lights, misty vision', 'Ipsilateral headache, red eye, nausea/vomiting in acute closure'],
        targets: [
          {
            organId: 'eye',
            step: 2,
            paramsOverride: {
              ambientLightPct: 4,
              angleWidthDeg: 13,
              aqueousProduction: 1.15,
            },
            labelZh: '眼睛 · 关灯窄房角眼压飙升',
            labelEn: 'Eye · Acute Angle Closure',
            jumpReasonZh: '载入 4% 暗光 + 13° 窄房角演示房水阻滞与眼压危机',
            jumpReasonEn: 'Load 4% dim light + 13° angle showing acute IOP spike',
          },
        ],
        redFlagZh:
          '突发眼痛眼红、虹视、视力骤降伴同侧剧烈头痛恶心呕吐，属急性闭角型青光眼，必须立刻开灯并眼科急诊！',
        redFlagEn:
          'Sudden painful red eye with halos, vision loss, and headache/nausea is acute angle-closure glaucoma—turn lights on and go to ER immediately.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '偏低 ↓ (<10 mmHg)',
        labelEn: 'Low ↓ (<10 mmHg)',
        shortActionZh: '对照宽房角畅通稳态',
        shortActionEn: 'View Normal Aqueous Flow 3D',
        mechanismZh:
          '无外伤手术史者眼压 8–10 mmHg 常属角膜偏薄或生理低基线；仅在眼球外伤、眼科术后渗漏或睫状体脱离时，过低眼压（<6 mmHg）才可能影响视网膜形态。',
        mechanismEn:
          'Mildly low IOP (8–10 mmHg) without injury often reflects thin corneas; true hypotony (<6 mmHg) after trauma or surgery needs prompt eye care.',
        manifestationsZh: ['生理性偏低无不适；若外伤/术后骤降伴视物变形需立即复查'],
        manifestationsEn: ['Asymptomatic if physiological; blurry/distorted vision after trauma/surgery needs urgent check'],
        targets: [
          {
            organId: 'eye',
            step: 0,
            paramsOverride: {
              ambientLightPct: 75,
              angleWidthDeg: 34,
              aqueousProduction: 1.0,
            },
            labelZh: '眼睛 · 正常房水循环稳态',
            labelEn: 'Eye · Balanced Aqueous Outflow',
            jumpReasonZh: '对照充足光照 + 宽房角时房水出入平衡态',
            jumpReasonEn: 'Compare balanced aqueous production and outflow',
          },
        ],
        redFlagZh: '眼球钝挫伤、锐器伤或近期眼科手术后若突发眼软、视力模糊或剧痛，须立即眼科急诊排查渗漏。',
        redFlagEn: 'Urgent eye check if low IOP or blurred vision follows eye trauma or recent surgery.',
      },
    ],
  },
  {
    id: 'bmd_tscore',
    category: 'endocrine_bone',
    nameZh: '骨密度 T 值',
    nameEn: 'Bone Mineral Density T-Score',
    shortCode: 'BMD / T-score',
    aliases: ['BMD', 'DXA', 'T-score', 'T值', '骨密度', '骨质疏松', 'osteoporosis'],
    unit: 'SD (T-score)',
    refRangeZh: 'T ≥ -1.0 正常；-2.5 < T < -1.0 骨量减少；T ≤ -2.5 骨质疏松范围（以 DXA 报告为准）',
    refRangeEn: 'T ≥ -1.0 normal; -2.5 < T < -1.0 osteopenia; T ≤ -2.5 osteoporosis range (DXA)',
    organDrivers: [
      {
        organId: 'bone',
        roleZh: '沃尔夫力学刺激、钙/维生素 D 供给与成骨-破骨细胞重塑平衡共同决定骨小梁致密度',
        roleEn: 'Mechanical loading (Wolff’s law), Ca/Vit-D supply, and osteoblast-osteoclast balance set trabecular density',
      },
    ],
    numericCheck: {
      lowMax: -1.01,
      highMin: -1.0,
      step: 0.1,
      placeholderZh: '输入 T 值，如 -2.6',
      placeholderEn: 'Enter T-score, e.g. -2.6',
    },
    deviations: [
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓ (<-1.0)',
        labelEn: 'Low ↓ (<-1.0)',
        shortActionZh: '进入骨小梁稀疏脆性演示',
        shortActionEn: 'Open Osteoporosis 3D',
        mechanismZh:
          '破骨细胞溶解吸收持续快于成骨细胞修复（久坐缺力学刺激、缺钙/维 D 或绝经后激素下降），承重骨小梁变细断裂、孔隙扩大。',
        mechanismEn:
          'Osteoclastic resorption outpaces rebuilding due to low loading, Ca/Vit-D deficit, or estrogen decline, thinning and disconnecting trabeculae.',
        manifestationsZh: ['早期常无任何痛感（“静默流行病”）', '进展期现腰背弥漫酸痛、身高变矮驼背、轻微磕碰即脆性骨折'],
        manifestationsEn: ['Silent early on', 'Diffuse back ache, height loss, kyphosis, or fragility fracture from minor falls'],
        targets: [
          {
            organId: 'bone',
            step: 2,
            paramsOverride: {
              mechanicalLoadPct: 28,
              calciumVitDSupplyPct: 48,
              remodelingImbalancePct: 76,
            },
            labelZh: '骨骼 · 破骨占优骨小梁稀疏',
            labelEn: 'Bone · Trabecular Thinning',
            jumpReasonZh: '载入骨重塑失衡态，观察骨小梁空洞化与强度下滑',
            jumpReasonEn: 'Load remodeling imbalance showing trabecular porosity surge',
          },
        ],
        redFlagZh:
          '轻微跌倒甚至弯腰咳嗽后突发腰背或髋部剧痛不能负重，须立即拍片排查脆性压缩或股骨颈骨折。',
        redFlagEn:
          'Sudden severe back/hip pain or inability to bear weight after minor strain requires urgent fracture imaging.',
      },
      {
        direction: 'high',
        isPathologic: false,
        labelZh: '健壮 / 偏高 ↑ (≥-1.0)',
        labelEn: 'Dense / Normal ↑ (≥-1.0)',
        shortActionZh: '对照高承重骨小梁稳态',
        shortActionEn: 'View Strong Trabeculae 3D',
        mechanismZh:
          '规律抗阻负重运动激活沃尔夫定律（Wolff’s Law），成骨细胞顺应力线加固骨小梁；极少数老年人腰椎 DXA 假性偏高可能受骨质增生骨赘干扰。',
        mechanismEn:
          'Regular weight-bearing exercise activates Wolff’s Law to reinforce trabecular struts; note lumbar osteophytes can occasionally artificially inflate DXA readings.',
        manifestationsZh: ['骨骼抗压与防跌倒储备良好，无骨痛症状'],
        manifestationsEn: ['Strong compressive bone reserve without symptoms'],
        targets: [
          {
            organId: 'bone',
            step: 0,
            paramsOverride: {
              mechanicalLoadPct: 78,
              calciumVitDSupplyPct: 88,
              remodelingImbalancePct: 14,
            },
            labelZh: '骨骼 · 力学强化致密稳态',
            labelEn: 'Bone · Wolff-Loaded Strong Bone',
            jumpReasonZh: '对照充足抗阻刺激与钙/维 D 供给下的致密骨小梁',
            jumpReasonEn: 'Compare dense trabecular architecture under healthy loading',
          },
        ],
        redFlagZh: '中老年腰椎骨密度异常高值但伴有跌倒骨折史时，建议结合髋部 DXA 结果综合判断。',
        redFlagEn: 'If lumbar BMD looks unexpectedly high alongside fracture history, check hip DXA as well.',
      },
    ],
  },
  {
    id: 'amylase_lipase',
    category: 'hepatic_gi',
    nameZh: '血淀粉酶 / 脂肪酶',
    nameEn: 'Serum Amylase / Lipase',
    shortCode: 'AMY / LPS',
    aliases: ['AMY', 'LPS', '淀粉酶', '脂肪酶', '胰腺', '胰腺炎', 'amylase', 'lipase'],
    unit: 'U/L',
    refRangeZh: '淀粉酶约 30–110 U/L；脂肪酶约 13–60 U/L（一般成人参考区间，以报告单为准）',
    refRangeEn: 'Amylase ~30–110 U/L; Lipase ~13–60 U/L (general adult reference; follow lab report)',
    organDrivers: [
      {
        organId: 'pancreas',
        roleZh: '胰腺腺泡以无活性酶原形式合成消化酶；胰管高压反流即在胰内提前激活自消化',
        roleEn: 'Pancreatic acini produce inactive zymogens; ductal pressure prematurely activates autodigestion',
      },
      {
        organId: 'gallbladder',
        roleZh: '胆总管与主胰管汇合于壶腹部，胆石嵌顿是胆源性急性胰腺炎首要机械诱因',
        roleEn: 'Gallstones impacting the shared ampulla of Vater are a leading trigger of acute pancreatitis',
      },
    ],
    numericCheck: {
      lowMax: 12.9,
      highMin: 111,
      step: 5,
      placeholderZh: '输入淀粉酶/脂肪酶，如 380',
      placeholderEn: 'Enter amylase/lipase, e.g. 380',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑',
        labelEn: 'High ↑',
        shortActionZh: '进入胰酶自消化 / 胆石梗阻演示',
        shortActionEn: 'Open Pancreatitis 3D',
        mechanismZh:
          '高脂酗酒或胆石阻塞共同通道令胰管内压飙升，胰蛋白酶原在胰腺内提前激活消化自身腺泡，脂肪酶与淀粉酶成倍涌入血液。',
        mechanismEn:
          'Binge alcohol/fat or an impacted gallstone spikes ductal pressure, prematurely activating trypsinogen and spilling lipase/amylase into blood.',
        manifestationsZh: ['中上腹持续钻顶样剧痛，常向腰背部呈束带状放射', '频繁剧烈呕吐且吐后腹痛不缓解、平躺加重弯腰略轻'],
        manifestationsEn: ['Severe constant epigastric pain radiating band-like to back', 'Persistent vomiting unrelieved by emptying; worse lying flat'],
        targets: [
          {
            organId: 'pancreas',
            step: 3,
            paramsOverride: {
              mealGlycemicLoad: 74,
              insulinSensitivityPct: 60,
              bingeFatAlcoholPct: 94,
            },
            labelZh: '胰腺 · 胰管高压与胰酶自激活',
            labelEn: 'Pancreas · Acute Autodigestion',
            jumpReasonZh: '载入暴饮高脂态，演示胰管内压与脂肪酶飙升',
            jumpReasonEn: 'Load binge fat/alcohol showing intraductal pressure & lipase spike',
          },
          {
            organId: 'gallbladder',
            step: 3,
            paramsOverride: { fastingHours: 16, mealFatGrams: 68, stoneBurdenPct: 86 },
            labelZh: '胆囊 · 共同通道结石嵌顿',
            labelEn: 'Gallbladder · Shared-Duct Impaction',
            jumpReasonZh: '对照胆结石卡顿引发胆源性胰腺炎通路',
            jumpReasonEn: 'Compare gallstone impaction blocking biliary-pancreatic outflow',
          },
        ],
        redFlagZh:
          '酶学超上限 3 倍伴持续上腹剧痛与频繁呕吐属急性胰腺炎急症，立刻严格禁食禁水并赴急诊！',
        redFlagEn:
          'Enzymes >3× ULN with severe constant epigastric pain and vomiting is acute pancreatitis—strict NPO and immediate ER!',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '偏低 ↓',
        labelEn: 'Low ↓',
        shortActionZh: '对照胰腺外分泌稳态',
        shortActionEn: 'View Calm Pancreas 3D',
        mechanismZh:
          '普通人群轻度偏低通常代表无急性胰腺炎症；仅在长期慢性胰腺炎腺泡萎缩伴脂肪泻消瘦时，极低脂肪酶才提示外分泌储备不足。',
        mechanismEn:
          'Mildly low values usually exclude acute pancreatitis; only very low lipase with oily stools and weight loss suggests chronic exocrine insufficiency.',
        manifestationsZh: ['健康人群无不适；若长期进食油腻即腹泻漂油需排查慢性胰腺功能'],
        manifestationsEn: ['Asymptomatic normally; chronic fatty floating stools warrant GI check'],
        targets: [
          {
            organId: 'pancreas',
            step: 2,
            paramsOverride: {
              mealGlycemicLoad: 36,
              insulinSensitivityPct: 95,
              bingeFatAlcoholPct: 8,
            },
            labelZh: '胰腺 · 胰管低压平稳排空态',
            labelEn: 'Pancreas · Normal Exocrine Flow',
            jumpReasonZh: '对照正常进餐时胰管低压与酶原安全排入十二指肠',
            jumpReasonEn: 'Compare normal low-pressure zymogen outflow into duodenum',
          },
        ],
        redFlagZh: '若合并长期油滴样便（脂肪泻）与进行性消瘦，建议消化科评估胰腺外分泌功能。',
        redFlagEn: 'Chronic greasy stools with weight loss warrant gastroenterology evaluation.',
      },
    ],
  },
  {
    id: 'wbc_crp',
    category: 'hematology_immune',
    nameZh: '白细胞计数 / C 反应蛋白',
    nameEn: 'White Blood Cell / CRP',
    shortCode: 'WBC / CRP',
    aliases: ['WBC', 'CRP', 'hs-CRP', '白细胞', 'C反应蛋白', '炎症', '感染', 'leukocyte'],
    unit: '×10⁹/L',
    refRangeZh: 'WBC 约 3.5–9.5 ×10⁹/L；常规 CRP <5–10 mg/L（具体以检验科报告单为准）',
    refRangeEn: 'WBC ~3.5–9.5 ×10⁹/L; CRP <5–10 mg/L (follow your lab report)',
    organDrivers: [
      {
        organId: 'immune',
        roleZh: '免疫效应细胞活化释放细胞因子，动员白细胞并促发急性期炎症级联',
        roleEn: 'Immune effector activation mobilizes leukocytes and drives acute inflammatory cytokines',
      },
      {
        organId: 'skin',
        roleZh: '炎症致热原上调下丘脑体温调定点，引发寒战产热与高热',
        roleEn: 'Inflammatory pyrogens raise the hypothalamic set-point, causing chills and fever',
      },
    ],
    numericCheck: {
      lowMax: 3.49,
      highMin: 9.51,
      step: 0.5,
      placeholderZh: '输入 WBC 数值，如 14.5 或 2.6',
      placeholderEn: 'Enter WBC (×10⁹/L), e.g. 14.5 or 2.6',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (>9.5)',
        labelEn: 'High ↑ (>9.5)',
        shortActionZh: '进入免疫炎症 / 发热调定点演示',
        shortActionEn: 'Open Inflammation & Fever 3D',
        mechanismZh:
          '细菌感染、组织坏死或剧烈应激会动员骨髓释放白细胞，并由白介素刺激肝脏数小时内大量合成 CRP，同时致热原上调体温调定点。',
        mechanismEn:
          'Infection, injury, or acute stress mobilizes leukocytes, spikes hepatic CRP synthesis, and elevates the hypothalamic fever set-point.',
        manifestationsZh: ['发热寒战、局部红肿热痛或咽痛咳嗽尿痛等感染灶体征', '全身乏力肌肉酸痛、心率增快'],
        manifestationsEn: ['Fever, chills, localized redness/pain or focal infection signs', 'Fatigue, body aches, faster pulse'],
        targets: [
          {
            organId: 'immune',
            step: 0,
            paramsOverride: { allergenLoad: 58, minutesElapsed: 12, epinephrineDoseMg: 0 },
            labelZh: '免疫 · 效应细胞活化与渗漏',
            labelEn: 'Immune · Acute Inflammatory Leak',
            jumpReasonZh: '演示免疫介质激活引发毛细血管通透性升高',
            jumpReasonEn: 'Demonstrate immune mediator release and vascular leak',
          },
          {
            organId: 'skin',
            step: 1,
            paramsOverride: { setPointC: 39.2, coreTempC: 37.6, ambientTempC: 24, humidityPct: 45 },
            labelZh: '皮肤体温 · 致热原调定点上移',
            labelEn: 'Skin · Pyrogen Fever Set-Point',
            jumpReasonZh: '演示炎症上调体温调定点引起寒战产热的机制',
            jumpReasonEn: 'Demonstrate hypothalamic set-point rise causing fever chills',
          },
        ],
        redFlagZh:
          'WBC/CRP 显著升高伴持续高热寒战、血压下降、呼吸急促或意识淡漠，须立刻急诊排查重症感染与脓毒症。',
        redFlagEn:
          'Markedly high WBC/CRP with persistent high fever, low BP, rapid breathing, or confusion warrants immediate ER sepsis care.',
      },
      {
        direction: 'low',
        isPathologic: true,
        labelZh: 'WBC 偏低 ↓ (<3.5)',
        labelEn: 'Low WBC ↓ (<3.5)',
        shortActionZh: '查看免疫防线基线对照',
        shortActionEn: 'View Immune Baseline 3D',
        mechanismZh:
          '常见于病毒感染一过性消耗/抑制、部分药物影响或骨髓储备不足；中性粒细胞过低会削弱机体抵御细菌入侵的第一道屏障。',
        mechanismEn:
          'Often stems from transient viral suppression, medications, or reduced marrow reserve; severe neutropenia lowers antibacterial defense.',
        manifestationsZh: ['轻度偏低多无感觉', '显著偏低时易反复口腔溃疡、咽喉感染或低烧迁延'],
        manifestationsEn: ['Often silent when mild', 'Recurrent mouth ulcers or infections if severely reduced'],
        targets: [
          {
            organId: 'immune',
            step: 0,
            paramsOverride: { allergenLoad: 12, minutesElapsed: 4, epinephrineDoseMg: 0 },
            labelZh: '免疫 · 防线稳态与低储备提醒',
            labelEn: 'Immune · Defense Baseline',
            jumpReasonZh: '回顾免疫应答稳态与低白细胞期防感染边界',
            jumpReasonEn: 'Review immune homeostasis and neutropenia precautions',
          },
        ],
        redFlagZh:
          '白细胞显著偏低（尤其合并中性粒细胞缺乏）一旦出现 ≥38.0℃ 发热或寒战，须立即急诊！',
        redFlagEn:
          'Low WBC/neutropenia combined with fever ≥38.0°C or chills is a medical emergency—go to ER immediately.',
      },
    ],
  },
  {
    id: 'hemoglobin',
    category: 'hematology_immune',
    nameZh: '血红蛋白',
    nameEn: 'Hemoglobin',
    shortCode: 'Hb / HGB',
    aliases: ['Hb', 'HGB', '贫血', '血红蛋白', '血色素', 'hemoglobin', 'anemia'],
    unit: 'g/L',
    refRangeZh: '一般成人男性约 130–175 g/L、女性约 115–150 g/L（具体以检验科报告单为准）',
    refRangeEn: 'General adults: male ~130–175 g/L, female ~115–150 g/L (follow lab report)',
    organDrivers: [
      {
        organId: 'pelvis_female',
        roleZh: '黄体破裂或盆腔急症内出血可在数小时内拉低血红蛋白并推高休克指数',
        roleEn: 'Pelvic internal bleeding (e.g. luteal rupture) drops Hb rapidly within hours',
      },
      {
        organId: 'colon',
        roleZh: '消化道息肉/糜烂慢性隐匿失血是成人不明原因缺铁性贫血的重点排查源',
        roleEn: 'Occult lower-GI polyp/mucosal oozing is a key cause of unexplained iron-deficiency anemia',
      },
      {
        organId: 'alveolus',
        roleZh: '长期高原低氧或慢性肺换气不足会刺激代偿性红细胞生成使血红蛋白偏高',
        roleEn: 'Chronic altitude or pulmonary hypoxia stimulates compensatory RBC elevation',
      },
    ],
    numericCheck: {
      lowMax: 114.9,
      highMin: 175.1,
      step: 5,
      placeholderZh: '输入 Hb (g/L)，如 92 或 185',
      placeholderEn: 'Enter Hb (g/L), e.g. 92 or 185',
    },
    deviations: [
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓（贫血线索）',
        labelEn: 'Low ↓ (Anemia)',
        shortActionZh: '进入急性失血 / 隐匿渗血演示',
        shortActionEn: 'Open Blood-Loss 3D',
        mechanismZh:
          '血红蛋白携氧能力下降，常见于铁/叶酸/B12 造血原料不足，或消化道慢性渗血与腹盆腔急性内出血。',
        mechanismEn:
          'Reduced O₂-carrying capacity from iron/B12/folate deficit, chronic GI oozing, or acute internal hemorrhage.',
        manifestationsZh: ['面色睑结膜苍白、活动后心慌气短、头晕易倦', '急性失血伴冷汗心率骤升、下腹痛或黑便'],
        manifestationsEn: ['Pale conjunctiva, exertional palpitations, dizziness, fatigue', 'Clammy sweats, fast pulse, abdominal pain or dark stool if acute'],
        targets: [
          {
            organId: 'pelvis_female',
            step: 2,
            paramsOverride: { cycleDay: 23, intraAbdominalImpact: 72, delayHours: 2.5 },
            labelZh: '女性盆腔 · 急性内出血 Hb 骤降',
            labelEn: 'Female Pelvis · Acute Internal Bleed',
            jumpReasonZh: '演示黄体破裂内出血时血红蛋白下跌与休克指数攀升',
            jumpReasonEn: 'Demonstrate Hb fall and shock-index rise during luteal rupture',
          },
          {
            organId: 'colon',
            step: 3,
            paramsOverride: {
              dietaryFiberGrams: 12,
              transitSpeedPct: 36,
              mucosaRiskLoadPct: 82,
            },
            labelZh: '结肠 · 隐匿失血与黏膜早筛',
            labelEn: 'Colon · Occult GI Bleed Check',
            jumpReasonZh: '理解不明原因贫血为何须排查下消化道息肉/病变',
            jumpReasonEn: 'See why unexplained anemia prompts lower-GI mucosal screening',
          },
        ],
        redFlagZh:
          '血红蛋白短期骤降（或 <70 g/L）伴黑便/呕血、突发下腹撕裂痛晕厥或静息心慌气促，立刻急诊。',
        redFlagEn:
          'Rapid Hb fall (or <70 g/L) with GI bleeding, sudden pelvic pain/fainting, or resting dyspnea requires immediate ER care.',
      },
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (>175)',
        labelEn: 'High ↑ (>175)',
        shortActionZh: '进入低氧代偿演示',
        shortActionEn: 'Open Hypoxia Compensation 3D',
        mechanismZh:
          '常见于体液浓缩（脱水少饮水）、长期吸烟、高原低氧或慢性肺换气不足刺激促红细胞生成素（EPO）代偿增多，血液黏稠度随之增加。',
        mechanismEn:
          'Often reflects dehydration, smoking, high-altitude hypoxia, or chronic lung hypoxia stimulating EPO—thickening blood viscosity.',
        manifestationsZh: ['轻度多无症状；显著偏高时面色紫红、头胀耳鸣、血栓风险抬高'],
        manifestationsEn: ['Often silent mildly; ruddy complexion, head fullness, higher clot risk if marked'],
        targets: [
          {
            organId: 'alveolus',
            step: 0,
            paramsOverride: {
              ventilation: 4.8,
              membraneThickness: 0.6,
              bloodFlow: 5.0,
              inspiredO2Pct: 15,
            },
            labelZh: '肺泡 · 高原低氧代偿环境',
            labelEn: 'Alveolus · Altitude Low-O₂ Drive',
            jumpReasonZh: '演示吸入氧偏低（15%）如何长期驱动红细胞代偿升高',
            jumpReasonEn: 'Demonstrate low inspired O₂ (15%) driving compensatory RBC rise',
          },
        ],
        redFlagZh:
          '若持续明显偏高（如 >185–200 g/L）伴头痛视物模糊、皮肤瘙痒或肢体麻木肿痛，应尽快血液科排查真性红细胞增多与血栓风险。',
        redFlagEn:
          'Sustained Hb >185–200 g/L with headache, itching, or clot signs warrants hematology evaluation.',
      },
    ],
  },
  {
    id: 'fobt',
    category: 'hepatic_gi',
    nameZh: '便潜血 / 粪便免疫化学检测',
    nameEn: 'Fecal Occult Blood / FIT',
    shortCode: 'FOBT / FIT',
    aliases: ['FOBT', 'FIT', 'OB', '便潜血', '大便隐血', '便血', 'occult blood'],
    unit: '定性 (- / +)',
    refRangeZh: '正常为阴性（-）；免疫法 FIT 特异识别人血红蛋白，阳性须定位消化道出血源',
    refRangeEn: 'Normally negative (-); immunochemical FIT specifically detects human hemoglobin',
    organDrivers: [
      {
        organId: 'colon',
        roleZh: '结直肠腺瘤息肉与黏膜病变表面微血管脆弱，极易产生肉眼难察的微量渗血',
        roleEn: 'Colorectal adenomas and mucosal lesions have fragile surface vessels that ooze microscopic blood',
      },
      {
        organId: 'stomach',
        roleZh: '胃酸与止痛药破坏胃黏液屏障致糜烂溃疡，同样可表现为便潜血阳性或黑便',
        roleEn: 'Gastric mucosal barrier erosion from acid/NSAIDs also causes occult blood or melena',
      },
    ],
    deviations: [
      {
        direction: 'abnormal',
        isPathologic: true,
        labelZh: '阳性 (+)',
        labelEn: 'Positive (+)',
        shortActionZh: '进入结肠早筛 / 胃黏膜演示',
        shortActionEn: 'Open GI Mucosa 3D',
        mechanismZh:
          '胃肠道黏膜表面出现肉眼不可见的微量渗血，可能源于胃黏膜糜烂、痔疮肛裂，也可能是结直肠腺瘤息肉早筛捕捉到的黄金窗口。',
        mechanismEn:
          'Microscopic GI blood loss—ranging from gastric erosion or hemorrhoids to screen-detected colorectal adenomas.',
        manifestationsZh: ['多数便潜血阳性者肉眼看大便完全正常、毫无痛感', '出血量增大时现鲜红/暗红血便、柏油黑便或排便习惯改变'],
        manifestationsEn: ['Stool often looks normal with zero pain', 'Larger bleeds present as red/maroon blood, tarry black stool, or bowel shifts'],
        targets: [
          {
            organId: 'colon',
            step: 3,
            paramsOverride: {
              dietaryFiberGrams: 11,
              transitSpeedPct: 34,
              mucosaRiskLoadPct: 86,
            },
            labelZh: '结肠 · 腺瘤息肉与肠镜早筛',
            labelEn: 'Colon · Adenoma Screening',
            jumpReasonZh: '演示高危黏膜息肉负荷与早筛切除阻断链',
            jumpReasonEn: 'Demonstrate colorectal adenoma screening and interception',
          },
          {
            organId: 'stomach',
            step: 1,
            paramsOverride: {
              acidLoad: 7.6,
              lesTone: 19,
              mucosaBarrier: 32,
              posture: 'upright',
            },
            labelZh: '胃 · 黏膜屏障破损糜烂态',
            labelEn: 'Stomach · Mucosa Barrier Erosion',
            jumpReasonZh: '演示止痛药与胃酸削弱黏液层致黏膜受损机制',
            jumpReasonEn: 'Demonstrate NSAID + acid weakening the gastric mucus shield',
          },
        ],
        redFlagZh:
          '出现柏油样发亮黑便、暗红血便、呕血或头晕冷汗乏力，属活动性消化道出血急症，立刻急诊！',
        redFlagEn:
          'Tarry black stool, maroon blood, hematemesis, or dizziness signals active GI hemorrhage—go to ER immediately.',
      },
      {
        direction: 'normal',
        isPathologic: false,
        labelZh: '阴性 (-)',
        labelEn: 'Negative (-)',
        shortActionZh: '对照结肠高纤维稳态',
        shortActionEn: 'View Healthy Colon 3D',
        mechanismZh:
          '本次粪便样本未检出微量出血；但因息肉可能间歇渗血，45 岁以上或高危人群仍建议按指南做规范结肠镜检查。',
        mechanismEn:
          'No occult blood in this specimen; because polyps bleed intermittently, routine colonoscopy remains gold standard from age 45+.',
        manifestationsZh: ['消化道黏膜稳态良好、排便成形规律'],
        manifestationsEn: ['Healthy GI mucosal integrity and regular formed stools'],
        targets: [
          {
            organId: 'colon',
            step: 0,
            paramsOverride: {
              dietaryFiberGrams: 30,
              transitSpeedPct: 52,
              mucosaRiskLoadPct: 12,
            },
            labelZh: '结肠 · 高纤维丁酸护膜稳态',
            labelEn: 'Colon · High-Fiber Barrier Balance',
            jumpReasonZh: '对照充足膳食纤维生成丁酸滋养结肠上皮的稳态',
            jumpReasonEn: 'Compare high-fiber butyrate protection of colonic mucosa',
          },
        ],
        redFlagZh: '切勿因一次便潜血阴性就忽视持续大便变细、暗红便血或不明原因消瘦。',
        redFlagEn: 'Do not let one negative FIT override persistent rectal bleeding, thin stools, or weight loss.',
      },
    ],
  },
  {
    id: 'hr_ecg_st',
    category: 'cardiopulmonary',
    nameZh: '静息心率 / 心电图 ST-T 提示',
    nameEn: 'Resting Heart Rate / ECG ST-T',
    shortCode: 'HR / ECG ST',
    aliases: ['HR', 'ECG', 'EKG', 'ST', '心率', '心电图', 'ST段', '心动过速', 'heart rate'],
    unit: 'bpm',
    refRangeZh: '成人静息窦性心率约 60–100 次/分，ST 段位于等电位线（以心电报告为准）',
    refRangeEn: 'Resting sinus HR ~60–100 bpm; isoelectric ST segment (follow ECG report)',
    organDrivers: [
      {
        organId: 'heart',
        roleZh: '心率直接决定心动周期中舒张期冠脉灌注时长与心肌耗氧量',
        roleEn: 'Heart rate directly governs diastolic coronary filling window and myocardial O₂ demand',
      },
      {
        organId: 'thyroid',
        roleZh: '甲状腺素水平直接调控心肌起搏频率，甲亢致持续窦速、甲减致偏慢',
        roleEn: 'Thyroid hormone directly paces resting HR—high in hyperthyroidism, slow in hypothyroidism',
      },
    ],
    numericCheck: {
      lowMax: 59.9,
      highMin: 100.1,
      step: 2,
      placeholderZh: '输入静息心率 bpm，如 116 或 48',
      placeholderEn: 'Enter resting HR (bpm), e.g. 116 or 48',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏快 ↑ (>100 / ST 异常)',
        labelEn: 'Fast ↑ (>100 / ST Shift)',
        shortActionZh: '进入舒张期压缩 / 甲亢窦速演示',
        shortActionEn: 'Open Tachycardia 3D',
        mechanismZh:
          '心率加快会剧烈缩短舒张期（冠脉主要在舒张期充盈），同时推高心肌耗氧；叠加斑块狭窄时即触发心肌供需缺口与 ST 段偏移。',
        mechanismEn:
          'Faster heart rate disproportionately shrinks diastole (when coronaries fill) while raising O₂ demand—creating ischemic ST shifts if stenosis exists.',
        manifestationsZh: ['心悸心跳急促、胸闷气短、易疲倦', '伴心肌缺血时出现胸骨后压榨紧缩感与冷汗'],
        manifestationsEn: ['Palpitations, racing pulse, breathlessness', 'Chest pressure and sweating when paired with ischemia'],
        targets: [
          {
            organId: 'heart',
            step: 1,
            paramsOverride: {
              heartRate: 118,
              plaqueStenosisPct: 68,
              systolicBp: 146,
              diastolicBp: 84,
            },
            labelZh: '心脏 · 舒张期缩水与供需缺口',
            labelEn: 'Heart · Diastolic Crunch & Ischemia',
            jumpReasonZh: '演示心率 118 + 斑块狭窄导致的冠脉供需失衡',
            jumpReasonEn: 'Demonstrate coronary supply-demand gap at HR 118 + stenosis',
          },
          {
            organId: 'thyroid',
            step: 3,
            paramsOverride: {
              follicleDrivePct: 84,
              iodineSupplyPct: 105,
              sympatheticStressPct: 45,
            },
            labelZh: '甲状腺 · 甲亢驱使静息窦速',
            labelEn: 'Thyroid · Hyperthyroid Sinus Tachycardia',
            jumpReasonZh: '对照非心脏原发、由甲亢拉高的静息心率',
            jumpReasonEn: 'Compare thyroid-driven resting tachycardia',
          },
        ],
        redFlagZh:
          '心电提示急性 ST 抬高或伴压榨性胸痛、冷汗、放射痛或晕厥，立刻拨打 120 走胸痛中心！',
        redFlagEn:
          'Acute ST elevation or crushing chest pain with sweating/radiation/syncope: call 120/911 immediately.',
      },
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏慢 ↓ (<60 bpm)',
        labelEn: 'Slow ↓ (<60 bpm)',
        shortActionZh: '进入低心率周期 / 甲减演示',
        shortActionEn: 'Open Bradycardia 3D',
        mechanismZh:
          '耐力运动员常有良性高迷走窦缓（50–59 次/分）；但传导阻滞或甲状腺功能减退致心率过慢时，每分心输出量下降影响脑灌注。',
        mechanismEn:
          'Endurance training causes benign vagal bradycardia, but conduction block or hypothyroidism can drop cardiac output and cerebral perfusion.',
        manifestationsZh: ['运动员多无不适', '病理性过慢常伴头晕黑矇、乏力、活动耐量骤降或晕厥'],
        manifestationsEn: ['Asymptomatic in athletes', 'Dizziness, graying vision, fatigue, or fainting if pathological'],
        targets: [
          {
            organId: 'heart',
            step: 0,
            paramsOverride: {
              heartRate: 48,
              plaqueStenosisPct: 15,
              systolicBp: 108,
              diastolicBp: 68,
            },
            labelZh: '心脏 · 48 bpm 低心率搏动周期',
            labelEn: 'Heart · 48 bpm Slow Cycle',
            jumpReasonZh: '查看低心率下的心动周期与充盈节律',
            jumpReasonEn: 'Inspect cardiac cycle dynamics at 48 bpm',
          },
          {
            organId: 'thyroid',
            step: 2,
            paramsOverride: {
              follicleDrivePct: 18,
              iodineSupplyPct: 85,
              sympatheticStressPct: 10,
            },
            labelZh: '甲状腺 · 甲减伴低代谢偏慢心率',
            labelEn: 'Thyroid · Hypothyroid Slow HR',
            jumpReasonZh: '对照甲减代谢放缓如何拉低静息心率',
            jumpReasonEn: 'Compare how low thyroid hormone slows resting pulse',
          },
        ],
        redFlagZh:
          '心率 <45–50 次/分且伴黑矇、晕厥、气短或胸闷，须尽快心内科排查传导阻滞。',
        redFlagEn:
          'HR <45–50 bpm with dizziness, syncope, or dyspnea warrants prompt cardiology evaluation.',
      },
    ],
  },
  {
    id: 'albumin',
    category: 'renal_urinary',
    nameZh: '血清白蛋白',
    nameEn: 'Serum Albumin',
    shortCode: 'ALB',
    aliases: ['ALB', '白蛋白', '低蛋白', '水肿', 'albumin'],
    unit: 'g/L',
    refRangeZh: '约 40–55 g/L（一般成人参考区间，具体以检验科报告单为准）',
    refRangeEn: 'Approx. 40–55 g/L (general adult reference; follow your lab report)',
    organDrivers: [
      {
        organId: 'nephron',
        roleZh: '白蛋白贡献血浆胶体渗透压（留水主力），肾小球漏蛋白会直接拉低血白蛋白并致水肿',
        roleEn: 'Albumin generates plasma oncotic pressure; glomerular protein leak drops ALB and causes edema',
      },
      {
        organId: 'liver',
        roleZh: '肝脏是合成血清白蛋白的唯一工厂，慢性肝储备受损会使白蛋白生成减少',
        roleEn: 'The liver is the sole factory synthesizing albumin; chronic hepatic decline lowers output',
      },
    ],
    numericCheck: {
      lowMax: 39.9,
      highMin: 55.1,
      step: 1,
      placeholderZh: '输入白蛋白 g/L，如 31',
      placeholderEn: 'Enter albumin (g/L), e.g. 31',
    },
    deviations: [
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓ (<40 g/L)',
        labelEn: 'Low ↓ (<40 g/L)',
        shortActionZh: '进入低胶体渗透压演示',
        shortActionEn: 'Open Low Oncotic 3D',
        mechanismZh:
          '白蛋白下降使血浆胶体渗透压（π_GC）减弱，血管“抓水能力”丧失，水分外渗到组织间隙形成凹陷性水肿，常见于肾漏蛋白、肝合成不足或营养匮乏。',
        mechanismEn:
          'Lower albumin weakens plasma oncotic pull (π_GC), letting fluid shift into tissues (edema) due to renal loss, hepatic underproduction, or malnutrition.',
        manifestationsZh: ['双脚踝/小腿一按一个坑的凹陷性水肿或晨起眼睑浮肿', '重度低蛋白伴腹胀（腹水）、乏力与泡沫尿'],
        manifestationsEn: ['Pitting ankle/leg edema or puffy eyelids', 'Abdominal bloating (ascites), fatigue, and foamy urine if severe'],
        targets: [
          {
            organId: 'nephron',
            step: 1,
            paramsOverride: { bloodGlucose: 5.2, glomerularPressure: 55, oncoticPressure: 18 },
            labelZh: '肾单位 · 低胶体渗透压 Starling 失衡',
            labelEn: 'Nephron · Low Oncotic Pressure',
            jumpReasonZh: '载入胶体渗透压 18 mmHg 观察液体外渗力学变化',
            jumpReasonEn: 'Load 18 mmHg oncotic pressure in the nephron Starling model',
          },
          {
            organId: 'liver',
            step: 2,
            paramsOverride: {
              alcoholUnits: 3,
              aldh2Deficient: false,
              acetaminophenMg: 2000,
              fastingHours: 14,
            },
            labelZh: '肝脏 · 合成与解毒储备承压',
            labelEn: 'Liver · Synthetic Reserve Stress',
            jumpReasonZh: '对照肝小叶负荷加重对蛋白合成的影响',
            jumpReasonEn: 'Compare hepatocyte functional stress affecting synthesis',
          },
        ],
        redFlagZh:
          '低白蛋白伴明显下肢水肿、腹围增大、胸闷气促或泡沫尿，应尽快肾内/消化肝病科系统排查。',
        redFlagEn:
          'Low albumin with leg edema, ascites, dyspnea, or foamy urine needs prompt renal/hepatic evaluation.',
      },
      {
        direction: 'high',
        isPathologic: false,
        labelZh: '偏高 ↑ (>55 g/L)',
        labelEn: 'High ↑ (>55 g/L)',
        shortActionZh: '对照正常胶体渗透压稳态',
        shortActionEn: 'View Healthy Starling 3D',
        mechanismZh:
          '血白蛋白很少真正“合成过剩”，轻度偏高绝大多数源于空腹抽血前饮水不足或出汗腹泻引起的血液相对浓缩。',
        mechanismEn:
          'True albumin overproduction is rare; mildly high levels almost always reflect relative hemoconcentration from dehydration before blood draw.',
        manifestationsZh: ['常见于口渴饮水不足，补水后复查多恢复正常'],
        manifestationsEn: ['Usually reflects mild dehydration; normalizes with hydration'],
        targets: [
          {
            organId: 'nephron',
            step: 1,
            paramsOverride: { bloodGlucose: 5.2, glomerularPressure: 55, oncoticPressure: 30 },
            labelZh: '肾单位 · 正常胶渗压稳态',
            labelEn: 'Nephron · Normal Oncotic Balance',
            jumpReasonZh: '对照 30 mmHg 正常胶体渗透压下的 Starling 稳态',
            jumpReasonEn: 'Compare healthy 30 mmHg plasma oncotic pressure',
          },
        ],
        redFlagZh: '若合并严重吐泻脱水、无尿或极度口渴，请及时补液就医。',
        redFlagEn: 'Seek medical care if paired with severe vomiting, diarrhea, or minimal urine output.',
      },
    ],
  },
  {
    id: 'd_dimer',
    category: 'cardiopulmonary',
    nameZh: 'D-二聚体',
    nameEn: 'D-Dimer',
    shortCode: 'D-Dimer',
    aliases: ['D-dimer', 'D-二聚体', '血栓', 'DVT', '肺栓塞', 'PE'],
    unit: 'mg/L FEU',
    refRangeZh: '常规成人一般 <0.5 mg/L FEU（高龄、妊娠、术后炎症也可非特异升高，以报告单为准）',
    refRangeEn: 'Typically <0.5 mg/L FEU (also rises with age, pregnancy, or inflammation)',
    organDrivers: [
      {
        organId: 'vein',
        roleZh: '下肢深静脉久坐瘀滞形成纤维蛋白血栓后，纤溶降解即释放大量 D-二聚体',
        roleEn: 'Venous stasis clots in leg veins release D-dimer as fibrinolysis breaks cross-linked fibrin',
      },
    ],
    numericCheck: {
      lowMax: 0.49,
      highMin: 0.51,
      step: 0.1,
      placeholderZh: '输入 D-二聚体，如 1.8',
      placeholderEn: 'Enter D-dimer (mg/L), e.g. 1.8',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '偏高 ↑ (>0.5)',
        labelEn: 'High ↑ (>0.5)',
        shortActionZh: '进入下肢静脉血栓演示',
        shortActionEn: 'Open DVT & PE 3D',
        mechanismZh:
          '久坐缺乏小腿肌泵收缩使静脉血流瘀滞形成血栓，体内纤溶系统分解交联纤维蛋白时释放 D-二聚体（虽非血栓唯一原因，但是高危场景关键报警信号）。',
        mechanismEn:
          'Immobility disables the calf muscle pump, causing venous stasis clots whose fibrin breakdown elevates D-dimer.',
        manifestationsZh: ['单侧小腿不对称变粗、胀痛压痛、皮温升高（DVT 线索）', '血栓脱落冲入肺动脉时突发气短、胸痛、咯血或晕厥（PE 危象）'],
        manifestationsEn: ['One-sided calf swelling, tenderness, warmth (DVT)', 'Sudden dyspnea, chest pain, hemoptysis, or fainting if clot reaches lungs (PE)'],
        targets: [
          {
            organId: 'vein',
            step: 2,
            paramsOverride: { sittingHours: 8.5, anklePumpPerHr: 0, calfMassageForce: 0 },
            labelZh: '下肢静脉 · 久坐瘀滞血栓态',
            labelEn: 'Deep Vein · Stasis & Acute DVT',
            jumpReasonZh: '载入久坐 8.5h 无踝泵活动导致的深静脉血栓态',
            jumpReasonEn: 'Load 8.5 h immobility venous stasis and DVT state',
          },
        ],
        redFlagZh:
          '切忌用力按摩揉捏疑似血栓的肿胀小腿！若突发呼吸困难、胸痛或晕厥，立刻拨打 120 排查肺栓塞。',
        redFlagEn:
          'NEVER massage a swollen tender calf! Sudden dyspnea, chest pain, or syncope warrants calling 120/911 for PE.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: '阴性 / 低值 (<0.5)',
        labelEn: 'Negative / Low (<0.5)',
        shortActionZh: '对照踝泵通畅回流稳态',
        shortActionEn: 'View Healthy Vein Flow 3D',
        mechanismZh:
          '在低中危人群中，D-二聚体处于阴性低值具有很强的“排除急性活动性血栓”价值，说明静脉肌泵与瓣膜回流畅通。',
        mechanismEn:
          'In low-to-moderate risk settings, a negative D-dimer strongly helps exclude acute active thrombosis, reflecting smooth calf-pump venous return.',
        manifestationsZh: ['双下肢周径对称、回流顺畅无肿痛'],
        manifestationsEn: ['Symmetric legs with smooth venous return'],
        targets: [
          {
            organId: 'vein',
            step: 0,
            paramsOverride: { sittingHours: 0.5, anklePumpPerHr: 25, calfMassageForce: 0 },
            labelZh: '下肢静脉 · 踝泵顺畅回流态',
            labelEn: 'Deep Vein · Active Calf-Pump Flow',
            jumpReasonZh: '对照规律勾脚踝泵激活单向瓣膜的高速回流稳态',
            jumpReasonEn: 'Compare active calf-pump venous return preventing stasis',
          },
        ],
        redFlagZh: '高危临床高度怀疑血栓时仍以血管超声或 CTPA 影像为准。',
        redFlagEn: 'High clinical suspicion still requires ultrasound or CTPA imaging.',
      },
    ],
  },
  {
    id: 'vitamin_d_ca',
    category: 'endocrine_bone',
    nameZh: '25-羟维生素 D / 血钙',
    nameEn: '25(OH) Vitamin D / Serum Calcium',
    shortCode: '25(OH)D / Ca',
    aliases: ['VitD', 'VD', '25(OH)D', 'Ca', '维生素D', '血钙', '缺钙', '抽筋', 'vitamin d', 'calcium'],
    unit: 'ng/mL',
    refRangeZh: '25(OH)D 充足 ≥30 ng/mL（<20 缺乏）；血总钙约 2.11–2.52 mmol/L（以报告单为准）',
    refRangeEn: '25(OH)D sufficient ≥30 ng/mL (<20 deficient); total Ca ~2.11–2.52 mmol/L',
    organDrivers: [
      {
        organId: 'bone',
        roleZh: '维生素 D 促进肠钙吸收，不足时甲状旁腺被迫动员骨钙拆解骨小梁以保血钙',
        roleEn: 'Vitamin D enables gut calcium uptake; deficit forces bone calcium withdrawal from trabeculae',
      },
      {
        organId: 'muscle',
        roleZh: '钙与电解质稳态直接控制神经肌肉接点兴奋阈值，失衡易发痉挛抽筋',
        roleEn: 'Calcium and electrolytes stabilize neuromuscular excitability; deficits provoke cramps',
      },
    ],
    numericCheck: {
      lowMax: 29.9,
      highMin: 100.1,
      step: 1,
      placeholderZh: '输入 25(OH)D (ng/mL)，如 14',
      placeholderEn: 'Enter 25(OH)D (ng/mL), e.g. 14',
    },
    deviations: [
      {
        direction: 'low',
        isPathologic: true,
        labelZh: '偏低 ↓ (<30)',
        labelEn: 'Low ↓ (<30)',
        shortActionZh: '进入骨量流失 / 肌肉抽筋演示',
        shortActionEn: 'Open Ca/Vit-D Deficit 3D',
        mechanismZh:
          '日照或摄入不足致 25(OH)D 偏低，肠钙吸收率下滑，迫使机体拆解骨小梁补血钙，同时神经肌肉接点易异常放电抽筋。',
        mechanismEn:
          'Low vitamin D impairs gut calcium absorption, draining trabecular bone stores while increasing neuromuscular cramp excitability.',
        manifestationsZh: ['夜间或运动后小腿容易抽筋、乏力酸软', '长期缺乏伴腰背骨痛与骨密度下滑'],
        manifestationsEn: ['Nighttime or exercise calf cramps and fatigue', 'Long-term diffuse bone ache and declining BMD'],
        targets: [
          {
            organId: 'bone',
            step: 1,
            paramsOverride: {
              mechanicalLoadPct: 34,
              calciumVitDSupplyPct: 35,
              remodelingImbalancePct: 42,
            },
            labelZh: '骨骼 · 钙/维 D 原料不足态',
            labelEn: 'Bone · Ca/Vit-D Supply Deficit',
            jumpReasonZh: '载入低钙/维 D 供给演示成骨矿化受阻',
            jumpReasonEn: 'Load low Ca/Vit-D supply slowing osteoblast mineralization',
          },
          {
            organId: 'muscle',
            step: 2,
            paramsOverride: {
              eccentricLoadPct: 60,
              hydrationElectrolytePct: 28,
              acuteCareMistakePct: 18,
            },
            labelZh: '肌肉 · 神经肌肉兴奋抽筋态',
            labelEn: 'Muscle · NMJ Cramp Firing',
            jumpReasonZh: '演示电解质不足触发运动神经异常放电抽筋',
            jumpReasonEn: 'Demonstrate electrolyte deficit triggering motor cramp firing',
          },
        ],
        redFlagZh:
          '血钙显著过低引发口周手足麻木、肌肉强直抽搐时须立即急诊静推钙剂评估。',
        redFlagEn:
          'Severe hypocalcemia with facial/hand tingling or tetany requires immediate ER care.',
      },
      {
        direction: 'high',
        isPathologic: true,
        labelZh: '过量偏高 ↑ (>100 / 高血钙)',
        labelEn: 'Excess High ↑ (>100 / High Ca)',
        shortActionZh: '进入尿路钙盐结晶警示演示',
        shortActionEn: 'Open Urinary Crystal Risk 3D',
        mechanismZh:
          '长期超剂量盲目猛补维生素 D 或甲状旁腺功能亢进可推高血钙与尿钙排泄，使尿路草酸钙/磷酸钙结晶过饱和风险明显上升。',
        mechanismEn:
          'Excess vitamin D megadosing or hyperparathyroidism raises serum and urinary calcium, supersaturating urinary calcium crystals.',
        manifestationsZh: ['口渴多尿、恶心便秘、乏力嗜睡', '尿钙过饱和增加泌尿系结石风险'],
        manifestationsEn: ['Excess thirst, polyuria, nausea, constipation, lethargy', 'Elevated urinary calcium stone risk'],
        targets: [
          {
            organId: 'bladder',
            step: 1,
            paramsOverride: { dailyWaterL: 0.9, holdingHours: 4.2, stoneUtiLoadPct: 52 },
            labelZh: '膀胱 · 高溶质尿路结晶风险',
            labelEn: 'Bladder · High-Solute Crystal Risk',
            jumpReasonZh: '演示尿液溶质过饱和时的结晶析出机制',
            jumpReasonEn: 'Demonstrate urinary crystal supersaturation risk',
          },
        ],
        redFlagZh:
          '25(OH)D >100–150 ng/mL 或血钙显著升高伴剧烈口渴、呕吐、意识嗜睡或心律异常，应立即停用补剂并就医。',
        redFlagEn:
          'Stop supplements and seek urgent care if markedly elevated Ca/Vit-D causes vomiting, lethargy, or arrhythmia.',
      },
    ],
  },
  {
    id: 'ck_electrolytes',
    category: 'hematology_immune',
    nameZh: '肌酸激酶 / 电解质（钾钠）',
    nameEn: 'Creatine Kinase / Electrolytes',
    shortCode: 'CK / K⁺ / Na⁺',
    aliases: ['CK', 'CPK', 'K', 'Na', '肌酸激酶', '血钾', '电解质', '横纹肌', 'creatine kinase'],
    unit: 'U/L',
    refRangeZh: 'CK 约 38–174 U/L（剧烈运动后可一过性升高）；血钾约 3.5–5.5 mmol/L（以报告单为准）',
    refRangeEn: 'CK ~38–174 U/L (rises after intense exercise); K⁺ ~3.5–5.5 mmol/L',
    organDrivers: [
      {
        organId: 'muscle',
        roleZh: '高强度离心运动撕裂肌节 Z 线释放 CK；出汗脱盐打乱神经肌肉电解质平衡',
        roleEn: 'Intense eccentric strain tears sarcomere Z-lines releasing CK; sweat loss disrupts electrolytes',
      },
      {
        organId: 'nephron',
        roleZh: '极端肌溶解释放的肌红蛋白经肾小球滤过可堵塞肾小管，肾脏也是排钾核心器官',
        roleEn: 'Extreme myoglobin release clogs renal tubules; kidneys govern systemic potassium balance',
      },
    ],
    numericCheck: {
      lowMax: 37.9,
      highMin: 175,
      step: 20,
      placeholderZh: '输入 CK (U/L)，如 950',
      placeholderEn: 'Enter CK (U/L), e.g. 950',
    },
    deviations: [
      {
        direction: 'high',
        isPathologic: true,
        labelZh: 'CK 升高 / 电解质高危 ↑',
        labelEn: 'High CK / Shift ↑',
        shortActionZh: '进入肌节微撕裂 / 肾小管警戒演示',
        shortActionEn: 'Open Muscle Strain 3D',
        mechanismZh:
          '突击超负荷离心训练撕裂肌节 Z 线，胞内肌酸激酶（CK）大量入血；若伴补水不足发生横纹肌溶解，肌红蛋白与高钾会危及肾小管与心脏。',
        mechanismEn:
          'Sudden heavy eccentric strain ruptures sarcomere Z-lines releasing CK; extreme rhabdomyolysis floods tubules with myoglobin and potassium.',
        manifestationsZh: ['运动后 24–48h 肌肉酸胀僵硬（DOMS）', '极度超负荷时肌肉剧痛肿硬、尿色呈浓茶/酱油色'],
        manifestationsEn: ['Delayed muscle soreness 24–48 h post-workout', 'Severe swelling/pain and cola-colored urine in rhabdomyolysis'],
        targets: [
          {
            organId: 'muscle',
            step: 1,
            paramsOverride: {
              eccentricLoadPct: 86,
              hydrationElectrolytePct: 32,
              acuteCareMistakePct: 25,
            },
            labelZh: '骨骼肌 · Z 线微撕裂与水肿',
            labelEn: 'Muscle · Z-Line Microtear',
            jumpReasonZh: '载入高离心负荷与补液不足态观察肌纤维损伤',
            jumpReasonEn: 'Load high eccentric strain + low hydration muscle injury state',
          },
          {
            organId: 'nephron',
            step: 2,
            paramsOverride: { bloodGlucose: 5.4, glomerularPressure: 44, oncoticPressure: 32 },
            labelZh: '肾单位 · 肌溶解肾小管警戒',
            labelEn: 'Nephron · Tubule Load Alert',
            jumpReasonZh: '理解运动后浓茶尿为何须警惕肾小管保护',
            jumpReasonEn: 'Understand renal tubule vulnerability after severe muscle breakdown',
          },
        ],
        redFlagZh:
          '剧烈运动后肌肉肿硬剧痛且尿呈浓茶/酱油色、尿量减少，或血钾 >5.5 / <3.0 mmol/L 伴心悸乏力，立刻急诊！',
        redFlagEn:
          'Cola-colored urine with severe muscle swelling or abnormal K⁺ (>5.5 / <3.0 mmol/L) requires immediate ER care.',
      },
      {
        direction: 'low',
        isPathologic: false,
        labelZh: 'CK 偏低 / 电解质偏低 ↓',
        labelEn: 'Low CK / Low Electrolytes ↓',
        shortActionZh: '进入电解质不足抽筋演示',
        shortActionEn: 'Open Electrolyte Cramp 3D',
        mechanismZh:
          'CK 数值偏低本身多反映近期无明显肌肉微损伤（或肌肉量偏小），无单独危害；但若血钾/血钠因大量出汗或吐泻偏低，则会触发肌肉抽筋与肌无力。',
        mechanismEn:
          'Low CK alone simply reflects minimal muscle breakdown; low potassium/sodium from sweat or GI loss, however, provokes cramps and weakness.',
        manifestationsZh: ['单纯 CK 偏低无不适', '低钾/低钠则现小腿抽筋、四肢软弱无力或心悸'],
        manifestationsEn: ['Isolated low CK is benign', 'Low K⁺/Na⁺ causes cramps, limb weakness, or palpitations'],
        targets: [
          {
            organId: 'muscle',
            step: 2,
            paramsOverride: {
              eccentricLoadPct: 62,
              hydrationElectrolytePct: 24,
              acuteCareMistakePct: 15,
            },
            labelZh: '骨骼肌 · 脱水低电解质抽筋态',
            labelEn: 'Muscle · Low-Electrolyte Cramp',
            jumpReasonZh: '演示补液电解质跌至 24% 时抽筋风险飙升',
            jumpReasonEn: 'Demonstrate sharp cramp risk at 24% hydration/electrolytes',
          },
        ],
        redFlagZh: '若血钾 <3.0 mmol/L 伴四肢软瘫抬举困难、腹胀或心律不齐，须立即急诊补钾监护。',
        redFlagEn: 'K⁺ <3.0 mmol/L with limb weakness or palpitations requires urgent ER potassium replacement.',
      },
    ],
  },
  {
    id: 'tumor_markers_nodule',
    category: 'hematology_immune',
    nameZh: '肿瘤标志物 / 体检影像结节',
    nameEn: 'Tumor Markers / Imaging Nodules',
    shortCode: 'CEA / 结节',
    aliases: ['CEA', 'AFP', 'CA125', 'CA199', 'PSA', '肿瘤标志物', '结节', '肺结节', '甲状腺结节', 'nodule'],
    unit: '因项而异',
    refRangeZh: '各项参考值不同；孤立轻度升高常见于吸烟、良性炎症或增生，不等于癌症诊断',
    refRangeEn: 'Varies by assay; mild isolated elevation often reflects smoking or benign inflammation',
    organDrivers: [
      {
        organId: 'tumor',
        roleZh: '细胞突变增生到浸润转移存在“基底膜”铁界，早筛意义在于突破前截断',
        roleEn: 'The basement membrane divides confined in-situ growth from invasive metastasis',
      },
      {
        organId: 'colon',
        roleZh: '结直肠腺瘤息肉演进缓慢，高质量肠镜是阻断链条的循证金标准',
        roleEn: 'Colorectal adenomas progress slowly, making colonoscopy the gold-standard interception',
      },
    ],
    deviations: [
      {
        direction: 'abnormal',
        isPathologic: true,
        labelZh: '偏高 / 发现结节 (+)',
        labelEn: 'Elevated / Nodule (+)',
        shortActionZh: '进入基底膜分界与早筛演示',
        shortActionEn: 'Open Oncology & Screening 3D',
        mechanismZh:
          '多数体检小结节与轻度标志物波动属良性增生或炎症反应；真正区分预后的是细胞是否分泌 MMP 突破基底膜进入微血管。',
        mechanismEn:
          'Most checkup nodules are benign hyperplasia/inflammation; true invasive risk hinges on whether atypical cells secrete MMPs to breach the basement membrane.',
        manifestationsZh: ['绝大多数早期结节与原位病变毫无症状，全靠规范影像/内镜早筛发现'],
        manifestationsEn: ['Early nodules and in-situ lesions are nearly always silent—found via structured screening'],
        targets: [
          {
            organId: 'tumor',
            step: 1,
            paramsOverride: {
              mutationLoadPct: 60,
              mmpInvasionPct: 6,
              pdl1EscapePct: 22,
            },
            labelZh: '细胞癌变专题 · 基底膜分界原理',
            labelEn: 'Oncology · Basement Membrane Divide',
            jumpReasonZh: '载入原位病变态，看懂基底膜完整与突破的预后天壤之别',
            jumpReasonEn: 'Load in-situ lesion showing intact vs breached basement membrane',
          },
          {
            organId: 'colon',
            step: 3,
            paramsOverride: {
              dietaryFiberGrams: 14,
              transitSpeedPct: 38,
              mucosaRiskLoadPct: 78,
            },
            labelZh: '结肠 · 息肉规范早筛路径',
            labelEn: 'Colon · Polyp Screening Path',
            jumpReasonZh: '查看消化道标志物/息肉的规范内镜随访逻辑',
            jumpReasonEn: 'Review structured endoscopic polyp follow-up logic',
          },
        ],
        redFlagZh:
          '标志物持续成倍进行性升高、实性结节短期增大伴毛刺，或伴不明原因消瘦、咯血/黑便，应尽快携片赴专科规范评估。',
        redFlagEn:
          'Steadily multiplying markers, growing spiculated solid nodules, or unexplained weight loss/bleeding requires prompt specialist review.',
      },
      {
        direction: 'normal',
        isPathologic: false,
        labelZh: '正常范围内 (-)',
        labelEn: 'Within Range (-)',
        shortActionZh: '对照正常上皮基底膜稳态',
        shortActionEn: 'View Healthy Epithelium 3D',
        mechanismZh:
          '正常上限内代表当前无标志物异常信号；但肿瘤标志物敏感度有限，高危年龄段仍应按循证指南做低剂量肺 CT、胃肠镜等影像/内镜早筛。',
        mechanismEn:
          'Normal markers are reassuring, yet markers alone have limited sensitivity—age-appropriate imaging/endoscopy remains the screening gold standard.',
        manifestationsZh: ['上皮细胞排列有序、基底膜完整，维持规律早筛即可'],
        manifestationsEn: ['Ordered epithelium and intact basement membrane; maintain routine age screening'],
        targets: [
          {
            organId: 'tumor',
            step: 0,
            paramsOverride: {
              mutationLoadPct: 12,
              mmpInvasionPct: 0,
              pdl1EscapePct: 10,
            },
            labelZh: '细胞癌变专题 · 正常上皮稳态',
            labelEn: 'Oncology · Normal Epithelium',
            jumpReasonZh: '对照正常上皮极性、完整基底膜与免疫清除稳态',
            jumpReasonEn: 'Compare ordered normal epithelium and intact basement membrane',
          },
        ],
        redFlagZh: '切勿把“肿瘤标志物全部正常”当作替代肠镜、低剂量胸部 CT 或宫颈/乳腺规范筛查的理由。',
        redFlagEn: 'Never use normal tumor markers to skip guideline colonoscopy, LDCT, or breast/cervical screening.',
      },
    ],
  },
];

/**
 * Reverse lookup: return all lab indicators governed by a given organ's mechanics,
 * used inside each organ's imbalance feedback card so users see lab consequences directly.
 */
export function getLabIndicatorsForOrgan(organId: OrganId): LabIndicatorItem[] {
  return LAB_INDICATORS.filter(
    (item) =>
      item.organDrivers.some((d) => d.organId === organId) ||
      item.deviations.some((dev) => dev.targets.some((t) => t.organId === organId))
  );
}
