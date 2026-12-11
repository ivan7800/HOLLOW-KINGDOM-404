import test from 'node:test'
import assert from 'node:assert/strict'
import { regionScores,scoreState,scoreStep,audioPosition,originalScore,battleScores,keeperScores,combatTrack,ambienceEvent,classicTitleStep } from '../src/score.js'
test('twelve original regional motifs are distinct and contain intentional rests',()=>{
 assert.equal(regionScores.length,12)
 assert.equal(new Set(regionScores.map(p=>JSON.stringify(p.motif))).size,12)
 for(let z=0;z<12;z++){
  const p=regionScores[z]
  assert.ok(p.motif.includes(null))
  for(let i=0;i<80;i++){
   const s=scoreStep(z,'explore',i,100)
   assert.ok(s.duration>=.4&&s.duration<=4)
   assert.ok(s.rest?s.note===null:Number.isFinite(s.note)&&s.note>0)
   assert.ok(s.voices.length<=4)
  }
 }
})
test('music modes prioritize pause and bosses, with bounded detuning',()=>{
 const g={s:{life:120},danger:true,boss:{hp:10}}
 assert.equal(scoreState(g,true),'pause')
 assert.equal(scoreState(g,false),'boss')
 g.boss.hp=0;assert.equal(scoreState(g,false),'battle')
 g.danger=false;assert.equal(scoreState(g,false),'explore')
 assert.equal(scoreState(null,false),'title')
 assert.ok(scoreStep(0,'boss',0).duration<scoreStep(0,'explore',0).duration)
 assert.equal(scoreStep(0,'explore',0,100).detune,-.012)
})
test('spatial position has sensible attenuation and stereo direction',()=>{
 assert.deepEqual(audioPosition(),{pan:0,vol:1})
 const p={x:0,z:0,yaw:0}
 assert.equal(audioPosition({x:10,z:0},p).pan,1)
 assert.equal(audioPosition({x:10,z:0},p).vol,.5)
 assert.equal(audioPosition({x:-10,z:0},p).pan,-1)
})

test('24 original motifs include six distinct battle and six distinct keeper tracks',()=>{
 assert.equal(originalScore.length,24)
 assert.equal(new Set(originalScore.map(t=>t.name)).size,24)
 assert.equal(new Set(originalScore.map(t=>JSON.stringify(t.motif))).size,24)
 for(let z=0;z<12;z++){
  assert.equal(combatTrack(z,'battle'),battleScores[z>>1])
  assert.equal(combatTrack(z,'boss'),keeperScores[z>>1])
  for(const mode of ['battle','boss'])for(let i=0;i<36;i++){
   const step=scoreStep(z,mode,i,100)
   assert.ok(step.duration>=.4&&step.duration<=1.4)
   assert.ok(step.rest?step.note===null:Number.isFinite(step.note)&&step.note>0)
   assert.ok(step.voices.length<=4)
  }
 }
})
test('corruption ambience leaves room for regional identity; exhaustion takes priority',()=>{
 for(let z=0;z<12;z++){
  assert.equal(ambienceEvent(z,0,100,0),regionScores[z].ambient)
  assert.equal(ambienceEvent(z,100,100,.99),regionScores[z].ambient)
  assert.equal(ambienceEvent(z,100,100,0),'whisper')
  assert.equal(ambienceEvent(z,100,0,0),'breath')
 }
})

test('classic title restores every original chant note, duration and instrument',()=>{
 const historical=[5,4,5,2,4,0,2,2,5,5,7,5,4,2,4,5,4,2,0,0,4,5,7,5,4,2,0,2,4,2,2]
 for(let i=0;i<62;i++){
  const n=i%31,s=classicTitleStep(i),beat=1.52*([7,19,30].includes(n)?2:1)
  assert.equal(s.note,130.813*2**(historical[n]/12))
  assert.equal(s.duration,beat*2.25);assert.equal(s.interval,beat+(n===30?7:0))
  assert.equal(s.cutoff,390);assert.equal(s.q,1.7);assert.equal(s.attack,.43)
  assert.deepEqual(s.voices,[{ratio:1,type:'triangle',volume:.093},{ratio:.5,type:'sine',volume:.042},{ratio:1.004,type:'sawtooth',volume:.042}])
 }
})
