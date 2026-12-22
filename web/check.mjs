import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readRecords } from './records.mjs'
import { sources } from './game/src/party/story.js'

const dir = fileURLToPath(new URL('.', import.meta.url))
const {revision} = JSON.parse(readFileSync(dir + 'records.json', 'utf8'))
const files = new Set(execFileSync('git', ['ls-tree', '-rz', '--name-only', revision], {
  cwd: dir + '..', encoding: 'utf8',
}).split('\0').filter(Boolean))
const game = readRecords()
const timeline = readRecords('cases')
const roles = rows => new Map(rows.map(r => [r.id, r.role]))
assert.deepEqual(roles(game.rows), roles(timeline.rows), 'Check the case IDs and filing roles in both apps')
const urls = new Set([...game.library, ...game.rows.flatMap(r => r.files), ...timeline.rows.flatMap(r => r.files)])
for (const path of urls) assert.ok(files.has(path), 'Missing public file ' + path)
for (const [, , href] of sources(game)) {
  if (!href) continue
  assert.ok(href.startsWith(game.base))
  assert.ok(urls.has(decodeURIComponent(href.slice(game.base.length).split('#')[0])))
}
for (const path of ['../docs/index.html', 'game/dist/index.html']) {
  const html = readFileSync(dir + path, 'utf8')
  assert.ok(html.includes(game.base))
  // MapLibre compares origins to the literal "file://". Reject file URLs with a path.
  const local = /file:\/\/[^'"\s]|\/Users\/|127\.0\.0\.1|localhost:|SecurityKey=|data:application\/pdf/i.exec(html)
  assert.ok(!local, path + ' contains a local or embedded record reference at ' + local?.index)
}
console.log('Checked both sites and', urls.size, 'record paths against', revision)
