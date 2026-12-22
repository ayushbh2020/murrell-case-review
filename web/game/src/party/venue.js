import * as T from 'three'
import { person } from '../street.js'
import { streets, distance } from '../navigation.js'
import { trail } from '../era.js'
import { perspective } from './pov.js'

export const floors = {
  venice: {
    spawn: { x: 2.2, z: 5.12 },
    target: { x: -3.92, z: 0.52 },
    next: 'sunlight',
    walls: [
      { x: 2.55, z: -3.6, w: 5.05, d: 2.24 },
      { x: -5.09, z: -2.28, w: 2.46, d: 1.71 },
      { x: 8.46, z: 0, w: 1.85, d: 3.01 },
      { x: -10.5, z: 0, w: 1.69, d: 4.5 },
    ],
  },
  restaurant: {
    spawn: { x: -1.03, z: 5.32 },
    target: { x: -0.24, z: -0.68 },
    next: 'handoff',
    walls: [
      { x: 0, z: -2.89, w: 2.26, d: 0.82 },
      ...[-1, 1].flatMap((s) => [
        { x: 4.52 * s, z: 1.69, w: 1.69, d: 3.02 },
        { x: 3.06 * s, z: -2.38, w: 0.66, d: 0.72 },
        { x: 6.92 * s, z: -2.6, w: 0.48, d: 1 },
      ]),
    ],
  },
  ecoboom: {
    spawn: { x: -1.62, z: 5.22 },
    target: { x: 1.16, z: 0.67 },
    next: 'tally',
    walls: [
      { x: 0.74, z: -1.86, w: 3.02, d: 1.92 },
      { x: -4.88, z: -1.64, w: 2.52, d: 2.31 },
      { x: 5.66, z: -1.22, w: 1.91, d: 2.43 },
      { x: 0, z: -4.46, w: 8, d: 1.56 },
    ],
  },
  garage: {
    spawn: { x: -2.21, z: 4.92 },
    target: { x: 3.52, z: 1.48 },
    next: 'lift',
    walls: [
      { x: 0, z: -1.09, w: 3.13, d: 2.05 },
      { x: 4.66, z: -2.13, w: 1.78, d: 2.35 },
      { x: -5.5, z: -2.48, w: 1.49, d: 2.44 },
      { x: -7.5, z: 2, w: 0.5, d: 5.43 },
      { x: 7.43, z: 2, w: 0.5, d: 5.46 },
    ],
  },
}
export function floorFor(id) {
  const lim = id === 'venice' ? 10 : 7
  return streets([...floors[id].walls, { x: 0, z: -5, w: 12, d: 1.5 }], lim, 6)
}
// Indoor and outdoor venues use the same walk-in gesture as the desert yard.
export function venue(scene, id) {
  const spec = floors[id],
    nav = floorFor(id),
    eyes = perspective(scene, false)
  const jeff = person(scene, 0, 0, true),
    pos = jeff.root.position
  const draw = trail(scene)
  let cycle = 0
  function bind(walk) {
    pos.set(spec.spawn.x, 0, spec.spawn.z)
    jeff.root.rotation.y = Math.atan2(spec.target.x - pos.x, spec.target.z - pos.z)
    walk.bind(pos, nav)
  }
  function explore(t, reduce, cam, aspect, { phase, dt, walk, first }) {
    const active = id === phase
    draw(pos, active ? spec.target : null, nav, reduce ? 0 : t, true)
    jeff.root.visible = active && !first
    if (!active) return
    const dir = walk.step(dt, pos)
    if (dir !== false) {
      cycle += dt * 9
      jeff.root.rotation.y = dir
    }
    jeff.walk(cycle, dir === false ? 0 : 1, t)
    const narrow = T.MathUtils.clamp(0.98 / aspect, 1, 1.44)
    if (first) {
      if (!reduce) eyes.follow(pos, walk.waypoint, dt)
      eyes.show(true, false, t, cam, pos, dir !== false && !reduce, cycle)
    } else {
      const x = pos.x * 0.26,
        z = (pos.z - spec.spawn.z) * 0.32
      // Keep Jeff's feet and the gold trail above the captions on a wide display.
      const wide = T.MathUtils.smoothstep(aspect, 0.8, 1.26)
      const depth = id === 'garage' ? 15.12 : 15.46
      cam.position.set(
        x + 1.03,
        (id === 'garage' ? 6.36 : 6.62) * narrow,
        (depth + 3.46 * wide) * narrow + z,
      )
      cam.lookAt(x, id === 'garage' ? 0.94 - 0.54 * wide : 0.51 - 0.285 * wide, z + 1.79)
    }
    return distance(pos, spec.target) < 0.9
  }
  return { bind, eyes, pos, explore }
}
