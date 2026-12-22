import * as T from 'three'
import { yard, walker } from './yard.js'
import { filing, kitchen, cell } from './interludes.js'
import { soundtrack } from './sound.js'
import { highway } from './drive.js'
import { airport, bookingDesk } from './epilogue.js'
import { coast } from './keys.js'
import { beverlyHills } from './beverly.js'
import { booth, fence } from './desert.js'
import { icon } from '../icons.js'
import { cityLights, sanDiego, highDesert } from './city.js'
import { filings, caseList, recapIntros } from './recaps.js'
import { activities } from './activities.js'
import { beach } from './venice.js'
import { shop } from './garage.js'
import { ecoBoom, joshuaTree } from './ecoboom.js'
import { claimDesk } from './claim.js'
import { floors } from './venue.js'
import { traffic } from './traffic.js'
import { apartments, hearing, warehouse } from './streetscenes.js'
import { beats, chapters, sources, sections, encounterTimes, ecoBoomClaimUrl } from './story.js'
import { restaurant } from './restaurant.js'
import { gordonVisit } from './gordonVisit.js'
import { gordonCourt, gordonDesk } from './gordonShots.js'
import { gordonTimes, gordonScenes } from './gordon.js'
import { comparison, topicFor } from './compare.js'
import './gordon.css'
import { episodeSave } from '../modes.js'
import { musicLevel } from './encounter.js'
import './party.css'
import './claim.css'

const $ = (s) => document.querySelector(s)
const button = (key, title, inner, cls = '') =>
  `<button type="button" class="${cls}" data-cue="${key}" aria-label="${title}" title="${title}">${inner}</button>`
const forward = (label) => button('advance', label, `${label}${icon('next', 17)}`, 'leadAction')
const cutscenes = {
  opening: filing,
  april: filing,
  sandiego: sanDiego,
  drive: highway,
  returning: cityLights,
  afterShow: beach,
  afterDesert: highDesert,
  restaurant,
  handoff: gordonDesk,
  vacant: gordonCourt,
  overlap: gordonDesk,
  delivery: gordonDesk,
  secondAward: gordonCourt,
  newOrders: gordonCourt,
  courthouseCheck: gordonCourt,
  sheriffVisit: gordonVisit,
  paidCheck: gordonDesk,
  agreement: gordonCourt,
  settled: gordonDesk,
  ecoboom: ecoBoom,
  tally: ecoBoom,
  testimony: joshuaTree,
  ecoruling: joshuaTree,
  beforeFlight: cityLights,
  selby: apartments,
  keys: traffic,
  roadside: traffic,
  warrant: hearing,
  focus: warehouse,
  rent: warehouse,
  venice: beach,
  sunlight: beach,
  concert: beach,
  garage: shop,
  lift: shop,
  award: shop,
  east: highway,
  kitchen,
  cell,
  florida: airport,
  plantation: bookingDesk,
  floridaClosed: coast,
  closure: beverlyHills,
}
const onDeck = (k) => ['intro', 'mix', 'set', 'edge', 'back'].includes(k)
const movable = (k) => onDeck(k) || !!floors[k]
const auto = { drive: 6.2, ...encounterTimes, ...gordonTimes }
const sequences = [Object.keys(encounterTimes), Object.keys(gordonTimes)]
const sequenceFor = (phase) => sequences.find((shots) => shots.includes(phase))
const compareButton = () =>
  button('casePair', 'Compare the two cases', icon('book', 16) + 'Compare files', 'sideAction')
