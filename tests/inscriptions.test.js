import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { initial,valid,target } from '../src/rpg.js'
import { world } from '../src/world.js'
import { free } from '../src/physics.js'
import { inscriptionEntry,inscriptionSite,inscriptionNear } from '../src/inscriptions.js'
import { encode,decode } from '../src/save.js'
test('twelve bilingual traces are attached to deterministic traversable decoration sites',()=>{
 const names=new Set()
 for(let id=0;id<12;id++){
  const w=world(id),site=inscriptionSite(w),entry=inscriptionEntry(id)
  assert.ok(site&&free(w,site.x,site.z,.06),String(id))
  assert.deepEqual(site,inscriptionSite(world(id)))
  assert.equal(entry.title.split('|').length,2)
  assert.equal(entry.text.split('|').length,2)
  assert.ok(entry.reward>=8&&entry.reward<=30)
  names.add(entry.title)
 }
 assert.equal(names.size,12)
})
test('real Game interaction rejects unsafe and distant reading, grants XP once and survives reload',()=>{
 for(let id=0;id<12;id++){
  const events=[],s=initial(),g=new Game(s,(k,v)=>events.push([k,v]))
  g.enter(id,'front')
  const o=g.inscription
  assert.ok(o)
  s.x=500;s.z=500;assert.equal(g.interact(o),false)
  s.x=o.x;s.z=o.z
  g.danger=true;assert.equal(g.interact(o),false)
  g.danger=false
  assert.equal(inscriptionNear(g),o)
  assert.equal(g.interact({...o}),false)
  assert.equal(g.interact(o),true)
  assert.equal(s.xp,inscriptionEntry(id).reward)
  assert.equal(g.r.inscriptionRead,true)
  assert.equal(events.filter(([k])=>k==='inscription').length,1)
  assert.equal(g.interact(o),true)
  assert.equal(s.xp,inscriptionEntry(id).reward)
  assert.equal(events.filter(([k])=>k==='inscription').at(-1)[1].first,false)
  assert.ok(valid(s))
  const restored=new Game(decode(encode(s)))
  assert.equal(restored.r.inscriptionRead,true)
  assert.equal(restored.interact(restored.inscription),true)
  assert.equal(restored.s.xp,s.xp)
  restored.r.inscriptionRead='true'
  assert.equal(valid(restored.s),false)
 }
})
