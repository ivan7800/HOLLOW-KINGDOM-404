import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { damage, strike } from '../src/combat.js'
import { route, go } from './route.js'
test('first crossing via movement, loot, real combat, runes, gate, boss and passage', () => {
  let g = new Game()
  route(g)
  assert(g.s.zones[0].boss)
})
test('parry, backstab, evasion, combat timing', () => {
  let g = new Game(),
    p = g.s,
    e = g.mobs[0]
  g.tick(0.016, { block: true })
  damage(g, 20, e)
  assert.equal(p.life, 120)
  assert(g.riposte > 0)
  p.yaw = Math.PI
  damage(g, 20, e)
  assert(p.life < 120)
  let v = p.life
  g.tick(0.02, { dodge: true })
  damage(g, 20, e)
  assert.equal(v, p.life)
})
test('a closed door blocks a strike', () => {
  let g = new Game(),
    p = g.s,
    e = g.mobs[0]
  p.z = -45.2
  e.z = -48.4
  strike(g, 'heavy', 1)
  for (let i = 0; i < 60; i++) g.tick(1 / 60)
  assert.equal(e.hp, e.max)
})
test('talk, secret, magic cast, repair, stone and altar', () => {
  let g = new Game()
  go(g, 'npc', 0)
  g.quest(0)
  assert.equal(g.s.quests[0], 1)
  g.tick(0.02, { magic: true })
  assert(g.s.mana < 64)
  go(g, 'stone')
  g.chooseStone(true)
  assert.equal(g.s.corruption, 20)
  go(g, 'mist')
  assert(g.r.mist)
  go(g, 'cache', 0)
  assert(g.r.taken.length)
  go(g, 'key')
  go(g, 'npc', 0)
  g.quest(0)
  assert.equal(g.s.quests[0], 2)
  go(g, 'altar')
  assert.equal(g.s.life, 120)
})
