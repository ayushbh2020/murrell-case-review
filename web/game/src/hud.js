import { modeSwitch } from './modes.js'
import { avatar, icon } from './icons.js'
import { bounds, places, door } from './places.js'
import { distance } from './navigation.js'
const $ = (sel) => document.querySelector(sel)
export const lotColors = [
  '#a5aeb8',
  '#72a863',
  '#f3925c',
  '#7391ae',
  '#fdbe59',
  '#31a594',
  '#c96a95',
  '#79b686',
  '#5ac9d3',
  '#ca8057',
  '#8ba7b8',
  '#cf9863',
  '#ffba78',
  '#d8a46d',
  '#a97db3',
  '#ffb585',
]
export function drawRadar(ctx, { pos, yaw, heading, route }, flags) {
  const c = ctx
  c.save()
  c.scale(2, 2)
  c.fillStyle = '#46acb4'
  c.fillRect(0, 0, 140, 140)
  c.translate(70, 70)
  c.rotate(yaw)
  c.scale(2.22, 2.22)
  c.translate(-pos.x, -pos.z)
  c.fillStyle = '#375164'
  const x = bounds.x + 4,
    z = bounds.z + 4
  c.fillRect(-x, -z, x * 2, z * 2)
  c.fillStyle = '#97a55d'
  c.fillRect(-x, -z - 42, 2 * x + 42, 42)
  c.fillRect(-x, z, 2 * x + 42, 42)
  c.fillRect(x, -z, 42, z * 2)
  for (const p of places) {
    c.fillStyle = '#e1ceb0'
    c.fillRect(p.x - 9, p.z - 8, 18, 16)
    c.fillStyle = lotColors[p.style]
    c.fillRect(p.x - 7, p.z - 6.7, 14, 8.3)
    c.strokeStyle = '#294150'
    c.lineWidth = 0.55
    c.strokeRect(p.x - 7, p.z - 6.7, 14, 8.3)
    c.fillStyle = flags.has(p.i) ? '#66e9b9' : '#ffca32'
    c.beginPath()
    c.arc(p.x, p.z - 0.91, 2.02, 0, Math.PI * 2)
    c.fill()
    c.lineWidth = 0.86
    c.strokeStyle = '#1a3040'
    c.stroke()
  }
  if (route.length) {
    c.lineWidth = 1.44
    c.strokeStyle = '#ffcd32'
    c.beginPath()
    c.moveTo(pos.x, pos.z)
    for (const q of route) c.lineTo(q.x, q.z)
    c.stroke()
  }
  c.translate(pos.x, pos.z)
  c.scale(1 / 2.22, 1 / 2.22)
  c.fillStyle = '#152836'
  c.beginPath()
  c.arc(0, -58, 9, 0, Math.PI * 2)
  c.fill()
  c.save()
  c.translate(0, -58)
  c.rotate(-yaw)
  c.textAlign = 'center'
  c.fillStyle = '#fff5de'
  c.font = '800 11px Barlow'
  c.fillText('N', 0, 4)
  c.restore()
  c.rotate(-heading)
  c.fillStyle = '#fffdf3'
  c.lineWidth = 2.4
  c.strokeStyle = '#14232d'
  c.beginPath()
  c.moveTo(0, 11)
  c.lineTo(-8, -8)
  c.lineTo(0, -5)
  c.lineTo(8, -8)
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
}
export function sound() {
  let ctx,
    enabled = false,
    last = 0
  function tone(freq, duration = 0.145, volume = 0.066, wait = 0, type = 'sine') {
    if (!enabled) return
    const t = ctx.currentTime + wait
    const o = ctx.createOscillator(),
      g = ctx.createGain()
    o.type = type
    o.frequency.value = freq
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(volume, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.connect(g)
    g.connect(ctx.destination)
    o.start(t)
    o.stop(t + duration + 0.01)
  }
  return {
    toggle() {
      ctx ||= new AudioContext()
      ctx.resume()
      enabled = !enabled
      tone(450)
      tone(660, 0.18, 0.04, 0.095)
      return enabled
    },
    page() {
      tone(490)
      tone(735, 0.19, 0.035, 0.09)
    },
    win() {
      ;[392, 494, 587, 784].forEach((f, i) => tone(f, 0.32, 0.069, 0.12 * i))
    },
    step(t) {
      if (t - last > 0.291) {
        tone(104, 0.111, 0.027, 0, 'triangle')
        last = t
      }
    },
  }
}
export function createHud(ui, sites, seen, total, audio) {
  const count = (p) => p.rows.filter((r) => seen.has(r.id)).length
  let done = new Set(),
    cue = '',
    timer
  $('#hud').innerHTML = `
    <button id="player" data-act="book" aria-label="Jeff's case progress">${avatar}<span class="line"><span class="loud">Jeff</span><span id="progress"></span></span><span class="meter"><i></i></span></button>
    ${modeSwitch('town')}
    <nav id="tools">
      <button data-act="map" aria-label="Town map">${icon('map')}<span>Map</span><kbd>M</kbd></button>
      <button data-act="book" aria-label="Casebook">${icon('book')}<span>Casebook</span><kbd>J</kbd></button>
      <button class="small" id="sound" aria-label="Sound" title="Sound" aria-pressed="false" data-act="audio">${icon('mute')}</button>
      <button class="small" aria-label="How to play" data-act="help" title="How to play">${icon('help', 22)}</button>
    </nav>
    <button id="mini" data-act="map" aria-label="Open map"><canvas id="radar" width="280" height="280"></canvas><span id="district"></span></button>
    <div id="action" hidden></div>
    <button id="keys" data-act="help" aria-label="Game controls"><span><kbd>WASD</kbd> Walk</span><span><kbd>Shift</kbd> Run</span></button>
    <div id="joystick"><i></i></div>
    <div id="toast" role="status" hidden></div>`
  const ctx = $('#radar').getContext('2d'),
    district = $('#district'),
    action = $('#action')
  function progress(n) {
    $('#progress').innerHTML = icon('file', 17) + ' ' + n + ' / ' + total
    $('#player .meter i').style.width = (n / total) * 100 + '%'
  }
  function update() {
    done = new Set(sites.filter((p) => count(p) === p.rows.length).map((p) => p.i))
    progress(seen.size)
    cue = 'update'
    action.hidden = true
    return done
  }
  function toast(message) {
    clearTimeout(timer)
    const obj = $('#toast')
    obj.hidden = false
    obj.textContent = message
    timer = setTimeout(() => (obj.hidden = true), 3300)
  }
  function onFrame(state) {
    const { pos, near, moving, t, walkingTo } = state
    if (moving) audio.step(t)
    drawRadar(ctx, state, done)
    const p = places.reduce((a, b) => (distance(pos, a) < distance(pos, b) ? a : b))
    if (district.textContent !== p.area) district.textContent = p.area
    const id = walkingTo !== null ? 'walking' + walkingTo : near
    if (id === cue) return
    cue = id
    if (near === null && walkingTo === null) {
      action.hidden = true
      return
    }
    const dest = sites[walkingTo ?? near],
      walk = walkingTo !== null
    const sub = walk
      ? 'Walking there · Tap to open now'
      : count(dest) === dest.rows.length
        ? 'All cases explored'
        : count(dest) + ' of ' + dest.rows.length + ' explored'
    action.hidden = false
    action.innerHTML = `<button data-act="${walk ? 'travel' : 'enter'}" data-site="${dest.i}"><kbd>${walk ? icon('travel') : icon('file')}</kbd><span><span class="loud"></span><small>${sub}</small></span>${icon('next')}</button>`
    action.querySelector('.loud').textContent = dest.name
  }
  const joy = $('#joystick')
  function drag(e) {
    const rect = joy.getBoundingClientRect(),
      dx = e.clientX - rect.left - rect.width / 2,
      dy = e.clientY - rect.top - rect.height / 2
    const d = Math.max(32, Math.hypot(dx, dy)),
      x = dx / d,
      y = dy / d
    joy.firstChild.style.transform = 'translate(' + x * 32 + 'px,' + y * 32 + 'px)'
    ui.stick(x, y)
  }
  joy.onpointerdown = (e) => {
    joy.setPointerCapture(e.pointerId)
    drag(e)
  }
  joy.onpointermove = (e) => {
    if (joy.hasPointerCapture(e.pointerId)) drag(e)
  }
  joy.onlostpointercapture = () => {
    ui.stick(0, 0)
    joy.firstChild.style.transform = ''
  }
  return { update, onFrame, toast }
}
