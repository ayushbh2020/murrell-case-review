import '@fontsource/barlow-condensed/latin-900-italic.css'
import '@fontsource/barlow-condensed/latin-900.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow/latin-800.css'
import './style.css'
import './panels.css'
import { playChapter } from './party/main.js'
import { episodeFor } from './party/story.js'
import { routeFor } from './modes.js'
import { showGallery } from './gallery.js'
import { digest } from './party/recaps.js'
import { start } from './engine.js'
import { createHud, lotColors } from './hud.js'
import { soundtrack } from './party/sound.js'
import { icon } from './icons.js'
import { drawMap } from './atlas.js'
import { catalog, door, freeStart } from './places.js'
import { distance } from './navigation.js'
import {
  headlines,
  moments,
  roleLabel,
  dates,
  context,
  parties,
  connectionsFor,
  companyNotes,
} from './stories.js'

const $ = (s) => document.querySelector(s)
const panel = $('#panel'),
  data = JSON.parse($('#data').textContent)
const { cases, sites } = catalog(data.rows, true)
const esc = (v) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const saveKey = 'paper-trails-read-v1'
let seen = new Set()
try {
  const saved = JSON.parse(localStorage.getItem(saveKey) || '[]')
  seen = new Set(cases.filter((r) => saved.includes(r.id)).map((r) => r.id))
} catch {}
let graphSide = 'all'
let engine,
  hud,
  mode = '',
  current = 0,
  selected = freeStart,
  storyTab = 'story',
  category = 'all',
  query = '',
  groupPage = 0,
  groupChoice = '',
  year = '',
  reverse = false,
  from = '',
  viewMode = 'book'
const audio = soundtrack()
let screen = routeFor(new URLSearchParams(location.search).get('play'))

function soundControl(btn, gallery = false) {
  if (!audio.available) {
    btn.hidden = true
    return
  }
  audio.observe(() => {
    const playing = audio.enabled
    const verb = playing ? 'Mute' : gallery ? 'Play' : 'Enable'
    btn.title = verb + (gallery ? ' music' : screen === 'town' ? ' sound' : ' sound (M)')
    btn.setAttribute('aria-label', btn.title)
    btn.setAttribute('aria-pressed', String(playing))
    btn.innerHTML = gallery
      ? '<i class="levels" aria-hidden="true"><b></b><b></b><b></b><b></b></i><span>Music</span>'
      : icon(playing ? 'audio' : 'mute', 19)
  })
}

// Direct links need a local gesture. Leave the speaker button itself in charge of toggling.
function unlock(e) {
  if (screen === 'story' || audio.enabled || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.target.closest?.('#sound,[data-cue=sound]') || e.code === 'KeyM') return
  audio.connect()
}
document.addEventListener('pointerdown', unlock, true)
document.addEventListener('pointerup', unlock, true)
document.addEventListener('keydown', unlock, true)
const count = (p) => p.rows.filter((r) => seen.has(r.id)).length
const nextAt = (p) => p.rows.find((r) => !seen.has(r.id)) || p.rows[0]
const btn = (action, html, cls = '', props = '') =>
  '<button class="' + cls + '" data-act="' + action + '" ' + props + '>' + html + '</button>'
const closeBtn = btn(
  'close',
  icon('close', 21),
  'close',
  'aria-label="Back to town" title="Back to town (Esc)"',
)
const tag = (i) => String(i + 1).padStart(2, '0')
const label = (r) => esc(headlines[r.id] || r.title)
const placeTag = (p) =>
  '<span class="placeNo" style="--tint:' + lotColors[p.style] + '">' + tag(p.i) + '</span>'
