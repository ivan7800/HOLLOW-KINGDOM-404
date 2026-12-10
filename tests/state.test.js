import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, record, stats, equip, grant, rest, xp, valid } from '../src/rpg.js'
import { save, load, encode, decode, key } from '../src/save.js'
test('state validation, slot backup, migration', () => {
  let s = initial()
  s.zones[0] = record()
  assert(valid(s))
  const db = {
    getItem(k) {
      return this[k]
    },
    setItem(k, v) {
      this[k] = v
    },
  }
  save(s, 1, db)
  s.coins++
  save(s, 1, db)
  assert.deepEqual(s, load(1, db).s)
  db[key(1)] = 'broken'
  assert(load(1, db).backup)
  assert(!load(2, db))
  assert.deepEqual(decode(JSON.stringify({ version: 1, state: s })), s)
  assert.throws(() => decode(encode(s).replace('11', '66').replace('life', 'love')))
  s.x = null
  assert(!valid(s))
})
test('inventory', () => {
  let s = initial()
  assert(!equip(s, 'w1'))
  grant(s, 'w1')
  assert(equip(s, 'w1'))
  assert(stats(s).blade.dmg === 34)
  xp(s, 90)
  assert.equal(s.level, 2)
  rest(s)
  assert.equal(s.life, 120)
})
