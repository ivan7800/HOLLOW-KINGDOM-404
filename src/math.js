export const TAU = 2 * Math.PI,
  clamp = (v, a, b) => Math.max(a, Math.min(v, b)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z),
  wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v)),
  front = (p, t, arc) => Math.abs(wrap(bearing(p, t) - p.yaw)) <= arc
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const bi = (s, en) => String(s).split('|')[en ? 1 : 0] || String(s).split('|')[0]
