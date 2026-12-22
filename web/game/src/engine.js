import * as T from 'three'
import { town } from './town.js'
import { person } from './street.js'
import { distance, walkInTrigger } from './navigation.js'
import { bounds, spawn, door, places } from './places.js'

const clamp = T.MathUtils.clamp
export function start(canvas, events) {
  const render = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  render.shadowMap.enabled = true
  render.shadowMap.type = T.PCFSoftShadowMap
  render.shadowMap.autoUpdate = false
  render.shadowMap.needsUpdate = true
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 220)
  scene.background = new T.Color(0xffd9af)
  scene.fog = new T.Fog(0xffe7c4, 83, 130)
  const sun = new T.DirectionalLight(0xffe4ba, 2.23)
  sun.position.set(-39, 68, 34)
  sun.castShadow = true
  const s = sun.shadow
  s.mapSize.set(4096, 4096)
  s.bias = -0.00024
  s.normalBias = 0.029
  s.radius = 2
  Object.assign(s.camera, { near: -75, far: 265, left: -127, right: 127, top: 121, bottom: -121 })
  s.camera.updateProjectionMatrix()
  scene.add(new T.HemisphereLight(0xfff9f2, 0xcfbdce, 1.98), sun)
  const city = new T.Group()
  scene.add(city)
  const { motion, lots, streets: nav } = town(city)
  const walkedIn = walkInTrigger()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')

  const avatar = person(scene, spawn.x, spawn.z, true)
  const hero = avatar.root,
    pos = hero.position
  hero.rotation.y = 0.135
  // Moving actors carry local contact shadows rather than leaving shadows on the baked map.
  hero.traverse((o) => {
    o.castShadow = false
  })
  const halo = new T.Mesh(
    new T.RingGeometry(0.704, 0.766, 45),
    new T.MeshBasicMaterial({ color: 0xfff9d9 }),
  )
  halo.rotation.x = -Math.PI / 2
  halo.position.y = 0.072
  scene.add(halo)
  const targetRing = halo.clone()
  targetRing.material = new T.MeshBasicMaterial({ color: 0x88ffff })
  scene.add(targetRing)
  const held = new Set(),
    joystick = { x: 0, y: 0 }
  let route = [],
    walkingTo = null,
    phase = 0,
    t = 0,
    angle = 0.45,
    yaw = 0.45,
    zoom = 1,
    magnify = 1
  let focus = null,
    paused = false,
    near = null,
    nearDist = 0
  const target = new T.Vector3(pos.x, 1, pos.z),
    follow = target.clone()
  let w, h, unit
  function scale() {
    unit = Math.min(56, Math.max(20, Math.min(w / 30, h / 22.7))) * magnify
    cam.left = -w / (2 * unit)
    cam.right = -cam.left
    cam.top = h / (2 * unit)
    cam.bottom = -cam.top
    cam.updateProjectionMatrix()
  }
  function resize() {
    w = innerWidth
    h = innerHeight
    render.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt(3200000 / (w * h))))
    render.setSize(w, h, false)
    scale()
  }
  resize()
  addEventListener('resize', resize)
  const movement = [
    'KeyW',
    'KeyS',
    'KeyA',
    'KeyD',
    'ArrowUp',
    'ArrowLeft',
    'ArrowRight',
    'ArrowDown',
    'ShiftLeft',
    'ShiftRight',
  ]
  function clear() {
    held.clear()
    joystick.x = joystick.y = 0
  }
  addEventListener('blur', () => {
    clear()
    route = []
    walkingTo = null
  })
  addEventListener('keydown', (e) => {
    if (paused || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter')) return
    if (movement.includes(e.code)) {
      e.preventDefault()
      if (!e.repeat) held.add(e.code)
    }
    if (e.repeat) return
    if (e.code === 'KeyQ') angle -= Math.PI / 2
    if (e.code === 'KeyR') angle += Math.PI / 2
    if (e.code === 'KeyE' || e.code === 'Space') {
      e.preventDefault()
      if (near !== null) events.enter(near)
    }
    if (e.code === 'Equal' || e.code === 'Minus')
      zoom = clamp(zoom * (e.code === 'Equal' ? 1.16 : 0.867), 0.64, 1.66)
  })
  addEventListener('keyup', (e) => held.delete(e.code))
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!paused) {
        e.preventDefault()
        zoom = clamp(zoom * Math.exp(-e.deltaY * 0.00138), 0.64, 1.66)
      }
    },
    { passive: false },
  )
  let pointer = null
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  canvas.addEventListener('pointerdown', (e) => {
    if (paused || e.button !== 0) return
    pointer = { x: e.clientX, y: e.clientY, angle }
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!pointer) return
    if (Math.abs(e.clientX - pointer.x) > 6) angle = pointer.angle - (e.clientX - pointer.x) * 0.006
  })
  canvas.addEventListener('pointercancel', () => (pointer = null))
  canvas.addEventListener('pointerup', (e) => {
    const pt = pointer
    pointer = null
    if (!pt || paused || Math.hypot(pt.x - e.clientX, pt.y - e.clientY) > 9) return
    ray.setFromCamera(new T.Vector2((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2), cam)
    for (const [i, l] of lots.entries()) {
      if (!l.anchor.visible) continue
      if (ray.intersectObject(l.file, true).length || ray.intersectObject(l.ring).length) {
        if (near === i) events.enter(i)
        else walkTo(i)
        return
      }
    }
    const hit = ray.ray.intersectPlane(plane, new T.Vector3())
    if (!hit) return
    for (const [i, l] of lots.entries()) {
      const p = places[i]
      if (
        distance(hit, l.loc) < 1.45 ||
        (Math.abs(hit.x - p.x) < 6.91 && hit.z > p.z - 7.7 && hit.z < p.z + 0.72 && !l.ghost)
      ) {
        if (near === i) events.enter(i)
        else walkTo(i)
        return
      }
    }
    walkingTo = null
    route = nav.route(pos, hit)
  })
  function walkTo(i) {
    const p = door(places[i])
    route = nav.route(pos, { x: p.x, z: p.z + 1.422 })
    walkingTo = route.length ? i : null
  }
  function travel(i) {
    clear()
    route = []
    walkingTo = null
    const p = door(places[i])
    pos.set(p.x + 1.17, 0, p.z + 1.48)
    target.set(pos.x, 1, pos.z)
    hero.rotation.y = -2.42
    angle = yaw = 0.45
    zoom = 1
    near = i
  }
  const key = (k, d) => Number(held.has('Key' + k) || held.has('Arrow' + d))
  const rot = new T.Vector3()
  let prev = performance.now(),
    lastDraw = -100,
    lastRender = -100
  function frame(now) {
    requestAnimationFrame(frame)
    if (document.hidden) return
    if (paused && now - lastRender < (focus === null ? 125 : 32)) return
    lastRender = now
    const dt = clamp((now - prev) / 1000, 0, 0.085)
    prev = now
    t += dt
    yaw += (angle - yaw) * (1 - Math.exp(-dt * 7.6))
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw)
    let dx = 0,
      dz = 0
    const fast = held.has('ShiftLeft') || held.has('ShiftRight')
    let speed = fast ? 8.92 : 5.27
    // Explicit routes have their own arrival event. A free walk (including a
    // ground tap) should only trigger after a real change of position.
    let freeWalk = !paused && walkingTo === null
    const beforeX = pos.x,
      beforeZ = pos.z
    if (!paused) {
      const a = key('D', 'Right') - key('A', 'Left') + joystick.x
      const b = key('S', 'Down') - key('W', 'Up') + joystick.y
      if (a || b) {
        freeWalk = true
        route = []
        walkingTo = null
        dx = a * cos + b * sin
        dz = -a * sin + b * cos
      } else if (route.length) {
        const goal = route[0]
        speed = walkingTo !== null ? 9.45 : 6.86
        dx = goal.x - pos.x
        dz = goal.z - pos.z
        if (distance(pos, goal) < speed * dt + 0.001) {
          pos.x = goal.x
          pos.z = goal.z
          route.shift()
          dx = dz = 0
          if (!route.length && walkingTo !== null) {
            const i = walkingTo
            walkingTo = null
            events.enter(i)
          }
        }
      }
    }
    const size = Math.hypot(dx, dz),
      moving = size > 0.001
    if (moving) {
      const step = (dt * speed) / size,
        nextX = pos.x + dx * step,
        nextZ = pos.z + dz * step
      if (nav.free(nextX, nextZ)) {
        pos.x = nextX
        pos.z = nextZ
      } else {
        if (nav.free(nextX, pos.z)) pos.x = nextX
        if (nav.free(pos.x, nextZ)) pos.z = nextZ
      }
      const desired = Math.atan2(dx, dz)
      hero.rotation.y +=
        Math.atan2(Math.sin(desired - hero.rotation.y), Math.cos(desired - hero.rotation.y)) *
        (1 - Math.exp(-dt * 17))
      phase += dt * speed * 1.89
    }
    avatar.walk(phase, moving ? 1 : 0, t)
    hero.position.y =
      Math.abs(pos.x + bounds.x - Math.round((pos.x + bounds.x) / 24) * 24) < 3.07 ||
      Math.abs(pos.z + bounds.z - Math.round((pos.z + bounds.z) / 22) * 22) < 3.07
        ? -0.083
        : 0
    halo.position.set(pos.x, pos.y + 0.062, pos.z)
    targetRing.visible = route.length > 0
    if (route.length) {
      const goal = route.at(-1)
      targetRing.position.set(goal.x, 0.057, goal.z)
      targetRing.scale.setScalar(0.72 + Math.cos(t * 7) * 0.12)
    }
    const pitch = focus !== null ? 0.55 : 0.66
    nearDist = 4.3
    near = null
    for (const [i, l] of lots.entries()) {
      const d = distance(l.loc, pos)
      if (d < nearDist) {
        near = i
        nearDist = d
      }
      // Test the camera ray at shoulder height against each nearby roof.
      const p = places[i]
      let blocks = false
      if (l.building && Math.abs(p.x - pos.x) < 19 && Math.abs(p.z - pos.z) < 21) {
        const limit = (l.height - 0.7) / Math.tan(pitch)
        for (let s = 0.24; s < limit; s += 0.4) {
          const z = pos.z + cos * s - p.z
          if (z < 1.07 && z > -7.9 && Math.abs(pos.x + sin * s - p.x) < 7.6) {
            blocks = true
            break
          }
        }
      }
      // Fade the whole facade when a wall is between the camera and the player.
      const ghost = blocks && focus !== i
      if (ghost !== l.ghost) {
        l.ghost = ghost
        l.b.traverse((o) => {
          if (!o.isMesh) return
          if (!o.userData.original) {
            o.userData.original = o.material
            const m = o.material.clone()
            m.transparent = true
            m.opacity = 0.105
            m.depthWrite = false
            m.side = T.FrontSide
            o.userData.ghost = m
          }
          o.material = ghost ? o.userData.ghost : o.userData.original
        })
      }
      l.anchor.visible = focus !== i
    }
    const walked = freeWalk && (pos.x !== beforeX || pos.z !== beforeZ)
    const marker = lots[near]?.loc
    if (walkedIn(pos, marker, walked)) {
      events.enter(near)
      return
    }
    const place = focus !== null ? places[focus] : null
    const drawer = w > 760 || (h <= 560 && w >= 600)
    if (place) {
      const side = drawer ? ((Math.min(w * 0.43, 445) + 18) / unit) * 0.5 : 0
      const up = drawer ? 0 : (h * 0.296) / unit
      follow.set(
        place.x + cos * side + sin * up * 0.523,
        2.05 - up * 0.853,
        place.z + 0.68 - sin * side + cos * up * 0.523,
      )
    } else follow.set(pos.x - 0.76, 1.72, pos.z - 2.38)
    target.lerp(follow, reduce.matches ? 1 : 1 - Math.exp(-dt * (place ? 4.4 : 9.2)))
    magnify +=
      ((place ? Math.min(1.33, Math.max(0.95, w / 960)) : zoom) - magnify) * (1 - Math.exp(-dt * 6))
    scale()
    rot.set(sin * Math.cos(pitch), Math.sin(pitch), cos * Math.cos(pitch))
    cam.position.copy(target).addScaledVector(rot, 70)
    cam.lookAt(target)
    cam.updateMatrixWorld()
    for (const fn of motion) fn(t, dt, pos)
    if (now - lastDraw > 48) {
      events.hud({
        pos,
        near,
        yaw,
        heading: hero.rotation.y,
        route,
        walkingTo,
        zoom,
        moving,
        t,
      })
      lastDraw = now
    }
    render.render(scene, cam)
  }
  frame(performance.now())
  return {
    walkTo,
    travel,

    get roadPosition() {
      return pos
    },
    joystick,

    setPaused(value, site = null) {
      paused = value
      focus = site
      clear()
      if (value) {
        route = []
        walkingTo = null
        if (site !== null) angle = 0.36
      }
    },

    setVisited(done) {
      for (const l of lots) l.ring.material.color.set(0xffd33f)
      for (const i of done) lots[i].ring.material.color.set(0x49f1b7)
    },
  }
}
