import { people, vows } from '../data/people.js'
import { grant, xp } from './rpg.js'
import { ids } from './economy.js'
import { world } from './world.js'
const site = (id) => (id >= 20 ? vows[id - 20][0] : id % 12)
const cacheCount = (r, w) =>
  w.objects.filter((o) => o.kind === 'cache' && r.taken.includes(o.id)).length
export function condition(g, id) {
  let s = g.s,
    r = g.r,
    w = g.w,
    z = Object.entries(s.zones)
  if (site(id) !== w.id) return false
  if (id >= 20)
    return [
      z.filter(([, r]) => r.veil).length >= 4,
      z.filter(([, r]) => r.read.includes(1)).length >= 6,
      z.filter(([, r]) => r.side).length >= 5,
      z.reduce((n, [i, r]) => n + cacheCount(r, world(+i)), 0) >= 30,
      z.filter(([, r]) => r.bridge).length === 12,
    ][id - 20]
  let taken = (k, v) =>
    w.objects.filter((o) => o.kind === k && (v === undefined || v === o.val) && r.taken.includes(o.id))
      .length
  return !!(
    {
      read: r.read.includes(1),
      water: s.bag.i1 >= 2,
      ore: s.bag.i2 >= 3,
      four: taken('cache') >= 4,
      traps: taken('trap') >= 2,
      hidden: taken('cache', 0),
      runes: r.runes === w.solution,
      spring: taken('spring'),
    }[people[id][3]] ?? r[people[id][3]]
  )
}
export function quest(g, id) {
  let s = g.s
  if (!people[id] || site(id) !== s.zone) return
  if (!s.quests[id]) s.quests[id] = 1
  else if (s.quests[id] === 1 && condition(g, id)) {
    let k = people[id][3]
    if (k === 'ore') s.bag.i2 -= 3
    if (k === 'water') s.bag.i1 -= 2
    s.quests[id] = 2
    s.coins += 35
    xp(s, 48)
    let set = ids(id % 2 ? 3 : 4)
    grant(s, set[(id + 2) % set.length])
  }
  g.checkpoint()
}
