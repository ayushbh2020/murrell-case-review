import { readFileSync } from 'node:fs'

export function readRecords(view = 'rows') {
  const { revision, [view]: rows, library } = JSON.parse(readFileSync(new URL('records.json', import.meta.url), 'utf8'))
  if (!/^[0-9a-f]{40}$/.test(revision)) throw Error('Expected a pinned public revision.')
  const base = 'https://github.com/ayushbh2020/murrell-case-review/blob/' + revision + '/'
  const ids = new Set()
  for (const r of rows) {
    if (ids.has(r.id) || new Date(r.date).toISOString().slice(0, 10) !== r.date)
      throw Error('Check case ' + r.id)
    ids.add(r.id)
    if (r.docket?.some(entry => !r.files.includes(entry[3]))) throw Error('Unlinked docket in ' + r.id)
  }
  for (const file of [...library, ...rows.flatMap(r => r.files)]) {
    if (!file || file.split('/').some(p => !p || p === '..' || p === '.') || /[:\\]/.test(file))
      throw Error('Invalid public record path')
  }
  return { rows, library, base }
}
export const payload = (data) => JSON.stringify(data).replaceAll('<', '\\u003c')
