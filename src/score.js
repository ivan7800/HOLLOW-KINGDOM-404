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
const battle=Object.freeze([0,0,3,1,0,7,6,null,0,3,2,0])
const keeper=Object.freeze([0,6,0,1,7,0,3,6,1,0,-2,null])
export function scoreState(g,paused){
 if(paused)return 'pause'
 if(!g)return 'title'
 if(g.s.life<=0)return 'pause'
 if(g.boss?.hp>0)return 'boss'
 return g.danger?'battle':'explore'
}
export function scoreStep(zone,mode,index,corruption=0){
 const p=regionScores[zone]||regionScores[0],root=mode==='title'?0:p.root
 const motif=mode==='title'?title:mode==='boss'?keeper:mode==='battle'?battle:p.motif
 const i=index%motif.length,n=motif[i]
 const beat=mode==='boss'?.44:mode==='battle'?.61:mode==='title'?1.5:p.beat
 return {note:n===null?null:130.813*2**((root+n)/12),duration:beat*(n===null?2:1),voices:mode==='boss'?[1,.5,1.5,2]:mode==='battle'?[1,.5,2]:[1,.5,1.004],cutoff:mode==='boss'?920:mode==='battle'?660:360+zone*17,detune:corruption>=75?-.012:corruption>=50?-.005:0,rest:n===null}
}
export function audioPosition(pos,s){
 if(!pos||!s)return {pan:0,vol:1}
 const d=Math.hypot(s.x-pos.x,s.z-pos.z)
 return {pan:Math.sin(Math.atan2(pos.x-s.x,s.z-pos.z)-s.yaw),vol:Math.min(1,5/Math.max(1,d))}
}
