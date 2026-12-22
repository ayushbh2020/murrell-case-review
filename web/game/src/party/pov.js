import * as T from 'three'
import { node, rod, lump, batch } from '../craft.js'
const { clamp } = T.MathUtils
export function perspective(scene, withArms = true) {
  const arms = (withArms ? [-1, 1] : []).map((s) => {
    const g = node(scene)
    const wrist = [s * 0.47, 1.57, -1.54]
    rod(g, 0x128d8a, [s * 0.51, 1.21, -2.39], [s * 0.473, 1.416, -1.974], 0.164, 0.132, 9)
    rod(g, 0xf6b442, [s * 0.473, 1.416, -1.974], [s * 0.468, 1.44, -1.886], 0.135, 0.124, 9)
    rod(g, 0xbb754e, [s * 0.468, 1.44, -1.886], wrist, 0.111, 0.083, 9)
    rod(g, 0x183447, [s * 0.469, 1.52, -1.655], [s * 0.47, 1.556, -1.582], 0.11, 0.106, 9)
    lump(g, 0xc8895b, s * 0.47, 1.57, -1.46, 0.112, 0.076, 0.128)
    for (let i = 0; i < 4; i++)
      rod(
        g,
        0xc8895b,
        [s * (0.411 + i * 0.039), 1.559, -1.427],
        [s * (0.395 + i * 0.047), 1.474, -1.282 - i * 0.016],
        0.029,
        0.021,
        7,
      )
    rod(g, 0xc8895b, [s * 0.411, 1.57, -1.479], [s * 0.323, 1.487, -1.412], 0.039, 0.032)
    return batch(g)
  })
  let lookedAround = false
  let yaw = -Math.PI,
    pitch = -0.241
  const focus = new T.Vector3()
  return {
    get angle() {
      return yaw
    },
    get lookedAround() {
      return lookedAround
    },
    look(dx, dy) {
      lookedAround = true
      yaw -= dx * 0.0063
      pitch = clamp(pitch - dy * 0.005, -1.19, 0.87)
    },
    follow(pos, q, dt) {
      if (!q || lookedAround) return
      const angle = Math.atan2(pos.x - q.x, pos.z - q.z) - yaw
      yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * 5))
    },
    aim(pos, q) {
      lookedAround = false
      yaw = q ? Math.atan2(pos.x - q.x, pos.z - q.z) : -Math.PI
      pitch = q ? -0.135 : -0.235
    },
    show(enabled, atDecks, t, cam, pos, walking, cycle) {
      for (const [i, a] of arms.entries()) {
        a.visible = enabled && atDecks
        if (a.visible) {
          a.position.x = Math.sin(2.51 * t + i) * 0.057
          a.position.y = 0.017 + Math.cos(5 * t + i) * 0.021
        }
      }
      if (!enabled) return
      cam.position.set(pos.x, 2.048 + (walking ? Math.sin(cycle * 2) * 0.036 : 0), pos.z)
      focus.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
      cam.lookAt(focus.add(cam.position))
    },
  }
}
