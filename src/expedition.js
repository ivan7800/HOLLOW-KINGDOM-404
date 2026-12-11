import { loc,cell } from './physics.js'
import { dist } from './math.js'
import { grant,xp } from './rpg.js'
import { items } from '../data/items.js'
// Existing supplies only: no changes to catalogue or object IDs.
const rewards=[
 ['Atalaya del exilio|Watchtower of exile','i0',2],
 ['Osario sin nombre|Nameless ossuary','i2',3],
 ['Santuario de raíces|Root shrine','i4',1],
 ['Esclusa olvidada|Forgotten lock','i1',2],
 ['Oratorio vacío|Empty oratory','i3',1],
 ['Veta de los ausentes|Vein of the absent','i2',4],
 ['Capilla injertada|Grafted chapel','i4',2],
 ['Escritorio del silencio|Scriptorium of silence','i1',3],
 ['Galería del reflejo|Gallery of reflection','i3',2],
 ['Faro interior|Inland beacon','i0',3],
 ['Campanario invertido|Inverted belfry','i2',5],
 ['Santuario de costillas|Rib sanctuary','i3',3]
]
export function expeditionReward(id){
 const row=rewards[id]
 if(!row)return null
 const [name,item,quantity]=row
 return {name,item,quantity,coins:12+id*2,xp:18+id*3}
}
export function claimExpedition(g){
 const s=g.s,r=g.r,a=g.w.annex
 if(!a||r.annexClaimed||s.life<=0||g.ride)return false
 const end=loc(...a.end)
 if(dist(s,end)>1.05||!g.w.tiles.has(cell(s.x,s.z)))return false
 const reward=expeditionReward(g.w.id)
 if(!reward||!items[reward.item])return false
 r.annexClaimed=true
 grant(s,reward.item,reward.quantity)
 s.coins+=reward.coins
 xp(s,reward.xp)
 g.sound('bell',end)
 const [es,en]=reward.name.split('|')
 g.msg(es+' · +'+reward.coins+' ◈ · +'+reward.xp+' XP|'+en+' · +'+reward.coins+' ◈ · +'+reward.xp+' XP')
 g.checkpoint()
 return true
}