const fileUrl = (file) => data.base + file.split('/').map(encodeURIComponent).join('/')
function docket(r) {
  if (!r.docket?.length) return ''
  return `<details class="recordLog"><summary>View docket · ${r.docket.length} entries</summary>
 <p>${esc(r.court)}${r.prior ? ' · Former number ' + esc(r.prior) : ''}</p>
 <p>Entries may repeat a hearing or include a court system message.${r.followUp ? ' The original index predates the court search described in the case notes.' : ''}</p>
 ${r.docket
   .map(([date, section, text, source, pages]) => {
     const fragment = source?.endsWith('.pdf') && parseInt(pages) ? '#page=' + parseInt(pages) : ''
     const line =
       r.followUp && section === 'Party index'
         ? 'Residential eviction in the original name index. See the case notes.'
         : text
     const entry = '<b>' + esc(date) + ' · ' + esc(section) + '</b>' + esc(line)
     return source
       ? '<a rel="noopener" target="_blank" class="entry" href="' +
           esc(fileUrl(source) + fragment) +
           '">' +
           entry +
           '<small>View source ' +
           (pages ? '· p. ' + esc(pages) : '') +
           ' ↗</small></a>'
       : '<div class="entry">' + entry + '</div>'
   })
   .join('')}</details>`
}
const tick = (r) =>
  seen.has(r.id)
    ? '<span class="read">' + icon('tick', 15) + '</span>'
    : '<span class="unread"></span>'
const tab = (act, title, on, props = '') =>
  btn(act, title, 'tab', 'aria-pressed="' + on + '" ' + props)
