// Remappable combat actions. Navigation, movement, mouse and emergency pause stay fixed.
export const combatActions=Object.freeze(['light','heavy','block','magic','use'])
export const keyboardDefaults=Object.freeze(['KeyX','KeyR','KeyC','KeyF','KeyQ'])
export const padDefaults=Object.freeze([5,7,4,6,2])
export function cleanBindings(value,defaults){
 return Array.isArray(value)&&value.length===defaults.length&&new Set(value).size===defaults.length&&
 value.every(v=>defaults.includes(v))?[...value]:[...defaults]
}
export function swapBinding(value,defaults,action,direction=1){
 const next=cleanBindings(value,defaults),i=combatActions.indexOf(action)
 if(i<0)return next
 const target=defaults[(defaults.indexOf(next[i])+defaults.length+(direction<0?-1:1))%defaults.length]
 const j=next.indexOf(target)
 ;[next[i],next[j]]=[next[j],next[i]]
 return next
}
export function keyboardAction(code,cfg,fallback){
 const i=cleanBindings(cfg.keyCombat,keyboardDefaults).indexOf(code)
 return i<0?fallback:combatActions[i]
}
export function padAction(index,cfg,fallback){
 const i=cleanBindings(cfg.padCombat,padDefaults).indexOf(index)
 return i<0?fallback:combatActions[i]
}
export function padGlyphs(id='',override=0){
 if(override===2)return 'ps'
 if(override===1)return 'xbox'
 return /dualsense|dualshock|playstation|054c|wireless controller/i.test(id)&&!/xbox/i.test(id)?'ps':'xbox'
}
export function keyLabel(cfg,action){
 const i=combatActions.indexOf(action)
 return i<0?'':cleanBindings(cfg.keyCombat,keyboardDefaults)[i].replace('Key','')
}
export function padLabel(cfg,action,id=''){
 const index=({act:0,dodge:1,map:8,pause:9,run:10,swap:11,guide:12,bag:13,book:14,help:15})[action]??
 cleanBindings(cfg.padCombat,padDefaults)[combatActions.indexOf(action)]
 const xbox=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','↑','↓','←','→']
 const ps=['✕','○','□','△','L1','R1','L2','R2','Create / Share','Options','L3','R3','↑','↓','←','→']
 return (padGlyphs(id,cfg.padGlyph) ==='ps'?ps:xbox)[index]||''
}
