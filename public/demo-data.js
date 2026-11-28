/* 小蕾宝 RettPal · Rett 综合征（RTT · 罕见病 R3 #72）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者/家属访谈 · 0 临床审核；以下双患儿家长代记档案（林小蕾、赵小婉）均为严格对齐 NHC 2025 第72章 / RettSearch 2010 / IRSF 2024 的虚构合成随访示例。
 * 保留既有 M0–M2 原型精华（D1–D7）：
 *   - D1 癫痫发作与清醒期呼吸事件严格分轨（绝不合并总分），发作描述只收家长原话；
 *   - D2 手部刻板搓手/绞手与有目的性手功能两栏独立分列（绝不合成单一手功能总分）；
 *   - D3 眼动仪 AAC 非口语沟通记录强制标注来源（patient / caregiver_proxy / device）；
 *   - D4 脊柱侧弯 Cobb 角与测量体位绑定，跨体位不连线；
 *   - D5 排便事件与胃造瘘 PEG 喂养状态及曲非奈肽腹泻/体重耐受联动；
 *   - D6 四期演进只照抄病历原文（绝不按年龄推算），D7 心电图 QTc 只抄原值不生成禁药清单。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'hand_stereotypy_func', title: '1. 手部刻板动作与目的性手功能' },
    { key: 'breathing_qtc_autonomic', title: '2. 清醒期呼吸节律异常与 QTc 心电监测' },
    { key: 'aac_eyegaze_comm', title: '3. 眼动仪 AAC 沟通与视线停留' },
    { key: 'trofinetide_gi_tol', title: '4. 曲非奈肽口服液依从与腹泻/体重耐受' },
    { key: 'seizure_veeg_aeds', title: '5. 共患癫痫发作与 V-EEG 脑电随访' },
    { key: 'spine_cobb_bone', title: '6. 脊柱侧弯 Cobb 角与骨代谢随访' },
    { key: 'peg_growth_nutrition', title: '7. 胃造瘘（PEG）喂养与生长发育营养' },
    { key: 'motor_stage_mobility', title: '8. 四期运动能力与坐站步行耐受' },
    { key: 'sleep_rehab_caregiver', title: '9. 睡眠节律、康复打卡与照护者负荷' }
  ]

  var METRIC_DEFS = [
    /* 组 1：手部刻板动作与目的性手功能 */
    {
      key: 'HAND_STEREOTYPY_FUNCTION_GRADE',
      title: '手部刻板动作与目的性手功能分级（0–4 级）',
      shortTitle: '手刻板/功能分级',
      category: 'hand_stereotypy_func',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#a4443c',
      ctcaeTerm: 'Hand stereotypy',
      note: '离散散点（0–4 级）：0=可自主抓握无明显刻板搓手 · 1=保留部分抓握偶发刻板(<30m) · 2=辅具下可够取拍按(30-90m) · 3=抓握基本丧失持续搓手(>90m) · 4=全天刻板需护手（两栏事实独立记录，不合成分数）。'
    },
    {
      key: 'HAND_STEREOTYPY_MIN_DAY',
      title: '手部刻板动作每日累计时长（洗手/绞手/咬手）',
      shortTitle: '手刻板动作时长',
      category: 'hand_stereotypy_func',
      unit: '分钟/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b85d3b',
      ctcaeTerm: null,
      note: '与目的性手功能独立分列（D2）；记录清醒期中线搓手、绞手、拍手、放口咬手的每日累计估计时长。'
    },
    {
      key: 'PURPOSEFUL_HAND_GRASP_COUNT',
      title: '每日有目的性手部使用次数（抓勺/拍开关）',
      shortTitle: '有目的手用次数',
      category: 'hand_stereotypy_func',
      unit: '次/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f6b4f',
      ctcaeTerm: null,
      note: '按实际观察与治疗师记录次数统计（非全天视频监测），含抓握勺柄、翻页、拍按大号声光开关。'
    },
    {
      key: 'ELBOW_SPLINT_REHAB_MIN',
      title: '单侧肘部夹板/护具辅助手部训练时长',
      shortTitle: '肘夹板手训时长',
      category: 'hand_stereotypy_func',
      unit: '分钟/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3a5a78',
      ctcaeTerm: null,
      note: '记录按作业治疗师指导佩戴软质肘部夹板或前臂托板进行单手抓握/触碰练习的每日时长。'
    },

    /* 组 2：清醒期呼吸节律异常与 QTc 心电监测 */
    {
      key: 'AUTONOMIC_BREATHING_SPELL_GRADE',
      title: '清醒期自主神经呼吸节律观察分级（0–4 级）',
      shortTitle: '清醒呼吸分级',
      category: 'breathing_qtc_autonomic',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#2c7a7b',
      ctcaeTerm: 'Breathing abnormality',
      note: '离散散点（0–4 级）：0=清醒平稳 · 1=偶发叹气深呼吸(≤3次/周) · 2=典型过度换气与屏气交替(15-30s) · 3=每日屏气(30-45s)或明显吞气腹胀 · 4=密集屏气(>45s)伴发绀需录像鉴别癫痫。'
    },
    {
      key: 'BREATH_HOLD_WEEKLY_FREQ',
      title: '每周清醒期屏气/呼吸暂停次数（呼吸轨独立计数）',
      shortTitle: '每周屏气次数',
      category: 'breathing_qtc_autonomic',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: null,
      note: 'D1 红线：只统计清醒期屏气/憋气发作，绝不与癫痫发作次数合并成一个总数。'
    },
    {
      key: 'HYPERVENTILATION_WEEKLY_FREQ',
      title: '每周清醒期过度换气与吞气次数',
      shortTitle: '每周过度换气',
      category: 'breathing_qtc_autonomic',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0b7285',
      ctcaeTerm: null,
      note: '统计清醒期明显快速深呼吸、叹气样换气及伴随吞气腹胀事件周频，仅发生于清醒期。'
    },
    {
      key: 'ECG_QTC_INTERVAL_MS',
      title: '心电图 QTc 间期（报告原值照录）',
      shortTitle: '心电图QTc间期',
      category: 'breathing_qtc_autonomic',
      unit: 'ms',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6b46c1',
      ctcaeTerm: 'Electrocardiogram QT corrected interval',
      note: 'D7 红线：只抄录 12 导联心电图报告日期、机构、QTc 原值（ms，临床常规对照 450 ms 参考线），不生成禁药黑名单。'
    },

    /* 组 3：眼动仪 AAC 沟通与视线停留 */
    {
      key: 'AAC_EYE_GAZE_COMM_GRADE',
      title: '眼动仪 AAC 与非口语眼神沟通分级（0–4 级）',
      shortTitle: 'AAC眼控沟通分级',
      category: 'aac_eyegaze_comm',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#1e4263',
      ctcaeTerm: null,
      note: '离散散点（0–4 级）：0=单字/指认双向表达 · 1=Rett凝视/多宫格稳定选图(<1.0s) · 2=熟练用红外眼动仪AAC(1.0-1.5s) · 3=试用校准高对比色块(1.5-2.5s) · 4=仅能注视人脸/情绪表达。'
    },
    {
      key: 'EYE_GAZE_DWELL_TIME_SEC',
      title: '眼动仪目标视线停留触发时长（Dwell Time）',
      shortTitle: '视线停留时长',
      category: 'aac_eyegaze_comm',
      unit: '秒',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b5b84',
      ctcaeTerm: null,
      note: '红外眼动仪 AAC 或图片凝视板稳定注视并触发目标色块的停留时长阈值（秒）；记录环境光照与坐姿条件。'
    },
    {
      key: 'AAC_VALID_EXPRESSIONS_DAY',
      title: '每日被理解的非口语有效表达次数（AAC/眼神）',
      shortTitle: '有效表达次数',
      category: 'aac_eyegaze_comm',
      unit: '次/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3b76a8',
      ctcaeTerm: null,
      note: 'D3 要求：每条表达必须标来源（patient 患者本人表达 / caregiver_proxy 照护者转述 / device 设备记录）。'
    },

    /* 组 4：曲非奈肽口服液依从与腹泻/体重耐受 */
    {
      key: 'TROFINETIDE_ADHERENCE_PCT',
      title: '曲非奈肽（Trofinetide）口服溶液医嘱依从率',
      shortTitle: '曲非奈肽依从率',
      category: 'trofinetide_gi_tol',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#8a5a18',
      ctcaeTerm: null,
      note: '按主诊处方体重分档（早晚随餐或经 PEG 管饲）完成给药的依从百分比；不给出加减量或停药建议。'
    },
    {
      key: 'DAILY_STOOL_FREQ',
      title: '每日排便次数（便秘与曲非奈肽腹泻耐受监测）',
      shortTitle: '每日排便次数',
      category: 'trofinetide_gi_tol',
      unit: '次/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b45309',
      ctcaeTerm: 'Diarrhea / Constipation',
      note: 'D5：排便作为独立事件逐日登记；同时兼顾 RTT 基线便秘追踪与曲非奈肽起始期的稀便/腹泻耐受。'
    },
    {
      key: 'WEIGHT_CHANGE_30D_PCT',
      title: '近 30 天体重变化百分率（营养与耐受对照）',
      shortTitle: '30天体重变化',
      category: 'trofinetide_gi_tol',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Weight loss',
      note: '由同秤清晨空腹体重按近 30 天对比派生计算；腹泻或进食减少期重点对照体重波动。'
    },

    /* 组 5：共患癫痫发作与 V-EEG 脑电随访 */
    {
      key: 'SEIZURE_WEEKLY_FREQ',
      title: '每周癫痫样发作次数（发作轨独立计数）',
      shortTitle: '每周癫痫发作',
      category: 'seizure_veeg_aeds',
      unit: '次/周',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9b2c2c',
      ctcaeTerm: 'Seizure',
      note: 'D1 红线：只统计家长在发作轨描述的癫痫样事件（不含清醒期屏气/过度换气），类型仅抄家长原话。'
    },
    {
      key: 'SEIZURE_MAX_DURATION_SEC',
      title: '单次癫痫样发作最长持续时长（家属计时）',
      shortTitle: '最长发作时长',
      category: 'seizure_veeg_aeds',
      unit: '秒',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c53030',
      ctcaeTerm: 'Seizure',
      note: '家属秒表或视频计时；若单次发作 >300 秒（5 分钟）属急诊红旗需立即就医。'
    },
    {
      key: 'AED_ADHERENCE_PCT',
      title: '抗癫痫发作药物（AEDs）处方依从率',
      shortTitle: '抗癫痫药依从率',
      category: 'seizure_veeg_aeds',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3a5a78',
      ctcaeTerm: null,
      note: '在服抗癫痫药按处方原话按时按量完成比例；调整与换药原因只抄医生或家长原话。'
    },

    /* 组 6：脊柱侧弯 Cobb 角与骨代谢随访 */
    {
      key: 'SCOLIOSIS_COBB_ANGLE_DEG',
      title: '脊柱侧弯 Cobb 角（全长正位 X 光 · 绑定体位）',
      shortTitle: '脊柱Cobb角',
      category: 'spine_cobb_bone',
      unit: '°',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4c51bf',
      ctcaeTerm: 'Scoliosis',
      note: 'D4 红线：Cobb 角严格绑定体位（仰卧位 vs 坐位/站立位）与测量方法可比组，跨体位不连折线。'
    },
    {
      key: 'TLSO_BRACE_WEAR_HOURS',
      title: '定制 TLSO 脊柱矫形支具每日佩戴时长',
      shortTitle: 'TLSO支具时长',
      category: 'spine_cobb_bone',
      unit: '小时/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#5a67d8',
      ctcaeTerm: null,
      note: '记录每日穿戴 TLSO 胸腰骶矫形支具小时数与皮肤受压观察；支具调整与手术时机由骨科医生判断。'
    },
    {
      key: 'SERUM_25OH_VITD',
      title: '血清 25-OH 维生素 D（骨代谢随访）',
      shortTitle: '25-OH维生素D',
      category: 'spine_cobb_bone',
      unit: 'ng/mL',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#0d9488',
      ctcaeTerm: null,
      note: 'IRSF《Comprehensive Care Guidelines》2024-05 原文目标参考区间 30–40 ng/mL（本台只照抄对照）。'
    },

    /* 组 7：胃造瘘（PEG）喂养与生长发育营养 */
    {
      key: 'WEIGHT_KG',
      title: '清晨空腹体重（同秤/抱秤差值可比组）',
      shortTitle: '清晨体重',
      category: 'peg_growth_nutrition',
      unit: 'kg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#0c8599',
      ctcaeTerm: null,
      note: '固定晨起排空后同一台电子秤测量，用于对照曲非奈肽体重档与营养摄入。'
    },
    {
      key: 'HEIGHT_CM',
      title: '身长 / 身高（区分卧位身长与立位身高可比组）',
      shortTitle: '身长/身高',
      category: 'peg_growth_nutrition',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0b7285',
      ctcaeTerm: null,
      note: '无法稳定独站患儿记卧位身长，能立位测量记立位身高；换测量体位拆可比组不强行连线。'
    },
    {
      key: 'HEAD_CIRCUMFERENCE_CM',
      title: '头围（枕额周径随访测量）',
      shortTitle: '头围',
      category: 'peg_growth_nutrition',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1971c2',
      ctcaeTerm: null,
      note: 'RTT 核心发育指标之一（出生后头围增长减慢），由儿保/神经随访同一软尺测量。'
    },
    {
      key: 'BMI_KGM2',
      title: '体质量指数 BMI（由同日体重身高派生）',
      shortTitle: 'BMI',
      category: 'peg_growth_nutrition',
      unit: 'kg/m²',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1864ab',
      ctcaeTerm: null,
      note: '标准儿童生长曲线对 RTT 不直接适用；本台只显示派生数值与测量出处，不做高矮胖瘦判定。'
    },
    {
      key: 'PEG_ENTERERAL_CALORIES_KCAL',
      title: '胃造瘘（PEG）每日肠内营养补充热卡',
      shortTitle: 'PEG肠内热卡',
      category: 'peg_growth_nutrition',
      unit: 'kcal/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b8a3e',
      ctcaeTerm: null,
      note: '已行胃造瘘 PEG 者记录每日管饲/夜间泵注肠内营养液热卡（kcal/天）；纯经口进食记 0 kcal/天。'
    },

    /* 组 8：四期运动能力与坐站步行耐受 */
    {
      key: 'ASSISTED_WALK_MIN_DAY',
      title: '每日辅助步行 / 站立架负重训练耐受时长',
      shortTitle: '辅助步行/站立',
      category: 'motor_stage_mobility',
      unit: '分钟/天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '配合医生病历照抄的 Hagberg 四期演进对照记录每日有效站立架或辅助迈步耐受时长。'
    },

    /* 组 9：睡眠节律、康复打卡与照护者负荷 */
    {
      key: 'NIGHT_CONTINUOUS_SLEEP_HOURS',
      title: '患儿夜间连续睡眠时长（家长手记口径）',
      shortTitle: '夜间连续睡眠',
      category: 'sleep_rehab_caregiver',
      unit: '小时/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: 'Insomnia',
      note: '手记入睡至首次长时间觉醒（或夜醒笑闹/磨牙）的连续睡眠时长，非多导睡眠监测 PSG 结果。'
    },
    {
      key: 'REHAB_WEEKLY_SESSIONS',
      title: '每周 PT / OT / 水疗 / 眼控康复训练打卡次数',
      shortTitle: '每周康复打卡',
      category: 'sleep_rehab_caregiver',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f6b4f',
      ctcaeTerm: null,
      note: '只统计已完成的物理治疗、作业治疗、水疗及眼控沟通康复打卡条数，不评价训练有效率。'
    }
  ]

  /* 12 项 Rett 关键发育与生活技能三态清单（got 已获得 / not 未获得 / lost 退行丢失，0 发育商 DQ） */
  var DEV_MILESTONES = [
    { code: 'headLift', name: '抬头（俯卧位）' },
    { code: 'roll', name: '自主翻身' },
    { code: 'sit', name: '独坐（无支撑）' },
    { code: 'stand', name: '扶站 / 独站' },
    { code: 'walk', name: '独走 / 宽基底步态' },
    { code: 'grasp', name: '有目的性抓握（捏取/扶勺）' },
    { code: 'reach', name: '主动伸手够取' },
    { code: 'gaze', name: '强烈眼神凝视（Rett gaze）' },
    { code: 'aacSelect', name: '图片板 / 眼控 AAC 二选一以上指认' },
    { code: 'babble', name: '咿呀连续发声' },
    { code: 'word', name: '有意义单字（如爸/妈/要）' },
    { code: 'chewSwallow', name: '自主咀嚼吞咽固体食物' }
  ]

  var SCREEN_ITEMS = [
    { id: 'mecp2Gene', name: 'MECP2 (Xq28) 基因档案与亲代验证', hint: '原样归档致病变异、非典型鉴别基因（CDKL5/FOXG1）及双亲验证结果' },
    { id: 'ecgQtc', name: '年度 12 导联心电图（QTc 间期监测）', hint: '只抄录检查日期、QT/QTc 原值（ms）与报告结论原句（D7 红线）' },
    { id: 'veeg', name: '视频脑电图（VEEG）与发作/呼吸鉴频', hint: '记录背景慢波与放电特征，帮助区分癫痫发作与清醒期屏气/过度换气' },
    { id: 'spineXray', name: '脊柱全长正位 X 光（Cobb 角 + 体位）', hint: '按仰卧/坐位/站立位绑定可比组抄录 Cobb 角与支具随访状态' },
    { id: 'boneVitd', name: '25-OH 维生素 D、钙磷与骨密度评估', hint: '对照 IRSF 2024 参考区间（30–40 ng/mL）监测骨健康' },
    { id: 'giNutrition', name: '吞咽造影、便秘/腹泻与喂养方式复核', hint: '记录经口/增稠/PEG 胃造瘘状态变更史及曲非奈肽胃肠耐受' },
    { id: 'aacEval', name: '红外眼动仪 AAC 与沟通能力匹配评估', hint: '记录视线停留时长 Dwell Time、宫格数及患者表达 vs 转述来源' },
    { id: 'handRehab', name: '手部作业治疗（OT）与肘部夹板适配', hint: '记录刻板搓手防护与单侧夹板辅助有目的抓握练习打卡' },
    { id: 'sleepResp', name: '睡眠呼吸与夜间觉醒节律评估', hint: '区分清醒期呼吸紊乱与睡眠呼吸暂停，必要时登记 PSG 结果' },
    { id: 'hipDental', name: '髋关节随访与磨牙口腔护理检查', hint: '记录不能行走者髋关节筛查及夜间磨牙牙釉质保护随访' }
  ]

  var SCREEN_STATES = [
    { id: 'none', label: '未安排' },
    { id: 'booked', label: '已预约' },
    { id: 'done', label: '已做·结果待核' },
    { id: 'reviewed', label: '已核对' }
  ]

  function buildSeries(dates, phases, org, map) {
    var out = []
    var defMap = {}
    for (var i = 0; i < METRIC_DEFS.length; i++) defMap[METRIC_DEFS[i].key] = METRIC_DEFS[i]
    Object.keys(map).forEach(function (k) {
      var spec = map[k]
      var def = defMap[k] || {}
      for (var j = 0; j < dates.length; j++) {
        out.push({
          metricKey: k,
          date: dates[j],
          carePhase: phases[j],
          value: spec.vals[j],
          unit: def.unit || '',
          refLow: spec.refLow != null ? spec.refLow : null,
          refHigh: spec.refHigh != null ? spec.refHigh : null,
          method: spec.method || '门诊/家长代记标准记录',
          org: org,
          note: (spec.notes && spec.notes[j]) || ''
        })
      }
    })
    return out
  }

  var DATES_A = ['2026-07-08', '2026-08-18', '2026-09-20', '2026-10-24', '2026-11-22']
  var PHASES_A = ['基因确诊基线', '曲非奈肽起始第2周', '停缓泻剂+AAC建立', '满3个月神经复查', '最近一次联合随访']

  var DATES_B = ['2026-06-15', '2026-07-28', '2026-09-12', '2026-10-20', '2026-11-24']
  var PHASES_B = ['年度MDT基线', '暑期PEG热卡强化', '骨科支具+QTc复查', '秋季神经营养复核', '最近一次MDT随访']

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT04181723',
      recordId: 'CTGOV:NCT04181723',
      title: '曲非奈肽（Trofinetide / Daybue）口服溶液治疗 5–20 岁女性 Rett 综合征（RTT）患者的 III 期随机双盲安慰剂对照多中心研究（LAVENDER）',
      fullTitle: 'A Randomized, Double-Blind, Placebo-Controlled, Parallel-Group Study of Trofinetide for the Treatment of Girls and Women With Rett Syndrome (LAVENDER)',
      conditions: ['Rett Syndrome (RTT)', 'MECP2 Mutation', 'Neurodevelopmental Disorder'],
      interventions: ['Trofinetide Oral Solution (Weight-Banded BID)', 'Placebo Oral Solution'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isRettSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04181723',
      summary: '纳入 5–20 岁确诊经典型 Rett 综合征且携带 MECP2 致病变异女性患者，评估 12 周曲非奈肽口服溶液在行为、沟通与手功能维度变化及腹泻/体重耐受。'
    },
    {
      nctId: 'NCT04988867',
      recordId: 'CTGOV:NCT04988867',
      title: '曲非奈肽（Trofinetide）口服溶液用于 2–4 岁低龄 Rett 综合征（RTT）女童的开放标签安全性、药代动力学与耐受性研究（DAFFODIL）',
      fullTitle: 'An Open-Label Study to Investigate the Safety, Tolerability, and Pharmacokinetics of Trofinetide in Young Girls Aged 2 to 4 Years With Rett Syndrome (DAFFODIL)',
      conditions: ['Rett Syndrome (RTT)', 'Early Childhood MECP2 Rett Syndrome'],
      interventions: ['Trofinetide Oral Solution Weight-Tiered BID'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2_PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isRettSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04988867',
      summary: '针对 2–4 岁低龄 RTT 患儿队列，评估曲非奈肽口服液按体重分档给药的长期胃肠道（腹泻/排便次数）耐受、体重增长及眼控/沟通参与变化。'
    },
    {
      nctId: 'NCT06856759',
      recordId: 'CTGOV:NCT06856759',
      title: 'AAV-MECP2 基因替代载体单次鞘内注射用于 MECP2 基因突变所致 Rett 综合征患儿的早期探索性临床研究（中国多中心）',
      fullTitle: 'An Early Phase 1 Clinical Study of Intrathecal Single-Dose AAV-MECP2 Gene Therapy in Pediatric Patients With Rett Syndrome Caused by MECP2 Mutation',
      conditions: ['Rett Syndrome (RTT)', 'MECP2 Gene Mutation'],
      interventions: ['AAV-MECP2 Vector Intrathecal Single Administration'],
      studyType: 'INTERVENTIONAL',
      phase: 'EARLY_PHASE1',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isRettSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT06856759',
      summary: '中国儿童医学中心申办，纳入携带 MECP2 致病变异的儿童 RTT 患者，观察单次鞘内给药后的安全性、手部刻板动作、清醒期呼吸节律、QTc 心电与 AAC 沟通变化。'
    },
    {
      nctId: 'NCT05898620',
      recordId: 'CTGOV:NCT05898620',
      title: '自主调控表达型 AAV9 基因疗法（NGN-401）脑室内注射治疗女性 Rett 综合征（RTT）患儿的 I/II 期开放标签多中心研究',
      fullTitle: 'Phase 1/2 Open-Label Study of Intracerebroventricular (ICV) NGN-401 Gene Therapy in Female Pediatric Patients With Rett Syndrome',
      conditions: ['Rett Syndrome (RTT)', 'MECP2 Deficiency'],
      interventions: ['NGN-401 (EXACT-Regulated AAV9-MECP2) Intracerebroventricular Administration'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE1_PHASE2',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isRettSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05898620',
      summary: '评估携带精确表达调控元件的 AAV9-MECP2 载体（NGN-401）在典型 Rett 综合征女童中的安全性与手部功能、呼吸事件、沟通里程碑随访。'
    },
    {
      nctId: 'NCT05606614',
      recordId: 'CTGOV:NCT05606614',
      title: 'TSHA-102（miRARE 调控 AAV9-miniMECP2）基因治疗青少年及成人女性 Rett 综合征（RTT）的 I/II 期多中心研究（REVEAL）',
      fullTitle: 'A Phase 1/2 Open-Label Study to Evaluate the Safety and Preliminary Efficacy of TSHA-102 in Adolescent and Adult Females With Rett Syndrome (REVEAL)',
      conditions: ['Rett Syndrome (RTT)', 'Adolescent and Adult Rett Syndrome'],
      interventions: ['TSHA-102 Intrathecal Administration'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE1_PHASE2',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isRettSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05606614',
      summary: '面向青少年及成人女性 Rett 综合征患者（含第 IV 期长期随访人群），评估鞘内单次给药后手功能、呼吸节律、脊柱/营养状况及眼动 AAC 交流表现。'
    },
    {
      nctId: 'NCT02738281',
      recordId: 'CTGOV:NCT02738281',
      title: 'Rett 综合征、MECP2 重复综合征与相关疾病跨生命周期自然史前瞻性登记研究（IRSF Natural History Study）',
      fullTitle: 'Natural History of Rett Syndrome, MECP2 Duplication Syndrome, and Rett-Related Disorders (IRSF Observational Natural History Study)',
      conditions: ['Rett Syndrome (RTT)', 'MECP2 Disorders', 'Scoliosis', 'Eye-Gaze AAC'],
      interventions: ['Longitudinal Clinical Assessment (Hand Stereotypy, Awake Breathing, QTc ECG, Scoliosis Cobb Angle, AAC, PEG Nutrition)'],
      studyType: 'OBSERVATIONAL',
      phase: 'NATURAL_HISTORY',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isRettSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT02738281',
      summary: '国际 Rett 综合征基金会（IRSF）主导的多中心自然史观察队列，纵向采集四期演进、手部刻板与目的功能、清醒期呼吸与 QTc 心电、脊柱侧弯 Cobb 角及胃造瘘营养随访数据。'
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      name: '林小蕾（模拟档案 A · 母亲林妈妈代记）',
      ageYears: 3,
      tag: '3岁8个月女童 · MECP2 Xq28 c.473C>T (p.Thr158Met) · 第II→III期过渡 · 曲非奈肽+眼动仪AAC · 林妈妈代记',
      headline: '3 岁 8 个月女童（林妈妈代记），14 月龄起手部抓握与单字退行，2 岁 11 个月确诊经典型 Rett 综合征（MECP2 外显子 4 错义变异 c.473C>T p.Thr158Met，de novo）。医生病历原文记录「第 II 期（快速退行期）向第 III 期（假稳定期）过渡」。近 3 个月在主诊医生指导下起始曲非奈肽口服溶液（依从率 96%，起始第 2 周排便由 0.4 升至 2.8 次/天，停缓泻剂后稳于 1.5 次/天，体重 12.4→13.1 kg）；佩戴软质单侧肘部夹板训练后，手部搓手由 110 降至 65 分钟/天，有目的拍按开关/抓勺升至 14 次/天；红外眼动仪 AAC 四宫格停留阈值由 2.2 秒优化至 1.3 秒（有效表达 5→16 次/天）；清醒期屏气 5→2 次/周、QTc 422 ms（<450 ms），与偶发癫痫（0.5 次/周，左乙拉西坦维持）严格分轨。',
      anchorDate: '2026-07-08',
      anchorLabel: 'MECP2 确诊与曲非奈肽/AAC 随访起点',
      actionPlan: '【主诊小儿神经内科与临床营养科医生原话照录】1）神经内科：维持曲非奈肽口服溶液（按 12–20 kg 体重档早晚随餐给药）与左乙拉西坦口服溶液早晚维持；继续将清醒期屏气/过度换气（呼吸轨）与局灶呆视抽动（癫痫轨）严格分轨记录并拍视频；单次发作 >5 分钟或严重屏气发绀晕厥请立即急诊；2）消化与营养：此前停用渗透性缓泻剂并调整高纤维软食后排便稳定在 1.5 次/天，若再次出现连续水样便或 30 天体重明显下滑需联系门诊；3）康复与 AAC：保持每天 40 分钟单侧软质肘部夹板下有目的抓握练习与红外眼动仪四宫格绘本沟通，半年复查仰卧位脊柱 X 光与 12 导联心电图 QTc。',
      dashKeys: ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS'],
      isDemo: true,
      mecp2Record: {
        specimenDate: '2025-11-18',
        geneSymbol: 'MECP2',
        exonRegion: 'Xq28 外显子 4',
        cdnaChangeVerbatim: 'c.473C>T（杂合错义变异，ACMG 报告原文分类：致病性 Pathogenic）',
        proteinChangeVerbatim: 'p.Thr158Met（位于甲基结合域 MBD 热点区）',
        variantClassVerbatim: 'MECP2 甲基结合域（MBD）热点错义变异（经典型 RTT 临床诊断符合 RettSearch 2010 主要标准 4/4）',
        subtypeLabel: 'MECP2 c.473C>T (p.Thr158Met) · 第 II→III 期过渡（曲非奈肽 + 眼动仪 AAC）',
        parentalOriginNote: '双亲外周血 Sanger 验证未检出，报告确认为新生变异（de novo）；医学遗传中心已完成再生育遗传咨询。',
        hagbergPhaseVerbatim: '第 II 期（快速退行期）向第 III 期（假稳定期）过渡（照抄示范儿童医院神经内科门诊病历原文，系统不按年龄自动推断分期）',
        phaseSourceVerbatim: '病历原文（示范儿童医院儿童神经内科门诊病历）',
        phaseStatedOn: '2026-10-24',
        caregiverProxyText: '主要代记人：林妈妈（法定监护人）；配合康复中心 OT 治疗师定期核对有目的手用记录。',
        reportOrg: '示范儿童医院 · 小儿神经内科与医学遗传中心',
        reportRef: 'WES-MECP2-2025-1118 / RTT-2026-1122'
      },
      handStereotypyLogs: [
        { observedOn: '2026-07-08', purposefulUseLevel: 3, purposefulGraspCount: 6, purposefulSceneText: '在妈妈扶稳手腕下短暂触碰大号声光玩具开关 6 次，抓勺困难（家长观察）', stereotypyTypesText: '清醒期中线洗手式搓手、放口咬右手食指', stereotypyMinutesDay: 110, elbowSplintMinutes: 25, skinProtectionNote: '右手背轻度唾液浸渍泛红，涂抹保湿霜护理', assessedByRole: '家长观察', recorderRole: '林妈妈' },
        { observedOn: '2026-09-20', purposefulUseLevel: 2, purposefulGraspCount: 10, purposefulSceneText: '佩戴左侧软质肘部夹板时，右手能主动够取并抓握硅胶辅食勺柄约 8 秒', stereotypyTypesText: '中线洗手式搓手、轻度拍手（情绪兴奋时明显）', stereotypyMinutesDay: 82, elbowSplintMinutes: 35, skinProtectionNote: '咬手次数减少，手背皮肤恢复完整', assessedByRole: '作业治疗师 + 家长', recorderRole: '林妈妈' },
        { observedOn: '2026-11-22', purposefulUseLevel: 2, purposefulGraspCount: 14, purposefulSceneText: '桌面声光沟通开关拍按与扶握勺柄稳定达 14 次/天，可辅助自喂酸奶 4 口', stereotypyTypesText: '偶发中线搓手与绞手，主要集中在刚睡醒与餐前等待期', stereotypyMinutesDay: 65, elbowSplintMinutes: 40, skinProtectionNote: '双手皮肤干燥完好，未见新发咬手破损', assessedByRole: '作业治疗师', recorderRole: '林妈妈' }
      ],
      awakeBreathingQtcLogs: [
        { recordedOn: '2026-07-08', recordKind: 'awake_breathing', breathingSpellLevel: 2, breathingSubtypeText: '清醒期屏气 + 轻度过度换气', breathHoldWeeklyFreq: 5, hyperventWeeklyFreq: 4, durationSec: 25, wakeSleepState: '清醒期', autonomicColorTempNote: '刚起床或兴奋拍手时屏气约 25 秒、面色微红、双足偏凉，自行呼气恢复', ecgHrBpm: 104, ecgQtMsVerbatim: 312, ecgQtcMsVerbatim: 412, ecgReportTextVerbatim: '【心电图报告原文】窦性心律，HR 104 bpm，QT 312 ms，Bazett QTc 412 ms（在常规参考范围内）。', org: '示范儿童医院心功能室', recorderRole: '林妈妈' },
        { recordedOn: '2026-09-20', recordKind: 'ecg_qtc', breathingSpellLevel: 1, breathingSubtypeText: '清醒期短暂叹气样深呼吸', breathHoldWeeklyFreq: 3, hyperventWeeklyFreq: 3, durationSec: 20, wakeSleepState: '清醒期', autonomicColorTempNote: '午后活动期偶见叹气样呼吸，唇周无青紫', ecgHrBpm: 98, ecgQtMsVerbatim: 320, ecgQtcMsVerbatim: 418, ecgReportTextVerbatim: '【心电图复查原文】窦性心律，QTc 418 ms，未见心律失常或 ST-T 改变。', org: '示范儿童医院心内科', recorderRole: '林妈妈' },
        { recordedOn: '2026-11-22', recordKind: 'awake_breathing', breathingSpellLevel: 1, breathingSubtypeText: '清醒期偶发屏气', breathHoldWeeklyFreq: 2, hyperventWeeklyFreq: 2, durationSec: 18, wakeSleepState: '清醒期', autonomicColorTempNote: '本周仅清晨屏气 2 次（均 <20 秒），双手暖和；与癫痫轨严格分开记数', ecgHrBpm: 96, ecgQtMsVerbatim: 326, ecgQtcMsVerbatim: 422, ecgReportTextVerbatim: '【心电图复查原文】窦性心律，QT 326 ms，QTc 422 ms（<450 ms 参考线，半年常规复查）。', org: '示范儿童医院心功能室', recorderRole: '林妈妈' }
      ],
      trofinetideGiLogs: [
        { loggedOn: '2026-07-08', regimenNameVerbatim: '起始前基线（尚未使用曲非奈肽，单服渗透性缓泻剂）', weightTierDoseVerbatim: '未给药（基线评估体重 12.4 kg）', adherencePct: 100, dailyStoolCount: 0.4, stoolFormText: '隔 2–3 天排干硬便一次（基线慢性便秘）', bloatingAirSwallowNote: '无明显稀便，偶有吞气轻度腹胀', weightKgSnapshot: 12.4, weightChange30dPct: 0.2, giManagementVerbatim: '消化门诊维持小剂量渗透性缓泻剂并记录排便日记。', recorderRole: '林妈妈' },
        { loggedOn: '2026-08-18', regimenNameVerbatim: '曲非奈肽口服溶液（Daybue，12–20 kg 体重档早晚随餐处方）', weightTierDoseVerbatim: '每日 2 次随餐口服（第 2 周出现稀便增多）', adherencePct: 92, dailyStoolCount: 2.8, stoolFormText: '每日 2–3 次糊状稀便，偶见水样便', bloatingAirSwallowNote: '餐后轻度肠鸣，食欲尚可', weightKgSnapshot: 12.3, weightChange30dPct: -0.8, giManagementVerbatim: '主诊医生原话：暂停原渗透性缓泻剂，改苹果泥/稠米糊膳食纤维搭配，继续观察体重。', recorderRole: '林妈妈' },
        { loggedOn: '2026-11-22', regimenNameVerbatim: '曲非奈肽口服溶液（Daybue，12–20 kg 体重档持续维持）', weightTierDoseVerbatim: '每日 2 次早 08:00 / 晚 19:30 随餐口服', adherencePct: 96, dailyStoolCount: 1.5, stoolFormText: '每日 1–2 次成形软便（耐受平稳）', bloatingAirSwallowNote: '腹泻消退，无呕吐或明显吞气腹胀', weightKgSnapshot: 13.1, weightChange30dPct: 1.6, giManagementVerbatim: '体重由 12.4 kg 稳步追赶至 13.1 kg，未再用缓泻剂。', recorderRole: '林妈妈' }
      ],
      aacEyegazeLogs: [
        { observedOn: '2026-07-08', aacCommLevel: 3, commChannelText: '低技术二选一实物/图片凝视板（Rett gaze）', dwellTimeSec: 2.2, validExpressionCount: 5, expressedIntentVerbatim: '用强烈眼神凝视右侧酸奶杯（停留约 2.2 秒），妈妈递出后微笑张口', expressionSourceRole: 'caregiver_proxy', understoodState: 'yes', aacDeviceModelNote: 'A4 高对比二宫格实物卡 · 室内自然光 45cm' },
        { observedOn: '2026-09-20', aacCommLevel: 2, commChannelText: '红外眼动仪 AAC（四宫格绘本与饮食页面）', dwellTimeSec: 1.6, validExpressionCount: 11, expressedIntentVerbatim: '眼动仪设备记录：连续 3 次主动停留点选「听儿歌」与「要抱抱」图标', expressionSourceRole: 'device', understoodState: 'yes', aacDeviceModelNote: '桌面支架式红外眼动仪 · 9 点校准通过' },
        { observedOn: '2026-11-22', aacCommLevel: 2, commChannelText: '红外眼动仪 AAC（四宫格日常需求与绘本选择）', dwellTimeSec: 1.3, validExpressionCount: 16, expressedIntentVerbatim: '患者本人自主通过眼动凝视点选「酸奶」「小鸭绘本」「再一次」共 16 次（非口语清晰表达）', expressionSourceRole: 'patient', understoodState: 'yes', aacDeviceModelNote: 'Dwell Time 阈值调至 1.3 秒，坐姿支撑下准确触发' }
      ],
      seizureVeegLogs: [
        { occurredOn: '2026-07-08', occurredTime: '21:05', seizureDescVerbatim: '入睡前眼神发直叫不应伴右上肢一紧，持续约 45 秒（家长原话，已拍视频；与清晨屏气完全不同）', seizureWeeklyFreq: 1.5, durationSec: 45, wakeSleepState: '清醒期', videoCapturedFlag: true, veegBackgroundVerbatim: '【4小时VEEG原文】清醒期背景节律轻度慢化（4–5 Hz θ 波为主），符合 Rett 综合征 II/III 期脑电背景。', veegDischargeVerbatim: '【放电特征】睡眠期双侧中央-颞区偶见尖慢波发放（未见高度失律）。', aedContextVerbatim: '左乙拉西坦口服溶液 BID 维持，依从率 96%', aedAdherencePct: 96, recorderRole: '林妈妈', org: '示范儿童医院神经电生理室' },
        { occurredOn: '2026-11-22', occurredTime: '20:15', seizureDescVerbatim: '本周仅晚间短暂呆视发愣 1 次约 20 秒，迅速清醒（家长原话）', seizureWeeklyFreq: 0.5, durationSec: 20, wakeSleepState: '清醒期', videoCapturedFlag: true, veegBackgroundVerbatim: '【秋季VEEG复查原文】背景节律较前略规整，仍见中央-顶区少量阵发慢波。', veegDischargeVerbatim: '尖慢波发放频度较 7 月减少，监测期未录得临床发作。', aedContextVerbatim: '左乙拉西坦口服溶液早晚随餐 98% 执行', aedAdherencePct: 98, recorderRole: '林妈妈', org: '示范儿童医院小儿神经内科' }
      ],
      treatments: [
        {
          courseKind: 'trofinetide_course',
          title: '曲非奈肽口服溶液（Daybue 12–20kg 档）',
          regimenOrGoalText: '神经内科处方原文：曲非奈肽口服溶液每日 2 次随餐服用（按 12–20 kg 体重档）；第 2 周稀便增多后由医生停用缓泻剂并改膳食调整',
          modalityText: '口服溶液（早/晚随餐）',
          positionOrMethodText: '经口喂养',
          startDate: '2026-07-20',
          endDate: null,
          feedingModeState: 'oral',
          pegCaloriesKcal: 0,
          observationNote: '依从率 92%→96%，排便稳在 1.5 次/天，体重净增 +0.7 kg',
          statusText: '进行中',
          org: '示范儿童医院小儿神经内科'
        },
        {
          courseKind: 'aed_regimen',
          title: '左乙拉西坦口服溶液（共患癫痫维持）',
          regimenOrGoalText: '处方原文：左乙拉西坦口服溶液早 08:00 / 晚 20:00 维持；仅用于共患癫痫发作轨，不针对清醒期屏气',
          modalityText: '口服溶液 BID',
          positionOrMethodText: '经口给药',
          startDate: '2026-07-08',
          endDate: null,
          observationNote: '癫痫发作由 1.5 次/周降至 0.5 次/周，耐受平稳',
          statusText: '进行中',
          org: '示范儿童医院小儿神经内科'
        },
        {
          courseKind: 'aac_rehab_program',
          title: '红外眼动仪 AAC + 单侧肘夹板 OT + 扶站 PT',
          regimenOrGoalText: '康复中心方案：每周 4 次（红外眼动仪四宫格沟通 + 单侧软质肘部夹板下抓勺拍开关 + 扶站辅助迈步 40 分钟/天）',
          modalityText: 'OT / PT / 眼控 AAC 联合康复',
          positionOrMethodText: '仰卧位身长 + 仰卧位全长X光（Cobb 10°→12°）',
          startDate: '2026-07-08',
          endDate: null,
          cobbAngleDegVerbatim: 12,
          braceWearHours: 0,
          assistedWalkMinDay: 40,
          observationNote: '眼神停留 Dwell Time 2.2s→1.3s，有目的手用 6→14 次/天',
          statusText: '进行中',
          org: '示范儿童医院康复科'
        }
      ],
      labs: buildSeries(DATES_A, PHASES_A, '示范儿童医院 / 林妈妈代记', {
        HAND_STEREOTYPY_FUNCTION_GRADE: { vals: [3, 3, 2, 2, 2], refLow: 0, refHigh: 1, method: '手部刻板与目的功能离散分级', notes: ['3级 搓手110分钟/天，抓勺困难', '3级 开始试戴单侧软质肘夹板', '2级 搓手降至82分钟，能抓勺柄', '2级 搓手70分钟，主动拍开关', '2级 搓手65分钟，有目的手用14次/天'] },
        HAND_STEREOTYPY_MIN_DAY: { vals: [110, 96, 82, 72, 65], refLow: 0, refHigh: 30, method: '家长清醒期手刻板累计估算' },
        PURPOSEFUL_HAND_GRASP_COUNT: { vals: [6, 8, 10, 12, 14], refLow: 10, refHigh: 30, method: '家长+OT治疗师按次计数' },
        ELBOW_SPLINT_REHAB_MIN: { vals: [25, 30, 35, 38, 40], refLow: 20, refHigh: 60, method: '肘夹板辅助训练计时' },
        AUTONOMIC_BREATHING_SPELL_GRADE: { vals: [2, 2, 1, 1, 1], refLow: 0, refHigh: 1, method: '清醒期自主神经呼吸分级', notes: ['2级 每周屏气5次、过度换气4次', '2级 屏气4次/周', '1级 屏气降至3次/周', '1级 屏气2次/周无发绀', '1级 清醒呼吸平稳仅偶发屏气'] },
        BREATH_HOLD_WEEKLY_FREQ: { vals: [5, 4, 3, 2, 2], refLow: 0, refHigh: 2, method: '呼吸轨清醒期屏气周汇总（与癫痫分轨）' },
        HYPERVENTILATION_WEEKLY_FREQ: { vals: [4, 4, 3, 2, 2], refLow: 0, refHigh: 2, method: '呼吸轨清醒期过度换气周汇总' },
        ECG_QTC_INTERVAL_MS: { vals: [412, 415, 418, 420, 422], refLow: 350, refHigh: 450, method: '12导联心电图报告QTc原值照抄', notes: ['412 ms 基线正常', '415 ms', '418 ms 复查平稳', '420 ms', '422 ms <450ms参考线'] },
        AAC_EYE_GAZE_COMM_GRADE: { vals: [3, 3, 2, 2, 2], refLow: 0, refHigh: 2, method: '眼动仪AAC沟通离散分级', notes: ['3级 二选一实物凝视板', '3级 眼动仪校准试行', '2级 四宫格红外眼动仪稳定点选', '2级 视线停留1.4秒', '2级 16次/天自主有效表达'] },
        EYE_GAZE_DWELL_TIME_SEC: { vals: [2.2, 1.9, 1.6, 1.4, 1.3], refLow: 0.8, refHigh: 1.5, method: '红外眼动仪Dwell Time设定与触发记录' },
        AAC_VALID_EXPRESSIONS_DAY: { vals: [5, 8, 11, 14, 16], refLow: 10, refHigh: 30, method: '眼动设备+家长转述有效表达计数' },
        TROFINETIDE_ADHERENCE_PCT: { vals: [0, 92, 94, 95, 96], refLow: 90, refHigh: 100, method: '早晚随餐服药台账（7/20起始）' },
        DAILY_STOOL_FREQ: { vals: [0.4, 2.8, 1.9, 1.6, 1.5], refLow: 0.8, refHigh: 2.5, method: '排便事件日记（含曲非奈肽耐受监测）', notes: ['基线便秘0.4次/天', '起始第2周稀便2.8次/天', '停缓泻剂后回落至1.9', '1.6次/天成形软便', '1.5次/天耐受平稳'] },
        WEIGHT_CHANGE_30D_PCT: { vals: [0.2, -0.8, 0.5, 1.2, 1.6], refLow: -2.0, refHigh: 5.0, method: '近30天同秤清晨体重环比派生' },
        SEIZURE_WEEKLY_FREQ: { vals: [1.5, 1.2, 1.0, 0.8, 0.5], refLow: 0, refHigh: 0, method: '癫痫发作轨周频（不含呼吸事件）' },
        SEIZURE_MAX_DURATION_SEC: { vals: [45, 38, 30, 24, 20], refLow: 0, refHigh: 30, method: '家属秒表/手机视频计时' },
        AED_ADHERENCE_PCT: { vals: [96, 97, 98, 98, 98], refLow: 90, refHigh: 100, method: '左乙拉西坦早晚给药核对' },
        SCOLIOSIS_COBB_ANGLE_DEG: { vals: [10, 10, 11, 12, 12], refLow: 0, refHigh: 20, method: '全长正位X光·仰卧位可比组（°）', notes: ['仰卧位10°基线', '仰卧位随访口径一致', '11°', '仰卧位复查12°无需支具', '12°继续姿势管理'] },
        TLSO_BRACE_WEAR_HOURS: { vals: [0, 0, 0, 0, 0], refLow: 0, refHigh: 8, method: 'Cobb<20°暂未佩戴矫形支具' },
        SERUM_25OH_VITD: { vals: [22.0, 24.5, 27.2, 29.8, 31.5], refLow: 30.0, refHigh: 40.0, method: '血清25-OH维生素D检验（IRSF目标30-40）' },
        WEIGHT_KG: { vals: [12.4, 12.3, 12.6, 12.9, 13.1], refLow: 12.5, refHigh: 16.0, method: '晨起空腹同秤测量' },
        HEIGHT_CM: { vals: [92.0, 92.6, 93.2, 93.9, 94.5], refLow: 92.0, refHigh: 102.0, method: '卧位身长量床（卧位可比组）' },
        HEAD_CIRCUMFERENCE_CM: { vals: [46.2, 46.3, 46.4, 46.4, 46.5], refLow: 47.0, refHigh: 50.5, method: '儿童神经随访同一软尺测量' },
        BMI_KGM2: { vals: [14.6, 14.3, 14.5, 14.6, 14.7], refLow: 14.0, refHigh: 17.5, method: '同日体重身高派生计算（不落库冗余）' },
        PEG_ENTERERAL_CALORIES_KCAL: { vals: [0, 0, 0, 0, 0], refLow: 0, refHigh: 1000, method: '纯经口稠粥软食进食（未行PEG胃造瘘）' },
        ASSISTED_WALK_MIN_DAY: { vals: [25, 28, 32, 36, 40], refLow: 20, refHigh: 60, method: '每日扶站/辅助迈步家长计时' },
        NIGHT_CONTINUOUS_SLEEP_HOURS: { vals: [6.5, 6.8, 7.2, 7.5, 7.8], refLow: 8.0, refHigh: 11.0, method: '家长睡眠手记（入睡至首次觉醒）' },
        REHAB_WEEKLY_SESSIONS: { vals: [2, 3, 3, 4, 4], refLow: 3, refHigh: 6, method: 'OT/PT/眼控AAC每周康复打卡' }
      }),
      milestones: [
        { code: 'headLift', state: 'got', date: '2023-05-10', note: '4 月龄俯卧稳稳抬头（家长原话）', recorder: '林妈妈' },
        { code: 'roll', state: 'got', date: '2023-08-18', note: '7 月龄会自主翻身，至今保留（家长原话）', recorder: '林妈妈' },
        { code: 'sit', state: 'got', date: '2023-11-05', note: '可短暂独坐，躯干偶晃需垫护（家长原话）', recorder: '林妈妈' },
        { code: 'stand', state: 'got', date: '2024-03-12', note: '目前可在扶助或站立架下扶站（家长原话）', recorder: '林妈妈' },
        { code: 'walk', state: 'not', date: '', note: '尚需大人牵双手辅助迈步，未独立行走', recorder: '林妈妈' },
        { code: 'grasp', state: 'lost', date: '2024-05-20', note: '14 月龄曾会捏取小饼干，后丢失，目前靠肘夹板重新抓握勺柄 14 次/天', recorder: '林妈妈' },
        { code: 'reach', state: 'got', date: '2026-09-20', note: '佩戴肘夹板时能主动朝声光开关伸手（家长原话）', recorder: '林妈妈' },
        { code: 'gaze', state: 'got', date: '2025-12-01', note: '强烈眼神凝视（Rett gaze）清晰稳定（家长原话）', recorder: '林妈妈' },
        { code: 'aacSelect', state: 'got', date: '2026-09-20', note: '眼动仪四宫格停留 1.3 秒精准选图表达需求', recorder: '林妈妈' },
        { code: 'babble', state: 'got', date: '2023-10-10', note: '开心时偶发连续元音（家长原话）', recorder: '林妈妈' },
        { code: 'word', state: 'lost', date: '2024-06-15', note: '15 月龄曾会喊“爸爸/妈妈”，退行期丢失未再说', recorder: '林妈妈' },
        { code: 'chewSwallow', state: 'got', date: '2024-02-01', note: '可经口咀嚼稠粥软食，需慢喂防呛（家长原话）', recorder: '林妈妈' }
      ],
      screens: [
        ['mecp2Gene', 'reviewed', '2025-11-18', 'MECP2 (Xq28) c.473C>T (p.Thr158Met) de novo 已归档', '遗传中心原件已核'],
        ['ecgQtc', 'reviewed', '2026-11-22', 'QTc 422 ms（窦性心律，<450 ms 参考线）', '心功能室原件已核'],
        ['veeg', 'reviewed', '2026-11-22', '背景轻度慢化，中央顶区偶发尖慢波，无高度失律', '神经电生理室'],
        ['spineXray', 'reviewed', '2026-10-24', '仰卧位全长正位 Cobb 角 12°（暂无需支具）', '小儿骨科影像'],
        ['boneVitd', 'reviewed', '2026-11-22', '血清 25-OH-D 31.5 ng/mL（进入 IRSF 30-40 区间）', '检验科原件'],
        ['giNutrition', 'reviewed', '2026-11-22', '停缓泻剂后日排便 1.5 次成形软便，体重增至 13.1 kg', '临床营养科'],
        ['aacEval', 'reviewed', '2026-11-22', '红外眼动仪四宫格 Dwell Time 1.3s，日有效表达 16 次', '康复科AAC门诊'],
        ['handRehab', 'reviewed', '2026-11-22', '单侧软质肘夹板 40 分钟/天，搓手降至 65 分钟/天', '作业治疗OT'],
        ['sleepResp', 'done', '2026-11-18', '清醒期屏气 2 次/周、夜睡 7.8 小时手记，待复诊核对', '家长代记'],
        ['hipDental', 'booked', '2026-12-10', '已预约儿童口腔磨牙评估与骨科髋关节常规随访', '预约门诊']
      ],
      meds: [
        { name: '曲非奈肽口服溶液（Trofinetide / Daybue）', schedule: '每日 2 次（早 08:00 / 晚 19:30 随餐按 12–20 kg 体重档处方口服，原话照录）', since: '2026-07-20', note: '起始第 2 周稀便 2.8 次/天，医生停缓泻剂后稳于 1.5 次/天；不自行调量' },
        { name: '左乙拉西坦口服溶液（Levetiracetam）', schedule: '每日 2 次（早 08:00 / 晚 20:00 按处方原话口服）', since: '2026-04-10', note: '共患癫痫维持用药，与呼吸轨事件分开记录' },
        { name: '维生素 D3 滴剂（骨代谢营养补充）', schedule: '每日 1 次（随早餐口服，处方原文）', since: '2026-07-08', note: '配合 25-OH 维生素 D 随访监测' }
      ],
      visitPrep: [
        { kind: 'question', content: '小蕾曲非奈肽停掉缓泻剂后大便稳在每天 1.5 次成形便、近月体重涨到 13.1 kg 了，接下来满 6 个月需要复查哪些血液指标或体重档位核对？', sourceRef: '曲非奈肽耐受与营养随访', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'question', content: '眼动仪 Dwell Time 调到 1.3 秒后她每天能自己点出 16 次需求了，康复科下一步能不能从四宫格升级到六宫格或八宫格词汇表？', sourceRef: '眼动仪 AAC 与手功能 OT 联动', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'checklist', content: '复诊必带：近 90 天癫痫/清醒期呼吸分轨计数表、11 月心电图 QTc 422 ms 原件、仰卧位脊柱 X 光片（12°）、曲非奈肽排便与体重日志', sourceRef: 'Rett 专病复诊一页整理', selectedForExport: true, addedOn: '2026-11-25' }
      ],
      feelings: [
        { kind: 'caregiver_fatigue', notedOn: '2026-08-20', topic: '起始曲非奈肽第二周天天拉稀便时焦虑得睡不着', body: '刚加药那两周小蕾每天拉三次稀水便，体重还掉了二两，我急得整夜查资料。后来按医嘱把之前的通便药停掉、加了稠米糊和苹果泥，一周后大便就成形了，体重也慢慢长回来。', author: '林妈妈', private: true },
        { kind: 'family', notedOn: '2026-11-22', topic: '她用眼动仪第一次自己选了“听小鸭子歌”还笑了', body: '以前退行不会说话以后，只能靠我瞎猜她哭是不是饿了。今天眼动仪停留 1.3 秒发出语音“我要听儿歌”的时候，她转过头直直盯着我笑，那一刻觉得每天陪她练夹板和校准太值了。', author: '林妈妈', private: true }
      ],
      reports: [
        { reportKey: 'RPT-A-01', title: 'MECP2 (Xq28) 全外显子测序与亲代 Sanger 验证报告', kind: '基因检测', reportedOn: '2025-11-18', sourceState: '原件已登记', keyFinding: 'MECP2 外显子 4 c.473C>T (p.Thr158Met) 致病性错义变异（de novo）' },
        { reportKey: 'RPT-A-02', title: '12 导联心电图（QTc 间期）与 VEEG 脑电图随访对比', kind: '心电图QTc', reportedOn: '2026-11-22', sourceState: '原件已登记', keyFinding: '窦性心律 QTc 422 ms；VEEG 背景轻度慢化，偶发尖慢波，未见高度失律' },
        { reportKey: 'RPT-A-03', title: '仰卧位全长脊柱正位 X 光与 25-OH 维生素 D 检验单', kind: '脊柱全长X光', reportedOn: '2026-10-24', sourceState: '原件已登记', keyFinding: '仰卧位 Cobb 角 12°；25-OH 维生素 D 升至 31.5 ng/mL' }
      ],
      docs: [
        { name: '2025-11-18_MECP2_c473CT基因检测原件.pdf', docType: '基因原件', docDate: '2025-11-18', state: '已核对' },
        { name: '2026-11-22_12导联心电图QTc422ms报告.pdf', docType: '心电原件', docDate: '2026-11-22', state: '已核对' },
        { name: '2026-10-24_仰卧位全长脊柱X光片Cobb12度.pdf', docType: '影像原件', docDate: '2026-10-24', state: '已核对' }
      ],
      hospitals: [
        { name: '示范儿童医院', dept: '小儿神经内科 / 临床营养科 / 康复科（AAC 眼控门诊）/ 小儿骨科', contact: 'Rett 综合征专病多学科随访门诊' }
      ],
      savedTrials: [
        { nctId: 'NCT04988867', recordId: 'CTGOV:NCT04988867', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT06856759', recordId: 'CTGOV:NCT06856759', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    },
    {
      id: 'profile-b',
      name: '赵小婉（模拟档案 B · 父亲赵爸爸代记）',
      ageYears: 14,
      tag: '14岁6个月女童 · MECP2 Xq28 c.763C>T (p.Arg255*) · 第IV期长期随访 · 脊柱Cobb39°+夜间PEG · 赵爸爸代记',
      headline: '14 岁 6 个月女童（赵爸爸代记），2 岁半确诊经典型 Rett 综合征（MECP2 外显子 4 无义变异 c.763C>T p.Arg255*，de novo），病程随访 12 年，医生病历原文记录「第 IV 期 · 晚期运动功能退变」。表现为持续中线绞手/搓手（85–95 分钟/天，手部功能分级 3 级，前臂托板辅助下每日主动轻推大按键 3–5 次）；清醒期过度换气（11→7 次/周）与屏气伴吞气腹胀（8→5 次/周，分级 3→2 级），半年心电图 QTc 432→442 ms（正常高值随访）；既往曲非奈肽分步滴定耐受（排便 3.2→1.2 次/天）；熟练使用 12 宫格红外眼动仪 AAC（停留 0.9–1.1 秒，日均有效表达 22–28 次）；共患癫痫 3.0→1.5 次/周（左乙拉西坦+拉莫三嗪）；坐位正位 X 光脊柱侧弯 Cobb 角 24°→31°→36°→39°（TLSO 支具 6.5→8.0 小时/天）；日间经口进食 + 夜间胃造瘘 PEG 泵注补充 800→950 kcal/天（体重 34.6→36.4 kg，BMI 15.7 kg/m²）。',
      anchorDate: '2026-06-15',
      anchorLabel: '青少年期 MDT 与 PEG/脊柱支具随访起点',
      actionPlan: '【主诊神经内科、小儿骨科与临床营养 MDT 医生原话照录】1）神经内科与心内科：继续左乙拉西坦 + 拉莫三嗪双联抗癫痫及曲非奈肽维持档，半年复查一次 12 导联心电图 QTc（目前 442 ms 正常高值随访，本台只抄数值不列药单），严密将清醒期呼吸节律紊乱与夜间强直-阵挛发作分开统计；2）小儿骨科：坐位正位全长脊柱 X 光 Cobb 角现为 39°，维持定制 TLSO 支具每日佩戴 8 小时及坐姿轮椅侧托，3 个月后联合骨科与麻醉评估是否需要外科矫形；3）营养与消化：保持日间经口进食 + 夜间 PEG 胃造瘘匀速泵注 950 kcal/天，维持每日排便 1–2 次防止吞气腹胀加重。',
      dashKeys: ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'SCOLIOSIS_COBB_ANGLE_DEG', 'PEG_ENTERERAL_CALORIES_KCAL'],
      isDemo: true,
      mecp2Record: {
        specimenDate: '2014-03-11',
        geneSymbol: 'MECP2',
        exonRegion: 'Xq28 外显子 4',
        cdnaChangeVerbatim: 'c.763C>T（杂合无义截短突变，ACMG 报告原文分类：致病性 Pathogenic）',
        proteinChangeVerbatim: 'p.Arg255*（位于转录抑制域 TRD，导致蛋白提前终止）',
        variantClassVerbatim: 'MECP2 转录抑制域（TRD）无义截短变异（12 年长期多学科随访归档）',
        subtypeLabel: 'MECP2 c.763C>T (p.Arg255*) · 第 IV 期（脊柱 Cobb 39° + 夜间 PEG 补充 + 12 宫格 AAC）',
        parentalOriginNote: '双亲 Sanger 验证阴性（de novo 新生变异），基因原件已保存于本机文档库。',
        hagbergPhaseVerbatim: '第 IV 期 · 晚期运动功能退变（照抄年度神经+骨科联合门诊病历原文，系统绝不自动推断分期）',
        phaseSourceVerbatim: '病历原文（示范大学附属儿科医院 RTT 联合门诊病历）',
        phaseStatedOn: '2026-11-24',
        caregiverProxyText: '代记主体：赵爸爸与赵妈妈轮班照护，结合康复中心治疗师、特殊教育老师交接清单（变更留痕）。',
        reportOrg: '示范大学附属儿科医院 · 罕见病 MDT 中心',
        reportRef: 'WES-MECP2-2014-0311 / MDT-2026-1124'
      },
      handStereotypyLogs: [
        { observedOn: '2026-06-15', purposefulUseLevel: 3, purposefulGraspCount: 3, purposefulSceneText: '佩戴前臂托板时能在轮椅桌面轻推大按键开关 3 次，不能自主握勺（家长观察）', stereotypyTypesText: '持续中线双手绞拧与用力挤压搓手', stereotypyMinutesDay: 95, elbowSplintMinutes: 25, skinProtectionNote: '左腕掌侧有轻度老茧，每日温水清洗擦干', assessedByRole: '家长观察', recorderRole: '赵爸爸' },
        { observedOn: '2026-11-24', purposefulUseLevel: 3, purposefulGraspCount: 5, purposefulSceneText: '前臂托板支撑下每日主动轻推桌面沟通大按键 4–5 次（辅助眼动仪切换页面）', stereotypyTypesText: '中线绞手与揉搓动作（安静听音乐时稍缓）', stereotypyMinutesDay: 85, elbowSplintMinutes: 30, skinProtectionNote: '前臂托板内衬更换为透气棉垫后无压红', assessedByRole: '作业治疗师', recorderRole: '赵爸爸' }
      ],
      awakeBreathingQtcLogs: [
        { recordedOn: '2026-06-15', recordKind: 'awake_breathing', breathingSpellLevel: 3, breathingSubtypeText: '清醒期高频过度换气 + 屏气伴吞气腹胀', breathHoldWeeklyFreq: 8, hyperventWeeklyFreq: 11, durationSec: 35, wakeSleepState: '清醒期', autonomicColorTempNote: '餐前或人多嘈杂时先快速过度换气后屏气约 35 秒，手足发凉、午后腹部膨隆明显', ecgHrBpm: 92, ecgQtMsVerbatim: 348, ecgQtcMsVerbatim: 432, ecgReportTextVerbatim: '【心电图报告原文】窦性心律，HR 92 bpm，QT 348 ms，QTc 432 ms。', org: '示范大学附属儿科医院心电室', recorderRole: '赵爸爸' },
        { recordedOn: '2026-09-12', recordKind: 'ecg_qtc', breathingSpellLevel: 2, breathingSubtypeText: '清醒期过度换气伴轻度吞气', breathHoldWeeklyFreq: 6, hyperventWeeklyFreq: 9, durationSec: 30, wakeSleepState: '清醒期', autonomicColorTempNote: '安静熟悉环境下屏气持续约 25–30 秒自行缓解', ecgHrBpm: 90, ecgQtMsVerbatim: 356, ecgQtcMsVerbatim: 438, ecgReportTextVerbatim: '【心电图复查原文】窦性心律，QT 356 ms，QTc 438 ms，T 波形态正常。', org: '示范大学附属儿科医院心内科', recorderRole: '赵爸爸' },
        { recordedOn: '2026-11-24', recordKind: 'awake_breathing', breathingSpellLevel: 2, breathingSubtypeText: '清醒期屏气与过度换气', breathHoldWeeklyFreq: 5, hyperventWeeklyFreq: 7, durationSec: 26, wakeSleepState: '清醒期', autonomicColorTempNote: '本周屏气 5 次、过度换气 7 次，经 PEG 排气减压后夜间腹胀减轻', ecgHrBpm: 88, ecgQtMsVerbatim: 364, ecgQtcMsVerbatim: 442, ecgReportTextVerbatim: '【最近心电图报告原文】窦性心律，QT 364 ms，QTc 442 ms（报告提示：正常高值，建议半年定期随访；本台不列任何禁药清单）。', org: '示范大学附属儿科医院心内科', recorderRole: '赵爸爸' }
      ],
      trofinetideGiLogs: [
        { loggedOn: '2026-06-15', regimenNameVerbatim: '曲非奈肽口服溶液（Daybue 35–50 kg 体重档分步滴定初期）', weightTierDoseVerbatim: '经口分步起始滴定（伴每日 3.2 次稀便）', adherencePct: 88, dailyStoolCount: 3.2, stoolFormText: '每日 3–4 次稀便，伴吞气腹胀', bloatingAirSwallowNote: '胃肠偏敏感，医生指示慢步爬坡', weightKgSnapshot: 34.6, weightChange30dPct: -0.5, giManagementVerbatim: '主诊医生原话：分步调整给药速率并配合夜间 PEG 补充水分与电解质。', recorderRole: '赵爸爸' },
        { loggedOn: '2026-11-24', regimenNameVerbatim: '曲非奈肽口服溶液（35–50 kg 体重档稳定维持）', weightTierDoseVerbatim: '早晚随餐/经 PEG 管饲稳定维持', adherencePct: 94, dailyStoolCount: 1.2, stoolFormText: '每日 1–2 次软便，吞气腹胀缓解', bloatingAirSwallowNote: '胃肠耐受明显改善，夜间 PEG 管饲无反流', weightKgSnapshot: 36.4, weightChange30dPct: 0.6, giManagementVerbatim: '体重稳步增至 36.4 kg，排便规律无需额外止泻药。', recorderRole: '赵爸爸' }
      ],
      aacEyegazeLogs: [
        { observedOn: '2026-06-15', aacCommLevel: 2, commChannelText: '12 宫格红外眼动仪 AAC（舒适度/体位/情绪板）', dwellTimeSec: 1.1, validExpressionCount: 22, expressedIntentVerbatim: '眼动设备日志：连续停留点选「右侧腰累」「放慢速度」「听钢琴曲」共 22 次', expressionSourceRole: 'device', understoodState: 'yes', aacDeviceModelNote: '12 宫格高对比界面 · 轮椅定制支架固定' },
        { observedOn: '2026-11-24', aacCommLevel: 1, commChannelText: '12 宫格红外眼动仪 AAC（含疼痛部位与日常偏好）', dwellTimeSec: 0.9, validExpressionCount: 28, expressedIntentVerbatim: '患者本人自主通过眼动仪点选「支具勒肩膀」「喝温水」「看科普视频」共 28 次/天，几乎全部一次听懂', expressionSourceRole: 'patient', understoodState: 'yes', aacDeviceModelNote: 'Dwell Time 0.9 秒，配音朗读反馈清晰' }
      ],
      seizureVeegLogs: [
        { occurredOn: '2026-06-15', occurredTime: '22:40', seizureDescVerbatim: '入睡后约 1 小时全身僵硬伴四肢节律抽动约 75 秒，事后沉睡（家长原话，已拍监控录像）', seizureWeeklyFreq: 3.0, durationSec: 75, wakeSleepState: '睡眠期', videoCapturedFlag: true, veegBackgroundVerbatim: '【年度VEEG原文】弥漫性慢波背景（2.5–4 Hz），符合第 IV 期广泛皮层慢化背景。', veegDischargeVerbatim: '双侧额-中央-颞区多灶性棘慢波及全面性爆发。', aedContextVerbatim: '左乙拉西坦 + 拉莫三嗪双联早晚口服/PEG 给药，依从率 94%', aedAdherencePct: 94, recorderRole: '赵爸爸', org: '示范大学附属儿科医院脑电室' },
        { occurredOn: '2026-11-24', occurredTime: '23:10', seizureDescVerbatim: '睡眠中短暂强直抽动约 45 秒自行缓解（家长原话）', seizureWeeklyFreq: 1.5, durationSec: 45, wakeSleepState: '睡眠期', videoCapturedFlag: true, veegBackgroundVerbatim: '【秋季VEEG复查原文】背景慢化同前，睡眠期发作间期放电频度较 6 月减少约三成。', veegDischargeVerbatim: '未记录到持续状态或连续丛集发作。', aedContextVerbatim: '双联抗癫痫药依从率升至 97%', aedAdherencePct: 97, recorderRole: '赵爸爸', org: '示范大学附属儿科医院神经内科' }
      ],
      treatments: [
        {
          courseKind: 'spine_brace_ortho',
          title: '定制 TLSO 脊柱支具 + 轮椅侧托（Cobb 39°）',
          regimenOrGoalText: '小儿骨科医嘱：坐位正位全长脊柱 X 光 Cobb 角由 24°→31°→36° 增至 39°，每日佩戴 TLSO 矫形支具 8 小时并配轮椅胸腰侧托，3 个月后复查评估',
          modalityText: '坐位正位全长 X 光 + TLSO 支具',
          positionOrMethodText: '坐位正位 X 光（固定坐位可比组，不与仰卧位混连）',
          startDate: '2026-06-15',
          endDate: null,
          cobbAngleDegVerbatim: 39,
          braceWearHours: 8.0,
          observationNote: '佩戴时间由 6.5 升至 8.0 小时/天，皮肤垫护无压疮',
          statusText: '长期维持中',
          org: '示范大学附属儿科医院小儿骨科'
        },
        {
          courseKind: 'peg_nutrition_mode',
          title: '日间经口 + 夜间 PEG 胃造瘘泵注（950 kcal/天）',
          regimenOrGoalText: '临床营养与消化科医嘱：喂养状态由纯经口变更为「日间少量经口 + 夜间经皮内镜胃造瘘（PEG）肠内营养液匀速泵注 950 kcal/天」',
          modalityText: 'PEG 胃造瘘夜间泵注 + 经口补充',
          positionOrMethodText: '立位/折算身高可比组',
          startDate: '2026-06-15',
          endDate: null,
          feedingModeState: 'oral_plus_peg',
          pegCaloriesKcal: 950,
          observationNote: '体重从 34.6 kg 稳步增至 36.4 kg，BMI 15.7 kg/m²，无吸入性呛咳',
          statusText: '进行中',
          org: '示范大学附属儿科医院消化营养科'
        },
        {
          courseKind: 'trofinetide_course',
          title: '曲非奈肽维持 + 左乙拉西坦/拉莫三嗪双联',
          regimenOrGoalText: '神经内科 MDT 处方原文：曲非奈肽（35–50 kg 体重档）分步滴定耐受后稳定维持 + 左乙拉西坦/拉莫三嗪双联抗癫痫',
          modalityText: '经口 / PEG 造瘘管给药',
          positionOrMethodText: '给药前后温水冲管',
          startDate: '2026-06-15',
          endDate: null,
          observationNote: '排便由 3.2 次/天回稳至 1.2 次/天，癫痫 3.0→1.5 次/周',
          statusText: '长期维持中',
          org: '示范大学附属儿科医院神经内科'
        },
        {
          courseKind: 'aac_rehab_program',
          title: '12 宫格眼动仪 AAC + 站立架负重 PT（35 分钟/天）',
          regimenOrGoalText: '康复科医嘱：每日站立架辅助负重 35 分钟 + 每周 5 次关节活动度 PT 及 12 宫格眼动仪 AAC 词汇扩展',
          modalityText: '站立架 PT + 眼控 AAC + 关节 ROM',
          positionOrMethodText: '轮椅与站立架交替',
          startDate: '2026-06-15',
          endDate: null,
          assistedWalkMinDay: 35,
          observationNote: '12 宫格停留 0.9s，日有效表达 28 次',
          statusText: '进行中',
          org: '示范大学附属儿科医院康复科'
        }
      ],
      labs: buildSeries(DATES_B, PHASES_B, '示范大学附属儿科医院 / 赵爸爸代记', {
        HAND_STEREOTYPY_FUNCTION_GRADE: { vals: [3, 3, 3, 3, 3], refLow: 0, refHigh: 1, method: '手部刻板与目的功能离散分级', notes: ['3级 中线绞手95分钟/天', '3级 前臂托板辅助轻推按键', '3级 绞手90分钟/天', '3级 88分钟/天', '3级 稳定保留3-5次沟通大按键'] },
        HAND_STEREOTYPY_MIN_DAY: { vals: [95, 92, 90, 88, 85], refLow: 0, refHigh: 30, method: '家长清醒期手刻板累计估算' },
        PURPOSEFUL_HAND_GRASP_COUNT: { vals: [3, 3, 4, 4, 5], refLow: 10, refHigh: 30, method: '前臂托板辅助轻推大按键次数' },
        ELBOW_SPLINT_REHAB_MIN: { vals: [25, 25, 30, 30, 30], refLow: 20, refHigh: 60, method: '前臂托板/肘护具每日佩戴训练' },
        AUTONOMIC_BREATHING_SPELL_GRADE: { vals: [3, 3, 2, 2, 2], refLow: 0, refHigh: 1, method: '清醒期自主神经呼吸分级', notes: ['3级 过度换气11次/周+屏气8次/周', '3级 吞气腹胀明显', '2级 屏气6次/周', '2级 过度换气8次/周', '2级 屏气5次/周、过度换气7次/周'] },
        BREATH_HOLD_WEEKLY_FREQ: { vals: [8, 7, 6, 6, 5], refLow: 0, refHigh: 2, method: '呼吸轨清醒期屏气周汇总' },
        HYPERVENTILATION_WEEKLY_FREQ: { vals: [11, 10, 9, 8, 7], refLow: 0, refHigh: 2, method: '呼吸轨清醒期过度换气周汇总' },
        ECG_QTC_INTERVAL_MS: { vals: [432, 435, 438, 440, 442], refLow: 350, refHigh: 450, method: '12导联心电图报告QTc原值照抄', notes: ['432 ms 基线', '435 ms', '438 ms', '440 ms', '442 ms 正常高值半年随访'] },
        AAC_EYE_GAZE_COMM_GRADE: { vals: [2, 2, 1, 1, 1], refLow: 0, refHigh: 2, method: '眼动仪AAC沟通离散分级', notes: ['2级 12宫格稳定使用', '2级 Dwell Time 1.1秒', '1级 优化至1.0秒', '1级 25次/天自主表达', '1级 Dwell Time 0.9s，28次/天'] },
        EYE_GAZE_DWELL_TIME_SEC: { vals: [1.1, 1.0, 1.0, 0.9, 0.9], refLow: 0.8, refHigh: 1.5, method: '12宫格红外眼动仪Dwell Time' },
        AAC_VALID_EXPRESSIONS_DAY: { vals: [22, 23, 25, 26, 28], refLow: 10, refHigh: 30, method: '眼动仪设备日志+患者自主表达' },
        TROFINETIDE_ADHERENCE_PCT: { vals: [88, 90, 92, 93, 94], refLow: 90, refHigh: 100, method: '分步滴定至维持依从率' },
        DAILY_STOOL_FREQ: { vals: [3.2, 2.4, 1.8, 1.4, 1.2], refLow: 0.8, refHigh: 2.5, method: '排便事件日记（分步滴定耐受）' },
        WEIGHT_CHANGE_30D_PCT: { vals: [-0.5, 0.8, 1.1, 0.9, 0.6], refLow: -2.0, refHigh: 5.0, method: '近30天同秤清晨体重环比派生' },
        SEIZURE_WEEKLY_FREQ: { vals: [3.0, 2.5, 2.0, 1.8, 1.5], refLow: 0, refHigh: 0, method: '癫痫发作轨周频（与呼吸分轨）' },
        SEIZURE_MAX_DURATION_SEC: { vals: [75, 65, 55, 50, 45], refLow: 0, refHigh: 30, method: '监控录像计时（未超5分钟红旗）' },
        AED_ADHERENCE_PCT: { vals: [94, 95, 96, 97, 97], refLow: 90, refHigh: 100, method: '左乙拉西坦+拉莫三嗪给药台账' },
        SCOLIOSIS_COBB_ANGLE_DEG: { vals: [24, 31, 36, 38, 39], refLow: 0, refHigh: 25, method: '全长正位X光·坐位可比组（°）', notes: ['坐位24°既往对照', '坐位31°开始TLSO支具', '坐位36°', '坐位38°', '坐位39°骨科MDT复查'] },
        TLSO_BRACE_WEAR_HOURS: { vals: [6.5, 7.0, 7.5, 8.0, 8.0], refLow: 6.0, refHigh: 12.0, method: '家长每日支具佩戴计时' },
        SERUM_25OH_VITD: { vals: [26.4, 28.5, 31.2, 33.0, 34.2], refLow: 30.0, refHigh: 40.0, method: '血清25-OH维生素D检验' },
        WEIGHT_KG: { vals: [34.6, 35.0, 35.5, 36.0, 36.4], refLow: 36.0, refHigh: 48.0, method: '晨起空腹轮椅秤/抱秤差值' },
        HEIGHT_CM: { vals: [150.0, 150.8, 151.5, 152.0, 152.5], refLow: 150.0, refHigh: 164.0, method: '立位/双人辅助伸展身长可比组' },
        HEAD_CIRCUMFERENCE_CM: { vals: [50.2, 50.2, 50.3, 50.4, 50.4], refLow: 51.0, refHigh: 55.0, method: '同一软尺随访测量' },
        BMI_KGM2: { vals: [15.4, 15.4, 15.5, 15.6, 15.7], refLow: 15.5, refHigh: 20.0, method: '同日体重身高派生计算' },
        PEG_ENTERERAL_CALORIES_KCAL: { vals: [800, 850, 900, 950, 950], refLow: 800, refHigh: 1200, method: '夜间PEG胃造瘘泵注肠内热卡记录' },
        ASSISTED_WALK_MIN_DAY: { vals: [30, 30, 32, 34, 35], refLow: 20, refHigh: 60, method: '站立架负重与辅助支撑耐受计时' },
        NIGHT_CONTINUOUS_SLEEP_HOURS: { vals: [6.0, 6.2, 6.4, 6.6, 6.8], refLow: 7.5, refHigh: 10.0, method: '家长睡眠手记' },
        REHAB_WEEKLY_SESSIONS: { vals: [4, 4, 5, 5, 5], refLow: 3, refHigh: 6, method: '关节ROM物理治疗与眼控每周打卡' }
      }),
      milestones: [
        { code: 'headLift', state: 'got', date: '2012-10-15', note: '婴儿期能俯卧抬头，至今保留（家长原话）', recorder: '赵爸爸' },
        { code: 'roll', state: 'got', date: '2013-02-20', note: '能向两侧缓慢翻身（家长原话）', recorder: '赵爸爸' },
        { code: 'sit', state: 'got', date: '2013-06-10', note: '目前需轮椅胸腰侧托辅助坐姿（家长原话）', recorder: '赵爸爸' },
        { code: 'stand', state: 'lost', date: '2022-11-08', note: '8 岁前曾能扶栏杆站 2 分钟，后逐步丢失改为站立架负重', recorder: '赵爸爸' },
        { code: 'walk', state: 'lost', date: '2020-05-14', note: '5–6 岁时曾能宽基底辅助迈步，进入第 IV 期后丢失', recorder: '赵妈妈' },
        { code: 'grasp', state: 'lost', date: '2014-08-01', note: '2 岁退行期丢失抓握勺子能力，目前前臂托板下可推大按键', recorder: '赵妈妈' },
        { code: 'reach', state: 'got', date: '2015-03-10', note: '托板支撑下会朝大号沟通开关伸手触碰', recorder: '赵爸爸' },
        { code: 'gaze', state: 'got', date: '2014-09-12', note: 'Rett 凝视眼神沟通极其强烈清晰', recorder: '赵爸爸' },
        { code: 'aacSelect', state: 'got', date: '2021-04-18', note: '12 宫格红外眼动仪熟练自主交流（0.9 秒触发）', recorder: '赵爸爸' },
        { code: 'babble', state: 'got', date: '2013-04-05', note: '偶发情绪性发声（家长原话）', recorder: '赵妈妈' },
        { code: 'word', state: 'lost', date: '2014-07-19', note: '1 岁半曾会叫“爸爸”，退行后丢失', recorder: '赵妈妈' },
        { code: 'chewSwallow', state: 'got', date: '2014-01-10', note: '日间仍经口进食软食，夜间靠 PEG 胃造瘘补足热卡', recorder: '赵爸爸' }
      ],
      screens: [
        ['mecp2Gene', 'reviewed', '2014-03-11', 'MECP2 (Xq28) c.763C>T (p.Arg255*) de novo 已归档', '遗传中心原件'],
        ['ecgQtc', 'reviewed', '2026-11-24', 'QTc 442 ms（正常高值，半年定期复查）', '心内科原件'],
        ['veeg', 'reviewed', '2026-11-24', '弥漫性慢波伴多灶棘慢波，睡眠发作 1.5 次/周', '脑电室原件'],
        ['spineXray', 'reviewed', '2026-11-24', '坐位正位全长 X 光 Cobb 角 39°，TLSO 支具 8h/d', '小儿骨科原件'],
        ['boneVitd', 'reviewed', '2026-11-24', '25-OH-D 34.2 ng/mL，骨密度随访中', '检验科原件'],
        ['giNutrition', 'reviewed', '2026-11-24', '日间经口 + 夜间 PEG 950 kcal/天，体重 36.4 kg', '消化营养科'],
        ['aacEval', 'reviewed', '2026-11-24', '12 宫格眼动仪 Dwell Time 0.9s，日有效表达 28 次', '康复科AAC'],
        ['handRehab', 'reviewed', '2026-11-24', '前臂托板辅助推按大按键 3–5 次/天，ROM 维持', '康复科'],
        ['sleepResp', 'reviewed', '2026-09-12', '清醒期屏气 5 次/周、夜间连续睡眠 6.8h 分轨登记', '呼吸睡眠科'],
        ['hipDental', 'booked', '2026-12-18', '已预约年度骨科髋关节 X 光与口腔磨牙保护复查', '预约门诊']
      ],
      meds: [
        { name: '左乙拉西坦片 + 拉莫三嗪片（研粉/口服）', schedule: '按神经内科 MDT 处方早晚定时经口或经 PEG 管给药（前后温水冲管）', since: '2021-04-12', note: '仅针对共患癫痫轨；不与清醒期屏气混淆' },
        { name: '曲非奈肽口服溶液（Trofinetide / Daybue）', schedule: '每日 2 次随餐/PEG 给药（35–50 kg 体重档维持剂量，处方原话）', since: '2025-10-08', note: '初期分步滴定耐受后排便稳在 1.2 次/天' },
        { name: '骨化三醇 + 钙剂 + 维生素 D3', schedule: '每日按骨代谢与营养门诊医嘱口服/管饲', since: '2024-05-18', note: '配合脊柱侧弯与骨健康长期随访' }
      ],
      visitPrep: [
        { kind: 'question', content: '小婉坐位正位 Cobb 角从去年 36° 到了今年 39°，目前每天戴 TLSO 支具 8 小时，下一次 MDT 骨科需要同步约麻醉和肺功能评估吗？', sourceRef: '脊柱侧弯 Cobb 39° 联合评估', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'question', content: '她最近两次心电图 QTc 从 432 缓升到 442 ms，半年一次的心电图复查间隔合适吗？（注：工作台不列药单，现场请医生核对当前在服药表）', sourceRef: '心电图 QTc 随访', selectedForExport: true, addedOn: '2026-11-25' },
        { kind: 'checklist', content: '复诊必带：坐位全长脊柱 X 光片（24°→39° 历次原片）、11 月 QTc 442 ms 心电图原件、夜间 PEG 950 kcal/天营养泵记录、12 宫格眼动仪日志', sourceRef: '青少年期 MDT 资料袋', selectedForExport: true, addedOn: '2026-11-25' }
      ],
      feelings: [
        { kind: 'caregiver_fatigue', notedOn: '2026-09-14', topic: '看着脊柱角度一年年从 24 度长到 39 度，心里总是悬着', body: '虽然知道进入第四期脊柱侧弯很常见，每次去拍坐位 X 光等报告还是手心冒汗。好在把每次体位、支具佩戴小时数和 PEG 体重增重都记在台子里，和骨科主任沟通不用翻一摞散页纸了。', author: '赵爸爸', private: true },
        { kind: 'family', notedOn: '2026-11-24', topic: '她用 12 宫格眼动仪告诉我“支具勒肩膀”', body: '以前以为孩子烦躁是发脾气或者发作前兆，今天小婉自己用眼动仪点出“支具勒肩膀”，我们拆开一看果然肩带垫移位了。有非口语沟通记录真能帮大忙。', author: '赵爸爸', private: true }
      ],
      reports: [
        { reportKey: 'RPT-B-01', title: 'MECP2 (Xq28) 外显子 4 c.763C>T 无义突变基因报告', kind: '基因检测', reportedOn: '2014-03-11', sourceState: '原件已登记', keyFinding: 'MECP2 c.763C>T (p.Arg255*) 致病性无义变异（de novo）' },
        { reportKey: 'RPT-B-02', title: '坐位正位全长脊柱 X 光片及骨科支具随访单', kind: '脊柱全长X光', reportedOn: '2026-11-24', sourceState: '原件已登记', keyFinding: '坐位 Cobb 角 39°（2026-06 24°→31°→36°→39°），TLSO 支具 8h/d' },
        { reportKey: 'RPT-B-03', title: '12 导联心电图 QTc 复查与 PEG 夜间营养随访小结', kind: '心电图QTc', reportedOn: '2026-11-24', sourceState: '原件已登记', keyFinding: 'QTc 442 ms（正常高值半年随访）；夜间 PEG 950 kcal/天，体重 36.4 kg' }
      ],
      docs: [
        { name: '2014-03-11_MECP2_c763CT无义突变基因报告.pdf', docType: '基因原件', docDate: '2014-03-11', state: '已核对' },
        { name: '2026-11-24_坐位正位脊柱X光Cobb39度报告.pdf', docType: '影像原件', docDate: '2026-11-24', state: '已核对' },
        { name: '2026-11-24_心电图QTc442ms与PEG营养随访单.pdf', docType: '心电原件', docDate: '2026-11-24', state: '已核对' }
      ],
      hospitals: [
        { name: '示范大学附属儿科医院', dept: 'Rett 综合征 MDT（小儿神经内科 / 小儿骨科 / 消化营养 PEG 门诊 / 心内科 / 康复科）', contact: '青少年期多学科联合随访中心' }
      ],
      savedTrials: [
        { nctId: 'NCT05606614', recordId: 'CTGOV:NCT05606614', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT02738281', recordId: 'CTGOV:NCT02738281', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    }
  ]

  var exported = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    DEV_MILESTONES: DEV_MILESTONES,
    SCREEN_ITEMS: SCREEN_ITEMS,
    SCREEN_STATES: SCREEN_STATES,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }

  global.DEMO_DATA = exported
  global.RETT_DEMO = exported
})(typeof window !== 'undefined' ? window : globalThis)
