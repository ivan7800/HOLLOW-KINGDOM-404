import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { initial,rest,grant,equip,valid } from '../src/rpg.js'
import { canAscend,planAscension,cycleOf,cycleScale } from '../src/cycles.js'
import { encode,decode,save,load } from '../src/save.js'
test('NG+ requires a valid ending in this campaign, preserves character and resets world',()=>{
 const g=new Game()
 assert.equal(canAscend(g.s),false)
 g.enter(11,'front')
 assert.equal(g.finish(0),false)
 g.r.boss=true
 assert.equal(canAscend(g.s),false)
 assert.equal(g.finish(0),true)
 assert.equal(canAscend(g.s),true)
 g.s.level=18;g.s.attrs[2]=12;g.s.coins=144
 g.s.corruption=71;g.s.quests[0]=2;g.s.seen=[1,40];g.s.codex=[0]
 grant(g.s,'w5');equip(g.s,'w5');g.s.up.w5=2
 const before=JSON.stringify(g.s)
 const next=planAscension(g.s,rest)
 assert.equal(JSON.stringify(g.s),before)
 for(const key of ['level','attrs','coins','gear','bag','up','seen','ends','xp','points','time','deaths'])assert.deepEqual(next[key],g.s[key])
 assert.equal(next.zone,0);assert.equal(next.corruption,0);assert.equal(next.ngCycle,1)
 assert.deepEqual(next.zones,{});assert.deepEqual(next.quests,{});assert.deepEqual(next.codex,[])
 assert.equal(valid(next),true)
 const replay=new Game(decode(encode(next)))
 assert.equal(canAscend(replay.s),false)
 replay.enter(11,'front');replay.r.boss=true
 assert.equal(canAscend(replay.s),false)
 assert.equal(replay.finish(0),true)
 const second=planAscension(replay.s,rest)
 assert.equal(cycleOf(second),2)
 const last=new Game(second);last.enter(11,'front');last.r.boss=true
 assert.equal(last.finish(0),true);assert.equal(canAscend(last.s),false)
 assert.equal(planAscension(last.s,rest),null)
})
test('real world enemies scale health and outgoing damage per cycle including bosses',()=>{
 for(let z=0;z<12;z++){
  const baseline=new Game();baseline.enter(z,'front')
  for(const n of [1,2]){
   const s=initial();s.ngCycle=n
   const g=new Game(s);g.enter(z,'front')
   assert.equal(g.mobs.length,baseline.mobs.length)
   for(let i=0;i<g.mobs.length;i++){
    assert.equal(g.mobs[i].id,baseline.mobs[i].id)
    assert.equal(g.mobs[i].max,Math.round(baseline.mobs[i].max*cycleScale(n).health))
    assert.equal(g.mobs[i].damageScale,cycleScale(n).damage)
   }
  }
 }
})
test('old completed saves remain eligible, invalid cycle metadata rejected, manual slots remain independent',()=>{
 const g=new Game();g.enter(11,'front');g.r.boss=true;g.finish(0)
 delete g.s.ngCycle;delete g.s.cycleComplete
 const old=decode(encode(g.s))
 assert.equal(canAscend(old),true)
 const next=planAscension(old,rest)
 assert.equal(valid({...next,ngCycle:3}),false)
 assert.equal(valid({...next,cycleComplete:true}),false)
 const data=new Map(),db={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}
 save(old,1,db);save(old,0,db);save(next,0,db)
 assert.deepEqual(load(1,db).s,old)
 assert.deepEqual(load(0,db).s,next)
 data.delete('hollow404.v2.0')
 assert.deepEqual(load(0,db).s,old)
})
