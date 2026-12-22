import * as T from 'three'
import { node, box, rod, cyl, sign, batch, random, pick } from '../craft.js'
import { palm, car } from '../street.js'
import { strip, glow, wash, clock } from './props.js'
import { landscape } from './desert.js'

function skyline(g, night) {
  for (let i = -18; i <= 18; i++) {
    const h = 4 + random() * 13,
      x = i * 3.62,
      z = -19 + random() * 6
    box(g, night ? 0x24334c : pick([0xac7e62, 0xc99d7b, 0xb18c84]), x, h * 0.5, z, 3.57, h, 5)
    for (let j = 1; j < h - 0.88; j += 1.12)
      for (const k of [-1, 0, 1]) {
        if (night && random() < 0.56) strip(g, 0xffc57a, x + 1.12 * k, j, z + 2.52, 0.74, 0.5, 0.05)
        else box(g, 0x435573, x + 1.12 * k, j, z + 2.52, 0.74, 0.5, 0.05)
      }
  }
}
// An illustrated trolley runs across the foreground, away from the courthouse steps.
export function sanDiego() {
  const scene = new T.Scene(),
    plaza = node(scene)
  scene.background = new T.Color(0xf8be8a)
  scene.fog = new T.FogExp2(0xf3b48b, 0.026)
  wash(scene, 0xffecd9, 0xf9ba7c, 0xfed79b, -4, 10, 6, 1.59, 1.77)
  skyline(plaza, false)
  box(plaza, 0x956257, 0, -0.14, 0, 140, 0.25, 58)
  box(plaza, 0xd58d67, 0, 4.06, -5, 24, 8.1, 6)
  box(plaza, 0xecd5af, 0, 8.23, -5, 24.44, 0.37, 6.5)
  box(plaza, 0x9f644a, 0, 4, -2, 10.26, 8, 0.18)
  for (let i = -7; i <= 7; i++) {
    for (let k = 0; k < 2; k++) box(plaza, 0x344257, i * 1.53, k ? 5.54 : 2.36, -1.83, 1.07, 2.43, 0.22)
  }
  for (let i = -3; i <= 3; i++) {
    cyl(plaza, 0xf4d19d, i * 1.6, 3.19, -0.73, 0.26, 5.06, 0.32, 12)
    for (const y of [1.08, 5.77]) box(plaza, 0xe7bc8e, i * 1.6, y, -0.73, 0.83, 0.42, 0.83)
  }
  for (let j = 0; j < 6; j++)
    box(plaza, 0xf7c698, 0, 0.086 + j * 0.148, 0.91 - j * 0.39, 12.61 - j * 0.13, 0.154, 1.02)
  box(plaza, 0xfde2ad, 0, 6.66, -0.746, 11.71, 1.79, 2.78)
  sign(plaza, 'SAN DIEGO', 0, 6.64, 0.663, 9.21, 1.46, '#ffe0ab', '#263744', 0, true)
  box(plaza, 0xe1b584, 0, 7.74, -0.68, 12.22, 0.31, 3.04)
  box(plaza, 0xe2b08d, 0, 8.81, -2.6, 3.65, 2.35, 3.56)
  clock(plaza, 0, 8.86, -0.64)
  for (const s of [-1, 1]) {
    palm(plaza, 6.94 * s, 0.9, 10.2 + s * 0.47)
    palm(plaza, 9.68 * s, 2.61, 9.33 - s * 0.56)
    box(plaza, 0x3e3438, 0, 0.007, 5.47 + s * 0.81, 120, 0.054, 0.103)
    for (let k = 0; k < 3; k++) cyl(plaza, 0x404252, s * (8.2 + 9 * k), 2.74, 4, 0.069, 5.52)
  }
  box(plaza, 0x3e3438, 0, 5.4, 5.43, 120, 0.04, 0.053)
  batch(plaza)
  const train = node(scene, 0, 0, 5.49)
  for (let j = 0; j < 2; j++) {
    const g = node(train, -j * 14.32, 0, 0)
    box(g, 0xbb2836, 0, 1.92, 0, 14.16, 3.15, 2.78)
    box(g, 0xf7d2a9, 0, 3.6, 0, 14.18, 0.25, 2.82)
    box(g, 0x691e29, 0, 1.06, 1.39, 14.13, 0.162, 0.051)
    for (let i = -5; i <= 5; i++) {
      box(g, 0x1e3149, 1.228 * i, 2.39, 1.406, 1.085, 1.48, 0.067)
      if (Math.abs(i) === 3) {
        box(g, 0xc62c37, 1.228 * i, 1.74, 1.464, 0.102, 2.78, 0.033)
        box(g, 0xf2a354, 1.228 * i, 0.45, 1.464, 1.25, 0.151, 0.033)
      }
    }
    box(g, 0x1d2c3c, 7.087, 2.32, 0, 0.041, 1.6, 2.63)
    for (const s of [-1, 1]) strip(g, 0xffecad, 7.109, 0.88, s * 0.87, 0.16, 0.31, 0.38)
    for (let i = 0; i < 2; i++)
      rod(g, 0x3e3641, [1 + i * 0.9, 3.72 + i * 0.81, 0], [1.9 - i * 0.9, 4.53 + i * 0.82, 0], 0.064)
  }
  batch(train)
  return {
    scene,
    frame(t, reduce, cam, aspect) {
      const u = reduce ? 1 : T.MathUtils.smoothstep(t, 0, 8)
      train.visible = !reduce && t < 6.8
      train.position.x = -18.3 + 8.95 * t
      cam.position.set(-4.8 + u * 5.2, 4.32, Math.max(21.22, 13.4 / aspect))
      cam.lookAt(0, 1.8, -1.6)
    },
  }
}

