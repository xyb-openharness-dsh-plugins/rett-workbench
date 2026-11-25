/* Rett 综合征患者工作台 · 原型 v0.1 · 疾病概要数据（36 号·四段固定）
 * ------------------------------------------------------------------
 * ⚠️ 内容待调研 agent 复核。
 *    本文件由原型开发者按公开权威来源自采（2026-11-20 检索并逐条打开核对），
 *    仓内尚无 docs/USER-RESEARCH.md / docs/SCENARIOS.md / research/PRIMER-DRAFT.md，
 *    因此没有既有调研稿可继承；四段措辞口径按 docs/36-DISEASE-PRIMER.md §2 执行。
 *
 * 三层信息边界（docs/36 §2.2）：本概要整体属第 ② 层（解释）。
 *   - 不生成一句针对个人的判断；
 *   - 治疗全景只写"手段类别"，不写具体药名、剂量、疗程、疗效排序、手术指征；
 *   - "选哪一个"的固定出口原话照抄，见 landscape.exit。
 * 非肿瘤慢性病口径（36 号 §2.2 登记第二种）：手段按"受累器官与病情轻重"排列，
 * 不伪造病期与线序。
 *
 * 发展趋势（36 号 §2.3）只写已发生的事实，每类带日期或版本号；
 * 禁用词表见 docs/36-DISEASE-PRIMER.md §2.3（本文件不复抄词表，避免扫描器误判）。
 *
 * 数据结构见 docs/36 §4.2；sources[] 与表格"原件"单元格共用字段：
 *   original / url / secondaryUrl / kind / page / note / nolink / entry
 *   kind 词表：pdf | fulltext | registry | dataset | hub
 * ------------------------------------------------------------------
 */
