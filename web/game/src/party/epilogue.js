import * as T from 'three'
import { node, box, lump, cyl, batch, sign } from '../craft.js'
import { person } from '../street.js'
import { strip, glow, wash, light, clock, room } from './props.js'
export function airport() {
  const scene = new T.Scene(),
    g = node(scene)
  scene.background = new T.Color(0x9a7193)
  scene.fog = new T.Fog(0x996384, 15, 64)
  wash(scene, 0xc0e1ff, 0x99b2cb, 0xe3d8b7, -2, 6, 0, 1.55, 1.46)
  box(g, 0x495164, 0, -0.55, -9, 75, 1, 55)
  for (let i = -6; i <= 6; i++) {
    box(g, 0x374158, i * 2.76, 3, -3.4, 0.18, 6.95, 0.18)
    for (const z of [-6, -9, -12, -14])
      strip(g, z === -9 ? 0xffc065 : 0x88dffa, i * 2.8, 0.04, z, 0.16, 0.1, 0.16)
    box(g, 0x293045, i * 2.45, 1.15, -2.24, 0.14, 2.3, 0.19)
    box(g, 0x263846, i * 2.45, 0.72, -2.24, 2.42, 1.4, 0.18)
  }
  for (const y of [0.19, 2.86, 5.65]) box(g, 0x303f51, 0, y, -3.4, 37, 0.14, 0.16)
  for (let j = -6; j <= 6; j++)
    for (let i = -3; i < 7; i++)
      box(g, (i + j) % 2 ? 0x7b94a4 : 0x738e9f, j * 1.45, -0.036, i * 1.45, 1.445, 0.068, 1.444)
  const plane = node(g, 0, 0, -12.7)
  cyl(plane, 0xbcc3cc, 0, 2.6, 0, 1.03, 13, 1.02, 20).rotation.z = Math.PI / 2
  lump(plane, 0xb7c1cf, 6.41, 2.56, 0, 2.11, 1, 1)
  box(plane, 0x2b3459, 0, 2.6, 0.926, 13.07, 0.26, 0.2)
  for (let i = -7; i < 9; i++) box(plane, 0x121e39, i * 0.68, 2.79, 0.98, 0.28, 0.25, 0.09)
  box(plane, 0x3650a0, -5.6, 4.23, 0, 1.87, 3.9, 0.21).rotation.z = 0.39
  box(plane, 0xc1b5c5, 0, 1.9, 2.51, 2.27, 0.216, 7.8).rotation.y = -0.54
  cyl(plane, 0x254784, -0.22, 1.53, 3.75, 0.71, 2.1, 0.62, 16).rotation.z = Math.PI / 2
  for (const x of [-4, 4]) {
    cyl(plane, 0x485464, x, 0.99, 0, 0.098, 1.9)
    cyl(plane, 0x1d2549, x, 0.44, 0, 0.476, 0.45, 0.476, 12).rotation.x = Math.PI / 2
  }
  const lane = node(g)
  for (const x of [-3.8, 3.8]) {
    box(lane, 0x243043, x, 1.6, -0.31, 0.17, 4, 0.17)
    for (let i = 0; i < 3; i++) {
      const q = node(lane, x * 0.63, 0, 0.23 + 1.67 * i)
      box(q, 0x1d354c, 0, 0.74, 0, 1.8, 1.48, 1.32)
      box(q, 0x2f5879, 0, 1.02, 0.706, 1.62, 0.81, 0.05)
      box(q, 0xb2bcba, 0, 1.64, 0, 1.97, 0.13, 1.55)
    }
  }
  box(lane, 0x141e32, 0, 3.81, -0.35, 7.93, 1, 0.23)
  sign(lane, 'LAX    /    ARRIVALS', 0, 3.84, -0.22, 6.41, 0.896, '#111e38', '#ffe080')
  strip(g, 0xb4ddff, 0, 3.345, -0.24, 7.63, 0.032, 0.07)
  const guest = person(scene, 0.31, 0, true)
  guest.root.rotation.y = 2.94
  const casebag = node(guest.root, -0.73, 0, -0.18)
  box(casebag, 0x395d69, 0, 0.52, 0, 0.52, 0.87, 0.54)
  for (const s of [-1, 1]) {
    cyl(casebag, 0x202631, 0.124 * s, 0.088, 0, 0.078, 0.13)
    cyl(casebag, 0xb5c4c1, s * 0.134, 1.05, 0, 0.022, 0.33)
  }
  box(casebag, 0x181f3b, 0, 1.2, 0, 0.36, 0.075, 0.088)
  batch(g)
  return {
    scene,
    frame(t, reduced, cam, aspect) {
      const a = reduced ? 1 : T.MathUtils.smoothstep(t, 0, 4.18)
      guest.walk(7 * t, Math.sin(a * Math.PI), t)
      guest.root.position.z = 2.11 - a * 2.06
      cam.position.set(1.01 + 0.61 * a, 2.69, Math.max(8.5, 7.6 / aspect))
      cam.lookAt(0, 1.91, -0.28)
    },
  }
}
export function bookingDesk() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x25394c)
  wash(scene, 0xc0cdda, 0x8c7c6e, 0x9dcfff, 3, 6, -1, 1.24, 1.27)
  const g = room(scene, 17, 9, 9, 0x415969, [0x535655, 0x535658])
  for (let j = 0; j < 11; j++)
    for (let i = -8; i <= 8; i++)
      box(g, 0x364e65, i * 1.23 + (j % 2) * 0.616, j * 0.67 + 0.336, -4.31, 1.208, 0.655, 0.09)
  sign(g, 'MONROE COUNTY', 0, 3.57, -4.18, 4.41, 0.63, '#223a49', '#ffe5a3')
  sign(g, 'P L A N T A T I O N   K E Y', 0, 3, -4.18, 4.41, 0.47, '#223a49', '#fffff1')
  clock(g, -3.45, 3.44, -4.24)
  for (const x of [-2.68, 2.68]) {
    box(g, 0x293645, x, 1.94, -1.1, 0.23, 4.5, 0.24)
    for (let i = 1; i <= 9; i++) cyl(g, 0x243247, x + Math.sign(x) * i * 0.35, 2.06, -1.1, 0.059, 4.23)
  }
  box(g, 0x263f52, 0, 0.594, -0.88, 5.51, 1.27, 1.33)
  box(g, 0x98adba, 0, 1.24, -0.88, 5.6, 0.12, 1.46)
  box(g, 0x1e2f44, 0, 4.09, -1.1, 6.06, 0.17, 1.37)
  strip(g, 0xccefff, 0, 3.95, -0.6, 4.84, 0.14, 0.41)
  glow(g, 0xc1f2ff, 0, 3.87, -0.57, 6, 1, 0.33)
  light(g, 0xc7ecff, 0, 3.59, -0.33, 11, 6)
  const officer = person(scene, 0.52, -1.88, false, {
    shirt: 0xb5a270,
    accessories(o) {
      box(o, 0xf5bb44, 0.157, 0.458, 0.216, 0.13, 0.146, 0.046)
      box(o, 0x283a54, -0.17, 0.481, 0.216, 0.161, 0.083, 0.046)
    },
  })
  officer.root.scale.setScalar(1.09)
  box(g, 0x182e3e, 1.63, 1.84, -1, 0.772, 0.611, 0.196)
  cyl(g, 0x112337, 1.63, 1.54, -1, 0.06, 0.47)
  box(g, 0xdeb278, -1.6, 1.36, -0.84, 0.88, 0.12, 0.55)
  const paper = node(scene, 0.23, 1.336, -0.9)
  box(paper, 0xf9edda, 0, 0, 0, 0.7, 0.018, 0.51)
  sign(paper, '$1,000', 0, 0.012, 0, 0.599, 0.212, '#fcebdc', '#273843').rotation.x = -Math.PI / 2
  const guest = person(scene, -0.46, 0.4, true)
  guest.root.rotation.y = 2.58
  guest.root.scale.setScalar(1.05)
  batch(g)
  return {
    scene,
    frame(t, reduced, cam, aspect) {
      guest.walk(0, 0, t)
      officer.walk(0, 0, t)
      const a = reduced ? 1 : T.MathUtils.smoothstep(t, 0.92, 3.3)
      paper.position.z = -1.26 + 0.72 * a
      officer.limbs[0].arm.rotation.x = -0.68 - 0.59 * Math.sin(a * Math.PI)
      cam.position.set(3.38 - a * 1.35, 2.98, Math.max(5.24, 4.96 / aspect))
      cam.lookAt(0.21, 1.99, -1.11)
    },
  }
}
