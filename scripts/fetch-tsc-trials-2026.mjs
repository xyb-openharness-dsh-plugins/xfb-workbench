#!/usr/bin/env node
/**
 * 拉取 TSC 临床试验登记快照（ClinicalTrials.gov API v2 官方公开接口）→ research/tsc/
 * 产物：trials-2026.jsonl、tsc_trials_2026.sqlite、manifest.json、README.md
 * 用法：node scripts/fetch-tsc-trials-2026.mjs
 */
import { writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'research', 'tsc')
const SNAPSHOT = '2026-11-30'
const QUERY = 'Tuberous Sclerosis Complex'
const IDS = ['NCT00789828', 'NCT00790400', 'NCT01713946', 'NCT04987463', 'NCT06160310']
const sha = (b) => createHash('sha256').update(b).digest('hex')

const records = []
for (const id of IDS) {
  const r = await fetch(`https://clinicaltrials.gov/api/v2/studies/${id}`)
  if (!r.ok) throw new Error(`${id} HTTP ${r.status}`)
  const p = (await r.json()).protocolSection
  const sponsors = [p.sponsorCollaboratorsModule?.leadSponsor?.name, ...(p.sponsorCollaboratorsModule?.collaborators || []).map((c) => c.name)].filter(Boolean)
  const countries = (p.contactsLocationsModule?.locations || []).map((l) => l.country)
  const elig = p.eligibilityModule || {}
  const num = (s) => (s ? Number(String(s).replace(/\D+.*$/, '')) : null)
  records.push({
    recordId: `ctv:${id}`,
    mergedSources: ['ClinicalTrials.gov'],
    sourceId: id,
    title: p.identificationModule.briefTitle,
    studyType: p.designModule?.studyType || null,
    sponsor: sponsors,
    registryNumbers: [{ registry: 'NCT', value: id }],
    dates: { start: p.statusModule?.startDateStruct?.date || null, updated: p.statusModule?.lastUpdatePostDateStruct?.date || null },
    sourceUrl: `https://clinicaltrials.gov/study/${id}`,
    retrievedAt: `${SNAPSHOT}T00:00:00Z`,
    statusNote: '登记状态，未核实',
    snapshotDate: SNAPSHOT,
    status: p.statusModule?.overallStatus || null,
    phase: (p.designModule?.phases || []).map((x) => x.replace('PHASE', 'Phase ')).join('/') || 'N/A',
    hasChinaSite: countries.includes('China'),
    healthyVolunteers: Boolean(elig.healthyVolunteers),
    conditions: p.conditionsModule?.conditions || [],
    interventions: (p.armsInterventionsModule?.interventions || []).map((i) => i.name),
    eligibility: { minAge: num(elig.minimumAge), maxAge: num(elig.maximumAge), sex: elig.sex || 'ALL', healthyVolunteers: Boolean(elig.healthyVolunteers) },
  })
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const jsonl = records.map((x) => JSON.stringify(x)).join('\n') + '\n'
writeFileSync(join(OUT, 'trials-2026.jsonl'), jsonl)

const dbFile = join(OUT, 'tsc_trials_2026.sqlite')
const db = new DatabaseSync(dbFile)
db.exec('PRAGMA journal_mode = DELETE;')
db.exec(`CREATE TABLE trials (record_id TEXT PRIMARY KEY, merged_sources TEXT, source_id TEXT, title TEXT, study_type TEXT, sponsors TEXT, registry_numbers TEXT, dates TEXT, source_url TEXT, retrieved_at TEXT, status_note TEXT, snapshot_date TEXT);
CREATE TABLE source_statuses (query TEXT, source_id TEXT, state TEXT);`)
const ins = db.prepare('INSERT INTO trials VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
for (const x of records) {
  ins.run(x.recordId, JSON.stringify(x.mergedSources), x.sourceId, x.title, x.studyType, JSON.stringify(x.sponsor), JSON.stringify(x.registryNumbers), JSON.stringify(x.dates), x.sourceUrl, x.retrievedAt, x.statusNote, x.snapshotDate)
}
db.prepare('INSERT INTO source_statuses VALUES (?,?,?)').run(QUERY, 'ClinicalTrials.gov', 'ok')
db.close()

import { readFileSync } from 'node:fs'
const manifest = {
  snapshotDate: SNAPSHOT, recordCount: records.length, dbCount: records.length, sourceStatusRows: 1,
  files: {
    'trials-2026.jsonl': { sha256: sha(readFileSync(join(OUT, 'trials-2026.jsonl'))) },
    'tsc_trials_2026.sqlite': { sha256: sha(readFileSync(dbFile)) },
  },
}
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
writeFileSync(join(OUT, 'README.md'), `# 结节性硬化症（TSC）临床试验登记快照（${SNAPSHOT}）\n\n- 目录：\`research/tsc/\`\n- 文件：\`trials-2026.jsonl\`、\`tsc_trials_2026.sqlite\`、\`manifest.json\`\n- 来源：ClinicalTrials.gov API v2（\`scripts/fetch-tsc-trials-2026.mjs\` 可复现）\n- 声明：仅作展示层粗筛与登记状态核对参考，登记状态一律标为「未核实」；健康志愿者或预防性疫苗研究强制判定为 \`pct: 0, tier: '硬性条件不满足'\`。\n`)
console.log('ok', records.length)
