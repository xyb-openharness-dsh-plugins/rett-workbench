# 小蕾宝 RettPal · Rett 综合征（RTT）患者与照护者工作台

> 罕见病 R3 #72 · Issue #126 续建 ｜ `API_PREFIX = 'rett'` ｜ `PLUGIN_ID = 'rett-main'` ｜ `DB_FILE = 'rett_workbench.sqlite'`

Rett 综合征（Rett syndrome，RTT；OMIM #312750；《第二批罕见病目录》序号 72）患儿家长（代记主体）与成年患者照护者的本机优先工作台。品牌名称正式追认为**小蕾宝 RettPal**。坚持**家长代记视角（Caregiver-Proxy）**与**只记录事实、不替代医生判断**的三层信息边界（保留既有 G1 草案 `docs/BRIEF.md`、`docs/SPEC.md`、`docs/DIFF-MATRIX.md` 与 `prototypes/v0.1/` 原型精华），覆盖：

- **MECP2 基因 Xq28 突变与四期演进档案**：原样抄录 *MECP2*（Xq28）外显子位点、c.DNA/p.蛋白变异（如 `p.Thr158Met`、`p.Arg255*` 等）、亲代验证及医生病历记载的 Hagberg 四期演进描述（第 I 期早期停滞 → 第 II 期快速退行 → 第 III 期假稳定期 → 第 IV 期晚期运动功能退变），绝不按年龄自动推断分期或预测预后；
- **手部刻板搓手/绞手与目的性手功能保留两栏分列**：将「有目的性手部使用」（抓握餐具、拍按开关、肘部夹板辅助训练）与「手部刻板动作」（中线洗手式搓手、绞手、拍手、放口咬手及每日累计分钟数）分列追踪，不合成单一手功能总分；
- **清醒期屏气/过度换气与 QTc 心电监测**：将清醒期自主神经呼吸节律异常（屏气、过度换气、吞气腹胀、叹气样深呼吸）与癫痫发作严格分轨设表，绝不合并为「异常发作总数」；心电图随访原样抄录 QT/QTc 间期（ms）与报告结论原句，不生成禁药黑名单；
- **曲非奈肽（Trofinetide / Daybue）口服液/粉末剂型与腹泻/体重耐受**：照处方记录曲非奈肽按体重分档给药依从率，并置呈现每日排便次数、稀便/便秘性状、缓泻剂调整记录与近 30 天体重变化百分率，不给加减量或停药建议；
- **眼动仪 AAC 沟通与视线停留时长（Dwell Time）**：记录非口语「Rett 凝视」、低技术选择板及红外眼动仪 AAC 每日有效表达次数、目标视线停留秒数与表达意图原文，强制区分 `patient`（患者本人表达）/ `caregiver_proxy`（照护者转述）/ `device`（眼动设备记录）三类来源；
- **共患癫痫、脊柱侧弯 Cobb 角与胃造瘘（PEG）营养**：记录临床癫痫样发作与 V-EEG 脑电报告、绑定体位与测量方法可比组的脊柱全长正位 X 光 Cobb 角（°）与 TLSO 支具佩戴时长、25-OH 维生素 D，以及经皮内镜胃造瘘（PEG）夜间/日间肠内营养热卡与身高/体重/头围生长曲线。

本工作台的场景与医学背景来自**公开权威来源**：**0 访谈、0 医学核对**（如实声明，见 [USER-RESEARCH](docs/USER-RESEARCH.md) / [SOURCES-LEDGER](research/SOURCES-LEDGER.md)）。

初始化后先将 [项目设计提示词](docs/DESIGN-PROMPT.md) 交给当前Agent；它应展示实际路径并以已有用户/场景/流程素材对齐设计者、研究与取舍原则。癌种项目另有 [完整专用提示词](prompts/NEW-CANCER-WORKBENCH.md)。开发计划见 [DEV-PLAN](docs/DEV-PLAN.md)，需求见 [BRIEF](docs/BRIEF.md)，规格见 [SPEC](docs/SPEC.md)，数据模型见 [SCHEMA](docs/SCHEMA.md)，场景见 [SCENARIOS](docs/SCENARIOS.md)，差异化见 [DIFF-MATRIX](docs/DIFF-MATRIX.md)，任务见 [TASKS](docs/TASKS.md)，证据见 [MILESTONE-EVIDENCE](docs/MILESTONE-EVIDENCE.md)；先读 [AGENTS](AGENTS.md)。CLI输出交接与首问，实际对话由Agent接续。

