import * as T from 'three'
import { node, box, cyl, rod, batch } from '../craft.js'
import { strip, glow, light } from './props.js'

const { smoothstep: smooth, lerp } = T.MathUtils
const pi = Math.PI
const still = { arrival: 6.76, refusal: 2.8, volume: 1.9, trespass: 3.9, cuffs: 2.03, arrest: 4.54 }

// The deputy reported a reduction, not silence. The mix, slider and stage meters move together.
export function musicLevel(phase, age) {
  if (phase === 'volume') return 1 - 0.83 * smooth(age, 0.94, 1.94)
  if (phase === 'trespass' || phase === 'cuffs' || phase === 'arrest') return 0.17
  return phase === 'ruling' ? 0 : 1
}

// Only a hand is visible in the insert. The testimony doesn't identify who lowered the volume.
function mixerInsert(scene) {
  const slider = node(scene, 0, 1.455, -1.53)
  box(slider, 0x171827, 0, 0, 0, 0.168, 0.082, 0.107)
  strip(slider, 0xf5efca, 0, 0.044, 0, 0.161, 0.01, 0.02)
  const rail = node(scene, 0, 1.392, -1.32)
  box(rail, 0x536074, 0, 0, 0, 0.068, 0.014, 0.74)
  box(rail, 0x0c0b20, 0, 0.008, 0, 0.029, 0.011, 0.71)
  const bars = []
  for (let i = 0; i < 10; i++) {
    bars.push(
      strip(rail, i > 7 ? 0xffb250 : 0x42f0ce, -0.064, 0.018, 0.32 - i * 0.07, 0.032, 0.014, 0.038),
    )
  }
  const palm = node(slider)
  box(palm, 0xad6e50, 0.038, 0.114, 0.14, 0.223, 0.13, 0.213)
  for (let i = 0; i < 4; i++) {
    const x = -0.038 + i * 0.052
    rod(
      palm,
      0xc98862,
      [x, 0.123, 0.11],
      [x - 0.015, 0.078, i === 0 || i === 3 ? 0.004 : -0.021],
      0.029,
      0.024,
    )
  }
  rod(palm, 0xce8962, [-0.04, 0.118, 0.166], [-0.122, 0.07, 0.049], 0.046, 0.031)
  rod(palm, 0x34435b, [0.056, 0.133, 0.226], [0.31, 0.396, 1.52], 0.117, 0.19)
  rod(palm, 0xefa551, [0.065, 0.14, 0.273], [0.075, 0.148, 0.32], 0.124, 0.126)
  batch(palm)
  return (active, age, level) => {
    slider.position.z = -1.53 + 0.59 * (1 - level)
    bars.forEach((bar, i) => (bar.visible = i < Math.round(level * 10)))
    palm.visible = active && age < 2.68
    const lift = 1 - smooth(age, 0.13, 0.83) + smooth(age, 2.07, 2.68)
    palm.position.set(lift * 0.27, lift * 0.48, lift * 0.49)
  }
}

function handcuffs(dj) {
  const cuffs = node(dj.torso, 0, 0.23, -0.305)
  for (const s of [-1, 1]) {
    const ring = cyl(cuffs, 0xacb5c5, s * 0.132, 0, 0, 0.143, 0.08, 0.143, 16)
    ring.rotation.x = 0.68
  }
  box(cuffs, 0x647185, 0, 0, 0, 0.28, 0.05, 0.06)
  return batch(cuffs)
}

function pose(actor, x, z, yaw, time, gait = 0) {
  actor.root.position.set(x, 0, z)
  actor.root.rotation.y = yaw
  actor.walk(time * 8.7, gait, time)
}

