import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { openStore, closeStore, tableNames } from '../lib/db.mjs'

test('schema/0001_initial.sql 与 schema/schema.sql 逐字节一致且符合冻结 SHA-256', () => {
  const a = readFileSync(new URL('../schema/0001_initial.sql', import.meta.url))
  const b = readFileSync(new URL('../schema/schema.sql', import.meta.url))
  assert.equal(a.equals(b), true)
  const sha = createHash('sha256').update(a).digest('hex')
  const contract = readFileSync(new URL('../schema/freeze-contract.md', import.meta.url), 'utf8')
  assert.equal(contract.includes(sha), true, `freeze-contract.md 应包含 ${sha}`)
})

test('openStore 创建全部 17 张 Tsc 规范表且无判读列', () => {
  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    assert.equal(tables.length, 17, `应有 17 张表，实际 ${tables.length}: ${tables.join(',')}`)
    const forbidden = /\b(diagnosis|risk_level|eligible|suitability|match_score|is_conclusion|severity|severity_grade|tsc_score)\b/i
    for (const t of tables) {
      const cols = db.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name)
      for (const c of cols) {
        assert.equal(forbidden.test(c), false, `表 ${t} 不得包含判读列 ${c}`)
      }
    }
  } finally {
    closeStore(db)
  }
})
