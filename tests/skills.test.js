import test from 'node:test'
import assert from 'node:assert/strict'
import { items } from '../data/items.js'
import { Game } from '../src/game.js'
import { initial, grant, equip, stats, rest } from '../src/rpg.js'
import { strike, fighting, damage } from '../src/combat.js'
import { think } from '../src/ai.js'
import { traces, passage } from '../src/discovery.js'
import { world } from '../src/world.js'
import { echoes } from '../data/echoes.js'
import { encode, decode } from '../src/save.js'
test('all 195 catalog entries can be granted and saved, every gear type can be selected', () => {
  let g = new Game(),
    s = g.s
  for (let [id, it] of Object.entries(items)) {
    grant(s, id)
    assert.equal(equip(s, id), it.effect !== 'ore')
    assert.deepEqual(decode(encode(s)), s)
    if (it.slot === 4) {
      rest(s)
      strike(g, 'magic')
      assert.equal(g.attack.mode, 'magic')
      fighting(g, 1)
      g.cool = 0
    }
    if (it.slot === 5 && it.effect !== 'ore') {
      g.useDelay = 0
      assert(g.use(id))
    }
  }
})
test('ranged skill, attack wind-up, mana and heavy damage', () => {
  for (let mode of ['magic', 'light', 'heavy', 'bow']) {
    let g = new Game(),
      e = g.mobs[0]
    e.z = 8.9
    g.mobs = [e]
    if (mode === 'bow') equip(g.s, 'w2')
    strike(g, mode === 'bow' ? 'light' : mode, mode === 'heavy' ? 1.1 : 0)
    assert.equal(e.hp, e.max)
    assert(g.cool > 0)
    for (let i = 0; i < 100; i++) fighting(g, 1 / 60)
    assert(e.hp < e.max, mode)
    if (mode === 'magic') assert(g.s.mana < 64)
  }
})
test('all 20 boss phase changes and cues during combat', () => {
  for (let i = 0; i < 12; i++) {
    let g = new Game()
    g.enter(i, 'front')
    for (let e of g.mobs.filter((x) => x.boss)) {
      g.mobs = [e]
      g.s.x = e.x
      g.s.z = e.z + 1.35
      e.hp = e.max * 0.5
      g.cadence = 0
      let seen = false
      for (let n = 0; n < 90; n++) {
        think(g, e, 1 / 60)
        if (e.state === 'wind') {
          seen = true
          break
        }
      }
      assert.equal(e.phase, 2)
      assert(seen)
      assert.equal(e.action, e.second)
    }
  }
})
test('all 12 recovered stories are complete in both languages', () => {
  let g = new Game()
  for (let i = 0; i < 12; i++) {
    g.enter(i, 'front')
    assert(traces(g.s, i).clue)
    g.r.taken = g.w.objects.filter((o) => o.kind === 'cache').map((o) => o.id)
    let t = traces(g.s, i)
    assert.equal(t.found, t.total)
    assert(!t.clue)
    for (let en of [0, 1]) assert.equal(passage(t, en), echoes[i][1].split('|')[en])
  }
})
