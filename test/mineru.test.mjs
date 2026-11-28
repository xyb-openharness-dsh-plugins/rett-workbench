import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { extractObservationCandidates, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 本机文本抽取 Rett 核心指标、候选核对入库与 Token 优先级', () => {
  const txt = `2026-11-28
手部刻板动作每日时长: 135 分钟/天
心电图QTc间期: 432 ms
视线停留触发时长: 0.85 秒
脊柱侧弯Cobb角: 18 度`
  const cands = extractObservationCandidates(txt)
  assert.ok(cands.length >= 4)
  assert.ok(cands.some((c) => c.payload.metricCode === 'HAND_STEREOTYPY_MIN_DAY' && c.payload.valueNum === 135))
  assert.ok(cands.some((c) => c.payload.metricCode === 'ECG_QTC_INTERVAL_MS' && c.payload.valueNum === 432))

  const dir = mkdtempSync(join(tmpdir(), 'rett-mineru-'))
  const wb = new Workbench({ root: dir })
  try {
    wb.open()
    const imp = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'rett-clinic.txt', size: 120 }] })
    assert.equal(imp.ok, true)
    const ext = wb.mineruExtractLocal({ batchRowId: imp.batchRowId, name: 'rett-clinic.txt', text: txt })
    assert.ok(ext.candidates.length >= 4)
    const ver1 = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: [ext.candidates[0].candidateId] })
    assert.equal(ver1.accepted.length, 1)

    const tokenRes = resolveMineruToken({ readFileFn: () => 'file-tok', env: { MINERU_TOKEN: 'env-tok' } })
    assert.equal(tokenRes.source, 'file')
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