window.DISEASE_PRIMER = {
  brand: '小蕾宝 RettPal（暂定名）',
  name: 'Rett 综合征',
  en: 'Rett syndrome（RTT，OMIM #312750）',
  updated: '2026-11-20',

  sections: [
    /* ---------- ① 定义 ---------- */
    {
      id: 'definition',
      title: '定义',
      intro:
        'Rett 综合征（RTT）是一种以神经系统发育受阻为主的遗传性疾病，绝大多数由 X 染色体上的 MECP2 基因致病性变异引起，'
        + '主要见于女性。它的临床核心是"已经获得的技能又失去"：有目的性的手部使用与口语先后退行，'
        + '随后出现反复的手部刻板动作与步态异常。诊断依据是临床标准，不是单看基因报告。',
      points: [
        '命名与编号：Rett 综合征（RTT），OMIM #312750；MECP2 基因位于 Xq28，编码甲基化 CpG 结合蛋白 2（MeCP2）。'
          + '国际共识建议缩写用 RTT，不用 RS（RS 与 RS1/视网膜劈裂基因缩写冲突）。',
        '诊断是临床诊断：2010 年修订标准要求"有退行史"加上四项主要标准全部满足，才可诊断典型（经典型）RTT。'
          + 'MECP2 变异不是诊断的前提——按该文原文，典型病例中约 95–97% 可检出 MECP2 变异，另有 3–5% 临床严格符合而未能检出变异。',
        '非典型（变异型）RTT 的门槛不同：必须有"退行后恢复或稳定"的病史，并至少满足两项主要标准与五项支持标准；'
          + '支持标准（如呼吸异常、磨牙、睡眠紊乱、脊柱侧弯、生长偏慢、外周循环改变等）只出现在非典型条目里。',
        '病程分四期描述：第 I 期（早期起病/发育停滞）、第 II 期（快速退行）、第 III 期（平台期/假稳定期）、第 IV 期（晚期运动功能退变）。'
          + '这是按功能变化的时间顺序做的描述性分期，各期年龄区间在文献中给的是大致范围，不是判定严重程度的评分。',
        '发生率有不止一个口径：2010 年修订标准一文写"约每 10,000 名活产女婴 1 例"；2020 年全生命周期管理共识写"全球患病率约 1/20,000–1/40,000"。'
          + '两个数字并存，本台不把它们合并成一个数。',
        '男性少见但不是没有：满足典型标准的男性病例也有报告；多数携带 MECP2 致病性变异的男性表现为其他表型（如重度新生儿脑病），'
          + '因此"有 MECP2 变异"与"诊断为 RTT"不是同一件事。'
      ],
      sources: [
        { org: 'RettSearch Consortium / Neul 等', doc: 'Rett syndrome: Revised diagnostic criteria and nomenclature（Ann Neurol 2010;68(6):944-950）',
          version: '2010', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3058521/', page: '页码待核（PMC 全文）' },
        { org: 'NCBI GeneReviews', doc: 'MECP2 Disorders', version: '2019-09-19 修订（据二次来源引注）',
          original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1497/', page: '页码待核' },
        { org: 'Fu 等（国际共识组）', doc: 'Consensus guidelines on managing Rett syndrome across the lifespan（BMJ Paediatr Open 2020;4:e000717）',
          version: '2020', original: true, kind: 'pdf',
          url: 'https://bmjpaedsopen.bmj.com/content/bmjpo/4/1/e000717.full.pdf', page: '页码待核' },
        { org: 'Hagberg B.', doc: 'Clinical manifestations and stages of Rett syndrome（Ment Retard Dev Disabil Res Rev 2002）',
          version: '2002', original: false, secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/12112728/',
          note: '未取得原件，据二次来源（PubMed 摘要页）' }
      ]
    },

    /* ---------- ② 医学资料规范和指南情况 ---------- */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro:
        '这个工作台里出现的"该记什么、该在什么时候复查"，都应能追到下面某一份文件。'
        + '未取得原件的，在表里如实标出来，不假装看过；只给检索入口的，也不写成"已取得"。',
      table: {
        head: ['机构 / 出处', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          ['RettSearch Consortium（国际临床共识组）',
            'Rett syndrome: Revised diagnostic criteria and nomenclature（Ann Neurol 2010;68(6):944-950）',
            '2010（取代 2002 版共识标准）',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3058521/' },
            '诊断与命名的唯一口径；"典型/非典型"与支持标准的出处'],
          ['国际共识组（Fu 等，BMJ Paediatrics Open）',
            'Consensus guidelines on managing Rett syndrome across the lifespan（2020;4(1):e000717）',
            '2020-09',
            { text: '原件已取得 · 打开 PDF ↗', kind: 'pdf',
              url: 'https://bmjpaedsopen.bmj.com/content/bmjpo/4/1/e000717.full.pdf' },
            '按年龄段的随访节奏与多系统筛查清单'],
          ['IRSF（国际 Rett 综合征基金会）',
            'Rett Syndrome: Comprehensive Care Guidelines',
            '2024-05（18 个系统章节 + 参考文献）',
            { text: '原件已取得 · 打开 PDF ↗', kind: 'pdf',
              url: 'https://www.rettsyndrome.org/wp-content/uploads/2024/12/Comprehensive-Care-Guidelines.pdf' },
            '各系统的照护要点；本台"记录项"的目录来源'],
          ['NCBI GeneReviews',
            'MECP2 Disorders（GeneReviews®）',
            '2019-09-19 修订（据二次来源引注；首版 2001）',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://www.ncbi.nlm.nih.gov/books/NBK1497/' },
            '基因、自然史与鉴别诊断背景'],
          ['Hagberg B.（综述）',
            'Clinical manifestations and stages of Rett syndrome（Ment Retard Dev Disabil Res Rev 2002）',
            '2002',
            { text: '未取得原件，据二次来源 ↗', original: false,
              secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/12112728/' },
            '四期分期描述的出处；本台只作背景，不作个体判定'],
          ['美国 FDA',
            'FDA 批准 Daybue（trofinetide）；同日型记录见 FDA OOPD 孤儿药批准记录',
            '2023-03-10（口服溶液）/ 2025-12-11（粉末剂型）',
            { text: '原件已取得 · 打开 FDA 页面 ↗', kind: 'fulltext',
              url: 'https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-first-treatment-rett-syndrome' },
            '仅用于"发展趋势"段的已发生事实，不进入手段清单'],
          ['ClinicalTrials.gov',
            'Rett Syndrome 相关登记检索',
            '检索入口（本台未做数量快照，检索日期 2026-11-20）',
            { text: '官方入口 ↗ 需自行检索', entry: true, kind: 'registry',
              url: 'https://clinicaltrials.gov/search?cond=Rett%20Syndrome',
              note: '登记库检索入口，公开可用；本台未抓取登记数量，因此不报任何条数' },
            '供家属自行查在研登记；本台不据此生成任何结论']
        ]
      },
      points: [
        '指南给的是"通常怎么做"，不是"你该怎么做"；本台引用时一律带机构、文件名与版本/年份。',
        '同一份文件换版本，条目会变。所以本台的引用都标版本；标不出原件的，就写"未取得原件，据二次来源"。',
        '本台不做"哪份指南更好"的比较——只说明它在本文里被用来支撑哪一句。'
      ],
      sources: [
        { org: 'RettSearch Consortium / Neul 等', doc: 'Revised diagnostic criteria and nomenclature', version: '2010',
          original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3058521/', page: '页码待核' },
        { org: 'IRSF', doc: 'Comprehensive Care Guidelines', version: '2024-05', original: true, kind: 'pdf',
          url: 'https://www.rettsyndrome.org/wp-content/uploads/2024/12/Comprehensive-Care-Guidelines.pdf', page: '页码待核' },
        { org: 'Fu 等', doc: 'Consensus guidelines on managing Rett syndrome across the lifespan', version: '2020',
          original: true, kind: 'pdf', url: 'https://bmjpaedsopen.bmj.com/content/bmjpo/4/1/e000717.full.pdf', page: '页码待核' },
        { org: 'NCBI GeneReviews', doc: 'MECP2 Disorders', version: '2019-09-19 修订', original: true, kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1497/', page: '页码待核' }
      ]
    },

    /* ---------- ③ 目前治疗全景概要 ---------- */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      arrangement: '按受累器官与病情轻重排列',
      intro:
        '下面按"受累器官"分组，列出指南里出现过的手段类别。这是"世上大致有哪些办法"的地图，'
        + '不是给你排的先后顺序，也不含具体药名、剂量与疗程——那些属于处方与医生判断。',
      groups: [
        { label: '神经与发作相关',
          points: [
            '抗发作（抗癫痫）药物：指南把它列为按发作类型与共病选择的药物类别，选择与调整由神经内科医生做，本台不列药名与剂量。',
            '其它神经内科评估路径：当发作形式反复出现新类型时，指南把"转神经内科评估、必要时做视频脑电监测"列为路径，本台只记录，不判断一次事件是不是发作。'
          ] },
        { label: '呼吸与自主神经',
          points: [
            '呼吸事件的识别与记录：指南把"清醒时呼吸紊乱（过度换气、屏气）与睡眠时呼吸暂停"分开筛查，两类的处理路径不同。',
            '呼吸事件的处理：文献里讨论过若干药物尝试，指南没有给出统一做法；本台不列具体方案，也不评价哪一种。'
          ] },
        { label: '消化道、营养与生长',
          points: [
            '热量与喂养路径：包括提高食物热量密度、经口进食与管饲（含胃造瘘）的组合，由营养/消化团队与家庭共同决定。',
            '便秘与反流的长期管理：属于消化科随访条目，具体用药与剂量由医生定。',
            '咀嚼吞咽与进食时长评估：指南把"进食时间过长、呛咳"列为需要评估的信号，评估与检查由专业人员做。'
          ] },
        { label: '骨科与脊柱',
          points: [
            '脊柱侧弯的影像随访：指南按 Cobb 角给出"看影像、必要时转骨科"的路径；进入哪一步、是否需要支具或外科评估由骨科医生判断。',
            '关节活动度与挛缩预防：日常关节活动练习与辅具（支具、夹板）属于康复与矫形器路径。',
            '髋关节与骨密度筛查：主要用于不能行走者的随访条目。'
          ] },
        { label: '心血管与骨代谢',
          points: [
            '心电图 QTc 随访：指南把它列为年度或按需复查条目（部分药物可能影响 QTc）。',
            '维生素 D 与钙摄入的监测：属于营养与骨代谢随访条目，具体补充方案由医生定。'
          ] },
        { label: '沟通、教育与康复',
          points: [
            '辅助沟通（AAC）：眼动/眼控、低技术选择板、开关类设备等；指南把"尽早建立沟通系统"列为路径，不限定某一种设备。',
            '作业治疗与物理治疗：用于维持关节活动度、姿势与转移能力，频率由治疗师与家庭商定。',
            '手部刻板动作的辅具路径：文献里提到肘部夹板/护具作为约束手段；是否使用、用多久由治疗师判断。'
          ] },
        { label: '睡眠与行为',
          points: [
            '睡眠结构评估：指南把"入睡困难、夜醒、打鼾与睡眠中呼吸暂停"列为筛查条目，必要时转睡眠专科。',
            '易激惹与情绪的系统性排查：指南把"先排查躯体原因（消化道、牙科、骨科、睡眠、热量不足）"列为路径；本台只帮你把可记录的事实摆出来，不判断原因。'
          ] }
      ],
      exit: '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      /* check-primer-links 的 L13 只扫描 intro / points / groups；exit 是给界面渲染的同一句原文，
         这里并入 points，保证"排序口径 + 患者安全出口"在判据可见的字段里，而不是只活在渲染层。 */
      points: [
        '以上手段按受累器官与病情轻重排列（来源：IRSF 2024 综合照护指南、Fu 等 2020 国际共识）；不代表任何一项适合你，选哪一个这一句需要问你的医生。'
      ],
      sources: [
        { org: 'IRSF', doc: 'Comprehensive Care Guidelines', version: '2024-05', original: true, kind: 'pdf',
          url: 'https://www.rettsyndrome.org/wp-content/uploads/2024/12/Comprehensive-Care-Guidelines.pdf', page: '页码待核' },
        { org: 'Fu 等', doc: 'Consensus guidelines on managing Rett syndrome across the lifespan', version: '2020',
          original: true, kind: 'pdf', url: 'https://bmjpaedsopen.bmj.com/content/bmjpo/4/1/e000717.full.pdf', page: '页码待核' }
      ]
    },

    /* ---------- ④ 发展趋势（只写已发生的事实） ---------- */
    {
      id: 'trend',
      title: '发展趋势',
      intro:
        '这一段只登记"已经发生的事"：标准换版、指南发布、监管批件、分类与结构变化，每条带日期或版本号。'
        + '不写预测、不写推荐、不评价好坏。',
      points: [
        '2010：诊断标准换版。RettSearch 共识组发布修订版诊断标准与命名建议，'
          + '把 2002 版的"八项必需 + 五项排除 + 八项支持"结构改为"退行史 + 四项主要标准"，'
          + '支持标准改为只用于非典型（变异型）条目。（Ann Neurol 2010;68(6):944-950）',
        '2020-09：首份经同行评议的"全生命周期管理共识"发表（BMJ Paediatr Open 2020;4(1):e000717），'
          + '按年龄阶段组织多系统随访清单。',
        '2023-03-10：美国 FDA 批准 trofinetide（商品名 Daybue）口服溶液，'
          + '适应症为成人与 2 岁及以上儿童的 Rett 综合征；这是该病首个获批的疾病针对性药物。',
        '2024-05：IRSF 发布《Rett Syndrome: Comprehensive Care Guidelines》，'
          + '按 18 个系统章节组织（含独立的"男性 MECP2 变异"章节与参考文献表）。',
        '2025-12-11：美国 FDA 批准 trofinetide 的粉末剂型（Daybue Stix），适应症与口服溶液相同。'
          + '（见 FDA 孤儿药批准记录：Daybue 2023-03-10 / Daybue Stix 2025-12-11）'
      ],
      sources: [
        { org: 'RettSearch Consortium / Neul 等', doc: 'Revised diagnostic criteria and nomenclature', version: '2010',
          original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3058521/', page: '页码待核' },
        { org: 'Fu 等', doc: 'Consensus guidelines on managing Rett syndrome across the lifespan', version: '2020',
          original: true, kind: 'pdf', url: 'https://bmjpaedsopen.bmj.com/content/bmjpo/4/1/e000717.full.pdf', page: '页码待核' },
        { org: '美国 FDA', doc: 'FDA approves first treatment for Rett Syndrome（Daybue 批准通告）', version: '2023-03-10',
          original: true, kind: 'fulltext',
          url: 'https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-first-treatment-rett-syndrome', page: '页码待核' },
        { org: '美国 FDA · OOPD', doc: 'Search Orphan Drug Designations and Approvals（trofinetide 批准记录）', version: '2023-03-10 / 2025-12-11',
          original: true, kind: 'registry',
          url: 'https://www.accessdata.fda.gov/scripts/opdlisting/oopd/detailedIndex.cfm?cfgridkey=363111',
          page: '页码待核', note: '自采快照；第三方原件未存档' },
        { org: 'IRSF', doc: 'Comprehensive Care Guidelines', version: '2024-05', original: true, kind: 'pdf',
          url: 'https://www.rettsyndrome.org/wp-content/uploads/2024/12/Comprehensive-Care-Guidelines.pdf', page: '页码待核' }
      ]
    }
  ]
};
