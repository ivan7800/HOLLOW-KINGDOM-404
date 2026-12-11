import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { record } from '../src/rpg.js'
import { encode,decode } from '../src/save.js'
test('all five endings obey their exact eligibility conditions and survive save reload',()=>{
 const g=new Game()
 assert.equal(g.finish(0),false)
 g.enter(11,'front')
 assert.equal(g.finish(0),false)
 g.r.boss=true
 g.s.corruption=31
 assert.deepEqual(g.ends(),[true,false,false,false,false])
 for(const i of [1,2,3,4,-1,5,0.5,'0'])assert.equal(g.finish(i),false)
 assert.equal(g.finish(0),true)
 g.s.corruption=30;assert.equal(g.finish(1),true)
 g.s.corruption=64;assert.equal(g.finish(2),false)
 g.s.corruption=65;assert.equal(g.finish(2),true)
 for(let i=0;i<7;i++)g.s.quests[i]=2
 assert.equal(g.finish(3),false)
 g.s.quests[7]=2;assert.equal(g.finish(3),true)
 for(let i=0;i<7;i++)g.s.zones[i]={...record(),side:true}
 assert.equal(g.finish(4),false)
 g.s.zones[7]={...record(),side:true};assert.equal(g.finish(4),true)
 assert.deepEqual(decode(encode(g.s)).ends,[0,1,2,3,4])
 g.s.life=0;assert.equal(g.finish(0),false)
})
