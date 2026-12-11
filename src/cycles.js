import { refreshChronicle } from './chronicle.js'
// Campaign cycle 0 is the original game. Old schema-2 saves omit cycle metadata.
export const MAX_CYCLE=2
export function cycleOf(s){return s.ngCycle===1||s.ngCycle===2?s.ngCycle:0}
export function cycleScale(cycle){
 const n=cycleOf({ngCycle:cycle})
 return {health:1+.35*n,damage:1+.18*n,reward:1+.20*n}
}
export function campaignComplete(s){
 return !!s.zones?.[11]?.boss&&Array.isArray(s.ends)&&s.ends.length>0&&
  (Object.hasOwn(s,'cycleComplete')?s.cycleComplete===true:cycleOf(s)===0)
}
export function canAscend(s){return !!s&&s.life>0&&cycleOf(s)<MAX_CYCLE&&campaignComplete(s)}
export function planAscension(s,restore){
 if(!canAscend(s))return null
 const next=JSON.parse(JSON.stringify(s))
 refreshChronicle(next)
 Object.assign(next,{ngCycle:cycleOf(s)+1,cycleComplete:false,zone:0,x:0,z:11,yaw:0,pitch:0,
  zones:{},quests:{},codex:[],corruption:0})
 restore(next)
 refreshChronicle(next)
 return next
}
export function cycleLabel(s){
 const c=cycleOf(s)
 return c===0?'NG':c===1?'NG+':'NG+2'
}
