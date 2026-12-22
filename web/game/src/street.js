import { node, rod, box, cyl, lump, tau, pick, random, triangle, shadow, batch } from './craft.js'
const charcoal = 0x283045,
  chrome = 0xc6d0c9
// Local +X points to the hood. Passenger cabs taper toward the roof.
export function car(g, x, z, angle, c, kind = 'sedan', lift = 0) {
  const a = node(g, x, lift, z, angle),
    truck = kind === 'truck',
    van = kind === 'van'
  const len = truck ? 4.55 : 4.12
  shadow(a, 0, 0, 6.4, 3.65, 0.62, 0.014)
  box(a, charcoal, 0, 0.47, 0, len - 0.16, 0.4, 1.8)
  box(a, c, 0, 0.8, 0, len, 0.68, 1.84)
  box(a, c, 0.02, 1.14, 0, len - 0.22, 0.12, 1.78)
  const cabin = truck ? 0.4 : van ? -0.38 : -0.19,
    size = truck ? 1.94 : van ? 3.1 : 2.45
  box(a, 0x284358, cabin, 1.49, 0, size, 0.74, 1.7)
  box(a, van ? 0xf3e8ce : c, cabin, 1.91, 0, size - 0.16, 0.15, 1.77)
  for (const s of [-1, 1]) {
    box(a, c, cabin - 0.07, 1.49, s * 0.865, 0.105, 0.76, 0.06)
    for (const side of [-1, 1]) {
      box(a, c, cabin + side * (size / 2 - 0.04), 1.5, s * 0.845, 0.11, 0.77, 0.09)
      const wx = (truck ? 1.44 : 1.28) * side
      cyl(a, 0x262434, wx, 0.46, s * 0.93, 0.465, 0.28, 0.465, 16).rotation.x = Math.PI / 2
      cyl(a, 0x949ba1, wx, 0.46, s * 1.081, 0.265, 0.032, 0.265, 10).rotation.x = Math.PI / 2
      cyl(a, 0x364453, wx, 0.46, s * 1.1, 0.14, 0.04, 0.14, 8).rotation.x = Math.PI / 2
      box(a, chrome, cabin + side * 0.34, 1.025, s * 0.93, 0.22, 0.055, 0.04)
    }
    box(a, 0x6a94a1, cabin + 0.33, 1.49, s * 0.858, 0.45, 0.48, 0.018)
    box(a, 0x1b3143, cabin + size / 2 - 0.13, 1.34, s * 0.995, 0.16, 0.18, 0.31)
    box(a, chrome, 0, 0.56, s * 0.923, len, 0.075, 0.055)
    box(a, 0xffedab, len / 2 + 0.015, 0.87, s * 0.635, 0.055, 0.28, 0.42)
    box(a, 0xeb4135, -len / 2 - 0.025, 0.88, s * 0.67, 0.055, 0.25, 0.39)
    box(a, chrome, (s * len) / 2, 0.54, 0, 0.14, 0.17, 1.96)
    box(a, 0xf1e7b3, s * (len / 2 + 0.04), 0.73, 0, 0.05, 0.19, 0.47)
  }
  box(a, 0x233242, len / 2 + 0.029, 0.9, 0, 0.05, 0.35, 0.83)
  for (let i = 0; i < 3; i++) box(a, chrome, len / 2 + 0.06, 0.81 + i * 0.098, 0, 0.03, 0.035, 0.8)
  if (truck) {
    box(a, 0x32343d, -1.36, 1.215, 0, 1.54, 0.12, 1.45)
    for (let j = -3; j <= 3; j++) box(a, 0x51515a, -1.36, 1.29, j * 0.19, 1.45, 0.05, 0.06)
    for (const s of [-1, 1]) box(a, c, -1.36, 1.29, s * 0.81, 1.8, 0.22, 0.22)
    box(a, c, -2.17, 1.29, 0, 0.15, 0.22, 1.65)
  }
  if (van) box(a, c, -1.14, 1.55, 0, 1.72, 0.8, 1.82)
  return a
}
export function person(g, x, z, main = false, costume = {}) {
  const root = node(g, x, 0, z),
    rig = node(root)
  const skin = costume.skin ?? (main ? 0xd79061 : pick([0x905335, 0xe7aa7b, 0xab633e, 0xd78a58])),
    hair = 0x302737
  const top =
    costume.shirt ??
    (main ? 0x14998e : pick([0xe75642, 0xecd89f, 0x657bc2, 0x64c696, 0xffb92d, 0x835673]))
  shadow(root, 0, 0, 1.8, 1.3, 0.7, 0.045)
  const torso = node(rig, 0, 0.88)
  box(torso, 0x283452, 0, -0.04, 0, 0.53, 0.24, 0.37)
  box(torso, top, 0, 0.36, 0, 0.64, 0.72, 0.415)
  box(torso, 0xfff0c8, 0, 0.045, 0, 0.66, 0.079, 0.426)
  box(torso, skin, 0, 0.76, 0, 0.29, 0.25, 0.29)
  box(torso, skin, 0, 1, 0, 0.55, 0.53, 0.51)
  box(torso, hair, 0, 1.24, -0.05, 0.59, 0.19, 0.51)
  box(torso, hair, 0, 1.07, -0.23, 0.56, 0.33, 0.13)
  box(torso, skin, 0, 0.96, 0.273, 0.093, 0.095, 0.1)
  const limbs = []
  for (const s of [-1, 1]) {
    box(torso, hair, s * 0.257, 1.1, -0.008, 0.071, 0.25, 0.28)
    box(torso, skin, s * 0.293, 1, 0.027, 0.087, 0.135, 0.12)
    box(torso, 0x232332, s * 0.127, 1.058, 0.265, 0.055, 0.067, 0.03)
    const leg = node(rig, s * 0.154, 0.84, 0)
    box(leg, 0x344568, 0, -0.345, 0, 0.256, 0.73, 0.311)
    box(leg, 0x24324b, 0, -0.617, 0, 0.274, 0.125, 0.34)
    box(leg, main ? 0xda493a : 0x362e43, 0, -0.717, 0.056, 0.288, 0.162, 0.46)
    box(leg, 0xffefd2, 0, -0.793, 0.056, 0.295, 0.081, 0.47)
    const arm = node(torso, 0.391 * s, 0.596, 0)
    box(arm, top, 0, -0.078, 0, 0.22, 0.334, 0.361)
    box(arm, skin, 0, -0.412, 0, 0.18, 0.425, 0.238)
    box(arm, skin, 0, -0.612, 0.021, 0.207, 0.191, 0.253)
    if (main) {
      box(arm, 0xffc034, 0, -0.203, 0, 0.232, 0.074, 0.365)
      box(arm, 0x193749, 0, -0.507, 0, 0.206, 0.084, 0.275)
    }
    limbs.push({ leg, arm, s })
    batch(leg)
    batch(arm)
  }
  if (main) {
    // Red cap, sunglasses, gold jacket patches and a cross-body satchel.
    box(torso, 0xe64230, 0, 1.277, 0, 0.64, 0.212, 0.6)
    box(torso, 0xf65339, 0, 1.199, 0.308, 0.65, 0.081, 0.393)
    box(torso, 0xffdc78, 0, 1.295, 0.304, 0.166, 0.114, 0.025)
    box(torso, 0x1d2439, 0, 1.055, 0.278, 0.6, 0.123, 0.068)
    box(torso, 0x4d7380, -0.12, 1.07, 0.316, 0.14, 0.026, 0.018)
    box(torso, 0x533330, 0, 0.816, 0.214, 0.5, 0.167, 0.12)
    box(torso, 0xffc437, 0, 0.436, 0, 0.661, 0.146, 0.433)
    box(torso, 0x222941, 0.069, 0.369, 0, 0.106, 0.825, 0.45).rotation.z = -0.59
    box(torso, 0xaf5226, -0.126, 0.224, -0.285, 0.49, 0.306, 0.184)
    box(torso, 0xdd8137, -0.126, 0.283, -0.39, 0.504, 0.162, 0.055)
    box(torso, 0xffdb85, -0.126, 0.214, -0.43, 0.093, 0.103, 0.04)
  }
  costume.accessories?.(torso, skin, hair)
  batch(torso)
  batch(rig)
  root.scale.setScalar(main ? 1.18 : 0.86)
  return {
    root,
    rig,
    torso,
    limbs,
    walk(phase, weight, t) {
      rig.position.y = Math.abs(Math.sin(phase)) * 0.084 * weight
      torso.rotation.y = Math.sin(phase) * 0.075 * weight
      torso.position.y = 0.88 + Math.cos(t * 2.5) * 0.012
      for (const { leg, arm, s } of limbs) {
        leg.rotation.x = s * Math.sin(phase) * 0.69 * weight
        arm.rotation.x = -s * Math.sin(phase) * 0.58 * weight - 0.065
        arm.rotation.z = s * (0.095 + Math.sin(t * 2) * 0.014)
      }
    },
  }
}
export function palm(g, x, z, height = 6) {
  const a = node(g, x, 0, z, random() * tau),
    bend = (random() - 0.5) * 1.26
  for (let j = 0; j < 8; j++) {
    const t = j / 8,
      b = (j + 1) / 8
    rod(
      a,
      j % 2 ? 0x916347 : 0xad7952,
      [bend * t * t, height * t, 0],
      [bend * b * b, height * b, 0],
      0.23 - t * 0.09,
      0.191 - t * 0.09,
    )
  }
  for (let i = 0; i < 13; i++) {
    const f = node(a, bend, height - 0.15, 0, i * 2.39)
    const lower = i < 8
    const tone = pick(lower ? [0x227553, 0x3a9253, 0x278452] : [0x77b845, 0x8dbf45, 0x68b841])
    const len = lower ? 2.9 + random() * 0.8 : 2.15 + random() * 0.67
    const path = [
      [0, 0, 0.066],
      [0.27, lower ? 0.49 : 0.922, 0.31],
      [0.58, lower ? 0.37 : 1.24, 0.465],
      [0.85, lower ? -0.19 : 0.85, 0.274],
      [1, lower ? -1.1 : 0.28, 0],
    ]
    for (let j = 1; j < path.length; j++) {
      const [l, y, w] = path[j - 1],
        [nl, ny, nw] = path[j]
      for (const side of [-1, 1]) {
        const v = [l * len, y, 0],
          n = [nl * len, ny, 0],
          o = [l * len - 0.12, y - 0.23, w * side],
          no = [nl * len - 0.1, ny - 0.2, nw * side]
        triangle(f, tone, [v, n, o])
        triangle(f, tone, [n, no, o])
      }
      if (j === 2 || j === 3)
        for (const side of [-1, 1])
          triangle(f, tone, [
            [l * len, y - 0.06, 0],
            [l * len + 0.52, y - 0.31, side * 0.64],
            [l * len + 0.4, y - 0.125, 0],
          ])
    }
  }
  for (let i = 0; i < 4; i++)
    lump(
      a,
      0x855335,
      bend + random() * 0.49 - 0.25,
      height - 0.32,
      random() * 0.42 - 0.21,
      0.215,
      0.26,
      0.21,
    )
}
export function hedge(g, x, z, w = 1.4, h = 0.96) {
  box(g, 0x66893b, x, h * 0.45, z, w, h * 0.84, 0.93)
  for (let i = 0; i < w * 2; i++)
    lump(
      g,
      pick([0x80a947, 0x9bbc4f, 0x659642]),
      x - w / 2 + 0.19 + i / 2,
      h * 0.83,
      z + random() * 0.24 - 0.12,
      0.529,
      0.386,
      0.52,
      true,
    )
}
export function lamp(g, x, z, rot = 0) {
  const a = node(g, x, 0, z, rot),
    mat = 0x435566
  cyl(a, mat, 0, 0.35, 0, 0.209, 0.7, 0.17)
  cyl(a, mat, 0, 2.45, 0, 0.104, 4.9, 0.071)
  rod(a, mat, [0, 4.84, 0], [0, 5.53, 0.55], 0.081)
  rod(a, mat, [0, 5.53, 0.55], [0, 5.54, 1.93], 0.081)
  box(a, mat, 0, 5.5, 1.95, 0.42, 0.233, 0.89)
  box(a, 0xffefb0, 0, 5.36, 1.95, 0.36, 0.077, 0.77)
  box(a, 0xf4b544, 0, 1, 0, 0.22, 0.204, 0.22)
}
export function fire(g, x, z) {
  cyl(g, 0xe64a2e, x, 0.47, z, 0.202, 0.94)
  cyl(g, 0xff6337, x, 0.94, z, 0.254, 0.21, 0.118)
  cyl(g, 0xfabe63, x, 0.788, z, 0.216, 0.1)
  cyl(g, 0xc22b25, x, 0.585, z, 0.121, 0.66).rotation.z = Math.PI / 2
}
export function bench(g, x, z, a = 0) {
  const n = node(g, x, 0, z, a)
  for (let i = -1; i <= 1; i++) box(n, 0xad6739, 0, 0.52, i * 0.2, 2.5, 0.1, 0.17)
  for (let j = 0; j < 2; j++) box(n, 0xc58148, 0, 0.81 + j * 0.22, -0.28, 2.5, 0.184, 0.085)
  for (const i of [-1, 1]) {
    box(n, 0x344453, i * 0.92, 0.55, -0.27, 0.095, 1.1, 0.09)
    box(n, 0x344453, i * 0.92, 0.25, 0.23, 0.095, 0.5, 0.095)
    box(n, 0x344453, i * 0.92, 0.421, 0, 0.095, 0.117, 0.7)
  }
}
