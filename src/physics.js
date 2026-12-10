import { clamp, dist } from './math.js'
export const U = 2.6,
  cell = (x, z) => Math.round(x / U) + ',' + Math.round(z / U),
  loc = (x, z) => ({ x: x * U, z: z * U })
export function height(z) {
  return (
    Math.round(clamp((3 - z / U) / 3, 0, 1) * 10) * 0.135 +
    Math.round(clamp((-z / U - 15) / 3, 0, 1) * 12) * 0.15
  )
}
export function free(w, x, z, r = 0.29, ignore = null) {
  for (let a of [-r, r])
    for (let b of [-r, r]) {
      let k = cell(x + a, z + b)
      if (!w.tiles.has(k) || w.closed.has(k)) return false
    }
  for (let o of w.solid)
    if (o !== ignore && Math.abs(o.x - x) < 1.5 && Math.hypot(x - o.x, z - o.z) < o.r + r) return false
  return true
}
export function walk(w, p, dx, dz, r = 0.3) {
  let n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.25))
  for (let i = 0; i < n; i++) {
    if (free(w, p.x + dx / n, p.z, r)) p.x += dx / n
    if (free(w, p.x, p.z + dz / n, r)) p.z += dz / n
  }
}
export function sight(w, a, b, r = 0.01) {
  const n = Math.ceil(dist(a, b) / 0.32)
  for (let i = 1; i < n; i++)
    if (!free(w, a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, r)) return false
  return true
}
// Precompute clear links at character width. Gates change per save, columns never do.
function staticLinks(w) {
  let result = new Map(),
    layout = { ...w, closed: new Set() }
  for (let [k, a] of w.tiles) {
    let links = []
    for (let [dx, dz] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      let key = cell(a.x + dx * U, a.z + dz * U),
        b = w.tiles.get(key)
      if (b && free(layout, b.x, b.z, 0.36) && sight(layout, a, b, 0.36)) links.push(key)
    }
    result.set(k, links)
  }
  return result
}
export function path(w, p, q) {
  w.links ??= staticLinks(w)

  const start = cell(p.x, p.z),
    end = cell(q.x, q.z),
    queue = [start],
    seen = new Map([[start, null]])
  for (let i = 0; i < queue.length; i++) {
    let k = queue[i]
    if (k === end) {
      let l = []
      for (; k !== start; k = seen.get(k)) l.push(w.tiles.get(k))
      return l.reverse()
    }
    let c = w.tiles.get(k)
    if (!c) continue
    for (let next of w.links.get(k)) {
      if (!seen.has(next) && w.tiles.has(next) && !w.closed.has(next)) {
        queue.push(next)
        seen.set(next, k)
      }
    }
  }
  return []
}

export function waypoint(w, p, dest, r = 0.34) {
  if (w.closed.has(cell(dest.x, dest.z)) && ['mist', 'veil'].includes(dest.kind))
    dest = { x: dest.x + (dest.kind === 'mist' ? 2.18 : -2.18), z: dest.z }
  if (sight(w, p, dest, r)) return dest
  let way = path(w, p, dest)
  for (let i = Math.min(3, way.length - 1); i >= 0; i--) if (sight(w, p, way[i], r)) return way[i]
  let centre = w.tiles.get(cell(p.x, p.z))
  if (centre && dist(p, centre) > 0.18 && sight(w, p, centre, r)) return centre
  let target = way[0] || dest,
    best = Infinity,
    move
  for (let i = 0; i < 16; i++) {
    let step = {
      x: p.x + Math.sin((i * Math.PI) / 8) * 1.06,
      z: p.z + Math.cos((i * Math.PI) / 8) * 1.06,
    }
    if (!free(w, step.x, step.z, r) || !sight(w, p, step, r)) continue
    let score = dist(step, target) + (sight(w, step, target, r) ? 0 : 4)
    if (score < best) {
      best = score
      move = step
    }
  }
  return move || target
}
