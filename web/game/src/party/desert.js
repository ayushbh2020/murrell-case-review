import * as T from 'three'
import { box, cyl, node, random, pick, lump, batch, tau, sign } from '../craft.js'
import { car } from '../street.js'
import { glow, cable, strip, brush, joshua, wash } from './props.js'
import { streets } from '../navigation.js'

export const booth = { x: 0, z: -2.5 },
  fence = { x: 10.8, z: 2.65 }
export function danceFloor() {
  return streets(
    [
      { x: 0, z: -1.32, w: 2.14, d: 0.84 },
      ...[-1, 1].map((s) => ({ x: s * 3.75, z: -1.68, w: 1.04, d: 1.28 })),
      { x: 0, z: -5.6, w: 15, d: 1.6 },
      { x: -10.45, z: 2.4, w: 1.65, d: 5.5 },
      { x: -7.85, z: -2.16, w: 1.38, d: 1.53 },
      { x: 7.52, z: -2.38, w: 1.44, d: 1.92 },
      { x: 12.56, z: 0, w: 1.04, d: 7.6 },
      { x: 0, z: 8.5, w: 15, d: 1.53 },
    ],
    12,
    8,
  )
}

export function sky(scene) {
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 ray;void main(){
      ray=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        float t=clamp(d.y,0.,1.);
        vec3 c=mix(vec3(.88,.362,.435),vec3(.28,.182,.442),smoothstep(-.06,.145,t));
        c=mix(c,vec3(.041,.067,.204),smoothstep(.09,.39,t));
        c=mix(c,vec3(.018,.019,.093),smoothstep(.32,.8,t));
        float m=length(d-normalize(vec3(.113,.132,-1.)));
        c+=vec3(.42,.31,.24)*exp(-m*14.)+vec3(.2,.12,.055)*exp(-m*4.);
        c=mix(c,vec3(1.,.928,.764),1.-smoothstep(.042,.043,m));
        gl_FragColor=vec4(c,1.);
      }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(140, 48, 24), skyMat)
  sky.renderOrder = -5
  scene.add(sky)
  const stars = []
  for (let i = 0; i < 5800; i++) {
    const a = random() * tau,
      h = 0.064 + random() ** 1.55 * 1.35
    const v = new T.Vector3(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h))
    if (v.distanceTo(new T.Vector3(0.113, 0.132, -1).normalize()) > 0.047)
      stars.push(...v.multiplyScalar(123).toArray())
  }
  const starGeometry = new T.BufferGeometry()
  starGeometry.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  sky.add(
    new T.Points(
      starGeometry,
      new T.PointsMaterial({
        color: 0xfdf2ee,
        size: 0.24,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        fog: false,
      }),
    ),
  )
  return sky
}
function cabin(g, x, z, w, yaw, lights = true) {
  const h = node(g, x, 0, z, yaw)
  box(h, 0xc87e62, 0, 1.65, 0, w, 3.3, 5.5)
  box(h, 0x5a3f50, 0, 3.45, 0, w + 0.66, 0.34, 6.3)
  box(h, 0xd59c77, 0, 3.72, -1, w * 0.62, 0.4, 3.6)
  box(h, 0x523b43, 0, 1.3, 2.8, 1.27, 2.6, 0.12)
  for (const s of [-1, 1]) {
    box(h, 0x452e4a, s * w * 0.29, 1.85, 2.79, w * 0.26, 1.68, 0.1)
    if (lights) strip(h, 0xffbb6b, s * w * 0.29, 1.85, 2.85, w * 0.25, 1.52, 0.03)
    for (const dx of [-1, 0, 1])
      box(h, 0x493247, s * w * 0.29 + dx * w * 0.065, 1.85, 2.89, 0.07, 1.58, 0.08)
    box(h, 0x473d48, s * w * 0.29, 2.06, 2.9, w * 0.26, 0.076, 0.06)
    box(h, 0xbb6b49, s * w * 0.47, 1.65, 4.1, 0.23, 3.3, 0.23)
    if (lights) glow(h, 0xff9740, s * w * 0.29, 1.74, 3.01, 5, 3, 0.32)
  }
  box(h, 0x694346, 0, 3.23, 3.33, w, 0.18, 2.43)
  if (lights) cable(h, [-w * 0.47, 3.25, 4.16], [w * 0.47, 3.25, 4.16], 0.47, 12)
}
function mobileHome(g) {
  const h = node(g, -11, 0, -5.25, 0.66)
  box(h, 0xe0dbb8, 0, 1.67, 0, 6, 2.74, 2.61)
  box(h, 0x078080, 0, 1, 0, 6.04, 0.63, 2.64)
  box(h, 0xede2ba, 0, 3.15, 0, 5.68, 0.23, 2.47)
  box(h, 0xe4caad, 1.3, 3.38, 0, 1.62, 0.26, 1.4)
  for (const s of [-1, 1]) {
    cyl(h, 0x222236, s * 1.68, 0.51, 1.28, 0.55, 0.34, 0.55, 14).rotation.x = Math.PI / 2
    cyl(h, 0xada89c, s * 1.68, 0.51, 1.47, 0.3, 0.05).rotation.x = Math.PI / 2
    strip(h, 0xffb365, s * 1.82, 2.07, 1.32, 1.48, 0.84, 0.05)
    box(h, 0x383540, s * 1.82, 2.08, 1.36, 0.07, 0.9, 0.06)
    box(h, 0x414759, s * 1.82, 2.54, 1.36, 1.64, 0.13, 0.23)
  }
  box(h, 0xd7754e, 0, 1.57, 1.32, 1.23, 2.32, 0.09)
  strip(h, 0xffcf78, 0, 2.11, 1.38, 0.9, 0.6, 0.035)
  cable(h, [-3.05, 2.98, 1.56], [3.05, 2.98, 1.56], 0.51, 11)
}
export function landscape(scene) {
  const dome = sky(scene)
  scene.fog = new T.FogExp2(0x513663, 0.019)
  wash(scene, 0xb1c4ff, 0xf48596, 0xbadfff, -14, 26, 11, 1.5, 1.34)
  const set = node(scene)
  box(set, 0xb77a69, 0, -0.175, 0, 180, 0.34, 180)
  for (let row = 0; row < 2; row++) {
    for (let j = 0; j < 54; j++) {
      const a = (j * tau) / 54,
        dist = 70 - 27 * row + random() * 7,
        w = 7 + random() * 8,
        height = (8 + random() * 10) * (1 - row * 0.4)
      const peak = lump(
        set,
        pick([0x483450, 0x854766, 0x623550, 0x5f4564]),
        Math.sin(a) * dist,
        -1,
        Math.cos(a) * dist,
        w,
        height,
        w * 0.86,
        true,
      )
      peak.rotation.y = random() * 2
    }
  }
  for (let i = 0; i < 260; i++) {
    const a = random() * tau,
      r = 13 + random() * 25
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r
    const s = 0.24 + random() ** 2 * 1.98
    if (i % 12 === 0) joshua(set, x, z, 0.7 + random() * 0.77, random() * 4)
    else if (i % 2 === 0)
      lump(set, pick([0x9b5c52, 0x96534b, 0x897170]), x, 0.05, z, s * 1.26, s * 0.82, s)
    else brush(set, x, z, s)
  }
  for (let i = 0; i < 740; i++) {
    const x = random() * 36 - 18,
      z = random() * 26 - 12,
      r = 0.04 + random() ** 3 * 0.32
    lump(set, pick([0x925963, 0xda976e, 0x995d62]), x, 0.001, z, r, 0.017, r * 0.58, true)
  }
  cabin(set, 8.54, -11.4, 9.6, -0.27)
  cabin(set, 19.7, -4.1, 7.8, -0.94)
  mobileHome(set)
  for (const s of [-1, 1]) {
    joshua(set, 6.66 * s, -5.86, 1.47, s * 0.39)
    joshua(set, s * 13.24, 3, 1.1, -s * 0.47)
    joshua(set, s * 16.85, 11.83, 1.5, 0.44)
    const vehicle = car(
      set,
      s * 7.8,
      -2.46,
      s > 0 ? 1.21 : 2.23,
      s > 0 ? 0xe0643d : 0x448db9,
      s > 0 ? 'truck' : 'sedan',
    )
    vehicle.scale.setScalar(0.96)
    for (let j = 0; j < 5; j++) brush(set, s * (5.65 + j * 0.86), -4.32, 0.82)
    for (const z of [-4.51, 5.34]) {
      const x = s * 9.2
      cyl(set, 0x654746, x, 3, z, 0.115, 6, 0.091)
      for (let j = 0; j < 3; j++) box(set, 0xe79d65, x, 0.5 + j * 0.23, z, 0.24, 0.08, 0.24)
      cable(set, [x, 5.83, z], [x + s * 3.2, 3.18, z + 1], 0.37, 5)
    }
    cable(set, [s * 9.2, 5.79, 5.34], [s * 9.2, 5.79, -4.51], 1.14, 11)
  }
  cable(set, [-9.2, 5.84, -4.51], [9.2, 5.84, -4.51], 1.07, 22)
  cable(set, [-9.2, 5.8, 5.34], [9.2, 5.8, 5.34], 1.08, 22)
  for (const s of [-1, 1]) {
    cable(set, [s * 9.2, 5.8, 5.34], [s * 3.78, 5.33, -4.64], 1.33, 11)
  }
  for (let j = -4; j <= 4; j++) {
    box(set, 0x885138, 12.48, 1.01, j * 2.47, 0.19, 2.02, 0.2)
    if (j < 4)
      for (const y of [0.48, 1.38]) box(set, 0xb67651, 12.48, y, j * 2.47 + 1.23, 0.13, 0.19, 2.53)
  }
  sign(set, 'PRIVATE', 12.32, 1.41, 2.48, 1.37, 0.46, '#6c403a', '#ffdc9a', -Math.PI / 2)
  box(set, 0x675360, 0, -0.04, 8.8, 62, 0.1, 4.14)
  for (let i = 0; i < 32; i++) {
    const x = (i - 16) * 1.87
    box(set, 0xb88d81, x, 0.016, 6.63, 1.8, 0.04, 0.12)
    box(set, 0xb88d81, x, 0.016, 10.98, 1.8, 0.04, 0.12)
    if (i % 3 === 0) box(set, 0xcd9b63, x, 0.016, 8.8, 2.4, 0.04, 0.095)
  }
  batch(set)
  return dome
}
