// Refresh the reviewed web snapshot. Never copy attachments or local URLs into the sites.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url))
const [bundle, timeline, revision] = process.argv.slice(2)
if (!bundle || !timeline || !/^[0-9a-f]{40}$/.test(revision))
  throw Error('Pass the portable game and timeline HTML files and a complete public commit ID.')
const html = readFileSync(bundle, 'utf8')
const input = JSON.parse(html.split('id="data" type="application/json">')[1].split('</script>')[0])
const paths = execFileSync('git', ['ls-tree', '-rz', '--name-only', revision], { cwd: root, encoding: 'utf8' })
const available = new Set(paths.split('\0').filter(p => /\.(pdf|md|png|mov|csv)$/i.test(p)))
const published = p => available.has(p)
const rows = input.rows.map(({ id, date, county, role, title, note, group, court, prior, files, docket, reportPage }) => ({
  id, date, county, role, title, note, group, court, prior,
  files: files.filter(published),
  followUp: reportPage ? true : undefined,
  docket: docket?.filter(entry => published(entry[3])),
}))
// The timeline uses its own filing roles. The game has additional case research.
const block = readFileSync(timeline, 'utf8').split('window.records=')[1]
const cases = JSON.parse(block.slice(0, block.indexOf('};') + 1)).cases.map(
  ({ id, date, county, role, title, note, group, files }) => ({
    id, date, county, role, title, note, group,
    files: files.map(f => f.replace(/^\.\.\//, '')).filter(published),
  }),
)
const snapshot = { revision, rows, cases, library: input.library.filter(published) }
writeFileSync(new URL('records.json', import.meta.url), JSON.stringify(snapshot, null, 2) + '\n')
console.log(rows.length, 'cases.', rows.filter(r => !r.files.length).map(r => r.id), 'have summaries only.')
