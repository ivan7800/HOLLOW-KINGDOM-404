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

test('oversized state cannot overwrite a readable slot or its backup', () => {
  const s = initial()
  const db = new Map()
  const storage = { getItem: k => db.get(k), setItem: (k, v) => db.set(k, v) }
  save(s, 1, storage)
  s.coins++
  save(s, 1, storage)
  const primary = db.get(key(1))
  const backup = db.get(key(1) + '.bak')
  // The domain validator intentionally tolerates extra fields for compatibility.
  const huge = { ...s, futureMetadata: 'x'.repeat(800000) }
  assert(valid(huge))
  assert.throws(() => encode(huge), /size/)
  assert.throws(() => save(huge, 1, storage), /size/)
  assert.equal(db.get(key(1)), primary)
  assert.equal(db.get(key(1) + '.bak'), backup)
  assert.deepEqual(load(1, storage).s, s)
})
test('save decoder rejects non-string and malformed envelopes', () => {
  for (const raw of [null, {}, 42, '', 'x'.repeat(800001)]) {
    assert.throws(() => decode(raw), /size/)
  }
  for (const raw of ['null', '[]', '42', '{}']) {
    assert.throws(() => decode(raw), /version/)
  }
})

test('quota failure during primary write preserves readable campaign and other slots',()=>{
 const s=initial(),db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
 save(s,0,storage);save(s,1,storage)
 const primary=db.get(key(0)),manual=db.get(key(1))
 const full={...storage,setItem(k,v){if(k===key(0))throw Error('quota');db.set(k,v)}}
 assert.throws(()=>save({...s,coins:s.coins+1},0,full),/quota/)
 assert.equal(db.get(key(0)),primary);assert.equal(db.get(key(1)),manual)
 assert.deepEqual(load(0,storage).s,s)
 assert.equal(db.get(key(0)+'.bak'),primary)
})

test('untrusted save metadata cannot contain prototype-sensitive keys or excessive depth',()=>{
 const s=initial(),nested={...s,extra:JSON.parse('{"__proto__":{"polluted":true}}')}
 assert.throws(()=>encode(nested),/reserved key/)
 assert.throws(()=>decode(JSON.stringify({version:1,state:nested})),/reserved key/)
 let extra={}
 for(let i=0;i<34;i++)extra={next:extra}
 assert.throws(()=>encode({...s,extra}),/depth/)
 assert.throws(()=>decode(JSON.stringify({version:1,state:{...s,extra}})),/depth/)
 assert.equal({}.polluted,undefined)
 assert.deepEqual(decode(encode({...s,extra:{note:'future metadata'}})).extra,{note:'future metadata'})
})
