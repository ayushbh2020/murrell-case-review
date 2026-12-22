import { encounter, musicLevel } from './encounter.js'
import { encounterTimes } from './story.js'
import { perspective } from './pov.js'
import * as T from 'three'
import { booth, landscape, danceFloor } from './desert.js'
import { player, stage, crowd, patrol } from './stage.js'
import { trail } from '../era.js'
import { distance } from '../navigation.js'

const keymap = { ArrowRight: 'd', ArrowLeft: 'a', ArrowDown: 's', ArrowUp: 'w' }
export function walker(canvas, camera, active, view) {
  let nav
  const keys = new Set(),
    mouse = new T.Vector2(),
    ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0)
  let route = [],
    thumb = null,
    stickX = 0,
    stickY = 0
  const pad = document.getElementById('vpad')
  function stop() {
    thumb = null
    stickX = stickY = 0
    route = []
    keys.clear()
    pad.hidden = true
  }
  function go(pos, q) {
    if (!q) return
    route = nav.route(pos, q)
  }
  function key(e) {
    return keymap[e.code] || e.key.toLowerCase()
  }
  window.addEventListener('keydown', (e) => {
    if (!active() || e.altKey || e.metaKey || e.ctrlKey) return
    if (['w', 'a', 's', 'd', 'shift'].includes(key(e))) {
      e.preventDefault()
      if (!e.repeat) keys.add(key(e))
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(key(e)))
  canvas.addEventListener('pointerdown', (e) => {
    if ((!active() && !view()) || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    thumb = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      look: view() && (e.pointerType === 'mouse' || e.clientX > innerWidth * 0.37 || !active()),
    }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (thumb?.id !== e.pointerId) return
    const x = e.clientX - thumb.x,
      y = e.clientY - thumb.y,
      d = Math.hypot(x, y)
    if (d < 8 && !thumb.drag) return
    thumb.drag = true
    if (thumb.look) {
      view()?.look(x, y)
      thumb.x = e.clientX
      thumb.y = e.clientY
      return
    }
    pad.hidden = false
    pad.style.left = thumb.x + 'px'
    pad.style.top = thumb.y + 'px'
    stickX = x / Math.max(32, d)
    stickY = y / Math.max(32, d)
    pad.firstChild.style.transform = 'translate(' + 28 * stickX + 'px,' + 28 * stickY + 'px)'
  })
  canvas.addEventListener('pointercancel', stop)
  let foot
  canvas.addEventListener('pointerup', (e) => {
    if (thumb?.id !== e.pointerId) return
    const tap = !thumb.drag
    thumb = null
    pad.hidden = true
    stickX = stickY = 0
    if (!tap || !active() || !foot) return
    mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    ray.setFromCamera(mouse, camera)
    const hit = ray.ray.intersectPlane(ground, new T.Vector3())
    if (!hit) return
    const target = active()
    if (distance(hit, target) < 2.3) go(foot, target)
    else
      go(foot, { x: T.MathUtils.clamp(hit.x, -11.4, 11.4), z: T.MathUtils.clamp(hit.z, -3.88, 6.82) })
  })
  function step(dt, pos) {
    let x = keys.has('d') - keys.has('a') + stickX
    let z = keys.has('s') - keys.has('w') + stickY
    const v = view()
    if (v) {
      const c = Math.cos(v.angle),
        s = Math.sin(v.angle)
      ;[x, z] = [x * c + z * s, -x * s + z * c]
    }
    let amount = Math.hypot(x, z)
    const speed = keys.has('shift') ? 7.75 : 4.66
    if (amount > 0.01) {
      route = []
      amount = Math.max(1, amount)
    } else if (route.length) {
      const target = route[0]
      x = target.x - pos.x
      z = target.z - pos.z
      amount = Math.hypot(x, z)
      if (amount < dt * speed + 0.002) {
        pos.set(target.x, 0, target.z)
        route.shift()
        return false
      }
    } else return false
    const dx = (dt * speed * x) / amount,
      dz = (dt * speed * z) / amount
    // Test each axis so diagonal motion slides along the speakers.
    if (nav.free(pos.x + dx, pos.z)) pos.x += dx
    if (nav.free(pos.x, pos.z + dz)) pos.z += dz
    return Math.atan2(x, z)
  }
  return {
    stop,
    go,
    step,
    get nav() {
      return nav
    },
    bind(pos, floor) {
      nav = floor
      foot = pos
    },
    get waypoint() {
      return route[0]
    },
    get routed() {
      return route.length > 0
    },
  }
}
export function yard(walk) {
  const scene = new T.Scene(),
    eyes = perspective(scene)
  const sky = landscape(scene)
  const deck = stage(scene),
    dance = crowd(scene),
    sheriff = patrol(scene),
    dj = player(scene)
  const sequence = encounter(scene, dj, sheriff)
  const draw = trail(scene)
  const pos = dj.root.position
  const nav = danceFloor()
  let cycle = 0
  const target = new T.Vector3(),
    eye = new T.Vector3(),
    aim = new T.Vector3()
  const change = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
  const move = (phase, dt, age, time, beat, power, goal, cam, reduced, aspect, fp) => {
    if (encounterTimes[phase]) {
      const level = musicLevel(phase, age)
      draw(pos, null, walk.nav, 0, true)
      eyes.show(false, false, time, cam, pos, false, 0)
      dj.root.visible = true
      sequence.shot(phase, age, time, beat, reduced, cam, aspect, level)
      const quiet = level < 0.6
      const clearPath = phase === 'arrival' && !reduced ? T.MathUtils.smoothstep(age, 1.75, 3.65) : 1
      deck(reduced ? 0 : time, reduced ? 0 : beat, quiet ? 0 : power, true, level)
      dance(reduced ? 0 : time, reduced ? 0 : beat, power, quiet, false, clearPath)
      sky.position.copy(cam.position)
      return false
    }
    sequence.clear()
    const playing = phase === 'mix' || phase === 'set' || phase === 'intro'
    let heading = false
    if (goal) heading = walk.step(dt, pos)
    const walking = heading !== false
    cycle += walking ? dt * 9.6 : 0
    if (walking || playing)
      dj.root.rotation.y += change(walking ? heading : 0, dj.root.rotation.y) * (1 - Math.exp(-dt * 15))
    if (playing && power && !walking && distance(pos, booth) < 0.49) dj.mix(time, beat)
    else dj.walk(cycle, walking ? 1 : 0, time)
    deck(time, beat, power, false)
    dance(time, beat, power, false, phase === 'ruling', 0)
    draw(pos, goal, walk.nav, reduced ? 0 : time, true)
    const narrow = Math.max(1, Math.min(1.47, 0.86 / aspect))
    if (phase === 'ruling') {
      eye.set(10.75, 3.62, 4.19 * narrow)
      target.set(9.77, 1.74, -10.98)
    } else {
      const moving = !!goal
      const front = playing ? 0 : T.MathUtils.smoothstep(age, 0, 0.7)
      const shift = moving ? T.MathUtils.clamp((goal.x - pos.x) * 0.21, -1.74, 1.74) : 0
      const shiftZ = moving ? T.MathUtils.clamp((goal.z - pos.z) * 0.16, -1, 1) : 0
      const travel = playing ? 0 : front
      const dist = (playing ? 13.52 : 11.86) * narrow
      const t = reduced ? 0 : Math.sin(time * 0.22)
      eye.set(
        pos.x + shift + 0.46 * t * (1 - travel),
        (playing ? 4.38 : 4.45 + travel * 3.36) * narrow,
        pos.z + dist,
      )
      target.set(pos.x + shift, playing ? 1.59 : 0.53, pos.z + shiftZ + (playing ? 1.2 : 0.4))
    }
    const rate =
      reduced || age < 0.001 || (phase === 'back' && age < 0.15) ? 1 : 1 - Math.exp(-dt * 5.5)
    cam.position.lerp(eye, rate)
    aim.lerp(target, rate)
    cam.lookAt(aim)
    dj.root.visible = !fp && phase !== 'ruling'
    if (fp && !reduced && goal) eyes.follow(pos, walk.waypoint, dt)
    eyes.show(fp, playing && distance(pos, booth) < 0.49, time, cam, pos, walking && !reduced, cycle)
    sky.position.copy(cam.position)
    return !!goal && distance(pos, goal) < 1.08
  }
  return {
    scene,
    nav,
    move,
    pos,
    eyes,
    reset(q = booth) {
      pos.set(q.x, 0, q.z)
      dj.root.rotation.y = 0
      aim.set(0, 1.59, -1.3)
    },
  }
}
