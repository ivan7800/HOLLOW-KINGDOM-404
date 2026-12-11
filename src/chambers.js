import { U,cell,loc,free,path,height } from './physics.js'
import { dist } from './math.js'
const dirs=[[1,0],[-1,0],[0,1],[0,-1]]
export const chamberNames=[
 'Archivo de la ceniza|Archive of ash','Osario sin nombre|Nameless ossuary',
 'Santuario de raíces|Root sanctuary','Cisterna sellada|Sealed cistern',
 'Oratorio perdido|Lost oratory','Veta de los olvidados|Forgotten seam',
 'Invernadero de los muertos|Dead greenhouse','Archivo prohibido|Forbidden archive',
 'Gabinete de espejos|Mirror cabinet','Capilla de la marea|Tide chapel',
 'Observatorio ciego|Blind observatory','Cámara del último latido|Last heartbeat chamber'
]
// One isolated entrance. Never introduce an accidental bypass between existing cells.
export function planChamber(w,rite){
 const origin=loc(...w.S)
 const reachable={...w,closed:new Set(w.closed)}
 for(const o of w.objects)if(['gate','mist','veil'].includes(o.kind))reachable.closed.add(cell(o.x,o.z))
 for(let z=-7;z>=-11;z--)reachable.closed.add('0,'+z)
 const options=[]
 for(const [key,t] of w.tiles){
   if(!['court','walk','nave','start'].includes(t.type)||!free(reachable,t.x,t.z,.36))continue
   if(w.objects.some(o=>dist(o,t)<3.15)||w.spawns.some(o=>dist(o,t)<2.6))continue
   const x=Math.round(t.x/U),z=Math.round(t.z/U)
   for(const [dx,dz] of dirs){
     const at=(d,s=0)=>[x+dx*d-dz*s,z+dz*d+dx*s]
     const door=at(1), corridor=at(2)
     const cells=[door,corridor]
     for(let d=3;d<=5;d++)for(let s=-1;s<=1;s++)cells.push(at(d,s))
     const ks=new Set(cells.map(p=>p.join(',')))
     if(cells.some(([a,b])=>Math.abs(a)>27||b<-28||b>8||w.tiles.has(a+','+b)))continue
     let isolated=true
     for(const [a,b] of cells)for(const [u,v] of dirs){
       const k=(a+u)+','+(b+v)
       if(w.tiles.has(k)&&!(a===door[0]&&b===door[1]&&k===key))isolated=false
     }
     if(!isolated)continue
     // Prefer a nearby, visible-side entrance; no dependence on map iteration randomness.
     const score=dist(t,rite)+Math.abs(x)*.1
     options.push({anchor:t,door,treasure:at(5),cells,keys:ks,axis:dx?'x':'z',score})
   }
 }
 options.sort((a,b)=>a.score-b.score)
 for(const o of options)if(path(reachable,origin,o.anchor).length||cell(origin.x,origin.z)===cell(o.anchor.x,o.anchor.z))return o
 throw Error('No isolated chamber site for region '+w.id)
}
export function addChamberTiles(tiles,plan){
 for(const [i,p] of plan.cells.entries()){
   const pos=loc(...p)
   tiles.set(p.join(','),{...pos,y:height(pos.z),type:i<2?'secret-passage':'secret-chamber'})
 }
}
