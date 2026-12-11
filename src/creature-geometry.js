import * as T from 'three'
// Normalized Y-centred forms. Smooth normals on intentionally restrained polygon budgets.
const profiles={
 torso:[[0,-.5],[.29,-.5],[.39,-.30],[.50,.12],[.45,.32],[.27,.48],[0,.5]],
 skull:[[0,-.5],[.20,-.47],[.35,-.25],[.47,.05],[.50,.23],[.34,.43],[0,.5]],
 cowl:[[0,-.5],[.50,-.5],[.48,-.17],[.39,.19],[.24,.40],[0,.5]],
 limb:[[0,-.5],[.25,-.5],[.37,-.31],[.50,.13],[.37,.37],[.22,.5],[0,.5]],
 plate:[[0,-.5],[.29,-.48],[.48,-.15],[.50,.16],[.36,.40],[0,.5]]
}
export const creatureMeshNames=Object.freeze(Object.keys(profiles).map(k=>'creature-'+k))
export function creatureGeometry(name){
 const key=name.replace('creature-',''),profile=profiles[key]
 if(!profile)throw Error('unknown creature mesh')
 const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),z=p.getZ(i)
  // Brow/jaw projection, asymmetric hood drape and raised armour spine.
  if(key==='skull'&&z>0)p.setZ(i,z*(1+.25*Math.max(0,1-Math.abs(y+.12)*3)))
  if(key==='cowl')p.setZ(i,z-.12*(y+.5))
  if(key==='plate')p.setZ(i,z*(z>0?1+.13*(1-Math.abs(y)*2):.82))
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 return g
}
export function jointPose({moving,phase,sign,wind,recover,prep,settle,cast,lunge,animal,fly,dying}){
 if(dying)return {knee:.25,elbow:.18}
 const stride=moving?Math.max(0,Math.sin(phase)*sign):0
 return {
  knee:fly?.12:wind&&lunge?.45*prep:stride*(animal?.58:.76),
  elbow:wind?(cast?.65:lunge?.28:.48)*prep:recover?.22*settle:stride*(animal?.62:.35)
 }
}
