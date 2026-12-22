import {
  node,
  rod,
  box,
  cyl,
  lump,
  tau,
  pick,
  random,
  triangle,
  shadow,
  batch,
  obstacle,
  sign,
} from './craft.js'
import { car, palm, hedge, lamp, bench, fire } from './street.js'

const cream = 0xffe6b6,
  jade = 0x19777a,
  orange = 0xec5733,
  iron = 0x304354,
  glass = 0x28506a
function air(g, x, y, z) {
  box(g, 0x968b83, x, y + 0.34, z, 1.84, 0.68, 1.27)
  box(g, 0xd3d2bd, x, y + 0.657, z, 1.97, 0.12, 1.39)
  cyl(g, iron, x, y + 0.742, z, 0.49, 0.07, 0.49, 14)
  for (let i = -3; i <= 3; i++) box(g, 0x8a9899, x + i * 0.122, y + 0.8, z, 0.04, 0.043, 0.7)
  for (let i = 0; i < 5; i++) box(g, iron, x, y + 0.184 + i * 0.073, z + 0.64, 1.32, 0.024, 0.024)
}
function shell(g, w, h, d, c, trim) {
  g.userData.height = h + 0.4
  const z = 0.45 - d / 2
  box(g, c, 0, h / 2, z, w, h, d)
  box(g, trim, 0, 0.32, z, w + 0.07, 0.64, d + 0.1)
  box(g, trim, 0, h - 0.15, z, w + 0.36, 0.39, d + 0.36)
  box(g, 0xd3b89c, 0, h + 0.056, z, w - 0.15, 0.18, d - 0.15)
  for (const s of [-1, 1]) {
    box(g, cream, (s * w) / 2, h + 0.21, z, 0.19, 0.34, d + 0.155)
    box(g, cream, 0, h + 0.21, z + (s * d) / 2, w + 0.18, 0.34, 0.193)
    for (let j = 0; j < Math.floor(d / 2.6); j++) {
      box(g, iron, s * (w / 2 + 0.022), h * 0.48, -1.4 - j * 2.6, 0.071, 1.74, 1.63)
      box(g, 0x548794, s * (w / 2 + 0.075), h * 0.48 + 0.075, -1.4 - j * 2.6, 0.035, 1.42, 1.4)
      box(g, c, s * (w / 2 + 0.1), h * 0.48, -1.4 - j * 2.6, 0.056, 1.56, 0.067)
    }
  }
  air(g, w * 0.27, h + 0.15, -d * 0.55)
  air(g, -w * 0.22, h + 0.15, -d * 0.74)
  box(g, 0xa39180, 0, h + 0.15, -d * 0.6, w / 2, 0.12, 0.16)
  cyl(g, iron, -w * 0.34, h + 0.523, -2, 0.187, 1, 0.19)
  cyl(g, cream, -w * 0.34, h + 1, -2, 0.27, 0.203, 0.26)
}
function windowBay(g, x, y, w, h, z = 0.54) {
  box(g, iron, x, y, z, w + 0.165, h + 0.178, 0.13)
  box(g, glass, x, y, z + 0.086, w, h, 0.05)
  box(g, 0x5c90a0, x, y + 0.211 * h, z + 0.119, w * 0.97, h * 0.47, 0.02)
  box(g, 0x97bdba, x, y + 0.4 * h, z + 0.135, w * 0.98, h * 0.046, 0.014)
  box(g, cream, x, y, z + 0.137, 0.072, h, 0.069)
  box(g, cream, x, y - h / 2 - 0.103, z + 0.11, w + 0.32, 0.117, 0.361)
}
function awning(g, x, y, z, len, c, d = 1.27) {
  const n = Math.round(len / 0.452)
  for (let i = 0; i < n; i++) {
    const x1 = x - len / 2 + ((i + 0.5) * len) / n
    box(g, i % 2 ? cream : c, x1, y, z + d * 0.44, len / n, 0.153, d).rotation.x = 0.255
    box(g, i % 2 ? cream : c, x1, y - d * 0.15 - 0.139, z + d * 0.91, len / n, 0.325, 0.12)
  }
}
function board(g, label, w, y, c, ink = '#fff2c8', h = 0.97, z = 0.84) {
  box(g, 0x293849, 0, y, z - 0.08, w + 0.29, h + 0.29, 0.3)
  box(g, cream, 0, y, z + 0.07, w + 0.17, h + 0.16, 0.069)
  sign(g, label, 0, y, z + 0.112, w, h, c, ink, 0, true)
}
function door(g, x, z = 0.585) {
  box(g, iron, x, 1.424, z, 1.68, 2.85, 0.203)
  box(g, 0x497382, x, 1.52, z + 0.108, 1.34, 2.412, 0.05)
  box(g, 0x94c9c3, x, 2.41, z + 0.142, 1.3, 0.275, 0.03)
  box(g, cream, x - 0.526, 1.25, z + 0.2, 0.068, 0.62, 0.106)
  box(g, 0x60656a, x, 0.032, z + 0.57, 1.78, 0.06, 1)
}
function garage(g, motion, p) {
  const diesel = p.ids.includes('19SMSC01214')
  const otherShop = p.ids.includes('20SMSC00800')
  const wall = diesel ? 0xffd99c : otherShop ? 0xcfdb8a : 0xa7d5dd
  // Recessed service bays, with a raised shutter over the working lift.
  box(g, wall, 0, 2.58, -6.3, 14.25, 5.16, 2.47)
  for (const x of [-7, -2, 3, 7]) {
    box(g, wall, x, 2.6, -2.33, 0.392, 5.2, 5.68)
    box(g, jade, x, 0.63, -2.33, 0.399, 1.26, 5.75)
    box(g, orange, x, 1.33, 0.54, 0.408, 0.19, 0.089)
  }
  box(g, wall, 5, 2.2, -2.34, 4, 4.4, 5.62)
  box(g, jade, 5, 0.61, 0.493, 4, 1.22, 0.11)
  box(g, 0x233747, 0, 2, -5.01, 14, 4, 0.28)
  box(g, 0x99928c, -2, 0.069, -2.17, 10, 0.14, 6.32)
  for (const x of [-4.5, 0.5]) {
    box(g, iron, x, 3.97, 0.47, 4.91, 0.44, 0.32)
    for (const s of [-1, 1]) box(g, 0x263748, x + s * 2.19, 1.91, 0.43, 0.2, 3.91, 0.21)
    for (let j = 0; j < (x > 0 ? 14 : 2); j++) {
      box(g, j % 2 ? 0x538e96 : 0x669ca2, x, 3.683 - j * 0.27, 0.486, 4.28, 0.256, 0.161)
      box(g, 0x355369, x, 3.544 - j * 0.27, 0.47, 4.31, 0.04, 0.193)
    }
    for (const s of [-1, 1]) box(g, 0xffe9a0, x + s * 1.06, 4.043, 0.664, 1.33, 0.117, 0.1)
  }
  for (let j = 0; j < 4; j++) box(g, glass, -1.063 + j * 1.039, 2.471, 0.588, 0.8, 0.46, 0.14)
  box(g, iron, 0, 4.51, 0.5, 14.41, 0.89, 0.36)
  box(g, orange, 0, 4.902, 0.696, 14.57, 0.22, 0.08)
  box(g, cream, 0, 5.07, -3.373, 14.87, 0.32, 8.462)
  box(g, jade, 0, 5.29, -3.373, 14.875, 0.195, 8.468)
  for (let j = 0; j < 24; j++) box(g, 0x669192, j * 0.613 - 7, 5.411, -3.373, 0.046, 0.075, 8.246)
  air(g, 4.61, 5.41, -4.5)
  air(g, -4.61, 5.41, -5.1)
  for (const x of [-4, 4]) box(g, iron, x, 5.95, -0.177, 0.18, 2.51, 0.17)
  board(
    g,
    p.sign,
    13.35,
    6.42,
    diesel ? '#c63724' : otherShop ? '#296443' : '#224877',
    '#fff3c9',
    1.54,
    0.022,
  )
  sign(
    g,
    diesel || otherShop ? 'D I E S E L    •    R E P A I R' : 'A U T O    •    S E R V I C E',
    0,
    4.48,
    0.707,
    8.86,
    0.68,
    '#213848',
    '#ffdc89',
  )
  for (const x of [-6.22, -2.78]) {
    box(g, 0x1c75a4, x, 1.77, -1.63, 0.256, 3.4, 0.37)
    box(g, 0xffae2e, x, 1.31, -1.63, 0.299, 0.39, 0.42)
  }
  door(g, 4.15)
  windowBay(g, 6.011, 1.964, 1.352, 1.329)
  awning(g, 5, 3.397, 0.6, 3.85, orange)
  sign(g, 'OPEN', 6, 1.876, 0.779, 1.115, 0.53, '#162b38', '#ff7941')
  for (let i = 0; i < 4; i++) {
    cyl(g, 0x26313a, 2.59, 0.217 + i * 0.389, 1.279, 0.57, 0.353, 0.57, 16)
    cyl(g, 0x3f424e, 2.59, 0.184 + i * 0.389, 1.279, 0.586, 0.076, 0.586, 16)
  }
  cyl(g, 0x141e2e, 2.59, 1.57, 1.279, 0.312, 0.049)
  box(g, 0xc63b2a, -1.937, 0.63, 1.03, 1.14, 1.26, 0.678)
  for (let i = 0; i < 5; i++) box(g, 0xffbf70, -1.937, 0.33 + i * 0.21, 1.38, 0.96, 0.037, 0.061)
  for (const x of [-6.733, -2.69, 3.36, 6.85]) {
    cyl(g, 0xffae25, x, 0.52, 1.205, 0.092, 1.04)
    cyl(g, 0x394256, x, 0.809, 1.205, 0.105, 0.159)
  }
  const lift = node(g)
  car(
    lift,
    -4.5,
    -1.93,
    -Math.PI / 2,
    p.ids.includes('16IWSC00404') ? 0x21b6a5 : 0xffb72f,
    'sedan',
    0.574,
  )
  box(lift, 0x435769, -4.5, 0.43, -1.78, 2.12, 0.33, 4.54)
  batch(lift)
  lift.traverse((o) => {
    o.castShadow = false
  })
  motion.push((t) => {
    lift.position.y = 0.201 + 0.197 * Math.sin(t * 0.92)
  })
}
function diner(g) {
  shell(g, 13, 4.21, 7.6, 0xff9b6e, 0xd94535)
  for (const s of [-1, 1]) {
    windowBay(g, s * 3.69, 1.822, 4.321, 1.96)
    awning(g, s * 3.69, 3.189, 0.6, 5.013, orange)
    for (let j = 0; j < 2; j++) {
      const x = s * (3 + j * 2.98)
      cyl(g, cream, x, 0.88, 2.872, 0.823, 0.106, 0.826, 16)
      cyl(g, iron, x, 0.4, 2.872, 0.104, 0.81)
      cyl(g, iron, x, 1.85, 2.872, 0.041, 2.29)
      cyl(g, j % 2 ? 0xe75339 : 0x36aca2, x, 3, 2.872, 1.57, 0.57, 0.14, 10)
      for (const dir of [-1, 1]) cyl(g, jade, x + dir * 1.03, 0.363, 2.872, 0.34, 0.737, 0.32)
    }
  }
  door(g, 0)
  board(g, 'KITCHEN IN THE DESERT', 12.3, 4.62, '#176d69', '#fff1bc', 1.294)
  for (let j = 0; j < 15; j++) lump(g, 0xffd164, (j - 7) * 0.837, 3.883, 1.056, 0.075)
}
function pillars(g, label) {
  shell(g, 13.6, 6.6, 7.4, 0xeda872, 0xb87758)
  door(g, 0)
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const x = (1.643 + 2 * j) * s
      windowBay(g, x, 2.45, 1.38, 3.68)
      cyl(g, cream, x, 2.947, 1.311, 0.248, 5.365, 0.226)
      box(g, 0xfdeaca, x, 5.357, 1.311, 0.71, 0.35, 0.72)
      box(g, 0xfedab0, x, 0.59, 1.311, 0.654, 0.551, 0.718)
    }
  for (let i = 0; i < 3; i++) box(g, 0xedc896, 0, 0.066 + i * 0.142, 1.7 - i * 0.36, 13.6, 0.138, 2.177)
  box(g, cream, 0, 6, 1, 14.2, 1.04, 1.819)
  board(g, label, 10.76, 6, '#334c5b', '#ffeab1', 0.965, 1.915)
  for (const j of [-1, 1])
    box(g, 0xc4744e, j * 3.45, 7.46, 0.72, 7.34, 0.257, 2.66).rotation.z = -j * 0.254
  triangle(g, cream, [
    [-7, 6.479, 1.96],
    [7, 6.479, 1.96],
    [0, 8.29, 1.96],
  ])
  cyl(g, 0xe49b35, 0, 7.145, 2.067, 0.448, 0.15, 0.448, 10).rotation.x = Math.PI / 2
}
function speaker(g, x, z) {
  box(g, 0x242338, x, 1.53, z, 1.66, 3.06, 1.14)
  for (const y of [0.842, 2.3]) {
    cyl(g, 0x795595, x, y, z + 0.581, 0.67, 0.076, 0.67, 16).rotation.x = Math.PI / 2
    cyl(g, 0x241e35, x, y, z + 0.641, 0.584, 0.123, 0.32, 16).rotation.x = Math.PI / 2
    cyl(g, 0xcc795b, x, y, z + 0.712, 0.172, 0.126, 0.172, 12).rotation.x = Math.PI / 2
  }
}
function marina(g, p) {
  shell(g, 10.58, 3.51, 6.3, 0x66b7be, 0x135376)
  door(g, 0)
  windowBay(g, 3.19, 1.8, 3.07, 1.7)
  windowBay(g, -3.19, 1.8, 3.07, 1.7)
  board(g, p.sign, 11.55, 3.61, '#125679', '#ffecbc', 1.04, 1.19)
  for (const i of [-1, 1]) {
    box(g, 0xc35b34, i * 2.722, 4.215, -2.705, 6, 0.198, 7.452).rotation.z = -i * 0.29
    cyl(g, 0xe65638, i * 4.887, 1.983, 0.755, 0.536, 0.207, 0.536, 16).rotation.x = Math.PI / 2
    cyl(g, 0xf5e7bd, i * 4.887, 1.983, 0.873, 0.313, 0.214, 0.313, 16).rotation.x = Math.PI / 2
  }
}
export function boat(g, x, z, a = 0, sail = false) {
  const b = node(g, x, 0, z, a)
  box(b, 0x185282, 0, 0.375, 0, 4.78, 0.65, 2.13)
  box(b, cream, 0, 0.786, 0, 5.024, 0.484, 2.368)
  box(b, 0xe25832, 0, 0.606, 0, 5.043, 0.118, 2.408)
  for (const d of [-1, 1]) {
    triangle(b, cream, [
      [2.51, 1.031, d * 1.184],
      [4.025, 1.23, 0],
      [2.51, 0.141, d * 0.954],
    ])
    triangle(b, 0x306184, [
      [4.025, 1.23, 0],
      [2.51, 0.141, d * 0.954],
      [3.548, 0.137, 0],
    ])
  }
  triangle(b, cream, [
    [2.51, 1.031, -1.184],
    [2.51, 1.031, 1.184],
    [4.025, 1.23, 0],
  ])
  box(b, iron, -2.681, 1.02, 0, 0.54, 0.992, 0.77)
  box(b, 0x4287a3, 0.695, 1.377, 0, 1.63, 0.84, 1.81)
  box(b, cream, 0.665, 1.922, 0, 1.86, 0.22, 2.04)
  if (sail) {
    cyl(b, cream, 0, 3.5, 0, 0.075, 7)
    triangle(b, 0xffedd4, [
      [0.084, 6.905, 0],
      [3.302, 2.012, 0],
      [0.112, 2.012, 0],
    ])
    triangle(b, 0xf58b54, [
      [-0.155, 6.38, 0],
      [-2.409, 2.1, 0],
      [-0.15, 2.1, 0],
    ])
  }
  return b
}
export function houses(g, p) {
  for (let i = -1; i <= 1; i++) {
    const f = node(g, i * 5.349, 0, -0.44),
      h = p.key === 'houses' ? 4 : 6.9
    shell(f, 4.927, h, 6.344, [0xf0b37f, 0x86c8ad, 0xffdf9e][i + 1], 0xd77956)
    for (const d of [-1, 1])
      box(f, 0xbd5739, d * 1.306, h + 0.844, -2.798, 3.029, 0.193, 7.52).rotation.z = -d * 0.38
    triangle(f, 0xffdda7, [
      [-2.63, h + 0.239, 0.868],
      [2.63, h + 0.239, 0.868],
      [0, h + 1.29, 0.868],
    ])
    door(f, -1.269)
    windowBay(f, 0.964, 1.825, 1.823, 1.499)
    if (h > 5) {
      windowBay(f, 0.02, 4.931, 3.349, 1.671)
      awning(f, 0, 6.048, 0.621, 4.075, 0xdb5433)
    }
  }
}
function fountain(g) {
  cyl(g, cream, 0, 0.363, -3.33, 3.14, 0.782, 3.15, 18)
  cyl(g, 0x51cde1, 0, 0.806, -3.33, 2.872, 0.137, 2.87, 18)
  cyl(g, cream, 0, 1.477, -3.33, 0.68, 1.482, 0.26)
  cyl(g, 0xffce96, 0, 2.198, -3.33, 1.359, 0.603, 1.854)
  cyl(g, 0x51cde1, 0, 2.513, -3.33, 1.76, 0.116, 1.76, 18)
  for (let j = 0; j < 9; j++) {
    const x = Math.cos((j * tau) / 9),
      z = Math.sin((j * tau) / 9)
    rod(
      g,
      0x96e8ee,
      [x * 1.69, 2.553, z * 1.69 - 3.33],
      [x * 2.13, 0.86, z * 2.13 - 3.33],
      0.092,
      0.171,
    )
  }
}
function shop(g, p, motion) {
  const [color, rim, h] = {
    station: [0x96afc8, 0x2f567f, 6],
    cars: p.ids.includes('98V23808')
      ? [0xf3dfce, 0xb02e32, 4.71]
      : p.ids.includes('25VECV02259')
        ? [0x93bed2, 0x305d77, 4.24]
        : [0xffba3c, 0xb56032, 4.26],
    club: p.name.endsWith('LLC') ? [0x44787c, 0x22506d, 6.424] : [0x544b73, 0xb63774, 6.424],
    solar: [0x9bcc9b, 0x27684b, 4.56],
    market: [0xe58d61, 0x1b7568, 4.18],
    office: [0x8eb8c3, 0x37526b, 8.15],
    library: [0xffc079, 0x935278, 4.8],
  }[p.key]
  const c = '#' + rim.toString(16).padStart(6, '0')
  shell(g, 13, h, 7.22, color, rim)
  door(g, 0)
  for (const s of [-1, 1])
    for (let j = 0; j < 2; j++) {
      windowBay(g, s * (2.6 + 2.55 * j), 1.781, 2.038, 1.83)
      if (h >= 6) windowBay(g, s * (2.6 + 2.55 * j), 4.262, 2.038, 1.416)
      if (h > 8) windowBay(g, s * (2.6 + 2.55 * j), 6.496, 2.038, 1.416)
    }
  board(g, p.sign, 12.42, h - 0.033, c, '#fff3ca', 1.26)
  if (p.key === 'club') {
    for (const s of [-1, 1]) {
      speaker(g, 4.9 * s, 1.576)
      for (let j = 0; j < 10; j++) {
        const h = 0.4 + random() * 1.39
        const meter = node(g, s * (1.273 + j * 0.247), 1.13, 0.739)
        box(meter, pick([0xffb433, 0x54f2bc, 0xff6481]), 0, h / 2, 0, 0.151, h, 0.18)
        batch(meter)
        meter.traverse((o) => {
          o.castShadow = false
        })
        motion.push((t) => {
          meter.scale.y = 0.68 + 0.27 * Math.sin(6 * t + j * 0.744) + 0.08 * Math.cos(9 * t + s * j)
        })
      }
    }
    cyl(g, 0x272336, 0, 7.7, -1.44, 1.94, 0.357, 1.94, 30).rotation.x = Math.PI / 2
    cyl(g, 0xffb321, 0, 7.7, -1.18, 0.63, 0.357, 0.63, 30).rotation.x = Math.PI / 2
  } else if (p.key === 'solar') {
    for (let k = -1; k <= 1; k++) {
      const f = node(g, k * 3.63, 5.66, -3.166)
      f.rotation.x = 0.33
      box(f, cream, 0, 0, 0, 3.57, 0.18, 5.2)
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j < 5; j++) box(f, 0x235080, i * 1.155, 0.104, j - 2, 1.1, 0.06, 0.95)
    }
  } else awning(g, 0, 3.193, 0.61, 12.69, rim)
}
export function makeLot(world, p, obstacles, motion) {
  const { x, z, key } = p,
    lot = node(world, x, 0, z),
    b = node(lot)
  const add = (dx, dz, w, d) => obstacle(obstacles, x + dx, z + dz, w, d)
  if (key === 'park') {
    box(b, 0xa7bf66, 0, 0.023, -3, 16, 0.055, 8.95)
    fountain(b)
    for (const side of [-1, 1]) box(b, 0x955128, side * 4.1, 1.36, 1.165, 0.128, 2.74, 0.128)
    board(b, p.sign, 9.07, 2.62, '#235045', '#fff2b5', 1.023, 1.19)
    add(0, -3.3, 6.4, 6.4)
    for (const s of [-1, 1]) {
      bench(b, s * 4.72, -3.128, -s * 1.571)
      add(s * 4.72, -3.128, 0.88, 2.6)
      palm(b, s * 5.93, -5.59, 6.15)
      add(s * 5.93, -5.59, 0.66, 0.66)
    }
  } else {
    if (key === 'garage') garage(b, motion, p)
    else if (key === 'diner') diner(b)
    else if (key === 'courthouse' || key === 'title') pillars(b, p.sign)
    else if (key === 'marina') marina(b, p)
    else if (key === 'houses' || key === 'apartments' || key === 'plaza') {
      houses(b, p)
      board(b, p.sign, 11.57, key === 'houses' ? 3.54 : 4.89, '#19585b', '#ffedb4', 1.025, 1.04)
    } else shop(b, p, motion)
    add(
      0,
      -3.52,
      ['houses', 'apartments', 'plaza'].includes(key) ? 15.7 : key === 'marina' ? 11 : 14.42,
      8.37,
    )
    shadow(b, 0, -2.389, 21, 13, 0.44)
  }
  batch(b)
  if (key === 'marina') {
    boat(lot, -4.791, 3.485, -0.095)
    add(-3.742, 3.738, 6.472, 2.8)
    for (const s of [-1, 1])
      cyl(lot, iron, -4, 0.397, 3.738 + s * 1.188, 0.41, 0.255).rotation.x = Math.PI / 2
  } else if (['cars', 'garage', 'office', 'station', 'solar', 'market', 'club'].includes(key)) {
    const truck = key === 'garage' || key === 'cars'
    car(
      lot,
      -4.741,
      3.799,
      0.13,
      truck
        ? p.ids.includes('16IWSC00404')
          ? 0x248cab
          : 0xd83725
        : pick([0xffbc37, 0xffedd9, 0x2fa8b0]),
      truck ? 'truck' : 'sedan',
    )
    add(-4.741, 3.799, 4.8, 2.39)
    for (let j = 0; j < 2; j++) box(lot, 0xfff1cf, -4.78, 0.028, 2.244 + j * 3.038, 5.983, 0.024, 0.077)
    if (key === 'cars') {
      car(lot, 4.71, 3.49, -0.52, 0x3287c8)
      add(4.71, 3.49, 4.61, 3.55)
    }
    if (key === 'garage') {
      add(2.534, 1.19, 1.11, 1.09)
      for (const [xx, zz] of [
        [2.25, 3.26],
        [3.33, 2.896],
        [6.165, 1.902],
      ]) {
        box(lot, iron, xx, 0.064, zz, 0.521, 0.12, 0.526)
        cyl(lot, 0xff5821, xx, 0.482, zz, 0.237, 0.829, 0.051, 8)
        cyl(lot, cream, xx, 0.54, zz, 0.146, 0.152, 0.119, 8)
      }
    }
  } else if (key === 'diner') {
    for (const s of [-1, 1]) add(s * 4.44, 2.98, 5.68, 1.845)
  } else {
    bench(lot, -4.644, 3.202)
    add(-4.644, 3.202, 2.632, 0.71)
    hedge(lot, 4.896, 2.382, 3.673)
    add(4.896, 2.382, 3.7, 1.02)
  }
  if (key === 'club') {
    for (const s of [-1, 1]) add(s * 4.9, 1.6, 1.8, 1.34)
  }
  if (key === 'title' || key === 'courthouse') add(0, 1.587, 14, 2.507)
  for (const s of [-1, 1]) {
    const dx = s * 8.174,
      dz = s > 0 ? 2.88 : -1.09
    palm(lot, dx, dz, (key === 'cars' && s > 0 ? 8.6 : 5.4) + random() * 2.96)
    add(dx, dz, 0.56, 0.56)
    cyl(lot, 0xbb9b72, dx, 0.046, dz, 0.737, 0.103, 0.748, 12)
    const pos = key === 'garage' ? s * 7.14 : s * 6.451
    if (s < 0 && p.i % 2 === 0) {
      lamp(lot, pos, 6.687)
      add(pos, 6.687, 0.22, 0.22)
    } else if (s > 0 && p.i % 2 === 1) {
      fire(lot, pos, 6.421)
      add(pos, 6.421, 0.283, 0.283)
    }
    if (s === 1 && key !== 'diner' && key !== 'cars') {
      box(lot, 0xe8bb94, 5.367, 0.248, 4.806, 3.128, 0.47, 1.24)
      hedge(lot, 5.363, 4.806, 2.98, 0.933)
      add(5.367, 4.806, 3.126, 1.243)
    }
  }
  // The front entry stays clear for the player and the story marker.
  batch(lot)
  const height =
    { houses: 5.6, apartments: 8.52, plaza: 8.52, garage: 6.1, marina: 5.1 }[key] ?? b.userData.height
  return { lot, b, height, building: key !== 'park' }
}
