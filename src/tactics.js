import { dist,bearing } from './math.js'
import { free,sight } from './physics.js'
// Extra late-phase attack per keeper. Existing signature attacks remain first.
const third=['sweep','cross','pounce','orb','bolt','crush','snare','fan','sweep','rush','wave','cross','orb','fan','crush','pounce','snare','rush','bolt','spiral']
const ranges={watch:[10,8,3.8],pack:[14,15,4.2],kite:[14,10,3.6],guard:[14,9,3.8],ambush:[5,9,3.2],patrol:[14,10,4],timid:[12,8,3],flank:[14,12,4.4],warden:[14,15,3.6]}
export function senses(e){
 const [vision,hearing,memory]=ranges[e.stance]||ranges.watch
 if(e.boss)return {vision:14,hearing:15,memory:3.6}
 // Species-specific small variations in hearing and memory; anatomy is not the attack type.
 const bonus=e.shape===1?2:e.shape===4?-1:0
 return {vision,hearing:hearing+bonus,memory}
}
const alternates=['cut','sweep','crush','pounce','rush','bolt','fan','orb','wave','snare','venom','cross','quake','spiral']
export function keeperAttack(e){
 if(!e.boss||e.phase!==2)return e.move
 // Phase attacks alternate with the original moves; third move only in final quarter.
 const cycle=e.cycle||0,threshold=cycle===2?.42:cycle===1?.34:.25
 if(e.hp<=e.max*threshold){
  const sequence=[e.second,e.move,third[e.n]||e.second]
  if(cycle){
   const start=(e.n*3+cycle)%alternates.length
   for(let i=0;i<alternates.length;i++){
    const move=alternates[(start+i)%alternates.length]
    if(!sequence.includes(move)){sequence.push(move);break}
   }
  }
  return sequence[Math.max(0,e.count)%sequence.length]
 }
 return e.count%2===0?e.second:e.move
}
export function keeperReach(move,e){
 return ['bolt','fan','venom','spiral','orb','snare','wave','cross','mend'].includes(move)
 ?12:move==='rush'?6:move==='quake'?5:Math.min(e.reach,3.6)
}
export function alertPack(g,e){
 for(const m of g.mobs){
  if(m===e||m.hp<=0||m.boss||dist(m,e)>=10||dist(g.s,m.home)>22)continue
  if(!sight(g.w,e,m,.12))continue
  m.memory=Math.max(m.memory||0,3.8)
  m.last={...e.last}
 }
}
export function flankTarget(w,e,p){
 const angle=bearing(e,p),side=e.id%2===0?1:-1
 for(const sign of [side,-side]){
  const t={x:p.x+Math.cos(angle)*1.8*sign,z:p.z+Math.sin(angle)*1.8*sign}
  if(free(w,t.x,t.z,.35)&&sight(w,e,t,.35))return t
 }
 return p
}

// After observing two signature attacks, certain enemies can answer a changed distance.
// First-cycle behaviour is deliberately retained; replay variants remain telegraphed.
export function encounterAttack(e,d){
 if(e.boss)return keeperAttack(e)
 if(!e.cycle||e.count<2||e.count%3!==2)return e.move
 if(e.stance==='guard'&&d<3&&e.move!=='sweep')return 'sweep'
 if((e.stance==='kite'||e.stance==='timid')&&d<3&&e.move!=='cut')return 'cut'
 if((e.stance==='pack'||e.stance==='ambush')&&d>3&&d<6&&e.move!=='rush')return 'rush'
 return e.move
}
