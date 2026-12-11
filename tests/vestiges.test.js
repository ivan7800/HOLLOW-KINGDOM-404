import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { world } from '../src/world.js'
import { traces,passage } from '../src/discovery.js'
import { vestigeFragments } from '../data/vestiges.js'
import { echoes } from '../data/echoes.js'
import { encode,decode } from '../src/save.js'
test('all 100 canonical vestiges have distinct bilingual fragments and no missing entries',()=>{
 const seen=new Set()
 for(let id=0;id<12;id++){
  const caches=world(id).objects.filter(o=>o.kind==='cache')
  assert.equal(vestigeFragments[id].length,caches.length)
  for(const o of caches){
   const f=vestigeFragments[id][o.val]
   assert.equal(typeof f,'string')
   const languages=f.split('|')
   assert.equal(languages.length,2)
   assert.ok(languages.every(v=>v.length>20))
   assert.ok(!seen.has(f));seen.add(f)
  }
 }
 assert.equal(seen.size,100)
})
test('fragments depend on actual collected IDs, not collection order, and survive existing save format',()=>{
 const g=new Game()
 for(let id=0;id<12;id++){
  g.enter(id,'front')
  const caches=g.w.objects.filter(o=>o.kind==='cache')
  assert.equal(traces(g.s,id).fragments.length,0)
  g.r.taken=[caches.at(-1).id]
  let t=traces(g.s,id)
  assert.equal(t.found,1)
  assert.deepEqual(t.fragments,[{id:caches.at(-1).id,slot:caches.at(-1).val,text:vestigeFragments[id][caches.at(-1).val]}])
  assert.deepEqual(traces(decode(encode(g.s)),id).fragments,t.fragments)
  g.r.taken=caches.map(o=>o.id).reverse()
  t=traces(g.s,id)
  assert.equal(t.fragments.length,caches.length)
  assert.deepEqual(t.fragments.map(f=>f.slot),caches.map(o=>o.val).sort((a,b)=>a-b))
  assert.equal(passage(t,false),echoes[id][1].split('|')[0])
  assert.equal(passage(t,true),echoes[id][1].split('|')[1])
 }
})