export function cityLights() {
  const scene = new T.Scene(),
    g = node(scene)
  scene.background = new T.Color(0x493355)
  scene.fog = new T.FogExp2(0x50365a, 0.019)
  wash(scene, 0x8ca9e8, 0x473665, 0xffc081, -11, 12, 2, 1.16, 1.36)
  skyline(g, true)
  box(g, 0x373447, 0, -0.24, 0, 260, 0.41, 100)
  for (let j = -10; j <= 10; j++) {
    box(g, 0xf5ca7d, j * 4, 0.019, 4, 2.9, 0.052, 0.083)
    box(g, 0x646079, j * 4, 0.367, -1, 4, 0.74, 0.27)
    if (j % 2 === 0) {
      palm(g, j * 4, -2.8, 7 + random() * 5)
      cyl(g, 0x393044, j * 4, 2.9, -0.87, 0.071, 5.8)
      strip(g, 0xffab55, j * 4, 5.8, -0.87, 1.4, 0.163, 0.61)
      glow(g, 0xff9b49, j * 4, 5.75, -0.6, 4.34, 3.62, 0.93)
    }
  }
  for (let i = 0; i < 3; i++) {
    const h = 17 + i * 2.83,
      x = -6.06 + 5 * i
    box(g, 0x343950, x, h * 0.5, -22, 4.54, h, 4.42)
    for (let j = 1; j < h; j++)
      strip(g, j % 3 === 0 ? 0xf9ad68 : 0xab91b6, x, j, -19.7, 4.09, 0.27, 0.06)
    cyl(g, 0x73354a, x, h + 0.69, -22, 0.095, 1.42)
    glow(g, 0xff5459, x, h + 1.39, -21.8, 1.47, 1.47, 0.82)
  }
  batch(g)
  const traffic = Array.from({ length: 8 }, (_, i) =>
    car(
      scene,
      0,
      i % 2 ? 6.05 : 1.72,
      i % 2 ? 0 : Math.PI,
      pick([0xcd3e54, 0x42598a, 0xf5b139, 0x29636f, 0xefeee3]),
    ),
  )
  return {
    scene,
    frame(t, reduce, cam, aspect) {
      const u = reduce ? 0 : t
      traffic.forEach(
        (v, i) => (v.position.x = (((i * 8 + u * (i % 2 ? 8 : 11)) % 64) - 32) * (i % 2 ? 1 : -1)),
      )
      cam.position.set(-10 + Math.sin(u * 0.15) * 5, 5, Math.max(15, 13 / aspect))
      cam.lookAt(-3, 2, 0)
    },
  }
}

export function highDesert() {
  const scene = new T.Scene(),
    sky = landscape(scene)
  return {
    scene,
    frame(t, reduce, cam, aspect) {
      const u = reduce ? 0 : Math.sin(t * 0.25)
      cam.position.set(8.75 + u, 6.83, 6.96)
      cam.lookAt(9.6, 2.64, -15)
      sky.position.copy(cam.position)
    },
  }
}
