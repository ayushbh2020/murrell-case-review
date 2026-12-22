import { islands } from './party/islands.js'
import { icon } from './icons.js'
import { door } from './places.js'
import { distance } from './navigation.js'
import { lotColors } from './hud.js'

const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const tag = (i) => String(i + 1).padStart(2, '0')
export function drawMap({ sites, pick, pos, overlay, count, closeBtn, esc, btn }) {
  const p = sites[pick]
  const local = sites.filter((v) => v.district === p.district)
  const districts = sites.filter((v, i) => v.district !== sites[i - 1]?.district)
  const pinX = ((pos.x - local[0].x + 12) * 100) / (p.columns * 24)
  const pinZ = ((pos.z - local[0].z + 11) * 100) / (p.height * 22)
  const here = local.find((s) => distance(door(s), pos) < 4.3)
  const offMap = pinX < 0 || pinX > 100 || pinZ < 0 || pinZ > 100
  const tile = (v) =>
    btn(
      'select',
      `<b>${count(v) === v.rows.length ? icon('tick', 17) : tag(v.i)}</b>
     <span class="wide">${esc(v.name)}</span><span class="tiny">${esc(v.short)}</span>
     ${here === v ? '<i class="you" title="Jeff"></i>' : ''}`,
      'block',
      `aria-label="${esc(v.name)}" title="${esc(v.name)}" style="--tint:${lotColors[v.style]}" data-site="${v.i}" aria-pressed="${v === p}"`,
    )
  const controls = `<div class="mapActions">
    ${btn('walk', icon('walk') + 'Walk here', 'primary', 'data-site="' + p.i + '"')}
    ${btn('travel', icon('book', 18) + 'Open case', 'secondary', 'data-site="' + p.i + '"')}</div>`
  overlay(
    'map',
    `<article class="sheet large townmap">
    <div class="panelTop"><h2>Town map <small>${sites.length} stops</small></h2>
    <label class="search">${icon('search', 17)}<input type="search" id="stopSearch" aria-label="Find a stop" placeholder="Find a stop or case"></label>${closeBtn}</div>
    <nav class="districts" aria-label="Map areas">${districts.map((v) => btn('select', esc(v.area), '', 'data-site="' + v.i + '" aria-pressed="' + (p.district === v.district) + '"')).join('')}</nav>
    <div class="mapBody">
    <div class="paperMap${p.area === 'Florida' ? ' keysMap' : ''}">
       ${p.area === 'Florida' ? islands() : ''}
       <div id="stopResults" class="scroll" hidden></div>
       <div class="gridMap" style="--columns:${p.columns};--rows:${p.height}">
          ${local.map(tile).join('')}
          <div class="you" ${here || offMap ? 'hidden' : ''} title="Jeff" style="left:${pinX}%;top:${pinZ}%"></div>
       </div>
    </div>
    <div class="mapDetails">
      <div class="eyebrow">Stop ${tag(p.i)} &nbsp; / &nbsp; ${esc(p.area)}</div>
      <h2>${esc(p.name)}</h2><p class="lead">${esc(p.lead)}</p>
      <div class="meta"><span>${count(p)} of ${p.rows.length} explored</span></div>
      <div class="meter"><i style="width:${(count(p) / p.rows.length) * 100}%"></i></div>
      ${controls}
    </div></div>
    <div class="panelFoot"><span class="subtle">Illustrated locations · See case files for actual counties.</span>${btn('book', 'Casebook ' + icon('book', 17), 'secondary')}</div>
  </article>`,
  )
  const field = document.querySelector('#stopSearch'),
    results = document.querySelector('#stopResults')
  const city = document.querySelector('.gridMap')
  field.addEventListener('input', () => {
    const q = normalize(field.value)
    results.hidden = !q
    city.hidden = !!q
    const matches = sites.filter((v) =>
      normalize([v.name, ...v.rows.flatMap((r) => [r.title, r.id, r.group])].join(' ')).includes(q),
    )
    results.innerHTML =
      matches
        .map((v) =>
          btn(
            'select',
            `<span class="caseName"><b>${esc(v.name)}</b><small>${esc(v.area)} · ${v.rows.length} ${v.rows.length === 1 ? 'case' : 'cases'}</small></span>${icon('next', 16)}`,
            'record',
            'data-site="' + v.i + '"',
          ),
        )
        .join('') || '<p>No stops found.</p>'
    results.scrollTop = 0
  })
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      // The next dialog takes focus. Don't let this same Enter press activate its close button.
      e.preventDefault()
      e.stopPropagation()
      if (!results.hidden) results.querySelector('button')?.click()
    }
  })
}
