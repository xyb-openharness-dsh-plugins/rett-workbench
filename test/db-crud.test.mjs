import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种、建档、新增 Rett 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.ok(boot.profiles[0].name.includes('林小蕾'))
    assert.ok(boot.profiles[1].name.includes('赵小婉'))
    assert.ok(boot.profiles[0].mecp2Record.geneSymbol === 'MECP2')
    assert.ok(boot.profiles[1].mecp2Record.geneSymbol === 'MECP2')

    const dotsKeys = boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').map((m) => m.key).sort()
    assert.deepEqual(dotsKeys, ['AAC_EYE_GAZE_COMM_GRADE', 'AUTONOMIC_BREATHING_SPELL_GRADE', 'HAND_STEREOTYPY_FUNCTION_GRADE'])

    const created = createSubject(db, {
      name: '周小棠',
      ageYears: 4,
      tag: 'MECP2 · 家长代记',
      cdnaChangeVerbatim: 'c.502C>T (p.Arg168*)',
      variantClassVerbatim: 'MECP2 经典 Rett 致病变异',
      hagbergPhaseVerbatim: 'III 期（假稳定期）',
    })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'HAND_STEREOTYPY_MIN_DAY', value: 145, unit: '分钟/天' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'trofinetide_oral_solution', title: '曲非奈肽 BID 首月剂量滴定', startDate: '2026-11-20' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'hand_stereotypy', profileKey: created.profileKey, payload: { stereotypyVerbatim: '中线反复搓手绞手，夹板佩戴后减少（家长原话）', handStereotypyMinDay: 145, purposefulGraspCount: 8, functionGradeNum: 2 } })
    assert.equal(r3.ok, true)
    const r4 = saveHospital(db, { profileKey: created.profileKey, name: '示范儿童医学中心', dept: '小儿神经内科与罕见病多学科门诊' })
    assert.equal(r4.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
