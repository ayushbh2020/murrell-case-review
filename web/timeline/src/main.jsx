import { createRoot } from 'react-dom/client'
import { Component, useEffect, useState, useMemo } from 'react'
import { cases, colors, year, first, last, dateLabel, labels, layers } from './model'
import Scene from './Scene'
import Counties from './Counties'
import './style.css'
const gl = Boolean(document.createElement('canvas').getContext('webgl2'))
const counties = ['Los Angeles', 'San Bernardino', 'San Diego']
const sourcePriority = (p) =>
  Number(
    !/signed by Kornakov|signed by Oller|duplicate filing|Signed settlement|settlement and payment|Original judgment notice|Request for dismissal - Jeff Murrell/i.test(
      p,
    ),
  )
function identityNote(row) {
  if (row.role === 'business') return 'Only the company is named in this record.'
  if (row.group === 'Gordon') return 'One of the two linked Gordon cases.'
  if (row.id === '26BHSC02493') return 'Name and mailing address match the Gordon records.'
  if (row.county === 'San Diego' || row.role === 'unknown')
    return 'Index match only. Identity is unconfirmed.'
  return 'Role as listed in this case. Identity across cases is unverified.'
}
const onFile = (r) => r.files.filter((p) => p.endsWith('.pdf')).length
function availability(r) {
  if (!r.files.length) return 'Notes only'
  if (r.files.some((p) => /Trial minute order.*\.png$/i.test(p))) return 'Order'
  if (r.coverage) {
    const { kind, count } = r.coverage
    return count ? count + ' file' + (count === 1 ? '' : 's') : kind
  }
  return onFile(r) ? onFile(r) + ' PDF' + (onFile(r) > 1 ? 's' : '') : 'Index'
}
const filename = (p) => p.split('/').at(-1)
const nameOf = (r, p) =>
  filename(p)
    .replace(' - ' + r.id + ' - ', ' · ')
    .replace(/\.(pdf|png|md|mov)$/i, '')
