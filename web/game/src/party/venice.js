import * as T from 'three'
import { node, box, cyl, sign, rod, shadow, batch, random, pick } from '../craft.js'
import { strip, wash, glow, light, cable, spot } from './props.js'
import { palm } from '../street.js'
import { player, crowd } from './stage.js'
import { venue } from './venue.js'
import { shoreline } from './shore.js'

export function solarRack(g) {
  const rack = node(g, -5.06, 0, -2.66, 0.16)
  shadow(rack, 0, 0, 7.74, 5, 0.64)
  for (const s of [-1, 1]) {
    box(rack, 0x37445c, s * 1.59, 0.91, 0.01, 0.116, 1.82, 0.15)
    box(rack, 0x2d343f, s * 1.59, 0.09, 0, 0.52, 0.15, 1.7)
    rod(rack, 0xe3dcca, [s * 1.59, 1.32, 0], [s * 1.59, 0.12, 0.71], 0.053)
  }
  const panels = node(rack, 0, 1.91, 0)
  box(panels, 0xe7e0c6, 0, 0, 0, 4.38, 2.62, 0.16)
  for (let j = -1; j <= 1; j++)
    for (let i = -3; i <= 3; i++) {
      const h = 0.596 * i
      for (let k = 0; k < 3; k++)
        box(
          panels,
          k === 2 ? 0x1a3b6c : 0x235294,
          h,
          j * 0.82 + 0.256 * (k - 1),
          0.099,
          0.567,
          0.247,
          0.062,
        )
      box(panels, 0x5085b4, h, j * 0.82, 0.135, 0.017, 0.752, 0.01)
    }
  const gleam = glow(panels, 0x9adaff, 0, 0.16, 0.23, 5.6, 3.34, 0.5)
  const consoleBox = node(rack, 0, 0, 1.42)
  box(consoleBox, 0x21364c, 0, 0.45, 0, 2.18, 0.86, 0.63)
  sign(consoleBox, 'ECOBOOM', 0, 0.37, 0.332, 1.89, 0.42, '#18374a', '#83f8ce', 0, true)
  const dots = Array.from({ length: 12 }, (_, i) =>
    strip(
      consoleBox,
      i > 8 ? 0xffdd66 : 0x7fffce,
      -0.896 + i * 0.162,
      0.719,
      0.338,
      0.122,
      0.084,
      0.056,
    ),
  )
  batch(panels)
  batch(rack)
  return (angle, charge) => {
    panels.rotation.x = -(0.11 + angle * 0.0118)
    gleam.position.x = 2.29 - angle * 0.032
    gleam.material.opacity = 0.08 + charge * 0.81
    dots.forEach((o, i) => (o.visible = charge * 12 >= i + 0.5))
  }
}
function soundstage(g) {
  const deck = node(g, 2.34, 0, -3.65)
  box(deck, 0x473951, 0, 0.38, 0, 9, 0.75, 3.4)
  box(deck, 0xc48152, 0, 0.76, 0, 9.24, 0.1, 3.54)
  for (let i = 0; i < 3; i++)
    box(deck, 0xc6734d, 0, 0.125 + i * 0.24, 2.45 - i * 0.31, 2.86, 0.24, 0.37)
  for (let i = -5; i <= 5; i++)
    box(deck, i % 2 ? 0xf5546b : 0xf99554, i * 0.78, 0.4, 1.72, 0.756, 0.6, 0.051)
  sign(deck, 'FOCUS ENTERTAINMENT', 0, 1.636, 1.501, 3.31, 0.394, '#18243d', '#ffe2a3')
  const bands = []
  for (const s of [-1, 1]) {
    for (const z of [-1.3, 1.34]) {
      cyl(deck, 0x404663, s * 4.28, 2.8, z, 0.089, 5.6)
      for (let k = 0; k < 4; k++) cyl(deck, 0xffcb61, s * 4.28, 1.1 + k, z, 0.11, 0.26)
    }
    const speaker = node(deck, 3.39 * s, 0.82, 1.12, -s * 0.096)
    box(speaker, 0x232032, 0, 1.41, 0, 1.44, 2.84, 0.92)
    for (const y of [0.77, 2.065]) {
      for (const [r, c, z] of [
        [0.609, 0x525071, 0.49],
        [0.514, 0x151834, 0.55],
        [0.228, 0x433959, 0.59],
      ]) {
        cyl(speaker, c, 0, y, z, r, 0.069, r, 20).rotation.x = Math.PI / 2
      }
    }
    const c = s === 1 ? 0xff5288 : 0x58dfeb
    const beam = spot(deck, c, 3.62 * s, 5.05, 0.43, 1.81, 9.11)
    beam.rotation.x = -0.59
    bands.push([
      beam,
      glow(deck, c, s * 3.62, 5.05, 0.61, 2, 1.96, 0.85),
      light(deck, c, s * 3.62, 4.72, 1.61, 9, 9),
    ])
  }
  for (let j = -7; j <= 7; j++) {
    const x = j * 0.627
    box(deck, pick([0xef5559, 0xf86456, 0xf19a3d, 0xffc34a]), x, 5.66, 0, 0.63, 0.14, 3.6)
    box(deck, j % 2 ? 0xf96253 : 0xffb645, x, 5.46, 1.76, 0.63, 0.39, 0.08)
    box(deck, j % 2 ? 0x943d73 : 0xda445f, x, 3.13, -1.54, 0.62, 4.42, 0.122)
  }
  sign(deck, 'JEFF JAM', 0, 4.081, -1.41, 5.59, 1.16, '#5d2e64', '#ffe8a6', 0, true)
  strip(deck, 0xffb56f, 0, 3.39, -1.414, 5.58, 0.048, 0.04)
  box(deck, 0x18243d, 0, 1.36, 0.97, 3.58, 1.06, 1.01)
  box(deck, 0x534769, 0, 1.927, 0.97, 3.84, 0.11, 1.24)
  for (const x of [-1, 1]) cyl(deck, 0x16172c, x, 2, 0.97, 0.479, 0.11, 0.479, 24)
  const equalizer = Array.from({ length: 25 }, (_, i) =>
    strip(deck, i % 2 ? 0xffdd78 : 0x88ffce, (i - 12) * 0.128, 1.139, 1.487, 0.08, 0.54, 0.055),
  )
  const dj = player(g)
  dj.root.position.set(2.34, 0.822, -3.65)
  const crowdRoot = node(g, 2.14, 0, -0.58)
  const dance = crowd(crowdRoot)
  batch(deck)
  return (t, b, live, reduce) => {
    dj.root.visible = crowdRoot.visible = live
    if (live) {
      dj.mix(reduce ? 0 : t, reduce ? 0 : b)
      dance(reduce ? 0 : t, reduce ? 0 : b, 1, reduce, false, 0)
    }
    equalizer.forEach((o, i) => {
      o.visible = live
      o.scale.y = 0.086 + 0.377 * Math.sin(i * 0.7 + b * 2) ** 2
    })
    for (const [beam, flare, l] of bands) {
      beam.visible = flare.visible = live
      l.intensity = live ? 18 : 0
      beam.rotation.z = reduce ? 0 : Math.sin(t * 1.5) * 0.41
    }
  }
}
export function beach() {
  const scene = new T.Scene(),
    sky = shoreline(scene, false)
  const space = venue(scene, 'venice')
  wash(scene, 0xbde9ff, 0xffceb3, 0xffd889, -5, 8, 7, 1.88, 1.58)
  const g = node(scene)
  box(g, 0xd69e67, 0, -0.89, 9, 60, 1.74, 36)
  for (let j = 0; j < 470; j++)
    box(
      g,
      pick([0xfdd49a, 0xc99762, 0xeec38c]),
      random() * 30 - 15,
      0.001,
      random() * 19 - 9,
      0.029 + random() * 0.18,
      0.009,
      0.057,
    )
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++) palm(g, s * (8.53 + j * 2), -4.71 + random() * 4.38, 6 + random() * 5)
    cyl(g, 0x86563a, s * 8, 3.9, -5.32, 0.072, 7.8)
    cable(g, [s * 8, 7.79, -5.32], [s * 12, 5.63, 3.18], 0.97, 14)
    cable(g, [s * 8, 7.79, -5.32], [0, 7.25, -5.32], 0.7, 10)
  }
  // Signal cable leads the eye from the panels to the decks.
  for (let i = 0; i < 15; i++) {
    const point = (k) => [-4.32 + k * 0.37, 0.054, -1.44 + 0.41 * Math.sin(k * 0.34)]
    rod(g, 0x323049, point(i), point(i + 1), 0.032)
  }
  for (const x of [-11, 11])
    for (let i = 0; i < 3; i++) {
      const b = node(g, x, 0, i * 3)
      cyl(b, 0xb16a49, 0, 1.37, 0, 0.06, 2.77)
      cyl(b, i % 2 ? 0x50b7b4 : 0xf56356, 0, 2.73, 0, 1.41, 0.56, 0.23)
      shadow(b, 0, 0, 4, 4, 0.54)
    }
  for (let i = 0; i < 15; i++) box(g, 0xd8925e, -0.54, 0.016, -5.8 + 0.87 * i, 3.35, 0.053, 0.83)
  batch(g)
  const panels = solarRack(scene),
    stage = soundstage(scene)
  return {
    ...space,
    scene,
    frame(t, reduce, cam, aspect, beat, state) {
      const live = state.phase === 'concert'
      const reached = space.explore(t, reduce, cam, aspect, state)
      panels(state.tilt, state.power)
      stage(t, beat, live, reduce)
      if (state.phase === 'sunlight') {
        const wide = T.MathUtils.smoothstep(aspect, 0.86, 1.32)
        cam.position.set(-3.12, 3.06, Math.max(4.31 + 1.91 * wide, 4.87 / aspect))
        cam.lookAt(-5, 1.147 - 0.731 * wide, -2.18)
      } else if (state.phase === 'afterShow') {
        const pan = reduce ? 0 : Math.sin(0.19 * t)
        cam.position.set(-9.4 + pan * 2.33, 4.23, Math.max(8.05, 6.14 / aspect))
        cam.lookAt(1.32, 0.63, -3.24)
      } else if (live) {
        const pan = reduce ? 0 : Math.sin(t * 0.53)
        cam.position.set(2.34 + 1.64 * pan, 4.12, Math.max(8.98, 8.56 / aspect))
        cam.lookAt(2.34, 2.03 - 0.329 * T.MathUtils.smoothstep(aspect, 1, 1.32), -3.33)
      }
      sky(cam)
      return reached
    },
  }
}
