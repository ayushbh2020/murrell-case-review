import * as T from 'three'
import { node, box, cyl, lump, random, tau, batch, shadow, rod } from '../craft.js'
import { strip, glow, lit, light, spot } from './props.js'
import { person, car } from '../street.js'
import { booth } from './desert.js'

export function player(g) {
  const dj = person(g, booth.x, booth.z, true, {
    accessories(n) {
      for (const s of [-1, 1]) {
        cyl(n, 0x14223a, s * 0.34, 1.024, 0.013, 0.165, 0.084, 0.165, 13).rotation.z = Math.PI / 2
        cyl(n, 0x45e4da, s * 0.394, 1.024, 0.013, 0.106, 0.03, 0.106, 13).rotation.z = Math.PI / 2
      }
    },
  })
  dj.root.scale.setScalar(1.1)
  const halo = new T.Mesh(
    new T.RingGeometry(0.73, 0.794, 48),
    new T.MeshBasicMaterial({ color: 0xffedb6, transparent: true, opacity: 0.86 }),
  )
  halo.rotation.x = -Math.PI / 2
  halo.position.y = 0.065
  dj.root.add(halo)
  dj.halo = halo
  dj.mix = (t, beat) => {
    dj.walk(0, 0, t)
    dj.rig.position.y = 0.036 * (1 + Math.sin(beat * tau))
    dj.torso.rotation.y = Math.sin(t * 3) * 0.12
    for (const { arm, s } of dj.limbs) arm.rotation.x = -0.83 - 0.29 * Math.sin(beat * 2 + s)
  }
  return dj
}
export function tower(g, x, neon = x < 0 ? 0x67ebff : 0xff5996) {
  const cab = node(g, x, 0, -1.7, Math.sign(x) * -0.19)
  shadow(cab, 0, 0, 4, 3.6, 0.81)
  box(cab, 0x13142d, 0, 1.91, 0, 1.84, 3.82, 1.58)
  box(cab, 0x302841, 0, 1.91, 0.79, 1.74, 3.72, 0.09)
  const cones = []
  for (const [y, r] of [
    [0.83, 0.68],
    [2.36, 0.64],
    [3.36, 0.24],
  ]) {
    for (const [c, z, k] of [
      [0x090d20, 0.85, 1.12],
      [0x43415b, 0.875, 1],
      [0x070b1c, 0.92, 0.92],
    ]) {
      cyl(cab, c, 0, y, z, r * k, 0.08, r * k, 24).rotation.x = Math.PI / 2
    }
    const inner = new T.Mesh(
      new T.RingGeometry(r * 0.685, r * 0.76, 32),
      new T.MeshBasicMaterial({ color: neon }),
    )
    inner.position.set(0, y, 1.006)
    cab.add(inner)
    cones.push(inner)
    cyl(cab, 0x272743, 0, y, 1.01, 0.33 * r, 0.13, r * 0.19, 16).rotation.x = Math.PI / 2
    glow(cab, neon, 0, y, 1.037, r * 3.04, r * 3.04, 0.22)
  }
  for (const s of [-1, 1]) {
    strip(cab, neon, s * 0.877, 1.91, 0.801, 0.041, 3.72, 0.041)
    box(cab, 0x565677, 0.91 * s, 1.94, 0, 0.04, 0.63, 0.4)
  }
  const l = light(cab, neon, 0, 3.19, 1.88, 13, 9)
  const pool = glow(cab, neon, 0, 0.05, 2, 6, 8, 0.4, true)
  cyl(cab, 0x1c2039, 0, 4.03, 0, 0.33, 0.4)
  lit(cyl(cab, neon, 0, 4.25, 0, 0.29, 0.04), neon)
  const beam = spot(cab, neon, 0, 4.28, 0, 1.8, 15)
  glow(cab, neon, 0, 4.3, 0, 1.1, 1.12, 0.59)
  return (t, pulse, power) => {
    beam.rotation.z = Math.PI + 0.64 * Math.cos(t * 1.4) * Math.sign(x)
    beam.rotation.x = 0.41
    beam.visible = power > 0
    pool.material.opacity = 0.14 + 0.32 * pulse
    l.intensity = 10 + power * 4 + pulse * 13
    for (const ring of cones) ring.scale.setScalar(0.92 + 0.15 * pulse)
  }
}
export function stage(g) {
  const set = node(g),
    backdrop = node(g)
  const towers = [tower(set, -3.75), tower(set, 3.75)]
  const deck = node(set, 0, 0, -1.32)
  shadow(deck, 0, 0, 5.8, 2.2, 0.74)
  box(deck, 0x20162c, 0, 0.64, 0, 3.64, 1.25, 1.13)
  box(deck, 0x41334f, 0, 1.28, 0, 3.84, 0.12, 1.29)
  box(deck, 0x0b0f22, 0, 1.35, 0, 3.74, 0.066, 1.26)
  for (const s of [-1, 1]) {
    strip(deck, 0xf66a46, 0, 0.642 + s * 0.54, 0.578, 3.62, 0.043, 0.03)
    box(deck, 0xaaa4c0, s * 1.79, 0.638, 0.578, 0.055, 1.25, 0.055)
    cyl(deck, 0x8988ac, s * 1.095, 1.405, 0, 0.5, 0.062, 0.5, 24)
    cyl(deck, 0x1c1a31, s * 1.095, 1.45, 0, 0.437, 0.06, 0.437, 24)
    lit(
      cyl(deck, s < 0 ? 0x75fff2 : 0xff498e, s * 1.095, 1.49, 0, 0.15, 0.02, 0.15, 16),
      s < 0 ? 0x75fff2 : 0xff498e,
    )
    for (let i = 0; i < 4; i++) {
      box(deck, 0xbaadb1, 0.14 * s + i * 0.1 * s, 1.395, 0.12, 0.045, 0.04, 0.59)
      strip(deck, 0xffd876, 0.14 * s + i * 0.1 * s, 1.43, random() * 0.43 - 0.09, 0.083, 0.052, 0.096)
    }
    for (let i = 0; i < 6; i++)
      strip(deck, i % 2 ? 0x1ddff7 : 0xffac4b, (0.115 + i * 0.098) * s, 1.38, -0.42, 0.08, 0.096, 0.079)
    box(backdrop, 0x41283a, s * 3.77, 2.73, -4.52, 0.12, 5.48, 0.12)
  }
  const lights = []
  for (let i = -10; i <= 10; i++) {
    const c = new T.Color().setHSL(0.52 + (i + 10) * 0.021, 0.91, 0.65)
    const o = strip(deck, c.getHex(), i * 0.15, 0.3, 0.59, 0.093, 1, 0.032)
    lights.push(o)
  }
  for (let i = -3; i <= 3; i++) {
    const a = node(backdrop, i * 1.16, 0, -4.52)
    for (let k = -1; k <= 1; k++) {
      const y = 1.7 + Math.cos(i * 0.71) * 0.54,
        z = k * 0.23
      strip(a, k === 0 ? 0xe5518e : 0x7d64df, z, y, 0, 0.067, y * 2, 0.073)
    }
  }
  for (const s of [-1, 1]) {
    const truss = node(backdrop, 0, 0, -4.35)
    for (let j = 0; j < 5; j++) {
      const path = node(truss, 0, 2.8 + j * 0.24, 0)
      rod(path, 0x342338, [s * 1.78, 0, 0], [0, 1.22, 0], 0.05)
      lit(
        rod(path, 0xffae66, [s * 1.78, 0.038, 0.064], [0, 1.25, 0.064], 0.026),
        j % 2 ? 0xfa5481 : 0xffb45e,
      )
    }
  }
  const down = light(set, 0xffbd73, 0, 4.2, -0.75, 23, 8)
  glow(set, 0xff8558, 0, 0.035, 0, 13, 11, 0.22, true)
  batch(set)
  batch(backdrop)
  return (t, beat, power, police, level = 1) => {
    backdrop.visible = !police
    const pulse = power ? Math.pow(1 - (beat % 1), 2) : 0.03
    for (const f of towers) f(t, pulse * level, power * level)
    down.intensity = 18 + power * 2.2
    for (const [i, bar] of lights.entries()) {
      const h = power
        ? 0.14 + 0.21 * pulse + 0.49 * Math.sin(i * 15.35 + t * 5) ** 2
        : 0.12 + 0.053 * Math.cos(t * 2 + i * 0.5)
      bar.scale.y = h * level
      bar.position.y = 0.241 + bar.scale.y * 0.5
    }
  }
}

