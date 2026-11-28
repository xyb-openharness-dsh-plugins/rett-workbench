/* 小蕾宝 RettPal · Rett 综合征（RTT · 罕见病 R3 #72）患儿家长代记工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 完整落地 Rett 综合征 D1–D7 专病边界与家长代记体验：
 *     - D1 癫痫发作与清醒期呼吸事件（屏气/过度换气/吞气）严格分轨计数（绝不合并总分），发作描述仅收家长原话；
 *     - D2 手部刻板搓手/绞手与有目的性手功能两栏分列（绝不合成单一手功能总分）；
 *     - D3 眼动仪 AAC 与非口语眼神表达区分三值来源（patient / caregiver_proxy / device）；
 *     - D4 脊柱侧弯 Cobb 角绑定体位/方法可比组（跨体位不连线）；
 *     - D5 排便事件 + 胃造瘘 PEG 喂养状态变更 + 曲非奈肽腹泻/体重耐受联动；
 *     - D6 MECP2 (Xq28) 基因与 Hagberg 四期照抄病历原文（绝不按年龄推算）；
 *     - D7 心电图 QTc 仅抄原值（绝不生成药物黑名单）；
 *  3. 9 大随访指标分组（28 项指标）+ 3D 翻转卡（backface-visibility: hidden）+ 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 3 泳道 + 3 项离散散点 chartMode:'dots' 不连折线）；
 *  4. 全局设置整页视图（createPageView）+ <dialog> 落库 SQLite；临床试验走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '分轨计数与核心状态卡', subs: [{ key: 'overview', label: '全景总览（癫痫/呼吸/手功能分置）' }, { key: 'alerts', label: '多学科随访与待问' }] },
    { key: 'metrics', label: '指标', sub: '9大分组28项3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与3项离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（手刻板/呼吸/AAC）' }] },
    { key: 'treatment', label: '基因与干预历程', sub: 'MECP2四期与曲非奈肽/支具', subs: [{ key: 'regimen_plan', label: '曲非奈肽/脊柱支具/PEG泳道' }, { key: 'genotype', label: 'MECP2 (Xq28) 基因与四期原话' }, { key: 'trofinetide_gi', label: '曲非奈肽与腹泻/体重耐受' }] },
    { key: 'care', label: '专病代记与筛查', sub: '手功能两栏/呼吸QTc/眼动AAC', subs: [{ key: 'hand_split', label: '手刻板 vs 目的手用两栏（D2）' }, { key: 'breath_seizure_qtc', label: '清醒呼吸/QTc vs 癫痫分轨（D1/D7）' }, { key: 'aac_milestones', label: '眼动仪 AAC 与 12 项技能三态' }, { key: 'screen_matrix', label: '10 项共病筛查流程矩阵' }] },
    { key: 'trials', label: '临床研究', sub: 'Rett 综合征研究精准粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因/X光/QTc/VEEG原件', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '在用药物原话' }, { key: 'hospitals', label: '就诊医院' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '一页整理清单与家长私密区', subs: [{ key: 'prep', label: '复诊问题清单' }, { key: 'feelings', label: '家长私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'hand_split',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    screenOverride: {},
    milestoneOverride: {},
    themeIdx: 0,
    largeFont: false,
    reduceMotion: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  var pageView = null

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() {
    return window.DEMO_DATA || {
      TODAY: '2026-11-28',
      METRIC_DEFS: [],
      METRIC_GROUPS: [],
      DEV_MILESTONES: [],
      SCREEN_ITEMS: [],
      SCREEN_STATES: [],
      TRIAL_SAMPLES: [],
      profiles: []
    }
  }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.handStereotypyLogs, prof.awakeBreathingQtcLogs, prof.trofinetideGiLogs, prof.aacEyegazeLogs, prof.seizureVeegLogs, prof.treatments, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      trofinetide_course: '#a4443c',
      aac_rehab_program: '#2f6b4f',
      spine_brace_ortho: '#4c51bf',
      peg_nutrition_mode: '#0b7285',
      aed_regimen: '#3a5a78'
    }
    return map[kind] || '#616b71'
  }

  function courseKindLabel(kind) {
    var map = {
      trofinetide_course: '曲非奈肽口服溶液（Daybue 按体重档医嘱）',
      aac_rehab_program: '眼动仪 AAC 与手部肘夹板/PT/OT 康复',
      spine_brace_ortho: '脊柱侧弯 Cobb 角随访与 TLSO 矫形支具',
      peg_nutrition_mode: '经皮内镜胃造瘘（PEG）喂养与营养支持',
      aed_regimen: '共患抗癫痫发作药物（AEDs 处方原话）',
      other: '其他多学科随访记录'
    }
    return map[kind] || kind || '多学科干预记录'
  }

  function sourceRoleLabel(role) {
    if (role === 'patient') return '患者本人表达（patient）'
    if (role === 'device') return '眼动设备日志（device）'
    return '照护者转述（caregiver_proxy）'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('visible')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('visible') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'rett:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含家长私密记录）')
  }

  function buildVisitDraft(prof) {
    var mr = prof.mecp2Record || {}
    var lines = [
      '【小蕾宝 RettPal · Rett 综合征（RTT）家长代记复诊客观摘要（已排除全部私密记录）】',
      '患儿/患者：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '档案标签：' + (prof.tag || '—'),
      'MECP2 基因原话：' + (mr.cdnaChangeVerbatim || '未登记') + (mr.proteinChangeVerbatim ? ' ' + mr.proteinChangeVerbatim : ''),
      '医生病历四期原话：' + (mr.hagbergPhaseVerbatim || '未记录（需问医生）'),
      '关键分轨最新记录（癫痫与清醒呼吸分开、手刻板与目的手用分列）：'
    ]
    var keys = ['HAND_STEREOTYPY_FUNCTION_GRADE', 'HAND_STEREOTYPY_MIN_DAY', 'PURPOSEFUL_HAND_GRASP_COUNT', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'BREATH_HOLD_WEEKLY_FREQ', 'ECG_QTC_INTERVAL_MS', 'AAC_EYE_GAZE_COMM_GRADE', 'EYE_GAZE_DWELL_TIME_SEC', 'TROFINETIDE_ADHERENCE_PCT', 'DAILY_STOOL_FREQ', 'SEIZURE_WEEKLY_FREQ', 'SCOLIOSIS_COBB_ANGLE_DEG', 'PEG_ENTERERAL_CALORIES_KCAL', 'WEIGHT_KG']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('待问小儿神经内科/骨科/消化营养/康复联合门诊问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的家长复诊沟通用语（不要做诊断、不给用药处方或剂量调整建议；选哪一个，这一句需要问你的医生）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'HAND_STEREOTYPY_FUNCTION_GRADE') return '<span class="tag">' + v + ' 级 · 离散节点</span>'
    if (def.key === 'AUTONOMIC_BREATHING_SPELL_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 清醒平稳</span>' : '<span class="tag">' + v + ' 级 · 离散节点</span>'
    if (def.key === 'AAC_EYE_GAZE_COMM_GRADE') return v <= 2 ? '<span class="tag ok">' + v + ' 级 · 眼控有效</span>' : '<span class="tag">' + v + ' 级 · 离散节点</span>'
    if (def.key === 'ECG_QTC_INTERVAL_MS') return v < 450 ? '<span class="tag ok">&lt;450ms 参考线</span>' : '<span class="tag">报告原值照抄</span>'
    if (def.key === 'TROFINETIDE_ADHERENCE_PCT') return v >= 90 ? '<span class="tag ok">≥90% 随餐执行</span>' : '<span class="tag">执行追踪</span>'
    if (def.key === 'DAILY_STOOL_FREQ') return (v >= 0.8 && v <= 2.5) ? '<span class="tag ok">耐受平稳</span>' : '<span class="tag">排便监测</span>'
    if (def.key === 'SERUM_25OH_VITD') return (v >= 30 && v <= 40) ? '<span class="tag ok">30–40 IRSF区间</span>' : '<span class="tag">骨代谢随访</span>'
    if (def.key === 'SEIZURE_WEEKLY_FREQ') return '<span class="tag">癫痫轨独立</span>'
    if (def.key === 'BREATH_HOLD_WEEKLY_FREQ' || def.key === 'HYPERVENTILATION_WEEKLY_FREQ') return '<span class="tag">呼吸轨独立</span>'
    if (def.key === 'SCOLIOSIS_COBB_ANGLE_DEG') return '<span class="tag">绑定体位组</span>'
    if (def.key === 'PEG_ENTERERAL_CALORIES_KCAL') return v > 0 ? '<span class="tag ok">PEG 补充中</span>' : '<span class="tag">纯经口进食</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function milestoneCounts(prof) {
    var dir = data().DEV_MILESTONES || []
    var map = {}
    ;(prof.milestones || []).forEach(function (m) { map[m.code] = m })
    var got = 0, not = 0, lost = 0, lostItems = []
    dir.forEach(function (d) {
      var cur = state.milestoneOverride[prof.id + '|' + d.code] || (map[d.code] && map[d.code].state) || 'not'
      if (cur === 'got') got++
      else if (cur === 'lost') {
        lost++
        lostItems.push({ code: d.code, name: d.name, date: (map[d.code] && map[d.code].date) || '已记录', note: (map[d.code] && map[d.code].note) || '家长原话记录' })
      } else not++
    })
    return { total: dir.length, got: got, not: not, lost: lost, lostItems: lostItems }
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var mr = prof.mecp2Record || {}
    var szFreq = labsFor(prof, 'SEIZURE_WEEKLY_FREQ', 'all').pop()
    var bhFreq = labsFor(prof, 'BREATH_HOLD_WEEKLY_FREQ', 'all').pop()
    var hvFreq = labsFor(prof, 'HYPERVENTILATION_WEEKLY_FREQ', 'all').pop()
    var handMin = labsFor(prof, 'HAND_STEREOTYPY_MIN_DAY', 'all').pop()
    var handUse = labsFor(prof, 'PURPOSEFUL_HAND_GRASP_COUNT', 'all').pop()
    var qtc = labsFor(prof, 'ECG_QTC_INTERVAL_MS', 'all').pop()
    var aacDwell = labsFor(prof, 'EYE_GAZE_DWELL_TIME_SEC', 'all').pop()
    var ms = milestoneCounts(prof)

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>Rett 综合征多学科家长代记随访总览</h2><p>出现单次发作 &gt;5 分钟、严重屏气发绀晕厥或呛咳误吸请立即前往急诊；本台仅汇总公开客观记录，选哪项方案这一句需要问你的医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>MECP2 (Xq28) 基因与四期原话</span><strong>' + esc(mr.subtypeLabel || mr.cdnaChangeVerbatim || '待补充') + '</strong><small>' + esc(mr.hagbergPhaseVerbatim || '未记录（需问医生）') + '</small></div>' +
          '<div class="stat-box"><span>癫痫轨 vs 清醒呼吸轨（绝不相加）</span><strong>癫痫 ' + (szFreq ? fmtNum(szFreq.value, 1) + ' 次/周' : '—') + '</strong><small>屏气 ' + (bhFreq ? fmtNum(bhFreq.value, 0) + ' 次/周' : '—') + ' · 过度换气 ' + (hvFreq ? fmtNum(hvFreq.value, 0) + ' 次/周' : '—') + ' · QTc ' + (qtc ? fmtNum(qtc.value, 0) + ' ms' : '—') + '</small></div>' +
          '<div class="stat-box"><span>手功能两栏与眼动仪 AAC</span><strong>目的手用 ' + (handUse ? fmtNum(handUse.value, 0) + ' 次/天' : '—') + '</strong><small>搓手/绞手 ' + (handMin ? fmtNum(handMin.value, 0) + ' 分钟/天' : '—') + ' · AAC 停留 ' + (aacDwell ? fmtNum(aacDwell.value, 1) + ' 秒' : '—') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问小儿神经内科/骨科/营养/康复联合门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>来源：' + esc(q.sourceRef || '家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #72 · Rett 综合征（RTT）· 患儿家长代记多学科工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '建档随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离家长私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>多学科医生行动计划（病历原话照录 · 单次发作 &gt;5 分钟或严重屏气晕厥请立即急诊）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>D1 / D2 核心分轨与两栏并置（绝不合并总分）</h2><p>清醒期屏气/过度换气与癫痫样发作严格分轨（D1）；手部刻板搓手/绞手与有目的性手用严格两栏分列（D2）</p></div>' +
      '<button type="button" class="btn-ghost" data-action="go-page" data-to="care">进入专病分轨台账</button></div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>轨 A · 共患癫痫发作轨（家长原话）</span><strong>' + (szFreq ? fmtNum(szFreq.value, 1) + ' 次/周' : '—') + '</strong><small>不预设医学分型下拉，与清醒期屏气完全分开计数</small></div>' +
        '<div class="stat-box"><span>轨 B · 清醒期呼吸轨（屏气/过度换气）</span><strong>屏气 ' + (bhFreq ? fmtNum(bhFreq.value, 0) : '—') + ' · 换气 ' + (hvFreq ? fmtNum(hvFreq.value, 0) : '—') + ' 次/周</strong><small>仅发生在清醒期；心电图 QTc 抄录：' + (qtc ? fmtNum(qtc.value, 0) + ' ms' : '—') + '</small></div>' +
        '<div class="stat-box"><span>D2 两栏 · 目的性手用 vs 刻板搓手</span><strong>目的 ' + (handUse ? fmtNum(handUse.value, 0) + ' 次/天' : '—') + ' · 刻板 ' + (handMin ? fmtNum(handMin.value, 0) + ' 分/天' : '—') + '</strong><small>两栏各自记录出处与条件，绝不加权成手功能评分</small></div>' +
      '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与参考范围）</h2><p>共覆盖 9 大 RTT 多学科随访分组（28 项指标，含手刻板与目的功能/呼吸发作/眼动仪 AAC 3 项离散散点）</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/观察值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>家长代记快捷入口</h2><p>查看多指标一图秀、记录曲非奈肽耐受与手部/呼吸事件、核对 12 项发育技能三态或生成复诊一页草稿</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度趋势曲线 + 干预泳道 + 手刻板/呼吸/AAC 3 项离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录曲非奈肽/支具/PEG 历程</strong><span>曲非奈肽体重档、TLSO 支具 Cobb 角绑定体位、PEG 热卡变更</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入眼动 AAC 与 12 项技能三态</strong><span>已获得 ' + ms.got + ' / 未获得 ' + ms.not + ' / 丢失 ' + ms.lost + ' 项（和 = ' + ms.total + '，不出发育商）</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成复诊一页整理草稿</strong><span>脱敏摘要一键填入 AI 面板，家长私密日记严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量与代记观察明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对测量方法与体位可比组（如仰卧位 vs 坐位 X 光、卧位身长 vs 立位身高）</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/体位/机构</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看参考范围与近 4 次历史测量</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 840, H = 352
    var padL = 46, padR = 168, padT = 84, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      var laneCount = Math.min(4, Math.max(3, trs.length))
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 13 + (idx % laneCount) * 16
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e3dccf" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? 4 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#616b71" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长代记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>Rett 综合征多学科家长代记一图秀</h2><p>5 刻度时间轴 + 顶部多学科干预泳道；手部刻板与功能分级、清醒期自主神经呼吸分级、眼动仪 AAC 沟通分级严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示干预泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Rett 综合征多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%，不同单位不可互比），右侧末端标签已防重叠排布（padR=168）；3 项离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var mr = prof.mecp2Record || {}
    if (sub === 'genotype') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MECP2 (Xq28) 基因档案与医生记录四期原话（D6）</h2><p>严格照抄基因检测与门诊病历四期描述，系统绝不按年龄自动推断分期或预测预后严重度</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>基因与染色体区带</span><strong>' + esc((mr.geneSymbol || 'MECP2') + ' · ' + (mr.exonRegion || 'Xq28')) + '</strong></div>' +
          '<div class="kv-item"><span>c.DNA 与蛋白改变原话</span><strong>' + esc((mr.cdnaChangeVerbatim || '未登记') + (mr.proteinChangeVerbatim ? ' · ' + mr.proteinChangeVerbatim : '')) + '</strong></div>' +
          '<div class="kv-item"><span>亲代验证与遗传咨询原话</span><strong>' + esc(mr.parentalOriginNote || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>医生记录四期演进原话</span><strong>' + esc(mr.hagbergPhaseVerbatim || '未记录（需问医生）') + '</strong></div>' +
          '<div class="kv-item"><span>四期出处与记载日期</span><strong>' + esc((mr.phaseSourceVerbatim || '—') + (mr.phaseStatedOn ? ' · ' + mr.phaseStatedOn : '')) + '</strong></div>' +
          '<div class="kv-item"><span>检测机构与报告编号</span><strong>' + esc((mr.reportOrg || '—') + ' · ' + (mr.reportRef || '—')) + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">结构域说明与代记交接主体（D6 留痕）</h3><p class="para">' + esc(mr.variantClassVerbatim || '暂无') + (mr.caregiverProxyText ? ' ｜ ' + esc(mr.caregiverProxyText) : '') + '</p>' +
      '</section>'
    }

    if (sub === 'trofinetide_gi') {
      var list = filterPublicRecords(prof.trofinetideGiLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>曲非奈肽（Trofinetide）口服液/粉末剂型给药与腹泻/体重耐受台账（D5）</h2><p>并置呈现处方体重档依从率、每日排便事件、稀便/便秘性状及 30 天体重波动，绝不输出停药或减量建议</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-trofinetide">＋ 登记曲非奈肽与排便耐受</button></div>' +
        '<ul class="list">' + (list.map(function (m) {
          return '<li><div><strong>' + esc(m.loggedOn) + ' · ' + esc(m.regimenNameVerbatim || '曲非奈肽随访') + ' · 依从 ' + fmtNum(m.adherencePct, 0) + '% · 排便 ' + fmtNum(m.dailyStoolCount, 1) + ' 次/天（' + esc(m.stoolFormText || '—') + '） · 体重 ' + fmtNum(m.weightKgSnapshot, 1) + ' kg（30天 ' + fmtNum(m.weightChange30dPct, 1) + '%）</strong>' +
            '<p class="item-body">胃肠耐受与吞气观察：' + esc(m.bloatingAirSwallowNote || '—') + ' ｜ 医生调整原话：' + esc(m.giManagementVerbatim || '—') + '</p>' +
            '<small>给药方式：' + esc(m.weightTierDoseVerbatim || '—') + ' · 记录人：' + esc(m.recorderRole || '代记家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无曲非奈肽与排便耐受记录</li>') + '</ul>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>曲非奈肽、脊柱侧弯 Cobb 角支具与胃造瘘 PEG 状态变更历程（同步一图秀泳道）</h2><p>脊柱 Cobb 角绑定体位可比组（D4），喂养方式记录状态变更史（D5）；选哪一项方案，这一句需要问你的医生</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新干预/状态变更</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '记录中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenOrGoalText || t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.positionOrMethodText ? ' · 体位/方法：' + esc(t.positionOrMethodText) : '') + (t.cobbAngleDegVerbatim != null ? ' · Cobb ' + fmtNum(t.cobbAngleDegVerbatim, 0) + '°' : '') + (t.pegCaloriesKcal != null ? ' · PEG ' + fmtNum(t.pegCaloriesKcal, 0) + ' kcal/天' : '') + (t.observationNote ? ' · ' + esc(t.observationNote) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无干预/康复记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新干预/状态变更</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'hand_split') {
      var hList = filterPublicRecords(prof.handStereotypyLogs)
      var hUse = labsFor(prof, 'PURPOSEFUL_HAND_GRASP_COUNT', 'all').pop()
      var hMin = labsFor(prof, 'HAND_STEREOTYPY_MIN_DAY', 'all').pop()
      var hSplint = labsFor(prof, 'ELBOW_SPLINT_REHAB_MIN', 'all').pop()
      return '<section class="card">' +
        '<div class="card-head"><div><h2>手部刻板搓手/绞手 vs 有目的性手功能两栏分列（D2 · 绝不合成单一手功能总分）</h2><p>按家庭实际观察与治疗师记录次数统计（非全天视频监测），分别记录有目的抓握/拍开关与中线刻板搓手/绞手时长及肘夹板训练</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hand">＋ 登记手功能与刻板两栏记录</button></div>' +
        '<div class="grid two">' +
          '<div class="stat-box"><span>左栏 · 有目的性手部使用（抓勺 / 拍沟通开关）</span><strong>' + (hUse ? fmtNum(hUse.value, 0) + ' 次/天' : '—') + '</strong><small>单侧肘部夹板/前臂托板训练：' + (hSplint ? fmtNum(hSplint.value, 0) + ' 分钟/天' : '—') + ' · 仅按记录次数统计</small></div>' +
          '<div class="stat-box"><span>右栏 · 手部刻板动作（洗手式搓手/绞手/咬手）</span><strong>' + (hMin ? fmtNum(hMin.value, 0) + ' 分钟/天' : '—') + '</strong><small>绝不与左栏加权成「手功能总分」，两栏各自展示趋势与皮肤护理</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">两栏历史观察与护手记录（' + hList.length + ' 条）</h3>' +
        '<ul class="list">' + (hList.map(function (h) {
          return '<li><div><strong>' + esc(h.observedOn) + ' · 离散分级 ' + esc(h.purposefulUseLevel != null ? h.purposefulUseLevel + ' 级' : '—') + ' · 目的手用 ' + fmtNum(h.purposefulGraspCount, 0) + ' 次/天 · 刻板搓手 ' + fmtNum(h.stereotypyMinutesDay, 0) + ' 分钟/天 · 肘夹板 ' + fmtNum(h.elbowSplintMinutes, 0) + ' 分钟/天</strong>' +
            '<p class="item-body">目的场景：' + esc(h.purposefulSceneText || '—') + ' ｜ 刻板形态：' + esc(h.stereotypyTypesText || '—') + '</p>' +
            '<small>护手护理：' + esc(h.skinProtectionNote || '—') + ' · 观察口径：' + esc(h.assessedByRole || '家长观察') + ' · 记录人：' + esc(h.recorderRole || '家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无手功能两栏记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'breath_seizure_qtc') {
      var brList = filterPublicRecords(prof.awakeBreathingQtcLogs)
      var szList = filterPublicRecords(prof.seizureVeegLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>清醒期呼吸事件/心电图 QTc vs 共患癫痫发作分轨台账（D1 / D7）</h2><p>清醒期屏气/过度换气与癫痫发作严格分表分轨，绝不合并总数；心电图 QTc 只抄报告日期、原值与结论，绝不生成药物黑名单</p></div>' +
        '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-breathing-qtc">＋ 记呼吸事件 / QTc</button><button type="button" class="btn-primary" data-action="add-seizure">＋ 记癫痫发作（家长原话）</button></div></div>' +
        '<h3 class="sub-h3">轨 A · 共患癫痫发作与 V-EEG 记录（不含呼吸事件）</h3>' +
        '<ul class="list">' + (szList.map(function (s) {
          return '<li><div><strong>' + esc(s.occurredOn) + (s.occurredTime ? ' ' + esc(s.occurredTime) : '') + ' · 每周 ' + fmtNum(s.seizureWeeklyFreq, 1) + ' 次/周 · 持续 ' + fmtNum(s.durationSec, 0) + ' 秒（' + esc(s.wakeSleepState || '清醒期') + '）</strong>' +
            '<p class="item-body">家长原话描述：' + esc(s.seizureDescVerbatim || '—') + '</p>' +
            '<small>V-EEG 抄录：' + esc(s.veegBackgroundVerbatim || '—') + ' ' + esc(s.veegDischargeVerbatim || '') + ' · 用药：' + esc(s.aedContextVerbatim || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无癫痫发作轨记录</li>') + '</ul>' +
        '<h3 class="sub-h3">轨 B · 清醒期屏气/过度换气与心电图 QTc 报告原值照录（D7 无黑名单）</h3>' +
        '<ul class="list">' + (brList.map(function (b) {
          return '<li><div><strong>' + esc(b.recordedOn) + ' · ' + esc(b.breathingSubtypeText || '清醒呼吸/QTc') + ' · 屏气 ' + fmtNum(b.breathHoldWeeklyFreq, 0) + ' 次/周 · 过度换气 ' + fmtNum(b.hyperventWeeklyFreq, 0) + ' 次/周 · QTc ' + fmtNum(b.ecgQtcMsVerbatim, 0) + ' ms</strong>' +
            '<p class="item-body">自主神经观察：' + esc(b.autonomicColorTempNote || '—') + ' ｜ 心电图原句：' + esc(b.ecgReportTextVerbatim || '—') + '</p>' +
            '<small>机构：' + esc(b.org || '家长代记') + ' · 记录人：' + esc(b.recorderRole || '家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无清醒期呼吸与 QTc 记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'aac_milestones') {
      var aacList = filterPublicRecords(prof.aacEyegazeLogs)
      var ms = milestoneCounts(prof)
      var dir = data().DEV_MILESTONES || []
      var msMap = {}
      ;(prof.milestones || []).forEach(function (m) { msMap[m.code] = m })
      var msRows = dir.map(function (d) {
        var row = msMap[d.code] || { state: 'not', date: '', note: '从未观察到', recorder: '代记家长' }
        var cur = state.milestoneOverride[prof.id + '|' + d.code] || row.state
        var btns = [
          { id: 'got', label: '已获得' },
          { id: 'not', label: '未获得' },
          { id: 'lost', label: '丢失' }
        ].map(function (st) {
          return '<button type="button" class="btn-mini' + (cur === st.id ? ' active' : '') + '" data-ms-code="' + esc(d.code) + '" data-ms-state="' + esc(st.id) + '">' + esc(st.label) + '</button>'
        }).join(' ')
        return '<tr><td><strong>' + esc(d.name) + '</strong></td><td>' + btns + '</td><td>' + esc(cur === 'not' ? '—' : (row.date || '已记录')) + '</td><td>' + esc(row.note || '—') + '</td><td>' + esc(row.recorder || '家长') + '</td></tr>'
      }).join('')

      return '<section class="card">' +
        '<div class="card-head"><div><h2>眼动仪 AAC 非口语沟通（D3 · 标明「谁在说」）与 12 项技能三态清单（0 发育商）</h2><p>强制区分患者本人表达（patient）、照护者转述（caregiver_proxy）与设备日志（device）；12 项技能互斥三态和等于 ' + ms.total + ' 项</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-aac">＋ 登记眼动仪 AAC 表达</button></div>' +
        '<h3 class="sub-h3">眼动仪 AAC 与视线停留（Dwell Time）记录（' + aacList.length + ' 条）</h3>' +
        '<ul class="list">' + (aacList.map(function (a) {
          return '<li><div><strong>' + esc(a.observedOn) + ' · ' + esc(a.commChannelText) + ' · AAC 分级 ' + esc(a.aacCommLevel != null ? a.aacCommLevel + ' 级' : '—') + ' · 视线停留 ' + fmtNum(a.dwellTimeSec, 1) + ' 秒 · 有效表达 ' + fmtNum(a.validExpressionCount, 0) + ' 次/天</strong> <span class="tag ok">' + esc(sourceRoleLabel(a.expressionSourceRole)) + '</span>' +
            '<p class="item-body">表达内容原文：' + esc(a.expressedIntentVerbatim) + '</p>' +
            '<small>设备与环境条件：' + esc(a.aacDeviceModelNote || '—') + ' · 是否被理解：' + esc(a.understoodState === 'yes' ? '是' : (a.understoodState === 'partial' ? '部分' : '否')) + '</small></div></li>'
        }).join('') || '<li class="muted">暂无眼动仪 AAC 记录</li>') + '</ul>' +
        '<h3 class="sub-h3">12 项发育与退行技能三态对照（已获得 ' + ms.got + ' / 未获得 ' + ms.not + ' / 丢失 ' + ms.lost + '）</h3>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>技能条目（12 项）</th><th>三态切换（点击更新）</th><th>首次获得/丢失日期</th><th>家长原话备注</th><th>记录人</th></tr></thead><tbody>' + msRows + '</tbody></table></div>' +
      '</section>'
    }

    var items = data().SCREEN_ITEMS || []
    var states = data().SCREEN_STATES || []
    var map = {}
    ;(prof.screens || []).forEach(function (r) { map[r[0]] = { st: r[1], dt: r[2], res: r[3], ref: r[4] } })
    var rowsHtml = items.map(function (it) {
      var row = map[it.id] || { st: 'none', dt: '—', res: '待家长登记', ref: '—' }
      var curSt = state.screenOverride[prof.id + '|' + it.id] || row.st
      var btns = states.map(function (st) {
        return '<button type="button" class="btn-mini' + (curSt === st.id ? ' active' : '') + '" data-screen-item="' + esc(it.id) + '" data-screen-state="' + esc(st.id) + '">' + esc(st.label) + '</button>'
      }).join(' ')
      return '<tr><td><strong>' + esc(it.name) + '</strong><small>' + esc(it.hint) + '</small></td><td>' + btns + '</td><td>' + esc(row.dt) + '</td><td>' + esc(row.res) + '</td><td>' + esc(row.ref) + '</td></tr>'
    }).join('')
    return '<section class="card">' +
      '<div class="card-head"><div><h2>10 项 Rett 多学科共病筛查流程矩阵（只记流程状态，0 正常/异常判定列）</h2><p>严格采用四档纯流程词表：未安排 / 已预约 / 已做·结果待核 / 已核对；表头与数据层不设任何临床判定列</p></div></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>多系统随访筛查条目</th><th>当前流程状态（点击切换）</th><th>最近日期</th><th>报告原文/家长备忘</th><th>来源</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供复诊与小儿神经内科主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.RettTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'rose' : 'yellow')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/随访内容：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>Rett 综合征临床研究粗筛对照（快照精选 ' + (state.trialSnapshotTotal || records.length) + ' 项 · 检索基线 101 条）</h2><p>仅对照客观快照字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/自然史研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="重点方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 Rett 重点方向</option>' +
          '<option value="rett_trofinetide"' + (state.trialPrefs.subtype === 'rett_trofinetide' ? ' selected' : '') + '>曲非奈肽（Trofinetide / Daybue）研究</option>' +
          '<option value="rett_gene_therapy"' + (state.trialPrefs.subtype === 'rett_gene_therapy' ? ' selected' : '') + '>AAV-MECP2（NGN-401 / TSHA-102 / 中国鞘内）基因替代</option>' +
          '<option value="rett_aac_rehab"' + (state.trialPrefs.subtype === 'rett_aac_rehab' ? ' selected' : '') + '>眼动仪 AAC 沟通与脊柱/PEG 康复随访</option>' +
          '<option value="rett_natural_registry"' + (state.trialPrefs.subtype === 'rett_natural_registry' ? ' selected' : '') + '>IRSF 国际自然史与纵向队列</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / Trofinetide / MECP2 / NGN-401 / IRSF…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>当前在用药物与营养补充处方原话</h2><p>原话照录，工作台不改剂量、不做用药推荐，不生成心脏禁用清单；选哪一项调整这一句需要问你的医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 登记在用药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>启用于 ' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在用药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与多学科专科联络备忘</h2><p>记录小儿神经内科、小儿骨科、消化营养（PEG 门诊）、心内科与 AAC 康复科团队</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机报告文本解析（候选核对入库）</h2><p>粘贴心电图 QTc 报告、脊柱 Cobb 角 X 光报告、25-OH 维生素 D 或手功能/呼吸/AAC 文本，在本机抽取核心指标候选（in_use=0），核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\nQTc间期: 422 ms\n脊柱侧弯Cobb角: 12 °\n血清25-OH维生素D: 31.5 ng/mL\n视线停留时长: 1.3 秒"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查报告摘要（' + reps.length + ' 份）</h2><p>MECP2 基因检测、12 导联心电图 QTc、脊柱全长 X 光与 VEEG 报告原话摘录，可与指标趋势互证</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家长私密感受与照护心情区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '家长私密随记') + '</strong> <span class="tag">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '患儿家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>复诊前近三个月一页整理与待问清单（' + prep.length + ' 条）</h2><p>勾选并一键整理脱敏草稿，带去小儿神经内科/骨科/临床营养/康复联合门诊</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function ensureSettingsPageView() {
    if (pageView || typeof window.createPageView !== 'function') return pageView
    pageView = window.createPageView({ crumbRoot: '小蕾宝工作台' })
    pageView.define({
      key: 'settings',
      title: '全局显示偏好与本机资料配置',
      crumb: '全局设置',
      render: function (container) {
        var curTheme = THEMES[state.themeIdx] || 'healing-paper'
        container.innerHTML =
          '<div class="pv-inner">' +
            '<section class="pv-section">' +
              '<h2>1. 主题、字号与减少动效（仅存显示偏好，不存患者内容）</h2>' +
              '<p class="pv-note">夜间病房低照度看护或畏光场景可切换夜色主题；减少动效开启后 3D 翻面卡与曲线绘制直接呈现终态。</p>' +
              '<div class="toolbar">' +
                '<button type="button" class="btn-ghost" data-action="set-theme" data-theme="0">暖纸（默认）</button>' +
                '<button type="button" class="btn-ghost" data-action="set-theme" data-theme="1">临床青</button>' +
                '<button type="button" class="btn-ghost" data-action="set-theme" data-theme="2">夜色低照度</button>' +
                '<button type="button" class="btn-ghost" data-action="toggle-font">切换大字模式</button>' +
                '<button type="button" class="btn-ghost" data-action="toggle-motion">切换减少动效</button>' +
              '</div>' +
              '<p class="pv-note">当前主题：<b>' + esc(curTheme) + '</b> · 大字模式：<b>' + (state.largeFont ? '开启' : '标准') + '</b> · 动效：<b>' + (state.reduceMotion ? '减少动效' : '标准') + '</b></p>' +
            '</section>' +
            '<section class="pv-section">' +
              '<h2>2. 本机 SQLite 资料目录与私密三出口隔离说明</h2>' +
              '<p class="pv-note">本工作台数据保存在本机安全目录 SQLite 数据库（<code>rett_workbench.sqlite</code>）；宿主顶栏「配置目录」可切换专用文件夹（自动拒绝主目录本身、桌面、下载根目录与 tmp）。家长私密感受（<code>is_private=1</code>）在看板摘要、复诊导出与 AI 对话上下文三出口强制过滤。</p>' +
            '</section>' +
          '</div>'
      }
    })
    return pageView
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.RETT_LIVE_API) {
      fetch((window.RETT_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'open-settings') {
      var pv = ensureSettingsPageView()
      if (pv) pv.open('settings')
      return
    }
    if (act === 'set-theme') {
      var idx = Number(el.getAttribute('data-theme') || 0)
      state.themeIdx = idx % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
      showToast('已切换主题：' + THEMES[state.themeIdx])
      return
    }
    if (act === 'toggle-font') {
      state.largeFont = !state.largeFont
      document.documentElement.classList.toggle('large-font', state.largeFont)
      showToast(state.largeFont ? '已开启大字模式' : '已恢复标准字号')
      return
    }
    if (act === 'toggle-motion') {
      state.reduceMotion = !state.reduceMotion
      document.documentElement.setAttribute('data-motion', state.reduceMotion ? 'reduce' : 'full')
      showToast(state.reduceMotion ? '已开启减少动效' : '已恢复标准动效')
      return
    }

    if (act === 'create-subject') {
      openDialog('新建患儿/患者档案',
        '<label class="fld"><span>患儿称呼/姓名 *</span><input name="name" required placeholder="如：周小安（母亲代记）"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="0" max="100" placeholder="如：4"></label>' +
        '<label class="fld"><span>简要 MECP2 基因与随访标签</span><input name="tag" placeholder="如：MECP2 (Xq28) · 家长代记多学科随访"></label>' +
        '<label class="fld"><span>随访建档起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'rett-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建 Rett 综合征患儿家长代记随访档案',
            headline: v.name.trim() + ' 的本机家长代记 Rett 综合征随访档案，可陆续录入 MECP2 基因与四期原话、手刻板与目的手用两栏、清醒期呼吸与癫痫分轨及 9 组随访指标。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点',
            dashKeys: ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS'],
            mecp2Record: {}, handStereotypyLogs: [], awakeBreathingQtcLogs: [], trofinetideGiLogs: [], aacEyegazeLogs: [], seizureVeegLogs: [], treatments: [], labs: [], milestones: [], screens: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.RETT_LIVE_API) {
            fetch((window.RETT_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新患儿档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记随访指标测量/观察值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>测量/观察日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观测量或分级数值"></label>' +
        '<label class="fld"><span>随访阶段</span><input name="carePhase" placeholder="如：曲非奈肽维持复查 / 家庭周度记录"></label>' +
        '<label class="fld"><span>方法/体位/条件备注</span><input name="note" placeholder="如：仰卧位全长X光 / 眼动仪校准后"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '随访期', method: '手工登记', org: '家长代记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录多学科干预 / 支具 / PEG 状态变更（同步一图秀泳道）',
        '<label class="fld"><span>方案类别 *</span><select name="courseKind">' +
          '<option value="trofinetide_course">曲非奈肽口服溶液（Daybue 按体重档医嘱）</option>' +
          '<option value="aac_rehab_program">眼动仪 AAC 与手部肘夹板/PT/OT 康复</option>' +
          '<option value="spine_brace_ortho">脊柱侧弯 Cobb 角随访与 TLSO 支具</option>' +
          '<option value="peg_nutrition_mode">经皮内镜胃造瘘（PEG）喂养状态变更</option>' +
          '<option value="aed_regimen">共患抗癫痫发作药物（处方原话）</option>' +
          '<option value="other">其他多学科随访记录</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：定制 TLSO 支具 8h/d / 曲非奈肽维持"></label>' +
        '<label class="fld"><span>医嘱原文或变更原话</span><textarea name="regimenOrGoalText" rows="2" placeholder="如实记录何时改、改成什么及医生/家长原话"></textarea></label>' +
        '<label class="fld"><span>体位/测量方法可比组（D4/D5）</span><input name="positionOrMethodText" placeholder="如：坐位正位全长X光 / 仰卧位身长"></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（进行中可留空）</span><input name="endDate" type="date"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenOrGoalText: v.regimenOrGoalText || '', positionOrMethodText: v.positionOrMethodText || '', startDate: v.startDate || today, endDate: v.endDate || null, statusText: v.endDate ? '已完成' : '进行中', org: '家长代记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-hand') {
      openDialog('登记手部刻板动作 vs 目的性手用两栏记录（D2）',
        '<label class="fld"><span>日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>手部刻板与目的功能分级（0–4 级）</span><input name="purposefulUseLevel" type="number" min="0" max="4" value="2"></label>' +
        '<label class="fld"><span>有目的手用次数（次/天）</span><input name="purposefulGraspCount" type="number" min="0" value="12"></label>' +
        '<label class="fld"><span>有目的手用具体场景</span><input name="purposefulSceneText" placeholder="如：佩戴肘夹板扶握勺柄/拍大号声光开关"></label>' +
        '<label class="fld"><span>刻板搓手/绞手每日累计分钟（分钟/天）</span><input name="stereotypyMinutesDay" type="number" min="0" value="65"></label>' +
        '<label class="fld"><span>刻板动作形态原话</span><input name="stereotypyTypesText" value="中线洗手式搓手/绞手"></label>' +
        '<label class="fld"><span>肘夹板训练时长（分钟/天）</span><input name="elbowSplintMinutes" type="number" min="0" value="35"></label>',
        function (v) {
          var rec = { observedOn: v.observedOn || today, purposefulUseLevel: Number(v.purposefulUseLevel || 2), purposefulGraspCount: v.purposefulGraspCount !== '' ? Number(v.purposefulGraspCount) : null, purposefulSceneText: v.purposefulSceneText || '', stereotypyTypesText: v.stereotypyTypesText || '', stereotypyMinutesDay: v.stereotypyMinutesDay !== '' ? Number(v.stereotypyMinutesDay) : null, elbowSplintMinutes: v.elbowSplintMinutes !== '' ? Number(v.elbowSplintMinutes) : null, assessedByRole: '家长观察', recorderRole: '代记家长' }
          persistRecord('hand_stereotypy', rec, function (p) { p.handStereotypyLogs = [rec].concat(p.handStereotypyLogs || []) })
        })
      return
    }

    if (act === 'add-breathing-qtc') {
      openDialog('登记清醒期呼吸事件或心电图 QTc 原值（D1 / D7）',
        '<label class="fld"><span>日期 *</span><input name="recordedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>呼吸表现描述</span><input name="breathingSubtypeText" value="清醒期屏气 / 过度换气"></label>' +
        '<label class="fld"><span>呼吸节律分级（0–4 级）</span><input name="breathingSpellLevel" type="number" min="0" max="4" value="1"></label>' +
        '<label class="fld"><span>每周屏气次数（次/周）</span><input name="breathHoldWeeklyFreq" type="number" min="0" value="2"></label>' +
        '<label class="fld"><span>每周过度换气次数（次/周）</span><input name="hyperventWeeklyFreq" type="number" min="0" value="2"></label>' +
        '<label class="fld"><span>心电图 QTc 原值（ms，无则留空）</span><input name="ecgQtcMsVerbatim" type="number"></label>' +
        '<label class="fld"><span>自主神经或心电报告原句照录</span><textarea name="ecgReportTextVerbatim" rows="2"></textarea></label>',
        function (v) {
          var rec = { recordedOn: v.recordedOn || today, recordKind: v.ecgQtcMsVerbatim ? 'ecg_qtc' : 'awake_breathing', breathingSpellLevel: Number(v.breathingSpellLevel || 1), breathingSubtypeText: v.breathingSubtypeText || '清醒期呼吸事件', breathHoldWeeklyFreq: v.breathHoldWeeklyFreq !== '' ? Number(v.breathHoldWeeklyFreq) : null, hyperventWeeklyFreq: v.hyperventWeeklyFreq !== '' ? Number(v.hyperventWeeklyFreq) : null, ecgQtcMsVerbatim: v.ecgQtcMsVerbatim !== '' ? Number(v.ecgQtcMsVerbatim) : null, ecgReportTextVerbatim: v.ecgReportTextVerbatim || '', wakeSleepState: '清醒期', org: '家长代记', recorderRole: '代记家长' }
          persistRecord('breathing_qtc', rec, function (p) { p.awakeBreathingQtcLogs = [rec].concat(p.awakeBreathingQtcLogs || []) })
        })
      return
    }

    if (act === 'add-seizure') {
      openDialog('记一条共患癫痫发作轨日志（D1 · 只收家长原话，不与呼吸事件合并）',
        '<label class="fld"><span>日期 *</span><input name="occurredOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>发生时刻</span><input name="occurredTime" placeholder="如：21:05"></label>' +
        '<label class="fld"><span>发作表现（家长原话，无预设分型下拉）*</span><textarea name="seizureDescVerbatim" rows="2" required placeholder="如：眼神发直叫不应，右手微紧，约 20 秒缓过来"></textarea></label>' +
        '<label class="fld"><span>每周发作次数（次/周）</span><input name="seizureWeeklyFreq" type="number" step="0.5" value="1"></label>' +
        '<label class="fld"><span>单次持续秒数（秒）</span><input name="durationSec" type="number" min="1" value="25"></label>' +
        '<label class="fld"><span>当时状态（清醒期 / 睡眠期 / 刚醒时）</span><input name="wakeSleepState" value="清醒期"></label>',
        function (v) {
          var rec = { occurredOn: v.occurredOn || today, occurredTime: v.occurredTime || '', seizureDescVerbatim: v.seizureDescVerbatim.trim(), seizureWeeklyFreq: v.seizureWeeklyFreq !== '' ? Number(v.seizureWeeklyFreq) : null, durationSec: v.durationSec !== '' ? Number(v.durationSec) : null, wakeSleepState: v.wakeSleepState || '清醒期', recorderRole: '代记家长', org: '家长代记' }
          persistRecord('seizure_veeg', rec, function (p) { p.seizureVeegLogs = [rec].concat(p.seizureVeegLogs || []) })
        })
      return
    }

    if (act === 'add-trofinetide') {
      openDialog('登记曲非奈肽（Trofinetide）给药与排便/体重耐受',
        '<label class="fld"><span>日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>方案与体重分档原话</span><input name="regimenNameVerbatim" value="曲非奈肽口服溶液（处方体重档随餐）"></label>' +
        '<label class="fld"><span>处方依从率 (%)</span><input name="adherencePct" type="number" min="0" max="100" value="96"></label>' +
        '<label class="fld"><span>每日排便次数（次/天）</span><input name="dailyStoolCount" type="number" step="0.5" value="1.5"></label>' +
        '<label class="fld"><span>大便性状原话</span><input name="stoolFormText" value="成形软便"></label>' +
        '<label class="fld"><span>当日清晨体重 (kg)</span><input name="weightKgSnapshot" type="number" step="0.1"></label>' +
        '<label class="fld"><span>胃肠观察或医生调整原话</span><input name="giManagementVerbatim"></label>',
        function (v) {
          var rec = { loggedOn: v.loggedOn || today, regimenNameVerbatim: v.regimenNameVerbatim || '曲非奈肽随访', adherencePct: v.adherencePct !== '' ? Number(v.adherencePct) : null, dailyStoolCount: v.dailyStoolCount !== '' ? Number(v.dailyStoolCount) : null, stoolFormText: v.stoolFormText || '', weightKgSnapshot: v.weightKgSnapshot !== '' ? Number(v.weightKgSnapshot) : null, giManagementVerbatim: v.giManagementVerbatim || '', recorderRole: '代记家长' }
          persistRecord('trofinetide_gi', rec, function (p) { p.trofinetideGiLogs = [rec].concat(p.trofinetideGiLogs || []) })
        })
      return
    }

    if (act === 'add-aac') {
      openDialog('登记眼动仪 AAC 与非口语沟通记录（D3 · 必标来源）',
        '<label class="fld"><span>日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>表达来源（谁在说）*</span><select name="expressionSourceRole"><option value="patient">患者本人表达（patient）</option><option value="caregiver_proxy">照护者转述（caregiver_proxy）</option><option value="device">眼动设备日志（device）</option></select></label>' +
        '<label class="fld"><span>沟通渠道</span><input name="commChannelText" value="红外眼动仪 AAC"></label>' +
        '<label class="fld"><span>AAC 沟通分级（0–4 级）</span><input name="aacCommLevel" type="number" min="0" max="4" value="2"></label>' +
        '<label class="fld"><span>目标视线停留触发时长 Dwell Time (秒)</span><input name="dwellTimeSec" type="number" step="0.1" value="1.3"></label>' +
        '<label class="fld"><span>当日有效表达次数（次/天）</span><input name="validExpressionCount" type="number" min="0" value="15"></label>' +
        '<label class="fld"><span>具体表达内容与场景原话 *</span><textarea name="expressedIntentVerbatim" rows="2" required placeholder="如：自主凝视点选「喝温水」「听儿歌」"></textarea></label>',
        function (v) {
          var rec = { observedOn: v.observedOn || today, expressionSourceRole: v.expressionSourceRole || 'patient', commChannelText: v.commChannelText || '眼动仪 AAC', aacCommLevel: Number(v.aacCommLevel || 2), dwellTimeSec: v.dwellTimeSec !== '' ? Number(v.dwellTimeSec) : null, validExpressionCount: v.validExpressionCount !== '' ? Number(v.validExpressionCount) : null, expressedIntentVerbatim: v.expressedIntentVerbatim.trim(), understoodState: 'yes' }
          persistRecord('aac_eyegaze', rec, function (p) { p.aacEyegazeLogs = [rec].concat(p.aacEyegazeLogs || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增联合门诊待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问小儿神经内科/骨科/临床营养科/康复科医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联来源</span><input name="sourceRef" placeholder="如：呼吸与癫痫分轨 / 曲非奈肽耐受 / 脊柱 Cobb 角"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条家长私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：照护疲惫或孩子用眼动仪表达愿望时的欣慰"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '家长私密随记', body: v.body.trim(), author: '患儿家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('登记在用药物医嘱原话',
        '<label class="fld"><span>药物名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>医嘱用法原话</span><input name="schedule" placeholder="如：按小儿神经内科处方原话照录"></label>' +
        '<label class="fld"><span>备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_12导联心电图QTc报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：小儿神经内科 / 小儿骨科 / 营养科 / 康复科"></label>' +
        '<label class="fld"><span>门诊/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.RETT_LIVE_API) {
            fetch((window.RETT_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出 Rett 核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var scrBtn = ev.target.closest('[data-screen-item]')
      if (scrBtn) {
        var sid = scrBtn.getAttribute('data-screen-item')
        var sst = scrBtn.getAttribute('data-screen-state')
        state.screenOverride[currentProfile().id + '|' + sid] = sst
        render()
        showToast('已更新该共病筛查流程状态')
        return
      }

      var msBtn = ev.target.closest('[data-ms-code]')
      if (msBtn) {
        var mcode = msBtn.getAttribute('data-ms-code')
        var mst = msBtn.getAttribute('data-ms-state')
        state.milestoneOverride[currentProfile().id + '|' + mcode] = mst
        render()
        showToast('已更新技能三态（0 发育商）')
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) {
          if (state.sel.length >= 6) { t.checked = false; showToast('同屏最多勾选 6 项指标'); return }
          state.sel.push(k)
        }
        if (!t.checked && idx >= 0) {
          if (state.sel.length === 1) { t.checked = true; showToast('至少保留 1 项指标'); return }
          state.sel.splice(idx, 1)
        }
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render()
      }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'trial-kw') {
        state.trialPrefs.keyword = ev.target.value
        render()
      }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
      showToast('已切换主题：' + THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.documentElement.classList.toggle('large-font', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.RETT_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    ensureSettingsPageView()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.RETT_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.RETT_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.RETT_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[rettpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.RETT_APP) {
      window.RETT_APP.state.trialRecords = t.records
      if (t.total) window.RETT_APP.state.trialSnapshotTotal = t.total
      if (window.RETT_APP.state.page === 'trials') window.RETT_APP.render()
    }
  }).catch(function () {})
})()
