import * as T from 'three'
import { node, box, cyl, rod, shadow, sign, batch } from '../craft.js'
import { strip, glow, wash, light, room, spot, lit, plant } from './props.js'
import { person } from '../street.js'
import { equipment, courthouse } from './streetscenes.js'
import { tower } from './stage.js'
import { solarRack } from './venice.js'
import { venue } from './venue.js'

function workbench(g) {
  const desk = node(g, 0.74, 0, -1.74)
  shadow(desk, 0, 0, 8, 5, 0.88)
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) box(desk, 0x20313d, s * 2.34, 0.76, k * 1.05, 0.17, 1.52, 0.17)
    box(desk, 0x324654, 0, 1.31, s * 1.04, 4.7, 0.28, 0.18)
    equipment(desk, 1.25 * s, 0.23, 1.73, 0.91)
  }
  box(desk, 0xb96932, 0, 1.5, 0, 5.36, 0.15, 2.71)
  for (let i = -5; i <= 5; i++)
    box(desk, i % 2 ? 0xdc9650 : 0xe7a65a, 0, 1.58, i * 0.244, 5.36, 0.038, 0.239)
  // Desk lamp, tape, pencil, a stack of spare forms and a cutting mat.
  box(desk, 0x155358, 0, 1.604, 0, 3.4, 0.012, 2.37)
  for (let i = -8; i <= 8; i++) {
    box(desk, 0x397371, i * 0.2, 1.612, 0, 0.006, 0.002, 2.3)
    if (Math.abs(i) < 6) box(desk, 0x397371, 0, 1.612, i * 0.2, 3.3, 0.002, 0.006)
  }
  const lamp = node(desk, -2.11, 1.62, -0.81)
  cyl(lamp, 0x273540, 0, 0.06, 0, 0.31, 0.13)
  rod(lamp, 0x18323a, [0, 0, 0], [-0.21, 1.13, -0.16], 0.05)
  rod(lamp, 0x18323a, [-0.21, 1.13, -0.16], [0.6, 1.57, -0.11], 0.059)
  cyl(lamp, 0xf5ae32, 0.61, 1.37, -0.11, 0.39, 0.46, 0.17, 16)
  lit(cyl(lamp, 0xffedac, 0.61, 1.133, -0.11, 0.33, 0.05), 0xffedac)
  glow(lamp, 0xffc462, 0.61, 1.07, -0.11, 2.43, 2.21, 0.76)
  spot(lamp, 0xffc462, 0.61, 1.13, -0.11, 1.26, 1.14)
  light(lamp, 0xffca77, 0.61, 0.89, -0.12, 2.4, 3.2)
  for (const [x, z] of [
    [-2.1, 0.71],
    [-1.97, 0.15],
  ]) {
    cyl(desk, 0x17253a, x, 1.7, z, 0.24, 0.2)
    cyl(desk, 0xd89147, x, 1.803, z, 0.12, 0.01)
  }
  for (let i = 0; i < 5; i++)
    box(
      desk,
      i % 2 ? 0xd7b682 : 0xffecbb,
      2.15,
      1.613 + 0.029 * i,
      -0.38,
      0.71,
      0.03,
      1.19,
    ).rotation.y = 0.06 * i
  box(desk, 0xf7b632, 2.06, 1.651, 0.8, 0.084, 0.091, 0.82).rotation.y = -0.41
  const slips = node(desk)
  for (let i = -1; i <= 1; i++) {
    const slip = node(slips, i * 0.79, 1.629, 0.21, -0.14 * i)
    box(slip, [0xffebab, 0xa7e6fe, 0xffaf83][i + 1], 0, 0, 0, 0.69, 0.025, 1)
    for (let j = 0; j < 4; j++)
      box(slip, 0x654239, -0.05, 0.015, j * 0.12 - 0.32, 0.51 - 0.062 * j, 0.01, 0.039)
  }
  return batch(slips)
}

