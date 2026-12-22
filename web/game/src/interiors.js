import * as T from 'three'
import { node, box, cyl, rod, lump, sign, shadow, batch, obstacle } from './craft.js'
import { streets } from './navigation.js'
import { car, person, bench } from './street.js'
import { boat } from './blocks.js'
import { places } from './places.js'

const wood = 0xab5b32,
  dark = 0x253444,
  brass = 0xefad46,
  cream = 0xffedc5,
  paper = 0xfffbef,
  teal = 0x207873,
  red = 0xc64632
const colors = [
  0x599293, 0x688f64, 0xd66a3d, 0x477d95, 0xb58543, 0x2e8284, 0x664570, 0x53866c, 0x258099, 0xad7444,
  0x527286, 0x9d6341, 0xb27845, 0xad5967, 0x587487, 0x6c8757,
]
export const stations = [
  { x: -5.45, z: 1.23 },
  { x: 0, z: -1.02 },
  { x: 5.45, z: 1.23 },
]
export const stationFor = (n, total) => (total <= 1 ? 0 : Math.round((2 * n) / (total - 1)))
// Four-clue stories use both ends of the counter. They share the same
// animated prop but each page needs its own place to walk to.
const deskEnds = [
  { x: -1.7, z: -1.02 },
  { x: 1.7, z: -1.02 },
]
export const exitMarker = { x: 0, z: 3.74 }
export function clueMarker(n, total) {
  const station = stationFor(n, total)
  if (total === 4 && station === 1) return deskEnds[n - 1]
  return stations[station]
}
export function floorPlan() {
  const walls = []
  for (const s of [-1, 1]) obstacle(walls, s * 5.36, 4.91, 3.44, 1.214)
  obstacle(walls, 0, -6, 24, 8)
  obstacle(walls, 0, 9.1, 24, 8)
  for (const s of [-1, 1]) {
    obstacle(walls, 10.4 * s, 0, 5.1, 21)
    obstacle(walls, 5.5 * s, -1.7, 4.55, 3.65)
  }
  return streets(walls, 9, 7)
}
function plant(g, x, z) {
  shadow(g, x, z, 2.36, 1.5)
  cyl(g, 0xb04431, x, 0.53, z, 0.42, 0.97, 0.633)
  cyl(g, 0xd56640, x, 1, z, 0.696, 0.194)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    const leaf = lump(
      g,
      i % 2 === 0 ? 0x6d9a45 : 0x308055,
      x + 0.43 * Math.cos(a),
      1.58 + (i % 3) * 0.17,
      z + 0.43 * Math.sin(a),
      0.24,
      0.867,
      0.299,
    )
    leaf.rotation.z = -Math.cos(a) * 0.7
    leaf.rotation.x = Math.sin(a) * 0.7
  }
}
function files(g, x, z) {
  const b = node(g, x, 0, z)
  for (const s of [-1, 1]) {
    box(b, 0x445562, s * 0.675, 1.36, 0, 1.32, 2.7, 1.32)
    for (let j = 0; j < 4; j++) {
      box(b, 0x849899, s * 0.675, 0.36 + j * 0.661, 0.685, 1.244, 0.623, 0.062)
      box(b, cream, s * 0.675, 0.436 + j * 0.661, 0.724, 0.56, 0.18, 0.036)
      box(b, dark, s * 0.675, 0.262 + j * 0.661, 0.754, 0.46, 0.076, 0.102)
    }
    for (let i = 0; i < 5; i++)
      box(
        b,
        [brass, red, teal, cream, wood][i],
        s * 0.675 + (i - 2) * 0.195,
        3.039,
        0,
        0.173,
        0.674,
        0.764,
      )
  }
}
function desk(g, x, z, w = 3.31) {
  const b = node(g, x, 0, z)
  shadow(b, 0, 0.3, w + 2.31, 2.64, 0.48)
  box(b, wood, 0, 0.582, 0, w - 0.24, 1.151, 1.415)
  box(b, 0x713925, 0, 1.18, 0, w, 0.135, 1.57)
  box(b, 0xe6a763, 0, 1.285, 0, w, 0.11, 1.59)
  for (const s of [-1, 1]) box(b, brass, s * (w * 0.5 - 0.23), 0.64, 0.73, 0.085, 1.05, 0.05)
  box(b, 0x783a29, 0, 0.163, 0.74, w - 0.22, 0.185, 0.071)
  return b
}
function folder(b, x, z, open = false) {
  const g = node(b, x, 0, z, -0.17)
  box(g, brass, 0, 1.39, 0, 1.12, 0.105, 0.79)
  box(g, paper, 0.09, 1.456, 0, 0.76, 0.035, 0.675)
  for (let i = 0; i < 4; i++)
    box(g, dark, 0.072, 1.482, -0.19 + i * 0.109, 0.49 - (i % 2) * 0.17, 0.01, 0.029)
  if (!open) box(g, 0xd98c23, -0.323, 1.51, 0, 0.568, 0.035, 0.791)
}
function terminal(b, old) {
  const tone = old ? 0xe5d5ad : dark
  box(b, tone, -0.12, 1.48, -0.324, 1.38, 0.243, 0.742)
  box(b, tone, -0.12, 2.117, -0.328, 1.45, 1.124, old ? 0.822 : 0.178)
  box(b, 0x152b3e, -0.12, 2.135, old ? 0.101 : -0.212, 1.153, 0.811, 0.058)
  for (let i = 0; i < 5; i++)
    box(
      b,
      i === 0 ? brass : 0x55d8cb,
      -0.24 + (i % 2) * 0.1,
      2.416 - 0.144 * i,
      old ? 0.14 : -0.168,
      0.672 + 0.18 * (i % 2),
      0.046,
      0.026,
    )
  box(b, tone, -0.16, 1.402, 0.453, 1.365, 0.12, 0.431)
  for (let j = 0; j < 12; j++) box(b, 0x958b79, -0.754 + 0.11 * j, 1.473, 0.46, 0.071, 0.021, 0.298)
}
function clock(g, x, y, z) {
  for (const [r, c, d] of [
    [0.8, dark, 0],
    [0.683, cream, 0.06],
  ])
    cyl(g, c, x, y, z + d, r, 0.1, r, 32).rotation.x = 1.571
  for (let i = 0; i < 12; i++)
    box(
      g,
      dark,
      x + 0.57 * Math.cos((i * Math.PI) / 6),
      y + 0.57 * Math.sin((i * Math.PI) / 6),
      z + 0.129,
      0.053,
      0.068,
      0.038,
    )
  rod(g, dark, [x, y, z + 0.153], [x + 0.33, y + 0.31, z + 0.153], 0.038)
  rod(g, dark, [x, y, z + 0.157], [x - 0.253, y + 0.154, z + 0.157], 0.048)
}
function backdrop(g, site, label) {
  const color = colors[site]
  box(g, dark, 0, -0.49, -0.1, 17.8, 0.888, 11.8)
  box(g, brass, 0, -0.193, -0.1, 17.87, 0.127, 11.89)
  for (let i = -8; i <= 8; i++)
    for (let j = -5; j <= 5; j++) {
      const tile = [5, 4, 2].includes(site)
      box(
        g,
        tile ? ((i + j) % 2 === 0 ? 0xaaa6a1 : 0xdad5bc) : (i + j) % 3 === 0 ? 0xd39b60 : 0xe0ae76,
        i,
        -0.062,
        j,
        0.992,
        0.118,
        0.989,
      )
    }
  box(g, color, 0, 2.8, -5.56, 17.6, 5.66, 0.48)
  box(g, cream, 0, 5.61, -5.56, 17.86, 0.237, 0.593)
  box(g, wood, 0, 1, -5.248, 17.55, 2, 0.156)
  box(g, brass, 0, 2, -5.132, 17.52, 0.148, 0.22)
  for (const s of [-1, 1]) {
    box(g, color, s * 8.58, 1.93, -1.83, 0.3, 3.85, 7.36)
    box(g, cream, s * 8.58, 3.91, -1.83, 0.42, 0.162, 7.39)
    box(g, wood, s * 8.58, 0.431, 3.874, 0.3, 0.86, 4.21)
    box(g, brass, s * 8.58, 0.87, 3.874, 0.352, 0.103, 4.23)
    const x = s * 5.752
    box(g, dark, x, 3.74, -5.254, 3.23, 2.826, 0.186)
    box(g, 0x95d5d5, x, 3.74, -5.139, 2.98, 2.577, 0.085)
    for (let i = 0; i < 5; i++) box(g, cream, x, 4.987 - 0.165 * i, -5.017, 3.157, 0.088, 0.195)
    box(g, cream, x, 3.63, -5, 0.092, 2.46, 0.052)
    box(g, cream, x, 2.402, -5, 3.39, 0.133, 0.392)
    plant(g, s * 7.65, -4.06)
  }
  sign(
    g,
    label,
    0,
    4.431,
    -5.206,
    label.length > 17 ? 10.74 : 8.26,
    0.947,
    '#18364a',
    '#ffe392',
    0,
    true,
  )
  clock(g, 0, 3.022, -5.033)
  if (![5, 4, 2].includes(site)) {
    box(g, 0x993e35, 0, 0.016, 1.17, 5.16, 0.027, 7.28)
    box(g, brass, 0, 0.033, 1.17, 4.928, 0.022, 7.03)
    box(g, 0xb84434, 0, 0.047, 1.17, 4.77, 0.018, 6.876)
    for (const x of [-1.86, 1.86])
      for (let j = 0; j < 8; j++)
        box(g, brass, x, 0.065, -1.636 + j * 0.8, 0.21, 0.012, 0.21).rotation.y = 0.785
  }
  for (const s of [-1, 1]) {
    rod(g, brass, [s * 3.295, 5.711, -5.42], [s * 3.295, 5.71, -2.89], 0.036)
    rod(g, dark, [s * 3.295, 5.71, -2.89], [s * 3.295, 4.499, -2.89], 0.025)
    cyl(g, 0xffd183, s * 3.295, 4.246, -2.89, 0.64, 0.489, 0.182, 12)
    cyl(g, paper, s * 3.295, 3.996, -2.89, 0.519, 0.066)
  }
}
function exhibit(g, site, place) {
  const lift = node(g, -5.45, 0, -1.966)
  if (site === 4) {
    // A showroom platform is separate from the service bays in the garages.
    const truck = place.ids.includes('SCMB2600065')
    const color = truck ? 0xdc4936 : place.ids.includes('98V23808') ? 0x4283c7 : 0x588d75
    cyl(lift, 0x364b5e, 0, 0.132, 0, 2.67, 0.244, 2.67, 36)
    cyl(lift, 0xe1e8e5, 0, 0.263, 0, 2.58, 0.055, 2.58, 36)
    car(lift, 0, 0, 0.09, color, truck ? 'truck' : 'sedan', 0.295)
    files(g, 4.88, -4.093)
  } else if (site === 5) {
    for (const s of [-1, 1]) {
      box(g, 0xc64026, -5.45 + s * 2.29, 1.51, -2.107, 0.265, 3.03, 0.45)
      box(g, dark, -5.45 + s * 2.29, 0.058, -2.107, 0.631, 0.108, 0.87)
    }
    box(lift, 0x435769, 0, 0.258, 0, 4.838, 0.282, 2.07)
    car(lift, 0, 0, 0.025, place.ids.includes('16IWSC00404') ? 0x21b6a5 : 0xffad24, 'sedan', 0.4)
    for (let j = 0; j < 4; j++) cyl(g, 0x222735, 6.577, 0.23 + j * 0.46, -3.741, 0.676, 0.417)
    box(g, red, 4.493, 0.844, -3.921, 2.033, 1.68, 0.889)
    for (let j = 0; j < 5; j++) box(g, cream, 4.49, 0.34 + j * 0.27, -3.46, 1.573, 0.044, 0.08)
  } else if (site === 8) {
    const hull = boat(lift, 0, 0, 0)
    hull.scale.setScalar(0.842)
    for (let j = 0; j < 3; j++) {
      box(g, wood, -5.36 + j * 1.473, 0.34, -1.994, 0.234, 0.677, 2.42)
      cyl(g, 0xd94c27, 3.81 + j * 1.18, 3.41, -4.56, 0.531, 0.23).rotation.x = 1.57
      cyl(g, cream, 3.81 + j * 1.18, 3.41, -4.401, 0.328, 0.17).rotation.x = 1.57
    }
  } else if (site === 12) {
    box(g, dark, -5.465, 1.428, -0.865, 3.88, 2.86, 0.893)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = -6.885 + i * 0.943,
          y = 0.445 + j * 0.656
        box(g, 0xcc934b, x, y, -0.369, 0.898, 0.601, 0.135)
        box(g, dark, x, y + 0.122, -0.28, 0.64, 0.066, 0.05)
        box(g, cream, x - 0.186, y - 0.123, -0.28, 0.368, 0.122, 0.049)
      }
    box(lift, paper, 0, 1.79, 1.918, 1.127, 0.689, 0.07).rotation.z = -0.142
    files(g, 4.28, -4.392)
  } else if (site === 2) {
    const cafe = desk(g, -5.34, -1.12, 3.895)
    for (const s of [-1, 1]) {
      const x = s * 1.106
      cyl(cafe, paper, x, 1.386, 0, 0.496, 0.067)
      cyl(cafe, 0xff9e31, x, 1.5, 0, 0.327, 0.165)
      cyl(cafe, 0xb34529, x, 1.62, 0, 0.292, 0.061)
      cyl(cafe, 0xffb648, x, 1.714, 0, 0.318, 0.105, 0.239)
      cyl(g, 0x216761, -5.34 + x, 0.607, -2.503, 0.48, 1.225)
    }
    folder(cafe, 0, 0, true)
    box(g, 0x244545, 4.96, 1.63, -4.574, 3.68, 3.26, 0.214)
    sign(g, 'KITCHEN', 4.96, 2.478, -4.459, 3.08, 0.681, '#244545')
    for (let i = 0; i < 4; i++)
      box(g, cream, 4.819, 1.83 - i * 0.286, -4.428, 2.245 - 0.37 * (i % 2), 0.061, 0.027)
  } else if (site === 6) {
    const mixer = desk(g, -5.469, -1.19, 4.134)
    box(mixer, dark, 0, 1.41, 0, 3.98, 0.152, 1.42)
    for (const s of [-1, 1]) {
      cyl(mixer, 0x131c28, 1.216 * s, 1.537, 0, 0.661, 0.128, 0.661, 28)
      cyl(mixer, red, 1.216 * s, 1.624, 0, 0.26, 0.058, 0.26, 20)
      box(g, dark, -5.42 + 1.674 * s, 1.683, -3.92, 1.39, 3.37, 1.293)
      for (let j = 0; j < 2; j++) {
        cyl(g, 0x111623, -5.42 + 1.674 * s, 1 + j * 1.44, -3.241, 0.58, 0.17, 0.58, 22).rotation.x =
          1.571
        cyl(g, brass, -5.42 + 1.674 * s, 1 + j * 1.44, -3.115, 0.24, 0.15, 0.24, 22).rotation.x = 1.571
      }
    }
    for (let j = 0; j < 4; j++)
      box(mixer, j % 2 ? red : brass, -0.376 + 0.245 * j, 1.542, 0, 0.119, 0.09, 0.86)
    files(g, 4.98, -4.011)
  } else if (site === 7) {
    const solar = node(g, -5.46, 1.77, -1.34)
    solar.rotation.x = -0.902
    box(solar, cream, 0, 0, 0, 4, 2.93, 0.166)
    for (let x = 0; x < 6; x++)
      for (let y = 0; y < 4; y++)
        box(solar, 0x2a5687, -1.58 + x * 0.63, -1.012 + y * 0.673, 0.11, 0.56, 0.614, 0.1)
    for (const s of [-1, 1]) box(g, dark, -5.46 + s, 1, -2.074, 0.123, 2, 0.148)
    files(g, 4.88, -4.093)
  } else {
    files(g, -5.4, -1.562)
    files(g, 5.077, -4.05)
    const shelf = node(lift, 0, 1.22, 1.231)
    box(shelf, 0x53647b, 0, 0.09, 0, 2.66, 0.385, 0.926)
    for (let j = 0; j < 12; j++)
      box(shelf, j % 2 ? brass : cream, 0.015, 0.41, -0.46 + 0.077 * j, 2.401, 0.482, 0.047)
    if (site === 0) {
      for (const s of [-1, 1]) {
        cyl(g, brass, s * 2.48, 1.1, -1.677, 0.073, 2.213)
        lump(g, brass, s * 2.48, 2.239, -1.677, 0.156)
        cyl(g, brass, s * 2.48, 0.099, -1.677, 0.351, 0.164)
      }
    }
  }
  batch(lift)
  return (a) => {
    if (site === 4) lift.rotation.y = -0.44 * a
    else if (site === 5) lift.position.y = 0.919 * a
    else if (site === 8) lift.rotation.y = 0.14 * a
    else if (site === 12) lift.position.y = 0.51 * a
    else lift.position.z = -1.966 + 0.53 * a
  }
}
export function interior(site, early) {
  const root = new T.Group()
  const p = places[site]
  backdrop(root, p.style, p.sign)
  const activate = exhibit(root, p.style, p)
  const counter = desk(root, 0, -3.12, 4.847)
  folder(counter, -1.062, 0.05, true)
  folder(counter, 0.172, 0.05)
  const clerk = person(root, 0.74, -4.437)
  clerk.root.scale.setScalar(0.988)
  box(counter, brass, 1.4, 1.393, 0.154, 0.734, 0.082, 0.561)
  cyl(counter, teal, 1.4, 1.563, 0.154, 0.285, 0.31, 0.225)
  const office = desk(root, 5.464, -0.87, 3.658)
  terminal(office, early)
  folder(office, 1.144, 0.04)
  const mark = node(root, 5.464, 0, -0.87)
  box(mark, teal, 1.098, 1.506, 0, 0.763, 0.028, 0.272)
  batch(mark)
  const paperStack = node(root, 0.15, 0, -3.12)
  box(paperStack, brass, 0, 1.55, 0.154, 0.898, 0.084, 0.652)
  box(paperStack, cream, 0.025, 1.6, 0.16, 0.784, 0.022, 0.613)
  batch(paperStack)
  for (const s of [-1, 1]) bench(root, s * 5.364, 4.911, Math.PI)
  batch(root)
  return {
    root,
    move(t, amount) {
      activate(amount[0])
      clerk.walk(0, 0, t)
      paperStack.position.z = -3.12 + amount[1] * 0.626
      mark.visible = amount[2] > 0.1
      mark.position.y = (1 - amount[2]) * 0.7
    },
  }
}
