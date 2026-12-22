import * as T from 'three'
import { node, box, cyl, batch, sign, rod } from '../craft.js'
import { car, palm, person } from '../street.js'
import { glow, strip, wash, light } from './props.js'
import { shoreline } from './shore.js'

export function traffic() {
  const scene = new T.Scene(),
    sky = shoreline(scene, true)
  wash(scene, 0xffdbb9, 0xd999a1, 0xffc78d, -8, 11, 6, 1.73, 1.59)
  const road = node(scene)
  box(road, 0x625872, 0, -0.44, -26, 17, 0.85, 194)
  box(road, 0x8f7375, 6.04, -0.024, -26, 4.06, 0.033, 194)
  for (const s of [-1, 1]) {
    box(road, 0xe3b248, 0.106 * s, 0.007, -26, 0.094, 0.018, 194)
    box(road, 0xf2d9ba, 4 * s, 0.007, -26, 0.13, 0.018, 194)
    box(road, 0xad958c, 8.27 * s, 0.26, -26, 0.49, 0.55, 194)
    box(road, 0xccac95, 8.27 * s, 0.88, -26, 0.31, 0.16, 194)
  }
  batch(road)
  const segments = []
  for (let i = -1; i < 6; i++) {
    const g = node(scene)
    box(g, 0xffedbb, -3.92, 0.021, 0, 0.12, 0.014, 4.26)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        box(g, 0xd0a591, 8.27 * s, 0.68, 2.67 * j, 0.22, 0.61, 0.23)
        box(g, 0xffda87, s * 7.98, 0.424, j * 2.67, 0.07, 0.164, 0.178)
      }
      if (i % 2 === 0) {
        cyl(g, 0x7d8562, s * 13, -1.24, -2, 4.1, 0.91, 4.7, 11)
        cyl(g, 0xdda577, s * 13, -1.6, -2, 4.64, 0.76, 5.02, 11)
        const roots = node(g, 11.48 * s, -0.83, -2)
        palm(roots, 0, 0, 7.5 + s * 0.83)
      }
    }
    if (i % 2 !== 0) {
      cyl(g, 0x443750, -7.5, 3.33, 0, 0.091, 6.7)
      rod(g, 0x423641, [-7.5, 6.6, 0], [-5.53, 7.32, 0], 0.068)
      strip(g, 0xffd477, -5.47, 7.18, 0, 0.84, 0.15, 0.26)
      glow(g, 0xffab57, -5.47, 7, 0, 2.16, 2.16, 0.67)
    }
    batch(g)
    segments.push(g)
  }
  const signpost = node(scene, 6.32, 0, -14)
  for (const x of [-1.25, 1.25]) box(signpost, 0x556568, x, 1.41, 0, 0.111, 2.82, 0.126)
  box(signpost, 0xffebbc, 0, 3.05, 0, 4.23, 1.46, 0.16)
  sign(signpost, 'FLORIDA KEYS', 0, 3.05, 0.09, 4.08, 1.32, '#10696a', '#fff6ca')
  const sedan = car(scene, 2.12, 0, Math.PI / 2, 0xc73732)
  const patrol = car(scene, 2.12, 7, Math.PI / 2, 0x213244)
  const lamps = []
  for (const s of [-1, 1]) {
    strip(sedan, 0xff5142, -2.097, 0.891, s * 0.67, 0.059, 0.251, 0.368)
    glow(sedan, 0xff1e1e, -2.14, 0.891, s * 0.67, 1.16, 1.16, 0.82)
    box(patrol, 0xe9e4d4, 0, 0.87, s * 0.945, 2.19, 0.52, 0.057)
    cyl(patrol, 0xf7c662, 0, 0.88, s * 0.99, 0.213, 0.046, 0.2, 6).rotation.x = Math.PI / 2
    strip(patrol, 0xfff0c6, 2.1, 0.886, s * 0.63, 0.046, 0.21, 0.43)
    glow(patrol, 0xffefbe, 2.13, 0.87, s * 0.63, 1.62, 1.26, 0.93)
    const col = s === 1 ? 0xff2133 : 0x446eff
    strip(patrol, col, 0, 2.1, s * 0.39, 0.31, 0.16, 0.76)
    lamps.push([
      glow(patrol, col, 0, 2.18, s * 0.38, 4.35, 4.35, 0.91),
      light(patrol, col, 1.9, 2.21, s * 0.4, 62, 11),
    ])
  }
  box(patrol, 0x18192c, 0, 2.02, 0, 0.34, 0.076, 1.69)
  batch(patrol)
  batch(sedan)
  const deputy = person(scene, 4.23, 4.44, false, {
    shirt: 0x8a845c,
    accessories(n) {
      cyl(n, 0x4d483f, 0, 1.31, 0, 0.362, 0.18, 0.276)
      cyl(n, 0x3b3432, 0, 1.225, 0, 0.435, 0.06)
      box(n, 0xeabe58, 0.151, 0.49, 0.234, 0.15, 0.137, 0.034)
    },
  })
  deputy.root.scale.setScalar(1.06)
  let travel = 0
  return {
    scene,
    frame(t, reduce, cam, aspect, beat, { phase, steer, dt }) {
      const stopped = phase === 'roadside',
        u = stopped ? (reduce ? 1 : T.MathUtils.smoothstep(t, 0, 2.52)) : 0
      const lane = steer + (1 - steer) * u
      if (!stopped && t === 0) travel = 0
      if (!reduce) travel += (1 - u) * dt * 10.4
      segments.forEach((g, i) => (g.position.z = 28 - ((i * 16 + 112 - (travel % 112)) % 112)))
      signpost.position.z = -18 + Math.min(7, travel * 0.38)
      sedan.position.x = 2.14 + 3.86 * lane
      sedan.rotation.y = Math.PI / 2 - 0.19 * Math.sin(lane * Math.PI)
      patrol.position.set(2 + 3.72 * lane, 0, 6.57 - 0.31 * u)
      for (const [i, [lamp, l]] of lamps.entries()) {
        const pulse = reduce ? 0.63 : 0.59 + 0.39 * Math.cos(6.65 * t + i * Math.PI)
        lamp.material.opacity = pulse
        l.intensity = 104 * pulse
      }
      deputy.root.visible = stopped && u > 0.85
      const approach = reduce ? 1 : T.MathUtils.smoothstep(t, 2.13, 4.32)
      deputy.root.position.set(4.43, 0, 4.41 - 4.74 * approach)
      deputy.root.rotation.y = Math.PI - (Math.PI / 2) * T.MathUtils.smoothstep(approach, 0.7, 1)
      deputy.walk(t * 8.1, Math.sin(approach * Math.PI), t)
      const narrow =
        Math.min(1.5, Math.max(1, 0.96 / aspect)) + 0.14 * T.MathUtils.smoothstep(aspect, 0.94, 1.38)
      const cut = stopped ? (reduce ? 1 : T.MathUtils.smoothstep(t, 0.16, 3.01)) : 0
      const angle = cut * 2.12
      cam.position.set(
        2.04 + lane * 3.42 - Math.sin(angle) * 10.26 * narrow,
        (4.78 + cut * 1.23) * narrow,
        Math.cos(angle) * 10.26 * narrow + 1.57,
      )
      cam.lookAt(2.08 + lane * 3.31, 0.39 + cut * 0.64, -2.51 + cut * 4.37)
      sky(cam)
    },
  }
}