## 疾病概要

Rett 综合征（Rett syndrome，RTT；OMIM 312750）是一种以发育倒退为主要特征的神经发育障碍，绝大多数报告见于女性。工作台顶栏「?」与首页可打开**整页疾病概要**，四段固定：定义 → 医学资料规范和指南情况 → 目前治疗全景概要 → 发展趋势；数据在 [`prototypes/v0.1/primer-data.js`](prototypes/v0.1/primer-data.js)，项目口径见 [DISEASE-PRIMER](docs/DISEASE-PRIMER.md)。

### 定义

典型过程：出生后约 6–18 个月发育大体符合月龄，随后出现已获得技能的部分或完全丧失（有目的的手部动作、已获得的语言），并出现手部刻板动作（绞手、挤压、拍手、轻叩、咬手、洗手式搓手等）与步态异常；部分患者伴头围增长减慢、呼吸节律异常（清醒期过度通气、屏气/呼吸暂停）、癫痫样发作、睡眠与胃肠问题、脊柱侧凸等。经典型多数与 Xq28 区域 *MECP2* 致病变异相关，少数非典型与 *CDKL5*、*FOXG1* 相关。分类编码：ICD-11 MMS **LD90.4**（旧 ICD-10 F84.2）。亚型写法：「经典型 RTT」与「非典型 RTT」。患病率约每 10,000 名活产女婴 1 例（Orphanet）。来源：Orphanet ORPHA:778（2021-01）、NINDS（2026-03-13 复核）、诊断标准 Neul 等 2010。

### 医学资料规范和指南情况

国内：已列入《第二批罕见病目录》（国卫医政发〔2023〕26 号）**序号 72**；《86 个罕见病病种诊疗指南（2025 年版）》收录 **第 72 章**（目录载起始页 423；**未取得原件，据二次来源**，页码待核）。另有中华医学会《Rett 综合征的临床实践指南》（中华医学遗传学杂志 2020;37(3):308-312，**未取得原件**，仅记录其存在与版本）。国际：Fu 等《Consensus guidelines on managing Rett syndrome across the lifespan》（BMJ Paediatr Open 2020;4(1):e000717）、IRSF《Comprehensive Care Guidelines》（2024-05）、NCBI GeneReviews《MECP2 Disorders》（2019-09-19 修订）。分类编码据 ICD-11 MMS v2026-01（**未取得 WHO 原件，据编码镜像页与 Orphanet 交叉**）。来源逐条见 [SOURCES-LEDGER](research/SOURCES-LEDGER.md)。

### 目前治疗全景概要

按**受累器官与照护维度**分组，只列**手段类别**（不写药名、剂量、疗程、疗效排序）：神经系统相关（抗癫痫药物类别、饮食类干预类别、神经调控类手段类别、睡眠相关药物类别）；呼吸与自主神经（观察与记录为主，文献中提到存在对症药物类别）；胃肠与营养（喂养方式调整、管饲通路、胃肠对症药物、营养支持）；骨骼运动与康复（物理/作业/言语/水疗/音乐治疗、辅具与体位管理、骨科手术作为手段类别存在）；沟通与行为支持（AAC、结构化环境与行为支持、心理与家庭支持）；心脏与共病随访（心电图等随访监测）；针对核心症状的药物治疗（已有监管机构批准的药物**作为一个类别存在**，名称与批件见发展趋势段）；遗传咨询（独立服务类别）。**以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。**

### 发展趋势

只写**已发生的事实**：2023-03-10 美国 FDA 批准 trofinetide（Daybue）口服溶液用于 Rett 综合征（FDA 新闻稿）；2025-12-11 同一成分**粉末剂型**获批（FDA OOPD 记录）；2025-07-10 国家卫生健康委办公厅印发《86 个罕见病病种诊疗指南（2025 年版）》，RTT 为第 72 章；2023-09-18《第二批罕见病目录》公布（国卫医政发〔2023〕26 号），RTT 列序号 72；ICD-11 MMS 现行版本收录 **LD90.4**。在研登记以 ClinicalTrials.gov 检索入口为准（本台**未做数量快照**，不报条数）。上述为已发生事实的记录，不含展望、推荐或优劣判断。

## 开发顺序

先共创SPEC和候选数据关系，再交付HTML交互工作台；由用户确认对应版本/模块后，复核SCHEMA/API并实现生产功能。确认记录见docs/PROTOTYPE-REVIEW.md；模型不依赖前端Tab/流程。模板骨架不是业务已确认。

