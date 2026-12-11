// Visual/contact timing by canonical weapon class. Total cooldown and
// damage remain unchanged; all timings are normalized to the actual swing.
const profiles=[
 {name:'sword',contact:.42,wind:.47,arc:1.10,follow:.45},
 {name:'mace',contact:.52,wind:.83,arc:1.38,follow:.67},
 {name:'bow',contact:.48,wind:.27,arc:.16,follow:.20},
 {name:'staff',contact:.46,wind:.62,arc:.85,follow:.49},
 {name:'sickles',contact:.34,wind:.35,arc:1.48,follow:.36}
]
for(const p of profiles)Object.freeze(p)
export const weaponProfile=style=>profiles[style]||profiles[0]
export function contactPoint(style,mode){
 if(mode==='magic')return .42
 return Math.min(.60,weaponProfile(style).contact+(mode==='heavy'?.06:0))
}
export function attackMotion(attack,style){
 if(!attack)return {wind:0,swing:0,follow:0}
 const c=attack.hitAt??contactPoint(style,attack.mode)
 const t=Math.max(0,Math.min(1,1-attack.left/attack.t))
 const p=weaponProfile(style)
 // Wind-up accelerates into contact; recovery decays smoothly.
 const wind=t<c?Math.sin(Math.PI*t/c)*p.wind:0
 const follow=t>=c?(1-(t-c)/(1-c))**2:0
 const swing=t<c?(t/c)**3:follow
 return {wind,swing:swing*p.arc,follow:follow*p.follow}
}

export const IMPACT_LIMIT=6, IMPACT_PARTICLES=8
export function addImpact(g,e,metal,hard){
 const list=g.impacts??=([])
 if(list.length>=IMPACT_LIMIT)list.shift()
 list.push({x:e.x,y:e.boss?2.1:1.05,z:e.z,left:.34,duration:.34,metal,hard,seed:e.id||0})
}
export function tickImpacts(g,dt){
 for(const p of g.impacts??[])p.left-=dt
 g.impacts=(g.impacts??[]).filter(p=>p.left>0)
}
// One fixed-size geometry; no allocation or mesh per particle in the frame loop.
export function impactVertices(impacts,positions,colors,height,limit=IMPACT_PARTICLES){
 let n=0
 for(const p of impacts){
  const age=Math.max(0,p.duration-p.left),fade=Math.max(0,p.left/p.duration)
  for(let i=0;i<limit&&n<positions.length/3;i++,n++){
   const angle=i*2.399963+p.seed*.57,speed=(p.hard?4:2.4)*(.65+(i%3)*.2)
   positions[n*3]=p.x+Math.cos(angle)*speed*age
   positions[n*3+1]=height(p.z)+p.y+(1.6+i%3*.55)*age-4*age*age
   positions[n*3+2]=p.z+Math.sin(angle)*speed*age
   colors[n*3]=(p.metal?1:.72)*fade
   colors[n*3+1]=(p.metal?.73:.18)*fade
   colors[n*3+2]=(p.metal?.22:.12)*fade
  }
 }
 return n
}
export function poiseHit(e,hard,damage){
 if(e.boss||e.stance!=='guard'||e.hp<=0)return false
 e.poise=Math.min(100,(e.poise||0)+(hard?52:18)+Math.min(18,damage*.3))
 e.poiseDelay=1.5
 if(e.poise<100)return false
 e.poise=0;e.stun=Math.max(e.stun,.85);return true
}
export function recoverPoise(e,dt){
 e.poiseDelay=Math.max(0,(e.poiseDelay||0)-dt)
 if(!e.poiseDelay)e.poise=Math.max(0,(e.poise||0)-dt*28)
}

// Contact feedback is a transient presentation state, never part of save data.
// Different families have different recoil weight without changing damage/cooldowns.
const weights=Object.freeze([.72,1.30,.42,.90,.58])
export function contactFeedback(g,style,kind,heavy=false){
 const w=weights[style]??weights[0]
 const amount=(kind==='wall'?1.1:kind==='parry'?1.15:kind==='guard'?.85:1)*w*(heavy?1.18:1)
 const duration=kind==='wall'?.23:kind==='parry'?.21:kind==='guard'?.18:.16
 g.contactFx={kind,amount,duration,left:duration}
}
export function tickContact(g,dt){
 if(g.contactFx){
  g.contactFx.left=Math.max(0,g.contactFx.left-dt)
  if(!g.contactFx.left)g.contactFx=null
 }
}
export function contactPose(fx){
 if(!fx||fx.left<=0)return {recoil:0,shield:0}
 const t=Math.max(0,Math.min(1,fx.left/fx.duration))
 const v=fx.amount*t*t
 return {recoil:fx.kind==='guard'||fx.kind==='parry'?0:v,shield:fx.kind==='guard'||fx.kind==='parry'?v:0}
}
// Return the first blocked point on a segment, not the enemy beyond the wall.
export function firstContact(w,a,b,isFree){
 const distance=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(distance/.16)
 for(let i=1;i<=n;i++){
  const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  if(!isFree(w,x,z,.04))return {x,z}
 }
 return null
}

// Mechanical arcs in radians, separate from visual animation arcs.
const lightArcs=Object.freeze([.82,.74,.16,.68,1.12]),heavyArcs=Object.freeze([1.14,1.06,.16,.96,1.42])
export function meleeArc(style,heavy){return (heavy?heavyArcs:lightArcs)[style]??(heavy?1.14:.82)}
export function openingMultiplier(e){return e.state==='recover'?(e.boss?1.06:1.12):1}
