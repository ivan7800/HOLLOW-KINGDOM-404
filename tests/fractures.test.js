import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { omenSite,tickOmen,attractFracture } from '../src/omens.js'
import { bearing } from '../src/math.js'
import { encode,decode } from '../src/save.js'
test('high corruption invocation attracts one observable fracture and grants temporary sight once',()=>{
 const g=new Game();g.mobs=[];g.s.corruption=50;g.s.mana=64
 assert.equal(g.castForbidden('mantle'),true)
 assert.equal(g.omen.fracturePending,true)
 assert.ok(g.omen.delay<=5)
 g.mobs=[];g.danger=false;g.attack=null
 const site=[...g.w.tiles.values()].find(t=>{
  Object.assign(g.s,{x:t.x,z:t.z})
  for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   g.s.yaw=yaw
   const o=omenSite(g)
   if(o&&Math.hypot(o.x-g.s.x,o.z-g.s.z)<=8)return true
  }
  return false
 })
 assert.ok(site)
 g.omen.delay=0;tickOmen(g,.1)
 const o=g.omen.active
 assert.equal(o.kind,'fracture')
 assert.equal(g.omen.fracturePending,false)
 // Position using a real clear sight line; no reward until observing for the required time.
 // Original spawn is visible; if outside focus range, use a nearby point on the same sight line.
 const d=Math.hypot(g.s.x-o.x,g.s.z-o.z)
 if(d>8){g.s.x=o.x+(g.s.x-o.x)*7/d;g.s.z=o.z+(g.s.z-o.z)*7/d}
 g.s.yaw=bearing(g.s,o)
 g.echo=0
 const before=JSON.parse(JSON.stringify(g.s))
 tickOmen(g,1);assert.equal(g.echo,0)
 tickOmen(g,.51);assert.equal(g.echo,7);assert.equal(o.claimed,true)
 g.echo=2;tickOmen(g,1);assert.equal(g.echo,2)
 before.chronicle.counts.fractures++
 assert.deepEqual(g.s,before)
 g.danger=true;tickOmen(g,.1);assert.equal(g.omen.active,null)
 assert.equal(new Game(decode(encode(g.s))).omen.fracturePending,false)
})
test('fracture does not queue below threshold and region entry resets it',()=>{
 const g=new Game();g.s.corruption=49;attractFracture(g)
 assert.equal(g.omen.fracturePending,false)
 g.s.corruption=50;attractFracture(g)
 assert.equal(g.omen.fracturePending,true)
 g.enter(0,'front')
 assert.equal(g.omen.fracturePending,false)
})
