import { planDressing } from './world-dressing.js'
import { dist,front } from './math.js'
import { sight,free } from './physics.js'
import { xp } from './rpg.js'
const texts=[
 ['La última carga|The last load','En el eje del carro alguien talló cuatro nombres. El quinto espacio está pulido por los dedos. No llevaron víveres al exilio: llevaron las llaves de las casas que ya no tenían puerta.|Someone carved four names into the cart axle. The fifth space is worn smooth by fingers. They carried no supplies into exile, only the keys to houses that no longer had doors.'],
 ['El nicho vacío|The empty niche','Los huesos fueron ordenados por estatura, no por familia. Una tablilla pide que se deje libre el nicho central: el rey ciego todavía no ha aprendido a morir.|The bones were arranged by height, not family. A tablet asks that the central niche remain empty: the blind king has not yet learned how to die.'],
 ['Anillos de piedra|Rings of stone','La raíz se partió al crecer alrededor de una hebilla. En la madera petrificada quedan los círculos de una edad que precede a la fundación del reino.|The root split as it grew around a buckle. Its petrified wood bears the rings of an age before the kingdom was founded.'],
 ['La marca de la esclusa|The lock mark','Tres rayas indican el nivel del agua. La cuarta, por encima de todas, lleva una fecha posterior al abandono de la ciudad.|Three scratches mark the water level. A fourth, above them all, bears a date after the city was abandoned.'],
 ['El relicario sin santo|The saintless reliquary','La bisagra está gastada por dentro. La inscripción prohíbe abrir el relicario durante el silencio de las campanas. Nadie explica quién lo cerró.|The hinge is worn on the inside. The inscription forbids opening the reliquary while the bells are silent. No one explains who closed it.'],
 ['El turno interminable|The endless shift','Una cuenta de herramientas termina con una línea repetida: siete hombres bajaron, siete lámparas volvieron. Los nombres de los hombres fueron borrados.|A tool ledger ends with a repeated line: seven men descended, seven lamps returned. The men’s names were erased.'],
 ['El injerto|The graft','La corteza rodea un trozo de tela infantil. No hay tumba debajo. El jardinero anotó que la planta debía regarse con agua corriente, nunca con recuerdos.|Bark surrounds a scrap of a child’s clothing. There is no grave beneath it. The gardener wrote that the plant must be watered with running water, never memories.'],
 ['El folio ausente|The missing folio','Entre dos páginas numeradas hay un espacio demasiado ancho. Alguien cosió allí un hilo negro para recordar la palabra que faltaba, sin volver a escribirla.|Between two numbered pages lies a gap far too wide. Someone stitched a black thread there to remember the missing word without writing it again.'],
 ['La insignia partida|The broken insignia','La corona de latón fue dividida con una sierra. Cada mitad tiene grabado un juramento distinto; ninguno promete obedecer al mismo rey.|The brass crown was sawn in two. Each half bears a different oath; neither promises obedience to the same king.'],
 ['El amarre sin nave|The empty mooring','La cuerda conserva la forma de un nudo mojado. Una placa de hierro registra el regreso de una embarcación cuyo nombre no figura en el registro de salidas.|The rope retains the shape of a wet knot. An iron plate records the return of a vessel whose name does not appear in the departure ledger.'],
 ['La plegaria invertida|The inverted prayer','La inscripción comienza en el suelo y acaba en lo alto. El último verso pide perdón a quien escucha desde debajo del altar.|The inscription begins at the floor and ends overhead. Its final verse asks forgiveness of whoever listens beneath the altar.'],
 ['Lo que sostiene el mundo|What holds the world','El hueso está pulido donde se apoyaron generaciones de manos. Una frase, casi borrada, dice que sostener una bóveda no equivale a sostener el cielo.|The bone is polished where generations of hands rested. A nearly erased sentence says that holding up a vault is not the same as holding up the sky.']
]
export function inscriptionEntry(id){
 const row=texts[id];return row?{title:row[0],text:row[1],reward:8+id*2}:null
}
export function inscriptionSite(w){
 const sites=[...planDressing(w).values()]
 const site=sites.find(s=>s.type==='court')||sites.find(s=>s.type==='nave')||sites[0]
 if(!site)return null
 const t=w.tiles.get(site.k)
 if(!t)return null
 // Interaction target is inside the tile, facing the actual exterior decoration.
 return {kind:'inscription',val:w.id,x:t.x+site.dx*.65,z:t.z+site.dz*.65,y:t.y,site:site.key}
}
export function inscriptionNear(g){
 const s=g.s,o=g.inscription
 if(!o||s.life<=0||g.ride||g.danger||g.attack)return null
 const d=dist(s,o)
 if(d>2.25||(d>.65&&!front(s,o,.72)))return null
 return free(g.w,o.x,o.z,.06)&&sight(g.w,s,o,.04)?o:null
}
export function examineInscription(g,o){
 if(!o||o!==inscriptionNear(g))return false
 const entry=inscriptionEntry(g.w.id)
 if(!entry)return false
 const first=!g.r.inscriptionRead
 if(first){
  g.r.inscriptionRead=true
  xp(g.s,entry.reward)
  g.checkpoint()
 }
 g.sound('stone',o)
 g.event('inscription',{...entry,first})
 return true
}
