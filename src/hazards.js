import { cell, loc } from './physics.js'
import { spawn, damage } from './combat.js'
export function hazards(g, dt, run) {
  let w = g.w,
    s = g.s,
    tile = w.tiles.get(cell(s.x, s.z)),
    court = tile?.type === 'court',
    kind = w.hazard
  g.weather = (g.weather || 0) + dt
  if (kind === 'noise' && run) g.noise = 1
  if (kind === 'vault' && g.block) s.mana += dt * 5
  if (kind === 'thorns' && court && !g.moving && g.weather > 2.2) {
    damage(g, 9, null, 4)
    g.weather = 0
  }
  if (kind === 'pollen' && court && g.weather > 5 && g.immune === 0) {
    g.poison = 3
    g.weather = 0
    g.msg('Polen · Usa salvia|Pollen · Use sage')
  }
  if (kind === 'mirror' && g.danger && !g.r.dead.includes(91) && !g.mobs.find((x) => x.id === 91)) {
    g.mobs.push(spawn({ ...loc(1, -4), n: 31, boss: 0 }, 91, w.id))
    g.sound('roar')
  }
  if (
    ((kind === 'quake' && court) || (kind === 'pulse' && g.danger)) &&
    g.weather > (kind === 'quake' ? 4.5 : 5.5)
  ) {
    g.weather = 0
    g.sound('stone')
    g.fields.push({ x: s.x, z: s.z, r: 2.38, t: 1.75, el: 1, power: 21 })
  }
  if (kind === 'water' && court) return 0.62
  return 1
}
