import test from 'node:test'
import assert from 'node:assert/strict'
import { rigProfile,sceneProfile,archHeight,attackPose } from '../src/visual-style.js'
import { foes,bosses } from '../data/foes.js'
import { regions } from '../data/regions.js'
test('all canonical anatomy IDs have distinct stable cosmetic rigs',()=>{
  const ids=[...new Set([...foes,...bosses].map(x=>x[1]))].sort()
  assert.equal(ids.length,8)
  assert.equal(new Set(ids.map(i=>rigProfile(i).name)).size,8)
  for(const id of ids) assert.ok(rigProfile(id).gait>0&&rigProfile(id).chest.every(v=>v>0))
})
test('all regional arch crowns are distinct and never below spring line',()=>{
  const crowns=regions.map(r=>archHeight(r[4],3,5,1))
  assert.equal(new Set(crowns).size,12)
  for(const r of regions){
    assert.equal(archHeight(r[4],3,5,0),5)
    assert.ok(sceneProfile(r[4])[2]>0)
    for(let i=0;i<=8;i++)assert.ok(archHeight(r[4],3,5,i/8)>=5)
  }
})
test('attack telegraph reflects actual phase timer and never mutates enemy',()=>{
  const e=Object.freeze({state:'wind',tell:2,timer:.8,phase:2,action:'pounce'})
  const pose=attackPose(e)
  assert.equal(pose.progress,.5)
  assert.ok(pose.lunge&&!pose.cast)
  assert.equal(attackPose({state:'wind',tell:1,timer:-1,action:'bolt'}).progress,1)
  assert.equal(attackPose({state:'recover',cd:2,timer:.57}).settle,.5)
})
