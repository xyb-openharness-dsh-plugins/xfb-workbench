import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'

test('ui-parity：public/ 10 件与 prototypes/v0.1 定点移植产物完全一致', () => {
  const r = spawnSync(process.execPath, ['scripts/check-ui-parity.mjs'], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr || r.stdout)
})
