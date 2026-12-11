import { items } from '../data/items.js'
import { foes, bosses } from '../data/foes.js'
import { people, endings } from '../data/people.js'
import { regions } from '../data/regions.js'
import { world } from '../src/world.js'
import assert from 'node:assert/strict'
import { ids } from '../src/economy.js'
let all = regions.map((_, i) => world(i)),
  objects = all.flatMap((w) => w.objects),
  foeTypes = new Set(all.flatMap((w) => w.spawns.filter((e) => !e.boss).map((e) => e.n)))
let totals = {
  regions: all.length,
  gear: [0, 1, 2, 3, 4, 5].map(ids).map((l) => l.length),
  species: foeTypes.size,
  main: all.flatMap((w) => w.spawns.filter((e) => e.boss === 1)).length,
  optional: all.flatMap((w) => w.spawns.filter((e) => e.boss === 2)).length,
  npc: objects.filter((o) => o.kind === 'npc').length,
  quests: people.length,
  caches: objects.filter((o) => o.kind === 'cache').length,
  endings: endings.length,
}
console.log(totals)
assert.deepEqual(totals, {
  regions: 12,
  gear: [40, 20, 25, 30, 30, 50],
  species: 40,
  main: 12,
  optional: 8,
  npc: 20,
  quests: 25,
  caches: 100,
  endings: 5,
})
for (let w of all) {
  assert(w.secretDoor && w.relic && w.chamber.cells.length===11)
  assert(w.relic.id<48, 'save ID budget')
  assert.equal(w.objects.filter(o=>o.kind==='rite').length,1)
  assert.equal(w.rite.id,w.objects.length-3)
  assert.equal(w.secretDoor.id,w.rite.id+1)
  assert.equal(w.relic.id,w.rite.id+2)
  assert.equal(w.objects[w.rite.id],w.rite)
  for (let e of w.spawns) assert((e.boss ? bosses : foes)[e.n])
  for (let n of w.solution) assert(w.objects.some((o) => o.kind === 'rune' && o.val === +n))
}
for (let group of [
  foes,
  bosses,
  regions,
  endings,
  ...[0, 1, 2, 3, 4, 5].map((i) => ids(i).map((k) => [items[k].name])),
]) {
  assert.equal(new Set(group.map((x) => x[0])).size, group.length)
  for (let [name] of group) assert(name.includes('|'))
}
for (let item of Object.values(items)) assert(item.lore.includes('|') && item.price > 0)
console.log('Content references OK')
