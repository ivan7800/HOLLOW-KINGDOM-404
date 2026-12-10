import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { world, sync } from '../src/world.js'
import { loc, free, sight } from '../src/physics.js'
import { decode, encode } from '../src/save.js'
import { initial, record, valid, stats } from '../src/rpg.js'
import { damage, shot } from '../src/combat.js'
import { config, defaults } from '../src/input.js'
import { go } from './route.js'
test('reject invalid nested indexes, impossible seals and data types', () => {
  for (let change of [
    (s) => (s.seen = [60]),
    (s) => (s.quests[25] = 2),
    (s) => (s.codex = [29]),
    (s) => (s.ends = [5]),
    (s) => (s.gear[0] = ['w0']),
    (s) => (s.zones[0].runes = '333'),
    (s) => (s.zones[0].open = true),
    (s) => (s.attrs[1] = -10),
    (s) => (s.bag.w0 = -2),
    (s) => (s.gear[5] = 'i2'),
  ]) {
    let s = initial()
    s.zones[0] = record()
    change(s)
    assert(!valid(s))
    assert.throws(() => decode(JSON.stringify({ version: 1, state: s })))
  }
  assert.throws(() => decode('a'.repeat(800001)))
})
test('invalid local configuration falls back safely', () => {
  globalThis.localStorage = {
    getItem: () => JSON.stringify({ en: 9, quality: 5, fov: 0, scale: 0, bob: 3.1 }),
  }
  assert.deepEqual(config(), defaults)
  delete globalThis.localStorage
})
test('lift interlock and return, bridge access persisted', () => {
  const g = new Game()
  go(g, 'lift', 0)
  assert(!g.ride)
  go(g, 'lever')
  go(g, 'lift', 1)
  assert(g.ride)
  let hp = g.s.life
  damage(g, 50)
  assert.equal(g.s.life, hp)
  for (let n = 0; n < 145; n++) g.tick(1 / 60)
  assert(!g.ride)
  assert.equal(g.s.z, -13)
  assert(free(g.w, g.s.x, g.s.z))
  let g2 = new Game(decode(encode(g.s)))
  assert(g2.r.bridge)
  assert(free(g2.w, 0, -24))
  go(g2, 'lift', 0)
  for (let n = 0; n < 145; n++) g2.tick(1 / 60)
  assert(Math.abs(g2.s.z + 33.8) < 0.001)
})
test('enemy projectile cannot cross gate and moving away cancels melee hit', () => {
  let g = new Game(),
    e = g.mobs[0]
  g.mobs = [e]
  e.z = -50
  e.x = 0
  g.s.z = -44
  let hp = g.s.life
  shot(g, e, Math.PI, 1, 28)
  for (let i = 0; i < 60; i++) g.tick(1 / 60)
  assert.equal(g.bolts.length, 0)
  assert.equal(hp, g.s.life)
  e.z = -46.9
  e.state = 'wind'
  e.timer = 0.29
  e.action = 'cut'
  e.yaw = Math.PI
  for (let i = 0; i < 25; i++) g.tick(1 / 60, { z: -1 })
  assert.equal(hp, g.s.life)
})
test('runic error, locked exit, victory unavailable before boss', () => {
  let g = new Game()
  go(g, 'rune', 2)
  assert.equal(g.r.runes, '')
  go(g, 'gate')
  assert(!g.r.open)
  assert(!g.finish(0))
})
test('first region portal with no combat preserves HP', () => {
  let g = new Game()
  go(g, 'back')
  assert.equal(g.s.zone, 0)
  assert.equal(g.s.life, stats(g.s).hp)
})
test('six mirror pairs require both western passages and travel both ways', () => {
  let g = new Game()
  for (let i = 0; i < 6; i++) {
    g.enter(i, 'front')
    g.r.mist = true
    sync(g.w, g.r, g.s)
    Object.assign(g.s, loc(...g.w.L))
    let link = g.w.objects.find((o) => o.kind === 'link')
    g.interact(link)
    assert.equal(g.s.zone, i)
    g.s.zones[i + 6] = record()
    g.s.zones[i + 6].mist = true
    g.interact(link)
    assert.equal(g.s.zone, i + 6)
    assert(free(g.w, g.s.x, g.s.z))
    g.interact(g.w.objects.find((o) => o.kind === 'link'))
    assert.equal(g.s.zone, i)
  }
})
test('no skill points spent twice and supplies have cooldown', () => {
  let g = new Game()
  g.chooseStone(true)
  g.chooseStone(false)
  assert.equal(g.s.corruption, 20)
  let count = g.s.bag.i0
  assert(g.use('i0'))
  assert(!g.use('i0'))
  assert.equal(g.s.bag.i0, count - 1)
})
