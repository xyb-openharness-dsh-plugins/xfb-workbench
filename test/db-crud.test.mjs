import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, addRecord, deleteSubject } from '../lib/db.mjs'

test('SQLite 演示种子播种 + 3 组 8 指标 + 新建/写入/删除闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_DEFS.length, 8)
    assert.equal(boot.METRIC_GROUPS.length, 3)
    assert.equal(boot.profiles[0].id, 'tsc-a')
    assert.equal(boot.profiles[1].id, 'tsc-b')
    const dots = boot.METRIC_DEFS.filter((d) => d.chartMode === 'dots').map((d) => d.key).sort()
    assert.deepEqual(dots, ['seizures_month', 'stomatitis_grade'])
    const b = boot.profiles[1]
    assert.equal(b.labs.filter((l) => l.metricKey === 'everolimus_trough').length, 5)
    assert.equal(b.treatments.map((t) => t.courseKind).sort().join(','), 'aml_sega_intervention,antiseizure,mtor_inhibitor,tand_development')

    const created = createSubject(db, { name: '测试患者', ageYears: 28, geneVariantText: 'TSC1 致病变异' })
    assert.equal(created.ok, true)
    assert.ok(created.profileKey.startsWith('tsc-'))

    const rec = addRecord(db, {
      kind: 'lab',
      profileKey: created.profileKey,
      payload: { metricKey: 'egfr', value: 92, date: '2026-11-30' },
    })
    assert.equal(rec.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
