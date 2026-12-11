import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { initial,valid,rest } from '../src/rpg.js'
import { strike,damage,hurt } from '../src/combat.js'
import { bearing } from '../src/math.js'
import { achievements,chronicleInit,refreshChronicle,chronicleStats } from '../src/chronicle.js'
import { planAscension } from '../src/cycles.js'
import { encode,decode } from '../src/save.js'
test('47 unique bilingual achievements use existing state or actual measured counters',()=>{
 assert.equal(achievements.length,47)
 assert.equal(new Set(achievements.map(a=>a.id)).size,47)
 const g=new Game(),s=g.s,stats=refreshChronicle(s)
 assert.ok(achievements.every(a=>a.name.split('|').length===2&&a.description.split('|').length===2&&Number.isFinite(stats[a.key])))
 assert.deepEqual(s.chronicle.earned,['explore-1'])
})
test('real attacks, kills and parries count once, failed attempts do not',()=>{
 const g=new Game(),s=g.s,e=g.mobs[0]
 strike(g,'unknown');assert.equal(s.chronicle.counts.light,0)
 strike(g,'light');strike(g,'light');assert.equal(s.chronicle.counts.light,1)
 e.x=s.x;e.z=s.z+1;s.yaw=bearing(s,e);g.block=true;g.blockTime=0
 damage(g,20,e);assert.equal(s.chronicle.counts.parries,1)
 hurt(g,e,1e5,0,true);hurt(g,e,1e5,0,true)
 assert.equal(s.chronicle.counts.kills,1)
 assert.equal(s.chronicle.counts.bossKills,0)
 g.useDelay=0;assert.equal(g.use('i0'),true)
 assert.equal(s.chronicle.counts.supplies,1)
 refreshChronicle(s)
 assert.ok(s.chronicle.earned.includes('parry-1'))
 assert.deepEqual(decode(encode(s)).chronicle,s.chronicle)
})
test('legacy saves infer documented progress only; counters start at activation and unlocks survive NG+',()=>{
 const s=initial();s.time=600;s.deaths=4;s.seen=[0,1,2]
 const old=decode(encode(s))
 assert.equal(Object.hasOwn(old,'chronicle'),false)
 const g=new Game(old)
 assert.equal(g.s.chronicle.since,600)
 assert.ok(Object.values(g.s.chronicle.counts).every(v=>v===0))
 g.enter(11,'front');g.r.boss=true;g.finish(0)
 const next=planAscension(g.s,rest)
 assert.ok(next.chronicle.earned.includes('ending-1'))
 assert.ok(next.chronicle.earned.includes('cycle-1'))
 assert.equal(chronicleStats(next).kills,0)
 assert.equal(chronicleStats(next).deaths,4)
 assert.equal(valid(next),true)
 const malformed=JSON.parse(JSON.stringify(next))
 malformed.chronicle.counts.parries=-1;assert.equal(valid(malformed),false)
 malformed.chronicle.counts.parries=0;malformed.chronicle.earned.push('invented');assert.equal(valid(malformed),false)
})
