import * as T from 'three'
import { box, cyl, node, sign, batch, shadow } from './craft.js'
import { car } from './street.js'
import { houses } from './blocks.js'
import { startLot, places } from './places.js'
import { distance } from './navigation.js'

// Earlier storefronts are a fictional time cue. They make no claim about opening dates.
export function periodTown(city, lots, sun, traffic) {
  const oldNames = {
    SCMB2200191: [2022, 'CAFE', 0xd06a48],
    '19SMSC01214': [2019, 'GARAGE', 0x519596],
    '20SMSC00800': [2020, 'GARAGE', 0x8d9957],
    '16IWSC00404': [2016, 'SERVICE BAY', 0x3d768a],
    '11S01496': [2011, 'VINYL & TAPES', 0x995a76],
    '37-2015-00317882-SC-SC-NC': [2015, 'RECORDS', 0x345775],
    SCMB2400160: [2024, 'VIDEO RENTAL', 0x35658e],
    '20SMSC00160': [2020, 'PIER MARKET', 0xad7739],
  }
  const shops = places.filter((p) => oldNames[p.ids[0]]).map((p) => [p.i, ...oldNames[p.ids[0]]])
  const early = shops.map(([i, year, label, color]) => {
    const p = places[i],
      g = node(city, p.x, 0, p.z)
    box(g, color, 0, 2.17, -3, 13.66, 4.34, 7.8)
    box(g, 0xfbe3b3, 0, 4.379, -3, 14, 0.339, 8.04)
    for (const s of [-1, 1]) {
      box(g, 0x244860, 3.83 * s, 1.734, 0.944, 5.172, 2.211, 0.12)
      for (let j = 0; j < 3; j++)
        box(g, 0x609ba8, 3.83 * s + 1.66 * (j - 1), 1.722, 1.023, 1.53, 1.977, 0.05)
    }
    box(g, 0x264455, 0, 1.352, 1, 1.94, 2.73, 0.12)
    sign(g, label, 0, 3.795, 1.051, 10.07, 1.1, '#2a3551', '#ffda76', 0, true)
    batch(g)
    return { i, g, year }
  })
  const flats = node(city, places[startLot].x, 0, places[startLot].z)
  houses(flats, { key: 'apartments' })
  box(flats, 0x295358, 0, 4.843, 0.944, 9.4, 1.25, 0.23)
  sign(flats, 'A P A R T M E N T S', 0, 4.843, 1.074, 9.13, 1.05, '#19585b', '#ffedb4', 0, true)
  batch(flats)
  early.push({ i: startLot, g: flats, year: 1998 })
  const vintage = node(city)
  for (const side of [-1, 1]) {
    const v = car(
      vintage,
      places[startLot].x + side * 5.6,
      places[startLot].z - 11 + side * 1.56,
      side === 1 ? Math.PI : 0,
      side < 0 ? 0x1f928b : 0x992633,
      'sedan',
      -0.054,
    )
    box(v, 0xf8e6bc, -0.171, 2.089, 0, 2.37, 0.214, 1.82)
    for (const s of [-1, 1]) box(v, 0xf8e6bc, 0, 0.812, 0.928 * s, 4.11, 0.098, 0.055)
  }
  batch(vintage)
  const phone = node(city)
  for (const p of places.filter((v) =>
    ['courthouse', 'station', 'marina', 'apartments'].includes(v.key),
  )) {
    const g = node(phone, p.x + 6.27, 0, p.z + 1.584)
    box(g, 0x1b4053, 0, 1.1, 0, 0.48, 2.2, 0.4)
    box(g, 0x2268a5, 0, 2.087, 0, 1.017, 1.63, 0.859)
    box(g, 0x223748, 0, 1.91, 0.413, 0.816, 1.121, 0.231)
    box(g, 0x9daca7, 0.094, 1.92, 0.57, 0.399, 0.71, 0.135)
    box(g, 0x121e36, -0.219, 1.97, 0.649, 0.115, 0.577, 0.11)
    sign(g, 'PHONE', 0, 2.713, 0.449, 0.899, 0.289)
  }
  batch(phone)
  return (year, chapter) => {
    for (const { g, i, year: began } of early) {
      if (g.visible !== year < began) lots[i].ghost = null
      g.visible = year < began
      lots[i].b.visible = !g.visible
      lots[i].old = g.visible ? g : null
    }
    phone.visible = year < 2007
    vintage.visible = year < 2000
    traffic.forEach((m, i) => (m.visible = year >= 2000 || i > 1))
    sun.color.set([0xffdfac, 0xfadfb6, 0xffedc4, 0xffcca4, 0xffe4c4, 0xffedce][chapter] || 0xffe4ba)
    sun.position.set([-48, -30, -18, 32, 20, -39][chapter] ?? -39, 68, 34)
    sun.shadow.needsUpdate = true
  }
}
export function trail(scene) {
  const dot = new T.MeshBasicMaterial({ color: 0xffda5c })
  const ring = new T.Mesh(new T.RingGeometry(0.89, 0.98, 40), dot)
  ring.rotation.x = -Math.PI / 2
  scene.add(ring)
  const pin = node(scene)
  const gem = new T.Mesh(
    new T.OctahedronGeometry(0.45),
    new T.MeshStandardMaterial({ color: 0xffbe1d, emissive: 0x975004 }),
  )
  gem.scale.y = 1.42
  pin.add(gem)
  const shadowRing = new T.Mesh(
    new T.CircleGeometry(0.89, 40),
    new T.MeshBasicMaterial({ color: 0xffad22, opacity: 0.25, transparent: true }),
  )
  shadowRing.rotation.x = -Math.PI / 2
  pin.add(shadowRing)
  const geo = new T.CircleGeometry(0.115, 12)
  geo.rotateX(-Math.PI / 2)
  const beads = new T.InstancedMesh(geo, dot, 52)
  // Keep the gold path visible on both pale sidewalks and dark asphalt.
  const edge = new T.InstancedMesh(
    new T.RingGeometry(0.113, 0.151, 12).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0x694311 }),
    52,
  )
  edge.instanceMatrix = beads.instanceMatrix
  beads.frustumCulled = edge.frustumCulled = false
  scene.add(beads, edge)
  const matrix = new T.Matrix4()
  let last = null,
    guide = []
  return (pos, goal, nav, t, indoors) => {
    ring.visible = pin.visible = !!goal && indoors
    beads.count = edge.count = 0
    if (!goal) {
      last = null
      return []
    }
    ring.position.set(goal.x, 0.106, goal.z)
    pin.position.set(goal.x, 0, goal.z)
    gem.position.y = 1.544 + Math.sin(t * 3) * 0.147
    gem.rotation.y = t * 1.74
    gem.visible = indoors
    shadowRing.position.y = 0.097
    if (!last || distance(pos, last) > 0.63 || goal.x !== last.gx || goal.z !== last.gz) {
      guide = nav.route(pos, goal)
      last = { x: pos.x, z: pos.z, gx: goal.x, gz: goal.z }
    }
    let a = pos
    for (const b of guide) {
      const len = distance(a, b)
      for (let j = 0.64; j < len && beads.count < 52; j += 0.638) {
        const x = a.x + ((b.x - a.x) * j) / len,
          z = a.z + ((b.z - a.z) * j) / len
        if (Math.hypot(x - goal.x, z - goal.z) < 1 || Math.hypot(x - pos.x, z - pos.z) < 0.94) continue
        beads.setMatrixAt(beads.count++, matrix.makeTranslation(x, 0.111, z))
      }
      a = b
    }
    edge.count = beads.count
    beads.instanceMatrix.needsUpdate = true
    return guide
  }
}
