import * as T from 'three'

// Shared mesh with a tapered, curved silhouette. Axis spans 0..1 in Y.
export function flameGeometry() {
  const profile=[[0,0],[.32,.04],[.48,.19],[.44,.38],[.31,.61],[.16,.83],[0,1]]
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)
    p.setX(i,p.getX(i)+.18*y*y)
    p.setZ(i,p.getZ(i)*(.95-.23*y))
  }
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

// Diamond-section forged blade, flat facets, normalized length along Y.
// Six rings include shoulder, long taper and point.
export function bladeGeometry() {
  const rings=[[0,.38,.35],[.06,.50,.5],[.23,.47,.47],[.76,.32,.32],[.91,.16,.17],[1,0,0]]
  const vertices=[]
  const ring=([y,w,d])=>[[w,y,0],[0,y,-d],[-w,y,0],[0,y,d]]
  const tri=(a,b,c)=>vertices.push(...a,...b,...c)
  for(let i=0;i<rings.length-1;i++){
    const a=ring(rings[i]),b=ring(rings[i+1])
    for(let k=0;k<4;k++){
      const n=(k+1)%4
      tri(a[k],b[k],a[n])
      if(i<rings.length-2)tri(a[n],b[k],b[n])
    }
  }
  const a=ring(rings[0])
  tri(a[0],a[1],a[2]);tri(a[0],a[2],a[3])
  // Correct orientation: normals point outwards on the diamond cross section.
  const g=new T.BufferGeometry()
  // The side and base ordering above points inward; reverse every triangle.
  for(let i=0;i<vertices.length;i+=9){
    for(let j=0;j<3;j++){const v=vertices[i+3+j];vertices[i+3+j]=vertices[i+6+j];vertices[i+6+j]=v}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  const uv=[]
  for(let i=0;i<vertices.length;i+=3) uv.push(vertices[i]+vertices[i+2]+.5,vertices[i+1])
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals();g.computeBoundingSphere()
  return g
}

export function axeGeometry() {
  const s=new T.Shape()
  s.moveTo(-.5,-.13);s.lineTo(-.1,-.18);s.quadraticCurveTo(.26,-.5,.46,-.5)
  s.quadraticCurveTo(.66,0,.46,.5);s.quadraticCurveTo(.12,.45,-.1,.18)
  s.lineTo(-.5,.13);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.20,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:1,curveSegments:5,steps:1})
  g.translate(0,0,-.10);g.computeBoundingSphere()
  return g
}