function playback(phase) {
  const shots = sequenceFor(phase)
  const current = shots.indexOf(phase)
  const timeline = shots
    .map((id, i) =>
      button(
        'shot-' + id,
        'Replay · ' + beats[id][2],
        '<i></i>',
        i === current ? 'playing' : i < current ? 'played' : '',
      ),
    )
    .join('')
  return (
    '<div class="playback">' +
    button('hold', 'Pause scene', '<span class="pauseSign"></span>', 'hold') +
    '<div class="shotTimeline" role="group" aria-label="Jump to a moment">' +
    timeline +
    '</div>' +
    button(
      'advance',
      current === shots.length - 1 ? beats[phase][4] : 'Next moment',
      icon('next', 19),
      'stepShot',
    ) +
    (gordonTimes[phase]
      ? compareButton()
      : button('outcome', 'Go to the court outcome', 'Court outcome', 'sideAction')) +
    '</div>'
  )
}
function mixer(mask) {
  return `<div id="sampler">${['Drums', 'Bass', 'Synth'].map((v, i) => `<button data-cue="track${i}" aria-pressed="${!!(mask & (1 << i))}"><kbd>${i + 1}</kbd>${v}<i></i></button>`).join('')}</div>`
}
export function playChapter(route, data) {
  document.body.classList.add('episode')
  document.title = 'Paper Trails · Story Mode'
  const save = episodeSave()
  const caseId = new URLSearchParams(location.search).get('case')
  const backToCase = data.rows.some((r) => r.id === caseId)
    ? '&amp;case=' + encodeURIComponent(caseId)
    : ''
  const roam =
    '<a href="?play=town' +
    backToCase +
    '">' +
    icon('walk', 17) +
    (backToCase ? 'Return to case' : 'Free Roam') +
    '</a>'
  const canvas = $('#world')
  canvas.setAttribute(
    'aria-label',
    'Paper Trails. Walk with the arrow keys or WASD, drag to look around and use V to change camera.',
  )
  const bar = $('#hud')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const render = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const cam = new T.PerspectiveCamera(50, 1, 0.066, 240)
  bar.innerHTML = `<header class="movieTop"><div class="series"><a class="cutName" href="?play=story" aria-label="Story Mode · All episodes" title="All episodes">${icon('prev', 18)}<span>Episodes</span><b></b></a><div id="ticks">${chapters.map(() => '<i></i>').join('')}</div></div>
  <nav>${button('camera', 'Change camera (V)', '', 'switchView')}${button('sound', 'Mute music', icon('audio', 19))}${button('pause', 'Pause and episodes', '<span class="pauseSign"></span>')}</nav></header>
  <div id="vpad" hidden><i></i></div>
  <div id="cue" aria-live="polite"></div><div id="tip"></div>
  <dialog id="intermission" aria-label="Episode menu"></dialog>`
  const panel = $('#intermission')
  let phase,
    elapsed = 0,
    elapsedAll = 0,
    park,
    current,
    paused = false,
    first = false,
    preference = null,
    autoWalk = false,
    stamp = false,
    held = false,
    progress,
    room = 0.54,
    radio = false,
    glass = -1,
    silenced = false,
    last = 0
  const sceneCache = new Map()
  const sound = soundtrack()
  const games = activities(bar)
  const claim = claimDesk(bar, sound, reduce)
  const claimUrl = ecoBoomClaimUrl(data)
  const goal = () =>
    floors[phase]?.target ??
    (phase === 'back' ? booth : ['edge', 'set', 'mix', 'intro'].includes(phase) ? fence : null)
  const walk = walker(
    canvas,
    cam,
    () => !paused && goal(),
    () => !paused && first && movable(phase) && current?.eyes,
  )
  const cameraButton = $('[data-cue=camera]'),
    soundButton = $('[data-cue=sound]')
  function stageSpace() {
    cam.clearViewOffset()
    if (phase !== 'closure' && (!gordonScenes[phase] || phase === 'restaurant')) return
    const top = $('.movieTop').getBoundingClientRect().bottom
    const bottom = innerHeight - $('#cue').offsetHeight - parseFloat(getComputedStyle($('#cue')).bottom)
    room = Math.max(0.21, (bottom - top - 16) / innerHeight)
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      0,
      (innerHeight - bottom - top) / 2,
      innerWidth,
      innerHeight,
    )
  }
  function resize() {
    cam.aspect = innerWidth / innerHeight
    cam.fov = first ? 72 : cutscenes[phase] ? 43 : 50
    if (cam.aspect < 1) cam.fov += Math.min(21, 17 * (1 / cam.aspect - 1))
    cam.updateProjectionMatrix()
    render.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(2250000 / (innerWidth * innerHeight))))
    render.setSize(innerWidth, innerHeight, false)
    stageSpace()
  }
  addEventListener('resize', resize)
  function changeCamera() {
    cameraButton.hidden = !movable(phase)
    cameraButton.innerHTML = `<span class="viewIcon"></span>${first ? '1st' : '3rd'}`
    cameraButton.title = first ? 'Switch to third person (V)' : 'Switch to first person (V)'
    cameraButton.setAttribute('aria-label', cameraButton.title)
    $('#tip').textContent =
      phase === 'keys'
        ? 'Hold → or D to pull over'
        : !movable(phase)
          ? ''
          : first
            ? 'Drag to look  ·  Tap to walk  ·  WASD'
            : 'Tap the ground or use WASD to walk'
    resize()
  }
  function updateSound() {
    soundButton.innerHTML = icon(sound.enabled ? 'audio' : 'mute', 19)
    const label = sound.enabled ? 'Mute sound (M)' : 'Enable sound (M)'
    soundButton.setAttribute('aria-label', label)
    soundButton.title = label
  }
  function paint() {
    const [index, when, title, caption, label] = beats[phase]
    const recap = Array.isArray(caption)
    bar.classList.toggle('recap', recap)
    const intro = recapIntros[phase]
    const story = recap
      ? (intro ? `<p>${intro}</p>` : '') +
        '<ol class="recapLines">' +
        caption.map(([date, copy]) => `<li><b>${date}</b><span>${copy}</span></li>`).join('') +
        '</ol>'
      : `<p>${caption}</p>`
    const mixing = phase === 'mix' || phase === 'set'
    const walking = !!floors[phase] || phase === 'edge' || phase === 'back'
    const inEncounter = !!sequenceFor(phase)
    bar.classList.toggle('gordon', !!gordonScenes[phase])
    bar.classList.toggle('encounter', inEncounter)
    bar.dataset.scene = phase
    $('.cutName b').textContent = recap
      ? when.split(' · ')[0].replace(' County', '').split(' to ')[0]
      : phase === 'closure'
        ? 'Beverly Hills'
        : chapters[index]
    Array.from($('#ticks').children).forEach((c, i) => {
      c.className = i === index ? 'active' : i < index ? 'done' : ''
    })
    const action = autoWalk
      ? button('stop', 'Stop walking', 'Stop walking', 'sideAction')
      : label
        ? forward(label)
        : ''
    const caseCount = recap ? filings(data.rows, phase).length : 0
    const aux = recap
      ? button(
          'files',
          'View all ' + caseCount + ' cases',
          icon('book', 17) + ' All ' + caseCount + ' cases',
          'sideAction',
        )
      : phase === 'tally' && claimUrl
        ? `<a href="${claimUrl}" target="_blank" rel="noopener noreferrer">Jeff’s claim ${icon('external', 15)}</a>`
        : gordonScenes[phase]
          ? compareButton()
          : phase === 'closure'
            ? `<a href="?play=town&amp;case=26BHSC02493">${icon('book', 17)} Case details</a>`
            : phase === 'kitchen'
              ? button(
                  'compare',
                  'Compare with the music off',
                  silenced ? 'Bring it back' : 'Cut the music',
                  'sideAction',
                )
              : phase === 'intro'
                ? button('tour', 'Explore the yard', 'Explore first', 'sideAction')
                : phase === 'opening'
                  ? roam
                  : phase === 'cell'
                    ? button('shot-arrival', 'Replay the arrest', 'Replay the scene', 'sideAction')
                    : auto[phase]
                      ? '<i class="filmTime" style="--run:' + auto[phase] + 's"></i>'
                      : ''
    $('#cue').innerHTML =
      `<div class="movieTag">${when}</div><h1>${title}</h1>${story}${mixing ? mixer(sound.layers) : games.controls(phase)}${inEncounter ? playback(phase) : `<div class="movieActions">${action}${aux}</div>`}`
    stageSpace()
    progress = inEncounter ? bar.querySelector('.playing i') : null
    if (walking && autoWalk) $('#tip').textContent = 'Tap the ground or use WASD to take control'
    if (!mixing && !autoWalk)
      $('#cue').animate(
        [
          { opacity: 0, transform: 'translateY(9px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: reduce ? 0 : 315 },
      )
  }
  function enter(next) {
    const prior = phase
    if (held) hold(false)
    phase = next
    save(next, prior)
    elapsed = 0
    autoWalk = false
    walk.stop()
    games.enter(next)
    claim.enter(next)
    if (next === 'closure') sound.effect('ending')
    if (['ecoruling', 'vacant', 'secondAward', 'agreement'].includes(next)) sound.effect('stamp')
    if (['handoff', 'paidCheck', 'delivery', 'overlap', 'settled'].includes(next)) sound.effect('paper')
    const make = cutscenes[next]
    if (make) {
      if (!sceneCache.has(make)) sceneCache.set(make, make())
      current = sceneCache.get(make)
      if (floors[next]) current.bind(walk)
    } else {
      park ??= yard(walk)
      current = park
      walk.bind(park.pos, park.nav)
      if (!onDeck(next)) park.reset()
    }
    silenced = false
    if (next === 'opening' || next === 'cell') stamp = false
    if (next === 'arrival') radio = false
    if (next === 'arrest') sound.effect('cuffs')
    if (next === 'intro' || next === 'back' || (next === 'mix' && prior === 'intro'))
      park.reset(next === 'back' ? fence : booth)
    if (next === 'intro' || next === 'ruling' || (make && next !== 'kitchen'))
      sound.setLayers(next === 'concert' ? 8 : 0)
    if (next === 'concert') sound.ear(0, 0, false, 1)
    if (next === 'roadside') sound.effect('radio')
    if (next === 'lift') sound.effect('hoist')
    if (next === 'mix' && prior === 'intro') sound.setLayers(1)
    if ((encounterTimes[next] || ['edge', 'back', 'kitchen'].includes(next)) && !(sound.layers & 7))
      sound.setLayers(7)
    first = movable(next) && (preference ?? ['mix', 'set'].includes(next))
    if (first)
      current.eyes.aim(
        current.pos,
        floors[next]?.target ?? (next === 'back' ? booth : next === 'edge' ? fence : null),
      )
    if (
      !reduce &&
      prior &&
      !(encounterTimes[prior] && encounterTimes[next]) &&
      !['set', 'mix', 'edge', 'april', 'roadside'].includes(next)
    )
      canvas.animate([{ opacity: 0.13 }, { opacity: 1 }], { duration: 480 })
    changeCamera()
    paint()
  }
  function hold(on) {
    held = on
    sound.pause(on || paused)
    const b = bar.querySelector('[data-cue=hold]')
    b.innerHTML = held ? '<span class="playSign"></span>' : '<span class="pauseSign"></span>'
    b.title = held ? 'Resume scene' : 'Pause scene'
    b.setAttribute('aria-label', b.title)
  }
  function go() {
    if (phase === 'tally' && !claim.finish()) return
    const dest = beats[phase][5]
    if (dest === 'story') {
      location.assign('?play=story')
      return
    }
    if (dest === 'walk') {
      if (phase === 'set') enter('edge')
      autoWalk = true
      walk.go(current.pos, goal())
      if (first) current.eyes.aim(current.pos, walk.waypoint || goal())
      paint()
    } else if (dest) enter(dest)
  }
  function showFiles(all) {
    const rows = filings(data.rows, all ? null : phase)
    panel.setAttribute('aria-label', 'Case list')
    panel.innerHTML = `<div class="breakTop"><h2>${rows.length} cases</h2>${button('resume', 'Return to scene', icon('close'))}</div>
      <div class="filings">${caseList(rows, data.base)}</div>
      <div class="movieActions">${button('resume', 'Return to scene', 'Return to scene', 'leadAction')}</div>`
    panel.scrollTop = 0
    panel.querySelector('button').focus({ preventScroll: true })
  }
  function pause(show) {
    if (paused === show) return
    paused = show
    sound.pause(show || held)
    games.release()
    claim.cancel()
    walk.stop()
    if (show) {
      if (autoWalk) {
        autoWalk = false
        changeCamera()
        paint()
      }
      bar.classList.add('still')
      panel.setAttribute('aria-label', 'Episode menu')
      panel.innerHTML = `<div class="breakTop"><h2>Story Mode</h2><div class="switchToTown">${roam}</div>${button('resume', 'Resume', icon('close'))}</div>
       <p>Walk with WASD or tap the ground. In first person, drag to look around. Use V to switch views and M for sound. Select an episode to play from its start.</p>
       <div id="jumpList">${sections.map(([id, , label, year]) => button('goto-' + id, label, `<small>${year}</small> ${label}${icon('next', 14)}`)).join('')}${button('allFiles', 'Browse all cases', icon('book', 16) + ' All ' + data.rows.length + ' cases')}</div>
       <details><summary>Case files &amp; sources</summary><p>The locations, people, music and route are illustrated. The documents give separate accounts. A shared name alone can’t tie two people together.</p>
       ${sources(data)
         .map(
           ([label, copy, link]) =>
             `<div class="evidence">${link ? `<a href="${link}" rel="noopener noreferrer" target="_blank">${label} ${icon('external', 15)}</a>` : label}<p>${copy}</p></div>`,
         )
         .join('')}</details>
       <div class="movieActions">${button('resume', 'Resume play', 'Resume', 'leadAction')}<a href="?play=story">All episodes</a></div>`
      panel.showModal()
      panel.scrollTop = 0
    } else {
      panel.close()
      bar.classList.remove('still')
    }
  }
  function inspect(topic) {
    pause(true)
    panel.setAttribute('aria-label', 'Compare cases')
    panel.innerHTML = comparison(data, topic)
    panel.scrollTop = 0
    panel.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
  }
  function cue(id) {
    if (id !== 'sound' && !held) sound.connect()
    if (id === 'resume' || id === 'pause') return pause(!paused)
    if (id === 'casePair' && gordonScenes[phase]) return inspect(topicFor(phase))
    if (id.startsWith('topic-') && paused) return inspect(id.slice(6))
    if (id === 'files' || id === 'allFiles') {
      pause(true)
      return showFiles(id === 'allFiles')
    }
    if (id.startsWith('goto-')) {
      pause(false)
      preference = null
      return enter(id.slice(5))
    }
    if (paused) return
    if (id.startsWith('shot-') && sequenceFor(id.slice(5))) return enter(id.slice(5))
    if (id === 'hold' && sequenceFor(phase)) return hold(!held)
    if (id === 'outcome' && encounterTimes[phase]) return enter('cell')
    if (id === 'camera' && movable(phase)) {
      first = preference = !first
      if (first)
        current.eyes.aim(current.pos, floors[phase] || ['edge', 'back'].includes(phase) ? goal() : null)
      changeCamera()
    }
    if (id === 'sound') {
      sound.toggle()
      if (held) sound.pause(true)
      updateSound()
    }
    if (id === 'compare' && phase === 'kitchen') {
      silenced = !silenced
      const b = $('[data-cue=compare]')
      b.textContent = silenced ? 'Bring it back' : 'Cut the music'
      b.setAttribute('aria-label', b.textContent)
      b.title = b.textContent
    }
    if (phase === 'lift' && id.startsWith('cost')) games.selectCost(+id.at(-1), beats.lift[3])
    if (id === 'advance') go()
    if (id === 'tour') {
      sound.setLayers(7)
      enter('edge')
    }
    if (id === 'stop') {
      walk.stop()
      autoWalk = false
      changeCamera()
      paint()
    }
    if (id.startsWith('track') && ['mix', 'set'].includes(phase)) {
      const mask = sound.layers ^ (1 << Number(id.at(-1)))
      sound.setLayers(mask)
      if (mask === 7 && phase === 'mix') {
        phase = 'set'
        paint()
      } else
        for (const [i, b] of Array.from($('#sampler').children).entries())
          b.setAttribute('aria-pressed', !!(mask & (1 << i)))
    }
  }
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-cue]')
    if (b) cue(b.dataset.cue)
  })
  panel.addEventListener('cancel', (e) => {
    e.preventDefault()
    pause(false)
  })
  function manualWalk() {
    if (!goal() || paused) return
    sound.connect()
    if (phase === 'intro' || phase === 'mix' || phase === 'set') {
      if (phase === 'intro' || !sound.layers) sound.setLayers(7)
      phase = 'edge'
      elapsed = 0
      if (first && preference === null && !park.eyes.lookedAround) {
        // Face the aisle alongside the mixer so walking forward clears the table.
        park.eyes.aim(park.pos, walk.nav.route(park.pos, goal())[0])
      }
      changeCamera()
      paint()
    }
    if (autoWalk) {
      autoWalk = false
      changeCamera()
      paint()
    }
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (!first || (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.37)) manualWalk()
  })
  canvas.addEventListener('pointerup', () => {
    if (first && walk.routed) manualWalk()
  })
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || paused) return
    if (games.key(phase, e)) {
      if (!e.repeat) sound.connect()
      return
    }
    if (e.repeat) return
    if (e.code === 'Escape') {
      e.preventDefault()
      pause(true)
      return
    }
    const shots = sequenceFor(phase)
    if (
      shots &&
      ['Space', 'ArrowRight', 'ArrowLeft'].includes(e.code) &&
      !e.target.closest('a,summary')
    ) {
      if (e.code === 'Space' && e.target.closest('button')) return
      e.preventDefault()
      if (e.code === 'Space') cue('hold')
      if (e.code === 'ArrowRight') cue('advance')
      if (e.code === 'ArrowLeft') cue('shot-' + shots[Math.max(0, shots.indexOf(phase) - 1)])
      return
    }
    if (/^Key[WASD]$|^Arrow/.test(e.code)) manualWalk()
    if (e.code === 'KeyV') cue('camera')
    if (e.code === 'KeyM') cue('sound')
    if (/^[1-3]$/.test(e.key)) {
      if (phase === 'tally') claim.add(+e.key - 1)
      else cue((phase === 'lift' ? 'cost' : 'track') + (+e.key - 1))
    }
    if ((e.code === 'Space' || e.code === 'Enter') && !e.target.closest('button,a,summary')) {
      e.preventDefault()
      if (phase === 'mix') cue('track' + [0, 1, 2].find((i) => !(sound.layers & (1 << i))))
      else cue('advance')
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause(true)
  })
  window.addEventListener('blur', () => {
    if (!paused) {
      walk.stop()
      if (autoWalk) {
        autoWalk = false
        changeCamera()
        paint()
      }
    }
  })
  const driveOffset = { east: 6.6 }
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (paused || (held && elapsed > 0) || document.hidden) return
    elapsedAll += dt
    if (games.advance(phase, dt) || (auto[phase] && elapsed >= auto[phase])) go()
    const t = elapsedAll,
      beat = sound.beat ?? t * 2
    let scene,
      arrived = false
    if (progress) progress.style.transform = 'scaleX(' + elapsed / auto[phase] + ')'
    if (cutscenes[phase]) {
      const shotTime = phase === 'april' ? 5.4 : elapsed + (driveOffset[phase] || 0)
      arrived = current.frame(shotTime, reduce, cam, cam.aspect, silenced ? 0.5 : beat, {
        phase,
        room,
        dt,
        walk,
        first,
        ...games.state,
      })
      scene = current.scene
      if (phase === 'kitchen') {
        if (!silenced && Math.floor(beat) !== glass && Math.floor(beat) % 2 === 0) {
          glass = Math.floor(beat)
          sound.effect('glass')
        }
        sound.ear(0, 0, true, silenced ? 0 : 1)
      }
      if (!stamp && ((phase === 'cell' && elapsed > 1.3) || (phase === 'opening' && elapsed > 3.78))) {
        stamp = true
        sound.effect(phase === 'cell' ? 'door' : 'stamp')
      }
    } else {
      scene = park.scene
      if (phase === 'arrival' && !radio && elapsed > 2.65) {
        sound.effect('radio')
        radio = true
      }
      const fade = musicLevel(phase, elapsed)
      sound.ear(park.pos.x, park.pos.z, false, fade)
      const moving = ['back', 'edge'].includes(phase)
      const mask = sound.layers
      const power = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1)
      arrived = park.move(
        phase,
        dt,
        elapsed,
        t,
        beat,
        power,
        moving ? goal() : null,
        cam,
        reduce,
        cam.aspect,
        first,
      )
    }
    render.render(scene, cam)
    elapsed += dt
    if (arrived) enter(floors[phase]?.next ?? (phase === 'back' ? 'arrival' : 'kitchen'))
  }
  updateSound()
  enter(route)
  render.setAnimationLoop(frame)
}
