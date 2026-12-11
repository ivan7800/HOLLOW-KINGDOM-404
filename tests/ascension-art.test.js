import test from 'node:test'
import assert from 'node:assert/strict'
import { regions } from '../data/regions.js'
import { ascensionProfile, reliefEnabled, surfaceResponse, lampPower } from '../src/ascension-art.js'
import { applyPaletteQuality } from '../src/materials.js'
test('all twelve regions have distinct bounded lighting and material profiles',()=>{
  const themes=regions.map(r=>r[4])
  assert.equal(new Set(themes.map(t=>ascensionProfile(t))).size,12)
  for(const theme of themes){
    const [ambient,key,lamp,ground,wet]=ascensionProfile(theme)
    assert.ok(ambient>=1&&ambient<=1.1&&key>=.9&&key<=1.1&&lamp>=1&&lamp<=1.1)
    assert.ok(ground>0&&wet>=0&&wet<=1)
    for(const kind of ['stone','metal','wood']){
      const r=surfaceResponse(theme,kind)
      assert.ok(r.bump>0&&r.bump<.1&&r.shine>0&&r.shine<60)
    }
    for(let i=0;i<3;i++)for(let j=0;j<120;j++){
      const v=lampPower(theme,j/12,i)
      assert.ok(v>=18&&v<=24)
      assert.equal(v,lampPower(theme,j/12,i))
    }
  }
  assert.ok(surfaceResponse('water','stone').shine>surfaceResponse('library','stone').shine)
})
test('relief switches existing meshes and future palette references only in premium modes',()=>{
  assert.deepEqual([0,1,2,3,4].map(reliefEnabled),[false,false,true,true,false])
  const base={}, detailed={}, other={}
  const lib={stone:base,reliefActive:false,reliefPairs:[['stone',base,detailed]]}
  const a={material:base},b={material:other},batch={material:base,isInstancedMesh:true}
  let traversals=0
  const root={traverse(fn){traversals++;fn(a);fn(b);fn(batch)}}
  applyPaletteQuality(lib,[root],2)
  assert.equal(a.material,detailed)
  assert.equal(lib.stone,detailed)
  assert.equal(b.material,other)
  assert.equal(batch.material,base)
  applyPaletteQuality(lib,[root],3)
  assert.equal(traversals,1)
  applyPaletteQuality(lib,[root],4)
  assert.equal(a.material,base)
  assert.equal(lib.stone,base)
  assert.equal(traversals,2)
})
