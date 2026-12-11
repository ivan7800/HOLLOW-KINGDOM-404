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
