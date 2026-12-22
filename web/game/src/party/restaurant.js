import * as T from 'three'
import { node, box, cyl, lump, sign, shadow, batch, pick, random } from '../craft.js'
import { sky } from './desert.js'
import { wash, glow, joshua, strip, light, plant, cable, lit } from './props.js'
import { venue } from './venue.js'

function patioTable(g, x, z) {
  const table = node(g, x, 0, z)
  shadow(table, 0, 0, 4, 4, 0.9)
  cyl(table, 0x352e39, 0, 0.62, 0, 0.13, 1.23)
  cyl(table, 0x352e39, 0, 0.07, 0, 0.6, 0.12)
  cyl(table, 0xad5839, 0, 1.23, 0, 1.25, 0.16, 1.25, 16)
  cyl(table, 0xf5ac5d, 0, 1.33, 0, 1.23, 0.04, 1.23, 16)
  for (const s of [-1, 1]) {
    const chair = node(table, 0, 0, s * 1.58, s > 0 ? 0 : Math.PI)
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) box(chair, 0x503341, a * 0.39, 0.37, b * 0.39, 0.072, 0.74, 0.072)
      box(chair, 0x774137, a * 0.39, 1.15, 0.43, 0.082, 0.91, 0.08)
    }
    box(chair, 0x128283, 0, 0.7, 0, 0.96, 0.14, 0.94)
    box(chair, 0x188583, 0, 1.44, 0.43, 0.96, 0.35, 0.116)
    cyl(table, 0xffebba, 0, 1.39, 0.72 * s, 0.343, 0.065, 0.391, 16)
    cyl(table, 0xf6ce89, 0, 1.43, 0.72 * s, 0.31, 0.018, 0.31, 16)
    cyl(table, 0x308786, s * 0.57, 1.55, 0.52 * s, 0.112, 0.39, 0.14)
    box(table, 0xdb764e, -s * 0.55, 1.375, 0.69 * s, 0.26, 0.05, 0.424).rotation.y = 0.15
  }
  cyl(table, 0x523042, 0, 1.42, 0, 0.19, 0.17)
  lit(cyl(table, 0xffdc80, 0, 1.65, 0, 0.14, 0.3), 0xffdc80)
  glow(table, 0xff9e42, 0, 1.75, 0, 2.7, 2.7, 0.9)
}
export function patio(scene) {
  const g = node(scene)
  box(g, 0xc3815e, 0, -0.16, 0, 160, 0.27, 160)
  for (let i = 0; i < 32; i++) {
    const a = i * 0.197
    lump(
      g,
      pick([0x75455b, 0x4d3853, 0x855369]),
      Math.sin(a) * 46,
      -1,
      Math.cos(a) * 46,
      11,
      5 + random() * 7,
      10,
      true,
    )
  }
  // Clay pavers lead between the dining tables to the counter.
  for (let i = -10; i <= 10; i++)
    for (let j = -5; j < 9; j++)
      box(g, pick([0xb06957, 0xac6555, 0xa45c54]), i, -0.05, j, 0.989, 0.1, 0.989)
  for (const s of [-1, 1]) {
    joshua(g, s * 8.7, -4, 1.72, s * 0.9)
    joshua(g, s * 11.6, 3.2, 1.46, -s * 1.24)
    box(g, 0xcd7558, s * 8.3, 0.67, 0.2, 0.42, 1.41, 13.3)
    box(g, 0xeb9956, s * 8.3, 1.42, 0.2, 0.52, 0.14, 13.4)
    for (const z of [-2.5, 1.3, 5.75]) plant(g, 7.76 * s, z, 1.17)
    for (const z of [-0.2, 3.82]) patioTable(g, 4.5 * s, z)
    cyl(g, 0x493040, s * 7.18, 3.25, 5.7, 0.091, 6.5)
    cable(g, [s * 3.85, 5.85, -4.32], [s * 7.18, 6.5, 5.7], 1.45, 10)
    cable(g, [s * 7.2, 5.36, -4.1], [s * 7.18, 6.5, 5.7], 1.28, 10)
    plant(g, s * 3.05, -2.4, 1.14)
    light(g, 0xff9e45, s * 3.7, 2.6, 1.46, 7, 6)
  }
  box(g, 0xdf8059, 0, 2.42, -6, 15.1, 4.84, 2.7)
  box(g, 0x863c40, 0, 4.96, -6, 15.46, 0.3, 3)
  box(g, 0xf39662, 0, 5.16, -6, 15.64, 0.12, 3.2)
  for (const s of [-1, 1]) {
    const wing = node(g, 5.02 * s, 0, -4.56)
    box(wing, 0x513137, 0, 2.27, 0, 3.59, 3.66, 0.14)
    strip(wing, 0xffb457, 0, 2.28, 0.11, 3.31, 3.39, 0.07)
    for (let k = -1; k <= 1; k++) box(wing, 0x733438, k * 0.83, 2.27, 0.2, 0.084, 3.58, 0.12)
    for (let k = -1; k <= 1; k++) box(wing, 0x733438, 0, 2.27 + k * 0.83, 0.21, 3.6, 0.08, 0.11)
    glow(wing, 0xff9730, 0, 2.25, 0.31, 6, 5, 0.51)
    for (let j = -4; j <= 4; j++)
      box(wing, j % 2 ? 0xc83e34 : 0xffd790, j * 0.416, 4.21, 0.51, 0.42, 0.17, 1.5).rotation.x = 0.33
    box(wing, 0x853d35, 0, 0.42, 0.19, 3.88, 0.84, 0.48)
  }
  // Illuminated sign, tiled bar and shelves.
  box(g, 0x542e32, 0, 2.24, -4.45, 5.93, 4.48, 0.4)
  for (let k = 0; k < 3; k++) {
    box(g, 0xcd7041, 0, 1.49 + k * 0.81, -4.02, 5.22, 0.09, 0.48)
    strip(g, 0xffc263, 0, 1.411 + k * 0.81, -3.9, 5.18, 0.03, 0.05)
    for (let i = -7; i <= 7; i++) {
      const h = 0.24 + random() * 0.22
      const c = pick([0x108673, 0xb45133, 0xe79a31, 0x67b0a1])
      cyl(g, c, i * 0.34, 1.53 + k * 0.81 + h * 0.5, -4.04, 0.114, h)
      cyl(g, c, i * 0.34, 1.59 + k * 0.81 + h, -4.04, 0.054, 0.15)
      cyl(g, 0xffde94, i * 0.34, 1.54 + k * 0.81 + h * 0.5, -4.04, 0.118, 0.102)
    }
  }
  box(g, 0x0b4348, 0, 5.26, -4.27, 7.64, 1.72, 0.34)
  for (const s of [-1, 1]) strip(g, 0xffb248, 0, 5.26 + 0.77 * s, -4.08, 7.52, 0.043, 0.05)
  sign(g, 'KITCHEN IN THE DESERT', 0, 5.26, -4.07, 7.24, 1.07, '#123438', '#ffdf94', 0, true)
  glow(g, 0xffcf68, 0, 5.29, -4, 9.05, 2.13, 0.18)
  box(g, 0x12565d, 0, 0.75, -2.84, 4.5, 1.5, 1.39)
  for (let k = -10; k <= 10; k++) {
    box(g, 0x368781, k * 0.21, 0.72, -2.11, 0.045, 1.32, 0.04)
    box(g, 0xffac58, k * 0.21, 0.72, -2.073, 0.118, 0.118, 0.05).rotation.z = 0.785
  }
  box(g, 0xd37b3c, 0, 1.46, -2.84, 4.76, 0.16, 1.7)
  strip(g, 0xffcc74, 0, 1.35, -2.11, 4.61, 0.043, 0.12)
  for (const s of [-1, 1]) {
    cyl(g, 0x392c32, s * 1.73, 3.63, -2.83, 0.027, 1.18)
    cyl(g, 0xef8c38, s * 1.73, 3.24, -2.83, 0.51, 0.53, 0.18)
    lit(cyl(g, 0xffe296, s * 1.73, 2.98, -2.83, 0.44, 0.046), 0xffe296)
    glow(g, 0xffac46, s * 1.73, 2.94, -2.83, 3.4, 3.4, 0.81)
  }
  box(g, 0x733839, 0, 4.218, -3.48, 5.75, 0.12, 1.64)
  const slip = node(g, -0.24, 1.562, -2.52, 0.13)
  box(slip, 0x673b30, 0, 0, 0, 0.84, 0.04, 1.04)
  box(slip, 0xffecb3, 0, 0.035, 0, 0.76, 0.02, 0.91)
  for (let i = 0; i < 5; i++) box(slip, 0x613339, 0, 0.051, 0.1 * i - 0.32, 0.54, 0.008, 0.029)
  strip(slip, 0xff9934, 0, 0.059, 0.24, 0.56, 0.008, 0.102)
  light(g, 0xffaf52, 0, 2.5, -2.26, 9, 5)
  batch(g)
}
export function restaurant() {
  const scene = new T.Scene(),
    space = venue(scene, 'restaurant')
  sky(scene)
  scene.fog = new T.FogExp2(0x54344c, 0.015)
  wash(scene, 0xc8cfff, 0xfbac85, 0xffc690, 6, 9, 4, 1.22, 1.35)
  patio(scene)
  return {
    ...space,
    scene,
    frame(t, reduce, cam, aspect, beat, state) {
      return space.explore(t, reduce, cam, aspect, state)
    },
  }
}
