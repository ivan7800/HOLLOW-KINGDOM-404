import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { world, sync } from '../src/world.js'
import { path,loc,free } from '../src/physics.js'
import { dist } from '../src/math.js'
import { rites,riteReady,updateRite,riteUsed,riteLift } from '../src/rites.js'
import { initial,record,valid } from '../src/rpg.js'
import { encode,decode } from '../src/save.js'
test('12 optional monuments preserve canonical IDs and can be reached before mandatory gates',()=>{
  for(let n=0;n<12;n++){
    const w=world(n),r=record(),p=initial()
    sync(w,r,p)
    assert.equal(w.rite.id,w.objects.length-3)
    assert.equal(w.rite.kind,'rite')
    assert.ok(free(w,w.rite.x,w.rite.z,.36))
    assert.ok(path(w,loc(...w.S),w.rite).length,'unreachable rite '+n)
    assert.ok(w.objects.slice(0,w.rite.id).every(o=>dist(o,w.rite)>=3.7))
  }
})
test('all twelve rites require their intended action and grant rewards exactly once',()=>{
  for(let n=0;n<12;n++){
    const g=new Game();g.enter(n,'front')
    Object.assign(g.s,{x:g.w.rite.x,z:g.w.rite.z})
    const coins=g.s.coins
    assert.equal(riteReady(g),false)
    g.interact(g.w.rite)
    assert.equal(g.r.rite,1)
    assert.equal(g.s.coins,coins)
    const advance=(dt,i={},moved=0,run=false)=>updateRite(g,dt,i,moved,run)
    switch(n){
      case 0:g.r.mist=true;break
      case 1:g.noise=1;advance(5);assert.equal(riteReady(g),false);g.noise=0;advance(4);break
      case 2:advance(1,{},8,true);assert.equal(riteReady(g),false);advance(1,{},8,false);break
      case 3:g.r.marks.push(g.w.a.join(','),g.w.c.join(','));break
      case 4:g.s.pitch=.9;advance(2);break
      case 5:g.r.taken.push(...g.w.objects.filter(o=>o.kind==='trap').slice(0,2).map(o=>o.id));break
      case 6:riteUsed(g,'heal');assert.equal(riteReady(g),false);riteUsed(g,'antidote');break
      case 7:g.r.read.push(0,1);break
      case 8:for(let i=0;i<4;i++){g.s.yaw=i*Math.PI/2;advance(.6)}break
      case 9:riteLift(g);break
      case 10:g.block=true;advance(3);break
      case 11:g.attack={mode:'heavy',charge:.5};advance(.1);assert.equal(riteReady(g),false);g.attack.charge=1;advance(.1);break
    }
    assert.ok(riteReady(g),'not ready '+n)
    g.interact(g.w.rite);assert.equal(g.r.rite,2)
    assert.equal(g.s.coins,coins+12+2*n)
    g.interact(g.w.rite);assert.equal(g.s.coins,coins+12+2*n)
    const restored=new Game(decode(encode(g.s)));assert.equal(restored.r.rite,2)
  }
})
test('old saves stay valid, malformed rite fields are rejected',()=>{
  const s=initial();s.zones[0]=record();delete s.zones[0].rite
  assert.ok(valid(s));assert.ok(valid(decode(encode(s))))
  for(const bad of [null,true,-1,3,'2',{}]){s.zones[0].rite=bad;assert.equal(valid(s),false)}
})
