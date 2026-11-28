/**
 * 小蕾宝 RettPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实患儿档案写 is_demo = 0 与林小蕾/赵小婉演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  const seed = sandbox.window.DEMO_DATA || sandbox.window.RETT_DEMO
  if (!seed) throw new Error('demo-data.js 未导出 DEMO_DATA / RETT_DEMO')
  _cachedSeed = seed
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'mecp2_genetic_profiles', 'hand_stereotypy_logs', 'awake_breathing_qtc_logs',
  'trofinetide_gi_logs', 'aac_eyegaze_logs', 'seizure_veeg_logs', 'scoliosis_peg_rehab_logs',
  'feelings_logs', 'visit_prep_items', 'trials_matches', 'viewpoints', 'reports',
  'hospitals', 'documents', 'meds', 'profile_facts', 'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'hand_stereotypy_func', title: '1. 手部刻板动作与目的性手功能' },
  { key: 'breathing_qtc_autonomic', title: '2. 清醒期呼吸节律异常与 QTc 心电监测' },
  { key: 'aac_eyegaze_comm', title: '3. 眼动仪 AAC 沟通与视线停留' },
  { key: 'trofinetide_gi_tol', title: '4. 曲非奈肽口服液依从与腹泻/体重耐受' },
  { key: 'seizure_veeg_aeds', title: '5. 共患癫痫发作与 V-EEG 脑电随访' },
  { key: 'spine_cobb_bone', title: '6. 脊柱侧弯 Cobb 角与骨代谢随访' },
  { key: 'peg_growth_nutrition', title: '7. 胃造瘘（PEG）喂养与生长发育营养' },
  { key: 'motor_stage_mobility', title: '8. 四期运动能力与坐站步行耐受' },
  { key: 'sleep_rehab_caregiver', title: '9. 睡眠节律、康复打卡与照护者负荷' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#a4443c', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGeno = db.prepare(`INSERT INTO mecp2_genetic_profiles
      (profile_key, specimen_date, gene_symbol, exon_region, cdna_change_verbatim, protein_change_verbatim,
       variant_class_verbatim, parental_origin_note, hagberg_phase_verbatim, phase_source_verbatim,
       phase_stated_on, caregiver_proxy_text, report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insHand = db.prepare(`INSERT INTO hand_stereotypy_logs
      (profile_key, observed_on, purposeful_use_level, purposeful_grasp_count, purposeful_scene_text,
       stereotypy_types_text, stereotypy_minutes_day, elbow_splint_minutes, skin_protection_note,
       assessed_by_role, recorder_role, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insBreathQtc = db.prepare(`INSERT INTO awake_breathing_qtc_logs
      (profile_key, recorded_on, record_kind, breathing_spell_level, breathing_subtype_text,
       breath_hold_weekly_freq, hypervent_weekly_freq, duration_sec, wake_sleep_state,
       autonomic_color_temp_note, ecg_hr_bpm, ecg_qt_ms_verbatim, ecg_qtc_ms_verbatim,
       ecg_report_text_verbatim, org, recorder_role, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insTrof = db.prepare(`INSERT INTO trofinetide_gi_logs
      (profile_key, logged_on, regimen_name_verbatim, weight_tier_dose_verbatim, adherence_pct,
       daily_stool_count, stool_form_text, bloating_air_swallow_note, weight_kg_snapshot,
       weight_change_30d_pct, gi_management_verbatim, recorder_role, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insAac = db.prepare(`INSERT INTO aac_eyegaze_logs
      (profile_key, observed_on, aac_comm_level, comm_channel_text, dwell_time_sec,
       valid_expression_count, expressed_intent_verbatim, expression_source_role, understood_state,
       aac_device_model_note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insSeizure = db.prepare(`INSERT INTO seizure_veeg_logs
      (profile_key, occurred_on, occurred_time, seizure_desc_verbatim, seizure_weekly_freq,
       duration_sec, wake_sleep_state, video_captured_flag, veeg_background_verbatim,
       veeg_discharge_verbatim, aed_context_verbatim, aed_adherence_pct, recorder_role, org, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insTreat = db.prepare(`INSERT INTO scoliosis_peg_rehab_logs
      (profile_key, course_kind, title, regimen_or_goal_text, modality_text, position_or_method_text,
       start_date, end_date, cobb_angle_deg_verbatim, brace_wear_hours, feeding_mode_state,
       peg_calories_kcal, assisted_walk_min_day, observation_note, status_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS
    const today = seed.TODAY || '2026-11-28'

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), today, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.mecp2Record && p.mecp2Record.cdnaChangeVerbatim) {
        const mr = p.mecp2Record
        insGeno.run(
          p.id, mr.specimenDate ?? null, mr.geneSymbol || 'MECP2', mr.exonRegion ?? 'Xq28',
          mr.cdnaChangeVerbatim, mr.proteinChangeVerbatim ?? null, mr.variantClassVerbatim || '',
          mr.parentalOriginNote ?? null, mr.hagbergPhaseVerbatim ?? null,
          mr.phaseSourceVerbatim ?? '病历原文', mr.phaseStatedOn ?? null,
          mr.caregiverProxyText ?? null, mr.reportOrg ?? null, mr.reportRef ?? null, today,
        )
        if (mr.subtypeLabel) insFact.run(p.id, 'rett_subtype_label', mr.subtypeLabel, today)
      }
      for (const h of p.handStereotypyLogs || []) {
        insHand.run(
          p.id, h.observedOn, h.purposefulUseLevel ?? null, h.purposefulGraspCount ?? null,
          h.purposefulSceneText ?? null, h.stereotypyTypesText ?? null,
          h.stereotypyMinutesDay ?? null, h.elbowSplintMinutes ?? null,
          h.skinProtectionNote ?? null, h.assessedByRole || '家长观察',
          h.recorderRole || '代记家长', h.private ? 1 : 0,
        )
      }
      for (const b of p.awakeBreathingQtcLogs || []) {
        insBreathQtc.run(
          p.id, b.recordedOn, b.recordKind || 'awake_breathing', b.breathingSpellLevel ?? null,
          b.breathingSubtypeText ?? null, b.breathHoldWeeklyFreq ?? null, b.hyperventWeeklyFreq ?? null,
          b.durationSec ?? null, b.wakeSleepState || '清醒期', b.autonomicColorTempNote ?? null,
          b.ecgHrBpm ?? null, b.ecgQtMsVerbatim ?? null, b.ecgQtcMsVerbatim ?? null,
          b.ecgReportTextVerbatim ?? null, b.org ?? null, b.recorderRole || '代记家长', b.private ? 1 : 0,
        )
      }
      for (const tg of p.trofinetideGiLogs || []) {
        insTrof.run(
          p.id, tg.loggedOn, tg.regimenNameVerbatim ?? null, tg.weightTierDoseVerbatim ?? null,
          tg.adherencePct ?? null, tg.dailyStoolCount ?? null, tg.stoolFormText ?? null,
          tg.bloatingAirSwallowNote ?? null, tg.weightKgSnapshot ?? null, tg.weightChange30dPct ?? null,
          tg.giManagementVerbatim ?? null, tg.recorderRole || '代记家长', tg.private ? 1 : 0,
        )
      }
      for (const ac of p.aacEyegazeLogs || []) {
        insAac.run(
          p.id, ac.observedOn, ac.aacCommLevel ?? null, ac.commChannelText || '眼动仪 AAC',
          ac.dwellTimeSec ?? null, ac.validExpressionCount ?? null, ac.expressedIntentVerbatim || '',
          ac.expressionSourceRole || 'patient', ac.understoodState || 'yes',
          ac.aacDeviceModelNote ?? null, ac.private ? 1 : 0,
        )
      }
      for (const sz of p.seizureVeegLogs || []) {
        insSeizure.run(
          p.id, sz.occurredOn, sz.occurredTime ?? null, sz.seizureDescVerbatim || '家长原话发作记录',
          sz.seizureWeeklyFreq ?? null, sz.durationSec ?? null, sz.wakeSleepState || '清醒期',
          sz.videoCapturedFlag ? 1 : 0, sz.veegBackgroundVerbatim ?? null, sz.veegDischargeVerbatim ?? null,
          sz.aedContextVerbatim ?? null, sz.aedAdherencePct ?? null, sz.recorderRole || '代记家长',
          sz.org ?? null, sz.private ? 1 : 0,
        )
      }
      for (const t of p.treatments || []) {
        insTreat.run(
          p.id, t.courseKind || 'other', t.title, t.regimenOrGoalText ?? t.regimenText ?? null,
          t.modalityText ?? null, t.positionOrMethodText ?? null, t.startDate, t.endDate ?? null,
          t.cobbAngleDegVerbatim ?? null, t.braceWearHours ?? null, t.feedingModeState ?? null,
          t.pegCaloriesKcal ?? null, t.assistedWalkMinDay ?? null, t.observationNote ?? t.note ?? null,
          t.statusText || '进行中', t.org ?? null, today,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? today, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '患儿家长', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, today)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, today)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, today)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, today,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', today,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genoRow = db.prepare('SELECT * FROM mecp2_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'rett_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const mecp2Record = genoRow ? {
    specimenDate: genoRow.specimen_date,
    geneSymbol: genoRow.gene_symbol,
    exonRegion: genoRow.exon_region,
    cdnaChangeVerbatim: genoRow.cdna_change_verbatim,
    proteinChangeVerbatim: genoRow.protein_change_verbatim,
    variantClassVerbatim: genoRow.variant_class_verbatim,
    parentalOriginNote: genoRow.parental_origin_note,
    hagbergPhaseVerbatim: genoRow.hagberg_phase_verbatim,
    phaseSourceVerbatim: genoRow.phase_source_verbatim,
    phaseStatedOn: genoRow.phase_stated_on,
    caregiverProxyText: genoRow.caregiver_proxy_text,
    reportOrg: genoRow.report_org,
    reportRef: genoRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genoRow.variant_class_verbatim || '',
  } : null

  const handStereotypyLogs = db.prepare('SELECT * FROM hand_stereotypy_logs WHERE profile_key = ? ORDER BY observed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    purposefulUseLevel: r.purposeful_use_level,
    purposefulGraspCount: r.purposeful_grasp_count,
    purposefulSceneText: r.purposeful_scene_text,
    stereotypyTypesText: r.stereotypy_types_text,
    stereotypyMinutesDay: r.stereotypy_minutes_day,
    elbowSplintMinutes: r.elbow_splint_minutes,
    skinProtectionNote: r.skin_protection_note,
    assessedByRole: r.assessed_by_role,
    recorderRole: r.recorder_role,
    private: Boolean(r.is_private),
  }))

  const awakeBreathingQtcLogs = db.prepare('SELECT * FROM awake_breathing_qtc_logs WHERE profile_key = ? ORDER BY recorded_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    recordedOn: r.recorded_on,
    recordKind: r.record_kind,
    breathingSpellLevel: r.breathing_spell_level,
    breathingSubtypeText: r.breathing_subtype_text,
    breathHoldWeeklyFreq: r.breath_hold_weekly_freq,
    hyperventWeeklyFreq: r.hypervent_weekly_freq,
    durationSec: r.duration_sec,
    wakeSleepState: r.wake_sleep_state,
    autonomicColorTempNote: r.autonomic_color_temp_note,
    ecgHrBpm: r.ecg_hr_bpm,
    ecgQtMsVerbatim: r.ecg_qt_ms_verbatim,
    ecgQtcMsVerbatim: r.ecg_qtc_ms_verbatim,
    ecgReportTextVerbatim: r.ecg_report_text_verbatim,
    org: r.org,
    recorderRole: r.recorder_role,
    private: Boolean(r.is_private),
  }))

  const trofinetideGiLogs = db.prepare('SELECT * FROM trofinetide_gi_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    regimenNameVerbatim: r.regimen_name_verbatim,
    weightTierDoseVerbatim: r.weight_tier_dose_verbatim,
    adherencePct: r.adherence_pct,
    dailyStoolCount: r.daily_stool_count,
    stoolFormText: r.stool_form_text,
    bloatingAirSwallowNote: r.bloating_air_swallow_note,
    weightKgSnapshot: r.weight_kg_snapshot,
    weightChange30dPct: r.weight_change_30d_pct,
    giManagementVerbatim: r.gi_management_verbatim,
    recorderRole: r.recorder_role,
    private: Boolean(r.is_private),
  }))

  const aacEyegazeLogs = db.prepare('SELECT * FROM aac_eyegaze_logs WHERE profile_key = ? ORDER BY observed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    aacCommLevel: r.aac_comm_level,
    commChannelText: r.comm_channel_text,
    dwellTimeSec: r.dwell_time_sec,
    validExpressionCount: r.valid_expression_count,
    expressedIntentVerbatim: r.expressed_intent_verbatim,
    expressionSourceRole: r.expression_source_role,
    understoodState: r.understood_state,
    aacDeviceModelNote: r.aac_device_model_note,
    private: Boolean(r.is_private),
  }))

  const seizureVeegLogs = db.prepare('SELECT * FROM seizure_veeg_logs WHERE profile_key = ? ORDER BY occurred_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    occurredOn: r.occurred_on,
    occurredTime: r.occurred_time,
    seizureDescVerbatim: r.seizure_desc_verbatim,
    seizureWeeklyFreq: r.seizure_weekly_freq,
    durationSec: r.duration_sec,
    wakeSleepState: r.wake_sleep_state,
    videoCapturedFlag: Boolean(r.video_captured_flag),
    veegBackgroundVerbatim: r.veeg_background_verbatim,
    veegDischargeVerbatim: r.veeg_discharge_verbatim,
    aedContextVerbatim: r.aed_context_verbatim,
    aedAdherencePct: r.aed_adherence_pct,
    recorderRole: r.recorder_role,
    org: r.org,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare('SELECT * FROM scoliosis_peg_rehab_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenOrGoalText: r.regimen_or_goal_text,
    regimenText: r.regimen_or_goal_text,
    modalityText: r.modality_text,
    positionOrMethodText: r.position_or_method_text,
    startDate: r.start_date,
    endDate: r.end_date,
    cobbAngleDegVerbatim: r.cobb_angle_deg_verbatim,
    braceWearHours: r.brace_wear_hours,
    feedingModeState: r.feeding_mode_state,
    pegCaloriesKcal: r.peg_calories_kcal,
    assistedWalkMinDay: r.assisted_walk_min_day,
    observationNote: r.observation_note,
    statusText: r.status_text,
    org: r.org,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS']),
    isDemo: Boolean(s.is_demo),
    mecp2Record,
    handStereotypyLogs,
    awakeBreathingQtcLogs,
    trofinetideGiLogs,
    aacEyegazeLogs,
    seizureVeegLogs,
    treatments,
    labs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('rett-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建 Rett 综合征患儿家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机家长代记 Rett 综合征随访档案，可陆续登记 MECP2 基因与四期原话、手部刻板与目的手用两栏、清醒期呼吸与癫痫分轨、曲非奈肽耐受、眼动仪 AAC 与脊柱侧弯随访。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['HAND_STEREOTYPY_FUNCTION_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'AAC_EYE_GAZE_COMM_GRADE', 'ECG_QTC_INTERVAL_MS']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.cdnaChangeVerbatim || input.variantClassVerbatim || input.hagbergPhaseVerbatim) {
    db.prepare(`INSERT INTO mecp2_genetic_profiles
      (profile_key, specimen_date, gene_symbol, exon_region, cdna_change_verbatim, protein_change_verbatim, variant_class_verbatim, hagberg_phase_verbatim, created_on)
      VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(
        key, anchorDate, String(input.geneSymbol || 'MECP2'), String(input.exonRegion || 'Xq28'),
        String(input.cdnaChangeVerbatim || '待补充 MECP2 c.DNA 变异原话'),
        input.proteinChangeVerbatim ?? null,
        String(input.variantClassVerbatim || 'Rett 综合征基因随访原话'),
        input.hagbergPhaseVerbatim ?? '未记录（需问医生）',
        today,
      )
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('干预/课程名称不能为空')
    const info = db.prepare(`INSERT INTO scoliosis_peg_rehab_logs
      (profile_key, course_kind, title, regimen_or_goal_text, modality_text, position_or_method_text, start_date, end_date, cobb_angle_deg_verbatim, brace_wear_hours, feeding_mode_state, peg_calories_kcal, assisted_walk_min_day, observation_note, status_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenOrGoalText ?? p.regimenText ?? null,
        p.modalityText ?? null, p.positionOrMethodText ?? null, p.startDate || today, p.endDate || null,
        p.cobbAngleDegVerbatim != null && p.cobbAngleDegVerbatim !== '' ? Number(p.cobbAngleDegVerbatim) : null,
        p.braceWearHours != null && p.braceWearHours !== '' ? Number(p.braceWearHours) : null,
        p.feedingModeState ?? null,
        p.pegCaloriesKcal != null && p.pegCaloriesKcal !== '' ? Number(p.pegCaloriesKcal) : null,
        p.assistedWalkMinDay != null && p.assistedWalkMinDay !== '' ? Number(p.assistedWalkMinDay) : null,
        p.observationNote ?? p.note ?? null, p.statusText || '进行中', p.org ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'hand_stereotypy') {
    const info = db.prepare(`INSERT INTO hand_stereotypy_logs
      (profile_key, observed_on, purposeful_use_level, purposeful_grasp_count, purposeful_scene_text, stereotypy_types_text, stereotypy_minutes_day, elbow_splint_minutes, skin_protection_note, assessed_by_role, recorder_role, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.observedOn || today,
        p.purposefulUseLevel != null && p.purposefulUseLevel !== '' ? Number(p.purposefulUseLevel) : null,
        p.purposefulGraspCount != null && p.purposefulGraspCount !== '' ? Number(p.purposefulGraspCount) : null,
        p.purposefulSceneText ?? null, p.stereotypyTypesText ?? null,
        p.stereotypyMinutesDay != null && p.stereotypyMinutesDay !== '' ? Number(p.stereotypyMinutesDay) : null,
        p.elbowSplintMinutes != null && p.elbowSplintMinutes !== '' ? Number(p.elbowSplintMinutes) : null,
        p.skinProtectionNote ?? null, p.assessedByRole || '家长观察', p.recorderRole || '代记家长', p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'breathing_qtc') {
    const info = db.prepare(`INSERT INTO awake_breathing_qtc_logs
      (profile_key, recorded_on, record_kind, breathing_spell_level, breathing_subtype_text, breath_hold_weekly_freq, hypervent_weekly_freq, duration_sec, wake_sleep_state, autonomic_color_temp_note, ecg_hr_bpm, ecg_qt_ms_verbatim, ecg_qtc_ms_verbatim, ecg_report_text_verbatim, org, recorder_role, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.recordedOn || today, p.recordKind || 'awake_breathing',
        p.breathingSpellLevel != null && p.breathingSpellLevel !== '' ? Number(p.breathingSpellLevel) : null,
        p.breathingSubtypeText ?? null,
        p.breathHoldWeeklyFreq != null && p.breathHoldWeeklyFreq !== '' ? Number(p.breathHoldWeeklyFreq) : null,
        p.hyperventWeeklyFreq != null && p.hyperventWeeklyFreq !== '' ? Number(p.hyperventWeeklyFreq) : null,
        p.durationSec != null && p.durationSec !== '' ? Number(p.durationSec) : null,
        p.wakeSleepState || '清醒期', p.autonomicColorTempNote ?? null,
        p.ecgHrBpm != null && p.ecgHrBpm !== '' ? Number(p.ecgHrBpm) : null,
        p.ecgQtMsVerbatim != null && p.ecgQtMsVerbatim !== '' ? Number(p.ecgQtMsVerbatim) : null,
        p.ecgQtcMsVerbatim != null && p.ecgQtcMsVerbatim !== '' ? Number(p.ecgQtcMsVerbatim) : null,
        p.ecgReportTextVerbatim ?? null, p.org ?? null, p.recorderRole || '代记家长', p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'trofinetide_gi') {
    const info = db.prepare(`INSERT INTO trofinetide_gi_logs
      (profile_key, logged_on, regimen_name_verbatim, weight_tier_dose_verbatim, adherence_pct, daily_stool_count, stool_form_text, bloating_air_swallow_note, weight_kg_snapshot, weight_change_30d_pct, gi_management_verbatim, recorder_role, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.regimenNameVerbatim || '曲非奈肽口服溶液（处方原话）',
        p.weightTierDoseVerbatim ?? null,
        p.adherencePct != null && p.adherencePct !== '' ? Number(p.adherencePct) : null,
        p.dailyStoolCount != null && p.dailyStoolCount !== '' ? Number(p.dailyStoolCount) : null,
        p.stoolFormText ?? null, p.bloatingAirSwallowNote ?? null,
        p.weightKgSnapshot != null && p.weightKgSnapshot !== '' ? Number(p.weightKgSnapshot) : null,
        p.weightChange30dPct != null && p.weightChange30dPct !== '' ? Number(p.weightChange30dPct) : null,
        p.giManagementVerbatim ?? null, p.recorderRole || '代记家长', p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'aac_eyegaze') {
    const info = db.prepare(`INSERT INTO aac_eyegaze_logs
      (profile_key, observed_on, aac_comm_level, comm_channel_text, dwell_time_sec, valid_expression_count, expressed_intent_verbatim, expression_source_role, understood_state, aac_device_model_note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.observedOn || today,
        p.aacCommLevel != null && p.aacCommLevel !== '' ? Number(p.aacCommLevel) : null,
        p.commChannelText || '眼动仪 AAC',
        p.dwellTimeSec != null && p.dwellTimeSec !== '' ? Number(p.dwellTimeSec) : null,
        p.validExpressionCount != null && p.validExpressionCount !== '' ? Number(p.validExpressionCount) : null,
        String(p.expressedIntentVerbatim || '眼动仪点选表达').trim(),
        p.expressionSourceRole || 'patient', p.understoodState || 'yes',
        p.aacDeviceModelNote ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'seizure_veeg') {
    const info = db.prepare(`INSERT INTO seizure_veeg_logs
      (profile_key, occurred_on, occurred_time, seizure_desc_verbatim, seizure_weekly_freq, duration_sec, wake_sleep_state, video_captured_flag, veeg_background_verbatim, veeg_discharge_verbatim, aed_context_verbatim, aed_adherence_pct, recorder_role, org, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.occurredOn || today, p.occurredTime ?? null,
        String(p.seizureDescVerbatim || '家长原话发作记录').trim(),
        p.seizureWeeklyFreq != null && p.seizureWeeklyFreq !== '' ? Number(p.seizureWeeklyFreq) : null,
        p.durationSec != null && p.durationSec !== '' ? Number(p.durationSec) : null,
        p.wakeSleepState || '清醒期', p.videoCapturedFlag ? 1 : 0,
        p.veegBackgroundVerbatim ?? null, p.veegDischargeVerbatim ?? null,
        p.aedContextVerbatim ?? null,
        p.aedAdherencePct != null && p.aedAdherencePct !== '' ? Number(p.aedAdherencePct) : null,
        p.recorderRole || '代记家长', p.org ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '患儿家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('文件名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('不支持的记录类型：' + kind)
}
