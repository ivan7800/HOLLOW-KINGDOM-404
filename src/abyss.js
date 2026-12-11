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
