import test from 'node:test'
import assert from 'node:assert/strict'
import { items } from '../data/items.js'
import { itemArt,itemIllustration } from '../src/item-art.js'
test('195 catalogue items resolve to 33 authored silhouettes and bounded colour grades',()=>{
 const families=new Set()
 for(const id of Object.keys(items)){
  const a=itemArt(id),svg=itemIllustration(id)
  families.add(a.family)
  assert.match(a.color,/^#[0-9a-f]{6}$/i)
  assert.ok(a.grade>=0&&a.grade<=3)
  assert.match(svg,/^<svg .*aria-hidden="true"/)
  assert.match(svg,/<g transform="translate\(8 8\)" class="art-object">[\s\S]+<\/g>/)
  assert.ok(!/undefined|<script|<image|href=|https?:|onload=/i.test(svg))
 }
 assert.equal(families.size,33)
 assert.equal(itemIllustration('unknown'),'')
})
test('key weapon, spell and provision silhouettes match gameplay properties',()=>{
 assert.equal(itemArt('w0').family,'sword')
 assert.equal(itemArt('w1').family,'mace')
 assert.equal(itemArt('w2').family,'bow')
 assert.equal(itemArt('m0').family,'needle')
 assert.equal(itemArt('m1').family,'mending')
 assert.equal(itemArt('i0').family,'heal')
 assert.equal(itemArt('i2').family,'ore')
})
