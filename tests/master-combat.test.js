import test from 'node:test'
import assert from 'node:assert/strict'
import { contactFeedback,tickContact,contactPose,firstContact } from '../src/steel.js'
import { damage } from '../src/combat.js'
import { Game } from '../src/game.js'
import { bearing } from '../src/math.js'
test('five weapon families have distinct contact recoil, heavier strikes amplify it and all effects expire',()=>{
 const g={}
 const amounts=[]
 for(let style=0;style<5;style++){
  contactFeedback(g,style,'hit')
  amounts.push(contactPose(g.contactFx).recoil)
  contactFeedback(g,style,'hit',true)
  const initial=contactPose(g.contactFx).recoil
  assert.ok(initial>amounts[style])
  tickContact(g,.08)
  assert.ok(contactPose(g.contactFx).recoil<initial)
  tickContact(g,1)
  assert.equal(g.contactFx,null)
 }
 assert.equal(new Set(amounts).size,5)
 assert.ok(amounts[1]>amounts[0]&&amounts[2]<amounts[0])
})
test('wall contact is located before the obstructed enemy and not beyond reach',()=>{
 const a={x:0,z:0},b={x:0,z:3}
 const blocked=(w,x,z)=>z<1.4
 const q=firstContact({},a,b,blocked)
 assert.ok(q.z>=1.4&&q.z<1.56)
 assert.equal(firstContact({},a,b,()=>true),null)
 assert.equal(firstContact({},a,a,()=>false),null)
})
test('real parry and ordinary block produce shield recoil without camera displacement',()=>{
 const g=new Game(),e=g.mobs[0]
 // Place the attacker in the forward arc using the same bearing convention.
 e.x=g.s.x;e.z=g.s.z+1
 g.s.yaw=bearing(g.s,e);g.block=true;g.blockTime=0
 const life=g.s.life
 damage(g,20,e)
 assert.equal(g.s.life,life)
 assert.equal(g.contactFx.kind,'parry')
 assert.ok(contactPose(g.contactFx).shield>0)
 assert.equal(contactPose(g.contactFx).recoil,0)
 g.blockTime=1;g.s.sta=100
 damage(g,20,e)
 assert.equal(g.contactFx.kind,'guard')
 assert.equal(g.s.sta,90)
})
