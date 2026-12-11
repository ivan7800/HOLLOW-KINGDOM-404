import * as T from 'three'
import { random, TAU } from './math.js'
import { artProfile } from './art.js'
import { reliefEnabled, surfaceResponse } from './ascension-art.js'
function texture(size, fn) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  let x = c.getContext('2d')
  fn(x, size)
  let t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
function ash(ctx, n, r, str) {
  for (let s = 4; s <= n; s *= 2) {
    let c = document.createElement('canvas')
    c.width = c.height = s
    let a = c.getContext('2d'),
      im = a.createImageData(s, s)
    for (let i = 0; i < im.data.length; i += 4) {
      let v = r() * 255
      im.data.set([v, v, v, 255], i)
    }
    a.putImageData(im, 0, 0)
    ctx.globalAlpha = str * (s === n ? 1 : 0.55)
    ctx.globalCompositeOperation = 'overlay'
    ctx.drawImage(c, 0, 0, n, n)
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
}
function block(floor, profile) {
  let r = random(profile.seed + (floor ? 827 : 52))
  return texture(512, (c, n) => {
    c.fillStyle = profile.grout
    c.fillRect(0, 0, n, n)
    let h = floor ? 128 : profile.rows
    for (let j = 0; j < n / h; j++) {
      let y = j * h,
        start = (j % 2) * -69
      for (let x = start; x < n; ) {
        let w = floor ? 128 : [117, 180, 151, 164][Math.floor(r() * 4)]
        if (x + w > n + start - 60) w = n + start - x
        if (w <= 0) w = -start
        let v = 102 + r() * 65
        let path = (dx, dy) => {
          c.beginPath()
          c.moveTo(x + dx + 3, y + dy + 6)
          c.lineTo(x + dx + 9, y + dy + 2)
          c.lineTo(x + dx + w - 8, y + dy + 2)
          c.lineTo(x + dx + w - 2, y + dy + 8)
          c.lineTo(x + dx + w - 3, y + dy + h - 5)
          c.lineTo(x + dx + w - 10, y + dy + h - 2)
          c.lineTo(x + dx + 3, y + dy + h - 4)
          c.closePath()
          c.fill()
        }
        for (let dx of [0, 512]) {
          c.fillStyle = '#beb7a2'
          path(dx, 0)
          c.fillStyle = 'rgb(' + v + ',' + v + ',' + v * 0.96 + ')'
          path(dx, 2)
        }
        for (let i = 0; i < 25; i++) {
          c.fillStyle = r() > 0.38 ? '#12161147' : '#eadfbd32'
          c.fillRect(x + r() * w, y + r() * h, 1 + r() * 4, r() * 4)
        }
        if (r() < 0.4) {
          c.beginPath()
          c.moveTo(x + 8, y)
          for (let i = 1; i < 8; i++) c.lineTo(x + 8 + i * 4 + r() * 11, y + i * 5)
          c.strokeStyle = '#222b269a'
          c.lineWidth = 1.5
          c.stroke()
        }
        x += w
      }
    }
    ash(c, n, r, 0.59)
    for (let i = 0; i < 250; i++) {
      c.fillStyle = '#25261733'
      c.fillRect(r() * n, r() * n, 1 + r() * 3, r() * 25)
    }
    weathering(c,n,profile,floor)
  })
}
// Baked, deterministic surface details. No extra mesh or runtime particle pass.
function weathering(c,n,p,floor) {
  const r=random(p.seed+(floor?1201:1202))
  c.save()
  const wrap=(x,y,fn)=>{
    for(const dx of [-n,0,n]) for(const dy of [-n,0,n]) {
      const a=x+dx,b=y+dy
      if(a < -96 || a > n+96 || b < -96 || b > n+96) continue
      fn(a,b)
    }
  }
  for(let i=0;i<32;i++){
    const x=r()*n,y=r()*n,rad=12+r()*60
    wrap(x,y,(a,b)=>{
      const g=c.createRadialGradient(a,b,0,a,b,rad)
      g.addColorStop(0,p.stain+'66');g.addColorStop(1,p.stain+'00')
      c.fillStyle=g;c.fillRect(a-rad,b-rad,2*rad,2*rad)
    })
  }
  const lines=['roots','veins','mineral','frost'].includes(p.pattern)
  for(let i=0;i<95;i++){
    const x=r()*n,y=r()*n,len=6+r()*(floor?28:65),dx=(r()-.5)*16
    if(lines){
      c.strokeStyle=(i%3?p.stain:p.accent)+(i%3?'a0':'70')
      c.lineWidth=.6+r()*1.7
      wrap(x,y,(a,b)=>{
        c.beginPath();c.moveTo(a,b);c.lineTo(a+dx*.5,b+len*.45)
        c.lineTo(a+dx,b+len*.7);c.lineTo(a+dx*.7,b+len);c.stroke()
      })
    }else if(p.pattern==='damp'||p.pattern==='soot'){
      wrap(x,y,(a,b)=>{
        const g=c.createLinearGradient(a,b,a,b+len)
        g.addColorStop(0,p.stain+'90');g.addColorStop(1,p.stain+'00')
        c.fillStyle=g;c.fillRect(a,b,1.5+Math.abs(dx)*.45,len)
      })
    }else{
      c.fillStyle=p.accent+'60'
      wrap(x,y,(a,b)=>{c.fillRect(a,b,1+Math.abs(dx)*.2,1.4);if(p.pattern==='script')c.fillRect(a+2,b-3,1,6)})
    }
  }
  c.restore()
}
// Neutral maps modulate the original material colors and share texture objects.
function surface(kind){
  const n=128
  return texture(n,(c)=>{
    const r=random({wood:812,metal:813,fabric:814}[kind])
    c.fillStyle='#dedede';c.fillRect(0,0,n,n)
    if(kind==='wood'){
      for(let x=0;x<n;x+=2){
        c.strokeStyle=x%16===0?'#7b7b7b':'#b0b0b0'
        c.lineWidth=x%16===0?1.4:.55
        c.beginPath();c.moveTo(x,0)
        for(let y=4;y<=n;y+=4)c.lineTo(x+Math.sin(y*.08+x*.7)*1.8,y)
        c.stroke()
      }
    }else if(kind==='metal'){
      for(let i=0;i<220;i++){
        c.fillStyle=i%4?'#bdbdbd':'#777777'
        c.fillRect(r()*n,r()*n,1+r()*2,1+r()*8)
      }
      for(let i=0;i<30;i++){
        c.strokeStyle='#f8f8f8';c.lineWidth=.45;c.beginPath()
        const x=r()*n,y=r()*n;c.moveTo(x,y);c.lineTo(x+2,y+5+r()*18);c.stroke()
      }
    }else{
      c.fillStyle='#b9b9b9'
      for(let x=0;x<n;x+=4)c.fillRect(x,0,1,n)
      for(let y=0;y<n;y+=4)c.fillRect(0,y,n,1)
    }
    ash(c,n,r,.28)
  })
}
function flag(profile) {
  return texture(256, (c, n) => {
    c.fillStyle = profile.banner
    c.fillRect(0, 0, n, n)
    c.strokeStyle = profile.accent
    c.lineWidth = 4
    c.strokeRect(10, 6, 236, 244)
    c.save()
    c.translate(128, 115)
    for (let j = 0; j < profile.sigil; j++) {
      c.rotate(TAU / profile.sigil)
      c.beginPath()
      c.moveTo(0, 38)
      c.lineTo(9, 62)
      c.lineTo(0, 87)
      c.stroke()
    }
    c.beginPath()
    c.arc(0, 0, 40, 0, TAU)
    c.stroke()
    c.fillStyle = '#180f0f'
    c.fill()
    c.lineWidth = 9
    c.beginPath()
    c.moveTo(0, -102)
    c.lineTo(0, 107)
    c.stroke()
    c.restore()
    ash(c, n, random(profile.seed+9), 0.56)
  })
}
// Swap only shared material references when the quality tier changes.
// Both variants remain owned by the region and are disposed on transition.
export function applyPaletteQuality(lib, roots, quality) {
  const enabled = reliefEnabled(quality)
  if (lib.reliefActive === enabled) return
  const swaps = new Map()
  for (const [key, base, detailed] of lib.reliefPairs) {
    const next = enabled ? detailed : base
    swaps.set(lib[key], next)
    lib[key] = next
  }
  for (const root of roots) root?.traverse(node => {
    // Large static batches retain the inexpensive baked albedo shader.
    if (!node.isInstancedMesh && swaps.has(node.material)) node.material = swaps.get(node.material)
  })
  lib.reliefActive = enabled
}
export function palette(w) {
  const lib = {},
    make = (key, c, map = null, unlit = false) =>
      (lib[key] = new (unlit ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ color: c, map }))
  const profile = artProfile(w.theme)
  const stone = block(false,profile),
    floor = block(true,profile),
    cloth = flag(profile),
    wood = surface('wood'), metal = surface('metal'), fabric = surface('fabric')
  make('stone', w.stone, stone)
  make('pale', 0xe8dfc0, stone)
  make('floor', 0xdad7cd, floor)
  make('dark', 0x595961, stone)
  make('flag', 0xffffff, cloth)
  for (let [key, col] of Object.entries({
    gold: 0xba8741,
    bronze: 0x775029,
    bone: 0xe6d7ba,
    blood: 0x781c14,
    black: 0x14161a,
    steel: 0x9298a4,
    wood: 0x4a3025,
    leaf: 0x55643a,
    hide: 0x452934,
    cloth: 0x293b41,
    white: 0xf3ebd8,
    rust: 0x612c1d,
    ink: 0x09080e,
    slate: 0x383640,
  }))
    make(key, col, ['gold','bronze','steel','rust'].includes(key) ? metal : key === 'wood' ? wood : ['cloth','hide','leaf'].includes(key) ? fabric : null)
  for (let [k, c] of Object.entries({
    fire: 0xffb342,
    hot: 0xfff2be,
    light: w.glow,
    red: 0xff3718,
    violet: 0xebb2ff,
    sky: w.sky,
  }))
    make(k, c, null, true)
  const radial = texture(128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.25, '#ffffff75')
    g.addColorStop(0.55, '#ffffff22')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  for (const [k, color] of Object.entries({
    halo: 0xff781c,
    aura: w.glow,
    wrath: 0xff2e08,
    shadow: 0x000000,
  }))
    lib[k] = new T.SpriteMaterial({
      color,
      map: radial,
      transparent: true,
      opacity: k === 'shadow' ? 0.92 : 0.62,
      depthWrite: false,
      blending: k === 'shadow' ? T.NormalBlending : T.AdditiveBlending,
    })
  lib.ao = new T.MeshBasicMaterial({
    map: radial,
    color: 0x000000,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  })
  // Reuse the authored canvas as a linear height source, independent of sRGB albedo.
  const heightMaps = new Map()
  const pairs = []
  for (const [key, kind] of Object.entries({stone:'stone',pale:'stone',dark:'stone',floor:'stone',wood:'wood',gold:'metal',bronze:'metal',steel:'metal',rust:'metal'})) {
    const base = lib[key]
    let bumpMap = heightMaps.get(base.map)
    if (!bumpMap) {
      bumpMap = new T.CanvasTexture(base.map.image)
      bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping
      bumpMap.anisotropy = base.map.anisotropy
      heightMaps.set(base.map,bumpMap)
    }
    const response = surfaceResponse(w.theme,kind)
    const detailed = new T.MeshPhongMaterial({color:base.color,map:base.map,bumpMap,bumpScale:response.bump,shininess:response.shine,specular:response.specular})
    pairs.push([key,base,detailed])
  }
  Object.defineProperties(lib,{reliefPairs:{value:pairs},reliefActive:{value:false,writable:true}})
  return lib
}
