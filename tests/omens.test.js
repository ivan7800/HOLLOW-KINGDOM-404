import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { omenState,tickOmen,omenOpacity,omenSite } from '../src/omens.js'
import { encode,decode } from '../src/save.js'
test('ambient omen respects safe sight, cooldown and danger without changing save state',()=>{
 const events=[],g=new Game(undefined,(k,v)=>events.push([k,v]))
 g.mobs=[]
 g.s.x=0;g.s.z=0;g.s.yaw=Math.PI
 // Select a real site with a forward, unobstructed candidate.
 const site=[...g.w.tiles.values()].find(t=>{
  Object.assign(g.s,{x:t.x,z:t.z})
  for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   g.s.yaw=yaw
   if(omenSite(g))return true
  }
  return false
 })
 assert.ok(site)
 g.omen=omenState(0);g.omen.delay=0;g.danger=true
 const before=JSON.stringify(g.s)
 tickOmen(g,.1);assert.equal(g.omen.active,null)
 g.danger=false;tickOmen(g,.1)
 assert.equal(g.omen.active.kind,'pilgrim')
 assert.equal(omenOpacity(g.omen.active),0)
 tickOmen(g,1);assert.ok(omenOpacity(g.omen.active)>0)
 assert.equal(JSON.stringify(g.s),before)
 assert.equal(events.filter(x=>x[0]==='omen').length,1)
 g.danger=true;tickOmen(g,.1);assert.equal(g.omen.active,null)
 g.danger=false;tickOmen(g,.1);assert.equal(g.omen.active,null)
 assert.equal(new Game(decode(encode(g.s))).omen.active,null)
})
test('fade is bounded and deterministic state can be reset per region',()=>{
 const a=omenState(8),b=omenState(8)
 assert.equal(a.delay,b.delay)
 assert.equal(omenOpacity(null),0)
 assert.equal(omenOpacity({duration:5,left:0}),0)
 assert.equal(omenOpacity({duration:5,left:2}),1)
})
