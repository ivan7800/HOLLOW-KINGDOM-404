import { free,sight } from './physics.js'
import { abyssTier } from './abyss.js'
import { dist,front,random } from './math.js'

// Ambient, non-damaging events. Their state is intentionally session-local.
export const omens=[
 {kind:'pilgrim',sound:'whisper',duration:5.5,text:'Una figura espera entre las sombras.|A figure waits among the shadows.'},
 {kind:'echo',sound:'echo',duration:4,text:'Un eco responde desde una sala vacía.|An echo answers from an empty room.'},
 {kind:'procession',sound:'spectralStep',duration:7,text:'Una procesión sin rostro se desvanece.|A faceless procession fades.'},
 {kind:'mirror',sound:'creak',duration:5,text:'Algo te observa desde el reflejo.|Something watches from the reflection.'},
 {kind:'bell',sound:'bell',duration:4.5,text:'Una campana imposible rompe el silencio.|An impossible bell breaks the silence.'},
 {kind:'eye',sound:'whisper',duration:6,text:'El ojo de Vaelthar se abre.|Vaelthar’s eye opens.'}
]
for(const o of omens)Object.freeze(o)
Object.freeze(omens)
export function omenState(id){
 const rng=random(0x404+id*173)
 return {rng,delay:24+rng()*14,active:null,count:0}
}
export function omenSite(g){
 const s=g.s,candidates=[]
 for(const t of g.w.tiles.values()){
  const d=dist(s,t)
  if(d<4||d>9||!front(s,t,1.05)||!free(g.w,t.x,t.z,.32)||!sight(g.w,s,t,.08))continue
  if(g.w.objects.some(o=>dist(o,t)<1.4))continue
  candidates.push(t)
 }
 if(!candidates.length)return null
 return candidates[Math.floor(g.omen.rng()*candidates.length)]
}
export function tickOmen(g,dt){
 const q=g.omen
 if(!q||!Number.isFinite(dt)||dt<=0)return
 if(q.active){
  q.active.left=Math.max(0,q.active.left-dt)
  if(q.active.left<=0||g.danger||g.attack||g.ride||g.s.life<=0)q.active=null
  return
 }
 if(g.danger||g.attack||g.ride||g.s.life<=0)return
 q.delay-=dt
 if(q.delay>0)return
 const tile=omenSite(g)
 if(!tile){q.delay=5;return}
 const index=g.s.corruption>=60&&q.count%3===0?5:(g.w.id+q.count)%5
 const o=omens[index]
 q.active={...o,x:tile.x,z:tile.z,left:o.duration}
 q.count++
 q.delay=(35+q.rng()*30)*abyssTier(g.s.corruption).omens
 g.sound(o.sound,tile)
 g.event('omen',o.text)
}
export function omenOpacity(o){
 if(!o)return 0
 return Math.max(0,Math.min(1,(o.duration-o.left)/.8,o.left/1.3))
}
