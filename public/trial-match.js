/* 35 号 · Rett 综合征（RTT）临床试验粗筛纯函数（小蕾宝 RettPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-28」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /\brett\b|mecp2|trofinetide|daybue|ngn[-\s]?401|tsha[-\s]?102|aav9?[-\s]?mecp2|lavender|daffodil|lilac|irsf|雷特综合征|Rett\s*综合征|曲非奈肽/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isRettSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（Rett 综合征 RTT / MECP2 / 曲非奈肽 / 基因替代）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Rett Syndrome / MECP2 / Trofinetide / NGN-401 / TSHA-102 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是 Rett 综合征患者治疗或随访研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/rett|mecp2|trofinetide|daybue|曲非奈肽/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为 Rett 综合征（RTT）患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照 Rett 综合征患者治疗、登记或自然史随访研究；健康人群或预防性疫苗试验不适用已确诊患者'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ Rett 重点方向精准偏好 */
    if (prefSubtype === 'rett_trofinetide') {
      var mTrof = /trofinetide|daybue|lavender|daffodil|lilac|igf[-\s]?1|曲非奈肽/i.test(haystack)
      out.push({
        state: mTrof ? '✓' : '?',
        label: '登记词条涉及曲非奈肽（Trofinetide / Daybue）或神经突触小分子研究',
        hard: false,
        got: mTrof ? '标题/适应症含 Trofinetide / Daybue 相关词条' : '快照摘要未结构化标注曲非奈肽方向，标为待确认',
        req: '档案关注 Rett 核心症状获批/拓展年龄药物研究，以方案原文为准'
      })
    } else if (prefSubtype === 'rett_gene_therapy') {
      var mGene = /gene\s+therap|aav|ngn[-\s]?401|tsha[-\s]?102|mecp2|基因治疗|基因替代|鞘内/i.test(haystack)
      out.push({
        state: mGene ? '✓' : '?',
        label: '登记词条涉及 AAV-MECP2（NGN-401 / TSHA-102 / 国内鞘内给药）基因替代研究',
        hard: false,
        got: mGene ? '标题/适应症含 AAV-MECP2、NGN-401 或 TSHA-102 词条' : '快照摘要未结构化标注基因治疗要求，标为待确认',
        req: '档案关注 MECP2 基因替代研究，以方案原文为准'
      })
    } else if (prefSubtype === 'rett_aac_rehab') {
      var mAac = /aac|eye[-\s]?gaze|rehab|scoliosis|peg|眼动|沟通|康复|脊柱|胃造瘘/i.test(haystack)
      out.push({
        state: mAac ? '✓' : '?',
        label: '登记词条涉及眼动仪 AAC 沟通、手功能康复、脊柱侧弯或营养随访',
        hard: false,
        got: mAac ? '标题/适应症含 Eye-Gaze AAC、Scoliosis 或 PEG 随访词条' : '快照摘要未结构化标注 AAC/康复随访要求，标为待确认',
        req: '档案关注 AAC 非口语沟通与多学科康复随访研究'
      })
    } else if (prefSubtype === 'rett_natural_registry') {
      var mReg = /irsf|registry|natural\s+history|longitudinal|登记|自然史/i.test(haystack)
      out.push({
        state: mReg ? '✓' : '?',
        label: '登记词条涉及 IRSF 国际自然史队列或长期登记研究',
        hard: false,
        got: mReg ? '标题/适应症含 IRSF 或自然史登记队列词条' : '快照摘要未结构化标注自然史登记要求，标为待确认',
        req: '档案关注 Rett 长期四期演进与多系统自然史研究'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-28）',
      req: '实时在招且符合年龄段、MECP2 致病变异确认、临床标准与入排条件——以 ClinicalTrials.gov 官方登记页与主诊医师核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为 Rett 综合征患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-28'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    if (comparable.length < 2) {
      var okLow = comparable.filter(function (i) { return i.state === '✓' }).length
      var lowReason = '可对照项不足 2 条，暂不出粗筛百分数；待确认项按 0 符合计，需核方案原文 · 快照 2026-11-28'
      return {
        items: list,
        pct: null,
        ok: okLow,
        matched: okLow,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: lowReason,
        note: lowReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var pct = Math.round((ok / comparable.length) * 100)
    var okReason = '粗筛符合度仅反映已对照字段命中比例，不是入组资格，也不代表效果；登记状态未核实 · 快照 2026-11-28'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tierOf(pct),
      reason: okReason,
      note: okReason
    }
  }

  function tierOf(pct) {
    if (pct == null) return '需补充信息'
    if (pct >= 75) return '字段都对得上'
    if (pct >= 40) return '部分对得上'
    if (pct >= 1) return '需补充信息'
    return '硬性条件不满足'
  }

  function tierLabel(pct) {
    if (pct == null) return '需补充信息（可对照不足 2 条）'
    if (pct >= 75) return '高 · 字段都对得上'
    if (pct >= 40) return '中 · 部分对得上'
    if (pct >= 1) return '低 · 少数对得上'
    return '硬性条件不满足'
  }

  var api = {
    items: items,
    score: score,
    tier: tierOf,
    tierLabel: tierLabel,
    RELEVANT: RELEVANT
  }

  global.TRIAL_MATCH = api
  global.RettTrialMatch = api
})(typeof window !== 'undefined' ? window : globalThis)
