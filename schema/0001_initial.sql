/* Rett 综合征（RTT · 罕见病 R3 #72 · 小蕾宝 RettPal）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患儿家长/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * Rett 综合征（RTT）数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、推算类或入选资格类列名；
 *   B. MECP2 (Xq28) 基因变异、Hagberg 四期照抄原话（不自动推算）、癫痫发作与清醒期呼吸事件严格分轨（绝不合并总分）；
 *   C. 手部刻板搓手/绞手与有目的性手功能两栏分列，心电图 QTc 只抄报告原值（不生成禁药清单）；
 *   D. 9 大分组 28 项核心指标（含 HAND_STEREOTYPY_FUNCTION_GRADE / AUTONOMIC_BREATHING_SPELL_GRADE / AAC_EYE_GAZE_COMM_GRADE 离散散点）仅存客观测量值与自带参考区间；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 3岁8个月女 · MECP2 p.Thr158Met · 曲非奈肽+眼动仪AAC · 林妈妈代记）
  headline      TEXT,            -- 看板顶部家长代记客观事实摘要
  anchor_date   TEXT,            -- 基因确诊或多学科随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「MECP2 基因确诊与曲非奈肽/AAC 随访起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 IRSF 2024 / NHC 2025 / GeneReviews 监测条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 基因确诊基线 / 曲非奈肽第4周 / 第3个月复查 / 最近联合门诊
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 家长代记手记 / 眼动仪日志 / 12导联心电图 / 全长脊柱X光（绑定体位） / 门诊称重
  org           TEXT,            -- 儿童神经/骨科/心内/康复机构或「家长代记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、Rett 综合征家长代记专属临床实体（7） ---------- */

/* 1. MECP2 (Xq28) 基因检测档案与医生记录四期演进原话照录 */
CREATE TABLE IF NOT EXISTS mecp2_genetic_profiles (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date            TEXT,            -- 基因检测/临床建档报告日期
  gene_symbol              TEXT NOT NULL,   -- MECP2（或非典型鉴别基因 CDKL5 / FOXG1 原话）
  exon_region              TEXT,            -- 如 Xq28 外显子 4
  cdna_change_verbatim     TEXT NOT NULL,   -- 如 c.473C>T / c.763C>T 原话照录
  protein_change_verbatim  TEXT,            -- 如 p.Thr158Met / p.Arg255* 原话照录
  variant_class_verbatim   TEXT NOT NULL,   -- 错义/无义/移码/大片段缺失及结构域（MBD/TRD）原话
  parental_origin_note     TEXT,            -- 亲代外周血 Sanger 验证与遗传咨询原话（de novo 等）
  hagberg_phase_verbatim   TEXT,            -- 医生记录的四期演进描述原话（第 I/II/III/IV 期，系统绝不自动推断）
  phase_source_verbatim    TEXT,            -- 四期出处（病历原文 / 医生告知 / 家长转述）
  phase_stated_on          TEXT,            -- 医生记载该四期描述的日期
  caregiver_proxy_text     TEXT,            -- 代记家长/照护交接关系原话
  report_org               TEXT,
  report_ref               TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER,
  created_on               TEXT
);

