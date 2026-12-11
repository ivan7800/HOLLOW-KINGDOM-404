import test from 'node:test'
import assert from 'node:assert/strict'
import { masteryRank,weaponMastery,spellMastery,staminaCost } from '../src/mastery.js'
import { Game } from '../src/game.js'
import { items } from '../data/items.js'
import { strike,fighting } from '../src/combat.js'
import { stats,equip,grant } from '../src/rpg.js'
import { encode,decode } from '../src/save.js'
test('mastery has three bounded ranks, five distinct schools and baseline equivalence',()=>{
 for(const [v,r] of [[0,0],[5,0],[6,1],[11,1],[12,2],[17,2],[18,3],[9999,3],[NaN,0]])assert.equal(masteryRank(v),r)
 const names=new Set()
 for(let style=0;style<5;style++){
  const initial=weaponMastery(style,[1,1,1,1,1,1,1])
  assert.equal(initial.damage,1);assert.equal(initial.cost,1);assert.equal(initial.mana,0)
  assert.equal(staminaCost(15,true,initial),22.5)
  const m=weaponMastery(style,[99,99,99,99,99,99,99])
  names.add(m.name)
  assert.equal(m.rank,3);assert.equal(m.next,null)
  assert.ok(m.damage<=1.12&&m.cost>=.88&&m.mana<=3)
 }
 assert.equal(names.size,5)
 assert.equal(spellMastery([1,1,1,1,18,5,1]).rank,0)
 assert.equal(spellMastery([1,1,1,1,18,12,1]).rank,2)
})
test('real sword strike uses the mastery snapshot and reduced stamina cost',()=>{
 const g=new Game(),e=g.mobs[0]
 g.s.attrs[2]=12
 Object.assign(e,{x:0,z:8.9,hp:500,max:500,stance:'watch',el:0})
 g.mobs=[e]
 const a=stats(g.s),before=g.s.sta
 assert.equal(a.mastery.rank,2)
 strike(g,'light')
 assert.ok(Math.abs(g.s.sta-(before-15*.96))<1e-8)
 assert.equal(g.attack.mastery.rank,2)
 equip(g.s,'w2')
 assert.equal(stats(g.s).mastery.rank,0)
 fighting(g,g.attack.t)
 assert.equal(e.hp,500-Math.round((22+2*12)*1.08))
})
test('charm bonuses contribute to mastery without altering existing save format',()=>{
 const g=new Game()
 g.s.attrs[2]=5
 // Pick a real strength charm from the catalog.
 const charm=Object.values(items).find(i=>i.slot===3&&i.attr===2)
 assert.ok(charm)
 assert.equal(stats(g.s).mastery.rank,0)
 grant(g.s,charm.id);assert.equal(equip(g.s,charm.id),true)
 assert.equal(stats(g.s).mastery.rank,1)
 const restored=new Game(decode(encode(g.s)))
 assert.deepEqual(stats(restored.s).mastery,stats(g.s).mastery)
 assert.equal(Object.hasOwn(restored.s,'mastery'),false)
})
