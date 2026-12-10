import test from 'node:test'
import assert from 'node:assert/strict'
import { world, sync } from '../src/world.js'
import { free, walk, loc, path, height, sight } from '../src/physics.js'
const w = world(0)
test('no tunnelling and steps', () => {
  let p = loc(0, 4)
  walk(w, p, 80, 0)
  assert(p.x < 6.5)
  assert(height(-49) > height(10))
  assert(!free(w, 500, 0))
})
test('barriers & detour', () => {
  sync(w, {}, {})
  assert(!sight(w, loc(0, -16), loc(0, -20)))
  assert(path(w, loc(...w.S), loc(...w.G)).length > 20)
  assert(!path(w, loc(...w.S), loc(...w.B)).length)
  sync(w, { open: true, bridge: true }, { corruption: 40 })
  assert(path(w, loc(...w.S), loc(...w.B)).length)
})
