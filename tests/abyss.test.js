import test from 'node:test'
import assert from 'node:assert/strict'
import { abyssTier,abyssTiers,recoveryRates,spellCost } from '../src/abyss.js'
import { Game } from '../src/game.js'
import { strike } from '../src/combat.js'
import { encode,decode } from '../src/save.js'
test('five corruption tiers have exact boundaries and bounded tradeoffs',()=>{
 for(const [v,i] of [[0,0],[24.99,0],[25,1],[49.99,1],[50,2],[74.99,2],[75,3],[99.99,3],[100,4],[101,4],[-1,0],[NaN,0]])assert.equal(abyssTier(v),abyssTiers[i])
 for(let i=1;i<5;i++){
  const a=abyssTiers[i-1],b=abyssTiers[i]
  assert.ok(b.mana>a.mana&&b.stamina<a.stamina&&b.omens<a.omens)
  assert.ok(b.spell<=a.spell&&b.cache>=a.cache)
 }
 assert.equal(spellCost(12,0,true),24)
 assert.equal(spellCost(12,100),11)
 assert.equal(spellCost(12,100,true),22)
})
test('actual simulation applies corruption regeneration and spell cost without new save fields',()=>{
 const g=new Game();g.mobs=[];g.s.corruption=100;g.s.sta=20;g.s.mana=20
 const a=recoveryRates(100,false,false,1)
 g.tick(.1,{})
 assert.ok(Math.abs(g.s.sta-(20+a.stamina*.1))<.00001)
 assert.ok(Math.abs(g.s.mana-(20+a.mana*.1))<.00001)
 const before=g.s.mana
 strike(g,'magic')
 assert.equal(g.s.mana,before-spellCost(12,100))
 assert.equal(decode(encode(g.s)).corruption,100)
})
test('canonical veil and hostile thresholds remain stable, including old saves',()=>{
 const g=new Game()
 g.s.corruption=34;g.corrupt();assert.equal(g.r.veil,false)
 g.s.corruption=35;g.corrupt();assert.equal(g.r.veil,true)
 g.s.corruption=59;g.corrupt();assert.ok(!g.mobs.some(m=>m.id===90))
 g.s.corruption=60;g.corrupt();assert.ok(g.mobs.some(m=>m.id===90))
 g.corrupt();assert.equal(g.mobs.filter(m=>m.id===90).length,1)
 g.s.corruption=65;assert.equal(g.ends()[2],true)
 g.s.corruption=30;assert.equal(g.ends()[1],true)
 assert.equal(new Game(decode(encode(g.s))).r.veil,true)
})

test('forbidden powers have explicit gates and pay mana and corruption once',()=>{
 const g=new Game();g.mobs=[];g.s.corruption=24
 const initialMana=g.s.mana
 assert.equal(g.castForbidden('sight'),false)
 assert.equal(g.s.mana,initialMana);assert.equal(g.s.corruption,24)
 g.s.corruption=25
 assert.equal(g.castForbidden('sight'),true)
 assert.equal(g.s.mana,initialMana-12);assert.equal(g.s.corruption,28)
 assert.equal(g.echo,16);assert.equal(g.abyssCooldown,18)
 assert.equal(g.castForbidden('sight'),false)
 assert.equal(g.s.mana,initialMana-12)
 const restored=new Game(decode(encode(g.s)))
 assert.equal(restored.s.corruption,28)
 assert.equal(restored.s.mana,initialMana-12)
 assert.equal(restored.echo,0)
})
test('ward and fury unlock independently, never exceed corruption cap',()=>{
 const g=new Game();g.mobs=[]
 g.s.corruption=50;g.s.mana=19
 assert.equal(g.castForbidden('mantle'),false)
 g.s.mana=64;assert.equal(g.castForbidden('mantle'),true)
 assert.equal(g.ward,9);assert.equal(g.s.mana,44);assert.equal(g.s.corruption,55)
 g.enter(0,'front');g.s.corruption=98;g.s.mana=64
 assert.equal(g.castForbidden('fury'),true)
 assert.equal(g.buff,8);assert.equal(g.s.corruption,100);assert.equal(g.s.mana,40)
 assert.equal(g.castForbidden('unknown'),false)
})
