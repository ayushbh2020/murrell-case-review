import * as T from 'three'
import { node, box, tau, random, pick, lump, batch, sign } from '../craft.js'
import { car, palm } from '../street.js'
import { glow, lit, brush, joshua, wash } from './props.js'
export function highway() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xffb87c)
  scene.fog = new T.FogExp2(0xf79d81, 0.022)
  wash(scene, 0xffdfba, 0xec9787, 0xffebac, 3, 7, 3, 2.11, 1.83)
  const sun = lit(lump(scene, 0xffedb1, 1, 7, -46, 4.5, 4.5, 4.5), 0xffedb1)
  sun.material.fog = false
  glow(scene, 0xffc670, 1, 7, -43, 30, 30, 0.55)
  const truck = car(scene, 0, 0, 0, 0xc4402c, 'truck')
  for (let i = 0; i < 2; i++) {
    const x = -1.77 + i * 0.78
    box(truck, 0x273742, x, 1.924, 0, 0.741, 1.099, 1.38)
    for (const s of [-1, 1]) {
      box(truck, 0x7d9092, x, 1.924, s * 0.689, 0.69, 1.069, 0.062)
      box(truck, 0x183543, x, 1.924, s * 0.724, 0.589, 0.939, 0.033)
      box(truck, 0xe5a357, x, 2.102, s * 0.746, 0.393, 0.122, 0.02)
    }
  }
  const wheels = truck.children.filter((o) => o.geometry?.type === 'CylinderGeometry')
  const road = node(scene)
  box(road, 0xcf8451, 0, -0.26, 0, 450, 0.38, 120)
  box(road, 0x5a505d, 0, -0.053, 0, 440, 0.102, 9.6)
  for (let i = -10; i < 50; i++) {
    const x = i * 4
    box(road, 0xffe0a7, x, 0.005, 1.9, 2.33, 0.015, 0.119)
    box(road, 0xf7d690, x, 0.006, -2.3, 3.998, 0.016, 0.111)
    box(road, 0x80534a, x, 0.48, -3.8, 0.15, 0.93, 0.14)
    box(road, 0xc79780, x, 0.76, -3.8, 4, 0.27, 0.14)
    const z = -7 - random() * 2
    if (i % 3 === 1 && x < 71) palm(road, x, z, 5 + random() * 4)
    if (x > 74 && i % 2 === 0) joshua(road, x, z, 0.71 + random() * 0.56, random() * tau)
    if (i % 2 === 0) brush(road, x + 2, -5, 0.65 + random())
    if (x > 74)
      lump(road, pick([0xb76658, 0x9b5144, 0xad6d57]), x, -0.16, z - 3, 2.4, random() * 1.51, 1.36)
  }
  box(road, 0x429896, 9, -0.04, -33, 117, 0.12, 42)
  for (let j = 0; j < 160; j++)
    box(road, 0xaad5b4, random() * 92 - 31, 0.031, -15 - random() * 15, random() * 6, 0.01, 0.074)
  for (let j = 0; j < 23; j++) {
    const x = 12 + random() * 60,
      z = -15 - random() * 12,
      h = 2 + random() * 12
    box(road, pick([0x9d5d58, 0x585977, 0x715375, 0x606080]), x, h / 2, z, 3.15, h, 3.24)
    for (let k = 1; k < h - 0.4; k += 0.85)
      box(road, k % 2 > 0.98 ? 0xf6af6d : 0x3b5371, x, k, z + 1.64, 2.76, 0.325, 0.04)
  }
  for (let j = 0; j < 24; j++) {
    const x = 76 + j * 5
    lump(
      road,
      pick([0x9a504b, 0x904257, 0x9e5057]),
      x,
      -0.33,
      -24 - random() * 10,
      9 + random() * 6,
      3 + random() * 9,
      9,
      true,
    )
  }
  for (const [x, title] of [
    [12, 'LOS ANGELES'],
    [63, 'VENICE'],
    [96, 'SAN BERNARDINO'],
    [132, 'YUCCA VALLEY'],
  ]) {
    for (const i of [-1, 1]) box(road, 0x75665b, x + i * 2.14, 1.81, -6.15, 0.16, 3.61, 0.16)
    box(road, 0xf5e2b3, x, 3.8, -6.18, 6, 1.51, 0.19)
    sign(road, title, x, 3.84, -6.057, 5.84, 1.358, '#12574d', '#fff3cb')
  }
  batch(road)
  return {
    scene,
    frame(t, reduced, cam, aspect, beat, { phase }) {
      const u = Math.min(phase === 'drive' ? 0.34 : 1, t / 13)
      const x = reduced ? (phase === 'drive' ? 10 : 128) : u * 130
      road.position.x = -x
      truck.position.y = reduced
        ? 0
        : 0.017 *
          Math.sin(23 * t) *
          (1 - T.MathUtils.smoothstep(u, phase === 'drive' ? 0.27 : 0.95, phase === 'drive' ? 0.34 : 1))
      for (const w of wheels) w.rotation.y = -x / 0.46
      const z = Math.max(phase === 'east' ? 1.46 : 1, 0.91 / aspect)
      cam.position.set((-3.46 + u * 4.66) * z, 2.11 + 0.44 * z, 7.12 * z)
      cam.lookAt(0.35, phase === 'east' ? 0.48 : 1.62, 0)
      sun.position.x = -11 + 10 * u
    },
  }
}
