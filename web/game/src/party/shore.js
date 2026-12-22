import * as T from 'three'
import { box, node, lump, random, batch, rod } from '../craft.js'

// The sky follows the camera. Low islands and the water stay fixed in the world.
export function coastalSky(scene, dusk) {
  scene.background = new T.Color(0xffcd9d)
  scene.fog = new T.Fog(dusk ? 0xff8059 : 0xffd79e, 22, dusk ? 88 : 123)
  const sky = new T.Mesh(
    new T.SphereGeometry(165, 36, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { dusk: { value: dusk ? 1 : 0 } },
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform float dusk;
   void main(){
    vec3 p=normalize(v);
    vec3 a=mix(vec3(1.,.84,.62),vec3(1.,.49,.35),dusk);
    vec3 b=mix(vec3(.32,.74,.89),vec3(.43,.29,.64),dusk);
    vec3 c=mix(a,b,smoothstep(.005,.36,p.y));
    c=mix(c,mix(vec3(.04,.46,.78),vec3(.095,.088,.28),dusk),smoothstep(.21,.64,p.y));
    float sun=length(p-normalize(vec3(-.157,.116,-1.)));
    c+=vec3(.91,.45,.156)*exp(-13.*sun);
    gl_FragColor=vec4(mix(c,vec3(1.,.96,.74),1.-smoothstep(.055,.057,sun)),1.);
   }`,
    }),
  )
  sky.renderOrder = -9
  scene.add(sky)
  return (cam) => sky.position.copy(cam.position)
}

export function shoreline(scene, dusk) {
  const sky = coastalSky(scene, dusk)
  const bay = node(scene)
  box(bay, dusk ? 0x306786 : 0x279caa, 0, -1.78, -4, 218, 0.09, 183)
  for (let j = 0; j < 540; j++) {
    const x = random() * 154 - 77,
      z = random() * 106 - 83
    box(
      bay,
      Math.abs(x + 6) < 4 && random() < 0.84 ? 0xffd5a2 : j % 2 ? 0x69b9bc : 0x6da0b2,
      x,
      -1.717,
      z,
      0.48 + random() * 3,
      0.024,
      0.057 + random() * 0.14,
    )
  }
  for (let j = 0; j < 16; j++) {
    const x = random() * 135 - 67
    if (Math.abs(x) < 15 && dusk) continue
    lump(
      bay,
      dusk ? 0x42577b : 0x49777c,
      x,
      -1.52,
      -51 - random() * 31,
      5 + random() * 13,
      2.5 + random() * 3,
      6,
      true,
    )
  }
  for (const x of [-28, -15, 17, 37]) {
    const b = node(bay, x, -1.45, -28 - random() * 10)
    box(b, 0x3d3c55, 0, 0, 0, 3.22, 0.64, 1.26)
    box(b, 0xf3eaba, 0, 0.27, 0, 3.5, 0.12, 1.27)
    rod(b, 0x3b3843, [0, 0.27, 0], [0, 4.51, 0], 0.048)
    for (const s of [-1, 1])
      for (let i = 0; i < 15; i++) {
        const width = (1 - i / 15) * (s === 1 ? 1.5 : 1.04)
        box(
          b,
          s === 1 ? 0xffe5bd : 0xee7255,
          s * (0.115 + width * 0.5),
          0.67 + i * 0.24,
          0,
          width,
          0.245,
          0.044,
        )
      }
  }
  for (let i = 0; i < 21; i++) {
    const x = random() * 132 - 66,
      y = 3.62 + random() * 11,
      z = -50 - random() * 24
    for (let j = 0; j < 3; j++)
      lump(
        bay,
        dusk ? 0xed9c96 : 0xffedcd,
        x + j * 2.6,
        y + 0.56 * Math.sin(j * 2),
        z,
        3 + random() * 4,
        0.45 + random() * 0.65,
        2.81,
        true,
      )
  }
  batch(bay)
  return sky
}
