import test from 'node:test'
import assert from 'node:assert/strict'
import { ART_PROFILES, artProfile } from '../src/art.js'
import { regions } from '../data/regions.js'
test('each canonical region has a distinct immutable art profile',()=>{
  const themes=regions.map(r=>r[4])
  assert.equal(themes.length,12)
  assert.equal(Object.keys(ART_PROFILES).length,12)
  for(const theme of themes){
    assert.ok(Object.hasOwn(ART_PROFILES,theme))
    const p=artProfile(theme)
    assert.ok(Object.isFrozen(p))
    assert.ok([64,128].includes(p.rows))
    assert.ok(p.sigil>=5&&p.sigil<=18)
    for(const k of ['grout','stain','accent','banner'])assert.match(p[k],/^#[0-9a-f]{6}$/i)
  }
  assert.equal(new Set(themes.map(t=>artProfile(t).seed)).size,12)
  assert.equal(new Set(themes.map(t=>artProfile(t).banner)).size,12)
  assert.equal(artProfile('unknown'),artProfile('ruins'))
  assert.equal(artProfile('__proto__'),artProfile('ruins'))
})
