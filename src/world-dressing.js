import { U,cell,height } from './physics.js'
// Motif, dominant material, accent. Existing palette and shared geometry only.
const profiles=[
 ['abandoned cart','wood','rust'],['funerary niche','bone','pale'],
 ['petrified roots','wood','leaf'],['waterworks','bronze','steel'],
 ['broken reliquary','pale','gold'],['mining stores','wood','rust'],
 ['grafted growth','hide','blood'],['abandoned archive','wood','cloth'],
 ['shattered regalia','gold','bronze'],['mooring station','wood','steel'],
 ['inverted shrine','pale','violet'],['ossified shrine','bone','blood']
]
for(const row of profiles)Object.freeze(row)
export const dressingProfile=id=>profiles[id]||profiles[0]
const dirs=[[1,0],[-1,0],[0,1],[0,-1]]
export function edgeKey(k,dx,dz){return k+':'+dx+','+dz}
// A small deterministic sample of exterior edges. Never adds tiles, solids, objects or RNG calls.
export function planDressing(w){
 const selected=new Map(),placed=[]
 const groups=[['start',2],['nave',2],['court',4],['annex',1]]
 for(const [type,quota] of groups){
  const candidates=[]
  for(const [k,t] of w.tiles){
   if(t.type!==type||height(t.z-U*.49)!==height(t.z+U*.49))continue
   for(const [dx,dz] of dirs){
    if(w.tiles.has(cell(t.x+dx*U,t.z+dz*U)))continue
    // Keep corners of the outward footprint clear of neighbouring walkable tiles.
    if([-1,1].some(s=>w.tiles.has(cell(t.x+(dx-dz*s)*U,t.z+(dz+dx*s)*U))))continue
    const x=t.x+dx*1.48,z=t.z+dz*1.48
    if(w.objects.some(o=>Math.hypot(o.x-x,o.z-z)<1.9)||w.spawns.some(o=>Math.hypot(o.x-x,o.z-z)<1.7))continue
    const order=Math.sin(x*12.9898+z*78.233+w.id*4.81)*43758.5453
    candidates.push({key:edgeKey(k,dx,dz),k,dx,dz,x,z,y:t.y,type,order:order-Math.floor(order)})
   }
  }
  candidates.sort((a,b)=>a.order-b.order||a.key.localeCompare(b.key))
  let n=0
  for(const c of candidates){
   if(n>=quota)break
   if(placed.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<3.3))continue
   selected.set(c.key,c);placed.push(c);n++
  }
 }
 return selected
}
// Flat relief on the inner surface of tall walls; freestanding detail entirely beyond
// the edge of the walkable tile on low walls. The wall is the physical barrier.
export function dressEdge(f,root,w,site,full){
 const [motif,mat,accent]=dressingProfile(w.id)
 const g=f.group(root,site.x,site.y,site.z)
 g.rotation.y=Math.atan2(site.dx,site.dz)
 const add=(shape,key,x,y,z,sx,sy,sz,rz=0,ry=0,rx=0)=>f.part(g,shape,key,x,y,z,sx,sy,sz,rz,ry,rx)
 const box=(key,...v)=>add('box',key,...v)
 if(full){
  // Wall inner face: local z=-.245. Relief depth <= .06; no furniture in path.
  box('dark',0,2.1,-.28,1.52,1.66,.065)
  box(mat,0,2.9,-.322,1.62,.11,.045)
  box(mat,0,1.3,-.322,1.62,.11,.045)
  if([1,4,8,10,11].includes(w.id)){
   add('ring',accent,0,2.1,-.342,1.1,1.1,.30)
   add('gem',mat,0,2.1,-.35,.43,.70,.08)
  }else if([2,6].includes(w.id)){
   for(const s of [-1,1])box(mat,s*.26,2.1,-.34,.12,1.24,.045,s*.41)
   add('gem',accent,0,2.4,-.36,.25,.48,.06)
  }else{
   for(let j=0;j<3;j++)box(j===1?accent:mat,0,1.75+j*.35,-.34,1.05-j*.12,.12,.045)
  }
 }else{
  // z >= .35 places every freestanding detail beyond the tile boundary.
  const z=.85
  box('stone',0,.17,z,1.72,.34,.92)
  switch(w.id){
   case 0: // wrecked cart
    box(mat,0,.98,z,1.62,.19,.72,.10)
    for(const s of [-1,1]){add('ring',accent,s*.66,.74,z, .67,.67,.40,0,Math.PI/2);box(mat,s*.62,1.36,z,.14,.67,.68,s*.16)}
    break
   case 1:
    box('dark',0,1.24,z,1.46,1.78,.66)
    for(let i=0;i<3;i++)add('rock',mat,(i-1)*.39,1.48,z-.22,.35,.47,.33)
    box(accent,0,2.18,z,1.63,.18,.72);break
   case 2:
    add('post',mat,0,1.46,z,.42,2.48,.46)
    for(const s of [-1,1]){add('cone',mat,s*.43,1.74,z,.22,1.38,.26,-s*.75);add('rock',accent,s*.60,2.17,z,.62,.49,.58)}break
   case 3:
    box(mat,0,1.31,z,1.26,1.83,.63)
    add('ring',accent,0,1.57,z-.26,.92,.92,.42)
    box(accent,0,1.57,z-.30,.12,.86,.06)
    box(mat,0,2.28,z,1.53,.22,.71);break
   case 4:
    add('post',mat,0,.96,z,.54,1.45,.54)
    add('bowl',accent,0,1.78,z,.95,.32,.88)
    add('rock','bone',-.16,2.02,z,.28,.40,.28)
    add('gem','dark',.21,1.99,z,.31,.49,.30,.34);break
   case 5:
    for(let j=0;j<3;j++)box(mat,(j-1)*.42,.77+j*.27,z,.45,.83,.66,.05*j)
    add('gem',accent,.38,1.82,z,.36,.78,.34,.24);break
   case 6:
    add('post',mat,0,1.19,z,.55,1.89,.50)
    for(let j=0;j<4;j++)add('ball',accent,(j%2?1:-1)*.40,1.02+j*.31,z,.46,.54,.42);break
   case 7:
    box(mat,0,1.26,z,1.62,1.86,.68)
    for(let j=0;j<3;j++){box('pale',(j-1)*.43,1.64,z-.28,.33,.51,.08,(j-1)*.1)}
    box(accent,0,2.22,z,1.63,.16,.71);break
   case 8:
    box('pale',0,.98,z,1.42,1.24,.68)
    add('ring',mat,0,1.8,z,.85,.85,.42,.49)
    for(const s of [-1,1])add('gem',accent,s*.46,1.55,z,.26,.52,.25,s*.66);break
   case 9:
    for(const s of [-1,1])add('post',mat,s*.56,1.1,z,.34,1.89,.36)
    add('ring',accent,0,1.03,z,.87,.87,.50)
    box(mat,0,1.93,z,1.44,.19,.48);break
   case 10:
    box(mat,0,1.24,z,1.20,1.80,.65)
    add('bowl',accent,0,2.31,z,.82,.59,.78,Math.PI)
    add('gem','light',0,1.96,z,.18,.45,.18);break
   case 11:
    for(const s of [-1,1])add('post',mat,s*.43,1.39,z,.20,2.04,.23,s*.28)
    add('rock',accent,0,1.32,z,.55,.72,.49)
    add('gem','red',0,1.85,z,.18,.40,.18);break
  }
 }
 g.userData.dressing=motif
 return g
}
// Support the previously overhead landmark from the dead-end exterior wall.
// Below the lintel the support footprint stays outside the walkable tile.
export function supportAnnex(f,root,w){
 if(!w.annex)return null
 const {end,dir}=w.annex,x=end[0]*U,z=end[1]*U
 const g=f.group(root,x,height(z),z)
 g.rotation.y=Math.atan2(dir[0],dir[1])
 for(const s of [-1,1]){
  f.part(g,'box','stone',s*.82,.28,1.64,.52,.72,.60)
  f.part(g,'post','pale',s*.82,1.89,1.64,.30,2.60,.32)
 }
 f.part(g,'box','dark',0,3.10,1.31,2.25,.25,1.05)
 return g
}
