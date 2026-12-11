import { district } from './landmarks.js'
import { annexLandmark } from './annex-art.js'
import { planDressing,edgeKey,dressEdge,supportAnnex } from './world-dressing.js'
import * as T from 'three'
import { random, TAU } from './math.js'
import { U, cell, height } from './physics.js'
import { figure } from './models.js'
import { archHeight } from './visual-style.js'
import { architectureProfile,archSection,towerProfile,regionalSeal } from './regional-architecture.js'
export function architecture(f, scene, w) {
  const seed = random(1301 + w.id),
    root = new T.Group(),
    flames = [],
    bridge = new T.Group(),
    lamps = []
  const dressing=planDressing(w)
  let dressedEdges=0
  let part = (...v) => f.part(root, ...v),
    box = (key, ...v) => part('box', key, ...v)
  const pad = (x, y, z, r) => part('plane', 'ao', x, y + 0.022, z, r, r, 1, 0, 0, -Math.PI / 2)
  const post = (x, y, z, h, r = 1) => {
    part('post', 'pale', x, y + h / 2, z, 0.74 * r, h, 0.74 * r)
    for (let [dy, width, th] of [
      [0.16, 1.18, 0.32],
      [0.4, 0.94, 0.15],
      [h - 0.29, 0.89, 0.16],
      [h - 0.1, 1.11, 0.2],
    ])
      box('stone', x, y + dy, z, r * width, th, width * r)
    for (let s of [-1, 1]) part('post', 'stone', x + s * 0.335 * r, y + h / 2, z, 0.16 * r, h, 0.16 * r)
    pad(x, y, z, 2.6 * r)
  }
  function arch(x, y, z, wide, h, angle = 0, banner = false) {
    let p = f.group(root, x, y, z)
    p.rotation.y = angle
    let a = (...v) => f.part(p, ...v)
    const profile=architectureProfile(w.theme)
    const crown=archHeight(w.theme,wide,h,1)
    for (let s of [-1, 1]) {
      let k = s * wide
      post(x + k * Math.cos(angle), y, z - k * Math.sin(angle), h, 1.14)
      a('cone', 'dark', k, h + 1.34, 0, 0.84, 2.9, 0.85)
      a('gem', 'gold', k, h + 2.94, 0, 0.13, 0.6, 0.16)
      for (let j = 0; j < 8; j++) {
        let t = j / 8,
          u = (j + 1) / 8,
          X = (n) => s * wide * archSection(w.theme,n).x,
          Y = (n) => h+(crown-h)*archSection(w.theme,n).y
        let dx = X(u) - X(t),
          dy = Y(u) - Y(t)
        a(
          'box',
          j % 4 ? profile[2] : 'pale',
          X(t) + dx / 2,
          Y(t) + dy / 2,
          0,
          0.54,
          Math.hypot(dx, dy) + 0.035,
          0.89,
          -Math.atan2(dx, dy),
        )
        a(
          'box',
          'dark',
          X(t) * 0.9 + dx * 0.45,
          Y(t) + dy / 2 - 0.21,
          0.33,
          0.12,
          Math.hypot(dx, dy) + 0.08,
          0.22,
          -Math.atan2(dx, dy),
        )
      }
      if (banner) {
        a('box', 'flag', k, h - 1.41, 0.666, 0.94, 2.8, 0.056)
        a('box', 'gold', k, h + 0.04, 0.67, 1.45, 0.065, 0.08)
      }
    }
    const sealY=h+(crown-h)*.70
    a('gem', 'gold', 0, crown, .12, .45, 1.1, .88)
    regionalSeal(a,w.theme,sealY,wide)
  }
  function torch(x, y, z, size = 1) {
    part('post', 'dark', x, y + 0.64 * size, z, 0.27, 1.32 * size, 0.27)
    part('bowl', 'bronze', x, y + 1.25 * size, z, 0.66, 0.39, 0.66)
    for (let i = 0; i < 5; i++)
      part(
        'cone',
        'black',
        x + 0.26 * Math.sin(i * 1.257),
        y + 1.56 * size,
        z + 0.26 * Math.cos(i * 1.257),
        0.064,
        0.55,
        0.064,
      )
    let p = f.group(scene, x, y + 1.42 * size, z)
    p.scale.setScalar(size)
    const outer = f.part(p, 'flame', 'fire', 0, .02, 0, .50, .98, .46)
    const inner = f.part(p, 'flame', 'hot', -.01, .01, 0, .30, .58, .30)
    inner.position.z = .10
    let halo = f.glow(p, 'halo', 0, 0.38, 0, 3.7)
    flames.push({ p, halo, size, outer, inner })
    lamps.push({ x, y: y + 1.8 * size, z })
    pad(x, y, z, 1.75)
  }
  function spruce(x, y, z) {
    let h = 3 + seed() * 4
    part('cone', w.theme === 'forest' ? 'pale' : 'wood', x, y + h * 0.45, z, 0.89, h, 0.82, 0.12)
    for (let s of [-1, 1])
      for (let j = 1; j < 4; j++) {
        let dy = h * (0.21 + j * 0.13)
        part('cone', 'wood', x + s * 0.74, y + dy, z, 0.34, 2.38, 0.39, -s * 0.96, 0, j * 0.1)
        part('cone', 'wood', x + s * 1.32, y + dy + 1, z, 0.18, 1.44, 0.163, -s * 0.22)
        if (w.theme === 'garden') part('rock', 'blood', x + s * 1.32, y + dy + 1.42, z, 1.6, 0.91, 1.4)
      }
  }
  for (let [k, t] of w.tiles) {
    let { x, y, z, type } = t
    if (type === 'span') {
      f.part(bridge, 'box', 'wood', x, y - 0.2, z, 2.6, 0.4, 2.6)
      for (let s of [-1, 1])
        f.part(bridge, 'box', 'bronze', x + s * 1.15, y + 0.035, z, 0.095, 0.07, 2.6)
      continue
    }
    let sloped = height(z - U * 0.49) !== height(z + U * 0.49)
    if (sloped) {
      for (let i = 0; i < 4; i++) {
        let dz = z + U * ((i + 0.5) / 4 - 0.5)
        box('floor', x, height(dz) - 0.46, dz, 2.61, 0.92, U / 4 + 0.01)
      }
    } else box('floor', x, y - 0.38, z, U + 0.006, 0.76, U + 0.006)
    let enclosed =
      ['tunnel', 'secret', 'veil', 'crypt','secret-passage','secret-chamber'].includes(type) ||
      (['crypts', 'mine', 'library', 'palace'].includes(w.theme) && type !== 'arena')
    if (enclosed) box('dark', x, y + 6.5, z, U + 0.02, 0.52, U + 0.02)
    if (!sloped && seed() < 0.31 && type !== 'bridge') {
      let dx = x + seed() * 1.9 - 0.95,
        dz = z + seed() * 1.8 - 0.9
      for (let i = 0; i < 4; i++)
        part(
          'rock',
          seed() < 0.5 ? 'stone' : 'dark',
          dx + seed() * 0.44,
          y + 0.05,
          dz + seed() * 0.49,
          0.1 + seed() * 0.28,
          0.08 + seed() * 0.2,
          0.12 + seed() * 0.21,
          seed(),
          seed() * 3,
        )
    }
    for (let [a, b] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      if (w.tiles.has(cell(x + a * U, z + b * U))) continue
      let X = x + a * 1.48,
        Z = z + b * 1.48,
        A = a ? 1.57 : 0
      let full =
        enclosed ||
        (type === 'court' && seed() < 0.53) ||
        (type === 'start' && b === 1) ||
        (type === 'arena' && b === -1)
      const site=dressing.get(edgeKey(k,a,b))
      if(site){dressEdge(f,root,w,site,full);dressedEdges++}
      let h = full ? 6.8 : type === 'bridge' ? 0.59 : 0.46 + seed() * 0.54
      box('stone', X, y + h / 2 - 0.15, Z, 2.98, h + 0.3, 0.49, 0, A)
      box('pale', X, y + h - 0.14, Z, 3, 0.19, 0.62, 0, A)
      if (full) {
        box('dark', X, y + 0.26, Z, 3, 0.52, 0.64, 0, A)
        if (w.theme === 'library') {
          for (let u = 1; u < 6; u++) {
            box('wood', X - a * 0.39, y + u, Z - b * 0.39, 2.85, 0.11, 0.59, 0, A)
            for (let j = -5; j <= 5; j++)
              box(
                ['rust', 'gold', 'cloth', 'wood'][Math.floor(seed() * 4)],
                X - a * 0.47 + 0.22 * j * b,
                y + u + 0.4,
                Z - b * 0.47 + 0.22 * j * a,
                0.18,
                0.5 + seed() * 0.36,
                0.29,
                0,
                A,
              )
          }
        } else if (seed() < 0.33)
          box('flag', X - a * 0.31, y + 3.1, Z - b * 0.31, 1.7, 3.12, 0.08, 0, A)
      } else {
        if (seed() < 0.34) {
          let H = seed() * 6 + 1.5
          post(X + a * 0.25, y, Z + b * 0.25, H, 0.94)
          if (seed() < 0.45)
            part('cone', 'dark', X + a * 0.25, y + H + 1.5, Z + b * 0.25, 0.99, 3.2, 0.96)
        }
        if (['forest', 'garden'].includes(w.theme) && seed() < 0.7) spruce(X + a, y, Z + b)
        if (w.theme === 'mine' || seed() < 0.13)
          for (let j = 0; j < 3; j++)
            part(
              'gem',
              j ? 'light' : 'stone',
              X + seed() - 0.5,
              y + 0.85,
              Z + seed() - 0.5,
              0.29,
              1 + seed() * 3,
              0.34,
              seed() - 0.5,
            )
      }
      if (seed() < 0.5) {
        let px = X - a * 0.69,
          pz = Z - b * 0.69
        for (let i = 0; i < 9; i++)
          part(
            'cone',
            w.theme === 'garden' ? 'rust' : 'leaf',
            px + seed() - 0.5,
            y + 0.12,
            pz + seed() - 0.5,
            0.08,
            0.26 + seed() * 0.55,
            0.039,
            seed() * 1.75 - 0.88,
            seed() * 3,
          )
        for (let j = 0; j < 3; j++)
          part('rock', 'leaf', px + seed() - 0.5, y + 0.02, pz + seed() - 0.5, 0.4, 0.1, 0.51)
      }
    }
  }
  for (let [x, z, r, h, o] of [
    [0, 5.1, 3.34, 5, true],
    [0, -6.42, 3.69, 5.5, true],
    [0, -24, 2, 4.8, false],
    [0, -43.1, 2.15, 5, true],
    [0, -49.5, 2, 4.8, false],
    [0, -67.5, 3.6, 7, true],
  ])
    arch(x, height(z), z, r, h, 0, o)
  for (let [i, p] of [w.a, w.c, w.d, w.e, w.J].entries()) {
    let x = p[0] * U,
      z = p[1] * U
    arch(x, height(z), z - 3.9, 2.8, 4 + i * 0.41, 0, i % 2)
    torch(x + 3.5, height(z), z, 0.93)
  }
  for (let s of [-1, 1]) {
    for (let z of [5.8, -5.8, -17, -34, -43.4, -59])
      torch(s * (z > -10 ? 2.97 : z === -59 ? 6.3 : 2.45), height(z), z, 1.05)
    for (let z of ['ruins', 'palace', 'spire', 'abbey'].includes(w.theme)
      ? [2.3, -2, -11, -23, -41, -55, -64]
      : [-41, -55, -64]) {
      let x = s * (z === -11 ? 7.8 : z <= -55 ? 9.7 : 5.85)
      let base = height(z)
      box('stone', x, base - 0.98, z, 2.7, 5.15, 2.83)
      let statue = figure(f, root, 2, false, true)
      statue.root.position.set(x, base + 1.6, z)
      statue.root.scale.setScalar(2.1)
      statue.root.rotation.y = -s * 0.78
    }
    for (let i = 0; i < 30; i++) {
      let z = 22 - seed() * 110,
        x = s * (18 + seed() * 48),
        y = -5,
        H = 9 + seed() * 28
      if (w.tiles.has(cell(x, z)) || w.tiles.has(cell(x - 3 * s, z))) continue
      let radius = 2 + seed() * 3
      const tower=towerProfile(w.theme,radius)
      part(tower.body, 'stone', x, y - 8 + H / 2, z, radius, H + 16, radius)
      part(tower.body, 'pale', x, y + H, z, radius * 1.18, 0.75, radius * 1.18)
      part(tower.roof, 'dark', x, y + H + tower.height*.5, z, tower.width, tower.height, tower.width)
      for (let j = 0; j < 3; j++)
        box('fire', x - s * radius * 0.494, y + H - 2 - j * 2.2, z, 0.14, 1, 0.23)
    }
  }
  for (let j = -7; j <= 7; j++) {
    let h = 17 + seed() * 19
    let z = -85 - seed() * 11,
      x = j * 4.4
    const tower=towerProfile(w.theme,5)
    part(tower.body, 'stone', x, h / 2 - 2, z, 5, h + 4, 5)
    part(tower.roof, 'dark', x, h+tower.height*.5, z, tower.width, tower.height, tower.width)
  }
  for (let o of w.solid) if (o.type === 'pillar') post(o.x, height(o.z), o.z, 4.8)
  district(f, root, w)
  annexLandmark(f,root,w)
  supportAnnex(f,root,w)
  f.bake(root, scene)
  scene.add(bridge)
  return { flames, bridge, lamps, dressing, dressedEdges }
}
export function skyDome(scene, w) {
  const color = new T.Color(w.sky)
  let sky = new T.Mesh(
    new T.SphereGeometry(142, 36, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { tint: { value: color }, lowPower: { value: 0 } },
      vertexShader:
        'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 ray; uniform vec3 tint; uniform float lowPower;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}
 float noise(vec2 p){vec2 a=floor(p),b=smoothstep(0.,1.,fract(p));return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),b.x),b.y);}
 void main(){vec3 r=normalize(ray);float h=max(0.,r.y);vec2 p=r.xz/(h+.12);float n=0.;float a=.48;for(int j=0;j<4;j++){if(lowPower>.5 && j>=2) break;n+=a*noise(p);p=p*2.11+1.21;a*=.53;}
 float d=length(r-normalize(vec3(.19,.43,-1.)));vec3 col=mix(tint,tint*.08,smoothstep(.0,.78,h))*(.55+1.62*n);
 col+=vec3(1.,.84,.57)*(.024/(abs(d-.105)+.008)+.55*exp(-5.*d))*(.48+n);
 col=mix(tint*.024,col,smoothstep(.099,.105,d));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  sky.renderOrder = 999
  scene.add(sky)
  return sky
}