// Frame each shot from its own clock so jumping straight to any point gives the same poses.
export function encounter(scene, dj, patrol) {
  const mixer = mixerInsert(scene)
  const cuffs = handcuffs(dj)
  const focus = new T.Vector3()
  const rim = light(scene, 0x9bbdff, -3.5, 3.2, 2.4, 0, 5.6)
  const glint = glow(scene, 0x91aeff, -2.64, 0.035, 1.12, 4, 4, 0.23, true)
  function clear() {
    dj.torso.rotation.x = 0
    cuffs.visible = glint.visible = false
    rim.intensity = 0
    dj.halo.visible = true
    mixer(false, 0, 1)
    patrol(0, -1, false)
  }
  function shot(phase, age, time, beat, reduced, cam, aspect, level) {
    const t = reduced ? 0 : time
    const a = reduced ? still[phase] : age
    const arrival = phase === 'arrival',
      escort = phase === 'arrest'
    const [deputy, partner] = patrol(t, arrival ? a : 8, reduced)
    dj.torso.rotation.x = deputy.torso.rotation.x = 0
    dj.halo.visible = false
    cuffs.visible = escort
    glint.visible = phase === 'cuffs' || phase === 'trespass'
    rim.intensity = glint.visible ? 6 : 0
    mixer(phase === 'volume', a, level)
    pose(dj, 0, -2.5, 0, t)
    // Keep both faces above the caption and pull back on portrait displays.
    function look(x, y, z, tx, ty, tz, portrait = 0.78) {
      focus.set(tx, ty, tz)
      const distance = Math.max(1, Math.min(1.65, portrait / aspect))
      cam.position.set(x, y, z).sub(focus).multiplyScalar(distance).add(focus)
      // Follow the walk from inside the string lights instead of crossing their cable.
      if (escort) cam.position.z = Math.max(cam.position.z, -3.94)
      if (phase === 'volume') cam.position.z = Math.min(cam.position.z, 4.92)
      cam.lookAt(focus)
    }
    if (arrival) {
      dj.mix(t, reduced ? 0 : beat)
      const view = smooth(a, 1.45, 6.62)
      look(
        1.31 - view * 1.83,
        5.06 - 1.23 * view,
        -8.66 + 1.97 * view,
        0.95 - 1.15 * view,
        1.04,
        3.32 - view * 3.95,
      )
      return
    }
    if (phase === 'refusal') {
      const gesture = smooth(a, 0.32, 1.08) - smooth(a, 1.74, 2.58)
      deputy.limbs[0].arm.rotation.x = -0.11 - gesture * (1.25 + 0.18 * Math.sin(6 * a))
      const no = smooth(a, 1.8, 2.4) - smooth(a, 3.65, 4.24)
      dj.torso.rotation.y = -0.26 + no * 0.22 * Math.sin(a * 7.5)
      dj.limbs[0].arm.rotation.x = -0.12 - no * 1.45
      const push = smooth(a, 0, 5.6)
      look(1.49 - 0.42 * push, 2.91 - 0.39 * push, 2.81 - 0.49 * push, -0.27, 1.36, -1.39, 0.72)
      return
    }
    if (phase === 'volume') {
      if (a < 2.72) {
        look(0.54, 2.94, -2.44 + 0.18 * a, 0, 1.41, -1.26, 0.61)
        return
      }
      // Jeff comes out through the gap between the left speaker and the decks.
      const left = smooth(a, 2.74, 4.74),
        out = smooth(a, 4.61, 6.55)
      const move = smooth(a, 2.8, 5.68)
      pose(
        dj,
        -2.32 * left,
        -2.5 + 2.08 * out,
        -pi * 0.5 * (1 - smooth(a, 4.16, 5.01)),
        t,
        reduced ? 0 : smooth(a, 2.74, 3.04) - smooth(a, 6.18, 6.55),
      )
      pose(
        deputy,
        -0.78 - 1.54 * move,
        0.07 + 1.53 * move,
        pi - 0.29 * (1 - move),
        t,
        reduced ? 0 : Math.sin(pi * move),
      )
      pose(
        partner,
        1.99 - 2.57 * move,
        1.24 + 1.43 * move,
        pi + 0.6,
        t,
        reduced ? 0 : Math.sin(pi * move),
      )
      look(-1.12, 3.68, 4.45, -1.61, 1.12, -1.14, 0.51)
      return
    }
    if (escort) {
      const u = smooth(a, 0.04, 5.75)
      const x = -2.32 + 5.21 * u,
        z = 0.59 + 6.18 * u
      const stride = reduced ? 0 : smooth(a, 0, 0.86) - smooth(a, 4.96, 5.73)
      const turn = 0.7 * (1 - smooth(a, 4.2, 5.68))
      pose(dj, x, z, turn, t, stride)
      for (const { arm, s } of dj.limbs) arm.rotation.set(0.71, 0, -s * 0.56)
      pose(deputy, x - 0.92, z + 0.2, turn + 0.18, t, stride)
      pose(partner, x + 0.95, z - 0.42, turn - 0.36, t, stride)
      deputy.limbs[1].arm.rotation.z = 0.63
      partner.limbs[0].arm.rotation.z = -0.68
      look(x + 1.7 - u * 3.15, 4.37 - u * 1.54, z - 5.13, x, 1.04, z + 0.82, 0.66)
      return
    }
    const reach = phase === 'cuffs'
    const approach = reach ? 1 : smooth(a, 0.42, 2.32)
    const hands = reach ? 1 : smooth(a, 2.36, 3.34)
    const grab = reach ? smooth(a, 0.68, 1.31) : 0
    const push = reach ? smooth(a, 1.77, 2.09) : 0
    const away = reach ? smooth(a, 1.89, 2.65) : 0
    const relax = reach ? smooth(a, 2.19, 3.31) : 0
    pose(
      dj,
      -2.32,
      -0.42 + 0.81 * approach + 0.26 * (push - relax),
      0,
      t,
      reduced ? 0 : Math.sin(pi * approach),
    )
    pose(deputy, -2.32, 1.6 + 0.5 * away, pi, t, reduced ? 0 : Math.sin(pi * away))
    pose(partner, -0.58 - 1.07 * relax, 2.67, pi + 0.61, t, reduced ? 0 : Math.sin(pi * relax))
    dj.torso.rotation.x = 0.13 * (push - relax)
    deputy.torso.rotation.x = -0.16 * Math.sin(pi * away)
    for (const { arm, s } of dj.limbs) {
      const amount = hands * (1 - relax)
      arm.rotation.x = lerp(-0.15, (s === 1 ? -2.07 + 0.41 * grab : -1.69) + 0.24 * push, amount)
      arm.rotation.z = -s * 0.285 * amount
    }
    deputy.limbs[0].arm.rotation.x = -0.12 - 1.84 * (grab - relax)
    deputy.limbs[0].arm.rotation.z = 0.17 * (grab - relax)
    if (reach) look(1.08, 2.12, 0.81, -2.32, 1.34, 0.99 + 0.34 * away, 0.75)
    else look(1.63 - 0.33 * approach, 2.26, 1.47, -2.32, 1.24, 0.57 + 0.44 * approach, 0.78)
  }
  return { clear, shot }
}
