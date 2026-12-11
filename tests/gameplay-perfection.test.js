import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { spawn,strike,fighting,hurt } from '../src/combat.js'
import { keeperAttack,encounterAttack } from '../src/tactics.js'
import { meleeArc } from '../src/steel.js'
import { expeditionReward,claimExpedition } from '../src/expedition.js'
import { encode,decode } from '../src/save.js'
import { valid,rest } from '../src/rpg.js'
import { planAscension } from '../src/cycles.js'
import { bosses } from '../data/foes.js'
import { loc,free } from '../src/physics.js'
test('all twelve optional landmark rewards are granted once per campaign and persisted',()=>{
 const g=new Game()
 for(let id=0;id<12;id++){
  g.enter(id,'front');g.mobs=[]
  const reward=expeditionReward(id),s=g.s
  assert.equal(claimExpedition(g),false)
  const coins=s.coins,qty=s.bag[reward.item]||0
  Object.assign(s,loc(...g.w.annex.end))
  g.tick(1/60,{})
  assert.equal(g.r.annexClaimed,true)
  assert.equal(s.coins,coins+reward.coins)
  assert.equal(s.bag[reward.item],qty+reward.quantity)
  assert.equal(claimExpedition(g),false)
  const restored=new Game(decode(encode(s)))
  assert.equal(claimExpedition(restored),false)
  assert.equal(restored.r.annexClaimed,true)
 }
 g.r.boss=true;assert.equal(g.finish(0),true)
 const next=planAscension(g.s,rest)
 assert.deepEqual(next.zones,{})
 const replay=new Game(next)
 assert.equal(replay.r.annexClaimed,undefined)
 replay.r.annexClaimed='yes';assert.equal(valid(replay.s),false)
})
test('every keeper retains original attacks and gains a fourth late-phase replay pattern',()=>{
 for(let n=0;n<bosses.length;n++){
  for(const cycle of [0,1,2]){
   const e=spawn({n,boss:1,x:0,z:0},n,0,cycle)
   assert.equal(keeperAttack(e),e.move)
   e.phase=2;e.hp=e.max*.2
   const seq=Array.from({length:cycle?4:3},(_,count)=>keeperAttack({...e,count}))
   assert.equal(new Set(seq).size,cycle?4:3,bosses[n][0])
   assert.equal(seq[0],e.second);assert.equal(seq[1],e.move)
  }
 }
 const e=spawn({n:2,boss:0,x:0,z:0},0,0,1)
 e.count=2;assert.equal(encounterAttack(e,2),'cut')
 assert.equal(encounterAttack(e,8),e.move)
 assert.equal(encounterAttack({...e,cycle:0},2),e.move)
})
test('guarding enemies resist frontal light hits, recovery creates a punish window',()=>{
 const g=new Game(),s=g.s
 const e=spawn({n:3,boss:0,x:s.x,z:s.z-1.6},91,0)
 e.yaw=Math.PI;e.hp=e.max=200;e.state='guard'
 hurt(g,e,20,0);assert.equal(e.hp,191)
 Object.assign(e,{x:s.x,z:s.z-1.6,hp:200,state:'recover'})
 hurt(g,e,20,0);assert.equal(e.hp,178)
 assert.ok(meleeArc(4,false)>meleeArc(0,false))
 assert.ok(meleeArc(3,false)<meleeArc(0,false))
})
test('empty swing near a real wall produces contact without a target',()=>{
 const g=new Game();g.mobs=[]
 let pose
 for(const t of g.w.tiles.values()){
  if(!free(g.w,t.x,t.z))continue
  for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const x=t.x+Math.sin(yaw)*2.8,z=t.z-Math.cos(yaw)*2.8
   if(!free(g.w,x,z,.04)){pose={x:t.x,z:t.z,yaw,pitch:0};break}
  }
  if(pose)break
 }
 assert.ok(pose)
 Object.assign(g.s,pose);strike(g,'light');fighting(g,1)
 assert.equal(g.contactFx?.kind,'wall')
 assert.equal(g.impacts.length,1)
})
