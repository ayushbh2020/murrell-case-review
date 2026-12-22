import * as T from 'three'
import { node, box, cyl, rod, random, lump, batch } from '../craft.js'
import { palm } from '../street.js'
import { glow, lit, strip, wash } from './props.js'

// A geographic cutaway. No person or arrest location is inferred from the booking.
export function coast() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x273850)
  scene.fog = new T.FogExp2(0x506284, 0.01)
  wash(scene, 0x77afff, 0x836e91, 0x93ceff, -6, 8, -16, 1.7, 1.19)
  const sky = new T.Mesh(
    new T.PlaneGeometry(310, 145),
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 point;void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 point;
     void main(){
        float t=max(.0,point.y/47.);
        vec3 col=mix(vec3(.34,.47,.546),vec3(.028,.054,.126),sqrt(clamp(t,0.,1.)));
        vec2 delta=point-vec2(.0,14.2);
        col+=vec3(.42,.4,.375)*exp(-length(delta)*.122);
        col=mix(col,vec3(1.,.98,.86),1.-smoothstep(2.52,2.58,length(delta)));
        float line=point.y+.65*sin(point.x*.21)+.34*sin(point.x*.37);
        col+=vec3(.079)*smoothstep(.26,.93,sin(line*.638+2.5))*sin(point.x*.075);
        gl_FragColor=vec4(col,1.);
     }`,
    }),
  )
  sky.position.z = -110
  scene.add(sky)
  const clock = { value: 0 }
  const sea = new T.Mesh(
    new T.PlaneGeometry(223, 221),
    new T.ShaderMaterial({
      uniforms: { clock },
      vertexShader:
        'varying vec3 point;void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}',
      fragmentShader: `varying vec3 point; uniform float clock;
   float wave(vec2 p){
    return sin(p.x*1.54+p.y*3.61+clock*1.6+sin(p.y*.6+clock))*.33+
           cos(p.x*1.26-p.y*5.3+clock*1.8)*.24+
           sin(p.y*10.3+sin(p.x*3.4+clock*.4)+clock)*.32+
           sin(p.y*1.93+cos(p.x*2.7+clock)+clock*.61)*.25;
   }
   void main(){
    vec2 p=point.xz;
    float w=wave(p);
    float d=abs(p.x+1.61*sin(p.y*2.04+clock+w*2.)+.8*w);
    float moon=exp(-d/(1.+abs(p.y)*.049));
    float light=smoothstep(-.4,.96,w);
    vec3 c=mix(vec3(.014,.087,.134),vec3(.13,.259,.324),light);
    c+=vec3(.92,.91,.934)*(moon*(.081+1.46*light*light));
    c+=vec3(.7,.37,.127)*pow(max(0.,sin(p.x*1.3+w)*.78+.21),16.)*light*step(-35.,p.y);
    gl_FragColor=vec4(c,1.);
   }`,
    }),
  )
  sea.rotation.x = -Math.PI / 2
  scene.add(sea)
  const land = node(scene)
  for (let i = -6; i <= 6; i++) {
    const x = i * 8
    box(land, 0x343d52, x, 1.14, -38, 8.08, 0.61, 2)
    box(land, 0x55515a, x, 0.4, -38, 0.94, 1.26, 1.7)
    cyl(land, 0x344553, x, 2.93, -38, 0.068, 3.3)
    strip(land, 0xffdc92, x, 4.62, -38, 0.31, 0.33, 0.31)
    glow(land, 0xffad44, x, 4.6, -37.8, 3.81, 3.81, 0.64)
    if (Math.abs(i) > 1) {
      lump(land, 0x0a333c, x, -0.81, -49, 7, 2.68, 5)
      palm(land, x, 0.3 - 49, 4 + random() * 6)
    }
  }
  const boat = node(scene, 5, 0, -9, 0.39)
  box(boat, 0x26334a, 0, 0.36, 0, 4.69, 0.82, 1.93)
  box(boat, 0xfbc391, 0, 0.69, 0, 4.84, 0.12, 1.99)
  box(boat, 0x659099, -0.21, 1.13, 0, 2.32, 0.89, 1.48)
  strip(boat, 0xffc070, -0.21, 1.33, 0.765, 1.98, 0.31, 0.01)
  box(boat, 0x21293e, -0.21, 1.69, 0, 2.68, 0.19, 1.65)
  cyl(boat, 0x213645, -0.53, 2.32, 0, 0.051, 1.31)
  glow(boat, 0xe9df91, -0.53, 2.94, 0, 1.03, 1.03, 0.87)
  glow(boat, 0xffc463, 0, 1.24, 0.89, 3, 2, 0.44)
  for (let i = -8; i < 9; i++) box(land, 0x926547, 0, 0.52, i * 0.473 + 6.63, 14, 0.25, 0.452)
  for (const s of [-1, 1]) {
    palm(land, 6.29 * s, 3.51, s === 1 ? 7.7 : 6.4)
    cyl(land, 0x745144, s * 3.14, 1.06, 3.38, 0.171, 2.6)
    lit(cyl(land, 0xffda8b, s * 3.14, 2.45, 3.38, 0.185, 0.42), 0xffce71)
    cyl(land, 0x323349, s * 3.14, 2.74, 3.38, 0.33, 0.14, 0)
    glow(land, 0xff9f44, s * 3.14, 2.45, 3.57, 2, 2, 0.87)
    for (let j = 0; j < 3; j++) box(land, 0x594443, s * (4.12 + j * 1.56), 1.67, 3.38, 0.19, 2.04, 0.19)
    rod(land, 0x926547, [s * 3.14, 2, 3.38], [s * 7.44, 2, 3.38], 0.077)
  }
  batch(land)
  batch(boat)
  return {
    scene,
    frame(t, reduced, cam, aspect) {
      clock.value = reduced ? 0 : t
      boat.rotation.x = reduced ? 0 : Math.sin(t * 1.57) * 0.078
      boat.position.y = 0.038 + Math.sin(clock.value * 2.1) * 0.054
      boat.position.x = 4.37 + Math.sin(clock.value * 0.31) * 0.25
      cam.position.set(0, 2.88, Math.max(9.5, 6.7 / aspect) + (reduced ? 0 : 0.9 * Math.exp(-0.21 * t)))
      cam.lookAt(0, 2.55, -12)
    },
  }
}
