import { group, scaleLinear } from 'd3'
export const { geography } = window.records
// Count the Focus cases on the responding side while keeping the party named in each record.
export const cases = window.records.cases.map((r) => ({
  ...r,
  side: r.role === 'business' ? 'against' : r.role,
}))
export const labels = {
  by: 'Filed by',
  against: 'Filed against',
  unknown: 'Role unclear',
  public: 'Public prosecution',
}
export const colors = {
  by: '#45decc',
  against: '#ff996d',
  public: '#ebc95d',
  unknown: '#9ba8bd',
}
export const layers = {
  civil: ['by', 'against'],
  public: ['public'],
  other: ['unknown'],
}
export const dateLabel = (r) =>
  new Date(r.date + 'T12:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
export const year = (r) => Number(r.date.slice(0, 4))
export const first = year(cases[0]),
  last = year(cases.at(-1))
const halfSpan = (last - first) / 2
export const x = scaleLinear().domain([first, last]).range([-halfSpan, halfSpan])
export function arrange(rows) {
  const points = []
  for (const stack of group(rows, year, (r) => r.side).values()) {
    for (const [side, items] of stack) {
      const sign = side === 'against' ? -1 : 1
      items.forEach((r, i) => points.push({ ...r, offset: sign * (0.93 + i * 1.32) }))
    }
  }
  return points
}
