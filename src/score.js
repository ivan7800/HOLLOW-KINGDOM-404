// Original procedural motifs, authored for Vaelthar. No sampled performances.
// note offsets in semitones; null denotes intentional silence.
const rows=[
 ['Ash at the Threshold',0,1.35,[0,3,7,5,null,2,1,-2,0,null],220,'wind'],
 ['Coins for the Blind',-3,1.62,[0,-1,3,-2,null,-5,1,0,null,-1],130,'creak'],
 ['Roots Remember',-5,1.44,[0,5,3,8,7,null,2,3,0,null],310,'wind'],
 ['Beneath the Locks',-7,1.72,[0,2,6,5,null,-2,1,3,null,0],410,'water'],
 ['Tongueless Vespers',2,1.5,[0,3,2,0,-2,null,5,3,1,null],190,'bell'],
 ['Gallery IX',-4,1.23,[0,0,6,1,null,-3,0,7,1,null],160,'stone'],
 ['The Unborn Garden',-2,1.48,[0,4,3,7,null,8,5,2,1,null],480,'whisper'],
 ['Margins of Skin',1,1.58,[0,-2,5,4,null,1,8,6,0,null],290,'creak'],
 ['Mirror of the Heir',-1,1.42,[0,7,6,2,null,4,3,-1,0,null],250,'echo'],
 ['Freshwater Ferryman',-6,1.63,[0,5,7,4,null,2,-3,5,0,null],380,'drip'],
 ['The Blind Observatory',3,1.36,[0,6,11,7,null,1,5,3,0,null],540,'wind'],
 ['Last Heartbeat',-8,1.82,[0,1,-5,6,null,-1,0,3,-2,null],120,'breath']
]
export const regionScores=Object.freeze(rows.map(([name,root,beat,motif,air,ambient])=>Object.freeze({name,root,beat,motif:Object.freeze(motif),air,ambient})))
// Preserve the existing public-domain Dies irae opening for the title screen.
const title=Object.freeze([5,4,5,2,4,0,2,2,5,5,7,5,4,2,4,5,4,2,0,0,4,5,7,5,4,2,0,2,4,2,2,null])
// Six combat and six keeper compositions, each shared by two adjacent regions.
const encounterRows=[
 ['The Debt Comes Due',.61,[0,0,3,1,0,7,6,null,0,3,2,0]],
 ['Roots in the Current',.57,[0,5,0,3,-2,0,6,null,3,1,0,-2]],
 ['Vespers of Iron',.65,[0,2,0,-3,1,6,3,null,0,-1,2,-3]],
 ['The Living Erratum',.59,[0,1,4,0,-2,5,1,null,4,3,-1,0]],
 ['The Broken Manifest',.63,[0,-5,2,0,7,2,6,null,1,-2,0,5]],
 ['Below the Last Bell',.54,[0,-1,6,0,3,-5,1,null,6,2,-1,0]]
]
const keeperRows=[
 ['The King Without Eyes',.44,[0,6,0,1,7,0,3,6,1,0,-2,null]],
 ['A City Without Shore',.48,[0,-2,5,0,6,3,-1,5,0,2,-3,null]],
 ['The Breath of Gallery IX',.42,[0,0,-5,6,1,-2,0,7,3,0,-1,null]],
 ['The Name That Flowers',.46,[0,4,3,0,8,1,5,3,-2,1,0,null]],
 ['The Cradle and the Tide',.45,[0,7,6,-1,0,4,2,7,1,-2,0,null]],
 ['The Heart Under Stone',.40,[0,1,-5,0,6,-1,3,0,7,-2,1,null]]
]
const freezeTracks=rows=>Object.freeze(rows.map(([name,beat,motif])=>Object.freeze({name,beat,motif:Object.freeze(motif)})))
export const battleScores=freezeTracks(encounterRows),keeperScores=freezeTracks(keeperRows)
export const originalScore=Object.freeze([...regionScores,...battleScores,...keeperScores])
// Exact title arrangement from the pre-Voices-of-the-Dead audio engine.
// The historical chant has 31 notes, three extended notes and a seven-second closing gap.
export function classicTitleStep(index){
 const i=index%31
 const beat=1.52*([7,19,30].includes(i)?2:1)
 return {note:130.813*2**(title[i]/12),duration:beat*2.25,interval:beat+(i===30?7:0),cutoff:390,q:1.7,attack:.43,
  voices:[{ratio:1,type:'triangle',volume:.093},{ratio:.5,type:'sine',volume:.042},{ratio:1.004,type:'sawtooth',volume:.042}]}
}
export function combatTrack(zone,mode){
 const n=Math.max(0,Math.min(5,Math.floor((Number.isFinite(zone)?zone:0)/2)))
 return (mode==='boss'?keeperScores:battleScores)[n]
}
// Sparse second voice changes the harmonic colour over a full motif, without extra voice count.
export function ambientInterval(zone,index){
 const intervals=[1.5,1.414,1.333,1.5,1.25,1.414,1.333,1.25,1.5,1.333,1.414,1.25]
 return index%4===0?intervals[zone]??1.5:1.004
}
export function ambienceEvent(zone,corruption,stamina,roll){
 const p=regionScores[zone]||regionScores[0]
 if(stamina<20)return 'breath'
 if(corruption>=50&&roll<Math.min(.7,.22+(corruption-50)*.009))return 'whisper'
 return p.ambient
}
export function scoreState(g,paused){
 if(paused)return 'pause'
 if(!g)return 'title'
 if(g.s.life<=0)return 'pause'
 if(g.boss?.hp>0)return 'boss'
 return g.danger?'battle':'explore'
}
export function scoreStep(zone,mode,index,corruption=0){
 const p=regionScores[zone]||regionScores[0],root=mode==='title'?0:p.root
 const combat=mode==='boss'||mode==='battle'?combatTrack(zone,mode):null
 const motif=mode==='title'?title:combat?combat.motif:p.motif
 const i=index%motif.length,n=motif[i]
 const beat=combat?combat.beat:mode==='title'?1.5:p.beat
 return {note:n===null?null:130.813*2**((root+n)/12),duration:beat*(n===null?2:1),voices:mode==='boss'?[1,.5,1.5,2]:mode==='battle'?[1,.5,2]:[1,.5,mode==='explore'?ambientInterval(zone,index):1.004],cutoff:mode==='boss'?920:mode==='battle'?660:360+zone*17,detune:corruption>=75?-.012:corruption>=50?-.005:0,rest:n===null}
}
export function audioPosition(pos,s){
 if(!pos||!s)return {pan:0,vol:1}
 const d=Math.hypot(s.x-pos.x,s.z-pos.z)
 return {pan:Math.sin(Math.atan2(pos.x-s.x,s.z-pos.z)-s.yaw),vol:Math.min(1,5/Math.max(1,d))}
}
