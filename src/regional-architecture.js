// Regional silhouettes are cosmetic; original world layout and collision remain untouched.
// [arch curve, exponent, arch material, seal, tower body, roof, roof height, roof width]
const profiles={
 ruins:['pointed',1,'stone','diamond','post','cone',12,1.15],
 crypts:['round',1,'pale','ossuary','box','box',1.8,1.08],
 forest:['rooted',1.35,'wood','branch','post','rock',6,1.8],
 water:['segmented',.8,'stone','lock','box','box',2.2,1.24],
 abbey:['lancet',1.22,'pale','rose','post','cone',15,1.05],
 mine:['beam',1,'wood','brace','box','box',1.3,1.12],
 garden:['rooted',.9,'bone','seed','post','rock',5,1.5],
 library:['segmented',1.15,'pale','folio','box','box',2.8,1.12],
 palace:['round',1.1,'pale','crown','post','bowl',4.5,1.3],
 sea:['beam',1.3,'wood','anchor','box','cone',4,1.2],
 spire:['lancet',.85,'pale','inverted','post','cone',18,1.1],
 heart:['rooted',1.5,'bone','rib','post','gem',7,1.25]
}
for(const v of Object.values(profiles))Object.freeze(v)
export const architectureProfile=theme=>profiles[theme]||profiles.ruins
// Continuous monotone half arch. Shared spring and crown coordinates, different intermediate shapes.
export function archSection(theme,t){
 const [curve,power]=architectureProfile(theme)
 const q=Math.max(0,Math.min(1,t)),angle=q*Math.PI/2
 let x=Math.cos(angle),y=Math.sin(angle)
 if(curve==='pointed'){y=.78*Math.sin(angle)+.22*q}
 else if(curve==='beam'){x=1-q**power;y=Math.min(1,q*2)}
 else if(curve==='segmented'){x=1-q**(.85*power);y=Math.sin(angle)**.6}
 else if(curve==='lancet'){x=(1-q)**(.85*power);y=q**.72}
 else if(curve==='rooted'){x=Math.cos(angle)**power;y=Math.sin(angle)**1.25}
 else if(curve==='round'){x=Math.cos(angle)**power;y=Math.sin(angle)}
 return {x,y}
}
export function towerProfile(theme,radius){
 const [,,,,body,roof,height,width]=architectureProfile(theme)
 return {body,roof,height,width:radius*width}
}
// Replace the repeated golden ring/diagonal emblem with a regional relief.
// Exactly three shared meshes per seal, all above the spring line.
export function regionalSeal(part,theme,y,wide){
 const motif=architectureProfile(theme)[3],r=wide*.66
 const ring=(mat,scale=1)=>part('ring',mat,0,y,.07,r*scale,r*scale,.41)
 const bar=(mat,x,dy,w,h,rz=0)=>part('box',mat,x,y+dy,.08,w,h,.12,rz)
 const gem=(mat,x,dy,w,h)=>part('gem',mat,x,y+dy,.15,w,h,.20)
 switch(motif){
  case 'ossuary': ring('bone');gem('bone',0,0,r*.45,r*.52);bar('dark',0,0,r*.38,.10);break
  case 'branch': ring('wood');bar('wood',-.16*r,0,.12,r*.75,.55);bar('leaf',.16*r,0,.12,r*.75,-.55);break
  case 'lock': bar('bronze',0,0,r*.78,r*.48);bar('steel',-.28*r,.10*r,.12,r*.65);bar('steel',.28*r,.10*r,.12,r*.65);break
  case 'rose': ring('gold');ring('bronze',.64);gem('light',0,0,r*.24,r*.24);break
  case 'brace': bar('wood',0,0,r*.85,.15);bar('wood',-.19*r,0,.14,r*.76,.75);bar('wood',.19*r,0,.14,r*.76,-.75);break
  case 'seed': ring('blood');gem('hide',-.16*r,0,r*.28,r*.66);gem('red',.16*r,0,r*.28,r*.66);break
  case 'folio': bar('wood',-.20*r,0,r*.38,r*.65,-.13);bar('pale',.20*r,0,r*.38,r*.65,.13);bar('gold',0,0,.08,r*.68);break
  case 'crown': bar('gold',0,-.18*r,r*.83,.14);gem('gold',-.25*r,.08*r,r*.22,r*.55);gem('gold',.25*r,.08*r,r*.22,r*.55);break
  case 'anchor': ring('bronze',.58);bar('steel',0,0,.12,r*.82);bar('steel',0,-.25*r,r*.75,.12);break
  case 'inverted': ring('violet');part('cone','bone',0,y,.14,r*.42,r*.70,.22,Math.PI);gem('light',0,-.21*r,.13,.20);break
  case 'rib': bar('bone',-.19*r,0,.12,r*.85,.58);bar('bone',.19*r,0,.12,r*.85,-.58);gem('red',0,0,r*.31,r*.50);break
  default: ring('gold');bar('bronze',-.13*wide,0,.05,wide*.72,.69);bar('bronze',.13*wide,0,.05,wide*.72,-.69)
 }
}
