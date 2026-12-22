import * as T from 'three'
import { node, box, sign, rod, shadow, cyl, lump, batch } from '../craft.js'
import { person } from '../street.js'
import { wash, glow, clock, strip, light, room, plant, spot } from './props.js'

const ease = (from, to, x) => T.MathUtils.smoothstep(x, from, to)
export function filing() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xf0c48d)
  wash(scene, 0xffefd0, 0xffc5ae, 0xffd085, -8, 10, 6, 1.81, 1.96)
  const set = room(scene, 21, 10, 10, 0x477875, [0xbd8860, 0xdcaa74])
  box(set, 0xa3643c, 0, 0.95, -4.81, 21, 1.9, 0.18)
  box(set, 0x5e4137, 0, 1.99, -4.72, 21, 0.106, 0.18)
  for (let j = -21; j <= 21; j++) box(set, 0x895033, j * 0.494, 0.95, -4.71, 0.039, 1.89, 0.033)
  for (const s of [-1, 1]) {
    const f = node(set, s * 4.84, 0, -4.73)
    strip(f, 0xffd892, 0, 3.72, 0, 3.32, 4.23, 0.09)
    strip(f, 0xffebbf, 0, 2.8, 0.066, 3.32, 2.16, 0.085)
    for (const side of [-1, 1]) {
      box(f, 0xfde4b1, side * 1.67, 3.72, 0.145, 0.14, 4.6, 0.19)
      box(f, 0xffecce, 0, 3.72 + side * 2.19, 0.15, 3.61, 0.17, 0.21)
    }
    box(f, 0xf9d5ac, 0, 3.72, 0.13, 0.09, 4.36, 0.13)
    for (let j = 0; j < 5; j++) box(f, 0xe2b984, 0, 5.76 - j * 0.153, 0.23, 3.46, 0.116, 0.26)
    glow(f, 0xffcd73, 0, 3.42, 0.47, 7, 7, 0.35)
    for (let i = 0; i < 2; i++) {
      const a = node(f, s * (i * 1.12 - 1.06), 0, 1.01)
      box(a, 0x3e565c, 0, 1.32, 0, 1.085, 2.64, 1.48)
      for (let j = 0; j < 4; j++) {
        box(a, 0x839290, 0, j * 0.625 + 0.368, 0.771, 1, 0.575, 0.09)
        box(a, 0xd6b07d, 0, j * 0.625 + 0.445, 0.827, 0.42, 0.137, 0.06)
        box(a, 0x35434c, 0, j * 0.625 + 0.267, 0.831, 0.36, 0.078, 0.078)
      }
    }
    plant(set, s * 4.6, -0.68, 1.48)
    const lamp = node(set, s * 3.79, 4.05, -0.32)
    cyl(lamp, 0x433337, 0, 1.97, 0, 0.033, 4.12)
    cyl(lamp, 0x9b5d33, 0, 0.081, 0, 0.53, 0.4, 0.224)
    strip(lamp, 0xffecab, 0, -0.119, 0, 0.58, 0.074, 0.51)
    glow(lamp, 0xffac3e, 0, -0.23, 0.16, 2.31, 1.54, 0.58)
    light(set, 0xffc575, s * 3.78, 3.84, -0.33, 5.7, 6)
  }
  box(set, 0xdd9d54, 0, 3.99, -4.76, 5.65, 1.14, 0.13)
  sign(set, 'FAMILY COURT', 0, 3.98, -4.68, 5.52, 1, '#123d43', '#f6d499')
  clock(set, 0, 2.674, -4.47)
  const desk = node(set, 0, 0, -0.5)
  box(desk, 0x814028, 0, 0.656, 0, 7.29, 1.31, 1.31)
  for (let i = -3; i <= 3; i++) {
    box(desk, 0xa6613e, i, 0.63, 0.69, 0.89, 1.12, 0.09)
    box(desk, 0x864328, i, 0.63, 0.742, 0.77, 0.98, 0.047)
  }
  box(desk, 0xcb8343, 0, 1.34, 0, 7.54, 0.15, 1.61)
  box(desk, 0x683726, 0, 1.23, 0, 7.41, 0.079, 1.5)
  for (let i = 0; i < 5; i++) {
    box(desk, i % 2 ? 0xc2905f : 0xf4deb1, -2.56, 1.46 + 0.096 * i, 0, 1.31, 0.091, 0.92).rotation.y =
      i * 0.039
  }
  const monitor = node(desk, 2.34, 1.42, 0, 0.28)
  box(monitor, 0xb6a386, 0, 0.14, 0, 1.11, 0.28, 0.99)
  box(monitor, 0xe0d1a6, 0, 0.72, 0, 1.3, 0.95, 1.03)
  box(monitor, 0xb0a187, 0, 0.73, 0.53, 1.16, 0.83, 0.16)
  for (let i = 0; i < 6; i++) box(monitor, 0x644d4b, 0, 0.62 + i * 0.083, 0.618, 0.66, 0.024, 0.01)
  box(monitor, 0x625041, 0.27, 0.039, -0.62, 1.07, 0.07, 0.36)
  for (const s of [-1, 1]) {
    for (const z of [1.1, 3.45]) {
      cyl(set, 0x976337, s * 1.93, 0.1, z, 0.33, 0.2, 0.26)
      cyl(set, 0xc08947, s * 1.93, 0.689, z, 0.075, 1.2)
      lump(set, 0xc08947, s * 1.93, 1.28, z, 0.14)
    }
    rod(set, 0x9e3534, [s * 1.93, 1.18, 1.1], [s * 1.93, 0.86, 2.28], 0.059)
    rod(set, 0x9e3534, [s * 1.93, 0.86, 2.28], [s * 1.93, 1.18, 3.45], 0.059)
  }
  box(set, 0x994133, 0, 0.014, 2.5, 3.45, 0.022, 5)
  for (const s of [-1, 1]) box(set, 0xe2a359, s * 1.59, 0.028, 2.5, 0.045, 0.015, 5)
  batch(set)
  const clerk = person(scene, 0.28, -1.6, false, {
    shirt: 0x44668a,
    accessories(n) {
      box(n, 0x1d2736, 0, 1.04, 0.277, 0.56, 0.12, 0.025)
      for (const s of [-1, 1]) box(n, 0x98bbcc, s * 0.138, 1.04, 0.295, 0.192, 0.08, 0.02)
      box(n, 0xf1cc7a, 0.18, 0.47, 0.22, 0.21, 0.1, 0.027)
    },
  })
  clerk.root.scale.setScalar(1.085)
  const cynthia = person(scene, -0.56, 3.7, false, {
    shirt: 0x92374b,
    accessories(n, skin, hair) {
      box(n, hair, 0, 1.096, -0.196, 0.608, 0.454, 0.31)
      box(n, hair, 0, 1.25, -0.069, 0.625, 0.202, 0.579)
      lump(n, 0x583536, 0, 1.28, -0.324, 0.244, 0.228, 0.24)
      for (const s of [-1, 1]) {
        box(n, 0xf7c060, 0.305 * s, 0.899, 0.052, 0.05, 0.118, 0.073)
        box(n, 0xffdfb6, 0.103 * s, 0.594, 0.222, 0.076, 0.278, 0.03).rotation.z = s * 0.51
      }
      box(n, 0x503042, 0, -0.121, 0, 0.681, 0.43, 0.453)
    },
  })
  cynthia.root.scale.setScalar(1.073)
  cynthia.root.rotation.y = 2.87
  const doc = node(scene)
  box(doc, 0xfef2ce, 0, 0, 0, 0.73, 0.047, 0.92)
  for (let j = 0; j < 7; j++)
    box(
      doc,
      0x58596a,
      0,
      0.028,
      -0.31 + j * 0.071,
      j === 0 ? 0.49 : 0.581,
      0.012,
      j === 0 ? 0.049 : 0.017,
    )
  const stampMark = sign(doc, 'FILED', 0.089, 0.037, 0.206, 0.38, 0.129, '#ffedd2', '#ae2725')
  stampMark.rotation.x = -Math.PI / 2
  stampMark.rotation.z = 0.153
  const ink = node(scene, -0.04, 2, -0.54)
  box(ink, 0x3a2c30, 0, 0, 0, 0.42, 0.101, 0.21)
  cyl(ink, 0x943728, 0, 0.154, 0, 0.082, 0.212, 0.068)
  cyl(ink, 0xa63830, 0, 0.27, 0, 0.141, 0.085)
  return {
    scene,
    frame(t, reduced, cam, aspect) {
      const tt = reduced ? 5 : t
      const approach = ease(0.04, 2.5, tt),
        transfer = ease(2.38, 3.26, tt),
        press = ease(3.28, 3.87, tt),
        lift = ease(3.94, 4.3, tt)
      const z = 3.48 - 2.66 * approach
      cynthia.root.position.z = z
      cynthia.walk(tt * 7.1, Math.sin(approach * Math.PI), tt)
      cynthia.limbs[0].arm.rotation.x = -1.21 - 0.4 * Math.sin(transfer * Math.PI)
      doc.position.set(-0.28 + 0.159 * transfer, 1.547 - 0.092 * transfer, z - 0.68 - 0.83 * transfer)
      doc.rotation.y = 0.119 * (1 - transfer)
      stampMark.visible = tt > 3.83
      ink.position.y = 2.02 - 0.466 * press + 0.465 * lift
      ink.position.x = -0.03 + 0.88 * lift
      ink.position.z = -0.485 - 0.45 * lift
      clerk.walk(0, 0, tt)
      clerk.limbs[0].arm.rotation.x = -1.46 + 0.28 * press + 0.94 * lift
      clerk.limbs[1].arm.rotation.x = -0.65
      ink.visible = tt > 3.21 && lift < 1
      clerk.torso.rotation.x = 0.17 * (press - lift)
      const pull = reduced ? 1 : ease(0, 7, tt)
      const size = Math.max(1, 0.91 / aspect)
      cam.position.set(
        (2.66 - 1.28 * pull) * size,
        (4.15 + pull * 0.35) * size,
        (7.82 - 1.51 * pull) * size,
      )
      cam.lookAt(0, 1.56, -0.5)
    },
  }
}
export function kitchen() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x342960)
  wash(scene, 0xc8d8ff, 0xffab99, 0xffbb72, 4, 6, 4, 1.24, 1.17)
  const set = room(scene, 12, 9, 7, 0x345359, [0x585455, 0x44444b])
  box(set, 0x193041, 0, 2.86, -3.18, 12, 5.8, 0.14)
  for (let i = 0; i < 4; i++)
    box(
      set,
      [0x633d49, 0x945245, 0x693e39, 0x4e2f36][i],
      0,
      [0.98, 1.84, 4.64, 5.22][i],
      -2.39,
      11.98,
      [1.93, 0.188, 0.27, 0.89][i],
      1.68,
    )
  for (let i = -3; i <= 3; i++) {
    box(set, 0x613732, i * 1.62, 0.91, -1.52, 1.49, 1.53, 0.131)
    cyl(set, 0xb9814f, i * 1.62 + 0.47, 1.37, -1.397, 0.068, 0.192).rotation.x = Math.PI / 2
  }
  for (const s of [-1, 1]) box(set, 0x95554a, s * 2.58, 3.21, -2.44, 0.19, 2.81, 1.6)
  for (let i = 0; i < 7; i++) {
    cyl(set, 0xefddb9, -3.49, 2.03 + i * 0.1, -2.26, 0.669, 0.084, 0.71, 20)
    cyl(set, 0xd8bea2, 3.55, 2.03 + i * 0.131, -2.26, 0.67, 0.11, 0.71, 20)
  }
  box(set, 0xb7743b, 0, 3.14, -2.36, 5.2, 0.14, 1.61)
  strip(set, 0xffc376, 0, 4.48, -2.26, 4.88, 0.043, 0.104)
  glow(set, 0xffa35a, 0, 4.37, -2.22, 5, 1, 0.44)
  light(scene, 0xffce84, 0, 4.16, -1.62, 6, 6)
  const items = []
  for (const y of [1.91, 3.21]) {
    for (let i = -2; i <= 2; i++) {
      const c = [0xd8603c, 0x74b6ac, 0xe5bf67, 0x539b94, 0xebdba0][y < 3 ? i + 2 : 2 - i]
      const g = node(scene, i * 0.983, y, -2.15, (i % 2) * 0.23)
      cyl(g, c, 0, 0.385, 0, 0.296, 0.74, 0.374, 16)
      cyl(g, 0xffe3c3, 0, 0.756, 0, 0.38, 0.021, 0.38, 16)
      cyl(g, 0x73544a, 0, 0.768, 0, 0.326, 0.014, 0.326, 16)
      cyl(g, 0xfff1cc, 0, 0.229, 0, 0.322, 0.044, 0.327, 16)
      const torus = new T.Mesh(
        new T.TorusGeometry(0.189, 0.052, 6, 15),
        new T.MeshLambertMaterial({ color: c }),
      )
      torus.position.set(0.346, 0.399, 0)
      g.add(torus)
      shadow(g, 0, 0, 1.14, 1.19, 0.6)
      items.push(g)
    }
  }
  batch(set)
  return {
    scene,
    frame(t, reduced, cam, aspect, beat) {
      const pulse = reduced ? 0 : Math.max(0, 1 - (beat % 1) * 3)
      items.forEach((g, i) => {
        g.rotation.z = Math.sin(beat * 38 + i) * 0.108 * pulse
        g.position.y = (i < 5 ? 1.91 : 3.21) + Math.abs(Math.sin(beat * 29 + i)) * 0.054 * pulse
      })
      const scale = Math.max(1, 0.86 / aspect)
      cam.position.set(reduced ? 0 : 1.1 * Math.cos(t * 0.47), 3.67, -2 + 5 * scale)
      cam.lookAt(0, 3.13, -2.12)
    },
  }
}
export function cell() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x0e1934)
  wash(scene, 0xa3c6ff, 0x7376aa, 0x96bbdd, 4, 8, 1, 1.04, 1.26)
  const g = room(scene, 11, 9, 10, 0x4d6d7e, [0x465463, 0x4d5f73])
  for (let i = 0; i < 13; i++)
    for (let j = -5; j < 5; j++)
      box(
        g,
        (i + j) % 2 ? 0x425c6f : 0x496878,
        j * 1.34 + (i % 2) * 0.66,
        0.336 + i * 0.656,
        -4.82,
        1.32,
        0.645,
        0.097,
      )
  box(g, 0x24384b, 1.33, 3.64, -4.73, 3.6, 1.86, 0.148)
  strip(g, 0x8bcff8, 1.33, 3.64, -4.61, 3.23, 1.51, 0.073)
  for (let j = 0; j < 7; j++) cyl(g, 0x253d50, j * 0.454, 3.64, -4.48, 0.051, 1.63)
  glow(scene, 0x5bcbff, 1.34, 3.42, -4.16, 7.85, 5.4, 0.39)
  light(scene, 0x6cd9ff, 1.1, 3.24, -2.82, 14, 8)
  const shaft = spot(scene, 0x87dcff, 1.28, 3.77, -4.33, 1.86, 6.4)
  shaft.rotation.x = -0.96
  box(g, 0x324152, -2.42, 0.56, -2.01, 2.52, 1.13, 4.4)
  box(g, 0x819899, -2.42, 1.21, -2.01, 2.44, 0.28, 4.33)
  box(g, 0x829aa5, -2.42, 1.45, -3.56, 1.81, 0.22, 0.82)
  box(g, 0x495174, -2.42, 1.43, -0.78, 2.48, 0.19, 1.91)
  const avatar = person(g, 0.37, -1.63, true)
  avatar.root.rotation.y = 2.41
  avatar.root.scale.setScalar(1.03)
  const door = node(scene, 0, 0, 1.1)
  for (let j = -6; j <= 6; j++) cyl(door, 0x182432, j * 0.529, 2.39, 0, 0.05, 5.5)
  for (const y of [0.3, 3.88]) box(door, 0x1d3042, 0, y, 0, 7, 0.2, 0.145)
  box(door, 0x101f33, -1.566, 1.31, 0, 0.45, 0.53, 0.18)
  batch(g)
  batch(door)
  return {
    scene,
    frame(t, reduced, cam, aspect) {
      door.position.x = reduced ? 0 : 6.34 * (1 - ease(0, 1.39, t))
      avatar.walk(0, 0, t)
      const factor = Math.max(1, 0.82 / aspect)
      cam.position.set(reduced ? -0.8 : -1.27 + ease(0, 8, t) * 0.94, 2.5, 5.51 * factor)
      cam.lookAt(-0.38, 1.68, -1.91)
    },
  }
}
