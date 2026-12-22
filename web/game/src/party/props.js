import * as T from 'three'
import { box, cyl, node, rod, lump, shadow, tau, random, pick } from '../craft.js'

// Center the action between the header and captions, including on a narrow phone.
export function framingDistance(cam, width, height, room) {
  return Math.max(width / cam.aspect, height / room) / (2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)))
}

const lights = new Map()
export function lit(o, c) {
  if (!lights.has(c)) lights.set(c, new T.MeshBasicMaterial({ color: c }))
  o.material = lights.get(c)
  o.castShadow = false
  return o
}
export function strip(g, c, x, y, z, w, h, d) {
  return lit(box(g, c, x, y, z, w, h, d), c)
}
let texture
export function glow(g, c, x, y, z, w, h = w, opacity = 0.62, floor = false) {
  if (!texture) {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 96
    const a = cv.getContext('2d'),
      t = a.createRadialGradient(48, 48, 0, 48, 48, 48)
    for (const [d, v] of [
      [0, 1],
      [0.11, 0.67],
      [0.38, 0.23],
      [0.72, 0.046],
      [1, 0],
    ])
      t.addColorStop(d, 'rgba(255,255,255,' + v + ')')
    a.fillStyle = t
    a.fillRect(0, 0, 96, 96)
    texture = new T.CanvasTexture(cv)
  }
  const opt = {
    map: texture,
    color: c,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity,
  }
  const o = floor
    ? new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial(opt))
    : new T.Sprite(new T.SpriteMaterial(opt))
  if (floor) o.rotation.x = -Math.PI / 2
  o.scale.set(w, h, 1)
  o.position.set(x, y, z)
  g.add(o)
  return o
}
export function light(g, c, x, y, z, strength, r) {
  const l = new T.PointLight(c, strength, r, 1.6)
  l.position.set(x, y, z)
  g.add(l)
  return l
}
export function wash(g, sky, ground, sun, x, y, z, power = 1.7, amb = 1.7) {
  const dir = new T.DirectionalLight(sun, power)
  dir.position.set(x, y, z)
  g.add(new T.HemisphereLight(sky, ground, amb), dir)
  return dir
}
export function cable(g, a, b, dip, n, bulbs = true) {
  let prev = a
  for (let j = 1; j <= n; j++) {
    const t = j / n,
      next = a.map((v, i) => v + (b[i] - v) * t)
    next[1] -= 4 * dip * t * (1 - t)
    rod(g, 0x292233, prev, next, 0.022)
    if (bulbs && j < n) {
      const [x, y, z] = next
      cyl(g, 0x322638, x, y - 0.058, z, 0.041, 0.13)
      lit(lump(g, 0xffedb2, x, y - 0.172, z, 0.082, 0.102, 0.082), 0xffedb2)
      glow(g, 0xff9c34, x, y - 0.18, z, 1.05, 1.05, 0.52)
    }
    prev = next
  }
}
export function plant(g, x, z, size = 1) {
  const f = node(g, x, 0, z)
  f.scale.setScalar(size)
  cyl(f, 0xb95f3c, 0, 0.35, 0, 0.31, 0.7, 0.49)
  cyl(f, 0xec9158, 0, 0.67, 0, 0.51, 0.12)
  cyl(f, 0x654135, 0, 0.74, 0, 0.46, 0.03)
  for (let i = 0; i < 13; i++) {
    const l = node(f, 0, 0.8, 0, i * 2.4)
    const a = lump(l, pick([0x227063, 0x467956, 0x70a453]), 0, 0.49, 0.23, 0.16, 0.72, 0.15)
    a.rotation.x = 0.15 + i * 0.075
  }
}
export function joshua(g, x, z, scale, yaw) {
  const tree = node(g, x, 0, z, yaw)
  tree.scale.setScalar(scale)
  const bark = 0x815846
  function tuft(p) {
    for (let j = 0; j < 14; j++) {
      const k = j * 2.4,
        spread = 0.12 + 0.52 * (j / 14)
      const a = [
        p[0] + Math.cos(k) * spread,
        p[1] + 0.85 - 0.72 * (j / 14),
        p[2] + Math.sin(k) * spread,
      ]
      rod(tree, pick([0x557452, 0x496247, 0x899b53, 0x8b9346]), p, a, 0.165, 0.01, 4)
    }
    lump(tree, 0x404c37, ...p, 0.39, 0.47, 0.35)
  }
  rod(tree, bark, [0, 0, 0], [0.13, 2.1, 0], 0.29, 0.21)
  rod(tree, bark, [0.13, 2.1, 0], [-0.22, 3.45, 0.15], 0.21, 0.16)
  rod(tree, bark, [-0.22, 3.45, 0.15], [0.02, 4.37, 0.26], 0.18, 0.13)
  tuft([0.02, 4.37, 0.26])
  for (const [s, y, z1, z2] of [
    [1, 2, 0.3, 0.65],
    [-1, 1.48, 0.4, 0],
    [-0.73, 3.1, -0.44, -0.88],
    [0.35, 1.7, -0.77, -1.12],
  ]) {
    const elbow = [s * 1.18, y + 0.45, z1],
      p = [s * 1.39, y + 1.49, z2]
    rod(tree, bark, [y > 3 ? -0.15 : 0.08, y, 0], elbow, 0.18, 0.15)
    rod(tree, bark, elbow, p, 0.16, 0.09)
    tuft(p)
  }
  shadow(tree, 0, 0, 2.7, 2, 0.55)
}
export function brush(g, x, z, s) {
  const bush = node(g, x, 0, z)
  bush.scale.setScalar(s)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = random() * 0.7
    rod(
      bush,
      pick([0xb79368, 0x628962, 0x7e8259, 0xbd964f]),
      [0, 0, 0],
      [r * Math.cos(a), 0.2 + random() * 0.68, r * Math.sin(a)],
      0.12,
      0,
      4,
    )
  }
}
export function spot(g, c, x, y, z, radius, height) {
  const geo = new T.CylinderGeometry(0.08, radius, height, 24, 1, true)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { tint: { value: new T.Color(c) } },
    vertexShader:
      'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:
      'uniform vec3 tint; varying vec2 st; void main(){ gl_FragColor=vec4(tint,0.12*pow(st.y,1.6)); }',
  })
  const base = node(g, x, y, z),
    cone = new T.Mesh(geo, material)
  cone.position.y = -height * 0.5
  base.add(cone)
  return base
}
export function room(scene, w, h, d, wall, floor) {
  const g = node(scene)
  box(g, wall, 0, h / 2, -d / 2, w, h, 0.28)
  for (const s of [-1, 1]) {
    box(g, wall, (s * w) / 2, h / 2, 0, 0.22, h, d)
    box(g, 0x41303a, s * (w / 2 - 0.15), 0.18, 0, 0.15, 0.36, d)
  }
  for (let j = 0; j < d; j++)
    for (let i = 0; i < w; i++)
      box(g, floor[(i + j) % 2], i - w / 2 + 0.5, -0.111, j - d / 2 + 0.5, 0.992, 0.21, 0.992)
  box(g, 0x3a3033, 0, 0.18, -d / 2 + 0.18, w, 0.36, 0.15)
  return g
}
export function clock(g, x, y, z) {
  const c = node(g, x, y, z)
  cyl(c, 0x533635, 0, 0, 0, 0.62, 0.14, 0.62, 24).rotation.x = Math.PI / 2
  cyl(c, 0xf9ecce, 0, 0, 0.08, 0.55, 0.054, 0.55, 24).rotation.x = Math.PI / 2
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    box(c, 0x3d3643, Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.115, 0.048, 0.063, 0.02)
  }
  box(c, 0x403244, 0.12, 0.11, 0.12, 0.38, 0.05, 0.02).rotation.z = 0.69
  box(c, 0x403244, -0.11, 0.17, 0.13, 0.051, 0.45, 0.02).rotation.z = 0.59
}
