import { bounds } from './places.js'
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const markerRadius = 1.47

// Remember an occupied marker even while a dialog is open. It can fire again
// only after the player leaves, so closing a case doesn't reopen it.
export function walkInTrigger() {
  let occupied = null
  return (pos, marker, walked) => {
    const d = marker ? distance(pos, marker) : Infinity
    if (marker !== occupied || d > markerRadius + 0.55) occupied = null
    if (d > markerRadius || occupied) return false
    occupied = marker
    return walked
  }
}

export function streets(walls, maxX = bounds.x + 3, maxZ = bounds.z + 3) {
  const W = maxX * 2 + 1,
    H = maxZ * 2 + 1
  const free = (x, z) =>
    Math.abs(x) <= maxX &&
    Math.abs(z) <= maxZ &&
    !walls.some((w) => Math.abs(x - w.x) < w.w && Math.abs(z - w.z) < w.d)
  const pos = (i) => ({ x: (i % W) - maxX, z: Math.floor(i / W) - maxZ })
  const grid = Array.from({ length: W * H }, (_, i) => {
    const { x, z } = pos(i)
    return free(x, z)
  })
  // Check the entire segment. A lamp or a palm can fit between grid points.
  function clear(a, b) {
    if (!free(b.x, b.z)) return false
    const dx = b.x - a.x,
      dz = b.z - a.z
    for (const w of walls) {
      if (
        Math.max(a.x, b.x) <= w.x - w.w ||
        Math.min(a.x, b.x) >= w.x + w.w ||
        Math.max(a.z, b.z) <= w.z - w.d ||
        Math.min(a.z, b.z) >= w.z + w.d
      )
        continue
      if (!dx || !dz) return false
      const ax = (w.x - w.w - a.x) / dx,
        bx = (w.x + w.w - a.x) / dx
      const az = (w.z - w.d - a.z) / dz,
        bz = (w.z + w.d - a.z) / dz
      if (Math.max(Math.min(ax, bx), Math.min(az, bz)) <= Math.min(Math.max(ax, bx), Math.max(az, bz)))
        return false
    }
    return true
  }
  const neighbors = grid.map((ok, i) =>
    ok
      ? [i + W, i - W, i + 1, i - 1].filter(
          (j) => grid[j] && Math.abs((j % W) - (i % W)) <= 1 && clear(pos(i), pos(j)),
        )
      : [],
  )
  function closest(p, visible) {
    let best = -1,
      d = Infinity
    // A character walking along a pavement can normally reach the closest grid
    // node directly. Only search farther when a wall hides that node.
    const x = Math.round(p.x),
      z = Math.round(p.z),
      i = (z + maxZ) * W + x + maxX
    if (Math.abs(x) <= maxX && Math.abs(z) <= maxZ && grid[i] && (!visible || clear(p, { x, z })))
      return i
    for (let i = 0; i < grid.length; i++)
      if (grid[i]) {
        const q = pos(i),
          cost = (p.x - q.x) ** 2 + (p.z - q.z) ** 2
        if (cost < d && (!visible || clear(p, q))) {
          best = i
          d = cost
        }
      }
    return best
  }
  // Flood the walkable grid, then cut corners only along unobstructed sight lines.
  function route(a, b) {
    if (clear(a, b)) return [b]
    const start = closest(a, true),
      end = closest(b, false)
    if (start < 0 || end < 0) return []
    const prev = new Int32Array(grid.length).fill(-1),
      queue = [start]
    prev[start] = start
    for (let k = 0; k < queue.length && prev[end] < 0; k++) {
      const i = queue[k]
      for (const j of neighbors[i]) {
        if (prev[j] >= 0) continue
        prev[j] = i
        queue.push(j)
      }
    }
    if (prev[end] < 0) return []
    const path = []
    if (clear(pos(end), b)) path.push(b)
    for (let j = end; j !== start; j = prev[j]) path.push(pos(j))
    path.push(pos(start))
    const result = []
    let prevPoint = a
    while (path.length) {
      const i = path.findIndex((q) => clear(prevPoint, q))
      if (i < 0) return []
      prevPoint = path[i]
      result.push(prevPoint)
      path.length = i
    }
    return result
  }
  return { route, free, clear }
}
