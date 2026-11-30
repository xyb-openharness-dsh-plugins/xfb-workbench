import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const code = readFileSync(new URL('../prototypes/v0.1/trial-match.js', import.meta.url), 'utf8')
const sandbox = { window: {} }
sandbox.globalThis = sandbox.window
runInNewContext(code, sandbox)
const { matchTrial } = sandbox.window.TrialMatch

test('TrialMatch：健康志愿者硬排除 pct=0、不足2项 pct=null、三态标 ?', () => {
  const hv = matchTrial({
    title: 'Phase 1 Pharmacokinetics Study of Oral mTOR Inhibitor in Healthy Volunteers',
    healthyVolunteers: true,
    acceptsHealthyVolunteersOnly: true,
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }, { type: 'all', region: 'all', phase: 'all' })
  assert.equal(hv.pct, 0)
  assert.equal(hv.tier, '硬性条件不满足')

  const vac = matchTrial({
    title: 'Prophylactic Vaccine Immunogenicity Study in Healthy Adults',
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }, { type: 'all', region: 'all', phase: 'all' })
  assert.equal(vac.pct, 0)
  assert.equal(vac.tier, '硬性条件不满足')

  const sparse = matchTrial({ title: 'Tuberous Sclerosis Complex Study' }, { type: 'all', region: 'all', phase: 'all' })
  assert.equal(sparse.pct, null)
  assert.equal(sparse.tier, '需补充信息')
  assert.ok(sparse.unknownCount >= 1)
})

test('TrialMatch：TSC 真实登记研究按字段对照出百分数，且不称入组资格', () => {
  const tsc = matchTrial({
    title: 'Efficacy and Safety of Everolimus in Patients With SEGA Associated With Tuberous Sclerosis Complex (EXIST-1)',
    conditions: ['Tuberous Sclerosis', 'Subependymal Giant Cell Astrocytoma'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }, { type: 'interventional', region: 'all', phase: 'targeted' })
  assert.equal(tsc.pct, 100)
  assert.equal(tsc.tier, '字段都对得上')
  assert.ok(tsc.statusNote.includes('不是入组资格'))
})
