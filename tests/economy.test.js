import test from 'node:test'
import assert from 'node:assert/strict'
import { merchandise, buy, sell, upgrade, craft } from '../src/economy.js'
import { items } from '../data/items.js'
import { initial } from '../src/rpg.js'
import { Game } from '../src/game.js'
test('all stock represented, no free sales, crafting and forge', () => {
  let s = initial()
  assert.deepEqual(
    new Set(Array.from({ length: 12 }, (_, i) => merchandise(i)).flat()),
    new Set(Object.keys(items)),
  )
  assert(!sell(s, 'w0'))
  assert(upgrade(s))
  assert.equal(s.up.w0, 1)
  assert(craft(s, 0))
  assert(!craft(s, 0))
  assert(!buy(s, 'i0'))
  assert(sell(s, 'i1'))
  assert(buy(s, 'i0'))
  assert(!buy(s, 'w0'))
})
test('corruption affects routes, extra spawn and recovery', () => {
  let g = new Game()
  g.s.corruption = 48
  g.chooseStone(true)
  assert(g.r.veil)
  assert(g.mobs.some((e) => e.id === 90))
  g.s.bag.i3 = 1
  g.use('i3')
  assert.equal(g.s.corruption, 56)
  g.s.life = 0
  g.respawn()
  assert(g.s.life > 0)
  assert.equal(g.s.deaths, 1)
})
