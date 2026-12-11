import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { world } from '../src/world.js'
import { cell,U,free,loc } from '../src/physics.js'
import { Forms } from '../src/models.js'
import { planDressing,dressingProfile,dressEdge,supportAnnex } from '../src/world-dressing.js'
test('regional plans choose deterministic nonoverlapping boundary sites without changing world state',()=>{
 const motifs=new Set()
 for(let id=0;id<12;id++){
  const w=world(id),before=structuredClone(w)
  const sites=planDressing(w)
  assert.ok(sites.size>0&&sites.size<=9)
  assert.deepEqual(sites,planDressing(world(id)))
  assert.deepEqual(w,before)
  motifs.add(dressingProfile(id)[0])
  for(const s of sites.values()){
   const t=w.tiles.get(s.k)
   assert.ok(t)
   assert.ok(!w.tiles.has(cell(t.x+s.dx*U,t.z+s.dz*U)))
   assert.ok(w.objects.every(o=>Math.hypot(o.x-s.x,o.z-s.z)>=1.9))
   assert.ok(w.spawns.every(o=>Math.hypot(o.x-s.x,o.z-s.z)>=1.7))
  }
 }
 assert.equal(motifs.size,12)
})
test('actual regional meshes fit bounded budgets and clear the central walking area',()=>{
 const mats={}
 for(const k of ['stone','pale','dark','bone','gold','wood','leaf','bronze','steel','light','rust','blood','hide','cloth','violet','red'])mats[k]=new T.MeshBasicMaterial()
 const f=new Forms(mats)
 for(let id=0;id<12;id++){
  const w=world(id),root=new T.Group()
  // Test local extents with outward-facing z axis for all 12 compositions.
  const site={x:0,y:0,z:1.48,dx:0,dz:1}
  for(const full of [false,true]){
   const g=dressEdge(f,root,w,site,full)
   assert.ok(g.children.length>=4&&g.children.length<=7)
   assert.ok(g.children.every(m=>m.isMesh&&Object.values(mats).includes(m.material)&&Object.values(f.geo).includes(m.geometry)))
   const b=new T.Box3().setFromObject(g)
   if(full)assert.ok(b.min.z>=1.05,b.min.z)
   else assert.ok(b.min.z>=1.3,b.min.z)
   root.remove(g)
  }
  const a=supportAnnex(f,root,w)
  assert.ok(a)
  assert.equal(a.children.length,5)
  for(const m of a.children){
   assert.ok(m.material&&m.geometry)
   if(m.position.y<2.8)assert.ok(m.position.z-m.scale.z/2>=1.3)
   else assert.ok(m.position.y-m.scale.y/2>=2.8)
  }
  const end=loc(...w.annex.end)
  assert.ok(free(w,end.x,end.z,.36))
 }
 Object.values(f.geo).forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose())
})
