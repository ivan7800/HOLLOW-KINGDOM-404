import test from 'node:test'
import assert from 'node:assert/strict'
import { world } from '../src/world.js'
import { record } from '../src/rpg.js'
import { mapTiles,explorationPolicy,explorationProgress,mapGoal,mapView } from '../src/exploration.js'
import { cell,U } from '../src/physics.js'
test('three distinct exploration policies, secrets not revealed by guidance or echo',()=>{
 assert.deepEqual(explorationPolicy(0),{goal:false,route:false,reveal:false})
 assert.deepEqual(explorationPolicy(1),{goal:true,route:false,reveal:false})
 assert.deepEqual(explorationPolicy(2),{goal:true,route:true,reveal:true})
 for(let i=0;i<12;i++){
  const w=world(i),r=record()
  r.marks=[w.S.join(',')]
  assert.equal(mapTiles(w,r,0).length,1)
  assert.equal(mapTiles(w,r,1).length,1)
  for(const list of [mapTiles(w,r,2),mapTiles(w,r,0,true)])
   assert.ok(list.every(([,t])=>!t.type.startsWith('secret-')))
  assert.equal(explorationProgress(w,r).visited,1)
  assert.equal(explorationProgress(w,r).total,mapTiles(w,r,2).length)
  r.rite=2
  assert.equal(mapTiles(w,r,2).length,w.tiles.size)
 }
})
test('balanced markers cannot reveal unvisited targets or gate approach',()=>{
 const w=world(0),r=record(),g={w,r}
 const goal=w.objects.find(o=>o.kind==='key'),gate=w.objects.find(o=>o.kind==='gate')
 const visible=new Set([w.S.join(',')])
 assert.equal(mapGoal(g,goal,0,visible),null)
 assert.equal(mapGoal(g,goal,1,visible),null)
 assert.equal(mapGoal(g,gate,1,visible),null)
 visible.add(cell(goal.x,goal.z))
 assert.equal(mapGoal(g,goal,1,visible),goal)
 visible.add('0,-17')
 assert.deepEqual(mapGoal(g,gate,2,visible),{x:0,z:-17*U})
})

test('map fits early discovery at readable scale and keeps full maps in frame',()=>{
 const w=world(0),start={x:w.S[0]*U,z:w.S[1]*U}
 const tiny=mapView([start],start)
 assert.equal(tiny.scale,100)
 const all=[...w.tiles.values()],fit=mapView(all,start)
 for(const t of all){
  assert.ok(Math.abs((t.x/U-fit.cx)*fit.scale)<600)
  assert.ok(Math.abs((t.z/U-fit.cz)*fit.scale)<320)
 }
 const zoom=mapView(all,start,2.5)
 assert.equal(zoom.scale,fit.scale*2.5)
 assert.equal(zoom.cx,start.x/U);assert.equal(zoom.cz,start.z/U)
})
