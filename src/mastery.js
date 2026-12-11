// Equipment specialization derives exclusively from existing effective attributes.
// Thresholds are deliberately modest and capped; no new persistent state.
const schools=Object.freeze([
 {name:'Disciplina del filo|Blade discipline',attr:2,damage:.04,cost:.02,mana:0},
 {name:'Peso votivo|Votive weight',attr:2,damage:.03,cost:.04,mana:0},
 {name:'Pulso del arquero|Archer’s pulse',attr:3,damage:.04,cost:.02,mana:0},
 {name:'Conducto de ceniza|Ash conduit',attr:4,damage:.03,cost:.02,mana:1},
 {name:'Danza de las hoces|Sickle dance',attr:3,damage:.02,cost:.04,mana:0}
].map(Object.freeze))
export function masteryRank(value){
 return Number.isFinite(value)?Math.min(3,Math.max(0,Math.floor(value/6))):0
}
export function weaponMastery(style,attrs){
 const school=schools[style]||schools[0]
 const rank=masteryRank(attrs[school.attr])
 return {name:school.name,attr:school.attr,rank,next:rank<3?(rank+1)*6:null,
 damage:1+school.damage*rank,cost:1-school.cost*rank,mana:school.mana*rank}
}
export function spellMastery(attrs){
 const rank=masteryRank(Math.min(attrs[4],attrs[5]))
 return {rank,next:rank<3?(rank+1)*6:null,power:1+.03*rank}
}
export function staminaCost(base,heavy,mastery){
 // Retain original fractional heavy cost at rank zero.
 return base*(heavy?1.5:1)*(mastery?.cost??1)
}
