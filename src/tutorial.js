import { wrap } from './math.js'
export const steps=Object.freeze([
 {flag:1,title:'Camina|Walk',keys:['WASD','Stick izquierdo|Left stick','Joystick izquierdo|Left joystick'],text:'Recorre tres metros.|Walk three metres.'},
 {flag:2,title:'Mira a tu alrededor|Look around',keys:['Ratón / flechas|Mouse / arrows','Stick derecho|Right stick','Desliza a la derecha|Swipe on the right'],text:'Gira la cámara.|Turn the camera.'},
 {flag:4,title:'Habla con Ona|Talk to Ona',kind:'npc',keys:['E','A','Usar|Use'],text:'La primera habitante te dará una pista.|The first inhabitant offers a clue.'},
 {flag:8,title:'Descansa en el altar|Rest at the altar',kind:'altar',keys:['E','A','Usar|Use'],text:'Recupera vida y maná.|Restore life and mana.'},
 {flag:16,title:'Lee la inscripción|Read the inscription',kind:'tablet',keys:['E','A','Usar|Use'],text:'Las pistas ayudan a abrir los sellos.|Clues help open seals.'},
 {flag:32,title:'Prueba tu arma|Try your weapon',keys:['X / clic izquierdo|X / left click','RB / R1','Atacar|Attack'],text:'Realiza un ataque.|Perform an attack.'},
 {flag:64,title:'Practica el bloqueo|Practice blocking',keys:['C / clic derecho|C / right click','LB / L1','Bloquear|Block'],text:'Mantén el escudo levantado.|Hold your shield up.'}
].map(s=>Object.freeze({...s,keys:Object.freeze(s.keys)})))
export function tutorialInit(g){
 const r=g.r,s=g.s
 g.tutorial={mask:g.w.id!==0?127:r.tutorial??(r.open||r.key||r.runes||s.time>120?127:0),yaw:s.yaw,pitch:s.pitch}
}
export function tutorialMark(g,flag){
 if(g.w.id!==0||!g.tutorial||g.tutorial.mask===127)return
 g.tutorial.mask|=flag
 g.r.tutorial=g.tutorial.mask
}
export function tutorialTick(g){
 if(g.w.id!==0||g.tutorial.mask===127)return
 if(g.r.open||g.r.key||g.r.runes){tutorialMark(g,127);return}
 if(g.walked>=3)tutorialMark(g,1)
 if(Math.abs(wrap(g.s.yaw-g.tutorial.yaw))>=.35||Math.abs(g.s.pitch-g.tutorial.pitch)>=.25)tutorialMark(g,2)
 if(g.attack)tutorialMark(g,32)
 if(g.blockTime>=.35)tutorialMark(g,64)
}
export function tutorialStep(g){
 if(g.w.id!==0||!g.tutorial)return null
 const index=steps.findIndex(s=>!(g.tutorial.mask&s.flag))
 if(index<0)return null
 const step=steps[index]
 const goal=step.kind?g.w.objects.find(o=>o.kind===step.kind):null
 return {...step,index,goal}
}
