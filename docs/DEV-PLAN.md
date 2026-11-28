# DEV-PLAN · 小蕾宝 RettPal（Rett 综合征 R3 #72 家长代记工作台 · Issue #126 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级本机优先工作台全量落地
> **上游继承**：完整保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[USER-RESEARCH.md](./USER-RESEARCH.md)、[SCENARIOS.md](./SCENARIOS.md)、[DIFF-MATRIX.md](./DIFF-MATRIX.md)、[SPEC.md](./SPEC.md)、[SCHEMA.md](./SCHEMA.md)）、[research/PRIMER-DRAFT.md](../research/PRIMER-DRAFT.md)、[research/SOURCES-LEDGER.md](../research/SOURCES-LEDGER.md) 与 `prototypes/v0.1/` 原型精华（D1 癫痫发作与清醒期呼吸事件严格分轨不合并计数、D2 有目的性手功能与手部搓手/绞手刻板动作两栏独立记录不合成手功能总分、D3 非口语眼控 AAC 与视线停留表达区分「患者表达/照护者转述/设备记录」来源、D4 脊柱侧弯 Cobb 角与测量体位绑定跨方法不连线、D5 排便事件与胃造瘘喂养状态及曲非奈肽腹泻耐受联动、D6 四期演进只照抄医嘱来源不按年龄自动推断、D7 心电图 QTc 只抄报告原文不生成药物黑名单、疾病概要四段同源与 0 访谈诚实口径）。
> **生产基线**：对齐 `cdkl5-workbench` / `vte-workbench` 架构（25 张 SQLite 表 · 0 主观判断列 · 9 大指标分组共 28 项指标 ≥22 项 · 3 项 `chartMode: 'dots'` 离散散点 · 双患儿家长代记 Demo 画像 **林小蕾** 与 **赵小婉** · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'rett'` | `/api/rett/*` 全部后端 API 路由与 `/rett` 静态界面前缀 |
| `PLUGIN_ID` | `'rett-main'` | DSH 插件注册主 ID（`dsh/index.js`、`cordis.patch.yml`、`lib/identity.js` 同源） |
| `DB_FILE` | `'rett_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.RETT_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小蕾宝 RettPal** | 原占位名正式追认升级，面向 Rett 综合征患儿家长代记与长期随访照护主体 |
| 指南与目录锚点 | 罕见病 R3 #72 · Rett 综合征 | 《第二批罕见病目录》序号 72（国卫医政发〔2023〕26 号）；《86 个罕见病病种诊疗指南（2025 年版）》第 72 章（目录载起始页 423）；RettSearch 2010 修订诊断标准；IRSF 2024 综合照护指南 |

### 家长代记视角（Caregiver-Proxy）与三层信息边界（继承 `docs/SPEC.md` & `DIFF-MATRIX.md` D1–D7）

1. **代记主体（Caregiver-Proxy）**：Rett 综合征患儿因发育倒退、目的性手用与口语丧失无法自主操作界面，由主要照护家长（如林妈妈、赵爸爸）联合康复治疗师/成年期照护者代记日常事件、用药耐受、眼动沟通与专科复查报告原文，且代记人变更保留留痕（D6）。
2. **严格坚守三层信息边界（只做第 ① 层客观事实记录与第 ② 层公开资料整理，零第 ③ 层主观临床判断）**：
   - **MECP2 基因 Xq28 突变与四期演进档案（D6）**：仅原样抄录基因检测报告原文（`MECP2` Xq28 外显子位点、c.DNA/p.蛋白变异如 `p.Thr158Met`、`p.Arg168*`、`p.Arg255*`、`p.Arg270*` 或大片段缺失，以及非典型 `CDKL5`/`FOXG1` 鉴别结果、亲代验证状态）与临床病历记载的 Hagberg 四期演进描述（第 I 期早期发育停滞 → 第 II 期快速退行期 → 第 III 期假稳定期/平台期 → 第 IV 期晚期运动功能退变）；**严禁系统按年龄自动推断分期或预测基因型预后严重度**。
   - **手部刻板搓手/绞手与目的性手功能保留两栏分列（D2）**：将「有目的性手部使用」（抓握勺子、触碰开关、拍按沟通板，配合肘部护具/约束辅具训练）与「手部刻板动作」（中线洗手式搓手、绞手、拍手、放口咬手及每日累计时长）严格拆为两栏独立记录；**严禁加权合并为单一「手功能评分」或输出「手功能恶化/好转」结论**。
   - **清醒期屏气/过度换气与 QTc 心电监测（D1 / D7）**：将清醒期自主神经呼吸节律紊乱（过度换气、屏气/呼吸暂停、吞气致腹胀、叹气样深呼吸、末梢发凉发绀）与癫痫发作分轨设表，**任何页面与导出绝不合并为「异常发作总数」**；心电图随访仅原样抄录检查日期、机构、心率、QT/QTc 间期（ms，对照临床常规 450 ms 参考线展示事实）及报告结论原句，**不生成禁用药物清单或心脏风险分级**。
   - **曲非奈肽（Trofinetide / Daybue）口服液/粉末剂型与腹泻/体重耐受**：照处方原样记录曲非奈肽按体重分档给药（早晚随餐或经胃造瘘管饲）的服药依从率，并置呈现每日排便次数、稀便/水样便耐受观察、渗透性缓泻剂停减记录及每月体重变化百分率，**严禁系统给出停药、减量或止泻处方建议**。
   - **眼动仪 AAC 沟通与视线停留时长（D3）**：记录非口语「Rett 凝视（Rett gaze）」、低技术选择板及红外眼动仪（Eye-Gaze AAC）每日有效沟通次数、目标色块视线停留时长（Dwell Time，毫秒/秒）、表达意图原文，并强制标注三值来源（`patient` 患者本人表达 / `caregiver_proxy` 照护者转述 / `device` 眼动设备记录），**不折算语言智商或沟通能力评分**。
   - **共患癫痫、脊柱侧弯 Cobb 角与胃造瘘（PEG）营养（D4 / D5）**：① **共患癫痫与 V-EEG**：记录局灶性/全面强直-阵挛/失神样发作原话、持续秒数、清醒/睡眠状态、视频脑电图（V-EEG）背景慢化与棘慢波指数及抗癫痫药（左乙拉西坦、丙戊酸钠、拉莫三嗪等）依从率；② **脊柱侧弯 Cobb 角与骨密度**：绑定测量方法与体位（站立位 vs 坐位/仰卧位正位全长 X 光）记录 Cobb 角（°）、TLSO 矫形支具每日佩戴小时数、骨密度 Z-score 与 25-OH 维生素 D（跨体位/跨方法拆组不连线）；③ **胃造瘘（PEG）与生长营养**：把排便记为事件、喂养方式（经口进食 / 增稠 / 经皮内镜胃造瘘 PEG 管饲）记为带变更史的状态，追踪身高/卧位身长、体重、BMI 与每日管饲营养液热卡。

---

## 2. 9 大指标分组与 28 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（3D 翻面卡）与一图秀（多指标时间轴）共享同一份 `METRIC_GROUPS`（9 组）与 `METRIC_DEFS`（28 项 ≥22 项，含 3 项强制 `chartMode: 'dots'` 离散散点指标）：

| 组别 Key | 组名 | 包含指标 Key（共 28 项，含 3 项 `chartMode: 'dots'`） | 临床与家长代记说明 |
|---|---|---|---|
| `1. hand_stereotypy_func` | 1. 手部刻板动作与目的性手功能（Hand Stereotypy & Purposeful Use） | `HAND_STEREOTYPY_FUNCTION_GRADE` (级 0–4, **`dots`**, dec:0)、`HAND_STEREOTYPY_MIN_DAY` (分钟/天, curve, dec:0)、`PURPOSEFUL_HAND_GRASP_COUNT` (次/天, curve, dec:0)、`ELBOW_SPLINT_REHAB_MIN` (分钟/天, curve, dec:0) | 家长代记手功能保留与刻板动作观察分级（散点）、每日搓手/绞手累计时长、有目的抓握/拍按次数及肘部夹板辅助手部训练时长 |
| `2. breathing_qtc_autonomic` | 2. 清醒期呼吸节律异常与 QTc 心电监测（Awake Breathing & QTc ECG） | `AUTONOMIC_BREATHING_SPELL_GRADE` (级 0–4, **`dots`**, dec:0)、`BREATH_HOLD_WEEKLY_FREQ` (次/周, curve, dec:0)、`HYPERVENTILATION_WEEKLY_FREQ` (次/周, curve, dec:0)、`ECG_QTC_INTERVAL_MS` (ms, curve, dec:0) | 清醒期自主神经呼吸节律观察分级（散点）、每周屏气发作次数、每周过度换气/吞气次数及心电图 QTc 间期（ms，报告原值抄录） |
| `3. aac_eyegaze_comm` | 3. 眼动仪 AAC 沟通与视线停留（Eye-Gaze AAC & Dwell Time） | `AAC_EYE_GAZE_COMM_GRADE` (级 0–4, **`dots`**, dec:0)、`EYE_GAZE_DWELL_TIME_SEC` (秒, curve, dec:1)、`AAC_VALID_EXPRESSIONS_DAY` (次/天, curve, dec:0) | 非口语眼神与眼动仪 AAC 沟通参与分级（散点）、目标注视/视线停留触发时长（秒）及每日被理解的有效表达次数 |
| `4. trofinetide_gi_tol` | 4. 曲非奈肽口服液依从与腹泻/体重耐受（Trofinetide & GI Tolerance） | `TROFINETIDE_ADHERENCE_PCT` (%, curve, dec:1)、`DAILY_STOOL_FREQ` (次/天, curve, dec:1)、`WEIGHT_CHANGE_30D_PCT` (%, curve, dec:1) | 曲非奈肽（Trofinetide）按处方给药依从率、每日排便次数（兼顾便秘期与服药期腹泻监测）及近 30 天体重变化百分率 |
| `5. seizure_veeg_aeds` | 5. 共患癫痫发作与 V-EEG 脑电随访（Comorbid Seizures & V-EEG） | `SEIZURE_WEEKLY_FREQ` (次/周, curve, dec:0)、`SEIZURE_MAX_DURATION_SEC` (秒, curve, dec:0)、`AED_ADHERENCE_PCT` (%, curve, dec:1) | 每周临床癫痫样发作次数（与呼吸事件严格分轨）、单次最长持续秒数及抗癫痫药物处方依从率 |
| `6. spine_cobb_bone` | 6. 脊柱侧弯 Cobb 角与骨代谢随访（Scoliosis Cobb Angle & Bone） | `SCOLIOSIS_COBB_ANGLE_DEG` (°, curve, dec:0)、`TLSO_BRACE_WEAR_HOURS` (小时/天, curve, dec:1)、`SERUM_25OH_VITD` (ng/mL, curve, dec:1) | 脊柱全长正位 X 光 Cobb 角（绑定体位可比组）、矫形支具每日佩戴时长及血清 25-OH 维生素 D 水平（IRSF 参考区间 30–40 ng/mL） |
| `7. peg_growth_nutrition` | 7. 胃造瘘（PEG）喂养与生长发育营养（Gastrostomy PEG & Growth） | `WEIGHT_KG` (kg, curve, dec:1)、`HEIGHT_CM` (cm, curve, dec:1)、`HEAD_CIRCUMFERENCE_CM` (cm, curve, dec:1)、`BMI_KGM2` (kg/m², curve, dec:1)、`PEG_ENTERERAL_CALORIES_KCAL` (kcal/天, curve, dec:0) | 体重、身高（卧位身长与立位身高分可比组）、头围、派生 BMI 及每日胃造瘘/肠内营养补充总热卡 |
| `8. motor_stage_mobility` | 8. 四期运动能力与坐站步行耐受（Four-Stage Mobility & Sitting） | `ASSISTED_WALK_MIN_DAY` (分钟/天, curve, dec:0) | 每日辅助步行/站立架负重训练耐受分钟数（配合病历记载的 I–IV 期运动状态对照，系统不自动判期） |
| `9. sleep_rehab_caregiver` | 9. 睡眠节律、康复打卡与照护者负荷（Sleep, Rehab & Caregiver QoL） | `NIGHT_CONTINUOUS_SLEEP_HOURS` (小时/夜, curve, dec:1)、`REHAB_WEEKLY_SESSIONS` (次/周, curve, dec:0) | 患儿夜间连续睡眠时长（伴夜醒笑闹/磨牙手记）与每周 PT/OT/水疗/眼控康复训练打卡总次数 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标定义（只画圆点不连折线）**：
> 1. `HAND_STEREOTYPY_FUNCTION_GRADE`（手部刻板动作与目的性手功能分级，0–4 级）：
>    - `0` 级：可自主抓握与持物进食，未见明显中线搓手/绞手刻板动作
>    - `1` 级：保留部分自主抓握（可抓握勺柄或大按键），偶发轻度搓手/拍手（<30 分钟/天）
>    - `2` 级：需辅助或佩戴单侧肘部夹板方可完成够取/拍按开关，清醒期频繁洗手式搓手/绞手（30–90 分钟/天）
>    - `3` 级：有目的抓握基本丧失，仅保留在辅助下短暂触碰沟通板，清醒期持续中线绞手/放口咬手（>90 分钟/天）
>    - `4` 级：完全丧失目的性手部动作，清醒期几乎全程刻板搓手/绞手伴手部皮肤胼胝或唾液浸渍，需双手护理防护
> 2. `AUTONOMIC_BREATHING_SPELL_GRADE`（清醒期自主神经呼吸节律异常分级，0–4 级）：
>    - `0` 级：清醒期与睡眠期呼吸平稳，无过度换气、屏气或吞气表现
>    - `1` 级：偶在情绪兴奋或餐前出现短暂叹气样深呼吸或轻度换气增快（每周 ≤3 次，无唇周发绀）
>    - `2` 级：每周数次典型清醒期过度换气与屏气交替（单次屏气 15–30 秒），伴双手足末梢发凉或轻度吞气腹胀
>    - `3` 级：每日多次清醒期屏气（单次 30–45 秒）或剧烈过度换气，伴面色转红/唇周轻度青紫及明显吞气腹胀，自行恢复后疲乏
>    - `4` 级：高频密集清醒期屏气/瓦尔萨尔瓦样呼吸暂停（>45 秒）伴明显发绀、呆视或自主神经冷汗发作，易与癫痫发作混淆，需重点录像区分
> 3. `AAC_EYE_GAZE_COMM_GRADE`（眼动仪 AAC 与非口语眼神沟通分级，0–4 级）：
>    - `0` 级：可配合单字/短音及清晰指认完成日常双向表达
>    - `1` 级：无口语，但可通过强烈眼神凝视（Rett gaze）稳定在二选一/四选一图片选择板上完成需求指认，停留 <1.0 秒即可确认
>    - `2` 级：熟练使用红外眼动仪 AAC 或双宫格/四宫格眼控板表达饮食、绘本与情绪偏好，视线停留触发时长 1.0–1.5 秒，多数表达可被家人理解
>    - `3` 级：处于眼动仪 AAC 试用与校准阶段，仅能在低干扰环境下对高对比度大色块完成视线停留（1.5–2.5 秒），部分意图需照护者转述确认
>    - `4` 级：受频繁发作、重度疲乏或环境干扰影响，当日仅能通过注视人脸、眨眼或哭闹情绪表达基本不适，眼控设备暂难完成有效驻留触发

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格对齐生产基线 25 表范式、`docs/SCHEMA.md` 四条契约与 `scripts/check-schema-words.mjs` 门禁：
- **列名红线提醒**：SQLite 全表严禁出现独立 `grade`（可用 `*_level`、`*_tier` 或复合前缀列，严禁裸 `grade`）、`diagnosis`、`risk_level`、`activity_score`、`stage` / `staging`（分期列统一命名为 `hagberg_phase_verbatim` 或 `clinical_phase_verbatim`）、`line_of_treatment`、`efficacy`、`response_status`、`mrd`、`relapse_score`、`severity_grade`、`day_index`、`prognosis` 等列名；前端与种子代码严禁出现 `diagnosis:`、`riskLevel:`、`risk_level:`、`severity:`、`severityLevel:`、`judgment:`、`conclusion:`、`verdict:` 属性字面量（防止触发 `check-wording.mjs`）。
- **冻结账本**：`schema/0001_initial.sql` 与 `schema/schema.sql` 保持逐字节一致，并将其 SHA-256 精确写入 `schema/freeze-contract.md`。

### 25 张表清单

1. **一、档案与页面目录（4 张）**
   - `subjects` — 患儿档案主表（`profile_key`, `name`, `age_years`, `meta`, `headline`, `anchor_date`, `anchor_label`, `action_plan`, `dash_keys`, `created_on`, `is_demo`）
   - `section_titles` — 看板与各业务分栏标题配置表
   - `metric_defs` — 28 项指标定义目录表（含 `chart_mode` `'curve'` / `'dots'`）
   - `metric_group_titles` — 9 大指标分组目录表
2. **二、核心客观观测与检验/测量数值序列（1 张）**
   - `lab_results` — 统一指标观测值历史表（关联 `metric_defs`，含 `measured_on`, `care_phase`, `value`, `value_text`, `unit`, `ref_low`, `ref_high`, `method`, `org`, `ver`, `superseded_by`）
3. **三、Rett 综合征家长代记专属临床实体（7 张）**
   - `mecp2_genetic_profiles` — `MECP2`（Xq28）基因突变与医生记录四期演进档案表（`specimen_date`, `gene_symbol`, `exon_region`, `cdna_change_verbatim`, `protein_change_verbatim`, `variant_class_verbatim`, `parental_origin_note`, `hagberg_phase_verbatim`, `phase_source_verbatim`, `phase_stated_on`, `caregiver_proxy_text`, `report_org`, `report_ref`）
   - `hand_stereotypy_logs` — 手部刻板搓手/绞手与目的性手功能保留两栏分列记录表（`observed_on`, `purposeful_use_level`, `purposeful_scene_text`, `stereotypy_types_text`, `stereotypy_minutes_day`, `elbow_splint_minutes`, `skin_protection_note`, `assessed_by_role`, `recorder_role`）
   - `awake_breathing_qtc_logs` — 清醒期屏气/过度换气事件与心电图 QTc 随访表（`recorded_on`, `record_kind` 取 `awake_breathing` / `ecg_qtc`、`breathing_subtype_text` 如屏气/过度换气/吞气/叹气样呼吸、`duration_sec`, `wake_sleep_state`, `autonomic_color_temp_note`, `ecg_hr_bpm`, `ecg_qt_ms_verbatim`, `ecg_qtc_ms_verbatim`, `ecg_report_text_verbatim`, `org`, `recorder_role`）
   - `trofinetide_gi_logs` — 曲非奈肽（Trofinetide）口服液/粉末剂型给药与腹泻/便秘/体重耐受表（`logged_on`, `regimen_name_verbatim`, `weight_tier_dose_verbatim`, `adherence_pct`, `daily_stool_count`, `stool_form_text`, `bloating_air_swallow_note`, `weight_kg_snapshot`, `gi_management_verbatim`, `recorder_role`）
   - `aac_eyegaze_logs` — 眼动仪 AAC 沟通与非口语视线停留记录表（`observed_on`, `comm_channel_text` 取眼动仪 AAC / 低技术选择板 / Rett 凝视指向 / 开关按键、`dwell_time_sec`, `valid_expression_count`, `expressed_intent_verbatim`, `expression_source_role` 必填 `patient` / `caregiver_proxy` / `device`、`understood_state`, `aac_device_model_note`）
   - `seizure_veeg_logs` — 共患癫痫发作与视频脑电图（V-EEG）分轨记录表（`occurred_on`, `occurred_time`, `seizure_desc_verbatim`, `duration_sec`, `wake_sleep_state`, `video_captured_flag`, `veeg_background_verbatim`, `veeg_discharge_verbatim`, `aed_context_verbatim`, `recorder_role`）
   - `scoliosis_peg_rehab_logs` — 脊柱侧弯 Cobb 角、胃造瘘（PEG）喂养状态变更与康复课程历程表（同步一图秀干预泳道：`course_kind`, `title`, `regimen_or_goal_text`, `modality_text`, `position_or_method_text`, `start_date`, `end_date`, `cobb_angle_deg_verbatim`, `brace_wear_hours`, `feeding_mode_state`, `peg_calories_kcal`, `observation_note`, `status_text`, `org`）
4. **四、私密感受、复诊准备与临床试验（4 张）**
   - `feelings_logs` — 家长每日照护感受与夜间压力私密记录表（`is_private` 默认 `1`，看板/复诊导出/AI 上下文三出口强制通过 `filterPublicRecords()` 隔离）
   - `visit_prep_items` — 复诊准备清单表（癫痫/呼吸分轨计数核对、待问医生问题、携带基因/X光/心电图材料核对）
   - `trials_matches` — Rett 综合征临床试验登记字段客观核对表（`matched_count` / `checked_count` / `unknown_count` 计数，展示层仅称「登记字段符合度」并附 `n / m 项对得上` 分母行，硬性不符直接归入不满足组）
   - `viewpoints` — 临床指南与科普观点卡片表（NHC 2025 指南第 72 章、RettSearch 2010 标准、Fu 等 2020 全生命周期共识、IRSF 2024 综合照护指南、GeneReviews MECP2 Disorders）
5. **五、资料档案、用药、医院与导入闭环（9 张）**
   - `reports` — 复诊前近三个月一页整理报告与专科检查单摘要表
   - `hospitals` — 罕见病/儿童神经/小儿骨科/消化营养/心内/康复就诊机构台账表
   - `documents` — 本地 `MECP2` 基因检测单、脊柱全长 X 光报告、V-EEG/心电图 QTc 报告与眼控 AAC 评估文件索引表
   - `meds` — 照处方原话抄录的在服药物与营养补充台账表（曲非奈肽、抗癫痫药、维生素 D3、渗透性缓泻剂等）
   - `profile_facts` — 患儿结构化基线事实键值表
   - `import_batches` — 文档解析导入批次表
   - `import_candidates` — 解析候选事实表
   - `import_conflicts` — 导入冲突待家长核对表
   - `app_setting` — 应用设置表（主题风格、字号三档、减少动效、当前激活档案 `profile_key`）

---

## 4. 双患儿家长代记 Demo 画像规格（`林小蕾` · `赵小婉`）

两套演示档案均在页面显著标注「虚构演示数据」，继承并深化 `prototypes/v0.1/demo-data.js` 的 A/B 档案对比结构，切换档案整站看板、9 组指标卡、一图秀、分轨事件、眼控沟通与复诊一页全量联动不串档：

| 维度 | 画像 A（`profile-a`）：**林小蕾**（幼儿期快速退行后假稳定期起始 · 曲非奈肽起始与眼动仪 AAC 建立） | 画像 B（`profile-b`）：**赵小婉**（青少年期第 IV 期长期随访 · 共患癫痫/脊柱侧弯 Cobb 39°/夜间胃造瘘 PEG 补充） |
|---|---|---|
| **患儿与代记人** | 女，**3 岁 8 个月**（14 个月起出现手部技能与单字退行，2 岁 11 个月基因确诊，随访 9 个月）；**林妈妈代记** | 女，**14 岁 6 个月**（2 岁半确诊经典型 RTT，随访 12 年，父母与康复照护团队联合照护）；**赵爸爸代记** |
| **MECP2 基因 Xq28 突变与四期演进** | `MECP2`（Xq28）外显子 4 错义突变 **`c.473C>T (p.Thr158Met)`**（甲基结合域 MBD 热点致病变异，双亲验证未见，新生变异 *de novo*）；医生病历记录原文：**第 II 期（快速退行期）向第 III 期（假稳定期）过渡**（照抄门诊病历，系统不自动判期） | `MECP2`（Xq28）外显子 4 无义突变 **`c.763C>T (p.Arg255*)`**（转录抑制域 TRD 截短致病变异，*de novo*）；医生病历记录原文：**第 IV 期 · 晚期运动功能退变**（照抄年度联合门诊病历） |
| **手部刻板搓手/绞手与目的性手功能** | `HAND_STEREOTYPY_FUNCTION_GRADE` **3 → 2 级**；清醒期中线洗手式搓手与放口咬手 **110 → 65 分钟/天**；佩戴软质单侧肘部夹板训练（**25 → 40 分钟/天**）后，每日有目的拍按大号声光开关/抓握辅食勺柄恢复至 **6 → 14 次/天** | `HAND_STEREOTYPY_FUNCTION_GRADE` **3 级稳定**；清醒期持续中线绞手与挤压搓手 **85–95 分钟/天**；在定制前臂托板与肘部护具辅助下（**30 分钟/天**），保留每日 **3–5 次**主动轻推桌面沟通大按键 |
| **清醒期屏气/过度换气与 QTc 心电监测** | `AUTONOMIC_BREATHING_SPELL_GRADE` **2 → 1 级**；晨起或兴奋时清醒期屏气 **5 → 2 次/周**（单次 18–25 秒，面色微红后自行恢复）、轻度过度换气 **4 → 2 次/周**；心电图随访 QTc **`412 → 418 → 422 ms`**（均 <450 ms 参考线，报告结论原句照抄） | `AUTONOMIC_BREATHING_SPELL_GRADE` **3 → 2 级**；餐前或探视人多时清醒期过度换气 **11 → 7 次/周**、屏气伴末梢发凉与吞气腹胀 **8 → 5 次/周**（单次 25–35 秒）；年度与半年心电图 QTc **`432 → 438 → 442 ms`**（报告提示正常高值随访，原句照抄，不生成禁药建议） |
| **曲非奈肽（Trofinetide）口服液与腹泻/体重耐受** | 3 个月前起始曲非奈肽（Daybue 口服溶液，按 12–20 kg 体重档处方早晚随餐给药），依从率 **`92% → 96%`**；起始第 2 周排便由便秘（0.4 次/天）升至稀便 **`2.8 次/天`**，经主治医生停用原渗透性缓泻剂并调整膳食纤维后回稳至 **`1.5 次/天`**；近 30 天体重变化 **`-0.8% → +1.6%`**（体重 **12.4 → 13.1 kg**） | 既往曾试用曲非奈肽口服溶液（按 35–50 kg 体重档），初期依从率 **`88% → 94%`**，因腹泻（排便 **`3.2 次/天`**）与吞气腹胀由医生分步滴定剂量后耐受回稳至排便 **`1.2 次/天`**；近 30 天体重变化 **`+0.6%`**（体重 **34.6 → 36.4 kg**） |
| **眼动仪 AAC 沟通与视线停留时长** | `AAC_EYE_GAZE_COMM_GRADE` **3 → 2 级**；由二选一实物/图片凝视板升级至红外眼动仪 AAC 四宫格绘本与饮食页面，视线停留（Dwell Time）触发阈值由 **`2.2 秒` 优化至 `1.3 秒`**；每日有效表达 **`5 → 16 次/天`**（区分 `patient` 凝视点选酸奶/儿歌 vs `caregiver_proxy` 林妈妈转述） | `AAC_EYE_GAZE_COMM_GRADE` **2 → 1 级**；长期熟练使用 12 宫格红外眼动仪 AAC（含疼痛部位、体位调整、音乐与情绪词汇），视线停留时长稳定在 **`0.9–1.1 秒`**；每日有效表达 **`22–28 次/天`**（`device` 设备日志与 `patient` 自主表达分栏归档） |
| **共患癫痫、脊柱侧弯 Cobb 角与胃造瘘（PEG）营养** | **癫痫/V-EEG**：偶发清醒期呆视与局灶性抽动（**`1.5 → 0.5 次/周`**，最长 45→20 秒，左乙拉西坦口服溶液依从率 **98%**，与屏气严格分轨）；**脊柱/骨代谢**：仰卧位全长 X 光 Cobb 角 **`10° → 12°`**（无需支具，0 小时/天），25-OH-D **`22.0 → 31.5 ng/mL`**；**营养/生长**：经口稠粥软食进食（无 PEG，0 kcal 管饲），卧位身长 **92.0 → 94.5 cm**、头围 **46.2 → 46.5 cm**、BMI **14.6 → 14.7 kg/m²** | **癫痫/V-EEG**：共患局灶性及夜间强直-阵挛发作（**`3.0 → 1.5 次/周`**，最长 75→45 秒，左乙拉西坦+拉莫三嗪双联依从率 **97%**）；**脊柱/骨代谢**：坐位正位全长 X 光 Cobb 角 **`24° → 31° → 36° → 39°`**，每日佩戴定制 TLSO 脊柱支具 **`6.5 → 8.0 小时/天`**，25-OH-D **`26.4 → 34.2 ng/mL`**；**胃造瘘/营养**：状态为「日间经口进食 + 夜间经皮内镜胃造瘘（PEG）泵注补充 **800 → 950 kcal/天**」，立位/折算身高 **150.0 → 152.5 cm**、头围 **50.4 cm**、BMI **15.4 → 15.7 kg/m²** |
| **四期运动、睡眠与下次复诊** | 每日扶站与辅助迈步训练 **25 → 40 分钟/天**；夜间连续睡眠 **6.5 → 7.8 小时/夜**，每周 OT/PT/眼控训练 **4 次/周**；下次复诊：儿童神经内科 + 临床营养随访门诊（复核曲非奈肽体重耐受与 V-EEG） | 轮椅坐姿定位与每日站立架辅助负重 **30 → 35 分钟/天**；夜间连续睡眠 **6.0 → 6.8 小时/夜**，每周关节活动度 PT + 眼控沟通训练 **5 次/周**；下次复诊：儿童神经内科 + 小儿骨科 + 胃造瘘营养 MDT 联合门诊（复核 Cobb 39° 手术/支具评估与 QTc） |

---

## 5. M3–M7 实施与验收里程碑

1. **M3（Schema & Seed 冻结）**：落地 `schema/0001_initial.sql`、`schema/schema.sql`（25 张表，0 主观判读列）与 `schema/freeze-contract.md`（SHA-256 精确一致）；完成 `lib/db.mjs` 自动迁移与双患儿家长代记种子（**林小蕾**、**赵小婉**）注入。
2. **M4（后端路由与宿主插件契约）**：完成 `lib/identity.js`、`lib/layout.js`（`businessWidth: 0.65`, `customFrame: true`）、`dsh/index.js` 与 `dsh/server.js`（`API_PREFIX = 'rett'`, `PLUGIN_ID = 'rett-main'`, `DB_FILE = 'rett_workbench.sqlite'`）、`lib/privacy.mjs` 三出口私密隔离，彻底清零任何底本病种残留。
3. **M5（前端单页工作台与双面卡片/一图秀）**：构建 `src/client.js` → `lib/client.js` 与 `public/`（看板、9 大指标分组 28 项 3D 翻面指标卡、一图秀多泳道 + 3 项 `dots` 离散散点 + `padR >= 168` 防裁切、MECP2 基因与四期档案、手部刻板动作与目的性手用两栏台账、清醒期呼吸与癫痫分轨日志 + QTc 随访、曲非奈肽与腹泻/体重耐受、眼动仪 AAC 与视线停留记录、脊柱 Cobb 角可比组与胃造瘘 PEG 营养、临床试验字段核对、复诊一页整理与四段同源疾病概要），同时完整保留 `prototypes/v0.1/` 原型遗产与 `primer-data.js` 链接断言通过。
4. **M6（全量单测与静态门禁）**：完整迁移并适配 `test/*.test.mjs`，确保 `npm test`（**16/16 PASS**）与 `npm run check`（**25/25 PASS**，首两项为 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 未定义 CSS 类 ≤2）全绿。
5. **M7（高保真视觉实渲验收）**：适配并运行 `scripts/capture-shots.mjs`，生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png`（0 控制台报错），由 Auditor 使用 `read_file` 肉眼逐张审阅排版与标签完整性。
