import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { world,sync } from '../src/world.js'
import { cell,loc,path,free } from '../src/physics.js'
import { annexLandmark } from '../src/annex-art.js'
import { Forms } from '../src/models.js'
const dirs=[[1,0],[-1,0],[0,1],[0,-1]]
test('twelve regional annexes preserve every original cell, save ID, chamber and encounter',()=>{
  const motifs=new Set()
  for(let id=0;id<12;id++){
    const old=world(id,{regionalAnnexes:false}),w=world(id),a=w.annex
    assert.ok(a,'missing annex '+id)
    motifs.add(a.motif)
    assert.deepEqual(w.objects,old.objects)
    assert.deepEqual(w.spawns,old.spawns)
    assert.deepEqual(w.solid,old.solid)
    assert.deepEqual(w.chamber,old.chamber)
    assert.deepEqual(w.rite,old.rite)
    for(const [k,v] of old.tiles)assert.deepEqual(w.tiles.get(k),v)
    assert.equal(w.tiles.size,old.tiles.size+a.cells.length)
    assert.ok(w.tiles.size<=600)
    assert.deepEqual(world(id).annex,a)
    let edges=0
    for(const [x,z] of a.cells){
      const p=loc(x,z)
      assert.ok(free(w,p.x,p.z,.36))
      for(const [dx,dz] of dirs)if(old.tiles.has((x+dx)+','+(z+dz)))edges++
    }
    assert.equal(edges,1)
    sync(w,{}, {corruption:0})
    const start=loc(...w.S)
    for(const goal of [w.B,w.L,w.R,w.chamber.treasure])assert.equal(path(w,start,loc(...goal)).length,0)
    sync(w,{mist:true,veil:true,open:true,bridge:true,rite:2},{corruption:35})
    assert.ok(path(w,start,loc(...a.end)).length)
  }
  assert.equal(motifs.size,12)
})
test('all twelve annex landmarks build shared Three.js meshes without new collision objects',()=>{
  const mats={}
  for(const k of ['stone','pale','dark','bone','gold','wood','leaf','bronze','steel','light','hot','fire','rust','blood','hide','cloth','violet','red'])mats[k]=new T.MeshBasicMaterial()
  const f=new Forms(mats)
  for(let id=0;id<12;id++){
    const w=world(id),root=new T.Group()
    const g=annexLandmark(f,root,w)
    assert.ok(g&&g.children.length>=3&&g.children.length<=9)
    for(const m of g.children){
      assert.ok(m.isMesh&&Object.values(mats).includes(m.material)&&Object.values(f.geo).includes(m.geometry))
      assert.ok(m.position.y>=3)
    }
  }
  for(const g of Object.values(f.geo))g.dispose()
  for(const m of Object.values(mats))m.dispose()
})