const pathFor = (p) => window.records.base + p.split('/').map(encodeURIComponent).join('/')
class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="stage blank">WebGL unavailable. Select Flat to inspect cases.</div>
    ) : (
      this.props.children
    )
  }
}
function Inspector({ row, pick }) {
  if (!row)
    return (
      <aside>
        <h2>No filings in this view</h2>
        <p>Try another county or a later year.</p>
      </aside>
    )
  const siblings = row.group ? cases.filter((r) => r.group === row.group && r.id !== row.id) : []
  return (
    <aside>
      <div className="smallcap">
        Case file <span className="fileid">{row.id}</span>
      </div>
      <div className="stamp" style={{ color: colors[row.side] }}>
        <i />
        {labels[row.side]}
        {row.role === 'business' ? ' Focus Entertainment' : ''}
        {['by', 'against'].includes(row.role) ? ' Murrell' : ''}
      </div>
      <h2>{row.title}</h2>
      <div className="sub">
        {dateLabel(row)} · {row.county}
      </div>
      <p>{row.note}</p>
      <div className="caution">{identityNote(row)}</div>
      {siblings.length > 0 && (
        <div className="siblings">
          <div className="smallcap">Compare · {row.group}</div>
          {siblings.map((r) => (
            <button onClick={() => pick(r)} key={r.id}>
              <span>{year(r)}</span>
              {r.title} <b>↗</b>
            </button>
          ))}
        </div>
      )}
      <div className="smallcap sourceHeader">
        Public records <span>{row.files.length}</span>
      </div>
      {!row.files.length && <div className="coverage">Only the case summary is available here.</div>}
      {row.coverage && (
        <div className="coverage">
          {row.coverage.count
            ? availability(row) +
              ' beyond the summary or index. Includes previews and alternate copies where available.'
            : row.coverage.kind + ' · No filing or court order linked.'}
        </div>
      )}
      <div className="links">
        {[...row.files]
          .sort((a, b) => sourcePriority(a) - sourcePriority(b))
          .map((p) => (
            <a key={p} href={pathFor(p)} target="_blank" rel="noopener">
              <span>{p.split('.').at(-1).toUpperCase()}</span>
              {nameOf(row, p)}
            </a>
          ))}
      </div>
    </aside>
  )
}
function App() {
  const [layer, setLayer] = useState('civil'),
    [county, setCounty] = useState('All counties')
  const [id, select] = useState('SCMB2300021'),
    [yearMax, limit] = useState(last),
    [playing, run] = useState(false)
  const [view, mode] = useState('Flat'),
    [search, find] = useState('')
  const [missing, showMissing] = useState(false)
  const scope = useMemo(
    () => cases.filter((r) => layers[layer].includes(r.side) && year(r) <= yearMax),
    [layer, yearMax],
  )
  const rows = useMemo(
    () => scope.filter((r) => county === 'All counties' || r.county === county),
    [scope, county],
  )
  const active = rows.find((r) => r.id === id) || rows.at(-1)
  const gaps = rows.filter((r) => r.county === 'Los Angeles' && !r.coverage?.count)
  const listing = (missing ? gaps : rows)
    .filter((r) =>
      [r.title, r.id, r.group, r.date, r.county]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    )
    .reverse()
  useEffect(() => {
    if (!playing) return
    if (yearMax >= last) {
      run(false)
      return
    }
    const t = setTimeout(() => limit((y) => y + 1), 600)
    return () => clearTimeout(t)
  }, [yearMax, playing])
  function pick(row) {
    if (row.coverage?.count !== 0) showMissing(false)
    select(row.id)
    run(false)
    find('')
    if (year(row) > yearMax) limit(year(row))
    if (row.county !== county && county !== 'All counties') setCounty('All counties')
    setLayer(Object.keys(layers).find((k) => layers[k].includes(row.side)))
    mode('Flat')
  }
  function play() {
    if (!playing) {
      if (yearMax === last) limit(first)
      select('')
    }
    run(!playing)
  }
  return (
    <main>
      <header>
        <div className="brand">
          <div className="icon">
            {[12, 20, 28, 16, 9].map((h) => (
              <i key={h} style={{ height: h }} />
            ))}
          </div>
          COURT RECORDS <em>/</em> CALIFORNIA
        </div>
      </header>
      <section className="heading">
        <h1>
          Murrell <span>through time</span>
        </h1>
        <nav aria-label="View">
          {['Flat', 'Map'].map((v) => (
            <button
              key={v}
              disabled={!gl && v === 'Map'}
              aria-pressed={view === v}
              onClick={() => {
                showMissing(false)
                mode(v)
                if (v === 'Map') setCounty('All counties')
              }}
            >
              {v}
            </button>
          ))}
        </nav>
      </section>
      <div className="layout">
        <div className="left">
          <section className="figure">
            <div className="toolbar">
              <select
                aria-label="Record type"
                value={layer}
                onChange={(e) => {
                  showMissing(false)
                  setLayer(e.target.value)
                  find('')
                  run(false)
                  select('')
                }}
              >
                <option value="civil">Civil &amp; family cases</option>
                <option value="public">Criminal &amp; infractions</option>
                <option value="other">Role unclear</option>
              </select>
              {view === 'Flat' && (
                <select
                  aria-label="County"
                  value={county}
                  onChange={(e) => {
                    showMissing(false)
                    setCounty(e.target.value)
                    find('')
                    run(false)
                    select('')
                  }}
                >
                  {['All counties', ...counties].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              )}
              <span className="total">
                {rows.length} {rows.length === 1 ? 'case' : 'cases'}
              </span>
            </div>
            <div className="legend">
              {layers[layer].map((side) => (
                <div key={side} style={{ color: colors[side] }}>
                  <strong>{rows.filter((r) => r.side === side).length}</strong>
                  <span>
                    {view === 'Map' ? '' : side === 'against' ? '↓ ' : '↑ '}
                    {labels[side]}
                    {layer === 'civil' ? ' Murrell' : ''}
                    {side === 'against' && rows.some((r) => r.role === 'business') ? ' or Focus' : ''}
                  </span>
                </div>
              ))}
            </div>
            <Guard key={view}>
              {view === 'Map' ? (
                <Counties
                  rows={scope}
                  choose={(c) => {
                    setCounty(c)
                    mode('Flat')
                    select('')
                    find('')
                  }}
                />
              ) : (
                <Scene rows={rows} active={active} onPick={pick} />
              )}
            </Guard>
            <div className="hint">
              {view === 'Map'
                ? 'Select a county to explore its cases'
                : 'Select a block or use the case list below'}
              {!gl ? ' · Map requires WebGL' : ''}
            </div>
            <div className="player">
              <button
                className="play"
                onClick={play}
                aria-label={playing ? 'Pause' : 'Play timeline'}
              >
                {playing ? 'Ⅱ' : '▶'}
              </button>
              <span>{first}</span>
              <input
                aria-label="Show filings through year"
                type="range"
                min={first}
                max={last}
                value={yearMax}
                onChange={(e) => {
                  limit(+e.target.value)
                  run(false)
                  select('')
                }}
              />
              <span>
                Through <b>{yearMax}</b>
              </span>
            </div>
          </section>
          <div className="quick">
            <span className="smallcap">Compare cases</span>
            {['Gordon', 'Power Stroke', 'Gunter', 'Abbazi'].map((g) => (
              <button
                key={g}
                aria-pressed={active?.group === g}
                onClick={() => {
                  limit(last)
                  pick(cases.filter((r) => r.group === g).at(-1))
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <Inspector key={active?.id} row={active} pick={pick} />
      </div>
      <section className="register">
        <div className="head">
          <h2>
            Case directory <span>{listing.length}</span>
          </h2>
          <input
            type="search"
            placeholder="Find a party, year or case ID"
            aria-label="Search case directory"
            value={search}
            onChange={(e) => find(e.target.value)}
          />
        </div>
        {(gaps.length > 0 || missing) && (
          <label className="gapFilter">
            <input
              type="checkbox"
              checked={missing}
              onChange={(e) => showMissing(e.target.checked)}
            />{' '}
            Only LA cases without linked filings ({gaps.length} in this view)
          </label>
        )}
        {listing.map((r) => (
          <button
            className="row"
            aria-pressed={active === r}
            key={r.id}
            onClick={() => {
              pick(r)
              requestAnimationFrame(() =>
                document
                  .querySelector(innerWidth <= 900 ? 'aside' : '.figure')
                  .scrollIntoView({ block: 'start' }),
              )
            }}
          >
            <span>{dateLabel(r)}</span>
            <span style={{ color: colors[r.side] }}>{labels[r.side]}</span>
            <b>{r.title}</b>
            <span>{r.county}</span>
            <code>{r.id}</code>
            <small className={r.coverage?.count === 0 ? 'gap' : ''}>{availability(r)}</small>
          </button>
        ))}
        {!listing.length && <p>No matching cases in this selection.</p>}
      </section>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
