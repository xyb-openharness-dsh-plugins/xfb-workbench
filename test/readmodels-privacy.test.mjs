import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit } from '../lib/db.mjs'
import { filterPublicRecords } from '../lib/privacy.mjs'

test('三出口私密隔离：filterPublicRecords 与 bootstrapForExit 强制排除 is_private=1', () => {
  const pub = filterPublicRecords([{ id: 1, is_private: 0 }, { id: 2, is_private: 1 }, { id: 3, private: true }])
  assert.equal(pub.length, 1)
  assert.equal(pub[0].id, 1)

  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    const exp = bootstrapForExit(db, 'export')
    for (const p of exp.profiles) {
      assert.equal(p.feelings.length, 0, '导出出口不得包含私密感受')
      assert.ok(p.privateCount >= 1, '应保留私密条数统计')
    }
  } finally {
    closeStore(db)
  }
})
