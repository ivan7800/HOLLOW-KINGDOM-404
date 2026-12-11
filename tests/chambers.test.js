import test from 'node:test'
import assert from 'node:assert/strict'
import { world,sync } from '../src/world.js'
import { Game } from '../src/game.js'
import { path,loc,cell,free } from '../src/physics.js'
import { encode,decode } from '../src/save.js'
test('all 12 chambers are isolated, locked and accessible on rite completion without bypassing canonical gates',()=>{
 for(let n=0;n<12;n++){
  const w=world(n),s=loc(...w.S),p={corruption:0},r={rite:0}
  sync(w,r,p)
  assert.equal(w.chamber.cells.length,11)
  assert.ok(path(w,s,w.chamber.anchor).length || cell(s.x,s.z)===cell(w.chamber.anchor.x,w.chamber.anchor.z))
  assert.ok(!free(w,w.secretDoor.x,w.secretDoor.z))
  assert.equal(path(w,s,w.relic).length,0)
  r.rite=2;sync(w,r,p)
  assert.ok(path(w,s,w.relic).length)
  assert.ok(path(w,w.relic,s).length)
  for(const target of [w.B,w.L,w.R])assert.equal(path(w,s,loc(...target)).length,0,'bypass '+n)
  assert.ok(w.relic.id<48)
 }
})
test('relic cannot be claimed before rite and remains claimed after reload',()=>{
 for(let n=0;n<12;n++){
  const g=new Game();g.enter(n,'front')
  const relic=g.w.relic,coins=g.s.coins
  Object.assign(g.s,{x:relic.x,z:relic.z})
  g.interact(relic);assert.equal(g.s.coins,coins)
  g.r.rite=2;sync(g.w,g.r,g.s)
  g.interact(relic);assert.equal(g.s.coins,coins+18+n*2)
  g.interact(relic);assert.equal(g.s.coins,coins+18+n*2)
  const restored=new Game(decode(encode(g.s)))
  assert.ok(restored.spent(restored.w.relic))
  assert.ok(free(restored.w,restored.s.x,restored.s.z))
 }
})
