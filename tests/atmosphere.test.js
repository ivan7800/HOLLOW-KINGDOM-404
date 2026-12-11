import test from 'node:test'
import assert from 'node:assert/strict'
import { atmosphereProfile,particleBudget,flamePose,makeAtmosphere,updateAtmosphere } from '../src/atmosphere.js'
test('all twelve regions have distinct atmosphere palettes and bounded parameters',()=>{
 const profiles=Array.from({length:12},(_,i)=>atmosphereProfile(i))
 assert.equal(new Set(profiles.map(p=>p[2])).size,12)
 for(const p of profiles){
  assert.ok(p[0]>=.02&&p[0]<=.065)
  assert.ok(p[3]>=.05&&p[3]<=.10)
  assert.ok(p[4]>=0&&p[4]<=.6)
  assert.ok(Math.abs(p[5])<=.35&&p[6]>=.4&&p[6]<=.7)
 }
 for(let i=0;i<1000;i++){
  const p=flamePose(i/13,i%17,-i%32)
  assert.ok(p.height>=.865-1e-8&&p.height<=1.135+1e-8)
  assert.ok(Math.abs(p.lean)<=.12&&p.halo>=2.84-1e-8&&p.halo<=3.36+1e-8)
 }
})
test('actual Three.js cloud shares one geometry, bounded embers and per-tier draw counts',()=>{
 const w={id:5},positions=new Array(6900).fill(0)
 const lamps=Array.from({length:40},(_,i)=>({x:i,y:2,z:-i}))
 const cloud=makeAtmosphere(w,positions,lamps)
 assert.equal(cloud.geometry.attributes.position.count,2460)
 assert.equal(cloud.geometry.attributes.ember.array.reduce((a,b)=>a+b,0),160)
 assert.equal(cloud.geometry.attributes.ember.count,2460)
 for(let q=0;q<5;q++){
  updateAtmosphere(cloud,w.id,20,q,100,540)
  assert.equal(cloud.visible,q!==4)
  assert.equal(cloud.geometry.drawRange.count,particleBudget(q))
  assert.equal(cloud.material.uniforms.time.value,20)
  assert.ok(Math.abs(cloud.material.uniforms.density.value-(atmosphereProfile(5)[0]+.0068))<1e-8)
 }
 cloud.geometry.dispose();cloud.material.dispose()
})
