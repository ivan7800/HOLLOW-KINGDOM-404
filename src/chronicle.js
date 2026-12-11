import { items } from '../data/items.js'
import { world } from './world.js'
export const counters=['kills','bossKills','parries','blocks','light','heavy','spells','supplies','forbidden','fractures']
const limit=1e8
export function chronicleInit(s){
 if(!Object.hasOwn(s,'chronicle'))s.chronicle={since:s.time,counts:Object.fromEntries(counters.map(k=>[k,0])),earned:[]}
 return s.chronicle
}
export function count(s,key){
 if(!counters.includes(key))return
 const c=chronicleInit(s)
 c.counts[key]=Math.min(limit,c.counts[key]+1)
}
const cacheIds=new Map()
function vestigeIds(id){
 if(!cacheIds.has(id))cacheIds.set(id,world(id).objects.filter(o=>o.kind==='cache').map(o=>o.id))
 return cacheIds.get(id)
}
export function chronicleStats(s){
 const zones=Object.entries(s.zones),c=s.chronicle
 let traces=0
 for(const [id,r] of zones){
  if(!r.taken.length)continue
  const taken=new Set(r.taken)
  traces+=vestigeIds(+id).filter(k=>taken.has(k)).length
 }
 return {regions:zones.length,keepers:zones.filter(([,r])=>r.boss).length,
 crypts:zones.filter(([,r])=>r.side).length,rites:zones.filter(([,r])=>r.rite===2).length,
 bridges:zones.filter(([,r])=>r.bridge).length,quests:Object.values(s.quests).filter(v=>v===2).length,
 traces,types:s.seen.length,endings:s.ends.length,codex:s.codex.length,level:s.level,
 gear:Object.keys(s.bag).filter(k=>s.bag[k]>0&&items[k].slot<5).length,
 upgrade:Math.max(0,...Object.values(s.up)),cycle:s.ngCycle??0,
 complete:s.cycleComplete===true||(!Object.hasOwn(s,'ngCycle')&&!!s.zones[11]?.boss&&s.ends.length>0)?1:0,
 corruption:s.corruption,time:s.time,deaths:s.deaths,...Object.fromEntries(counters.map(k=>[k,c?.counts[k]??0]))}
}
const groups=[
 ['explore','Exploración|Exploration','regions',[1,6,12],['Primer paso|First step','Seis umbrales|Six thresholds','Cartógrafo de Vaelthar|Cartographer of Vaelthar'],'Regiones visitadas|Regions visited'],
 ['trace','Exploración|Exploration','traces',[1,25,50,100],['Un recuerdo|One memory','Voces dispersas|Scattered voices','Media memoria|Half a memory','Los cien ausentes|The hundred absent'],'Vestigios recuperados|Vestiges recovered'],
 ['rite','Exploración|Exploration','rites',[1,6,12],['Primer rito|First rite','Seis pactos|Six pacts','Liturgia completa|Complete liturgy'],'Ritos completados|Rites completed'],
 ['bridge','Exploración|Exploration','bridges',[12],['Todos los caminos|All roads'],'Puentes abiertos|Bridges lowered'],
 ['codex','Historia|Story','codex',[12,24],['Lector de piedra|Stone reader','El archivo entero|The entire archive'],'Inscripciones registradas|Inscriptions recorded'],
 ['quest','Historia|Story','quests',[1,8,25],['Una deuda saldada|A debt repaid','Ocho testigos|Eight witnesses','Nadie queda atrás|No one left behind'],'Encargos completados|Quests completed'],
 ['keeper','Combate|Combat','keepers',[1,6,12],['El primer sello|The first seal','Media corona|Half a crown','Doce custodios|Twelve keepers'],'Custodios principales vencidos|Main keepers defeated'],
 ['crypt','Combate|Combat','crypts',[1,8],['Bajo la piedra|Under stone','Las ocho criptas|The eight crypts'],'Criptas liberadas|Crypts cleared'],
 ['types','Combate|Combat','types',[20,40,60],['Aprendiz del bestiario|Bestiary apprentice','Cazador de sombras|Shadow hunter','Bestiario completo|Complete bestiary'],'Tipos registrados|Types recorded'],
 ['kill','Combate|Combat','kills',[25,100,250],['Acero probado|Tested steel','Cien caídos|A hundred fallen','La larga vigilia|The long watch'],'Enemigos vencidos desde el registro|Enemies defeated since tracking'],
 ['parry','Combate|Combat','parries',[1,25,100],['El instante exacto|The exact moment','Escudo paciente|Patient shield','Maestro de parada|Parry master'],'Paradas desde el registro|Parries since tracking'],
 ['spell','Combate|Combat','spells',[25,100],['Palabras de fuego|Words of fire','Lengua de ceniza|Tongue of ash'],'Conjuros lanzados desde el registro|Spells cast since tracking'],
 ['heavy','Combate|Combat','heavy',[50],['El peso del hierro|Weight of iron'],'Ataques fuertes desde el registro|Heavy attacks since tracking'],
 ['level','Personaje|Character','level',[10,25,50],['Peregrino|Pilgrim','Veterano|Veteran','Leyenda del reino|Legend of the kingdom'],'Nivel alcanzado|Level reached'],
 ['gear','Personaje|Character','gear',[25,75],['Coleccionista|Collector','Arsenal de piedra|Stone arsenal'],'Equipamiento distinto en posesión|Distinct equipment owned'],
 ['upgrade','Personaje|Character','upgrade',[3],['Forja paciente|Patient forge'],'Nivel de mejora de un objeto|Item upgrade level'],
 ['forbidden','Abismo|Abyss','forbidden',[1,20],['La primera grieta|The first fracture','Pactos prohibidos|Forbidden pacts'],'Invocaciones desde el registro|Invocations since tracking'],
 ['fracture','Abismo|Abyss','fractures',[1],['La mirada devuelta|The returned gaze'],'Grietas observadas desde el registro|Fractures observed since tracking'],
 ['ending','Campaña|Campaign','endings',[1,3,5],['Una última palabra|One last word','Tres destinos|Three destinies','Todos los destinos|All destinies'],'Finales distintos registrados|Distinct endings recorded'],
 ['cycle','Campaña|Campaign','cycle',[1,2],['Renacer|Rebirth','El tercer descenso|The third descent'],'Ciclo alcanzado|Cycle reached']
]
export const achievements=Object.freeze(groups.flatMap(([id,category,key,targets,names,description])=>targets.map((target,i)=>Object.freeze({id:id+'-'+target,category,key,target,name:names[i],description}))))
const ids=new Set(achievements.map(a=>a.id))
export function validChronicle(c,time){
 return !!c&&Object.getPrototypeOf(c)===Object.prototype&&Number.isFinite(c.since)&&c.since>=0&&c.since<=time&&
 !!c.counts&&Object.getPrototypeOf(c.counts)===Object.prototype&&Object.keys(c.counts).length===counters.length&&
 counters.every(k=>Number.isInteger(c.counts[k])&&c.counts[k]>=0&&c.counts[k]<=limit)&&
 Array.isArray(c.earned)&&c.earned.length<=ids.size&&new Set(c.earned).size===c.earned.length&&c.earned.every(id=>ids.has(id))
}
export function refreshChronicle(s){
 const c=chronicleInit(s),stats=chronicleStats(s),known=new Set(c.earned)
 for(const a of achievements)if(stats[a.key]>=a.target&&!known.has(a.id)){c.earned.push(a.id);known.add(a.id)}
 return stats
}
