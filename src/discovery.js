import { echoes, clues } from '../data/echoes.js'
import { world } from './world.js'
import { bi } from './math.js'
export function traces(s, id) {
  const zone = s.zones[id]
  const caches = world(id).objects.filter((o) => o.kind === 'cache')
  const missing = caches.filter((o) => !zone?.taken.includes(o.id))
  return {
    id,
    total: caches.length,
    found: caches.length - missing.length,
    clue: clues[missing[0]?.val],
    title: echoes[id][0],
  }
}
export function passage(t, en) {
  const lines = bi(echoes[t.id][1], en).split(/(?<=\.) /u)
  let count =
    t.found === t.total
      ? lines.length
      : Math.min(lines.length - 1, Math.ceil((t.found / t.total) * (lines.length - 1)))
  return lines.slice(0, count).join(' ') + (count === lines.length ? '' : ' …')
}
