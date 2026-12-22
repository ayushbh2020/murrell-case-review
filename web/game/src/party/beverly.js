import * as T from 'three'
import { batch, box, cyl, lump, node, pick, random, rod, sign } from '../craft.js'
import { palm } from '../street.js'
import { framingDistance, glow, lit, strip, wash } from './props.js'
import { coastalSky } from './shore.js'

function parkSign(park) {
  const green = 0x164c42
  const brass = 0xffba63
  box(park, green, 0, 2.45, 0, 10.8, 1.95, 0.43)
  sign(park, 'BEVERLY HILLS', 0, 2.45, 0.221, 10.75, 1.86, '#113e3c', '#ffe39c')
  for (const y of [1.45, 3.45]) {
    box(park, green, 0, y, 0, 11.3, 0.14, 0.66)
    strip(park, brass, 0, y, 0.34, 11.3, 0.041, 0.03)
  }
  // Curved ironwork above the sign.
  const arch = (x) => 4.52 - 0.032 * x * x
  for (let j = -10; j <= 10; j++) {
    const x = j * 0.5
    rod(park, green, [x, 3.49, 0], [x, arch(x), 0], 0.028)
    if (j !== 10) rod(park, green, [x, arch(x), 0], [x + 0.5, arch(x + 0.5), 0], 0.063)
  }
  for (const s of [-1, 1]) {
    const x = s * 5.45
    cyl(park, green, x, 2.03, 0, 0.21, 4.06)
    box(park, green, x, 0.48, 0, 0.87, 0.96, 0.9)
    for (const y of [0.96, 1.32, 3.63, 4.03]) cyl(park, brass, x, y, 0, 0.31, 0.1)
    lit(lump(park, 0xfff2c8, x, 4.36, 0, 0.29), 0xfff1ad)
    glow(park, 0xffbd62, x, 4.35, 0.3, 2.7, 2.7, 0.82)
  }
}

export function beverlyHills() {
  const scene = new T.Scene()
  const sky = coastalSky(scene, true)
  scene.fog = new T.Fog(0xdf8181, 23, 75)
  wash(scene, 0xffdec6, 0xc6799f, 0xffbf74, -9, 7, -6, 1.84, 1.12)
  const park = node(scene)
  parkSign(park)
  box(park, 0x493244, 0, 0.07, -4, 130, 0.13, 10)
  box(park, 0xb68067, 0, 0.2, 1, 130, 0.42, 0.24)
  for (let i = -12; i <= 12; i++) {
    const x = i * 3.5
    const h = 4.8 + 0.9 * Math.sin(i * 0.87) + Math.min(2.7, Math.abs(x) * 0.15)
    lump(park, 0x643d60, x, -0.6, -32, 7, h + random() * 2, 6, true).rotation.z = 0.34 * Math.sin(i)
    lump(park, 0x312e4e, x, -0.6, -22, 5.6, h * 0.83, 5, true).rotation.z = 0.26 * Math.cos(i)
    lump(park, 0x192d41, x, 0.09, -8, 4.8, 1.3 + random() * 2, 4, true)
    if (Math.abs(i) >= 2) palm(park, x, -1 - random() * 7, 5.8 + random() * 5.5)
    for (let j = 0; j < 7; j++) {
      const px = x + j / 2
      lump(park, pick([0x186152, 0x327146, 0x213e42]), px, 0.4, -0.23, 0.69, 0.5 + random() * 0.35, 0.64)
      lump(park, pick([0xff8760, 0xe34d65, 0xffbb82]), px, 0.57 + random() * 0.29, 0.46, 0.19, 0.15, 0.14)
    }
  }
  for (const s of [-1, 1]) {
    palm(park, 4.9 * s, -7, 7.5 + 0.91 * s)
    palm(park, 11.7 * s, -1.8, 11.2 - 0.86 * s)
  }
  for (let i = -9; i <= 9; i++) {
    const x = i * 3.5
    const y = 2.6 + 0.6 * Math.sin(i * 0.87) + Math.min(2, Math.abs(x) * 0.1)
    box(park, 0x433450, x, y, -17, 2.4, 1.1, 1.6)
    box(park, 0x32263f, x, y + 0.63, -17, 2.7, 0.22, 1.8)
    for (const dx of [-0.7, 0, 0.7]) {
      if (random() < 0.73) strip(park, 0xffc381, x + dx, y + 0.11, -16.18, 0.36, 0.28, 0.06)
    }
  }
  batch(park)

  // Mirror the sign in the lily pond and break up the reflection with moving highlights.
  const reflection = park.clone()
  reflection.scale.y = -1
  scene.add(reflection)
  const pond = new T.Mesh(
    new T.PlaneGeometry(140, 80),
    new T.MeshBasicMaterial({ color: 0x142e49, transparent: true, opacity: 0.77 }),
  )
  pond.rotation.x = -Math.PI / 2
  pond.position.z = 40
  scene.add(pond)
  const glints = node(scene)
  for (let j = 0; j < 205; j++) {
    const x = (random() - 0.5) * 30
    const z = 1.22 + random() * 12
    box(glints, pick([0xe49375, 0x436489, 0xaf6881]), x, 0.012, z, 0.09 + random() * 1.07, 0.012, 0.061)
  }
  batch(glints)
  return {
    scene,
    frame(t, reduce, cam, aspect, beat, { room }) {
      const u = reduce ? 1 : T.MathUtils.smootherstep(t, 0, 4.6)
      const d = framingDistance(cam, 14.4, 8.9, room)
      cam.position.set((u - 1) * 3.3, 3.8 + (1 - u) * 1.2, d * (1.13 - u * 0.13))
      cam.lookAt(0, 2.95, 0)
      glints.position.x = reduce ? 0 : 0.23 * Math.sin(t * 0.83)
      sky(cam)
    },
  }
}
