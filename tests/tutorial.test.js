import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { tutorialStep } from '../src/tutorial.js'
import { encode,decode } from '../src/save.js'
import { go } from './route.js'
test('first steps follow actual movement, camera, interaction, attack and block',()=>{
 const g=new Game();g.mobs=[]
 assert.equal(tutorialStep(g).flag,1)
 for(let i=0;i<60;i++)g.tick(1/60,{z:1})
 assert.equal(tutorialStep(g).flag,2)
 g.tick(.2,{turn:2})
 assert.equal(tutorialStep(g).flag,4)
 go(g,'npc');assert.equal(tutorialStep(g).flag,8)
 go(g,'altar');assert.equal(tutorialStep(g).flag,16)
 go(g,'tablet',0);assert.equal(tutorialStep(g).flag,32)
 g.tick(.05,{light:true});assert.equal(tutorialStep(g).flag,64)
 for(let i=0;i<100;i++)g.tick(1/60,{block:true})
 assert.equal(tutorialStep(g),null)
 const loaded=new Game(decode(encode(g.s)))
 assert.equal(tutorialStep(loaded),null)
})
test('old established saves skip onboarding and invalid masks are rejected',()=>{
 const g=new Game();g.s.time=180
 assert.equal(tutorialStep(new Game(decode(encode(g.s)))),null)
 g.s.zones[0].tutorial=128
 assert.throws(()=>decode(encode(g.s)))
})
test('advancing the mandatory puzzle never forces optional onboarding',()=>{
 const g=new Game();go(g,'key');g.tick(.05,{})
 assert.equal(tutorialStep(g),null)
})
