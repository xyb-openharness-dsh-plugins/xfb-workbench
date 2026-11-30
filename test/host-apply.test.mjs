import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PLUGIN_ID, API_PREFIX } from '../lib/identity.js'

test('dsh/index.js 静态契约：导出 name/inject/apply/Config 且含 UI 前缀挂载', () => {
  const src = readFileSync(new URL('../dsh/index.js', import.meta.url), 'utf8')
  assert.ok(src.includes('export const name = PLUGIN_ID'))
  assert.ok(src.includes("export const inject = ['webServer', 'connection']"))
  assert.ok(src.includes('export function apply('))
  assert.ok(src.includes('export const Config = Schema.object('))
  assert.ok(src.includes('API_BASE_HOSTED'))
  assert.ok(src.includes("path: '/' + API_PREFIX"))
})

test('identity 常量与 cordis.patch.yml 保持一致（tsc-main / tsc）', () => {
  const patch = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
  assert.ok(patch.includes(`id: ${PLUGIN_ID}`))
  assert.ok(patch.includes(`dshHomePath('${API_PREFIX}')`))
})
