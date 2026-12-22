import * as T from 'three'
import { box, node, sign } from '../craft.js'
import { person } from '../street.js'
import { light, strip, wash, framingDistance } from './props.js'
import { patio } from './restaurant.js'
import { deputy } from './stage.js'
import { gordonActor } from './gordonShots.js'

const { lerp, smoothstep } = T.MathUtils

// A simplified reminder of the hearing date, distinct from either original claim.
function hearingOrder(scene) {
  const sheet = node(scene)
  box(sheet, 0xe2b67e, -0.02, -0.02, -0.019, 0.62, 0.77, 0.02).rotation.z = 0.058
  strip(sheet, 0xfff3d6, 0, 0, 0, 0.62, 0.78, 0.017)
  sign(sheet, 'COURT ORDER', 0, 0.25, 0.011, 0.59, 0.145, '#176a64', '#fff3d6')
  sign(sheet, 'APR 27', 0, 0.03, 0.011, 0.51, 0.19, '#fff3d6', '#282538')
  sign(sheet, '8:00 AM', 0, -0.12, 0.011, 0.37, 0.1, '#fff3d6', '#834839')
  for (let i = 0; i < 3; i++)
    strip(sheet, 0xbd9676, 0, -0.22 - i * 0.04, 0.012, 0.46, 0.014, 0.003)
  return sheet
}

export function gordonVisit() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xffd79c)
  scene.fog = new T.FogExp2(0xf8ba8e, 0.021)
  wash(scene, 0xfff3e4, 0xffc1a5, 0xffdb9e, -7, 5, 4, 1.86, 1.43)
  patio(scene)
  // Two diners at each of the tables beside the path to the counter.
  for (const side of [-1, 1]) {
    for (const seat of [-1, 1]) {
      const guest = person(scene, 4.5 * side, -0.2 + 1.58 * seat)
      guest.root.rotation.y = seat > 0 ? Math.PI : 0
      guest.root.scale.setScalar(1.04)
      guest.torso.rotation.y = side * seat * 0.32
      for (const { arm, leg } of guest.limbs) {
        arm.rotation.x = -1.44
        leg.rotation.x = -1.57
      }
    }
  }
  light(scene, 0xffc77f, 0.4, 3.4, 0.2, 5, 5)
  const officer = deputy(scene)
  const gordon = gordonActor(scene, 0.89, 2)
  const sheet = hearingOrder(scene)
  const give = officer.limbs[0].arm
  const take = gordon.limbs[1].arm
  const from = new T.Vector3()
  const to = new T.Vector3()
  return {
    scene,
    frame(t, reduce, cam, aspect, beat, { room }) {
      const time = reduce ? 4.1 : t
      const walk = smoothstep(time, 0, 2.45)
      const reach = smoothstep(time, 2, 3.55)
      const accept = smoothstep(time, 2.84, 3.98)
      const pass = smoothstep(time, 3.98, 4.32)
      const release = smoothstep(time, 4.35, 5.72)
      const read = smoothstep(time, 4.45, 6.42)

      officer.root.position.set(lerp(-2.65, -0.87, walk), 0, 2)
      officer.root.rotation.y = 1.57 - 0.19 * walk - 0.19 * release
      officer.walk(walk * Math.PI * 3, 0.61 * Math.sin(walk * Math.PI), time)
      gordon.root.rotation.y = -1.38 + read * 0.46
      gordon.walk(0, 0, time)
      give.rotation.x = -0.8 - 0.76 * reach + 1.52 * release
      take.rotation.x = -0.06 - 1.35 * accept + 0.25 * read
      // Anchor the two edges to the actors’ hands. Jumping back on the replay bar
      // computes the same pose without relying on a previously played frame.
      give.localToWorld(from.set(0, -0.63, 0.05))
      take.localToWorld(to.set(0, -0.63, 0.05))
      from.x += 0.26
      to.x -= 0.26
      sheet.position.lerpVectors(from, to, pass)
      sheet.position.y += 0.137
      sheet.position.z += 0.087
      sheet.rotation.set(-0.18 - 0.46 * read, 0.13 - 0.31 * read, -0.15 + 0.17 * reach + 0.14 * read)

      const close = smoothstep(time, 1.35, 4.18)
      const width = lerp(11.5, 3.62, close)
      const height = lerp(6, 2.96, close)
      const d = framingDistance(cam, width, height, room)
      const x = lerp(-0.15, 0, close) + 0.24 * read
      const lift = smoothstep(0.77 - aspect, 0, 0.37) * close
      cam.position.set(x + 0.52 - 0.83 * close, 2.09 + 0.12 * d + 0.88 * lift, d + 2.25)
      cam.lookAt(x, lerp(2.27, 1.39, close), 2.24)
    },
  }
}
