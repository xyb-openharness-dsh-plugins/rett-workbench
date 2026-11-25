# 来源账本（S 编号 → 标题 / 机构 / URL / 取得日期 / 是否原件）

> 用途：本仓所有医学与用户研究结论的**唯一引用出处**。`docs/USER-RESEARCH.md`、`docs/BRIEF.md`、
> `docs/SCENARIOS.md`、`docs/DIFF-MATRIX.md`、`research/PRIMER-DRAFT.md` 只写 S 编号，不重复贴 URL。
>
> 三条记账规则（与 `docs/36-DISEASE-PRIMER.md` §2.4、`docs/21-RESEARCH-PLAYBOOK.md` §3 一致）：
> 1. **原件 = 我实际打开读到了正文**（HTML 正文、PDF 正文、登记库接口返回的结构化结果都算）。只看到检索摘要、只看到目录页、下载中断、只看到别处的引用，一律写「未取得原件」。
> 2. **自采快照算一手**：直接从 ClinicalTrials.gov 拉下来的检索结果记 `原件（自采快照）`，并写明检索式与检索日期。
> 3. 页码只写**能核对到的**；核对不到写「页码待核」，**不许编**。
>
> 采集日期统一为 **2026-11-25**（本机时区 Asia/Shanghai），除单条另注。

## 0. 分级口径

| 层 | 含义 | 本仓用法 |
|---|---|---|
| L1 官方目录 / 指南 | 国家卫健委目录与诊疗指南、WHO 分类、FDA/EMA 监管文件 | 只用于**范围参照**：病种名、目录编号、指南版本、批件日期。**不复制条文、不转述临床处置** |
| L2 综述 / 同行评议研究 | Orphanet 病种综述、GeneReviews 类综述、患者/照护者研究 | 用于事实陈述与需求证据（照护者关切、负担） |
| L3 病友组织公开材料 | IRSF / RSRT / RSE / 国内 RSCRI 的公开页 | 用于组织与资源线索；组织自述**不等于核验** |
| L4 媒体 / 患者叙述 | 人民网等报道 | 只作线索，不作流行病学或机制依据 |
| L5 论坛线索 | 病友群、贴吧、社媒匿名贴 | **本轮未取得**（见 §3），不作任何比例推断 |

## 1. 账本

