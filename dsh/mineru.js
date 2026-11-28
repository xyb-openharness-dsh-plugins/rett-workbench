/**
 * MinerU 六部件（Rett 综合征 · 小蕾宝 RettPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 人工核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.rett-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'HAND_STEREOTYPY_FUNCTION_GRADE', names: ['手部刻板与目的功能分级', '手部刻板动作分级', 'HAND_STEREOTYPY_FUNCTION_GRADE'] },
  { code: 'HAND_STEREOTYPY_MIN_DAY', names: ['手部刻板动作每日时长', '搓手绞手时长', '手部刻板动作', 'HAND_STEREOTYPY_MIN_DAY'] },
  { code: 'PURPOSEFUL_HAND_GRASP_COUNT', names: ['每日有目的手用次数', '有目的性抓握次数', '有目的手用', 'PURPOSEFUL_HAND_GRASP_COUNT'] },
  { code: 'ELBOW_SPLINT_REHAB_MIN', names: ['肘部夹板手部训练时长', '肘部夹板训练', 'ELBOW_SPLINT_REHAB_MIN'] },
  { code: 'AUTONOMIC_BREATHING_SPELL_GRADE', names: ['清醒期自主神经呼吸分级', '呼吸节律观察分级', 'AUTONOMIC_BREATHING_SPELL_GRADE'] },
  { code: 'BREATH_HOLD_WEEKLY_FREQ', names: ['每周清醒期屏气次数', '每周屏气次数', 'BREATH_HOLD_WEEKLY_FREQ'] },
  { code: 'HYPERVENTILATION_WEEKLY_FREQ', names: ['每周清醒期过度换气次数', '每周过度换气次数', 'HYPERVENTILATION_WEEKLY_FREQ'] },
  { code: 'ECG_QTC_INTERVAL_MS', names: ['心电图QTc间期', 'QTc间期', 'QTc', 'ECG_QTC_INTERVAL_MS'] },
  { code: 'AAC_EYE_GAZE_COMM_GRADE', names: ['眼动仪AAC沟通分级', 'AAC沟通分级', 'AAC_EYE_GAZE_COMM_GRADE'] },
  { code: 'EYE_GAZE_DWELL_TIME_SEC', names: ['视线停留触发时长', '视线停留时长', 'Dwell Time', 'EYE_GAZE_DWELL_TIME_SEC'] },
  { code: 'AAC_VALID_EXPRESSIONS_DAY', names: ['每日AAC有效表达次数', '有效表达次数', 'AAC_VALID_EXPRESSIONS_DAY'] },
  { code: 'TROFINETIDE_ADHERENCE_PCT', names: ['曲非奈肽医嘱依从率', '曲非奈肽依从率', 'Trofinetide依从率', 'TROFINETIDE_ADHERENCE_PCT'] },
  { code: 'DAILY_STOOL_FREQ', names: ['每日排便次数', '排便次数', 'DAILY_STOOL_FREQ'] },
  { code: 'WEIGHT_CHANGE_30D_PCT', names: ['近30天体重变化率', '30天体重变化', 'WEIGHT_CHANGE_30D_PCT'] },
  { code: 'SEIZURE_WEEKLY_FREQ', names: ['每周癫痫样发作次数', '每周发作次数', 'SEIZURE_WEEKLY_FREQ'] },
  { code: 'SEIZURE_MAX_DURATION_SEC', names: ['单次最长发作时长', '单次发作时长', 'SEIZURE_MAX_DURATION_SEC'] },
  { code: 'AED_ADHERENCE_PCT', names: ['抗癫痫药依从率', 'AED依从率', 'AED_ADHERENCE_PCT'] },
  { code: 'SCOLIOSIS_COBB_ANGLE_DEG', names: ['脊柱侧弯Cobb角', 'Cobb角', 'SCOLIOSIS_COBB_ANGLE_DEG'] },
  { code: 'TLSO_BRACE_WEAR_HOURS', names: ['TLSO矫形支具佩戴时长', '支具佩戴时长', 'TLSO_BRACE_WEAR_HOURS'] },
  { code: 'SERUM_25OH_VITD', names: ['血清25-OH维生素D', '25-OH维生素D', '25(OH)D', 'SERUM_25OH_VITD'] },
  { code: 'WEIGHT_KG', names: ['体重', '清晨体重', 'WEIGHT_KG'] },
  { code: 'HEIGHT_CM', names: ['身高', '卧位身长', '立位身高', '身长', 'HEIGHT_CM'] },
  { code: 'HEAD_CIRCUMFERENCE_CM', names: ['头围', 'HEAD_CIRCUMFERENCE_CM'] },
  { code: 'BMI_KGM2', names: ['BMI', '体重指数', 'BMI_KGM2'] },
  { code: 'PEG_ENTERERAL_CALORIES_KCAL', names: ['胃造瘘每日热卡', 'PEG肠内营养热卡', '管饲热卡', 'PEG_ENTERERAL_CALORIES_KCAL'] },
  { code: 'ASSISTED_WALK_MIN_DAY', names: ['每日辅助步行与站立耐受', '辅助步行时长', 'ASSISTED_WALK_MIN_DAY'] },
  { code: 'NIGHT_CONTINUOUS_SLEEP_HOURS', names: ['夜间连续睡眠时长', '夜间连续睡眠', 'NIGHT_CONTINUOUS_SLEEP_HOURS'] },
  { code: 'REHAB_WEEKLY_SESSIONS', names: ['每周康复训练打卡次数', '每周康复打卡', 'REHAB_WEEKLY_SESSIONS'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μµ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
