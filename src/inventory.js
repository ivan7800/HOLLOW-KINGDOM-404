import { items } from '../data/items.js'
// Session-only browsing filters. Quality bands are catalogue progression, not drop probabilities.
export const inventoryOrders=['category','name','value','grade']
export const inventoryGrades=['Común|Common','Distinguido|Distinguished','Insigne|Renowned','Reliquia|Relic']
export function itemGrade(it){
 return Math.max(0,Math.min(3,Math.floor(Math.max(0,it.price-10)/20)))
}
export function inventoryList(s,{slot=-1,order='category',equipped=false,en=false}={}){
 const label=k=>items[k].name.split('|')[en?1:0]
 const collator=new Intl.Collator(en?'en':'es',{numeric:true,sensitivity:'base'})
 const compare=(a,b)=>collator.compare(label(a),label(b))||collator.compare(a,b)
 return Object.keys(s.bag).filter(k=>Object.hasOwn(items,k)&&s.bag[k]>0&&
   (slot===-1||items[k].slot===slot)&&(!equipped||s.gear.includes(k)))
 .sort((a,b)=>{
   const x=items[a],y=items[b]
   return (order==='name'?0:order==='value'?y.price-x.price:order==='grade'?itemGrade(y)-itemGrade(x):x.slot-y.slot)||compare(a,b)
 })
}
// Comparisons intentionally show base item properties and upgrade levels, not hypothetical DPS.
export function compareGear(s,id){
 const it=items[id],other=it&&items[s.gear[it.slot]]
 if(!it||!other||it.id===other.id||it.slot===5)return null
 const metrics=[
 [['Daño base mejorado|Upgraded base damage','dmg',1],['Alcance|Range','range',1],['Tiempo de ataque|Attack time','speed',-1],['Resistencia por ataque|Stamina per attack','cost',-1]],
 [['Bloqueo|Block','block',1,100],['Ventana de parada|Parry window','parry',1]],
 [['Defensa|Defense','armor',1],['Peso|Weight','weight',-1]],
 [['Bonificación|Bonus','bonus',1]],
 [['Potencia|Power','power',1],['Coste de maná|Mana cost','mp',-1]]
 ][it.slot]
 const comparable=it.slot===0?it.style===other.style:it.slot===3?it.attr===other.attr:it.slot===4?it.mode===other.mode:true
 const value=(o,key)=>key==='dmg'?o.dmg+6*(s.up[o.id]||0):o[key]??0
 return {current:other.id,comparable,rows:metrics.map(([label,key,sign,scale=1])=>{
   const current=Number((value(other,key)*scale).toFixed(3)),candidate=Number((value(it,key)*scale).toFixed(3))
   const delta=Number((candidate-current).toFixed(3))
   return {label,current,candidate,delta,better:comparable?Math.sign(delta)*sign:0}
 })}
}