export function crowd(g) {
  const seats = [
    [-3.47, 1.62],
    [1.34, 2.51],
    [-4.7, 1.45],
    [4.36, 2.7],
    [-3.58, 4.18],
    [4.31, 5.59],
    [-5.2, 4.8],
    [6.27, 4.33],
    [-6.54, 2.41],
    [3.58, 0.55],
    [-3.18, 6.32],
  ]
  const people = seats.map(([x, z], i) => {
    const dancer = person(g, x, z, false, {
      shirt: [
        0xffa532, 0x6decbb, 0xb1cae4, 0xc568e9, 0x74aefb, 0xff8857, 0xa5d448, 0x4ca5c4, 0xff5477,
        0xe5ddbb, 0xf05885,
      ][i],
      accessories(torso, skin, hair) {
        if (i % 3 === 0) {
          box(torso, 0x603a38, 0, 0.91, -0.28, 0.62, 0.81, 0.23)
          lump(torso, 0x452632, 0, 1.36, -0.21, 0.19)
        }
        if (i % 3 === 1) {
          box(torso, 0x342143, 0, 1.05, 0.269, 0.605, 0.13, 0.05)
          cyl(torso, 0xf3b868, 0, 1.32, 0, 0.43, 0.14)
        }
        if (i % 2 === 0) box(torso, 0xedcd70, 0, 0.63, 0.223, 0.21, 0.028, 0.029)
      },
    })
    dancer.root.scale.setScalar(0.84 + random() * 0.13)
    const angle = Math.atan2(-x, -2 - z) + random() * 0.86 - 0.43
    return { dancer, angle, p: random() * tau }
  })
  return (t, b, power, police, empty, clearPath) => {
    for (const [i, { dancer: d, angle, p }] of people.entries()) {
      d.root.visible = !empty
      // The crowd makes room for the deputies to approach the decks.
      if (i === 0 || i === 4)
        d.root.position.x = seats[i][0] + (1 - clearPath) * (i === 0 ? 1.38 : 2.26)
      if (i === 0 || i === 2) d.root.position.z = seats[i][1] + clearPath * (i === 0 ? 1.22 : 1.96)
      if (i === 1) d.root.position.x = seats[i][0] + clearPath * 3.48
      if (i === 3) d.root.position.x = seats[i][0] + clearPath * 1.85
      if (i === 5) d.root.position.x = seats[i][0] + clearPath * 1.34
      const dance = police ? 0 : power ? 0.91 : 0.31
      const phase = b * Math.PI + p * 0.2
      d.root.rotation.y = angle + Math.sin(t * 1.5 + p) * 0.19
      d.rig.position.y = 0.11 * (0.5 + 0.5 * Math.sin(phase * 2)) * dance
      d.rig.position.x = 0.095 * Math.cos(phase) * dance
      d.torso.rotation.z = 0.17 * Math.cos(phase) * dance
      d.torso.rotation.y = 0.28 * Math.sin(phase) * dance
      for (const { arm, leg, s } of d.limbs) {
        const up = i % 3 === 0 || (s === 1 && i % 2 === 1)
        arm.rotation.x = -0.13 - dance * (up ? 2.4 : 0.69) - 0.32 * dance * Math.sin(phase + s)
        arm.rotation.z = s * (0.1 + dance * (0.32 + 0.25 * Math.cos(phase + p)))
        leg.rotation.x = Math.sin(phase) * 0.18 * s * dance
      }
    }
  }
}
export function deputy(group) {
  const guy = person(group, 0, 0, false, {
    shirt: 0xc49e64,
    accessories(n) {
      cyl(n, 0xa38856, 0, 1.34, 0, 0.341, 0.22, 0.29)
      cyl(n, 0x765536, 0, 1.226, 0, 0.466, 0.069)
      box(n, 0x292739, 0, 0.093, 0, 0.69, 0.14, 0.468)
      box(n, 0x243145, -0.22, 0.487, 0.227, 0.147, 0.17, 0.09)
      box(n, 0xffbe34, 0.18, 0.479, 0.225, 0.112, 0.131, 0.037)
    },
  })
  guy.root.scale.setScalar(0.99)
  return guy
}
export function patrol(g) {
  const squad = node(g),
    unit = car(squad, 0, 0, Math.PI, 0x182039)
  unit.scale.setScalar(1.12)
  for (const s of [-1, 1]) {
    box(unit, 0xece6d8, -0.2, 0.913, s * 0.935, 2.12, 0.49, 0.045)
    lit(cyl(unit, 0xe9b33d, 0.26, 0.889, s * 0.966, 0.197, 0.04, 0.193, 6), 0xffcb45).rotation.x =
      Math.PI / 2
    const head = glow(unit, 0xffe898, 2.1, 0.86, s * 0.62, 1.6, 1.62, 0.84)
    head.material.opacity = 0.8
  }
  box(unit, 0x202135, 0, 2.05, 0, 0.52, 0.14, 1.64)
  const bars = [-1, 1].map((s) => {
    const c = s === -1 ? 0xff3956 : 0x4086ff
    strip(unit, c, 0, 2.17, s * 0.4, 0.44, 0.15, 0.76)
    return [glow(unit, c, 0, 2.29, s * 0.4, 4.65, 4.65), light(unit, c, 0, 2.7, s * 0.56, 20, 11)]
  })
  batch(unit)
  const officers = [deputy(squad), deputy(squad)]
  const clamp = (t) => Math.max(0, Math.min(1, t))
  return (t, time, reduce) => {
    squad.visible = time >= 0
    if (!squad.visible) return
    const drive = 1 - (1 - clamp(time / 3.6)) ** 2
    unit.position.set(27 - 24.9 * drive, 0, 8.55)
    for (const [i, [flare, l]] of bars.entries()) {
      const k = reduce ? 0.45 : 0.47 + 0.4 * Math.sin(t * 4.1 + i * Math.PI)
      flare.material.opacity = k
      l.intensity = 10 + k * 68
    }
    officers.forEach((a, i) => {
      const u = clamp((time - 3.15 - i * 0.39) / 3)
      a.root.visible = u > 0
      a.root.position.set((i ? 3.52 : 0.82) - (i ? 1.53 : 1.6) * u, 0, 7.15 - (i ? 5.91 : 7.08) * u)
      a.root.rotation.y = Math.PI + 0.4 * i - (i ? 0 : 0.29 * T.MathUtils.smoothstep(u, 0.78, 1))
      a.walk(t * 8.2, u > 0 && u < 1 ? 1 : 0, t)
    })
    return officers
  }
}
