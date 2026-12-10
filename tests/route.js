import { dist, bearing } from '../src/math.js'
import { waypoint, sight, path, cell, loc } from '../src/physics.js'
import { stats, equip } from '../src/rpg.js'
export function travel(g, goal, stop = 1.2, limit = 4500) {
  let p = g.s
  for (let i = 0; i < limit; i++) {
    if (p.life <= 0) throw Error('Death ' + p.zone + '/' + goal.kind)
    let enemies = g.mobs
      .filter((e) => e.hp > 0 && dist(e, p) < 10 && sight(g.w, p, e))
      .sort((a, b) => dist(p, a) - dist(p, b))
    let e = enemies[0]
    if (!e && dist(goal, p) < stop) {
      p.yaw = bearing(p, goal)
      return
    }
    let dest = goal
    if (goal.kind === 'gate' && !g.r.open) dest = { x: 0, z: -17.25 * 2.6 }
    let node = waypoint(g.w, p, dest)
    if (e) {
      let d = dist(p, e)
      p.yaw = bearing(p, e)
      p.pitch = 0
      let useMagic = d > 3 && p.mana >= (g.w.hazard === 'hush' ? 24 : 12)
      g.tick(1 / 30, {
        magic: useMagic,
        light: !useMagic && d < 3,
        z: d > 2.6 && !useMagic ? 1 : 0,
        use: p.life < stats(p).hp * 0.5,
        block: e.state === 'wind' && e.timer < 0.2,
      })
    } else {
      p.yaw = bearing(p, node)
      g.tick(1 / 30, { z: 1, run: true })
    }
  }
  throw Error(
    'Stuck ' +
      p.zone +
      ' ' +
      JSON.stringify({
        x: p.x,
        z: p.z,
        goal,
        mobs: g.mobs.filter((e) => e.hp && dist(e, p) < 10).map((e) => [e.name, e.x, e.z, e.hp]),
      }),
  )
}
export function go(g, k, v) {
  let o = g.w.objects.find((o) => o.kind === k && (v === undefined || o.val === v))
  travel(g, o, ['gate', 'mist', 'veil'].includes(k) ? 2.56 : 1.4)
  if (g.nearby() !== o) throw Error('focus ' + k + ' vs ' + g.nearby()?.kind)
  g.interact()
}
export function route(g) {
  const r = g.r
  go(g, 'npc', g.s.zone)
  go(g, 'chest', 0)
  if (g.s.bag.w1) equip(g.s, 'w1')
  go(g, 'key')
  for (let v of g.w.solution) go(g, 'rune', +v)
  go(g, 'lever')
  go(g, 'gate')
  go(g, 'next')
  if (!r.boss || !r.bridge || !r.key || !r.open) throw Error('Incomplete')
}
