import { U,cell,loc,height,free } from './physics.js'
// Each optional annex grows out of an existing court via exactly one edge.
// All old cells, save IDs, encounters, ritual and chamber sites remain intact.
const plans=[
 ['watchtower','gold',[[1,0],[2,0],[3,0]],0],
 ['ossuary','bone',[[1,0],[2,0],[2,1],[3,1]],1],
 ['root shrine','wood',[[1,0],[2,0],[3,0],[3,-1]],2],
 ['flooded lock','bronze',[[1,0],[2,0],[3,0],[4,0]],3],
 ['oratory','gold',[[1,0],[2,0],[2,-1]],1],
 ['ore seam','fire',[[1,0],[2,0],[3,0],[3,1]],0],
 ['grafting chapel','blood',[[1,0],[2,0],[2,1]],2],
 ['scriptorium','pale',[[1,0],[2,0],[2,-1],[3,-1]],3],
 ['mirror gallery','steel',[[1,0],[2,0],[3,0],[4,0]],0],
 ['tide beacon','light',[[1,0],[2,0],[3,0]],2],
 ['inverted belfry','violet',[[1,0],[2,0],[2,1],[3,1]],3],
 ['rib sanctuary','bone',[[1,0],[2,0],[3,0],[3,-1]],1],
]
const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
export function annexProfile(id){return plans[id]}
export function planAnnex(w){
  const [motif,material,shape,turn]=annexProfile(w.id)
  const layout={...w,closed:new Set()}
  // Avoid the original gate/secret routes and the new chamber entirely.
  const protectedKinds=new Set(['gate','mist','veil','secretDoor','relic','lift'])
  const candidates=[...w.tiles].filter(([,t])=>t.type==='court'&&free(layout,t.x,t.z,.36)&&
    !w.objects.some(o=>protectedKinds.has(o.kind)&&Math.hypot(o.x-t.x,o.z-t.z)<U*2))
  for(const pattern of [shape,[[1,0],[2,0]],[[1,0]]]){
    for(const [key,t] of candidates){
      const x=Math.round(t.x/U),z=Math.round(t.z/U)
      for(let i=0;i<4;i++){
        const [dx,dz]=dirs[(i+turn)%4]
        const cells=pattern.map(([f,s])=>[x+dx*f-dz*s,z+dz*f+dx*s])
        if(cells.some(([a,b])=>Math.abs(a)>27||b<-28||b>8||w.tiles.has(a+','+b)))continue
        let edges=0, valid=true
        for(const [a,b] of cells)for(const [u,v] of dirs){
          const k=(a+u)+','+(b+v)
          if(w.tiles.has(k)){
            if(k!==key||a!==cells[0][0]||b!==cells[0][1])valid=false
            edges++
          }
        }
        if(!valid||edges!==1)continue
        const end=cells.at(-1),prev=cells.at(-2)||[x,z]
        return {motif,material,anchor:key,cells,end,dir:[end[0]-prev[0],end[1]-prev[1]]}
      }
    }
  }
  return null
}
export function addAnnexTiles(w){
  const plan=planAnnex(w)
  if(!plan)return null
  for(const p of plan.cells){
    const t=loc(...p)
    w.tiles.set(cell(t.x,t.z),{...t,y:height(t.z),type:'annex'})
  }
  return plan
}
