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
