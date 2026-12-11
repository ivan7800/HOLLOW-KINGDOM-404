import * as T from 'three'
// fog density, fog colour, particle colour, size, drift, vertical speed, opacity
const profiles=[
 [.030,0x897568,0xd7b37e,.070,.38,.16,.62],
 [.053,0x778195,0xc0c8d6,.055,.12,-.07,.42],
 [.046,0x718368,0xc4d29a,.080,.22,.11,.58],
 [.034,0x628c95,0xa6e1e9,.065,.30,.23,.55],
 [.033,0x9b8270,0xffd69a,.065,.18,.28,.66],
 [.061,0x806758,0xd6ac80,.075,.16,-.12,.52],
 [.043,0x896477,0xe1a7be,.085,.20,.12,.58],
 [.046,0x81758e,0xc9b7dc,.060,.10,-.08,.44],
 [.042,0x9a8569,0xe6cc9a,.065,.15,.07,.50],
 [.041,0x6a919e,0xc3e6ee,.070,.55,.17,.60],
 [.029,0x7584ad,0xd2dfff,.060,.40,-.22,.55],
 [.051,0x945a5e,0xef9a78,.090,.24,.31,.64]
]
for(const p of profiles)Object.freeze(p)
export const atmosphereProfile=id=>profiles[id]||profiles[0]
export function particleBudget(quality){return [500,1100,2300,2300,0][quality]??1100}
export function flamePose(t,x,z){
 const a=t*3.1+x*.43+z*.27,b=t*5.2+z*.62
 return {height:1+.09*Math.sin(a)+.045*Math.sin(b),width:1-.055*Math.sin(a),
  lean:.12*Math.sin(a*.83),twist:.28*Math.sin(b*.5),core:1+.08*Math.sin(b),
  halo:3.1+.18*Math.sin(a)+.08*Math.sin(b)}
}
export function makeAtmosphere(w,positions,lamps=[]){
 const p=atmosphereProfile(w.id),geometry=new T.BufferGeometry()
 const embers=[]
 for(const lamp of lamps.slice(0,32))for(let i=0;i<5;i++)embers.push(lamp.x+.12*Math.sin(i*2.4),lamp.y+.05*i,lamp.z+.12*Math.cos(i*2.4))
 const count=Math.floor(positions.length/3),n=embers.length/3
 geometry.setAttribute('position',new T.Float32BufferAttribute([...embers,...positions],3))
 const flags=new Float32Array(count+n);flags.fill(1,0,n)
 geometry.setAttribute('ember',new T.BufferAttribute(flags,1))
 // One point-cloud draw; soft circular particles with per-point phase and drift in the shader.
 const material=new T.ShaderMaterial({
  uniforms:{time:{value:0},ink:{value:new T.Color(p[2])},haze:{value:new T.Color(p[1])},
   density:{value:p[0]},size:{value:p[3]},drift:{value:p[4]},rise:{value:p[5]},alpha:{value:p[6]},pixelScale:{value:540}},
  vertexShader:`
   uniform float time,size,drift,rise,pixelScale;
   attribute float ember;
   varying float depth,life,hot;
   void main(){
    vec3 v=position;
    float seed=fract(sin(dot(position,vec3(12.9898,78.233,4.81)))*43758.5453);
    v.x+=sin(time*.32+seed*6.283)*drift*2.;
    v.z+=cos(time*.24+seed*6.283)*drift*2.;
    v.y=mod(position.y+time*rise*(.65+seed),12.);
    hot=ember;
    float age=fract(time*.62+seed);
    if(ember>.5){v=position+vec3(.23*sin(age*4.+seed*6.),age*1.35,.16*cos(age*5.+seed*6.));}
    vec4 mv=modelViewMatrix*vec4(v,1.);
    depth=max(.01,-mv.z);
    life=smoothstep(0.,1.4,v.y)*(1.-smoothstep(10.2,12.,v.y));
    if(ember>.5)life=sin(age*3.14159);
    gl_PointSize=clamp(size*mix(1.,.72,ember)*pixelScale/depth,1.,9.);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform vec3 ink,haze;uniform float density,alpha;
   varying float depth,life,hot;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    float soft=1.-smoothstep(.15,1.,r);
    if(soft<.01)discard;
    float fog=exp(-density*density*depth*depth);
    gl_FragColor=vec4(mix(haze,mix(ink,vec3(1.,.43,.10),hot),fog),soft*life*fog*alpha);
    #include <colorspace_fragment>
   }`,
  transparent:true,depthWrite:false,blending:T.NormalBlending
 })
 const points=new T.Points(geometry,material)
 points.frustumCulled=false
 return points
}
export function updateAtmosphere(points,id,time,quality,corruption,pixelScale){
 const p=atmosphereProfile(id),u=points.material.uniforms,budget=particleBudget(quality)
 points.visible=budget>0
 points.geometry.setDrawRange(0,Math.min(budget,points.geometry.attributes.position.count))
 u.time.value=time
 u.pixelScale.value=pixelScale
 u.density.value=p[0]+corruption*.000068
}