function overlay(name, inner, site = null) {
  mode = name
  engine?.setPaused(true, site)
  audio.reading(true)
  panel.hidden = false
  panel.innerHTML = inner
  $('#play').inert = true
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-modal', 'true')
  panel.setAttribute('aria-label', name === 'story' ? sites[site].name : name)
  panel.querySelector('.close')?.focus({ preventScroll: true })
}
function close() {
  mode = ''
  from = ''
  panel.hidden = true
  panel.innerHTML = ''
  $('#play').inert = false
  engine?.setPaused(false)
  audio.reading(false)
  if (!engine) openBook()
}
function note(r) {
  if (seen.has(r.id)) return
  seen.add(r.id)
  try {
    localStorage.setItem(saveKey, JSON.stringify([...seen]))
  } catch {}
  engine?.setVisited(hud.update())
  if (seen.size === cases.length || count(sites[r.site]) === sites[r.site].rows.length) audio.win()
  else audio.page()
}
function recordButton(r) {
  return btn(
    'open',
    `<span class="year">${r.date.slice(0, 4)}</span><span class="caseName"><b>${esc(r.title)}</b><small>${esc(r.id)} · ${esc(r.county)}</small></span><span class="side ${r.role}">${roleLabel(r)}</span>${tick(r)}${icon('next', 16)}`,
    'record',
    'data-row="' + r.i + '"',
  )
}
function openCase(i, via = '', move = false) {
  const r = cases[i]
  if (move) engine?.travel(r.site)
  from = via
  current = i
  storyTab = 'story'
  selected = r.site
  note(r)
  renderCase()
}
function enter(i, id) {
  const p = sites[i],
    r = p.rows.find((v) => v.id === id) || nextAt(p)
  if (r) openCase(r.i)
}
function renderCase() {
  const r = cases[current],
    p = sites[r.site],
    k = p.rows.indexOf(r),
    pair = parties(r),
    links = r.files.length
  const episode = episodeFor[r.id]
  const related = r.group ? cases.filter((v) => v !== r && v.group === r.group) : []
  const next = from === 'year' ? cases[current + 1] : p.rows[k + 1]
  const action = next
    ? btn(
        'nextcase',
        (from === 'year' ? 'Next filing' : 'Next case') + icon('next', 19),
        'primary',
        'data-row="' + next.i + '"',
      )
    : from === 'year'
      ? btn('clear', 'All cases ' + icon('book'), 'primary')
      : from === 'map'
        ? btn('close', 'Keep walking ' + icon('walk', 17), 'primary')
        : btn('map', 'Town map ' + icon('map'), 'primary')
  const heading = `<div class="panelTop"><button data-act="site" class="back">${placeTag(p)}${esc(p.name)}</button>${closeBtn}</div>`
  let section
  if (storyTab === 'files') {
    section =
      `<p class="subtle">${links ? 'Public court records and notes. Some documents are previews or index entries.' : 'Only the case summary is available here.'}</p><p class="caveat">${esc(context(r))}</p><details><summary>Full case note</summary><p class="account">${esc(r.note)}</p></details>` +
      docket(r) +
      r.files
        .map((f) => {
          const name = f
              .split('/')
              .at(-1)
              .replace(' - ' + r.id + ' - ', ' · '),
            ext = name.split('.').at(-1).toUpperCase()
          return `<a class="source" href="${esc(fileUrl(f))}" rel="noopener" target="_blank"><em>${esc(ext)}</em><span>${esc(name.replace(/\.[^.]+$/, ''))}</span>${icon('external', 16)}</a>`
        })
        .join('')
  } else if (storyTab === 'stop') {
    section =
      `<h2>${p.title}</h2><p class="lead">${p.lead}</p>` +
      p.rows
        .map((v) =>
          btn(
            'nextcase',
            `<span class="year">${v.date.slice(0, 4)}</span><span class="caseName"><b>${label(v)}</b><small>${esc(v.title)}</small></span>${tick(v)}`,
            'record ' + (v === r ? 'chosen' : ''),
            'data-row="' + v.i + '"',
          ),
        )
        .join('')
  } else {
    const brief = digest(r)
    section = `<div class="eyebrow">${dates(r)} &nbsp; / &nbsp; ${esc(r.county)}</div><h2>${label(r)}</h2>
      <div class="party ${r.role}"><span>${esc(pair[0])}</span><strong>${r.role === 'unknown' || r.id === 'SCD115698' ? '·' : '→'}</strong><span>${esc(pair[1] || 'Court record')}</span></div>
      <div class="meta"><b class="${r.role}">${roleLabel(r)}</b> <span>${esc(r.id)}</span></div>
      <p class="account">${esc(brief === r.title ? r.note : brief)}</p>
      ${moments[r.id] ? '<details class="storyDates"><summary>Case timeline</summary><ol class="events">' + moments[r.id].map(([date, what]) => '<li><b>' + esc(date) + '</b><p>' + esc(what) + '</p></li>').join('') + '</ol></details>' : ''}
      ${engine && episode ? `<a class="playFilm" href="?play=${episode[0]}&amp;case=${encodeURIComponent(r.id)}">${icon('star', 16)} ${episode[1]} ${icon('next', 16)}</a>` : ''}
      ${related.length ? '<h3 class="related">Connected filings</h3>' + related.map((v) => btn('nextcase', '<span>' + v.date.slice(0, 4) + '</span> ' + label(v) + icon('next', 16), 'relation', 'data-row="' + v.i + '"')).join('') : ''}`
  }
  overlay(
    'story',
    `<article class="sheet story">${heading}
    <div class="tabs">${tab('story', 'Story', storyTab === 'story')}${tab('stop', 'Cases · ' + p.rows.length, storyTab === 'stop')}${tab('files', icon('doc', 16) + (links ? ' Files · ' + links : ' Notes'), storyTab === 'files')}</div>
    <section class="scroll" tabindex="0">${section}</section>
    <div class="panelFoot">${btn(from === 'map' ? 'map' : from === 'links' ? 'links' : from === 'year' ? 'year' : from === 'book' ? 'book' : 'close', icon('prev', 16) + (from === 'links' ? 'Connections' : from === 'map' ? 'Map' : from === 'year' ? 'By year' : from ? 'Casebook' : 'Walk'), 'secondary')}
      <span class="fraction">${from === 'year' ? current + 1 + ' / ' + cases.length : k + 1 + ' / ' + p.rows.length}</span>${action}</div>
    </article>`,
    p.i,
  )
}
function nearest() {
  if (!engine) return freeStart
  return sites.reduce((a, b) =>
    distance(engine.roadPosition, door(a)) < distance(engine.roadPosition, door(b)) ? a : b,
  ).i
}
function map(pick = nearest()) {
  selected = pick
  drawMap({
    sites,
    pick,
    pos: engine?.roadPosition || door(sites[freeStart]),
    overlay,
    count,
    closeBtn,
    esc,
    btn,
  })
}
function openBook(which = 'book') {
  viewMode = which
  overlay(
    which,
    `<article class="sheet large book">
    <div class="panelTop"><h2>Casebook <small>${seen.size} / ${cases.length}</small></h2>${closeBtn}</div>
    <div class="tabs">${tab('book', 'All cases', which === 'book')}${tab('links', icon('links', 17) + ' Connections', which === 'links')}${tab('year', 'By year', which === 'year')}${tab('library', 'Sources', which === 'library')}</div>
    <div id="bookMain"></div>
    <div class="panelFoot"><span id="tally" class="subtle"></span>${btn('map', icon('map', 17) + 'Town map', 'secondary')}</div>
    </article>`,
  )
  if (which === 'library') {
    const n = data.rows.reduce((a, r) => a + (r.docket?.length || 0), 0)
    const files = new Set([...data.library, ...data.rows.flatMap((v) => v.files)])
    $('#bookMain').innerHTML =
      '<div id="library" class="scroll"><p class="intro">Collection guides and research reports. Open a case’s Files tab for individual documents and dated entries.</p>' +
      data.library
        .map(
          (f) =>
            '<a class="source" rel="noopener" target="_blank" href="' +
            esc(fileUrl(f)) +
            '"><em>' +
            esc(f.split('.').at(-1).toUpperCase()) +
            '</em><span>' +
            esc(
              f
                .split('/')
                .at(-1)
                .replace(/\.[^.]+$/, ''),
            ) +
            '</span>' +
            icon('external', 16) +
            '</a>',
        )
        .join('') +
      '</div>'
    $('#tally').textContent = files.size + ' files · ' + n + ' LA docket entries'
  } else if (which === 'links') connections()
  else if (which === 'year') chronology()
  else {
    $('#bookMain').innerHTML = `<div class="filters">
      <label class="search">${icon('search', 19)}<input id="query" type="search" placeholder="Name, place, year or case number" value="${esc(query)}" aria-label="Search all cases"></label>
      <select id="category" aria-label="Filter cases"><option value="all">Every case</option><option value="new">Unexplored</option><option value="seen">Explored</option><option value="by">Filed by Murrell</option><option value="against">Against Murrell or Focus</option><option value="public">Criminal index</option><option value="unknown">Name only</option></select>
      <button id="sort" data-act="sort" class="secondary">${reverse ? 'Newest' : 'Oldest'} ${icon('down', 14)}</button></div><div class="scroll" id="list"></div>`
    $('#query').oninput = (e) => {
      query = e.target.value
      list()
    }
    $('#category').value = category
    $('#category').onchange = (e) => {
      category = e.target.value
      list()
    }
    list()
  }
}
function list() {
  const found = cases.filter((r) => {
    if ((category === 'new' && seen.has(r.id)) || (category === 'seen' && !seen.has(r.id)))
      return false
    if (
      !['all', 'new', 'seen'].includes(category) &&
      (r.role === 'business' ? 'against' : r.role) !== category
    )
      return false
    return [
      r.title,
      r.id,
      r.date,
      r.county,
      r.group,
      headlines[r.id],
      sites[r.site].name,
      r.note,
      digest(r),
      r.court,
      r.prior,
      ...(r.docket || []).map((line) => line[0]),
      ...(moments[r.id] || []).flat(),
    ]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  })
  if (reverse) found.reverse()
  $('#list').innerHTML =
    found.map(recordButton).join('') ||
    '<div class="empty">No matches here. ' + btn('clear', 'Show all cases', 'secondary') + '</div>'
  $('#list').scrollTop = 0
  $('#tally').textContent = found.length + ' of ' + cases.length + ' cases'
}
function chronology() {
  const years = [...new Set(cases.map((c) => c.date.slice(0, 4)))]
  if (!year) year = years[0]
  const found = cases.filter((r) => r.date.startsWith(year))
  $('#bookMain').innerHTML =
    `<div class="years">${years.map((y) => tab('chooseyear', y, year === y, 'data-year="' + y + '"')).join('')}</div>
  <div class="scroll" id="list"><div class="intro"><h2>${year}</h2>${btn('open', 'Read from here ' + icon('next', 17), 'primary', 'data-row="' + found[0].i + '"')}</div>
    ${found.map(recordButton).join('')}</div>`
  $('#tally').textContent = 'Filing order · ' + found.length + ' in ' + year
}
function connections() {
  const visible = cases.filter(
    (r) => graphSide === 'all' || (r.role === 'business' ? 'against' : r.role) === graphSide,
  )
  const { groups, names } = connectionsFor(visible)
  const total = Math.ceil(names.length / 8),
    slice = names.slice(groupPage * 8, groupPage * 8 + 8)
  if (!slice.includes(groupChoice)) groupChoice = slice[0]
  const rows = groups.get(groupChoice)
  $('#bookMain').innerHTML = `<div class="graphFilters">
    ${[
      ['all', 'Everyone'],
      ['by', 'Filed by Murrell'],
      ['against', 'Against Murrell or Focus'],
    ]
      .map(([k, name]) => tab('side', name, graphSide === k, 'data-side="' + k + '"'))
      .join('')}
  </div><div class="network scroll">
    <div class="graph">
      <div class="spokes">${slice
        .map((name, j) => {
          const x = j % 2 === 0 ? 18 : 82,
            y = 12.5 + Math.floor(j / 2) * 25
          const rows = groups.get(name),
            by = rows.some((r) => r.role === 'by'),
            against = rows.some((r) => ['against', 'business'].includes(r.role))
          const color = by && against ? '#ffca46' : by ? '#7aead0' : against ? '#ff956e' : '#b4bdd8'
          return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 50 Q${x} 50 ${x} ${y}" stroke="${color}" stroke-width=".48" stroke-dasharray="1 1" fill="none"/></svg>`
        })
        .join('')}</div>
      <div class="hub">Murrell<br><small>name matches</small></div>
      ${slice.map((name, j) => btn('group', esc(name) + ' <b>' + groups.get(name).length + '</b>', 'person', 'style="grid-row:' + (1 + Math.floor(j / 2)) + ';grid-column:' + (j % 2 ? 3 : 1) + '" aria-pressed="' + (name === groupChoice) + '" data-n="' + j + '"')).join('')}
    </div>
    <div class="relatedList"><h3>${esc(groupChoice)}</h3>${graphSide === 'all' && companyNotes.has(groupChoice) ? '<p class="subtle">' + companyNotes.get(groupChoice) + '</p>' : ''}${rows.map((v) => btn('open', '<small class="' + v.role + '">' + v.date.slice(0, 4) + ' · ' + roleLabel(v) + '</small><b>' + esc(v.title) + '</b>', 'connection', 'data-row="' + v.i + '"')).join('')}</div>
    </div>
    <div class="pager">${btn('page', icon('prev', 16), 'secondary', 'data-n="-1" aria-label="Previous people" ' + (!groupPage ? 'disabled' : ''))}<span>${groupPage + 1} / ${total}</span>${btn('page', icon('next', 16), 'secondary', 'data-n="1" aria-label="More people" ' + (groupPage === total - 1 ? 'disabled' : ''))}</div>`
  $('#tally').textContent = visible.length + ' filings · Select a name'
  $('#bookMain')
    .querySelectorAll('.person')
    .forEach(
      (el, i) =>
        (el.onclick = () => {
          groupChoice = slice[i]
          connections()
        }),
    )
}
function help() {
  overlay(
    'help',
    `<article class="sheet guide"><div class="panelTop"><h2>Paper Trails</h2>${closeBtn}</div>
    <section class="scroll"><h3>Free Roam</h3><p>Tap a building or walk into its gold circle to read a case. Use Cases to see other filings at that stop, and Files to read the original records. A green circle means you’ve seen all the cases there.</p><h3>Story Mode</h3><p>Pick an episode or continue where you left off. You can return to Free Roam from the pause menu.</p>
    <div class="guideRows">
    ${[
      ['WASD / ↑↓←→', 'Walk, or tap the ground'],
      ['Shift', 'Run'],
      ['M', 'Find a stop, walk there or open a case'],
      ['J', 'Cases, connections and filing years'],
      ['Drag / Q / R', 'Turn the camera'],
      ['Scroll / + / −', 'Zoom in and out'],
      ['Esc', 'Back to town'],
    ]
      .map(([key, desc]) => '<div><kbd>' + key + '</kbd><span>' + desc + '</span></div>')
      .join('')}
    </div><p>On touchscreens, use the thumbstick or tap a folder. Your progress stays in this browser.</p>
    <p class="caveat">Jeff is a fictional guide. The streets, vehicles and people are illustrative. Records include similar names and company cases. A name match alone does not identify a person. Episodes illustrate accounts described in the files.</p></section>
    <div class="panelFoot">${btn('year', 'Start in 1993', 'secondary')}${btn('close', 'Keep exploring', 'primary')}</div></article>`,
  )
}
function action(btn) {
  const { act, site, row, n } = btn.dataset,
    i = Number(site)
  if (act === 'enter') enter(i)
  else if (act === 'open') openCase(+row, viewMode, true)
  else if (act === 'nextcase') {
    const r = cases[+row]
    if (from === 'year') year = r.date.slice(0, 4)
    openCase(+row, from, cases[current].site !== r.site)
  } else if (act === 'close') close()
  else if (act === 'map') map(mode === 'story' ? selected : nearest())
  else if (act === 'site') map(selected)
  else if (act === 'select') map(i)
  else if (act === 'walk') {
    close()
    engine?.walkTo(i)
  } else if (act === 'travel') {
    openCase(nextAt(sites[i]).i, mode === 'map' ? 'map' : '', true)
  } else if (act === 'help') help()
  else if (['year', 'book', 'links', 'library'].includes(act)) openBook(act)
  else if (act === 'side') {
    graphSide = btn.dataset.side
    groupPage = 0
    groupChoice = ''
    connections()
  } else if (act === 'page') {
    groupPage += Number(n)
    connections()
  } else if (act === 'chooseyear') {
    year = btn.dataset.year
    chronology()
  } else if (act === 'sort') {
    reverse = !reverse
    openBook()
  } else if (act === 'clear') {
    query = ''
    category = 'all'
    openBook()
  } else if (['stop', 'files', 'story'].includes(act)) {
    storyTab = act
    renderCase()
  } else if (act === 'audio') {
    audio.toggle()
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (b) action(b)
  else if (e.target === panel) close()
})
document.addEventListener('keydown', (e) => {
  if (screen !== 'town') return
  if (e.key === 'Escape' && mode) {
    e.preventDefault()
    close()
    return
  }
  if (e.target.matches('input,select') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
  if (e.key.toLowerCase() === 'm') mode === 'map' ? close() : map()
  if (e.key.toLowerCase() === 'j') mode === 'book' ? close() : openBook()
  if (e.key === '?') mode === 'help' ? close() : help()
  if (mode === 'story' && e.key === 'ArrowRight')
    panel.querySelector('.panelFoot [data-act=nextcase]')?.click()
})
async function boot() {
  await Promise.all(
    [
      'italic 900 48px "Barlow Condensed"',
      '900 48px "Barlow Condensed"',
      '800 16px Barlow',
      '600 16px Barlow',
    ].map((font) => document.fonts.load(font)),
  )
  if (screen !== 'story') return launch()
  const root = $('#play')
  const stage = Array.from(root.children)
  const loading = $('#loading')
  showGallery(root)
  loading.remove()
  audio.scene('story')
  soundControl($('#sound'), true)

  // Keep the same AudioContext when a player starts an episode or walks into town.
  // Modified clicks and deep links still use normal browser navigation.
  function start(e) {
    const link = e.target.closest('a[href^="?play="]')
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return
    const next = routeFor(new URL(link.href).searchParams.get('play'))
    if (next === 'story') return
    try {
      history.pushState(null, '', link.href)
    } catch {
      return
    }
    e.preventDefault()
    root.removeEventListener('click', start)
    const route = location.search
    addEventListener('popstate', () => {
      if (location.search !== route) location.reload()
    })
    screen = next
    audio.scene(next)
    audio.connect()
    document.body.classList.remove('browse')
    root.replaceChildren(...stage)
    document.body.append(loading)
    launch()
  }
  root.addEventListener('click', start)
}

function launch() {
  if (screen !== 'town') {
    try {
      playChapter(screen, data, audio)
      soundControl($('[data-cue=sound]'))
      $('#loading').remove()
      return
    } catch (e) {
      console.error(e)
      $('#loading').innerHTML =
        '<b>Paper Trails</b><span>This episode needs WebGL 2.</span><a href="?play=town">Open the casebook</a>'
      return
    }
  }
  audio.scene('town')
  document.title = 'Paper Trails · Free Roam'
  hud = createHud(
    {
      stick: (x, y) => {
        if (engine) Object.assign(engine.joystick, { x, y })
      },
    },
    sites,
    seen,
    cases.length,
    audio,
  )
  soundControl($('#sound'))
  try {
    engine = start($('#world'), {
      enter,
      hud: (state) => {
        if (!mode) hud.onFrame(state)
      },
    })
    engine.setVisited(hud.update())
    const caseId = new URLSearchParams(location.search).get('case')
    const returning = cases.find((r) => r.id === caseId)
    if (returning) openCase(returning.i, '', true)
  } catch (e) {
    console.error(e)
    openBook()
    $('#tally').textContent = '3D unavailable. Open this file in a WebGL 2 browser to walk.'
  }
  $('#loading').remove()
}
boot()
