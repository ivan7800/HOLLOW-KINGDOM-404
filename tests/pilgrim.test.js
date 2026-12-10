import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { go, travel } from './route.js'
import { equip, stats } from '../src/rpg.js'
import { condition } from '../src/quests.js'
import { vows } from '../data/people.js'
import { upgrade, buy } from '../src/economy.js'
import { encode, decode } from '../src/save.js'
import { world } from '../src/world.js'
function count(g) {
  return Object.entries(g.s.zones).reduce(
    (sum, [k, r]) =>
      sum + world(+k).objects.filter((o) => o.kind === 'cache' && r.taken.includes(o.id)).length,
    0,
  )
}
function trip(g, i) {
  let s = g.s
  go(g, 'npc', i)
  g.quest(i)
  go(g, 'altar')
  if (i) upgrade(s)
  for (let k = 0; k < 3; k++) buy(s, 'i0')
  go(g, 'tablet', 0)
  go(g, 'cache', 4)
  go(g, 'stone')
  g.chooseStone(true)
  while (s.points) {
    s.attrs[s.points % 3 === 1 ? 0 : 2]++
    s.points--
  }
  go(g, 'chest', 0)
  if (!i) equip(s, 'w1')
  go(g, 'key')
  go(g, 'trap', 2)
  if (g.r.veil) go(g, 'cache', 1)
  go(g, 'trap', 1)
  go(g, 'cache', 5)
  if (i < 8) {
    go(g, 'npc', 12 + i)
    g.quest(12 + i)
  }
  go(g, 'spring')
  go(g, 'lever')
  go(g, 'tablet', 1)
  go(g, 'cache', 7)
  go(g, 'cache', 2)
  go(g, 'rune', 1)
  go(g, 'cache', 6)
  go(g, 'mist')
  go(g, 'cache', 0)
  for (let j = 0; j < 10 && g.r.runes !== g.w.solution; j++)
    go(g, 'rune', +g.w.solution[g.r.runes.length])
  go(g, 'gate')
  go(g, 'cache', 3)
  if (i % 3 === 0) go(g, 'cache', 8)
  go(g, 'next')
}
test('pilgrimage · every crypt and relic, quest returns, alternate endings', () => {
  let g = new Game()
  for (let i = 0; i < 12; i++) {
    trip(g, i)
    console.log('pilgrimage', i + 1, Math.round(g.s.life), g.s.corruption, count(g))
  }
  assert(g.finish(2))
  assert(g.finish(4))
  assert(!g.finish(1))
  for (let i = 0; i < 12; i++) {
    g.enter(i, 'front')
    go(g, 'altar')
    if (!i) {
      go(g, 'cache', 1)
    }
    go(g, 'npc', i)
    if (i === 4) while (g.s.bag.i1 < 2 && buy(g.s, 'i1')) {}
    g.quest(i)
    assert.equal(g.s.quests[i], 2, 'quest ' + i)
    if (i < 8) {
      go(g, 'npc', i + 12)
      g.quest(i + 12)
      assert.equal(g.s.quests[i + 12], 2, 'quest ' + (i + 12))
    }
    let extra = vows.findIndex((v) => v[0] === i)
    if (extra >= 0) {
      go(g, 'npc', i)
      g.quest(20 + extra)
      g.quest(20 + extra)
      assert.equal(g.s.quests[20 + extra], 2, 'extra ' + extra)
    }
  }
  assert.equal(count(g), 100)
  assert(g.finish(3))
  for (let i = 0; i < 7; i++) {
    assert(buy(g.s, 'i3'))
    g.use('i3')
    for (let t = 0; t < 45; t++) g.tick(1 / 60)
  }
  assert(g.finish(1))
  assert(g.finish(0))
  let copy = decode(encode(g.s))
  assert.equal(copy.ends.length, 5)
  assert.equal(Object.values(copy.quests).filter((n) => n === 2).length, 25)
})
