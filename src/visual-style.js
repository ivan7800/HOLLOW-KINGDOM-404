// Cosmetic rig families for the eight canonical anatomy IDs; no simulation changes.
const rigs=[
  {name:'pilgrim',chest:[.84,1.04,.91],head:[.91,1.12,.91],stride:.65,gait:5.4,wind:1.75,rest:.10},
  {name:'hound',chest:[.91,.73,1.13],head:[.9,.8,1.38],stride:.9,gait:12,wind:1.05,rest:.12},
  {name:'widow',chest:[.79,1.06,.86],head:[.86,1.1,.92],stride:.35,gait:4.3,wind:1.35,rest:.20},
  {name:'sentinel',chest:[1.21,.96,1.03],head:[1.12,.85,1.05],stride:.43,gait:4.2,wind:2.05,rest:.23},
  {name:'moth',chest:[.79,.78,.9],head:[.8,.82,1.06],stride:.2,gait:8.8,wind:1.18,rest:.35},
  {name:'beast',chest:[1.16,.83,1.12],head:[1.08,.88,1.18],stride:.68,gait:7.8,wind:1.2,rest:.31},
  {name:'confessor',chest:[.71,1.14,.86],head:[.78,1.19,.88],stride:.35,gait:3.9,wind:1.56,rest:.16},
  {name:'kite',chest:[.66,.92,.78],head:[.93,.74,1.16],stride:.18,gait:7.2,wind:1.1,rest:.40}
]
for(const rig of rigs){Object.freeze(rig.chest);Object.freeze(rig.head);Object.freeze(rig)}
export const rigProfile=id=>rigs[id]||rigs[0]
const scenes={
  ruins:[1.35,.23,0xffedd3,0xd5e9ff,0xff8528],
  crypts:[.94,.13,0xcbd6e8,0xc4cfeb,0xe8a95c],
  forest:[1.13,.14,0xc5ddb3,0xc5e2be,0xffb05c],
  water:[.91,.07,0xc0e2e8,0xaed8ee,0x9bdce9],
  abbey:[1.55,.29,0xffdfb2,0xe8e3d2,0xffa447],
  mine:[.97,.10,0xffd5a5,0xd0c1b0,0xffa02e],
  garden:[1.20,.20,0xeac6db,0xd6bddf,0xf5a2a3],
  library:[1.41,.25,0xd9c8eb,0xc9c5e1,0xcaa7f1],
  palace:[1.48,.24,0xffe6b3,0xe8dfce,0xffbd63],
  sea:[1.03,.12,0xbddbe1,0xb7d9e7,0x87c9de],
  spire:[1.62,.31,0xcbd7ff,0xc4d8ff,0x9bbbf5],
  heart:[1.28,.19,0xf0b6ac,0xe5bac4,0xff7862]
}
for(const v of Object.values(scenes))Object.freeze(v)
export const sceneProfile=theme=>Object.hasOwn(scenes,theme)?scenes[theme]:scenes.ruins
export function archHeight(theme,wide,h,t){
  const [rise,point]=sceneProfile(theme)
  return h+wide*rise*(Math.sin(t*Math.PI/2)+t*point)
}
export function attackPose(e){
  const wind=e.state==='wind', recover=e.state==='recover'
  const span=Math.max(.001,e.tell*(e.phase===2?.8:1)||1)
  const progress=wind?Math.max(0,Math.min(1,1-e.timer/span)):0
  const settle=recover?Math.max(0,Math.min(1,e.timer/Math.max(.001,e.cd*.57||.5))):0
  const action=e.action||e.move
  const cast=['bolt','fan','venom','spiral','orb','wave','cross','mend','snare'].includes(action)
  const lunge=['pounce','rush'].includes(action)
  return {wind,recover,progress,settle,cast,lunge,sweep:action==='sweep'}
}
