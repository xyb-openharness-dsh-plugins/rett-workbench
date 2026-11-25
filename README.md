# Rett 综合征患者与照护者工作台

Rett 综合征（RTT）患者与照护者的本机优先工作台：MECP2 基因型-表型档案、癫痫发作与呼吸事件、手功能与康复训练、营养与脊柱侧弯随访、就诊准备

**当前阶段（2026-11-25）**：已交付 M0–M2 —— 调研文档、G1 草案、**单文件可交互 HTML 原型** [`prototypes/v0.1/index.html`](prototypes/v0.1/index.html)。**G1 / G2 / G3 三道闸口均 ☐ 未签**，因此**尚未实现真实业务**（按规范，原型未确认不写业务实现）。
本工作台的场景与文案来自**公开来源**：**0 访谈、0 医学核对**（如实声明，见 [USER-RESEARCH](docs/USER-RESEARCH.md) / [SOURCES-LEDGER](research/SOURCES-LEDGER.md)）。品牌名「小蕾宝 RettPal」为**占位名，待追认**。

初始化后先将 [项目设计提示词](docs/DESIGN-PROMPT.md) 交给当前Agent；它应展示实际路径并以已有用户/场景/流程素材对齐设计者、研究与取舍原则。癌种项目另有 [完整专用提示词](prompts/NEW-CANCER-WORKBENCH.md)。需求见 [BRIEF](docs/BRIEF.md)，规格见 [SPEC](docs/SPEC.md)，场景见 [SCENARIOS](docs/SCENARIOS.md)，差异化见 [DIFF-MATRIX](docs/DIFF-MATRIX.md)，任务见 [TASKS](docs/TASKS.md)，证据见 [MILESTONE-EVIDENCE](docs/MILESTONE-EVIDENCE.md)；先读 [AGENTS](AGENTS.md)。CLI输出交接与首问，实际对话由Agent接续。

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
- **HTML 交互原型 v0.1（演示态，G2 未签）**：5 个页签（癫痫与呼吸事件 / 手功能与康复训练 / 营养与生长脊柱 / 用药与复诊准备 / 疾病概要）、两套演示档案 A/B、指标卡 3D 翻面、一图秀、整页疾病概要、全局设置（主题/大字/减少动效）。**全部数据为虚构演示**（`prototypes/v0.1/demo-data.js`），不接数据库、不发网络请求。
- 无业务数据库、无真实患者数据、无真实密钥；所有业务页按确认 spec 逐项实现（**待 G2 签认**）。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 node:sqlite 版本条件。宿主 peers 的范围仅是模板基线，请与目标 Desktop 实际依赖核对。

```bash
npm install
npm run check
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
