import * as T from 'three'
import { node, box, rod, cyl, shadow, sign, batch } from '../craft.js'
import { car } from '../street.js'
import { strip, glow, wash, light, room, clock, spot } from './props.js'
import { venue } from './venue.js'

function bench(g, x, z) {
  const c = node(g, x, 0, z)
  box(c, 0x622c32, 0, 0.75, 0, 2.84, 1.53, 1.08)
  box(c, 0xc08a5d, 0, 1.54, 0, 3.08, 0.16, 1.2)
  for (let j = 0; j < 5; j++) {
    box(c, 0xad3933, 0, 0.23 + 0.266 * j, 0.57, 2.7, 0.242, 0.1)
    box(c, 0xc5c1b1, 0, 0.28 + 0.266 * j, 0.64, 1.93, 0.046, 0.052)
  }
  box(c, 0x293238, 0, 2.93, -0.45, 2.99, 2.62, 0.18)
  for (let i = 0; i < 7; i++) {
    const x = i * 0.37 - 1.14
    const l = 0.86 - i * 0.065
    box(c, 0xbcb7a4, x, 3.98 - l * 0.5, -0.29, 0.067, l, 0.064)
    cyl(c, 0xdcd2b6, x, 3.98 - l, -0.29, 0.119, 0.064).rotation.x = Math.PI / 2
    cyl(c, 0x32343f, x, 3.98 - l, -0.245, 0.062, 0.043).rotation.x = Math.PI / 2
    if (i < 4) {
      box(c, 0xc2362e, x, 2.38, -0.29, 0.115, 0.355, 0.11)
      box(c, 0xbdb6bc, x, 2.68, -0.29, 0.051, 0.39, 0.048)
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = 0.43 + i * 0.34
    box(c, i === 0 ? 0x397b83 : 0xbd853f, x, 1.92, 0, 0.283, 0.6, 0.34)
    box(c, 0x293648, x, 2.244, 0, 0.126, 0.092, 0.14)
    box(c, 0xffdd86, x, 1.91, 0.182, 0.161, 0.223, 0.021)
  }
}
function hoist(scene) {
  const g = node(scene, 0, 0, -1.19)
  const raised = node(g)
  const vehicle = car(raised, 0, 0, 0, 0xe28a36, 'truck', 0.08)
  // The floor shadow stays on the concrete when the vehicle rises.
  const oldShadow = vehicle.children.find((o) => o.geometry?.type === 'PlaneGeometry')
  if (oldShadow) oldShadow.visible = false
  shadow(g, 0, 0, 9, 5.82, 0.77)
  box(raised, 0x2b3137, 0, 0.24, 0, 2.7, 0.25, 1.27)
  for (const s of [-1, 1]) {
    const x = 2.83 * s
    box(g, 0x2e495c, x, 2.7, 0, 0.48, 5.4, 0.59)
    box(g, 0x548799, x - 0.16 * s, 2.7, 0.31, 0.14, 5.4, 0.06)
    box(g, 0x26364b, x, 0.08, 0, 0.84, 0.16, 1.13)
    box(g, 0xf3ac46, x, 5.36, 0, 0.55, 0.24, 0.67)
    box(raised, 0xe7992e, x, 0.37, 0, 0.65, 0.67, 0.716)
    for (const k of [-1, 1]) {
      rod(raised, 0xe0952d, [x, 0.19, 0], [s * 1.55, 0.17, 0.87 * k], 0.141)
      box(raised, 0xdaa239, s * 1.47, 0.1, 0.87 * k, 2.3, 0.16, 0.59)
      cyl(raised, 0x434347, s * 1.53, 0.195, 0.87 * k, 0.117, 0.16)
    }
    for (let k = 0; k < 3; k++)
      box(g, 0xfaca59, x, 0.91 + k * 0.33, 0.318, 0.44, 0.119, 0.03).rotation.z = 0.39
  }
  const control = node(g, 3.25, 1.41, 0.22)
  box(control, 0xd3b27e, 0, 0, 0, 0.54, 0.92, 0.45)
  for (const s of [-1, 1])
    strip(control, s === 1 ? 0x7cffab : 0xfe504f, 0, 0.21 * s, 0.24, 0.26, 0.21, 0.061)
  batch(raised)
  batch(g)
  return (height) => {
    raised.position.y = height * 1.93
  }
}
export function shop() {
  const scene = new T.Scene(),
    space = venue(scene, 'garage')
  scene.background = new T.Color(0x303947)
  wash(scene, 0xd2e2fc, 0xffb476, 0xffde9d, -4.1, 6.4, 5.92, 1.48, 1.24)
  const g = room(scene, 17, 12, 12, 0x426877, [0x565969, 0x595c6a])
  box(g, 0x3d4553, 0, -0.13, 10, 32, 0.22, 8)
  for (let i = -10; i <= 10; i++) box(g, 0x252d34, i * 0.67, 0.001, 6.18, 0.61, 0.013, 0.214)
  box(g, 0x24435a, 0, 1.25, -5.77, 17, 2.5, 0.12)
  box(g, 0xf5b855, 0, 2.52, -5.75, 17, 0.12, 0.14)
  box(g, 0x223644, 0, 2.53, -5.62, 7.63, 5.06, 0.16)
  for (let i = 0; i < 13; i++) box(g, 0x45606e, 0, 0.195 + i * 0.378, -5.52, 7.36, 0.339, 0.117)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      strip(g, 0xf9db97, s * (0.49 + 0.87 * j), 3.73, -5.41, 0.747, 0.79, 0.077)
    const x = s * 5.93
    for (let i = 0; i < 3; i++) strip(g, 0xffd67a, x + (i - 1) * 0.96, 5.71, -5.72, 0.812, 2.33, 0.09)
    glow(g, 0xffb357, x, 5.65, -5.48, 6, 4, 0.67)
    for (let j = 0; j < 3; j++) {
      box(g, 0x384558, s * 8.21, 4.55, j * 4 - 4, 0.26, 9.1, 0.28)
      box(g, 0x4e5a65, s * 8.2, 1.16, j * 4 - 4, 0.31, 2.31, 3.98)
      box(g, 0xeeac44, s * 8.06, 2.37, j * 4 - 4, 0.06, 0.14, 3.99)
      strip(g, 0xffdc9e, s * 8.275, 4.61, j * 4 - 4, 0.066, 2.13, 3.2)
    }
    for (let i = 0; i < 2; i++) {
      const z = -3.85 + i * 5
      for (const k of [-1, 1]) cyl(g, 0x17293e, x * 0.59 + k * 1.29, 8.92, z, 0.026, 3.44)
      box(g, 0x24384a, x * 0.59, 7.26, z, 3.18, 0.13, 0.61)
      strip(g, 0xffefbe, x * 0.59, 7.15, z, 3.07, 0.116, 0.49)
      glow(g, 0xffcf88, x * 0.59, 7.09, z, 4.84, 1.5, 0.68)
    }
    light(scene, 0xfbc591, s * 3.91, 4.88, -0.27, 24, 9)
    bench(g, x, -4.7)
    for (let j = 0; j < 4; j++) {
      cyl(g, 0x1d202c, s * 5.73, 0.2 + j * 0.38, -2.39, 0.74, 0.361, 0.74, 20)
      cyl(g, 0x30323c, s * 5.73, 0.367 + j * 0.38, -2.39, 0.688, 0.067, 0.688, 20)
    }
    cyl(g, 0x121521, s * 5.73, 1.544, -2.39, 0.356, 0.05)
    box(g, 0xf1b14b, s * 3.68, 0.023, -0.45, 0.09, 0.018, 6.21)
    for (let i = 0; i < 8; i++)
      box(g, 0xefaa3a, s * (0.362 + i * 0.429), 0.028, 2.57, 0.19, 0.011, 0.66).rotation.y = 0.51
  }
  clock(g, -4.19, 4.53, -5.19)
  box(g, 0xe4b566, 0, 5.74, -5.33, 6.57, 1.13, 0.28)
  sign(g, 'POWER STROKE DIESEL GUYS', 0, 5.76, -5.178, 6.4, 0.97, '#182a40', '#ffdc89', 0, true)
  const lightCone = spot(g, 0xffde91, -3.1, 7.01, -1, 2.43, 7.42)
  lightCone.rotation.z = 0.32
  batch(g)
  const raise = hoist(scene)
  return {
    ...space,
    scene,
    frame(t, reduce, cam, aspect, beat, state) {
      const reached = space.explore(t, reduce, cam, aspect, state)
      const close = state.phase === 'lift',
        final = state.phase === 'award'
      const h = close && !reduce ? T.MathUtils.smoothstep(t, 0.09, 2.13) : final || close ? 1 : 0
      raise(h)
      if (close || final) {
        const s = Math.max(1, Math.min(1.72, 0.94 / aspect))
        const x = final ? -3.74 : 3.12 - h * 2.8
        const d = final ? 9.38 : 8.87
        cam.position.set(x, final ? 2.62 : 3.18 - 0.5 * h, d * s)
        cam.lookAt(0, final ? 2.29 : 1.39 + 0.69 * h, -1.17)
      }
      return reached
    },
  }
}