| S | 标题 / 文件 | 机构或作者 | URL | 取得日期 | 是否原件 | 层 | 本台用途 | 局限 |
|---|---|---|---|---|---|---|---|---|
| S01 | 《第一批罕见病目录》公布通知（国卫医发〔2018〕10 号，2018-05-11，121 种） | 国家卫生健康委等 5 部门 | https://www.nhc.gov.cn/wjw/c100175/201806/049e945e6c8044c5b4cb6b4aa19ad98e.shtml | 2026-11-25 | **未取得原件**（页面返回 HTTP 412，只见检索返回的正文片段） | L1 | 只用于说明国内目录体系沿革；**本台不以它作为 RTT 依据** | 未逐条核对全 121 条；RTT 是否在该批未做逐条断言 |
| S02 | 《第二批罕见病目录》公布通知（国卫医政发〔2023〕26 号，2023-09-18，86 种；**Rett 综合征序号 72**） | 国家卫生健康委、科技部、工信部、国家药监局、国家中医药局、中央军委后勤保障部 | https://www.gov.cn/zhengce/zhengceku/202309/content_6905273.htm | 2026-11-25 | **原件**（通知正文与发文信息已读） | L1 | 病种范围参照：目录名 + 序号 72 | 目录 86 条清单本身是附件，见 S03 交叉核对 |
| S03 | 国家卫生健康委员会公报 2023 年第 9 期（含第二批目录序号 1–86 全表） | 国家卫生健康委 | https://www.nhc.gov.cn/bgt/c100264/202311/1b4c8ebd22a54b2180d63e8edb3f73fb/files/1733795787562_85421.pdf | 2026-11-25 | **未取得原件**（仅检索返回的 PDF 文本片段） | L1 | 与 S02 交叉核对「72 = Rett 综合征 / Rett syndrome」 | 只读到 51–86 段落，1–50 未逐条看 |
| S04 | 《罕见病诊疗指南（2019 年版）》印发通知（国卫办医函〔2019〕198 号，2019-02-27，覆盖第一批 121 种） | 国家卫生健康委办公厅 | https://www.nhc.gov.cn/yzygj/c100068/201902/073540e8f83b4a54a28684d23e2ae2f5.shtml | 2026-11-25 | 通知正文**已见**；**指南 PDF 未取得原件** | L1 | 国内指南体系沿革（2019 → 2025）的事实陈述 | 未核对指南正文；不据此断言 RTT 是否单列章节 |
| S05 | 《86 个罕见病病种诊疗指南（2025 年版）》（2025-07-10 印发；**Rett 综合征为第 72 章，起始页 423**，下一章起始页 428） | 国家卫生健康委办公厅 | https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf | 2026-11-25 | **未取得原件**（两次下载均中断，SSL/连接过早结束；仅见目录页片段） | L1 | 现行国内 RTT 章节的**存在性、章号、起始页** | 正文未逐页核对 → 引用正文要点时一律标「据 S06 二次转录」 |
| S06 | 「Rett 综合征」章节转录页（原发布 2026-01-26，页面更新 2026-11-18；自述原始指南扫描件共 5 张） | hjbxywy.com（罕见病寻医问药站） | https://hjbxywy.com/articles/393.html | 2026-11-25 | **原件（二次转录，非官方）** | L2 | 第 72 章的要点（四期分型、表 72-1 诊断标准、治疗**类别**、参考文献表、国内未批准表述） | 转录站自述「整理自公开资料」；**不得当作官方原文页码依据**；与官方 PDF 一致性未核 |
| S07 | 《Rett 综合征的临床实践指南》，中华医学遗传学杂志 2020;37(3):308-312 | 中华医学会医学遗传学分会遗传病临床实践指南撰写组（关荣伟、李秋炎等） | https://cs.medjournals.cn/article/doi/full/10.3760/cma.j.cn511374-20250122-00050 （引文出处页） | 2026-11-25 | **未取得原件**（期刊全文付费墙） | L1 | 仅记「存在 + 版本 + 期卷页」 | 未见正文；不得引用其中条款 |
| S08 | Consensus guidelines on managing Rett syndrome across the lifespan. BMJ Paediatr Open 2020;4(1):e000717（doi:10.1136/bmjpo-2020-000717） | Fu C, Armstrong D, Marsh E, 等（含 IRSF / RSRT 代表） | https://europepmc.org/articles/PMC7488790 | 2026-11-25 | **原件**（OA；元数据 + 摘要已读，正文未逐页） | L2 | 「跨生命周期照护议题清单」这一事实的存在性 | 未逐条读条款；不转述其建议 |
| S09 | Rett syndrome: revised diagnostic criteria and nomenclature. Ann Neurol 2010;68(6):944-950（doi:10.1002/ana.22124） | Neul JL, Kaufmann WE, Glaze DG, 等 | https://pubmed.ncbi.nlm.nih.gov/20687286/ | 2026-11-25 | **未取得原件**（只见摘要片段与多处二次引用） | L2 | 诊断标准版本年份（2010 修订版） | 未读全文；条款细节不引用 |
| S10 | Orphanet 病种页「Rett syndrome」ORPHA:778（页面自述 Last update: January 2021） | Orphanet（专家复核：Bahi-Buisson / Brunklaus / Nabbout，EpiCARE） | https://www.orpha.net/en/disease/detail/778 | 2026-11-25 | **原件**（页面全文已提取） | L2 | 概述定义、患病率（约 1/10,000 活产女婴）、MECP2 变异比例、管理原则概述、QT 间期注意点的存在性 | 2021-01 版；其后欧美监管状态已变化（见 S13/S14） |
| S11 | NINDS 病种页「Rett Syndrome」（页面自述 Last reviewed on March 13, 2026） | 美国国立神经疾病与卒中研究所（NINDS/NIH） | https://www.ninds.nih.gov/health-information/disorders/rett-syndrome | 2026-11-25 | **原件**（页面全文已提取；直连 403，经抓取工具取回） | L1 | 公众解释口径、共病与随访关注点的事实陈述、2023 年 FDA 批准表述 | 美国政府站点，口径为美国；不引申到中国可及性 |
| S12 | Novel Drug Approvals for 2023（表格第 10 行：Daybue / trofinetide，**2023-03-10**，To treat Rett syndrome） | 美国食品药品监督管理局（FDA） | https://www.fda.gov/drugs/new-drugs-fda-cders-new-molecular-entities-and-new-therapeutic-biological-products/novel-drug-approvals-2023 | 2026-11-25 | **原件**（页面表格已读） | L1 | 监管批件事实（日期 + 适应症原文短语） | 表格只给一句适应症；完整标签见 FDA 标签 PDF（未逐页读） |
| S13 | EMA 药品页「Daybu」（trofinetide） | 欧洲药品管理局（EMA） | https://www.ema.europa.eu/en/medicines/human/EPAR/daybu | 2026-11-25 | **原件**（页面正文已读，但**两次抓取内容不一致**：一次显示「Opinion under re-examination / 2026-02-26 建议拒绝」，另一次显示「Authorised / 20 August 2026」） | L1 | 欧盟监管状态时间线 | **状态冲突未消解**，须人工点开复核（见 §3 G-05） |
| S14 | CHMP Summary of opinion (initial authorisation) · Daybu（**2026-06-25**，复审后正面意见；适应症：≥5 岁神经行为症状） | EMA / CHMP | https://www.ema.europa.eu/en/documents/smop-initial/chmp-summary-positive-opinion-daybu_en.pdf | 2026-11-25 | **原件**（PDF 正文片段已读） | L1 | 复审结论与适应症人群范围 | 摘要页，非完整评估报告 |
| S15 | 新闻稿「European Commission Approves DAYBU® … in the European Union」（2026-08-24） | Acadia Pharmaceuticals（企业公告） | https://acadia.com/en-us/media/news-releases/european-commission-approves-daybu-trofinetide-as-the-first-and-only-treatment-for-neurobehavioral-symptoms-of-rett-syndrome-in-the-european-union | 2026-11-25 | **原件（二次来源：企业公告）** | L3 | 与 S13/S14 交叉核对 EC 批准日期与地域范围（27 国 + 冰岛/列支敦士登/挪威） | 企业自述；「first and only」等表述属宣传口径，不作事实引用 |
| S16 | ClinicalTrials.gov API v2 检索快照（condition = "Rett syndrome"；2026-11-25） | ClinicalTrials.gov（美国 NLM） | https://clinicaltrials.gov/api/v2/studies?query.cond=Rett%20syndrome&countTotal=true&pageSize=1 | 2026-11-25 | **原件（自采快照）** | L1 | 在研登记规模与阶段分布：总计 **101** 条；干预性 **67**；I 期 **8** / II 期 **27** / III 期 **18** | 计数为「历史累计登记」口径，不等于在研或在招；同一试验多中心不重复计 |
| S17 | 登记记录 NCT06856759「Single-Dose AAV-MECP2 Safety/Tolerability and Efficacy in Rett Syndrome」（EARLY_PHASE1；start 2025-01-14；计划入组 8；ACTIVE_NOT_RECRUITING；申办：广州市妇女儿童医疗中心） | ClinicalTrials.gov | https://clinicaltrials.gov/study/NCT06856759 | 2026-11-25 | **原件（自采快照）** | L1 | 中国境内登记实例（研究者发起） | 只读登记字段，未读方案全文；不推断疗效 |
| S18 | Top caregiver concerns in Rett syndrome and related disorders: data from the US natural history study. J Neurodev Disord 2023;15(1):33（doi:10.1186/s11689-023-09502-z） | Neul JL, Benke TA, Marsh ED, 等（n=925 照护者） | https://europepmc.org/articles/PMC10571464 | 2026-11-25 | **原件**（OA；摘要 + 元数据已读，结果表未逐页读） | L2 | **家长最关切前五**（经典型）：有效沟通、癫痫、行走/平衡、手部使用缺失、便秘 | 美国自然史队列；**不可直接外推中国**；排序随年龄/严重度/变异位点变化 |
| S19 | Burden of illness in Rett syndrome: initial evaluation of a disorder-specific caregiver survey. Orphanet J Rare Dis 2024;19(1):296（doi:10.1186/s13023-024-03313-8） | Kaufmann WE, Percy AK, Neul JL, 等（n=756 照护者，国际样本） | https://europepmc.org/articles/PMC11323357 | 2026-11-25 | **原件**（OA；摘要已读） | L2 | 「严重度 ≠ 影响度」：睡眠困难、癫痫、疼痛、行为异常对**照护者**影响不成比例地大 | 摘要层；22 项问题的分项数值未逐项提取 |
| S20 | Barriers to diagnosis of a rare neurological disorder in China—lived experiences of Rett syndrome families. Am J Med Genet A 2012;158A(1):1-9（PMID 22106023） | Lim F, Downs J, Li J, Bao XH, Leonard H | https://pubmed.ncbi.nlm.nih.gov/22106023/ | 2026-11-25 | **未取得原件**（订阅制；仅摘要） | L2 | **中国家庭**确诊路径与「确诊后信息匮乏」（14/74 家庭、普通话电话访谈） | 2011–2012 年数据；样本为国际表型库中的中国家庭，非全国抽样 |
| S21 | International Rett Syndrome Foundation 公开页（含 DAYBUE 适应症/获批地区、pipeline、Center of Excellence 网络） | IRSF（美国 501(c)(3)） | https://www.rettsyndrome.org | 2026-11-25 | **原件**（页面正文已读） | L3 | 组织侧材料结构（新确诊、照护、注册登记）与获批地区表述 | 组织自述；美国为中心 |
| S22 | Rett Syndrome Research Trust 公开页 | RSRT | https://reverserett.org | 2026-11-25 | **原件**（页面正文已读） | L3 | 研究组织侧材料线索（基因治疗路线图叙事） | 倡导口径，不作疗效依据 |
| S23 | Rett Syndrome Europe 公开页 + 对 CHMP 否定意见的公开声明（2026-02-27）+ Madrid 2026 Rett Forum 起草欧洲共识照护标准 | RSE（欧洲非营利联盟） | https://rettsyndrome.eu | 2026-11-25 | **原件**（页面正文已读） | L3 | 「欧洲尚无获批对症治疗」时点的组织侧记录；欧洲共识标准制定进行中的事实 | 组织立场文件；共识标准尚未发布（截至采集日未见成品） |
| S24 | 安安雷特罕见病研究所（RSCRI）组织条目（2015-01 于深圳民政注册；第三方名录页转录） | 转录页：Spanios；原始名录：《中国罕见病患者组织名录（2023 年）》 | https://spanios.qdkf.net/zh/charity/10 | 2026-11-25 | **未取得原件**（官网 rscri.org 未打开；据第三方名录转录） | L3 | 国内 RTT 病友组织**存在性**线索 | 名录为第三方整理；注册信息与在营状态未核 |
| S25 | 罕见病数据中心（RDDC）Rett 周知识页（引用安安雷特患者症状统计与中国患者/医院分布图） | 清华珠三角研究院 RDDC | https://rddc.tsinghua-gd.org/weekly-knowledge/392 | 2026-11-25 | **原件（二次来源）** | L3 | 中国患者分布「集中中东部、西部资源少」的线索 | 数据来自患者组织自报，**未核实**；不作流行病学推断 |
| S26 | 医院公告「上海新华医院启动雷特综合征基因治疗临床研究」（发布 2025-02-26；首例受试者给药 2025-02-10；研究编号 GCB-002-101） | 上海交通大学医学院附属新华医院 | https://www.xinhuamed.com.cn/kepu/kepu-8559.html | 2026-11-25 | **原件**（页面正文已读） | L3 | 中国境内该病种临床研究**已发生的事实**（日期 + 编号） | 医院宣传稿；无结果数据；不推断疗效与安全性 |
| S27 | 报道「人民直击：来自『雷特星球』的孩子」（2022-02-25） | 人民网 | http://society.people.com.cn/n1/2022/0225/c428181-32359783.html | 2026-11-25 | **原件**（检索返回正文片段，未通读全文） | L4 | 中文公众叙述线索（家庭处境的语言素材） | 媒体叙述；不作机制/流行病学依据 |
| S28 | ICD-11 MMS v2026-01 编码 **LD90.4 Rett syndrome**（第三方编码镜像页；Orphanet S10 同页亦列 ICD-11: LD90.4） | WHO ICD-11（经 findacode 镜像 + Orphanet 交叉） | https://www.findacode.com/icd-11/code-201200685.html | 2026-11-25 | **未取得 WHO 原件**（镜像页 + 第二来源交叉） | L1 | 分类口径：ICD-11 LD90.4；旧编码 ICD-10 F84.2 | 未在 WHO 官方浏览器逐字核对；镜像页定义文字为英文旧式表述 |
| S29 | Autonomic breathing abnormalities in Rett syndrome: caregiver perspectives in an international database study. J Neurodev Disord 2017;9:15（doi:10.1186/s11689-017-9196-7） | Mackay J, Downs J, Wong K, 等 | https://europepmc.org/articles/PMC5410057 | 2026-11-25 | **原件**（OA；摘要已读） | L2 | 家长对**呼吸异常**的观察维度与记录难点（支撑「呼吸事件 ≠ 癫痫」的分型需求） | 摘要层；未读分项统计 |

