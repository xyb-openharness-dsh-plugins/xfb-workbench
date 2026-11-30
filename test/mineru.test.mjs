import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, statSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'

test('MinerU 密钥 0600 落盘、32MB 限制、本机文本抽取与冲突去重闭环', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tsc-mineru-'))
  const tokenFile = join(dir, 'mineru-token')
  const wb = new Workbench({ root: dir, tokenFile })
  try {
    wb.open()
    const saved = wb.saveMineruToken({ token: 'tok_test_12345678' })
    assert.equal(saved.ok, true)
    assert.equal(saved.masked, '****5678')
    const mode = statSync(tokenFile).mode & 0o777
    assert.equal(mode, 0o600)

    const imp = wb.mineruImport({
      profileKey: 'tsc-a',
      files: [{ name: 'lab.txt', size: 120 }, { name: 'huge.pdf', size: 40 * 1024 * 1024 }],
    })
    assert.equal(imp.accepted.length, 1)
    assert.equal(imp.rejected.length, 1)

    const ext = wb.mineruExtractLocal({
      batchRowId: imp.batchRowId,
      name: 'lab.txt',
      text: '2026-11-30\n依维莫司全血谷浓度: 10.4 ng/mL\n总胆固醇: 5.7 mmol/L',
    })
    assert.equal(ext.ok, true)
    assert.equal(ext.candidates.length, 2)

    const ver1 = wb.mineruVerify({ profileKey: 'tsc-a', acceptIds: ext.candidates.map((c) => c.candidateId) })
    assert.equal(ver1.accepted.length, 2)

    const imp2 = wb.mineruImport({ profileKey: 'tsc-a', files: [{ name: 'lab2.txt', size: 120 }] })
    const ext2 = wb.mineruExtractLocal({
      batchRowId: imp2.batchRowId,
      name: 'lab2.txt',
      text: '2026-11-30\n依维莫司全血谷浓度: 10.4 ng/mL',
    })
    const ver2 = wb.mineruVerify({ profileKey: 'tsc-a', acceptIds: ext2.candidates.map((c) => c.candidateId) })
    assert.equal(ver2.conflicts.length, 1)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
