import * as T from 'three'
import { TAU, dist, clamp, random } from './math.js'
import { height, cell } from './physics.js'
import { palette, applyPaletteQuality } from './materials.js'
import { ascensionProfile, lampPower } from './ascension-art.js'
import { Forms, figure, animate, handModel } from './models.js'
import { architecture, skyDome } from './env.js'
import { items } from '../data/items.js'
import { AdaptiveResolution, renderRatio, distanceSquared, nearestLamps } from './performance.js'
import { sceneProfile } from './visual-style.js'
import { omenOpacity } from './omens.js'
import { abyssTier } from './abyss.js'
import { attackMotion,impactVertices,contactPose } from './steel.js'
function prop(f, scene, o, w) {
  let k = o.kind,
    p = f.group(scene, o.x, o.y, o.z),
    v = o.val
  let a = (...args) => f.part(p, ...args),
    box = (...args) => a('box', ...args),
    glow = (key, y, r) => f.glow(p, key, 0, y, 0, r)
  if (k === 'link') {
    p.rotation.y = Math.PI / 2
    box('black', 0, 1.65, 0, 1.94, 3.29, 0.32)
    a('ring', 'gold', 0, 1.67, 0.2, 1.72, 2.86, 0.74)
    a('ring', 'violet', 0, 1.67, 0.19, 1.5, 2.67, 0.58)
    a('gem', 'violet', 0, 1.6, 0.24, 0.37, 1.57, 0.12)
    glow('aura', 1.58, 2)
  } else if (k === 'npc') {
    let m = figure(f, p, 2, false, false, true, v)
    m.root.scale.setScalar(1.12)
    p.userData.npc = m
    a('gem', 'fire', 0, 2.8, 0, 0.118, 0.32, 0.118)
  } else if (['gate', 'next', 'back', 'mist', 'veil'].includes(k)) {
    p.rotation.y = k === 'mist' || k === 'veil' ? 1.57 : k === 'back' ? Math.PI : 0
    if (k === 'mist' || k === 'veil') {
      box(k === 'veil' ? 'dark' : 'stone', 0, 2.6, 0, 2.65, 5.2, 0.53)
      a('ring', k === 'veil' ? 'violet' : 'bronze', 0, 1.55, 0.29, 1.1, 1.1, 0.5)
    } else {
      box('black', 0, 2.57, 0, 2.72, 5.14, 0.34)
      for (let s of [-1, 1]) {
        box('flag', s * 0.63, 2.2, 0.17, 1.12, 4.25, 0.04)
        box('gold', s * 1.27, 2.4, 0.23, 0.09, 4.8, 0.111)
        for (let j = 0; j < 4; j++) box('bronze', s * 0.8, 0.37 + j * 1.16, 0.235, 1.02, 0.09, 0.14)
      }
      for (let r of [1.25, 1.61, 2.1])
        a('ring', r === 1.61 ? 'light' : 'gold', 0, 2.45, 0.27, r, r, 0.87)
      a('gem', 'gold', 0, 2.42, 0.38, 0.39, 3.76, 0.28)
      a('gem', 'light', 0, 2.42, 0.49, 0.22, 0.74, 0.23)
      glow('aura', 2.4, 3)
    }
  } else if (k === 'chest') {
    box('wood', 0, 0.34, 0, 1.42, 0.68, 0.82)
    box('rust', 0, 0.708, 0, 1.36, 0.21, 0.8)
    for (let x of [-0.56, 0, 0.56]) box('bronze', x, 0.47, 0, 0.114, 0.82, 0.87)
    box('gold', 0, 0.54, 0.44, 0.21, 0.29, 0.078)
    a('gem', 'fire', 0, 1.24, 0, 0.1, 0.22, 0.1)
    glow('halo', 1.18, 1.42)
  } else if (k === 'secretDoor') {
    p.rotation.y=o.axis==='x'?Math.PI/2:0
    box('dark',0,3.2,0,2.60,6.4,.48)
    a('ring','bronze',0,1.85,.27,1.48,1.48,.65)
    a('ring','violet',0,1.85,-.27,1.48,1.48,.65)
    a('gem','violet',0,1.85,.29,.26,.65,.16)
    a('gem','violet',0,1.85,-.29,.26,.65,.16)
  } else if (k === 'relic') {
    a('post','pale',0,.35,0,1.05,.70,1.05)
    a('bowl','bronze',0,.82,0,.92,.35,.92)
    a('gem','violet',0,1.37,0,.54,.88,.54)
    a('ring','gold',0,1.37,0,1.1,1.1,.6)
    glow('aura',1.38,2.3)
  } else if (k === 'rite') {
    a('post','dark',0,.26,0,.94,.52,.94)
    a('post','pale',0,.70,0,.52,.92,.52)
    a('ring','gold',0,1.34,0,.91,.91,.48)
    a('gem','violet',0,1.35,0,.30,.62,.30)
    a('ring','bronze',0,.06,0,1.50,1.50,.52,0,0,1.57)
    glow('aura',1.34,1.75)
  } else if (k === 'trap') {
    a('ring', 'red', 0, 0.048, 0, 1.68, 1.68, 0.84, 0, 0, 1.57)
    for (let i = 0; i < 7; i++)
      a('cone', 'steel', 0.44 * Math.cos(i), 0.21, 0.44 * Math.sin(i), 0.18, 0.48, 0.18)
  } else if (k === 'lift') {
    a('post', 'wood', 0, 0.06, 0, 2.46, 0.16, 2.46)
    a('ring', 'gold', 0, 0.148, 0, 2, 2, 0.5, 0, 0, 1.57)
    for (let x of [-1, 1]) {
      box('bronze', x, 3.4, 0, 0.085, 7, 0.09)
      a('gem', 'light', x, 1.5, 0, 0.19, 0.37, 0.19)
    }
  } else if (k === 'cache' || k === 'key') {
    let c = k === 'key' ? 'fire' : 'light'
    a('gem', c, 0, 0.69, 0, 0.2, 0.59, 0.18)
    a('ring', 'gold', 0, 0.97, 0, 0.24, 0.24, 0.21)
    glow(k === 'key' ? 'halo' : 'aura', 0.74, 1.32)
  } else {
    a('post', 'stone', 0, 0.52, 0, 0.65, 1, 0.65)
    a('post', 'pale', 0, 0.14, 0, 1.08, 0.28, 1.08)
    a('bowl', 'bronze', 0, 1, 0, 0.91, 0.26, 0.91)
    if (['tablet', 'hint'].includes(k)) {
      box('pale', 0, 1.38, 0, 1.12, 0.86, 0.21, 0, 0, -0.49)
      for (let j = 0; j < 5; j++)
        box('gold', 0, 1.57 - j * 0.11, 0.04 + j * 0.058, 0.79 - j * 0.045, 0.033, 0.04)
    } else if (k === 'lever') {
      a('post', 'gold', 0, 1.42, 0, 0.125, 0.9, 0.118, 0.53)
      a('rock', 'fire', -0.22, 1.8, 0, 0.21, 0.21, 0.21)
    } else {
      let m = k === 'altar' ? 'hot' : k === 'stone' ? 'violet' : k === 'rune' ? 'fire' : 'light'
      if (k === 'rune')
        for (let i = 0; i < v; i++)
          a('gem', 'fire', (i - (v - 1) / 2) * 0.24, 1.69, 0, 0.16, 0.62, 0.14)
      else a('gem', m, 0, 1.68, 0, 0.41, 0.91, 0.41)
      a('ring', 'gold', 0, 1.68, 0, 1.24, 1.24, 0.84)
      glow(k === 'altar' || k === 'rune' ? 'halo' : 'aura', 1.7, 2.5)
      if (k === 'altar')
        for (let j = 0; j < 7; j++) {
          let x = Math.cos(j * 2) * 0.61,
            z = Math.sin(j * 2) * 0.61
          a('post', 'bone', x, 0.4, z, 0.15, 0.7, 0.15)
          a('gem', 'hot', x, 0.82, z, 0.09, 0.23, 0.09)
        }
    }
  }
  a('plane', 'ao', 0, 0.034, 0, 1.95, 1.95, 1, 0, 0, -1.57)
  return p
}
// Deduplicate shared palette/geometry across world and hands; sprite geometry
// belongs to Three.js globally and must not be disposed on a region transition.
export function disposeRegion(roots, forms) {
  const used = new Set()
  const material = (m) => {
    if (!m) return
    if (Array.isArray(m)) { m.forEach(material); return }
    used.add(m)
    for (const texture of [m.map,m.bumpMap,m.normalMap,m.roughnessMap,m.specularMap]) if (texture) used.add(texture)
  }
  for (const root of roots) root?.traverse(m => {
    if (m.isInstancedMesh) m.dispose()
    if (m.geometry && !m.isSprite) used.add(m.geometry)
    material(m.material)
  })
  for (const geo of Object.values(forms?.geo || {})) used.add(geo)
  for (const mat of Object.values(forms?.mat || {})) material(mat)
  for (const [,base,detailed] of forms?.mat?.reliefPairs || []) { material(base); material(detailed) }
  for (const resource of used) resource.dispose()
}
export class Renderer {
  constructor(canvas, cfg) {
    this.cfg = cfg
    this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: false,
      powerPreference: 'high-performance',
      antialias: false,
    })
    this.renderer.autoClear = false
    this.renderer.info.autoReset = false
    this.canvas = canvas
    this.camera = new T.PerspectiveCamera(71, 1, 0.046, 190)
    this.hcam = new T.PerspectiveCamera(65, 1, 0.01, 6)
    this.frames = 0
    this.adaptive = new AdaptiveResolution()
    this.lastDraw = 0
    this.resize()
  }
  resize() {
    let c = this.cfg,
      m = c.quality
    this.adaptive.reset()
    this.lastDraw = 0
    this.applyResolution()
    for (let cam of [this.camera, this.hcam]) {
      cam.aspect = innerWidth / innerHeight
      if (cam === this.camera) cam.fov = c.fov
      cam.updateProjectionMatrix()
    }
    this.canvas.style.imageRendering = m === 0 ? 'pixelated' : 'auto'
    this.canvas.style.filter =
      'brightness(' +
      c.brightness +
      '%) ' +
      [
        'contrast(1.2) saturate(.77)',
        'contrast(1.06)',
        'saturate(.9) contrast(1.12)',
        'none',
        'contrast(1.02)',
      ][m].replace('none', '')
  }
  applyResolution() {
    const c = this.cfg
    const ratio = renderRatio(devicePixelRatio, innerWidth, c.quality, c.scale, c.adaptive ? this.adaptive.factor : 1)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(innerWidth, innerHeight, false)
  }
  load(g) {
    disposeRegion([this.scene, this.hands], this.f)
    this.lastDraw = 0
    this.adaptive.reset()
    if (this.cfg.adaptive) this.applyResolution()
    this.lampOrigin = null
    let w = (this.w = g.w),
      sc = (this.scene = new T.Scene()),
      f = (this.f = new Forms(palette(w)))
    this.sceneStyle = sceneProfile(w.theme)
    this.ascensionStyle = ascensionProfile(w.theme)
    sc.fog = new T.FogExp2(w.sky, 0.028)
    this.sky = skyDome(sc, w)
    sc.add(
      new T.HemisphereLight(
        this.sceneStyle[3],
        this.ascensionStyle[3],
        (['mine', 'crypts', 'heart'].includes(w.theme) ? 0.93 : 1.39) * this.ascensionStyle[0],
      ),
    )
    let sun = new T.DirectionalLight(
      this.sceneStyle[2],
      [1.72, 0.74, 1.23, 1.59, 1.66, 0.85, 1.19, 1.07, 1.22, 1.13, 2.1, 0.95][w.id] * this.ascensionStyle[1],
    )
    sun.position.set(8, 14, -7)
    sc.add(sun)
    this.lights = Array.from({ length: 4 }, () => {
      let a = new T.PointLight(0xff9032, 19, 8, 1.72)
      sc.add(a)
      return a
    })
    this.env = architecture(f, sc, w)
    this.objects = w.objects.map((o) => prop(f, sc, o, w))
    this.omenRoot = f.group(sc)
    this.omenRoot.visible=false
    this.omenMaterial = new T.MeshBasicMaterial({color:0xb7d8e6,transparent:true,opacity:0,depthWrite:false})
    this.omenFigures=[]
    for(let i=0;i<3;i++){
      const ghost=f.group(this.omenRoot)
      for(const [shape,y,sx,sy,sz] of [['cone',.8,.66,1.6,.47],['rock',1.72,.38,.48,.38],['ring',1.82,.63,.63,.45]]){
        const m=new T.Mesh(f.geo[shape],this.omenMaterial)
        m.position.y=y;m.scale.set(sx,sy,sz);ghost.add(m)
      }
      this.omenFigures.push(ghost)
    }
    this.omenEye=new T.Mesh(f.geo.gem,this.omenMaterial)
    this.omenRoot.add(this.omenEye)
    this.omenEye.position.y=1.6
    this.omenEye.scale.set(.75,.38,.2)
    this.omenFracture=f.group(this.omenRoot,0,1.7,0)
    for(let i=0;i<3;i++){
      const m=new T.Mesh(f.geo.ring,this.omenMaterial)
      m.scale.set(1.05+i*.38,1.6+i*.24,1)
      m.rotation.z=(i-1)*.34
      this.omenFracture.add(m)
    }
    this.omenFracture.visible=false
    const impactGeo=new T.BufferGeometry()
    impactGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(144),3).setUsage(T.DynamicDrawUsage))
    impactGeo.setAttribute('color',new T.BufferAttribute(new Float32Array(144),3).setUsage(T.DynamicDrawUsage))
    impactGeo.setDrawRange(0,0)
    this.impactCloud=new T.Points(impactGeo,new T.PointsMaterial({size:.075,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}))
    this.impactCloud.frustumCulled=false
    this.impactCloud.visible=false
    sc.add(this.impactCloud)
    this.actors = new Map()
    this.balls = []
    this.hands = new T.Scene()
    this.hands.add(new T.HemisphereLight(0xffedcd, 0x738896, 1.8))
    let hl = new T.DirectionalLight(0xffffff, 2.28)
    hl.position.set(-2, 4, 2)
    this.hands.add(hl)
    this.hand = null
    this.style = -1
    this.handRoot = f.group(this.hands)
    this.eye = height(g.s.z)
    let rng = random(700),
      points = []
    for (let i = 0; i < 2300; i++) points.push(rng() * 110 - 55, rng() * 12, rng() * 100 - 78)
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    this.dust = new T.Points(
      geo,
      new T.PointsMaterial({
        color: 0xffdb98,
        size: 0.052,
        opacity: 0.7,
        transparent: true,
        depthWrite: false,
      }),
    )
    sc.add(this.dust)
    let water = new T.Mesh(
      new T.PlaneGeometry(230, 230),
      new T.ShaderMaterial({
        uniforms: { time: { value: 0 }, tint: { value: new T.Color(w.sky) } },
        vertexShader:
          'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}',
        fragmentShader: `varying vec3 pos; uniform float time; uniform vec3 tint;void main(){vec3 r=normalize(pos-cameraPosition);float k=sin(pos.z*13.+sin(pos.x*3.+time)+time)*sin(pos.x*4.+time*.63);float a=abs(r.x-.19+k*.13);vec3 c=mix(tint*.18,tint,.24+k*.21)+vec3(1.,.73,.43)*.02/(a+.016);gl_FragColor=vec4(mix(c,tint,smoothstep(8.,54.,distance(pos,cameraPosition))),1.);
 #include <colorspace_fragment>
 }`,
      }),
    )
    water.rotation.x = -Math.PI / 2
    water.position.set(0, w.hazard === 'water' ? 1.382 : w.hazard === 'tide' ? 1.02 : -1.9, -30)
    sc.add(water)
    this.water = water
  }
  draw(g, t, dt) {
    if (g.w !== this.w) this.load(g)
    const p = g.s,
      sc = this.scene,
      f = this.f,
      cfg = this.cfg,
      env = this.env,
      w = g.w,
      cam = this.camera
    applyPaletteQuality(f.mat,[sc,this.hands],cfg.quality)
    let x = p.x,
      z = p.z,
      y = height(z),
      ride = g.ride
    if (ride) {
      let a = 0.5 - 0.5 * Math.cos(Math.PI * ride.t)
      x += (ride.to.x - x) * a
      z += (ride.to.z - z) * a
      y = height(z) + Math.sin(ride.t * Math.PI) * 6
    }
    this.eye += (y - this.eye) * (1 - Math.exp(-dt * 18))
    let bob = g.moving ? (Math.sin(g.walked * 3.4) * cfg.bob) / 100 : 0
    cam.position.set(x, this.eye + 1.63 + bob * 0.047 - g.dodge * 0.36, z)
    cam.rotation.set(p.pitch, -p.yaw, bob * 0.012, 'YXZ')
    this.sky.position.copy(cam.position)
    this.dust.position.y = Math.sin(t * 0.42)
    this.dust.position.x = Math.sin(t * 0.26) * 2
    const low = cfg.quality === 4 || cfg.quality === 0
    this.dust.visible = cfg.quality !== 4
    this.dust.geometry.setDrawRange(0, low ? 500 : cfg.quality === 1 ? 1100 : 2300)
    this.sky.material.uniforms.lowPower.value = low ? 1 : 0
    this.water.material.uniforms.time.value = t
    this.water.visible = cfg.quality !== 4 || w.hazard === 'water' || w.hazard === 'tide'
    const abyss=abyssTier(p.corruption)
    // Stable tint, not a strobe or involuntary camera displacement.
    sc.fog.color.setHex(w.sky).lerp(this.abyssTint??=new T.Color(0x41304d),abyss.tint)
    sc.fog.density =
      (cfg.quality === 4 ? 0.014 : 0) +
      [0.03, 0.053, 0.046, 0.034, 0.033, 0.061, 0.043, 0.046, 0.042, 0.041, 0.029, 0.051][w.id] +
      p.corruption * 0.000068
    env.bridge.visible = g.r.bridge
    for (let chunk of sc.children)
      if (chunk.isInstancedMesh) {
        let pos = chunk.boundingSphere.center
        chunk.visible =
          dist(p, pos) <
          (chunk.userData.detail ? (cfg.quality === 4 ? 14 : 34) : cfg.quality === 4 ? 37 : 68) +
            chunk.boundingSphere.radius
      }
    for (let a of env.flames) {
      a.p.visible = distanceSquared(a.p.position, p) < (low ? 23 : 32) ** 2
      if (!a.p.visible) continue
      a.p.scale.y =
        a.size *
        (1 + 0.13 * Math.sin(t * 14 + a.p.position.x) + 0.13 * Math.sin(t * 8 + a.p.position.z))
      a.halo.scale.setScalar(3.1 + 0.4 * Math.sin(t * 11 + a.p.position.z))
      a.outer.rotation.z = .12 * Math.sin(t*7+a.p.position.x)
      a.outer.rotation.y = t*.35+a.p.position.z
      a.inner.rotation.z = .09*Math.sin(t*12+a.p.position.z)
    }
    if (!this.lampOrigin || distanceSquared(this.lampOrigin,p) > .25) {
      this.nearest = nearestLamps(env.lamps,p)
      this.lampOrigin = {x:p.x,z:p.z}
    }
    this.lights.forEach((l, i) => {
      const o = i === 3 ? cam.position : this.nearest[i]
      l.visible = !!o && (cfg.quality !== 4 || i === 0 || i === 3)
      if (!l.visible) return
      l.position.set(o.x, o.y, o.z)
      l.intensity = i === 3 ? 3 : lampPower(w.theme,t,i)
      l.color.setHex(i === 3 ? w.glow : this.sceneStyle[4])
      if (i === 3) l.position.copy(cam.position)
    })
    for (let o of w.objects) {
      let m = this.objects[o.id]
      m.visible = !g.spent(o) && dist(p, o) < 41
      if (!m.visible) continue
      if (o.kind === 'cache') {
        m.visible = g.echo > 0 || dist(p, o) < (o.val === 4 ? 3.1 : 7) + p.attrs[6] * 1.25 + abyss.cache
        m.rotation.y = t
        m.position.y = o.y + 0.11 * Math.sin(t * 2)
      }
      if (o.kind === 'npc') {
        m.rotation.y = Math.atan2(p.x - o.x, p.z - o.z)
        m.userData.npc.head.rotation.x = Math.sin(t) * 0.13
      }
      if (o.kind === 'lift') {
        m.position.set(o.x, o.y, o.z)
        if (ride && o === ride.to) m.position.set(x, y, z)
      }
      if (o.kind === 'rune') m.rotation.y = t * 0.8
      if(o.kind==='rite') {
        m.rotation.y=t*.27
        m.children[3].material=f.mat[g.r.rite===2?'light':'violet']
      }
    }
    for (let e of g.mobs) {
      let m = this.actors.get(e)
      if (distanceSquared(e,p) > (cfg.quality === 4 ? 17 : 27) ** 2) {
        if (m) m.root.visible = false
        continue
      }
      if (!m) {
        m = figure(f, sc, e.shape, !!e.boss, false, false, e.n)
        m.glow = f.glow(m.root, 'wrath', 0, e.boss ? 2.9 : 1.63, 0, 2)
        f.part(m.root, 'plane', 'ao', 0, 0.035, 0, e.boss ? 4 : 2, e.boss ? 4 : 2, 1, 0, 0, -1.57)
        this.actors.set(e, m)
      }
      m.root.position.set(e.x, height(e.z), e.z)
      animate(m, e, t)
    }
    const shotCount = g.bolts.length + g.fields.length
    for (let i = 0; i < Math.max(shotCount, this.balls.length); i++) {
      let b = i < g.bolts.length ? g.bolts[i] : g.fields[i - g.bolts.length],
        m = this.balls[i]
      if (!m) {
        m = f.group(sc)
        f.part(m, 'gem', 'light', 0, 0, 0, 0.27, 0.27, 0.41)
        f.glow(m, 'halo', 0, 0, 0, 1.54)
        this.balls.push(m)
      }
      m.visible = !!b
      if (b) {
        m.position.set(b.x, b.y ?? height(b.z) + 0.07, b.z)
        m.scale.set(1, b.r ? 0.03 : 1, 1)
        if (b.r) m.scale.set((2 * b.r) / 0.27, 0.03, (2 * b.r) / 0.41)
        m.children[0].material = f.mat[b.own ? 'light' : 'red']
        m.rotation.y = t * 6
      }
    }
    const cloud=this.impactCloud,ig=cloud.geometry
    cloud.visible=!!g.impacts?.length
    if(cloud.visible){
      const n=impactVertices(g.impacts,ig.attributes.position.array,ig.attributes.color.array,height,cfg.quality===4?4:8)
      ig.setDrawRange(0,n)
      ig.attributes.position.needsUpdate=true
      ig.attributes.color.needsUpdate=true
    }
    const omen=g.omen?.active
    this.omenRoot.visible=!!omen&&omen.kind!=='echo'&&omen.kind!=='bell'
    if(this.omenRoot.visible){
      this.omenRoot.position.set(omen.x,height(omen.z),omen.z)
      this.omenRoot.rotation.y=Math.atan2(p.x-omen.x,p.z-omen.z)
      this.omenMaterial.opacity=omenOpacity(omen)*.57
      this.omenMaterial.color.setHex(omen.kind==='eye'?0xef9fa6:omen.kind==='mirror'?0xc2b1ff:0xb7d8e6)
      this.omenFracture.visible=omen.kind==='fracture'
      this.omenFracture.rotation.z=.08*Math.sin(t*.8)
      if(this.omenFracture.visible){
        this.omenMaterial.color.setHex(omen.claimed?0xc2dfc8:0xc2a2eb)
      }
      this.omenEye.visible=omen.kind==='eye'
      this.omenEye.rotation.y=t*.65
      for(const [i,ghost] of this.omenFigures.entries()){
        ghost.visible=omen.kind!=='eye'&&omen.kind!=='fracture'&&(i===0||omen.kind==='procession')
        ghost.position.set(i===0?0:(i===1?-.82:.82),.12*Math.sin(t*1.7+i),i===0?0:.45)
        ghost.rotation.y=omen.kind==='mirror'?Math.PI:0
      }
    }
    let style = items[g.attack?.weapon || p.gear[0]].style
    if (style !== this.style) {
      this.handRoot.clear()
      this.hand = handModel(f, this.handRoot, style)
      this.style = style
    }
    let { weapon, shield } = this.hand,
      hit = g.attack,
      pose = attackMotion(hit,style),
      contact = contactPose(g.contactFx),
      sw = pose.swing,
      heavy = hit?.mode === 'heavy',
      wide = clamp(cam.aspect / 1.6, 0.52, 1.4)
    weapon.position.set(
      (0.52 - sw * 0.55) * wide,
      -0.415 + bob * 0.018 + sw * 0.17 - g.charge * 0.045,
      -0.68 - sw * 0.15 + contact.recoil*.065,
    )
    weapon.rotation.set(
      -0.81 - sw * 0.63 + pose.wind * .68 + g.charge * 0.55 + contact.recoil*.13,
      -0.18,
      style === 2 ? -0.21 + pose.wind*.12 : -0.22 + sw * (heavy ? 1.12 : .92) - pose.wind*.45 - g.charge * 0.43,
      'ZXY',
    )
    shield.position.set(
      (g.block ? -0.28 : -0.57) * wide,
      (g.block ? -0.21 : -0.51) - bob * 0.012,
      -0.64 + contact.shield*.055,
    )
    shield.rotation.set(-0.24+contact.shield*.12, 0.52, 0)
    this.renderer.info.reset()
    this.renderer.clear()
    this.renderer.render(sc, cam)
    this.renderer.clearDepth()
    this.renderer.render(this.hands, this.hcam)
    this.frames++
    const now = performance.now()
    if (cfg.adaptive && this.lastDraw && !document.hidden) {
      const interval = now - this.lastDraw
      if (interval > 10000) {
        // Ignore very long interruptions; play() resets timing on resume.
        this.adaptive.elapsed = this.adaptive.frames = this.adaptive.good = 0
      } else if (this.adaptive.observe(interval,cfg.targetFps)) this.applyResolution()
    }
    this.lastDraw = now
  }
}
