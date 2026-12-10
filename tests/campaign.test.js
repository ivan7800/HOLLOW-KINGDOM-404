import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { upgrade } from '../src/economy.js'
import { encode, decode } from '../src/save.js'
import { route, go } from './route.js'
import { regions } from '../data/regions.js'
test('full campaign · bot plays through all regions', () => {
  let g = new Game()
  for (let i = 0; i < regions.length; i++) {
    assert.equal(g.s.zone, i)
    while (g.s.points) {
      let k = g.s.points % 3 === 0 ? 0 : 2
      g.s.points--
      g.s.attrs[k]++
    }
    if (i > 0) {
      go(g, 'altar')
      upgrade(g.s)
    }
    route(g)
    console.log('keeper', i + 1, 'time', Math.round(g.s.time), 'HP', Math.round(g.s.life))
    g = new Game(decode(encode(g.s)))
  }
  assert.equal(g.s.deaths, 0)
  assert.equal(g.s.zone, 11)
  assert(g.finish(0))
})
