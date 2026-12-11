// Derived from the existing 0..100 corruption field; no save migration.
export const abyssTiers=Object.freeze([
 {min:0,name:'Vigilia|Vigil',mana:1,stamina:1,spell:1,omens:1,cache:0,tint:0},
 {min:25,name:'Susurro|Whisper',mana:1.08,stamina:.97,spell:1,omens:.90,cache:0,tint:.035},
 {min:50,name:'La grieta|The fracture',mana:1.15,stamina:.92,spell:.95,omens:.78,cache:1,tint:.09},
 {min:75,name:'El abismo|The abyss',mana:1.25,stamina:.85,spell:.90,omens:.65,cache:2.5,tint:.16},
 {min:100,name:'La ausencia|The absence',mana:1.35,stamina:.77,spell:.85,omens:.55,cache:4,tint:.23}
].map(Object.freeze))
export function abyssTier(c){
 const v=Number.isFinite(c)?Math.max(0,Math.min(100,c)):0
 return abyssTiers[Math.min(4,Math.floor(v/25))]
}
export function spellCost(base,corruption,hush=false){
 return Math.max(1,Math.ceil(base*abyssTier(corruption).spell)*(hush?2:1))
}
export function recoveryRates(c,danger,guard,dex){
 const t=abyssTier(c)
 return {mana:(danger?1.25:2.65)*t.mana,stamina:(guard?8:23+dex)*t.stamina}
}

export const forbiddenPowers=Object.freeze([
 {id:'sight',min:25,mana:12,corruption:3,effect:'echo',seconds:16,name:'La visión de los ausentes|Sight of the absent',description:'Revela vestigios y amplía temporalmente el mapa.|Reveals vestiges and temporarily expands the map.'},
 {id:'mantle',min:50,mana:20,corruption:5,effect:'ward',seconds:9,name:'El manto de la grieta|Mantle of the fracture',description:'Reduce el daño recibido durante nueve segundos.|Reduces incoming damage for nine seconds.'},
 {id:'fury',min:75,mana:24,corruption:7,effect:'buff',seconds:8,name:'La ira de Vaelthar|Wrath of Vaelthar',description:'Amplifica el daño ofensivo un 35% durante ocho segundos.|Increases offensive damage by 35% for eight seconds.'}
].map(Object.freeze))
export function forbiddenCost(g,power){
 return power.mana*(g.w.hazard==='hush'?2:1)
}
export function forbiddenStatus(g,id){
 const p=forbiddenPowers.find(p=>p.id===id)
 if(!p)return 'unknown'
 if(g.s.life<=0||g.ride||g.attack||g.cool>0||g.stagger>0||g.dodge>0)return 'busy'
 if(g.s.corruption<p.min)return 'locked'
 if(g.abyssCooldown>0)return 'cooldown'
 if(g[p.effect]>0)return 'active'
 if(g.s.mana<forbiddenCost(g,p))return 'mana'
 return 'ready'
}
export const forbiddenReasons=Object.freeze({
 unknown:'Poder desconocido|Unknown power',
 busy:'No puedes invocarlo ahora|You cannot invoke it now',
 locked:'Corrupción insuficiente|Insufficient corruption',
 cooldown:'El abismo guarda silencio|The abyss is silent',
 active:'El poder sigue activo|Power already active',
 mana:'Maná insuficiente|Insufficient mana',
 ready:'Disponible|Available'
})