/* 2. 手部刻板搓手/绞手与有目的性手功能两栏分列记录（绝不合成总分） */
CREATE TABLE IF NOT EXISTS hand_stereotypy_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on              TEXT NOT NULL,
  purposeful_use_level     INTEGER,         -- 手部刻板与目的功能离散观察分级（0–4 节点）
  purposeful_grasp_count   INTEGER,         -- 每日有目的性抓握/拍按沟通开关次数（次/天）
  purposeful_scene_text    TEXT,            -- 有目的手用具体场景原话（如 扶握勺柄/拍大号声光开关）
  stereotypy_types_text    TEXT,            -- 刻板动作形态原话（如 中线洗手式搓手/绞手/拍手/放口咬手）
  stereotypy_minutes_day   REAL,            -- 每日刻板动作累计估算（分钟/天）
  elbow_splint_minutes     REAL,            -- 佩戴单侧软质肘部夹板辅助训练时长（分钟/天）
  skin_protection_note     TEXT,            -- 手部皮肤护理/胼胝或唾液浸渍观察原话
  assessed_by_role         TEXT,            -- 观察来源（家长观察 / 作业治疗师 / 病历原文）
  recorder_role            TEXT,            -- 代记人（林妈妈 / 赵爸爸）
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 3. 清醒期屏气/过度换气自主神经呼吸轨与心电图 QTc 随访日志（与癫痫发作严格分轨，绝不生成禁药清单） */
CREATE TABLE IF NOT EXISTS awake_breathing_qtc_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  recorded_on                TEXT NOT NULL,
  record_kind                TEXT NOT NULL,   -- awake_breathing / ecg_qtc
  breathing_spell_level      INTEGER,         -- 清醒期自主神经呼吸节律分级（0–4 离散节点）
  breathing_subtype_text     TEXT,            -- 家长描述类型（屏气 / 过度换气 / 吞气腹胀 / 叹气样深呼吸）
  breath_hold_weekly_freq    REAL,            -- 每周屏气发作次数（次/周）
  hypervent_weekly_freq      REAL,            -- 每周过度换气/吞气次数（次/周）
  duration_sec               INTEGER,         -- 单次持续秒数（秒）
  wake_sleep_state           TEXT,            -- 清醒期 / 刚醒时（RTT 呼吸异常特征性发生在清醒期）
  autonomic_color_temp_note  TEXT,            -- 面色转红/唇周微绀/手足末梢发凉等自主神经观察原话
  ecg_hr_bpm                 INTEGER,         -- 心电图心率（bpm）
  ecg_qt_ms_verbatim         REAL,            -- 报告抄录 QT 间期（ms）
  ecg_qtc_ms_verbatim        REAL,            -- 报告抄录 QTc 间期（ms）
  ecg_report_text_verbatim   TEXT,            -- 心电图报告结论原句照录（绝不生成药物避用清单）
  org                        TEXT,
  recorder_role              TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER
);

/* 4. 曲非奈肽（Trofinetide）口服液/粉末剂型给药与腹泻/排便/体重耐受日志 */
CREATE TABLE IF NOT EXISTS trofinetide_gi_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                  TEXT NOT NULL,
  regimen_name_verbatim      TEXT,            -- 如 曲非奈肽口服溶液（Daybue，按体重档处方原话）
  weight_tier_dose_verbatim  TEXT,            -- 处方体重分档与服药途径原话（经口随餐 / 经PEG管饲）
  adherence_pct              REAL,            -- 处方给药依从率（%）
  daily_stool_count          REAL,            -- 每日排便次数（次/天）
  stool_form_text            TEXT,            -- 排便性状家长原话（如 成形软便 / 稀便 / 水样便 / 干硬便）
  bloating_air_swallow_note  TEXT,            -- 吞气腹胀、反流或恶心呕吐耐受原话
  weight_kg_snapshot         REAL,            -- 同期清晨体重快照（kg）
  weight_change_30d_pct      REAL,            -- 近 30 天体重变化百分率（%）
  gi_management_verbatim     TEXT,            -- 主诊医生关于缓泻剂停减或膳食调整原话（本台不给建议）
  recorder_role              TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER
);

/* 5. 眼动仪 AAC 非口语沟通与视线停留时长日志（强制区分患者本人/照护者转述/设备记录三值来源） */
CREATE TABLE IF NOT EXISTS aac_eyegaze_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on                TEXT NOT NULL,
  aac_comm_level             INTEGER,         -- 眼动仪 AAC 沟通参与分级（0–4 离散节点）
  comm_channel_text          TEXT NOT NULL,   -- 眼动仪 AAC / 低技术图片选择板 / Rett 凝视指向 / 大按键开关
  dwell_time_sec             REAL,            -- 目标视线停留触发时长 Dwell Time（秒）
  valid_expression_count     INTEGER,         -- 当日被理解的有效非口语表达次数（次/天）
  expressed_intent_verbatim  TEXT NOT NULL,   -- 具体表达内容与场景原话（如 点选「酸奶」「听儿歌」「膝盖痛」）
  expression_source_role     TEXT NOT NULL,   -- patient（患者本人表达） / caregiver_proxy（照护者转述） / device（眼动设备日志）
  understood_state           TEXT,            -- yes / partial / no（这次是否被家人理解）
  aac_device_model_note      TEXT,            -- 眼动设备型号/宫格数/光线与坐姿校准条件备注
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER
);

