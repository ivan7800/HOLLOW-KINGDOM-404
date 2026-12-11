import { cell, free, loc } from './physics.js'
import { dist, wrap } from './math.js'

// Optional regional rites; no new mandatory gates, enemies or save IDs.
export const rites = [
 ['El muro que recuerda|The remembering wall','Revela el muro falso de poniente y vuelve al monumento.|Reveal the false western wall and return to the monument.',1],
 ['Silencio de los huesos|Silence of bones','Permanece inmóvil cerca del monumento durante cuatro segundos, sin atacar ni hacer ruido.|Stand still near the monument for four seconds without attacking or making noise.',4],
 ['La senda de las raíces|The root trail','Camina ocho metros cerca del monumento, sin correr ni esquivar.|Walk eight metres near the monument without running or dodging.',8],
 ['Las dos orillas|The two shores','Visita el centro de los dos primeros patios, uno al oeste y otro al este; regresa.|Visit the centres of the first western and eastern courts, then return.',2],
 ['La plegaria hacia lo alto|The upward prayer','Mira hacia arriba durante dos segundos cerca del monumento.|Look upward for two seconds near the monument.',2],
 ['La veta sin dientes|The toothless seam','Desactiva dos trampas de la región y vuelve.|Disarm two traps in the region and return.',2],
 ['La savia limpia|The clean sap','Usa un antídoto cerca del monumento. Puedes seleccionarlo desde el inventario.|Use an antidote near the monument. You can select one in the inventory.',1],
 ['Las dos inscripciones|The two inscriptions','Lee las dos tablillas de esta región y regresa.|Read both tablets in this region and return.',2],
 ['Los cuatro reflejos|The four reflections','Cerca del monumento, gira hacia el norte, este, sur y oeste en ese orden. Mantén cada dirección un instante.|Near the monument, face north, east, south and west in that order. Hold each heading briefly.',4],
 ['El viaje de la marea|The tide journey','Activa el puente y completa un viaje en ascensor tras descubrir el monumento; vuelve.|Activate the bridge and complete a lift ride after discovering the monument, then return.',1],
 ['El escudo del vacío|The shield of the void','Mantén el bloqueo durante tres segundos cerca del monumento.|Hold block for three seconds near the monument.',3],
 ['El latido de acero|The heartbeat of steel','Carga un ataque fuerte durante al menos un segundo y suéltalo cerca del monumento.|Charge a heavy attack for at least one second and release it near the monument.',1],
]
export function riteSite(tiles,solid,objects,spawns) {
  // Existing open court tiles only; keep clear of canonical interactables.
  const layout={tiles,solid,closed:new Set()}
  let best=null,score=-Infinity
  for(const t of tiles.values()){
    if(t.type!=='court'||!free(layout,t.x,t.z,.36))continue
    const clearance=Math.min(...objects.map(o=>dist(o,t)),...spawns.map(o=>dist(o,t)))
    if(clearance>score){best=t;score=clearance}
  }
  if(!best||score<3.7)throw Error('No safe optional rite site')
  return best
}
export function riteState(){return {value:0,hold:0}}
export function riteProgress(g){
  const n=g.w.id,r=g.r
  if(r.rite===2)return rites[n][2]
  switch(n){
    case 0:return Number(r.mist)
    case 3:return [g.w.a,g.w.c].filter(p=>{
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)
        if(r.marks.includes(cell(loc(p[0]+dx,p[1]+dz).x,loc(p[0]+dx,p[1]+dz).z)))return true
      return false
    }).length
    case 5:return Math.min(2,g.w.objects.filter(o=>o.kind==='trap'&&r.taken.includes(o.id)).length)
    case 7:return r.read.length
    default:return g.riteState?.value||0
  }
}
export function riteReady(g){return riteProgress(g)>=rites[g.w.id][2]}
export function nearRite(g){return !!g.w.rite&&dist(g.s,g.w.rite)<=4.5}
export function updateRite(g,dt,input,moved,run){
  if(g.r.rite!==1||riteReady(g))return
  const n=g.w.id,q=g.riteState
  if(!nearRite(g)){
    if([1,4,10].includes(n))q.value=0
    q.hold=0
    return
  }
  const cap=rites[n][2]
  if(n===1)q.value=moved<.005&&!run&&g.noise<=0&&!input.light&&!input.heavy&&!input.magic&&!g.attack&&!g.danger?Math.min(cap,q.value+dt):0
  if(n===2&&!run&&!g.dodge)q.value=Math.min(cap,q.value+Math.max(0,moved))
  if(n===4)q.value=g.s.pitch>.65?Math.min(cap,q.value+dt):0
  if(n===8){
    if(Math.abs(wrap(g.s.yaw-q.value*Math.PI/2))<.32){
      q.hold+=dt
      if(q.hold>=.55){q.value=Math.min(cap,q.value+1);q.hold=0}
    }else q.hold=0
  }
  if(n===10)q.value=g.block?Math.min(cap,q.value+dt):0
  if(n===11&&g.attack?.mode==='heavy'&&g.attack.charge>=1)q.value=1
}
export function riteUsed(g,effect){
  if(g.w.id===6&&g.r.rite===1&&nearRite(g)&&effect==='antidote')g.riteState.value=1
}
export function riteLift(g){
  if(g.w.id===9&&g.r.rite===1)g.riteState.value=1
}
export function riteStatus(g){
  const n=g.w.id, max=rites[n][2]
  return Math.min(max,Math.floor(riteProgress(g)+1e-8))+'/'+max
}

export function riteCompass(g,en){
  if(g.w.id!==8||g.r.rite!==1||riteReady(g))return ''
  const names=en?['N','E','S','W']:['N','E','S','O']
  const index=(Math.round(g.s.yaw/(Math.PI/2))%4+4)%4
  return ' · '+names[index]+' → '+names[g.riteState.value]
}
