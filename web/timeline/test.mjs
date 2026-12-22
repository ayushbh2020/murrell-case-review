import test from 'node:test'
import assert from 'node:assert/strict'
import { readRecords } from '../records.mjs'
const { rows: records } = readRecords('cases')
globalThis.window = { records: { cases: records } }
const { cases, layers, arrange, x, year } = await import('./src/model.js')
const civil = cases.filter((r) => layers.civil.includes(r.side))
test('each trial filing is in one view, unrelated case excluded', () => {
  assert.equal(new Set(cases.map((r) => r.id)).size, 71)
  assert.equal(cases.length, 71)
  assert.equal(
    cases.some((r) => r.id === '12S01722'),
    false,
  )
  for (const r of cases) {
    assert.equal(Object.values(layers).filter((v) => v.includes(r.side)).length, 1)
    assert.ok(Array.isArray(r.files) && r.title && r.date)
  }
})
test('The Florida arrest and closure belong to one 2005 prosecution', () => {
  const florida = cases.filter((r) => r.county === 'Monroe County, FL')
  assert.equal(florida.length, 1)
  const [record] = florida
  assert.equal(record.id, '05-MM-1222-A-K')
  assert.equal(record.side, 'public')
  assert.equal(record.date, '2005-06-16')
  assert.match(record.note, /December 3, 2026/)
  assert.match(record.note, /December 8.*dropped the remaining charge/)
  assert.equal(cases.filter((r) => r.side === 'public').length, 8)
})
test('all three Focus cases count once in the civil total and retain their named party', () => {
  const focus = civil.filter((r) => r.role === 'business')
  assert.equal(focus.length, 3)
  assert.ok(focus.every((r) => r.side === 'against' && r.title.includes('Focus Entertainment')))
  assert.equal(civil.length, 62)
  assert.equal(civil.filter((r) => r.side === 'against').length, 39)
  assert.equal(civil.filter((r) => r.side === 'by').length, 23)
})
test('both 2002 Selby cases count as filings against Murrell and stay separate', () => {
  const selby = civil.filter((r) => r.group === 'R W Selby')
  assert.deepEqual(selby.map((r) => r.id), ['02X01482', '02X01733'])
  assert.ok(selby.every((r) => r.side === 'against' && r.title.includes('Selby')))
  assert.deepEqual(cases.filter((r) => r.side === 'unknown').map((r) => r.id), ['12Z00872'])
})
test('civil comparisons use filing year, not outcome year', () => {
  const counts = (start, end) =>
    layers.civil.map(
      (k) => civil.filter((r) => r.side === k && year(r) >= start && year(r) <= end).length,
    )
  assert.deepEqual(counts(1993, 2015), [1, 25])
  assert.deepEqual(counts(2016, 2026), [22, 14])
  assert.deepEqual(civil.filter((r) => r.group === 'Gordon').map(year), [2022, 2023])
})
test('each view has distinct blocks on the correct side of the timeline', () => {
  for (const roles of Object.values(layers)) {
    const rows = cases.filter((r) => roles.includes(r.side))
    const points = arrange(rows)
    assert.equal(new Set(points.map((p) => [x(year(p)), p.offset].join(','))).size, rows.length)
    for (const p of points) assert.equal(p.offset > 0, p.side === roles[0])
  }
})

import { laCoverage } from './coverage.mjs'
test('A party search and a case report do not count as a saved filing', () => {
  const index = [
    '../Cases/Los Angeles/County search results/Party search - Jeff Murrell.pdf',
    'Case notes.md',
  ]
  assert.deepEqual(laCoverage(index), { count: 0, kind: 'Index only' })
  const reports = [
    ...index,
    '2026-03-27 - A - Case summary.pdf',
    '2026-04-12 - A - Case summary.pdf',
  ]
  assert.deepEqual(laCoverage(reports), { count: 0, kind: 'Summary only' })
  assert.deepEqual(laCoverage([...reports, 'Judgment - public preview p1 of 2.pdf']), {
    count: 1,
    kind: 'Filing or preview',
  })
})
