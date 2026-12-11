import test from 'node:test'
import assert from 'node:assert/strict'
import { combatActions,keyboardDefaults,padDefaults,cleanBindings,swapBinding,keyboardAction,padAction,keyLabel,padLabel,padGlyphs } from '../src/bindings.js'
test('combat remapping never creates collisions and invalid stored maps fall back',()=>{
 for(const defaults of [keyboardDefaults,padDefaults]){
  assert.deepEqual(cleanBindings(null,defaults),defaults)
  assert.deepEqual(cleanBindings(Array(5).fill(defaults[0]),defaults),defaults)
  let map=[...defaults]
  for(let i=0;i<100;i++){
   map=swapBinding(map,defaults,combatActions[i%5],i%2?1:-1)
   assert.equal(new Set(map).size,5)
   assert.ok(map.every(v=>defaults.includes(v)))
  }
 }
})
test('keyboard and pad resolve actual remaps, fixed actions and glyph override',()=>{
 const cfg={keyCombat:swapBinding(keyboardDefaults,keyboardDefaults,'light'),padCombat:swapBinding(padDefaults,padDefaults,'light'),padGlyph:0}
 assert.equal(keyboardAction('KeyR',cfg,'heavy'),'light')
 assert.equal(keyboardAction('KeyX',cfg,'light'),'heavy')
 assert.equal(keyboardAction('KeyE',cfg,'act'),'act')
 assert.equal(padAction(7,cfg,'heavy'),'light')
 assert.equal(padAction(5,cfg,'light'),'heavy')
 assert.equal(padAction(0,cfg,'act'),'act')
 assert.equal(keyLabel(cfg,'light'),'R')
 assert.equal(padGlyphs('DualSense Wireless Controller'),'ps')
 assert.equal(padGlyphs('Xbox Wireless Controller'),'xbox')
 assert.equal(padLabel(cfg,'light','DualSense'),'R2')
 assert.equal(padLabel({...cfg,padGlyph:1},'light','DualSense'),'RT')
 assert.equal(padLabel({...cfg,padGlyph:2},'act','Xbox'),'✕')
})
