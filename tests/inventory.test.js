import test from 'node:test'
import assert from 'node:assert/strict'
import { items } from '../data/items.js'
import { initial,grant,equip } from '../src/rpg.js'
import { inventoryList,itemGrade,compareGear } from '../src/inventory.js'
test('inventory filters all 195 catalog entries by slot, quantity and equipment',()=>{
 const s=initial()
 for(const id of Object.keys(items))grant(s,id)
 assert.equal(inventoryList(s).length,195)
 for(let slot=0;slot<6;slot++){
  const list=inventoryList(s,{slot})
  assert.equal(list.length,Object.values(items).filter(it=>it.slot===slot).length)
  assert.ok(list.every(id=>items[id].slot===slot))
 }
 s.bag.i0=0
 assert.ok(!inventoryList(s).includes('i0'))
 assert.deepEqual(new Set(inventoryList(s,{equipped:true})),new Set(s.gear.filter(k=>k&&s.bag[k]>0)))
 for(const en of [true,false]){
  const list=inventoryList(s,{order:'value',en})
  assert.ok(list.every((id,i)=>i===0||items[list[i-1]].price>=items[id].price))
 }
 const list=inventoryList(s,{order:'grade'})
 assert.ok(list.every((id,i)=>i===0||itemGrade(items[list[i-1]])>=itemGrade(items[id])))
 assert.ok(Object.values(items).every(it=>itemGrade(it)>=0&&itemGrade(it)<=3))
})
test('comparison shows upgrade-aware base damage, inverse costs and neutral cross-family changes',()=>{
 const s=initial()
 grant(s,'w5')
 s.up.w5=2
 const a=compareGear(s,'w5')
 assert.equal(a.current,'w0')
 assert.equal(a.comparable,true)
 assert.equal(a.rows[0].candidate,items.w5.dmg+12)
 assert.equal(a.rows[0].delta,items.w5.dmg+12-items.w0.dmg)
 assert.equal(a.rows[2].better,-Math.sign(a.rows[2].delta))
 const b=compareGear(s,'w2')
 assert.equal(b.comparable,false)
 assert.ok(b.rows.every(row=>row.better===0))
 assert.equal(compareGear(s,'w0'),null)
 assert.equal(compareGear(s,'i0'),null)
 assert.equal(compareGear(s,'t0'),null)
})
