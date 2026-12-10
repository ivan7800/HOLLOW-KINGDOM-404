import test from 'node:test'
import assert from 'node:assert/strict'
import { flameGeometry, bladeGeometry, axeGeometry } from '../src/art-geometry.js'
test('shared original art meshes have finite vertices, normals and bounded counts',()=>{
  for(const make of [flameGeometry,bladeGeometry,axeGeometry]){
    const g=make()
    assert.ok(g.attributes.position.count>0 && g.attributes.position.count<1600)
    assert.ok([...g.attributes.position.array].every(Number.isFinite))
    assert.ok([...g.attributes.normal.array].every(Number.isFinite))
    assert.ok(g.boundingSphere.radius>0 && g.boundingSphere.radius<2)
    g.dispose()
  }
})
test('blade outward side normals and point are correctly oriented',()=>{
  const g=bladeGeometry(),p=g.attributes.position,n=g.attributes.normal
  for(let i=0;i<p.count;i+=3){
    const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3
    const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3
    if(Math.hypot(n.getX(i),n.getZ(i))>.1) assert.ok(x*n.getX(i)+z*n.getZ(i)>0)
  }
  g.computeBoundingBox()
  assert.equal(g.boundingBox.min.y,0);assert.equal(g.boundingBox.max.y,1)
  g.dispose()
})
