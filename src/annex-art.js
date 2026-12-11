import { U, height } from './physics.js'
// Small, overhead architectural compositions. No new collision or save objects.
export function annexLandmark(f,root,w){
  if(!w.annex)return
  const {motif,material,end,dir}=w.annex
  const x=end[0]*U,z=end[1]*U
  const g=f.group(root,x,height(z),z)
  g.rotation.y=Math.atan2(dir[0],dir[1])
  const part=(kind,key,...args)=>f.part(g,kind,key,...args)
  const box=(key,...args)=>part('box',key,...args)
  const ring=(key,y,r,z=.72)=>part('ring',key,0,y,z,r,r,.55)
  // Keep the entire walkable space below 2.8 metres clear.
  switch(motif){
    case 'watchtower':
      box('stone',0,4.0,.95,2.25,1.12,.44)
      for(let i=-1;i<=1;i++)box('pale',i*.75,4.75,.95,.46,.54,.48)
      part('gem',material,0,3.8,.65,.25,.63,.18)
      break
    case 'ossuary':
      box('dark',0,3.76,.94,2.22,1.70,.32)
      for(let i=0;i<6;i++)part('rock',material,(i%3-1)*.58,3.32+Math.floor(i/3)*.65,.71,.37,.45,.32)
      break
    case 'root shrine':
      for(const s of [-1,1])for(let i=0;i<3;i++)
        part('cone',material,s*(.42+i*.28),3.7+i*.26,.70,.23,.95,.30,-s*(.45+i*.25))
      ring('leaf',3.65,1.05)
      break
    case 'flooded lock':
      box(material,0,3.77,.95,2.30,1.52,.38)
      for(const s of [-1,1])box('steel',s*.75,3.77,.68,.16,1.40,.17)
      ring('light',3.82,.81)
      break
    case 'oratory':
      part('bowl',material,0,3.63,.67,.85,.82,.85,Math.PI)
      part('gem','hot',0,3.13,.67,.16,.28,.16)
      ring('bronze',4.35,1.16)
      break
    case 'ore seam':
      for(let i=-2;i<=2;i++)
        part('gem',i===0?material:'rust',i*.39,3.75+Math.abs(i)*.12,.77,.31,1.25-Math.abs(i)*.18,.34,i*.21)
      break
    case 'grafting chapel':
      ring(material,3.88,1.72)
      for(let i=0;i<5;i++)part('ball','hide',(i-2)*.34,3.80,.70,.28,.52,.32)
      break
    case 'scriptorium':
      box('wood',0,3.79,.96,2.15,1.53,.36)
      for(let i=0;i<8;i++)box(i%2?material:'cloth',(i%4-1.5)*.44,3.43+Math.floor(i/4)*.68,.67,.28,.48,.12)
      break
    case 'mirror gallery':
      box(material,0,3.80,.96,1.48,1.71,.14)
      ring('gold',3.80,1.90)
      part('gem','light',0,3.8,.76,.22,.62,.06)
      break
    case 'tide beacon':
      part('post','wood',0,4.20,.85,.28,1.42,.28)
      part('bowl','bronze',0,3.48,.85,.80,.35,.80)
      part('gem',material,0,3.92,.85,.36,.71,.36)
      break
    case 'inverted belfry':
      part('bowl','steel',0,3.96,.79,1.03,1.14,1.03)
      part('cone',material,0,3.25,.78,.26,.45,.26,Math.PI)
      ring('violet',4.66,1.27)
      break
    case 'rib sanctuary':
      for(const s of [-1,1])for(let i=0;i<3;i++)
        part('post',material,s*(.85-i*.27),3.45+i*.36,.86,.16,.74,.18,s*(.24+i*.30))
      part('gem','red',0,3.88,.70,.32,.78,.25)
      break
  }
  return g
}
