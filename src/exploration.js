import { cell,U } from './physics.js'
// Legacy binary setting: 0 remains classic; old 1 becomes balanced.
export const explorationModes=['Clásico|Classic','Equilibrado|Balanced','Asistido|Assisted']
export function explorationPolicy(mode){
 return {goal:mode>=1,route:mode===2,reveal:mode===2}
}
export function mapTiles(w,r,mode,echo=false){
 const marks=new Set(r.marks),p=explorationPolicy(mode)
 return [...w.tiles].filter(([k,o])=>marks.has(k)||
   (!o.type?.startsWith('secret-')||r.rite===2)&&(p.reveal||echo))
}
export function explorationProgress(w,r){
 const ordinary=[...w.tiles].filter(([,t])=>!t.type?.startsWith('secret-'))
 const known=new Set(r.marks)
 return {visited:ordinary.filter(([k])=>known.has(k)).length,total:ordinary.length}
}
export function mapGoal(g,goal,mode,visible){
 if(!goal||!explorationPolicy(mode).goal)return null
 const dest=goal.kind==='gate'&&!g.r.open?{x:0,z:-17*U}:goal
 // The balanced map does not reveal unexplored positions.
 if(!visible.has(cell(dest.x,dest.z)))return null
 return dest
}

// Fit the discovered area without shrinking the opening one/two tiles to a speck.
export function mapView(visible,s,zoom=1){
 const xs=[s.x,...visible.map(o=>o.x)].map(v=>v/U)
 const zs=[s.z,...visible.map(o=>o.z)].map(v=>v/U)
 const minX=Math.min(...xs)-2,maxX=Math.max(...xs)+2,minZ=Math.min(...zs)-2,maxZ=Math.max(...zs)+2
 const factor=Math.max(1,Math.min(2.5,Number.isFinite(zoom)?zoom:1))
 const scale=Math.min(100,1120/(maxX-minX),570/(maxZ-minZ))*factor
 return {scale,cx:factor===1?(minX+maxX)/2:s.x/U,cz:factor===1?(minZ+maxZ)/2:s.z/U}
}
