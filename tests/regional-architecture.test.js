import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Forms } from '../src/models.js'
import { regions } from '../data/regions.js'
import { architectureProfile,archSection,towerProfile,regionalSeal } from '../src/regional-architecture.js'
test('12 regional profiles preserve arch spring and crown while varying silhouette',()=>{
 const themes=regions.map(r=>r[4])
 assert.equal(new Set(themes.map(t=>JSON.stringify(architectureProfile(t)))).size,12)
 assert.equal(new Set(themes.map(t=>JSON.stringify([.25,.5,.75].map(x=>archSection(t,x))))).size>=8,true)
 for(const theme of themes){
  assert.deepEqual(archSection(theme,0),{x:1,y:0})
  assert.ok(Math.abs(archSection(theme,1).x)<1e-10)
  assert.equal(archSection(theme,1).y,1)
  let last=archSection(theme,0)
  for(let i=1;i<=100;i++){
   const p=archSection(theme,i/100)
   assert.ok(p.x<=last.x+1e-10&&p.y>=last.y-1e-10)
   assert.ok(p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)
   last=p
  }
  const tower=towerProfile(theme,5)
  assert.ok(tower.height>0&&tower.width>0)
 }
})
test('actual regional seals reuse existing geometry and exactly three decorative instances',()=>{
 const mats={}
 for(const k of ['gold','bronze','bone','dark','wood','leaf','steel','light','blood','hide','red','pale','violet'])mats[k]=new T.MeshBasicMaterial()
 const f=new Forms(mats),signatures=new Set()
 for(const r of regions){
  const root=new T.Group()
  regionalSeal((...args)=>f.part(root,...args),r[4],7,3)
  assert.equal(root.children.length,3)
  assert.ok(root.children.every(m=>m.isMesh&&Object.values(mats).includes(m.material)&&Object.values(f.geo).includes(m.geometry)&&m.position.y>6))
  signatures.add(JSON.stringify(root.children.map(m=>[m.geometry.id,m.material.id,m.position.toArray(),m.scale.toArray(),m.rotation.z])))
 }
 assert.equal(signatures.size,12)
 Object.values(f.geo).forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose())
})
