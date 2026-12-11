import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { spawn } from '../src/combat.js'
import { senses,keeperAttack,alertPack,flankTarget } from '../src/tactics.js'
import { foes,bosses } from '../data/foes.js'
import { loc,free } from '../src/physics.js'
test('all forty enemies have bounded sense profiles, with distinct roles',()=>{
 const values=foes.map((_,n)=>senses(spawn({n,boss:0,x:0,z:0},n,0)))
 assert.equal(values.length,40)
 assert.ok(new Set(values.map(v=>JSON.stringify(v))).size>=9)
 assert.ok(values.every(v=>v.vision>=5&&v.hearing<=17&&v.memory>0))
 assert.ok(values[1].hearing>values[2].hearing)
})
test('all twenty bosses keep signature attacks and gain a third late-phase option',()=>{
 for(let n=0;n<bosses.length;n++){
  const e=spawn({n,boss:1,x:0,z:0},n,0)
  assert.equal(keeperAttack(e),e.move)
  e.phase=2;e.hp=e.max*.5;e.count=0
  assert.equal(keeperAttack(e),e.second)
  e.count=1;assert.equal(keeperAttack(e),e.move)
  e.hp=e.max*.2
  const sequence=[0,1,2].map(count=>keeperAttack({...e,count}))
  assert.equal(new Set(sequence).size,3,bosses[n][0])
 }
})
test('pack shares last known position only with living nearby nonboss allies',()=>{
 const g=new Game(),p=loc(...g.w.S)
 const e=spawn({...p,n:1,boss:0},0,0)
 e.last={x:p.x,z:p.z+1}
 const a=spawn({...p,n:0,boss:0},1,0),b=spawn({...p,n:0,boss:1},2,0),dead=spawn({...p,n:0,boss:0},3,0)
 dead.hp=0;g.mobs=[e,a,b,dead]
 alertPack(g,e)
 assert.equal(a.memory,3.8);assert.deepEqual(a.last,e.last);assert.notEqual(a.last,e.last)
 assert.equal(b.memory,undefined);assert.equal(dead.memory,undefined)
})
test('flank targets stay on navigable tiles or fall back to player',()=>{
 const g=new Game(),p=g.s,e={...p,x:p.x+1,id:2}
 const a=flankTarget(g.w,e,p)
 assert.ok(a===p||free(g.w,a.x,a.z,.35))
})