/* 6. 共患癫痫发作与视频脑电图（V-EEG）分轨日志（绝不与清醒期呼吸事件相加） */
CREATE TABLE IF NOT EXISTS seizure_veeg_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  occurred_on                TEXT NOT NULL,
  occurred_time              TEXT,            -- 发生时刻（如 21:05）
  seizure_desc_verbatim      TEXT NOT NULL,   -- 家长原话描述（不预设医学分型下拉）
  seizure_weekly_freq        REAL,            -- 该周癫痫样发作次数（次/周）
  duration_sec               INTEGER,         -- 单次持续秒数（秒）
  wake_sleep_state           TEXT,            -- 清醒期 / 睡眠期 / 刚醒时
  video_captured_flag        INTEGER DEFAULT 0, -- 0=未录像 / 1=已拍视频供复诊核对
  veeg_background_verbatim   TEXT,            -- V-EEG 背景活动原话照录
  veeg_discharge_verbatim    TEXT,            -- V-EEG 发作间期/发作期放电原话照录
  aed_context_verbatim       TEXT,            -- 同期抗癫痫药物在服与依从率备注
  aed_adherence_pct          REAL,            -- 抗癫痫药处方依从率（%）
  recorder_role              TEXT,
  org                        TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER
);

/* 7. 脊柱侧弯 Cobb 角（绑定体位可比组）、胃造瘘 PEG 喂养状态变更与康复课程历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS scoliosis_peg_rehab_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind                TEXT NOT NULL,   -- trofinetide_course / aac_rehab_program / spine_brace_ortho / peg_nutrition_mode / aed_regimen / other
  title                      TEXT NOT NULL,   -- 简短标签（用于一图秀泳道）
  regimen_or_goal_text       TEXT,            -- 医嘱/康复方案原话或变更原因
  modality_text              TEXT,            -- 方法（如 全长正位X光 Cobb / TLSO支具 / PEG管饲 / PT/OT/水疗）
  position_or_method_text    TEXT,            -- 体位可比组（站立位 / 坐位 / 仰卧位；卧位身长 / 立位身高）
  start_date                 TEXT NOT NULL,
  end_date                   TEXT,            -- NULL 表示进行中
  cobb_angle_deg_verbatim    REAL,            -- 报告抄录 Cobb 角（°）
  brace_wear_hours           REAL,            -- 每日矫形支具佩戴小时数（小时/天）
  feeding_mode_state         TEXT,            -- oral（经口） / thickened（增稠） / oral_plus_peg（日间经口+夜间PEG） / peg_only（纯PEG）
  peg_calories_kcal          REAL,            -- 每日 PEG 肠内营养补充热卡（kcal/天，纯经口记 0）
  assisted_walk_min_day      REAL,            -- 每日辅助步行/站立架负重训练分钟数（分钟/天）
  observation_note           TEXT,
  status_text                TEXT,            -- 进行中 / 已完成 / 长期维持中
  org                        TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / caregiver_fatigue / gi_worry / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长（林妈妈 / 赵爸爸）
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 基因检测 / 心电图QTc / 脊柱全长X光 / 视频脑电图VEEG / 胃造瘘营养
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_mecp2_genetic_profile ON mecp2_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_hand_stereotypy_profile ON hand_stereotypy_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_awake_breathing_qtc_profile ON awake_breathing_qtc_logs(profile_key, recorded_on);
CREATE INDEX IF NOT EXISTS idx_trofinetide_gi_profile ON trofinetide_gi_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_aac_eyegaze_profile ON aac_eyegaze_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_seizure_veeg_profile ON seizure_veeg_logs(profile_key, occurred_on);
CREATE INDEX IF NOT EXISTS idx_scoliosis_peg_rehab_profile ON scoliosis_peg_rehab_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
