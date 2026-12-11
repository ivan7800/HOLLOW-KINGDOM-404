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
 if(goal.kind==='gate'&&!g.r.open)return {x:0,z:-17*U}
 // The balanced map does not reveal unexplored positions.
 if(mode===1&&!visible.has(cell(goal.x,goal.z)))return null
 return goal
}
