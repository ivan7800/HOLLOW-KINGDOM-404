import * as T from 'three'
import { TAU } from './math.js'
import { flameGeometry, bladeGeometry, axeGeometry } from './art-geometry.js'
import { rigProfile, attackPose } from './visual-style.js'
import { creatureProfile, signaturePose } from './creature-style.js'
import { creatureMeshNames,creatureGeometry,jointPose } from './creature-geometry.js'
export class Forms {
  constructor(materials) {
    this.mat = materials
    this.batches = {}
    this.geo = {
      box: new T.BoxGeometry(),
      plane: new T.PlaneGeometry(),
      rock: new T.DodecahedronGeometry(0.55, 0),
      gem: new T.OctahedronGeometry(0.6),
      post: new T.CylinderGeometry(0.5, 0.5, 1, 8),
      cone: new T.CylinderGeometry(0.015, 0.5, 1, 8),
      bowl: new T.CylinderGeometry(0.5, 0.23, 1, 8),
      ring: new T.TorusGeometry(0.48, 0.028, 5, 24),
      ball: new T.SphereGeometry(0.5, 9, 7),
      flame: flameGeometry(),
      blade: bladeGeometry(),
      axe: axeGeometry(),
      shield: new T.CylinderGeometry(.5,.5,1,24),
      ...Object.fromEntries(creatureMeshNames.map(n=>[n,creatureGeometry(n)])),
    }
  }
  group(parent, x = 0, y = 0, z = 0) {
    let g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  part(parent, shape, key, x, y, z, w, h, d, rz = 0, ry = 0, rx = 0) {
    const m = new T.Mesh(this.geo[shape], this.mat[key])
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, rz, 'YXZ')
    parent.add(m)
    return m
  }
  glow(p, key, x, y, z, size) {
    let s = new T.Sprite(this.mat[key])
    s.scale.setScalar(size)
    s.position.set(x, y, z)
    p.add(s)
    return s
  }
  bake(group, parent) {
    group.updateWorldMatrix(true, true)
    group.traverse((m) => {
      if (!m.isMesh) return
      let detail = Math.max(m.scale.x, m.scale.y, m.scale.z) < 2.2
      let key =
        m.geometry.id +
        '-' +
        m.material.id +
        '/' +
        Math.floor(m.matrixWorld.elements[12] / (detail ? 17 : 34)) +
        '/' +
        Math.floor(m.matrixWorld.elements[14] / (detail ? 17 : 34)) +
        '/' +
        Number(detail)
      let b = (this.batches[key] ??= { g: m.geometry, mat: m.material, detail, trans: [] })
      b.trans.push(m.matrixWorld.clone())
    })
    group.clear()
    for (let b of Object.values(this.batches)) {
      let mesh = new T.InstancedMesh(b.g, b.mat, b.trans.length)
      b.trans.forEach((a, i) => mesh.setMatrixAt(i, a))
      mesh.computeBoundingSphere()
      // Instances already contain world transforms. The static batch itself never moves.
      mesh.updateMatrix()
      mesh.matrixAutoUpdate=false
      mesh.userData.detail = b.detail
      parent.add(mesh)
    }
    this.batches = {}
  }
}
// Distinct silhouette accents reuse the existing geometry/material library.
// They are purely visual and do not alter hitboxes, attack reach or timing.
export function creatureSignature(f,chest,head,profile) {
  const [motif,mat,width,height]=profile
  const root=f.group(chest)
  const part=(kind,key,...args)=>f.part(root,kind,key,...args)
  switch(motif){
    case 'mask':
      part('rock',mat,0,.49,.30,.40,.48,.19)
      part('box','black',0,.52,.414,.32,.045,.045)
      break
    case 'spines':
      for(let j=0;j<5;j++)part('cone',mat,0,.30+j*.03,-.12-j*.11,.15,.44+j*.04,.17,0,0,-.55)
      break
    case 'bell':
      part('bowl',mat,0,-.16,.33,.52,.48,.42,Math.PI)
      part('gem','dark',0,-.43,.34,.12,.19,.12)
      break
    case 'shield':
      for(const s of [-1,1]) {
        part('shield',mat,s*.41,.11,.08,.51,.11,.61,0,0,Math.PI/2)
        part('gem','gold',s*.41,.11,.16,.13,.15,.12)
      }
      break
    case 'antennae':
      for(const s of [-1,1]){
        part('cone',mat,s*.21,.89,.06,.085,.73,.085,-s*.48)
        part('gem',mat,s*.38,1.18,.06,.12,.20,.12)
      }
      break
    case 'mane':
      for(let j=0;j<5;j++)part('cone',mat,0,.28-j*.09,-.30-j*.08,.42-j*.05,.48,.14,0,0,-.65)
      break
    case 'crown':
      for(let j=0;j<5;j++)part('cone',mat,(j-2)*.13,.77+(.2-Math.abs(j-2)*.07),-.06,.13,.32,.17,-(j-2)*.19)
      break
    case 'sails':
      for(const s of [-1,1]){
        part('gem',mat,s*.52,.24,-.26,.62,.94,.08,-s*.48)
        part('post','dark',s*.52,.24,-.32,.055,.92,.07,-s*.48)
      }
      break
    case 'roots':
      for(const s of [-1,1])for(let j=0;j<3;j++)
        part('cone',mat,s*(.29+j*.13),.18+j*.14,-.17-j*.07,.13,.56,.14,-s*(.55+j*.25))
      break
    case 'scroll':
      part('box',mat,0,-.10,.32,.50,.70,.07)
      for(const s of [-1,1])part('post','gold',0,-.10+s*.35,.34,.09,.58,.09,Math.PI/2)
      break
    case 'veil':
      part('box',mat,0,.13,-.31,.80,1.10,.06,.08)
      part('box',mat,0,.54,.31,.40,.63,.045)
      break
    case 'claws':
      for(const s of [-1,1])for(let j=0;j<3;j++)
        part('cone',mat,s*(.38+j*.09),-.28-j*.06,.31,.11,.48,.15,s*.70,0,Math.PI/2)
      break
    case 'drill':
      part('cone',mat,.47,.03,.43,.48,.77,.48,0,0,Math.PI/2)
      for(let j=0;j<3;j++)part('ring','dark',.47,.03,.24+j*.16,.49-j*.12,.49-j*.12,.7)
      break
    case 'pods':
      for(let j=0;j<5;j++){
        const a=j*TAU/5
        part('ball',mat,Math.sin(a)*.37,.05+Math.cos(a)*.31,-.27,.20,.30,.20)
      }
      break
  }
  root.scale.set(width,height,width)
  return root
}
export function figure(f, p, shape = 0, boss = false, statue = false, npc = false, variant = 0) {
  const root = f.group(p),
    body = f.group(root),
    skin = statue
      ? 'pale'
      : npc
        ? 'cloth'
        : ['hide', 'black', 'bone', 'slate', 'blood', 'cloth', 'wood', 'rust'][shape % 8],
    hard = statue ? 'stone' : boss ? 'gold' : npc ? 'bronze' : shape % 3 ? 'steel' : 'bone',
    trim = statue ? 'dark' : boss ? 'bone' : 'bronze',
    eye = statue ? 'dark' : npc ? 'light' : 'red'
  const animal = shape === 1 || shape === 5,
    fly = shape === 4 || shape === 7,
    hood = npc || shape === 2 || shape === 6
  let make = (parent, kind, key, ...rest) => f.part(parent, kind, key, ...rest)
  const remastered=!statue&&!npc
  const sculpt=(name,old)=>remastered?'creature-'+name:old
  let chest = f.group(body, 0, animal ? 0.73 : 1.22, 0)
  make(chest, sculpt('torso','bowl'), skin, 0, 0, 0, animal ? 0.68 : 0.63, 0.67, animal ? 1.1 : 0.37)
  make(chest, 'post', trim, 0, -0.24, 0, 0.42, 0.08, 0.38)
  if (!animal) {
    make(chest, 'cone', skin, 0, -0.59, 0, hood || boss ? 0.92 : 0.52, 1.01, 0.57)
    for (let j = 0; j < 4; j++)
      make(chest, 'box', trim, 0, 0.13 - j * 0.076, 0.198, 0.48 - j * 0.045, 0.028, 0.045)
    if (!statue) make(chest, 'gem', eye, 0, 0.1, 0.24, 0.13, 0.22, 0.09)
    if (hood || boss)
      make(chest, 'box', statue ? 'stone' : 'flag', 0, -0.31, -0.23, 0.74, 1.22, 0.09, 0, 0, 0.19)
  }
  let head = f.group(chest, 0, animal ? 0.13 : 0.54, animal ? 0.57 : 0.06)
  if (hood) make(head, sculpt('cowl','cone'), skin, 0, 0.07, -0.08, 0.68, 0.68, 0.66, 0, 0, -0.19)
  make(head, sculpt('skull','rock'), hood ? 'black' : hard, 0, 0, 0.03, 0.38, 0.51, 0.42)
  make(head, 'box', skin, 0, -0.03, 0.203, 0.36, 0.105, 0.08)
  make(head, 'cone', hard, 0, -0.17, 0.155, animal ? 0.25 : 0.12, 0.31, 0.15, Math.PI)
  if (animal) make(head, 'box', hard, 0, -0.14, 0.25, 0.27, 0.16, 0.37)
  const legs = [],
    arms = [],
    wings = [], knees=[], elbows=[]
  for (let sign of [-1, 1]) {
    make(head, 'gem', eye, sign * 0.084, -0.015, 0.25, 0.092, 0.052, 0.05)
    if (animal || boss || shape === 3 || shape === 6) {
      for (let j = 0; j < (boss ? 3 : 1); j++)
        make(
          head,
          'cone',
          hard,
          sign * (0.155 + j * 0.114),
          0.26 + j * 0.065,
          -j * 0.069,
          0.145,
          0.55 + (variant % 4) * 0.12,
          0.14,
          -sign * (0.22 + j * 0.18),
        )
    }
    let leg = f.group(chest, 0.15 * sign, -0.26, animal ? -0.29 : 0)
    legs.push(leg)
    make(leg, sculpt('limb','post'), skin, 0, -0.22, 0, 0.177, 0.46, 0.185, 0, 0, -0.14)
    const knee=remastered?f.group(leg,0,-.43,0):leg,ky=remastered?.43:0
    if(remastered)knees.push(knee)
    make(knee, sculpt('plate','bowl'), hard, 0, -0.65+ky, 0.026, 0.135, 0.46, 0.16, 0, 0, 0.12)
    make(knee, 'box', skin, 0, -0.868+ky, 0.08, 0.17, 0.12, 0.31)
    let arm = f.group(chest, (animal ? 0.25 : 0.363) * sign, 0.185, animal ? 0.36 : 0)
    arms.push(arm)
    make(arm, sculpt('plate','rock'), hard, 0, 0, 0, 0.31, 0.34, 0.37)
    make(arm, sculpt('limb','post'), skin, 0, -0.236, 0, 0.15, 0.44, 0.16, sign * 0.12)
    const elbow=remastered?f.group(arm,0,-.43,0):arm,ey=remastered?.43:0
    if(remastered)elbows.push(elbow)
    make(elbow, sculpt('plate','bowl'), hard, sign * 0.04, -0.593+ey, 0.089, 0.165, 0.418, 0.18, 0, 0, -0.43)
    make(elbow, 'rock', trim, sign * 0.04, -0.82+ey, 0.18, 0.16, 0.22, 0.2)
    if (fly || shape === 5 || (boss && variant % 3 === 2)) {
      let wing = f.group(chest, 0.23 * sign, 0.24, -0.155)
      wings.push(wing)
      for (let j = 0; j < 6; j++)
        make(
          wing,
          'gem',
          j % 2 ? skin : hard,
          sign * (0.2 + j * 0.095),
          0.4 - j * 0.092,
          -0.08 * j,
          0.24,
          1.31 - j * 0.07,
          0.1,
          -sign * (0.3 + j * 0.14),
        )
    }
    if (!animal && !fly && !npc && sign === 1) {
      make(
        elbow,
        'post',
        trim,
        0.04,
        -0.77+ey,
        0.29,
        0.066,
        boss || shape === 3 ? 1.75 : 0.93,
        0.066,
        0,
        0,
        0.42,
      )
      make(elbow, 'gem', hard, 0.04, -0.23+ey, 0.53, 0.21, 0.91, 0.11, 0, 0, 0.42)
    } else if (shape === 3 && sign === -1) {
      make(elbow, 'post', hard, 0, -0.58+ey, 0.33, 0.72, 0.1, 0.92, 0, 0, 1.57)
      make(elbow, 'ring', trim, 0, -0.58+ey, 0.391, 0.53, 0.66, 0.5)
    }
  }
  if (boss || statue || npc) {
    make(head, 'ring', hard, 0, 0.15, -0.32, boss ? 1.43 : 0.98, boss ? 1.43 : 0.98, 1)
    for (let i = 0; i < 9; i++) {
      let a = (i - 4) * 0.35
      make(
        head,
        'gem',
        trim,
        0.56 * Math.sin(a),
        0.15 + 0.56 * Math.cos(a),
        -0.32,
        0.06,
        0.33,
        0.078,
        -a,
      )
    }
  }
  const rig = rigProfile(shape)
  if (!npc && !statue) {
    // Scale rigid mesh children, not the skeleton: preserve joint positions.
    for(const child of chest.children) if(child.isMesh) child.scale.multiply(new T.Vector3(...rig.chest))
    for(const child of head.children) if(child.isMesh) child.scale.multiply(new T.Vector3(...rig.head))
    if (shape === 1 || shape === 5) {
      // Rear haunch and forward jaw, same reach and collision as before.
      make(chest,'rock',skin,0,-.05,-.36,.57,.44,.60)
      make(head,'cone',hard,0,-.12,.39,.22,.37,.25,Math.PI,0,Math.PI/2)
      for(const arm of arms) arm.position.z += .14
    } else if (shape === 3) {
      for(const arm of arms) make(arm,'rock',hard,0,.08,0,.45,.29,.45)
    } else if (shape === 2 || shape === 6) {
      make(chest,'ring',trim,0,.10,.26,.38,.48,.42)
      make(head,'gem',hard,0,.35,-.06,.16,.28,.16)
    } else if (shape === 4 || shape === 7) {
      for(const wing of wings) wing.scale.set(shape===4?1.30:.76,shape===4?.9:1.22,1)
      make(chest,'gem',eye,0,-.13,.24,.16,.34,.12)
    } else {
      make(chest,'box',trim,0,-.19,.24,.30,.09,.06)
    }
  }
  const identity=(!npc&&!statue)?creatureProfile(variant,boss):null
  const signature=identity?creatureSignature(f,chest,head,identity):null
  if (boss) body.scale.setScalar(1.68 + (variant % 3) * 0.12)
  if (animal) {
    legs.forEach((m) => (m.scale.y = 0.55))
  }
  return { root, body, chest, head, arms, legs, wings, knees, elbows, animal, fly, rig, identity, signature }
}
export function animate(m, e, t) {
  const moving = ['patrol','pursue','search'].includes(e.state)
  const rig = m.rig || rigProfile(e.shape)
  const {wind,recover,progress,settle,cast,lunge,sweep}=attackPose(e)
  const dying=e.hp<=0
  const phase=t*rig.gait*(m.identity?.[4]??1)+e.id, bob=Math.sin(phase)
  const prep=wind ? .30+.70*Math.sin(progress*Math.PI/2) : 0
  m.root.rotation.y=Math.PI-e.yaw
  m.body.position.y=(m.fly?.42+Math.sin(t*3)*.12:0)+(moving?.055*Math.abs(bob):.02*Math.sin(t*3))
  m.body.rotation.x=dying?-(1.25-e.dying)*1.3:wind?(lunge?.28:-.24)*prep:recover?(lunge?-.30:.41)*settle:e.hit>0?-.35:e.stun>0?.5:0
  m.chest.rotation.y=wind?(sweep?.65:.30)*prep:recover?-(sweep?.75:.43)*settle:bob*.07
  m.arms.forEach((a,i)=>{
    const sign=i===0?1:-1
    a.rotation.x=wind?-(cast?1.38:rig.wind)*prep:recover?-(cast?.56:.94)*settle:Math.sin(phase)*sign*(moving?rig.stride:.035)
    a.rotation.z=sign*(wind?-(cast?.94:lunge?.28:.61)*prep:-rig.rest)
    m.legs[i].rotation.x=moving?-bob*sign*rig.stride:wind&&lunge?.24*prep:0
    const joints=jointPose({moving,phase,sign,wind,recover,prep,settle,cast,lunge,animal:m.animal,fly:m.fly,dying})
    if(m.knees?.[i])m.knees[i].rotation.x=joints.knee
    if(m.elbows?.[i])m.elbows[i].rotation.x=-joints.elbow
    if(m.wings[i])m.wings[i].rotation.y=sign*Math.sin(t*(e.shape===4?9:5.5))*(wind?.85:.59)
  })
  m.head.rotation.z=Math.sin(phase*.36)*.1
  if(m.signature){
    const pose=signaturePose(m.identity,t,e.phase,dying)
    m.signature.scale.set(m.identity[2]*pose.scale,m.identity[3]*pose.scale,m.identity[2]*pose.scale)
    m.signature.rotation.z=pose.tilt
  }
  m.glow.visible = wind || e.hit > 0
  m.glow.scale.setScalar(wind ? 2 + Math.sin(t * 22) * 0.39 : 1.15)
  m.root.visible = !dying || e.dying > 0
}
export function handModel(f, p, style) {
  let weapon = f.group(p),
    shield = f.group(p)
  let a = (type, key, ...vals) => f.part(weapon, type, key, ...vals)
  // Ringed gauntlet and segmented hilt.
  a('post', 'wood', 0, -0.055, 0, 0.046, 0.32, 0.046)
  for (let i = 0; i < 7; i++) a('post', 'bronze', 0, -0.16 + i * 0.038, 0, 0.051, 0.009, 0.051)
  a('rock', 'slate', 0, -0.073, 0.018, 0.108, 0.14, 0.12)
  for (let i = 0; i < 4; i++)
    a('box', 'steel', -0.024, -0.022 - i * 0.027, -0.019, 0.085, 0.023, 0.049, 0.05)
  a('bowl', 'slate', 0.023, -0.204, 0.081, 0.171, 0.213, 0.184, 0, 0, -0.77)
  if (style === 2) {
    for (let s of [-1, 1]) {
      a('box', 'wood', 0, s * 0.222, -0.028, 0.047, 0.49, 0.029, 0, 0, s * 0.32)
      a('box', 'gold', 0, s * 0.51, 0.079, 0.027, 0.15, 0.028, 0, 0, s * 0.48)
    }
    a('box', 'bone', 0, 0, 0.119, 0.003, 1.12, 0.003)
    a('post', 'wood', -0.044, 0.065, -0.334, 0.011, 1, 0.011, 0, 0, 1.57)
  } else {
    let axe = style === 1,
      staff = style === 3,
      blade = style === 4 ? 0.48 : 0.95
    a('box', 'gold', 0, 0.05, 0, 0.3, 0.034, 0.045)
    for (let s of [-1, 1]) a('gem', 'bronze', s * 0.154, 0.08, 0, 0.045, 0.149, 0.048, -s * 0.54)
    a('ring', 'gold', 0, 0.07, 0.023, 0.099, 0.099, 0.081)
    a('gem', 'light', 0, 0.073, 0.026, 0.046, 0.059, 0.039)
    if (axe || staff) {
      a('post', 'wood', 0, 0.45, 0, 0.049, 0.81, 0.05)
      for (let i = 0; i < 3; i++) a('post', 'gold', 0, 0.67 + 0.063 * i, 0, 0.061, 0.031, 0.064)
      if (axe) a('axe', 'steel', .12, .76, 0, .35, .37, .16)
      else a('gem', 'light', 0, .76, 0, .128, .35, .127)
      a('ring', 'gold', 0, 0.76, 0, 0.244, 0.294, 0.26)
    } else {
      a('blade', 'steel', 0, .06, 0, style === 4 ? .065 : .078, blade, .026)
      a('box', 'slate', 0, .06 + blade*.39, .012, .012, blade*.59, .003)
      for (let i = 0; i < 6; i++) a('gem', 'gold', 0, 0.16 + i * 0.034, 0.014, 0.012, 0.024, 0.007)
    }
  }
  f.part(shield, 'shield', 'wood', 0, 0, 0, 0.67, 0.047, 0.67, 0, 0, 1.57)
  for (let r of [0.65, 0.59, 0.35]) f.part(shield, 'ring', 'gold', 0, 0, 0.026, r, r, 0.42)
  for (let j = 0; j < 12; j++)
    f.part(
      shield,
      'gem',
      'bronze',
      Math.sin(j * 0.524) * 0.239,
      Math.cos(j * 0.524) * 0.239,
      0.035,
      0.041,
      0.135,
      0.032,
      -j * 0.524,
    )
  f.part(shield, 'rock', 'steel', 0, 0, 0.04, 0.224, 0.224, 0.144)
  return { weapon, shield }
}