## 当前能力

- 一个 DSH 工作台注册、认证的健康接口、版本展示与标准/大字切换。
- 已明确选择布局：business-first。business-first 使用 customFrame；模板不创建会话或复制聊天。需要 AI 协助时按官方合同接入原生 conversation 和会话管理。
- **HTML 交互原型 v0.1（G1/G2 遗产完整保留）**：[`prototypes/v0.1/index.html`](prototypes/v0.1/index.html) 5 个页签（癫痫与呼吸事件 / 手功能与康复训练 / 营养与生长脊柱 / 用药与复诊准备 / 疾病概要）、两套演示档案 A/B、指标卡 3D 翻面、一图秀、整页疾病概要、全局设置（主题/大字/减少动效）。
- **生产级工作台架构（M3–M7 续建落地，见 [DEV-PLAN](docs/DEV-PLAN.md)）**：25 张 SQLite 表（0 主观判断列）、9 大指标分组共 28 项指标（含 `HAND_STEREOTYPY_FUNCTION_GRADE`、`AUTONOMIC_BREATHING_SPELL_GRADE`、`AAC_EYE_GAZE_COMM_GRADE` 3 项离散散点 `chartMode: 'dots'`），内置双患儿家长代记 Demo 画像：**林小蕾**（3 岁 8 个月 · `MECP2 c.473C>T (p.Thr158Met)` · II→III 期过渡 · 曲非奈肽起始与眼动仪 AAC 建立）与 **赵小婉**（14 岁 6 个月 · `MECP2 c.763C>T (p.Arg255*)` · IV 期长期随访 · 共患癫痫、脊柱侧弯 Cobb 39° 与夜间胃造瘘 PEG 营养补充）。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 node:sqlite 版本条件。宿主 peers 的范围仅是模板基线，请与目标 Desktop 实际依赖核对。

```bash
npm install
npm run check
npm test
npm run pack:check
npm pack
```

`npm run check` 只保证"能装"（语法 + 装包合同），第一天就该是绿的。`npm run audit` 管"还是不是家族里的一员"：版本三处一致、`lib/layout.js` 面板参数单一来源、检查链完整、文档与密钥卫生，**只看代码与文件，不看文档自述**。新项目刚生成时 audit 必然有 fail，那是待办清单；交付/发布前必须清零，存在 fail 不得发布（`npm run release:check` 一次跑完两者）。

跑的时间点：**每次改完**跑 `check`；**G2 原型确认后、写业务代码前**先跑一次 `audit`（这时缺的多是 `lib/layout.js`、`VERSION` 这类结构，越早补越便宜）；**交付/装机前**必须跑 `release:check`；**发布或投稿前**把 `npm run audit --json` 的 `xx/xx 通过 · N 失败 · M 待人工` 抄进 `docs/RELEASE.md` 的「家族一致性」一行。`✗` 是结构缺口（补齐，或在 `docs/DEV-REQUIREMENTS-<日期>.md` 写明偏离理由并由用户确认），`!` 是需人工判断的项（逐条给「已人工确认 / 确实没有」）。

`npm install` 可能按 npm 策略解析 peer；勿为消警告重复打包宿主 runtime。客户端本身是单文件；引入 TS/组件库后需添加构建步骤并保留单文件导出。

本地安装入口以当前 Desktop/CLI 帮助为准。安装后按 [docs/06-VALIDATION-AND-RELEASE.md](docs/06-VALIDATION-AND-RELEASE.md) 与官方自测完成真实 UI 验收，并填写 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。静态检查不代表已加载。

Logo 来源与使用限制见 assets/README.md。许可证、作者、仓库/发布策略由本项目维护者确认后填写；模板默认为 private/UNLICENSED。

感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。

初始化来源记录见 `.dsh-wb-starter.json`。更新社区脚手架不会覆盖本项目；需要升级时先用相同确认配置在临时目录生成，再审阅差异。CLI 用法见 [docs/CLI-GIT.md](docs/CLI-GIT.md)。

## HTML先行与数据演进

业务开发前先交付HTML交互工作台原型、实际预览并由用户确认版本/hash和范围。数据设计先区分领域事实、流程状态和页面读模型，走查前端/流程变化、兼容与迁移；原型对象不直接作为表。见[规范](docs/14-HTML-AND-DATA-CONTRACT.md)。
