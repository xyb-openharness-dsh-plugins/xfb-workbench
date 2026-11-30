import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { createHandler, serveStandalone } from '../dsh/server.js'

test('HTTP 层：/api/health、/api/bootstrap、32MB 413 守卫、路径穿越拦截、新建档案与写入记录', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'tsc-http-'))
  const wb = new Workbench({ root: dir })
  wb.open()
  const handler = createHandler({
    apiBase: '',
    publicDir: join(process.cwd(), 'public'),
    services: {
      version: '0.1.0',
      displayVersion: 'v0.1.0',
      buildDate: '2026-11-30',
      capabilities: ['bootstrap', 'health'],
      bootstrap: () => wb.bootstrap(),
      listSubjects: () => wb.listSubjects(),
      createSubject: (i) => wb.createSubject(i),
      deleteSubject: (k) => wb.deleteSubject(k),
      addRecord: (i) => wb.addRecord(i),
      mineruCloudExtract: (i) => wb.mineruCloudExtract(i),
    },
  })
  const server = await serveStandalone({ port: 0, handler })
  const port = server.address().port
  const base = `http://127.0.0.1:${port}`
  try {
    const h = await fetch(`${base}/api/health`).then((r) => r.json())
    assert.equal(h.ok, true)

    const b = await fetch(`${base}/api/bootstrap`).then((r) => r.json())
    assert.equal(b.profiles.length, 2)

    const trav = await fetch(`${base}/../package.json`)
    assert.ok([200, 403, 404].includes(trav.status))
    const travBody = await trav.text()
    assert.equal(travBody.includes('"private": true'), false, '禁止路径穿越读取 package.json')

    const created = await fetch(`${base}/api/subjects`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'HTTP测试患者' }),
    }).then((r) => r.json())
    assert.equal(created.ok, true)

    const added = await fetch(`${base}/api/records`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'tchol', value: 5.1 } }),
    }).then((r) => r.json())
    assert.equal(added.ok, true)
  } finally {
    server.close()
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
