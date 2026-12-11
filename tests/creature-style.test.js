import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { foes,bosses } from '../data/foes.js'
import { creatureProfile,creatureCount,signaturePose } from '../src/creature-style.js'
import { Forms,figure,animate } from '../src/models.js'
test('canonical catalog has one distinct authored profile per creature',()=>{
  const keys=new Set()
  for(const [boss,catalog] of [[false,foes],[true,bosses]]){
    assert.equal(creatureCount(boss),catalog.length)
    for(let i=0;i<catalog.length;i++){
      const p=creatureProfile(i,boss)
      assert.ok(p)
      const key=JSON.stringify(p)
      assert.ok(!keys.has(key),'duplicate '+catalog[i][0])
      keys.add(key)
      assert.ok(p[2]>=.7&&p[2]<=1.4&&p[3]>=.7&&p[3]<=1.4&&p[4]>=.7&&p[4]<=1.3)
      assert.equal(signaturePose(p,0,1,false).scale,1)
      assert.equal(signaturePose(p,0,2,false).scale,1.12)
      assert.equal(signaturePose(p,1,2,true).tilt,0)
    }
  }
  assert.equal(keys.size,60)
})
test('real Three.js rigs build all sixty signature meshes and animate without changing domain state',()=>{
  const mats={}
  for(const k of ['hide','black','bone','slate','blood','cloth','wood','rust','stone','gold','bronze','steel','dark','red','light','flag','pale','leaf','violet'])mats[k]=new T.MeshBasicMaterial()
  const f=new Forms(mats),scene=new T.Scene()
  for(const [boss,catalog] of [[false,foes],[true,bosses]])for(let i=0;i<catalog.length;i++){
    const m=figure(f,scene,catalog[i][1],boss,false,false,i)
    assert.ok(m.signature)
    assert.ok(m.signature.children.length>=2&&m.signature.children.length<=6)
    for(const node of m.signature.children){
      assert.ok(node.isMesh&&Object.values(mats).includes(node.material))
      assert.ok(Object.values(f.geo).includes(node.geometry))
    }
    m.glow=new T.Object3D()
    const e=Object.freeze({id:i,shape:catalog[i][1],state:'wind',hp:100,yaw:0,phase:2,tell:1,timer:.5,hit:0,stun:0,dying:0,action:catalog[i][3]})
    animate(m,e,1.5)
    assert.ok(Number.isFinite(m.body.position.y)&&Number.isFinite(m.signature.rotation.z))
    assert.ok(Math.abs(m.signature.scale.x-m.identity[2]*1.12)<1e-8)
    scene.remove(m.root)
  }
  for(const model of [figure(f,scene,2,false,true),figure(f,scene,2,false,false,true)])assert.equal(model.signature,null)
  for(const g of Object.values(f.geo))g.dispose()
  for(const m of Object.values(mats))m.dispose()
})
