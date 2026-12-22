import * as T from 'three'
import { batch, box, cyl, lump, node, random, pick, rod, shadow, sign, tau } from './craft.js'
import { makeLot, boat } from './blocks.js'
import { car, palm, person, lamp, hedge } from './street.js'
import { bounds, places, door } from './places.js'
import { streets } from './navigation.js'
const asphalt = 0x596073,
  sidewalk = 0xe3cdb2,
  paint = 0xffedce
const palette = [0x1c988d, 0xffb325, 0xd54128, 0x3b6fa3, 0xf2e7d3]
function pavement(world) {
  const base = node(world)
  box(base, asphalt, 0, -0.271, 0, bounds.x * 2 + 8, 0.32, bounds.z * 2 + 8)
  for (const p of places) {
    const a = node(base, p.x, 0, p.z)
    box(a, 0xb89e89, 0, -0.168, 0, 17.8, 0.241, 15.8)
    box(a, sidewalk, 0, -0.086, 0, 17.58, 0.179, 15.57)
    for (const s of [-1, 1]) {
      box(a, 0xc7ac98, 0, 0.006, s * 6.053, 17.6, 0.008, 0.043)
      box(a, 0xc7ac98, s * 7.076, 0.006, 0, 0.044, 0.008, 15.58)
      for (let j = -4; j < 5; j++) {
        box(a, 0xc8ae97, j * 1.926, 0.01, s * 6.9, 0.038, 0.009, 1.71)
        box(a, 0xc8ae97, s * 7.94, 0.01, j * 1.88, 1.683, 0.009, 0.043)
      }
      for (let j = -1; j <= 1; j++) {
        box(a, j ? 0xc55542 : 0xf8ddbb, j * 5.92, -0.065, s * 7.828, 5.929, 0.16, 0.159)
        box(a, j ? 0xc55542 : 0xecd4b4, s * 8.83, -0.065, j * 5.24, 0.15, 0.16, 5.257)
      }
    }
    // Crosswalks at the ends of each block.
    for (const s of [-1, 1])
      for (let n = -3; n <= 3; n++) {
        box(a, paint, 7.604 * s, -0.094, 11 + n * 0.852, 1.648, 0.014, 0.42)
        box(a, paint, 12 + n * 0.852, -0.094, s * 6.792, 0.435, 0.014, 1.492)
      }
    for (const s of [-1, 1]) {
      box(a, 0xffbe46, 0, -0.091, 11 + s * 0.106, 12.221, 0.018, 0.073)
      box(a, 0xffbe46, 12 + s * 0.103, -0.091, 0, 0.074, 0.018, 10.094)
      box(a, paint, 6.265 * s, -0.091, 11 - s * 1.562, 0.18, 0.019, 2.76)
      box(a, paint, 12 + s * 1.484, -0.091, s * 5.39, 2.522, 0.019, 0.16)
      for (let i = 0; i < 4; i++) {
        box(a, 0x3b4555, 4 + s * 0.249 + i * 0.096, -0.081, 8.31, 0.051, 0.021, 0.429)
      }
      cyl(a, 0x424a56, s * 3, -0.089, 9.8, 0.337, 0.02, 0.337, 12)
      cyl(a, 0x596172, s * 3, -0.073, 9.8, 0.261, 0.013, 0.261, 12)
    }
    for (let j = 0; j < 33; j++)
      box(
        a,
        pick([0x626878, 0x545a6e]),
        random() * 20 - 10,
        -0.102,
        8 + random() * 5.8,
        random() * 0.239 + 0.023,
        0.011,
        0.079,
      )
  }
  batch(base)
}
function outskirts(world) {
  const g = node(world),
    motion = []
  const { x: width, z: depth } = bounds
  box(g, 0x3eabb7, 0, -1.55, 0, width * 5, 0.82, depth * 5)
  box(g, 0xf0c98b, 8, -1.387, 0, width * 2 + 27, 1.32, depth * 2 + 24)
  for (let i = 0; i < 450; i++) {
    const x = -width - 6 - random() * 55,
      z = (random() - 0.5) * (depth * 2 + 61)
    box(g, pick([0x95e0d5, 0x4fbac1, 0x74dfdc]), x, -1.1, z, random() * 2 + 0.383, 0.033, 0.116)
  }
  for (let j = -Math.floor(depth / 12); j <= Math.floor(depth / 12); j++) {
    const z = j * 12
    box(g, 0xd18a55, -width - 10, -0.24, z, 13, 0.35, 2.1)
    for (let k = -width - 16; k < -width - 3; k += 2) {
      for (const s of [-1, 1]) cyl(g, 0x8f6346, k, -0.56, z + s, 0.149, 2.2)
      box(g, 0xab6849, k, -0.056, z, 0.092, 0.041, 2.061)
    }
    const b = boat(world, -width - 12, -0.93 + z + 3.754, 0.032, true)
    batch(b)
    b.traverse((o) => {
      o.castShadow = false
    })
    motion.push((t) => {
      b.position.y = -1.203 + Math.sin(t + j) * 0.081
      b.rotation.x = Math.sin(t * 0.781 + j) * 0.041
    })
  }
  for (let i = 0; i < 60; i++) {
    const x = -width + random() * (width * 2 + 30),
      z = -depth - 9 - random() * 33
    lump(
      g,
      pick([0xcf8b6a, 0xc17c5c, 0xe7ab76, 0xe3a77b]),
      x,
      -2,
      z,
      9 + random() * 9,
      6 + random() * 18,
      9,
      true,
    )
    lump(
      g,
      pick([0xd89361, 0xc67b58, 0xe0a478]),
      width + 12 + random() * 31,
      -1,
      x,
      9,
      random() * 16 + 5,
      15,
      true,
    )
    lump(
      g,
      pick([0xdc9c63, 0xeab276, 0xc38955]),
      x,
      -3,
      depth + 18 + random() * 25,
      16,
      random() * 16,
      15,
      true,
    )
  }
  for (let i = -width + 1; i < width + 1; i += 4)
    for (const d of [-1, 1])
      lump(
        g,
        pick([0x84a94d, 0x669754, 0x428854]),
        i,
        1,
        (depth + 8) * d,
        3.2,
        2.23 + random() * 4.155,
        3,
      )
  for (let i = -depth + 1; i < depth; i += 4) {
    lump(g, 0x93b85b, width + 6, 0.583, i, 2.29, 2.23 + random() * 4.155, 2.53)
    if ((i + depth - 1) % 8 === 0) palm(g, -width - 3.8, i, 6 + random() * 3.4)
  }
  for (let i = 0; i < Math.ceil((depth * 2) / 7); i++) {
    box(g, 0x585f68, -width - 3, -0.212, i * 7 - depth + 3, 0.203, 0.832, 6.38)
    if (i % 2 === 1) lamp(g, -width - 3, i * 7 - depth + 1, 1.57)
  }
  batch(g)
  return motion
}
function traffic(world, motion, cars) {
  for (let i = 0; i < 5; i++) {
    const s = i % 2 ? -1 : 1,
      model = car(world, 0, 0, s === 1 ? 0 : Math.PI, palette[i], i % 3 ? 'sedan' : 'van', -0.109)
    cars.push(model)
    batch(model)
    model.traverse((o) => {
      o.castShadow = false
    })
    model.position.z = (Math.floor(i / 2) + 2) * 22 - bounds.z + s * 1.48
    let time = i * 3.633
    const v = 0.117 + i * 0.008
    motion.push((t, dt, player) => {
      const angle = time * v + i * 1.9
      const dir = Math.sign(Math.cos(angle) * s)
      const gap = (player.x - model.position.x) * dir
      const stop = Math.abs(player.z - model.position.z) < 1.52 && gap > 1.1 && gap < 4.7
      if (!stop) time += dt
      model.position.x = Math.sin(time * v + i * 1.9) * s * (bounds.x - 1.7)
      model.rotation.y = dir > 0 ? 0 : Math.PI
      model.position.z = (Math.floor(i / 2) + 2) * 22 - bounds.z + dir * 1.48
    })
  }
  for (const p of places) {
    const { root, walk } = person(world, p.x, p.z + 6.164)
    root.traverse((o) => {
      o.castShadow = false
    })
    const offset = random() * 45
    motion.push((t, dt, player) => {
      const a = (offset + t * 1.422) % 27.2,
        s = a < 13.6 ? 1 : -1
      root.position.x = p.x + s * ((a % 13.6) - 6.8)
      root.rotation.y = s * 1.57
      const side = p.z + 6.17
      const avoid =
        Math.abs(player.z - side) < 0.83 ? Math.max(0, 1 - Math.abs(root.position.x - player.x) / 2) : 0
      root.position.z = side + avoid * (player.z > side ? -0.91 : 0.91)
      walk(t * 6.74 + offset, 0.784, t)
    })
  }
}
function marker(g) {
  const b = node(g)
  box(b, 0x7c400f, 0, 0, 0, 1.356, 0.979, 0.235)
  box(b, 0xffb715, 0, 0.03, 0, 1.284, 0.898, 0.278)
  box(b, 0xffbd1f, -0.342, 0.5, 0, 0.599, 0.195, 0.223)
  box(b, 0xfff3cc, 0, 0.291, 0.124, 1.11, 0.383, 0.108)
  box(b, 0xffcc3b, 0.025, -0.095, 0.213, 1.283, 0.67, 0.152).rotation.x = -0.136
  box(b, 0xffefa0, 0.025, 0.242, 0.167, 1.3, 0.059, 0.167)
  box(b, 0xa86119, -0.254, 0.048, 0.309, 0.553, 0.075, 0.032)
  cyl(b, 0xffcf38, 0, -0.944, 0, 0.015, 0.4, 0.251, 4)
  batch(b)
  b.traverse((o) => {
    o.castShadow = false
  })
  return b
}
export function town(world) {
  const walls = [],
    motion = outskirts(world)
  pavement(world)
  const lots = places.map((p) => {
    const lot = makeLot(world, p, walls, motion)
    const loc = door(p),
      anchor = node(world, loc.x, 0, loc.z),
      file = marker(anchor)
    const ring = new T.Mesh(
      new T.RingGeometry(0.934, 1.018, 48),
      new T.MeshBasicMaterial({ color: 0xffd33f }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.04
    anchor.add(ring)
    const disk = new T.Mesh(
      new T.CircleGeometry(0.966, 40),
      new T.MeshBasicMaterial({ color: 0xffc324, transparent: true, opacity: 0.35, depthWrite: false }),
    )
    disk.rotation.x = -Math.PI / 2
    disk.position.y = 0.034
    anchor.add(disk)
    shadow(anchor, 0, 0, 1.738, 0.994, 0.29, 0.047)
    motion.push((t) => {
      file.position.y = 1.995 + 0.146 * Math.sin(t * 2.7 + p.i)
      file.rotation.y = 0.46 + 0.34 * Math.sin(t * 1.65 + p.i)
    })
    return { ...lot, anchor, ring, file, loc }
  })
  const cars = []
  traffic(world, motion, cars)
  return { motion, lots, cars, streets: streets(walls) }
}
