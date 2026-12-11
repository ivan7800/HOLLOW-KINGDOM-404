import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { strike,fighting,damage } from '../src/combat.js'
import { contactPoint,weaponProfile,attackMotion } from '../src/steel.js'
import { equip } from '../src/rpg.js'
test('five weapon classes have distinct contact timing with bounded heavy motion',()=>{
 assert.equal(new Set([0,1,2,3,4].map(s=>contactPoint(s,'light'))).size,5)
 for(let s=0;s<5;s++){
  assert.ok(contactPoint(s,'heavy')>contactPoint(s,'light'))
  assert.ok(contactPoint(s,'heavy')<=.6)
  assert.ok(weaponProfile(s).arc>0)
  for(let i=0;i<=100;i++){
   const p=attackMotion({t:1,left:1-i/100,mode:'heavy'},s)
   assert.ok(Object.values(p).every(v=>Number.isFinite(v)&&v>=0&&v<=2))
  }
 }
})
test('real attack resolves exactly once at its weapon contact; swapping weapon cannot change damage',()=>{
 const setup=()=>{
  const g=new Game(),e=g.mobs[0]
  Object.assign(e,{x:0,z:8.9});g.mobs=[e]
  strike(g,'light');return {g,e}
 }
 const a=setup(),b=setup()
 const h=a.g.attack,delay=h.t*h.hitAt
 fighting(a.g,delay*.9);assert.equal(a.e.hp,a.e.max)
 fighting(a.g,delay*.2);assert.ok(a.e.hp<a.e.max)
 const hp=a.e.hp;fighting(a.g,2);assert.equal(a.e.hp,hp)
 equip(b.g.s,'w2');fighting(b.g,delay*1.1)
 assert.equal(b.e.hp,hp)
 assert.equal(b.g.bolts.length,0)
})
test('invalid attack mode and excess charge are safely bounded',()=>{
 const g=new Game()
 strike(g,'unknown');assert.equal(g.attack,null)
 strike(g,'heavy',999);assert.equal(g.attack.charge,1.25)
})
test('low stamina guard break has distinct feedback',()=>{
 const events=[],g=new Game(undefined,(k,v)=>events.push([k,v]))
 const e=g.mobs[0]
 Object.assign(e,{x:0,z:9})
 g.block=true;g.blockTime=1;g.s.sta=0
 damage(g,20,e)
 assert.ok(g.stagger>0)
 assert.ok(events.some(([k,v])=>k==='sound'&&v.name==='guardBreak'))
})

test('guard posture accumulates, breaks once, then recovers; bosses remain unaffected',async()=>{
 const {poiseHit,recoverPoise}=await import('../src/steel.js')
 const e={hp:100,stance:'guard',stun:0}
 assert.equal(poiseHit(e,true,20),false)
 assert.equal(poiseHit(e,true,20),true)
 assert.equal(e.poise,0);assert.ok(e.stun>=.85)
 poiseHit(e,false,10);recoverPoise(e,3)
 assert.equal(e.poise,0)
 const boss={hp:100,boss:1,stance:'guard'}
 assert.equal(poiseHit(boss,true,100),false)
})
test('impact buffers are bounded, finite and expire',async()=>{
 const {addImpact,tickImpacts,impactVertices}=await import('../src/steel.js')
 const g={impacts:[]}
 for(let i=0;i<20;i++)addImpact(g,{x:i,z:0,id:i},true,true)
 assert.equal(g.impacts.length,6)
 const pos=new Float32Array(144),col=new Float32Array(144)
 assert.equal(impactVertices(g.impacts,pos,col,()=>0),48)
 assert.ok([...pos,...col].every(Number.isFinite))
 tickImpacts(g,.4);assert.equal(g.impacts.length,0)
})
