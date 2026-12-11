import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Forms,figure,animate } from '../src/models.js'
import { foes,bosses } from '../data/foes.js'
import { creatureMeshNames,creatureGeometry,jointPose } from '../src/creature-geometry.js'
test('five anatomical meshes have bounded geometry and valid positions/normals',()=>{
 assert.equal(creatureMeshNames.length,5)
 for(const name of creatureMeshNames){
  const g=creatureGeometry(name)
  assert.ok(g.attributes.position.count<=100)
  assert.ok(g.index.count/3<=140)
  assert.ok([...g.attributes.position.array,...g.attributes.normal.array].every(Number.isFinite))
  assert.equal(g.boundingBox.min.y,-.5)
  assert.equal(g.boundingBox.max.y,.5)
  assert.ok(g.boundingSphere.radius<1)
  g.dispose()
 }
})
test('actual 60 enemy rigs share new meshes, animate joints and preserve state',()=>{
 const mats={}
 for(const k of ['hide','black','bone','slate','blood','cloth','wood','rust','stone','gold','bronze','steel','dark','red','light','flag','pale','leaf','violet'])mats[k]=new T.MeshBasicMaterial()
 const f=new Forms(mats),scene=new T.Scene()
 const shared=new Set(creatureMeshNames.map(n=>f.geo[n]))
 for(const [boss,catalog] of [[false,foes],[true,bosses]])for(const [id,def] of catalog.entries()){
  const m=figure(f,scene,def[1],boss,false,false,id)
  assert.equal(m.knees.length,2);assert.equal(m.elbows.length,2)
  assert.ok(m.knees.every((k,i)=>k.parent===m.legs[i]&&k.children.length===2))
  assert.ok(m.elbows.every((k,i)=>k.parent===m.arms[i]&&k.children.length>=2))
  let count=0;m.root.traverse(n=>{if(shared.has(n.geometry))count++})
  assert.ok(count>=12)
  m.glow=new T.Object3D()
  const e=Object.freeze({id,shape:def[1],state:'wind',hp:100,yaw:0,phase:2,tell:1,timer:.5,hit:0,stun:0,dying:0,action:def[3]})
  animate(m,e,1.5)
  assert.ok(m.elbows.every(k=>k.rotation.x<0))
  assert.ok(m.knees.every(k=>Number.isFinite(k.rotation.x)&&Math.abs(k.rotation.x)<1))
  animate(m,{...e,state:'idle'},2)
  assert.ok(m.elbows.every(k=>Math.abs(k.rotation.x)<1e-8))
  scene.remove(m.root)
 }
 for(const m of [figure(f,scene,2,false,true),figure(f,scene,2,false,false,true)]){
  assert.equal(m.knees.length,0);assert.equal(m.elbows.length,0)
  m.root.traverse(n=>assert.ok(!shared.has(n.geometry)))
 }
 Object.values(f.geo).forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose())
})
test('joint bend is bounded and switches with gait and attack type',()=>{
 const p={moving:true,phase:Math.PI/2,sign:1,wind:false,recover:false,prep:0,settle:0,cast:false,lunge:false,animal:false,fly:false,dying:false}
 assert.equal(jointPose(p).knee,.76)
 assert.equal(jointPose({...p,sign:-1}).knee,0)
 assert.equal(jointPose({...p,moving:false,wind:true,lunge:true,prep:1}).knee,.45)
 assert.equal(jointPose({...p,moving:false,wind:true,cast:true,prep:1}).elbow,.65)
})
