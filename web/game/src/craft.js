import * as T from 'three'
export const tau = Math.PI * 2
export const rad = (d) => (d * Math.PI) / 180
let seed = 740
export const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
export const pick = (a) => a[Math.floor(random() * a.length)]
export function node(parent, x = 0, y = 0, z = 0, turn = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = turn
  parent.add(g)
  return g
}
const unit = new T.BoxGeometry(),
  rock = new T.DodecahedronGeometry(1),
  facets = new T.IcosahedronGeometry(1)
const pigments = new Map(),
  forms = new Map()
function color(c) {
  if (!pigments.has(c)) pigments.set(c, new T.MeshLambertMaterial({ color: c, flatShading: true }))
  return pigments.get(c)
}
function solid(g, geo, c, x, y, z, w, h, d) {
  const obj = new T.Mesh(geo, color(c))
  obj.position.set(x, y, z)
  obj.scale.set(w, h, d)
  g.add(obj)
  obj.castShadow = obj.receiveShadow = true
  return obj
}
export const box = (g, c, x, y, z, w, h, d) => solid(g, unit, c, x, y, z, w, h, d)
export const lump = (g, c, x, y, z, w, h = w, d = w, shape = false) =>
  solid(g, shape ? facets : rock, c, x, y, z, w, h, d)
export function cyl(g, c, x, y, z, r, h, top = r, n = 10) {
  const key = top / r + '-' + n
  if (!forms.has(key)) forms.set(key, new T.CylinderGeometry(top / r, 1, 1, n))
  return solid(g, forms.get(key), c, x, y, z, r, h, r)
}
export function rod(g, c, a, b, r, t = r, n = 7) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a))
  const m = cyl(g, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, v.length(), t, n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return m
}
export function triangle(g, c, pts) {
  const f = new T.BufferGeometry()
  f.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3))
  f.computeVertexNormals()
  return solid(g, f, c, 0, 0, 0, 1, 1, 1)
}
// Combine the static colored faces in a block into one draw call. Keep moving pieces separate.
const paint = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true })
export function batch(g) {
  const all = []
  g.updateWorldMatrix(true, true)
  const inv = g.matrixWorld.clone().invert()
  let count = 0
  g.traverse((o) => {
    if (o.isMesh && o.material.isMeshLambertMaterial && !o.material.vertexColors) {
      all.push(o)
      count += o.geometry.index?.count ?? o.geometry.attributes.position.count
    }
  })
  if (!count) return g
  const positions = new Float32Array(count * 3),
    colors = new Float32Array(count * 3),
    v = new T.Vector3(),
    m = new T.Matrix4()
  let k = 0
  for (const o of all) {
    m.multiplyMatrices(inv, o.matrixWorld)
    const { index, attributes } = o.geometry,
      p = attributes.position,
      c = o.material.color
    for (let i = 0, l = index?.count ?? p.count; i < l; i++) {
      v.fromBufferAttribute(p, index ? index.getX(i) : i)
        .applyMatrix4(m)
        .toArray(positions, k)
      c.toArray(colors, k)
      k += 3
    }
    o.removeFromParent()
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, paint)
  mesh.castShadow = mesh.receiveShadow = true
  g.add(mesh)
  return g
}
const signMats = new Map()
export function sign(
  g,
  text,
  x,
  y,
  z,
  w,
  h,
  bg = '#183344',
  ink = '#fff2c5',
  turn = 0,
  italic = false,
) {
  const key = [text, bg, ink, w, h, italic].join('|')
  if (!signMats.has(key)) {
    const cv = document.createElement('canvas')
    cv.width = Math.min(1536, Math.round((180 * w) / h))
    cv.height = 180
    const ctx = cv.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, cv.width, 180)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = ink
    ctx.font = (italic ? 'italic ' : '') + '900 155px "Barlow Condensed", Impact, sans-serif'
    ctx.letterSpacing = '2px'
    ctx.fillText(text, cv.width / 2, 81, cv.width * 0.92)
    const texture = new T.CanvasTexture(cv)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = 8
    signMats.set(key, new T.MeshBasicMaterial({ map: texture }))
  }
  const f = new T.Mesh(new T.PlaneGeometry(w, h), signMats.get(key))
  f.position.set(x, y, z)
  f.rotation.y = turn
  g.add(f)
  return f
}
let soft
export function shadow(g, x, z, w, d, opacity = 0.36, y = 0.035) {
  if (!soft) {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 64
    const ctx = cv.getContext('2d'),
      fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    fill.addColorStop(0, '#19142a')
    fill.addColorStop(0.5, '#19142a9f')
    fill.addColorStop(1, '#19142a00')
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, 64, 64)
    soft = new T.CanvasTexture(cv)
  }
  const s = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map: soft, transparent: true, opacity, depthWrite: false }),
  )
  s.rotation.x = -Math.PI / 2
  s.position.set(x, y, z)
  g.add(s)
  return s
}
export function obstacle(items, x, z, w, d) {
  items.push({ x, z, w: w / 2 + 0.31, d: d / 2 + 0.31 })
}