export function ecoBoom() {
  const scene = new T.Scene(),
    space = venue(scene, 'ecoboom')
  scene.background = new T.Color(0x1e313c)
  wash(scene, 0xb6e1ff, 0xe39c69, 0xffda9a, -5, 7, 4, 1.38, 1.27)
  const g = room(scene, 16, 14, 12, 0x195255, [0x415762, 0x405460])
  box(g, 0x36434e, 0, -0.14, 10, 28, 0.25, 8)
  for (let j = -13; j <= 13; j++) box(g, 0x19484d, j * 0.6, 5, -5.8, 0.08, 10, 0.08)
  for (const s of [-1, 1]) {
    const x = s * 5.36
    for (let j = -2; j <= 2; j++) {
      strip(g, 0xffb258, x + j * 0.89, 4.42, -5.68, 0.81, 3.7, 0.056)
      strip(g, 0xffdc83, x + j * 0.89, 3.47, -5.64, 0.81, 1.69, 0.05)
    }
    glow(g, 0xff9941, x, 3.71, -5.49, 8, 8, 0.71)
    for (let j = 0; j < 3; j++) {
      box(g, 0x283741, x, 2.56 + 1.86 * j, -5.56, 4.58, 0.11, 0.2)
      box(g, 0x203948, s * 7.78, 4.25, j * 4 - 4, 0.26, 8.5, 0.37)
      strip(g, 0xffbf6b, s * 7.86, 4.14, j * 4 - 2.07, 0.09, 1.99, 3.36)
    }
    box(g, 0x213747, s * 2.94, 4.74, -5.49, 0.19, 9.48, 0.24)
    box(g, 0xffc14a, s * 3.58, 0.017, 0.21, 0.072, 0.015, 7.28)
    for (let j = 0; j < 5; j++)
      box(g, 0xffbc46, s * 3.58, 0.02, 3.75 + 0.39 * j, 0.53, 0.011, 0.16).rotation.y = s * 0.48
    const lx = s * 3.1
    cyl(g, 0x152833, lx, 9, -2.3, 0.022, 5.2)
    cyl(g, 0x192439, lx, 6.35, -2.3, 0.53, 0.38, 0.24, 16)
    lit(cyl(g, 0xffedab, lx, 6.13, -2.3, 0.47, 0.061, 0.47, 16), 0xffedab)
    glow(g, 0xffcd83, lx, 6.09, -2.3, 3.5, 2.4, 0.6)
    spot(g, 0xffbc57, lx, 6.1, -2.3, 2.68, 6.1)
  }
  // Use the same solar rig that players powered in Venice.
  solarRack(g)(14, 0)
  tower(g, 5.32, 0x70ebce)(0, 0, 0)
  const rack = node(g, -4.91, 0, -0.31, 0.16)
  equipment(rack, 0, 0, 2.56, 1.18)
  equipment(g, 2.85, -4.09, 1.83, 1.36)
  plant(g, -2.3, -4, 1.4)
  const wall = node(g, 0, 4.51, -5.44)
  box(wall, 0x122e36, 0, 0, 0, 5.66, 2.98, 0.23)
  for (let i = 0; i < 6; i++) {
    const r = (i + 1) / 6
    strip(
      wall,
      i > 2 ? 0xffdd74 : 0xff9c5d,
      0,
      0.13 + i * 0.176,
      0.17,
      2.25 * Math.sqrt(1 - (r - 0.15) ** 2),
      0.135,
      0.04,
    )
  }
  sign(wall, 'ECOBOOM', 0, -0.58, 0.18, 5.4, 1.28, '#102c32', '#87ffcf', 0, true)
  strip(wall, 0x68ebbe, 0, -1.32, 0.18, 5.27, 0.045, 0.064)
  glow(wall, 0x48ffcc, 0, -0.61, 0.23, 6.8, 3.6, 0.23)
  light(g, 0x49fad7, 0, 3.44, -3.74, 13, 8)
  const slips = workbench(g)
  batch(g)
  return {
    ...space,
    scene,
    frame(t, reduce, cam, aspect, beat, state) {
      const reached = space.explore(t, reduce, cam, aspect, state)
      slips.visible = state.phase === 'ecoboom'
      if (!slips.visible) {
        cam.position.set(0.74, 1.61 + Math.max(3.44, 3.02 / aspect), -1.22)
        cam.lookAt(0.74, 1.61, -1.52)
      }
      return reached
    },
  }
}
// The December hearing and the January decision took place on separate days.
export function joshuaTree() {
  const { scene, judge } = courthouse('JOSHUA TREE')
  const group = node(scene)
  judge.root.position.y = 0.62
  const jeff = person(group, -1.77, 1.62, true)
  jeff.root.rotation.y = 2.79
  const monitor = node(group, 2.12, 2.34, -3.4, -0.25)
  box(monitor, 0x192735, 0, 0, -0.1, 2.92, 1.87, 0.15)
  box(monitor, 0x303847, 0, -0.9, 0, 0.36, 0.62, 0.24)
  for (const s of [-1, 1]) {
    const side = node(monitor, s * 0.695, 0, 0)
    strip(side, s < 0 ? 0x738b94 : 0x638384, 0, 0, 0.01, 1.34, 1.6, 0.03)
    const guest = person(side, 0, 0.37, false, { shirt: s < 0 ? 0x834852 : 0x203765 })
    guest.root.position.y = -1.61
    guest.root.scale.setScalar(1.04)
    box(side, 0x171f2c, 0, -1.2, 0.78, 1.41, 1.1, 0.12)
    strip(side, 0x6cfad1, -0.46, -0.83, 0.85, 0.16, 0.057, 0.021)
  }
  box(monitor, 0x965630, 0, -1.72, 0.89, 3.05, 1.22, 0.28)
  box(monitor, 0xe19452, 0, -1.13, 0.89, 3.11, 0.08, 0.33)
  batch(monitor)
  return {
    scene,
    frame(t, reduce, cam, aspect, beat, { phase }) {
      const live = phase === 'testimony'
      group.visible = judge.root.visible = live
      const zoom = reduce ? 0 : 1.25 * Math.exp(-0.75 * t)
      if (live) {
        jeff.walk(0, 0, reduce ? 0 : t)
        judge.walk(0, 0, reduce ? 0 : t)
        cam.position.set(-1.62, 3.36, Math.max(8.54, 6.2 / aspect) + zoom)
        cam.lookAt(0.39, 1.23, -1.6)
      } else {
        cam.position.set(0, 4.18, Math.max(6.42, 5.2 / aspect) + zoom)
        cam.lookAt(0, 1.52, -1.48)
      }
    },
  }
}
