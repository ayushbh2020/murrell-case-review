import { stops, districts } from './stops.js'
import { headlines } from './stories.js'
// A building style can be reused without combining its case files.
const styles = [
  'courthouse',
  'park',
  'diner',
  'station',
  'cars',
  'garage',
  'club',
  'solar',
  'marina',
  'market',
  'office',
  'title',
  'apartments',
  'plaza',
  'library',
  'houses',
]
function organize(rows) {
  const known = new Set(stops.flatMap((s) => s[2].split(' ')))
  const additions = rows
    .filter((r) => !known.has(r.id))
    .map((r) => ['courthouse', r.title || r.id, r.id, r.id])
  const list = [...stops, ...additions],
    layout = [...districts]
  const baseDepth = Math.max(...districts.map(([, , top, , height]) => top + height))
  for (let n = 0; n < additions.length; n += 12)
    layout.push(['New filings ' + (1 + n / 12), 0, baseDepth + n / 4, 4, 3])
  const depth = baseDepth + Math.ceil(additions.length / 12) * 3
  let i = 0
  return layout.flatMap(([area, left, top, columns, height], district) => {
    const entries = list.slice(i, i + columns * height)
    return entries.map(([key, name, files, short, lead], offset) => {
      const ids = files.split(' ')
      const title = ids.length === 1 ? headlines[ids[0]] || name : name
      const sign = (
        key === 'station' || (key === 'courthouse' && short === ids[0]) ? short : name
      ).toUpperCase()
      return {
        i: i++,
        key,
        name,
        short,
        sign,
        ids,
        area,
        district,
        columns,
        height,
        lead,
        title,
        style: styles.indexOf(key),
        x: (left + (offset % columns) - 3) * 24,
        z: (top + Math.floor(offset / columns) - (depth - 1) / 2) * 22,
      }
    })
  })
}
export let places = organize([])
export const door = (p) => ({ x: p.x, z: p.z + 3.55 })
export const freeStart = 5
export const startLot = 4
export const bounds = { x: 84, z: 11 - places[0].z }
export const spawn = { x: places[freeStart].x + 1.9, z: places[freeStart].z + 6.25 }
export function catalog(rows, loadWorld = false) {
  const plan = organize(rows)
  if (loadWorld) {
    places = plan
    bounds.z = 11 - plan[0].z
    spawn.z = plan[freeStart].z + 6.25
  }
  const home = new Map(plan.flatMap((p) => p.ids.map((id) => [id, p.i])))
  const cases = rows.map((r, i) => ({
    ...r,
    i,
    site: home.get(r.id),
    // The court expressly linked the 2019 and 2021 dockets. A similar title in 2020 is insufficient.
    group: r.id === '20SMSC00800' ? null : r.group,
  }))
  const sites = plan.map((p) => {
    const files = cases.filter((c) => c.site === p.i)
    const r = files[0]
    const lead =
      p.lead || [r?.title || p.name, r?.county, r?.date?.slice(0, 4)].filter(Boolean).join(' · ')
    return { ...p, rows: files, lead }
  })
  return { cases, sites }
}
