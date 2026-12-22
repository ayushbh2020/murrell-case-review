import * as T from 'three'
import { node, box, cyl, batch, shadow, sign, lump, random } from '../craft.js'
import { car, person, palm } from '../street.js'
import { strip, wash, glow, light, clock, room, plant } from './props.js'

// Two brief street views punctuate the longer stretches of time.
function street(night) {
  const scene = new T.Scene(),
    set = node(scene)
  scene.background = new T.Color(night ? 0x59487c : 0xf5b88d)
  scene.fog = new T.FogExp2(night ? 0x554670 : 0xe98975, 0.021)
  wash(scene, night ? 0xb6bcff : 0xffe1c3, 0xd39681, night ? 0x909ed7 : 0xffdc94, -4, 11, 5, 1.48, 1.36)
  for (let i = -9; i < 10; i++) {
    const h = 3 + random() * 10
    box(set, night ? 0x322e55 : 0x9a625e, i * 3, h / 2, -9, 2.99, h, 4)
    for (let j = 1; j < h - 0.7; j++)
      if (random() > 0.25) strip(set, 0xffbe77, i * 3, j, -6.94, 1.86, 0.35, 0.06)
  }
  box(set, 0x413b50, 0, -0.2, 0, 90, 0.29, 31)
  box(set, 0xb49584, 0, 0.02, -2, 90, 0.15, 9)
  for (let i = -9; i < 10; i++) {
    box(set, 0xead8ab, i * 4, -0.044, 5.04, 2.39, 0.02, 0.108)
    box(set, 0xc59e8e, i * 4, 0.015, 2.47, 3.986, 0.18, 0.33)
    box(set, 0x917465, i * 4, 0.105, 0.4, 0.022, 0.014, 4)
  }
  return { scene, set }
}
export function apartments() {
  const { scene, set } = street(false)
  box(set, 0xe2a773, 0, 3.71, -2.65, 16, 7.3, 5)
  for (const s of [-1, 1]) {
    box(set, 0xc97658, 6.07 * s, 3.91, -0.95, 3.8, 7.72, 3.18)
    for (const y of [1.75, 5.38]) {
      box(set, 0x3f5266, 6.07 * s, y, 0.666, 2.61, 1.84, 0.18)
      for (let j = -2; j <= 2; j++) box(set, 0xf4ce9c, 6.07 * s + j * 0.62, y, 0.8, 0.075, 1.94, 0.12)
      box(set, 0xfde6b2, 6.07 * s, y + 1, 0.82, 3.06, 0.18, 0.53)
      const x = 2.68 * s
      box(set, 0x355368, x, y, -0.09, 2.14, 1.75, 0.23)
      for (const side of [-1, 1]) box(set, 0xffdc9f, x + 0.59 * side, y, 0.051, 0.83, 1.46, 0.025)
      box(set, 0x794b38, x, y + 0.9, 0.13, 2.47, 0.13, 0.41)
      box(set, 0xffd3a4, x, y - 0.88, 0.33, 2.55, 0.15, 0.92)
      for (let j = -4; j <= 4; j++) box(set, 0x45394a, x + j * 0.296, y - 0.41, 0.74, 0.04, 1, 0.04)
      box(set, 0x493244, x, y + 0.1, 0.74, 2.5, 0.054, 0.07)
    }
    box(set, 0xe7c796, 6.07 * s, 7.87, -0.95, 4.16, 0.23, 3.46)
    palm(set, s * 4.54, 1.47, s === 1 ? 8.62 : 9.68)
    for (let j = 0; j < 6; j++)
      lump(set, j % 2 ? 0x486648 : 0x69844a, s * (2.2 + j * 0.45), 0.51, 1.04, 0.64, 0.53, 0.46)
    car(set, s * 6.41, 3.78, s === 1 ? 0 : Math.PI, s === 1 ? 0x157586 : 0xe7bd76)
    shadow(set, s * 4.72, 1, 10, 3.48, 0.66, 0.11)
  }
  box(set, 0x7a4035, 0, 1.56, -0.02, 2.49, 3.1, 0.36)
  for (const s of [-1, 1]) {
    box(set, 0x2e474a, s * 0.571, 1.54, 0.17, 1.02, 2.83, 0.12)
    box(set, 0xbd9c6b, s * 0.107, 1.45, 0.274, 0.05, 0.64, 0.069)
    box(set, 0xf1bc86, s * 1.28, 2.96, 0.14, 0.3, 5.86, 0.85)
  }
  box(set, 0xb25c4d, 0, 4.83, -0.07, 2.91, 3.41, 0.51)
  box(set, 0xfedfa6, 0, 7.32, -0.22, 16.26, 0.29, 0.6)
  for (let i = 0; i < 4; i++) box(set, 0xf5c899, 0, 3.75 + i * 0.44, 0.27, 1.84, 0.21, 0.33)
  for (const s of [-1, 1]) strip(set, 0xffe19a, 1.28 * s, 2.4, 0.62, 0.21, 0.62, 0.23)
  const moving = car(scene, 0, 6.42, 0, 0x445672)
  batch(set)
  return {
    scene,
    frame(t, reduce, cam, aspect) {
      const p = reduce ? 1 : T.MathUtils.smoothstep(t, 0, 6)
      moving.position.x = reduce ? 26 : -16 + t * 10
      cam.position.set(3.52 - 2.77 * p, 3.42, Math.max(13.25, 10.8 / aspect) + 2 - 2 * p)
      cam.lookAt(0, 2.66, 0)
    },
  }
}
export function equipment(g, x, z, w, h) {
  const a = node(g, x, 0.22, z)
  for (const s of [-1, 1]) {
    cyl(a, 0x1a1b23, s * w * 0.36, 0, 0.18, 0.125, 0.124).rotation.x = Math.PI / 2
    for (const u of [-1, 1]) box(a, 0xbbbbbe, (s * w) / 2, h / 2, u * 0.501, 0.062, h, 0.061)
  }
  box(a, 0x222539, 0, h / 2, 0, w, h, 1)
  for (const y of [0.04, h * 0.76, h]) box(a, 0xa5b9bb, 0, y, 0, w + 0.057, 0.06, 1.048)
  box(a, 0xedab44, 0, h * 0.39, 0.524, 0.43, 0.118, 0.04)
  shadow(g, x, z, w * 2, 2, 0.73, 0.115)
}
export function warehouse() {
  const { scene, set } = street(true)
  box(set, 0x373743, 0, 3.91, -4.72, 22, 7.7, 0.4)
  box(set, 0x604845, 0, 3.98, -0.9, 20, 8, 1)
  for (const s of [-1, 1]) {
    box(set, 0x363349, s * 4.29, 3, -0.17, 0.53, 6.1, 1.09)
    for (let j = 0; j < 4; j++)
      box(set, 0xebb73e, s * 4.29, 0.37 + j * 0.41, 0.398, 0.51, 0.14, 0.04).rotation.z = s * 0.29
    box(set, 0x374859, s * 6.41, 3.25, -0.29, 3.11, 2.2, 0.34)
    for (let k = -1; k <= 1; k++)
      strip(set, 0xffcb82, s * 6.41 + k * 0.92, 3.27, -0.081, 0.842, 1.94, 0.08)
    for (let k = 0; k < 2; k++) box(set, 0x283045, s * 6.41, 3.02 + k * 0.75, -0.023, 3.11, 0.055, 0.06)
    cyl(set, 0x232335, s * 3.04, 5.31, 0.5, 0.32, 0.26, 0.13)
    glow(set, 0xffcc77, s * 3.04, 5.13, 0.69, 2, 2, 0.85)
    light(scene, 0xffb661, s * 3.04, 5.1, 1.23, 18, 8)
    palm(set, 8.32 * s, 1.51, 8)
  }
  sign(set, 'FOCUS ENTERTAINMENT', 0, 6.37, -0.355, 8.13, 1.24, '#182638', '#f7cf75', 0, true)
  strip(set, 0xff9652, 0, 5.64, -0.34, 8.13, 0.048, 0.047)
  box(set, 0x141f32, 0, 2.66, -0.25, 8, 5.32, 0.27)
  for (let j = 0; j < 17; j++) box(set, 0x465063, 0, 0.19 + j * 0.28, -0.084, 7.97, 0.242, 0.15)
  for (let i = 0; i < 3; i++) equipment(set, -3.45 + i * 1.32, 0.76, 1.21, 0.91 + i * 0.29)
  equipment(set, -1.47, 1.93, 1.92, 0.75)
  const van = car(set, 4, 3.78, 0, 0x217b87, 'van', -0.035)
  sign(van, 'FOCUS', -1.24, 1.59, 0.933, 1.4, 0.52, '#143950', '#ffcd72', 0, true)
  const jeff = person(scene, 0.69, 1.08, true)
  jeff.root.position.y = 0.095
  jeff.root.rotation.y = -0.32
  batch(set)
  return {
    scene,
    frame(t, reduce, cam, aspect, beat, { phase }) {
      const cut = phase === 'rent'
      const pan = reduce ? 1 : T.MathUtils.smoothstep(t, 0, 4)
      jeff.walk(0, 0, t)
      cam.position.set(
        cut ? -3.2 : 1.73 - pan * 1.22,
        cut ? 2.67 : 3.65,
        Math.max(cut ? 9 : 15.42, (cut ? 9.7 : 11.83) / aspect),
      )
      cam.lookAt(cut ? 0.15 : 0, cut ? 1.25 : 2.56, 1.13)
    },
  }
}
export function courthouse(name) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x173641)
  const g = room(scene, 24, 12, 14, 0x456667, [0x967054, 0x8c684f])
  wash(scene, 0xf8deb3, 0xda9895, 0xffc784, 6, 8, 4, 1.46, 1.49)
  box(g, 0x895b3c, 0, 1.71, -6.63, 23.9, 3.39, 0.37)
  for (let i = -23; i <= 23; i++) box(g, 0x674631, i * 0.5, 1.68, -6.42, 0.04, 3.32, 0.04)
  sign(g, name, 0, 4.74, -6.74, 5.76, 0.88, '#283746', '#fed690')
  clock(g, 0, 3.24, -6.24)
  for (const s of [-1, 1]) {
    strip(g, 0xffdc99, s * 5.12, 4.46, -6.75, 2.7, 5.85, 0.076)
    for (let j = 0; j < 10; j++) box(g, 0xb68355, s * 5.12, 3.9 + 0.36 * j, -6.58, 2.85, 0.07, 0.24)
    plant(g, s * 4.66, -2, 1.2)
    glow(g, 0xfcaf5a, s * 5.12, 4.36, -6.45, 5.5, 6, 0.51)
    light(scene, 0xffa551, s * 3.2, 3.42, -0.53, 9, 8)
  }
  box(g, 0x854531, 0, 0.68, -3.91, 10, 1.36, 1.83)
  box(g, 0xca8643, 0, 1.41, -3.91, 10.25, 0.147, 1.95)
  const judge = person(scene, 0, -5.38, false, { shirt: 0x202335 })
  judge.root.position.y = 0.41
  box(g, 0x82432c, 0, 0.626, 0.37, 4.8, 1.25, 1.44)
  box(g, 0xd4975d, 0, 1.28, 0.37, 4.98, 0.121, 1.58)
  box(g, 0x2a3b45, 0, 0.78, 1.75, 1.4, 0.25, 1.26)
  box(g, 0x283744, 0, 1.34, 2.3, 1.41, 1.31, 0.19)
  for (const s of [-1, 1])
    for (const z of [1.29, 2.2]) box(g, 0x5c3832, s * 0.55, 0.38, z, 0.11, 0.771, 0.12)
  box(g, 0xffeab9, 0.98, 1.366, 0.46, 0.7, 0.038, 0.953).rotation.y = -0.19
  shadow(g, 0, 1.59, 4.5, 3, 0.67)
  batch(g)
  return { scene, judge }
}
export function hearing() {
  const { scene, judge } = courthouse('MONROE COUNTY')
  return {
    scene,
    frame(t, reduce, cam, aspect) {
      judge.walk(0, 0, t)
      cam.position.set(
        -2.31,
        3.2,
        Math.max(8.26, 6.22 / aspect) + (reduce ? 0 : 1.62 * Math.exp(-0.69 * t)),
      )
      cam.lookAt(0.07, 1.7, -0.4)
    },
  }
}
