import test from 'node:test'
import assert from 'node:assert/strict'
import { AdaptiveResolution, renderRatio, nearestLamps } from '../src/performance.js'
import { disposeRegion } from '../src/render.js'
import * as T from 'three'
test('adaptive resolution reduces sustained load, recovers slowly and stays bounded', () => {
  const a=new AdaptiveResolution()
  assert.equal(a.observe(NaN,60),false)
  for(let i=0;i<1200;i++) a.observe(45,60)
  assert.equal(a.factor,.55)
  // Three 1.8 s good windows and a 0.5 s settling period per +0.05.
  // Recovery from 0.55 takes about 53 s, not 40 s.
  for(let i=0;i<5000;i++) a.observe(8,60)
  assert.ok(a.factor > .55 && a.factor < 1, 'recovery is deliberately gradual')
  for(let i=0;i<2500;i++) a.observe(8,60)
  assert.equal(a.factor,1)
  a.reset()
  assert.equal(a.factor,1)
})
test('adaptive resolution can respond even to sub-one-FPS frame intervals', () => {
  const a = new AdaptiveResolution()
  for (let i=0;i<30;i++) a.observe(1500,30)
  assert.equal(a.factor,.55)
})
test('resolution factor preserves existing profile cap and scales both axes', () => {
  assert.equal(renderRatio(2,1920,4,90),850/1920*.9)
  assert.ok(Math.abs(renderRatio(1,1000,3,100,.55)-.55)<1e-10)
})
test('nearest lights do not mutate lamp list and handle sparse scenes', () => {
  const l=[{x:3,z:2},{x:0,z:1},{x:1,z:0},{x:9,z:9}]
  assert.deepEqual(nearestLamps(l,{x:0,z:0},2),[l[1],l[2]])
  assert.equal(l[0].x,3)
  assert.deepEqual(nearestLamps([],{x:0,z:0}),[])
})
test('region disposal releases shared resources once, including unused forms, not sprite geometry', () => {
  const g=new T.BoxGeometry(), unused=new T.SphereGeometry(), map=new T.Texture()
  const m=new T.MeshBasicMaterial({map}), sp=new T.SpriteMaterial({map})
  const a=new T.Scene(), b=new T.Scene(), sprite=new T.Sprite(sp)
  a.add(new T.Mesh(g,m),sprite)
  b.add(new T.Mesh(g,m))
  const counters=new Map()
  for(const res of [g,unused,map,m,sp,sprite.geometry]) res.addEventListener('dispose',()=>counters.set(res,(counters.get(res)||0)+1))
  disposeRegion([a,b],{geo:{g,unused},mat:{m,sp}})
  for(const res of [g,unused,map,m,sp]) assert.equal(counters.get(res),1)
  assert.equal(counters.get(sprite.geometry),undefined)
})