## 2. 计数

- 账本条目：**29**（S01–S29）。
- 「原件 = 是」的条目：**20** 条（S02、S06、S08、S10、S11、S12、S13、S14、S15、S16、S17、S18、S19、S21、S22、S23、S25、S26、S27、S29）。
  - 其中 **官方一手原件**（L1 且为文件本身）：**7** 条 —— S02（政府网通知页）、S11（政府机构病种页）、S12（FDA 批准表）、S13（EMA 药品页，**内容冲突待核**）、S14（CHMP 意见 PDF）、S16（登记库自采快照）、S17（登记库自采快照）。
  - 其中**非官方但已读到正文**：**13** 条 —— S06（二次转录）、S08、S10、S18、S19、S29（开放获取文献）、S15/S25/S26/S27（企业公告 / 二次汇总 / 机构公告 / 媒体）、S21/S22/S23（病友组织公开页）。
- 未取得原件：**9** 条 —— S01、S03、S04（指南 PDF）、S05、S07、S09、S20、S24、S28。
- 20 + 9 = 29，与条目总数一致。
- 本轮**没有任何**真实访谈、临床审核或患者资格核验记录（见 USER-RESEARCH §0）。

## 3. 未取得原件 / 需人工复核清单

| 编号 | 缺什么 | 影响 | 下一步 |
|---|---|---|---|
| G-01 | 《86 个罕见病病种诊疗指南（2025 年版）》PDF 原件（S05）两次下载中断 | 第 72 章正文只能据二次转录（S06）；页内具体表述与页码无法逐字核对 | 换网络/代理重下，或从省级卫健委转载镜像取同一 PDF；拿到后只核「章号 + 起始页 + 治疗**类别**」三处 |
| G-02 | 中华医学会《Rett 综合征的临床实践指南》2020 全文（S07） | 无法确认它与 2025 版国家指南在口径上的差异 | 通过机构订阅或作者索取；未取得前本台只写「存在、2020 年版」 |
| G-03 | 《第一批罕见病目录》官方页面（S01）返回 412 | 无法逐条确认第一批 121 种是否含 Rett | 用公报 PDF 或政府网转载件核对；**在此之前不写「RTT 于 2018 年进入目录」这类断言** |
| G-04 | 2010 修订诊断标准全文（S09） | 诊断条款细节不可引用 | 从 PMC 或期刊获取；本台只需版本年份，暂不阻塞 |
| G-05 | EMA Daybu 页面状态冲突（S13）：一次抓到「复审中 / 2026-02-26 建议拒绝」，一次抓到「Authorised / 2026-08-20」 | 「欧盟是否已批准」这一条事实存在两种页面文本 | 人工在浏览器打开 EPAR 页复核一次，并记录抓取时刻；复核前本台写法为「2026-06-25 CHMP 复审后正面意见；EC 批准日期以 EMA 页面 2026-08-20 为准，**页面状态需人工复核**」 |
| G-06 | WHO ICD-11 官方浏览器原文（S28） | LD90.4 编码只经镜像 + Orphanet 交叉 | 打开 icd.who.int 逐字确认；未核前标「未取得 WHO 原件」 |
| G-07 | 中国患者规模、确诊率、地域分布（S25 为组织自报） | 无法给出可信的中国分母 | 不写任何中国患病率/确诊率数字；只用 S20 的定性结论（诊断路径长、确诊后信息少） |
| G-08 | 中国境内该病种临床试验登记平台（如药物临床试验登记与信息公示平台）的检索结果 | 「在研登记」只覆盖 ClinicalTrials.gov 口径 | 需人工在该平台按病种检索并记检索式与日期；未做前趋势段只写 CT.gov 口径，并注明平台 |
| G-09 | 病友论坛/社媒匿名叙述（L5） | 缺少「家长原话」层证据 | 本轮不采集（无授权、无伦理审查路径）；需要时走知情同意的小样本访谈，不爬公开贴当证据 |
| G-10 | 国内 RTT 病友组织官网（S24） | 组织服务范围、在营状态未核 | 人工访问 rscri.org 或通过 CORD/病痛挑战基金会核实；未核前只写「存在性线索」 |

## 4. 禁止用法（引用纪律）

- 不得把 S21–S26 的组织/医院/媒体表述写成「研究证明」或「指南规定」。
- 不得用 S16/S17 的登记条数推断「即将上市」「疗效可期」——登记条数只说明**登记过**。
- 不得把 S18/S19（美国/国际样本）的关切排序直接写成「中国家长最关心的是……」；中文表述必须带样本限定。
- 不得跨病种外推（CDKL5 缺乏症、FOXG1 综合征、MECP2 重复综合征与 RTT 在 S18 中被并列比较，**不能把它们的结论搬到 RTT**）。
