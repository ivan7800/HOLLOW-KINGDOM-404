import test from 'node:test'
import assert from 'node:assert/strict'
import { world, sync } from '../src/world.js'
import { loc, path, cell, free } from '../src/physics.js'
import { regions } from '../data/regions.js'
for (let n = 0; n < regions.length; n++)
  test('paths in ' + regions[n][0], () => {
    let w = world(n),
      s = loc(...w.S)
    sync(w, {}, { corruption: 0 })
    assert(!path(w, s, loc(...w.B)).length, 'bypass')
    assert(!path(w, s, loc(...w.L)).length, 'false wall bypass')
    assert(!path(w, s, loc(...w.R)).length, 'veil bypass')
    for (let o of w.objects.filter((o) => ['lever', 'rune', 'key', 'hint'].includes(o.kind)))
      assert(path(w, s, o).length, 'unreachable ' + o.kind)
    sync(w, { mist: true, veil: true, open: true, bridge: true, rite: 2 }, { corruption: 35 })
    for (let o of [...w.objects, ...w.spawns]) {
      assert(free(w, o.x, o.z, 0.22), 'invalid ' + JSON.stringify(o))
      assert(path(w, s, o).length || cell(s.x, s.z) === cell(o.x, o.z), 'invalid path to ' + o.kind)
    }
  })
