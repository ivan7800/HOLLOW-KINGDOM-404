import { browser } from './launch.mjs'
import { serve } from '../tools/serve.mjs'
import { execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const build = (flag) =>
  execFileSync(process.execPath, ['tools/build.mjs'], {
    env: { ...process.env, HK_QA: flag ? '1' : '0' },
    stdio: 'inherit',
  })
let b = await browser(),
  server = serve(0)
if (!server.listening) await once(server, 'listening')
let url = 'http://127.0.0.1:' + server.address().port + '/HOLLOW-KINGDOM-404/',
  errors = [],
  report = { engine: b.version(), checks: [], errors },
  p
const record = (txt) => {
  report.checks.push(txt)
  console.log('PASS ' + txt)
}
mkdirSync('qa/screens', { recursive: true })
async function setup(w = 1280, h = 720) {
  p = await b.newPage({ viewport: { width: w, height: h } })
  p.on('pageerror', (e) => {
    console.log(e)
    errors.push(e.message)
  })
  p.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
  })
  p.on('requestfailed', (r) => {
    if (!r.failure().errorText.includes('ABORTED')) errors.push(r.failure().errorText + ' ' + r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.setDefaultTimeout(18000)
}
const snap = async (name) => {
  await p.waitForTimeout(480)
  if (await p.locator('.panel').count()) {
    await p.waitForFunction(
      () => Number(getComputedStyle(document.querySelector('.panel')).opacity) > 0.98,
    )
  }
  console.log('CAPTURE ' + name)
  // Software WebGL may stall under shared CI load; capture remains mandatory.
  await p.screenshot({ path: 'qa/screens/' + name + '.jpg', quality: 91, timeout: 60000 })
}
const wait = (state) => p.waitForFunction(state)
const press = async (key) => {
  await p.keyboard.press(key)
  await p.waitForTimeout(150)
}
try {
  build(true)
  await setup()
  await p.goto(url)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(700)
  await snap('00-menu')
  await p.getByRole('button',{name:/Escuchar tema original/}).click()
  await p.waitForFunction(()=>qa.page==='home'&&qa.sound.c?.state==='running'&&qa.sound.mode==='title'&&qa.sound.trackVoices.size>0&&qa.sound.musicBus.gain.value>.5)
  await p.evaluate(()=>{
    const a=qa.sound,expected=130.813*2**(5/12)
    const voices=[...a.trackVoices]
    for(const [type,ratio] of [['triangle',1],['sine',.5],['sawtooth',1.004]])if(!voices.some(o=>o.type===type&&Math.abs(o.frequency.value-expected*ratio)<.01))throw Error('classic title voice missing: '+type)
    if(a.music.gain.value<=0)throw Error('title music muted')
  })
  record('original title music starts on explicit trusted menu interaction without starting game')
  await p.getByText('Nueva partida', { exact: true }).click()
  await wait(() => qa.v?.frames > 2)
  await snap('01-umbral')
  record('WebGL2 boot, local fonts, new game')
  await p.waitForFunction(()=>qa.sound.c?.state==='running')
  await p.evaluate(()=>{
    const a=qa.sound
    const sample={s:{life:120,zone:2,corruption:75,sta:100},danger:false}
    a.update(sample,false)
    if(a.mode!=='explore'||a.zone!==2)throw Error('regional score state')
    a.tone(130,.6,.01,400,'sine',.1,true)
    if(!a.trackVoices.size)throw Error('track voice registration')
    sample.danger=true;a.update(sample,false)
    if(a.trackVoices.size)throw Error('old track voices not retired')
    if(a.mode!=='battle')throw Error('battle score state')
    sample.boss={hp:40};a.update(sample,false)
    if(a.mode!=='boss')throw Error('keeper score state')
    a.update(sample,true)
    if(a.mode!=='pause')throw Error('pause score state')
    for(let i=0;i<32;i++)a.tone(130,.08,.001,400)
    if(a.voices.size>24)throw Error('music voice budget')
    for(let i=0;i<40;i++)a.noise(.08,200,.001)
    if(a.fxNodes.size>32)throw Error('effect voice budget')
    a.update(qa.g,false)
  })
  record('Web Audio context, regional/battle/boss/pause modes and bounded voice pools (synthetic state)')
  await p.keyboard.down('w')
  await wait(() => qa.g.s.z < 8)
  await p.keyboard.up('w')
  await p.waitForFunction(()=>Boolean(qa.g.r.tutorial&1))
  await p.waitForFunction(()=>document.querySelector('#goal').textContent.includes('Mira a tu alrededor'))
  await p.keyboard.down('ArrowRight')
  await p.waitForFunction(()=>Boolean(qa.g.r.tutorial&2))
  await p.keyboard.up('ArrowRight')
  await p.waitForFunction(()=>document.querySelector('#goal').textContent.includes('Habla con Ona'))
  record('interactive tutorial advances after real keyboard movement and camera input')
  await press('KeyI')
  await wait(() => qa.page === 'bag')
  assert.ok(await p.locator('.hk-item-row svg.hk-item-art').count()>0)
  await snap('02-inventario')
  await p.getByText('Filtros y orden',{exact:true}).click()
  await wait(()=>qa.page==='bag-filters')
  await p.getByRole('button',{name:/⚔ Arma/}).click()
  await wait(()=>qa.page==='bag')
  await p.getByText('Tejo de Iri',{exact:false}).first().click()
  await wait(()=>qa.page==='detail')
  await p.getByText('Distinta familia o función: diferencias sin valoración de mejora.',{exact:true}).waitFor()
  assert.equal(await p.locator('.hk-item-detail svg').count(),1)
  assert.equal(await p.locator('.hk-item-compare svg').count(),1)
  await snap('14-inventory-detail')
  await p.keyboard.press('Escape')
  await wait(()=>qa.page==='bag')
  await p.getByText('Filtros y orden',{exact:true}).click()
  await p.getByText('Restablecer filtros',{exact:true}).click()
  await wait(()=>qa.page==='bag')
  record('inventory category filter, cross-family comparison and reset via real panels')
  await press('Escape')
  await wait(() => qa.page === 'play')
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await wait(() => qa.page === 'menu')
  let t = await p.evaluate(() => qa.g.s.time)
  await p.waitForTimeout(350)
  assert.equal(await p.evaluate(() => qa.g.s.time), t)
  record('movement, inventory, pause on blur')
  await p.evaluate(() => {
    window.fakePad = {
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 16 }, () => ({ value: 0, pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [fakePad] })
    window.tap = (n) => {
      fakePad.buttons[n].pressed = true
      qa.pad()
      fakePad.buttons[n].pressed = false
      qa.pad()
    }
  })
  await p.evaluate(() => {
    tap(13)
    tap(0)
  })
  assert.equal(await p.evaluate(() => qa.page), 'level')
  await p.evaluate(() => {
    tap(1)
    tap(9)
  })
  await wait(() => qa.page === 'play')
  record('synthetic standard pad menu navigation A, B, down, Start')
  await p.evaluate(()=>{
    const saved=[...qa.cfg.padCombat]
    qa.cfg.padCombat=[7,5,4,6,2]
    fakePad.buttons[7].pressed=true;qa.pad()
    if(!qa.controls.sample().light)throw Error('remapped pad trigger did not activate light')
    fakePad.buttons[7].pressed=false;qa.pad()
    qa.cfg.padCombat=saved
    qa.controls.reset()
    const keys=[...qa.cfg.keyCombat]
    qa.cfg.keyCombat=['KeyR','KeyX','KeyC','KeyF','KeyQ']
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',bubbles:true}))
    if(!qa.controls.sample().light)throw Error('remapped keyboard did not activate light')
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR',bubbles:true}))
    qa.cfg.keyCombat=keys
    qa.controls.reset()
  })
  record('synthetic remapped keyboard and gamepad combat actions')
  await p.evaluate(() => tap(8))
  await wait(() => qa.page === 'map')
  assert(
    await p.evaluate(() =>
      document
        .querySelector('#map')
        .getContext('2d')
        .getImageData(0, 0, 1200, 640)
        .data.some((v) => v !== 0),
    ),
  )
  await snap('03-mapa')
  await p.evaluate(() => tap(1))
  await p.setViewportSize({ width: 844, height: 390 })
  await p.evaluate(() => {
    qa.cfg.touch = 1
    qa.controls.touch.sync()
    const touch = qa.controls.touch
    const fire = (el, type, id, x, y) => el.dispatchEvent(new PointerEvent(type, {
      pointerId:id, pointerType:'touch', clientX:x, clientY:y,
      bubbles:true, cancelable:true, buttons:type === 'pointerup' ? 0 : 1,
    }))
    const stick = document.querySelector('.hk-stick')
    const camera = document.querySelector('.hk-look')
    const heavy = document.querySelector('[data-touch-action="heavy"]')
    const b = stick.getBoundingClientRect(), x=b.left+b.width/2, y=b.top+b.height/2
    const before = qa.g.s.yaw
    fire(stick,'pointerdown',31,x,y)
    fire(stick,'pointermove',31,x,y-b.height)
    fire(camera,'pointerdown',32,500,130)
    fire(camera,'pointermove',32,535,140)
    fire(heavy,'pointerdown',33,700,230)
    const sampled=qa.controls.sample()
    if (sampled.z !== 1 || !sampled.heavy || qa.g.s.yaw === before) throw Error('multitouch movement/look/attack')
    fire(camera,'pointercancel',32,535,140)
    if (!touch.state.held('heavy') || touch.state.z !== 1) throw Error('pointer ownership')
    fire(stick,'pointerup',31,x,y)
    if (touch.state.z !== 0 || !touch.state.held('heavy')) throw Error('movement release')
    fire(heavy,'pointerup',33,700,230)
    if (touch.state.held('heavy')) throw Error('attack release')
    const map=document.querySelector('[data-touch-action="map"]')
    fire(map,'pointerdown',34,300,20)
    if (qa.page !== 'map' || !touch.root.hidden || touch.state.pointers.size) throw Error('touch menu reset')
    qa.cfg.touch = 2
  })
  await p.evaluate(() => tap(1))
  await wait(() => qa.page === 'play')
  await p.evaluate(() => {
    // A held keyboard block must not be cleared by a controller release.
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyC'}))
    fakePad.buttons[4].pressed=true
    qa.pad()
    fakePad.buttons[4].pressed=false
    qa.pad()
    if (!qa.controls.sample().block) throw Error('keyboard/controller held state')
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyC'}))
    if (qa.controls.sample().block) throw Error('keyboard release')
    qa.cfg.touch=0
    qa.controls.touch.sync()
  })
  record('synthetic multitouch movement, camera, attack, cancel, map and independent controller state')
  for (let [width, height] of [
    [1280, 800],
    [1920, 1080],
    [2560, 1440],
    [1024, 576],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(300)
    await wait(() => Math.abs(qa.v.camera.aspect - innerWidth / innerHeight) < 0.01)
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width)
  }
  record('resize 16:10, 1080p, 1440p, 1024')
  await p.evaluate(() => {
    const v=qa.v, gl=v.renderer.getContext()
    qa.cfg.adaptive=0
    v.resize()
    const original=gl.drawingBufferWidth
    qa.cfg.adaptive=1
    v.adaptive.factor=.65
    v.applyResolution()
    if (Math.abs(gl.drawingBufferWidth/original-.65)>.01) throw Error('adaptive render buffer scale')
    if (Math.abs(v.camera.aspect-innerWidth/innerHeight)>.01) throw Error('adaptive camera aspect')
    qa.cfg.adaptive=0
    v.resize()
    if (gl.drawingBufferWidth!==original) throw Error('fixed resolution restore')
  })
  record('adaptive drawing buffer scale and fixed profile restoration')
  report.benchmark = []
  for (let quality of [4, 2, 3]) {
    await p.setViewportSize({ width: 1920, height: 1080 })
    let result = await p.evaluate(async (q) => {
      qa.cfg.quality = q
      qa.cfg.scale = q === 3 ? 100 : 90
      qa.v.resize()
      let v = qa.v,
        gl = v.renderer.getContext(),
        ext = gl.getExtension('WEBGL_debug_renderer_info')
      for (let j = 0; j < 3; j++) await new Promise(requestAnimationFrame)
      const premium=q===2||q===3
      if(v.f.mat.reliefActive!==premium || !!v.f.mat.stone.bumpMap!==premium ||
         v.f.mat.stone.type!==(premium?'MeshPhongMaterial':'MeshLambertMaterial'))
        throw Error('live material quality profile')
      let stoneMeshes=0, staticStone=0
      const [,base]=v.f.mat.reliefPairs.find(pair=>pair[0]==='stone')
      v.scene.traverse(node=>{
        if(!node.isInstancedMesh&&node.material===v.f.mat.stone)stoneMeshes++
        if(node.isInstancedMesh&&node.material===base)staticStone++
      })
      if(!stoneMeshes||!staticStone)throw Error('detail/architecture material isolation')
      if(v.chunks.length!==v.scene.children.filter(node=>node.isInstancedMesh).length||v.chunks.some(node=>node.matrixAutoUpdate))throw Error('static chunk cache contract')
      if(v.dust.visible!==(q!==4)||v.dust.geometry.drawRange.count!==(q===4?0:2300)||!v.dust.material.isShaderMaterial)throw Error('live atmosphere quality profile')
      if(v.dust.geometry.attributes.ember.count!==v.dust.geometry.attributes.position.count)throw Error('ember batch attributes')
      gl.finish()
      let now = performance.now(),
        f = v.frames
      for (let i = 0; i < 14; i++) await new Promise(requestAnimationFrame)
      gl.finish()
      return {
        quality: q,
        triangles: v.renderer.info.render.triangles,
        draws: v.renderer.info.render.calls,
        static_chunks: v.chunks.length,
        visible_chunks: v.chunks.filter(node=>node.visible).length,
        geometries: v.renderer.info.memory.geometries,
        textures: v.renderer.info.memory.textures,
        actor_models: v.actors.size,
        atmosphere_points:v.dust.geometry.drawRange.count,
        adapter: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
        internal: [gl.drawingBufferWidth, gl.drawingBufferHeight],
        frames: v.frames - f,
        elapsed_ms: performance.now() - now,
        fps: (1000 * (v.frames - f)) / (performance.now() - now),
      }
    }, quality)
    report.benchmark.push(result)
    console.log(result)
    if (quality===4||quality===3) await snap('ascension-materials-'+quality)
  }
  record('live Lambert/Phong material profiles and actual scene meshes')
  await p.setViewportSize({ width: 1280, height: 720 })
  await p.evaluate(() => {
    qa.cfg.quality = 2
    qa.cfg.scale = 100
    qa.v.resize()
  })
  // QA positioning only: check the real monument interaction and journal UI.
  await p.evaluate(() => {
    qa.go(0)
    const g=qa.g
    Object.assign(g.s,{x:g.w.rite.x,z:g.w.rite.z})
    if(g.nearby()?.kind!=='rite')throw Error('rite focus')
    qa.act('act')
    if(g.r.rite!==1||qa.page!=='read')throw Error('rite discovery')
  })
  await p.getByText('Revela el muro falso de poniente y vuelve al monumento.',{exact:true}).waitFor()
  await snap('08-rito')
  await p.evaluate(() => {
    tap(1)
    const g=qa.g,m=g.w.objects.find(o=>o.kind==='mist')
    Object.assign(g.s,{x:m.x+2.2,z:m.z})
    g.interact(m)
    Object.assign(g.s,{x:g.w.rite.x,z:g.w.rite.z})
    const coins=g.s.coins
    qa.act('act')
    if(g.r.rite!==2||g.s.coins!==coins+12)throw Error('rite reward')
    qa.act('act')
    if(g.s.coins!==coins+12)throw Error('duplicate rite reward')
    qa.act('book')
  })
  await p.getByText('Ritos regionales',{exact:true}).click()
  await p.getByText('El muro que recuerda · Archivo de la ceniza',{exact:true}).waitFor()
  await snap('09-ritos-diario')
  await p.evaluate(() => {tap(1);tap(1)})
  await wait(()=>qa.page==='play')
  record('optional rite discovery, hint, secret wall, one-time reward and journal (QA positioning)')
  // Isolate chamber movement from combat; QA positioning is used only at the entrance.
  await p.evaluate(() => {
    const g=qa.g,s=g.s,w=g.w
    g.mobs=[];g.fields=[];g.bolts=[]
    Object.assign(s,{x:w.chamber.anchor.x,z:w.chamber.anchor.z})
    const dest=w.relic
    s.yaw=Math.atan2(dest.x-s.x,s.z-dest.z)
    const advance=()=>{
      for(let i=0;i<180&&Math.hypot(s.x-dest.x,s.z-dest.z)>1.05;i++)g.tick(.05,{z:1})
    }
    const key=Math.round(w.secretDoor.x/2.6)+','+Math.round(w.secretDoor.z/2.6)
    w.closed.add(key)
    advance()
    if(Math.hypot(s.x-dest.x,s.z-dest.z)<3)throw Error('locked chamber collision')
    w.closed.delete(key)
    advance()
    if(Math.hypot(s.x-dest.x,s.z-dest.z)>1.2)throw Error('chamber walk')
    if(g.nearby()?.kind!=='relic')throw Error('relic focus')
  })
  await snap('10-camara')
  await p.evaluate(()=>{
    const g=qa.g,coins=g.s.coins
    qa.act('act')
    if(g.s.coins!==coins+18||!g.spent(g.w.relic))throw Error('relic reward')
    qa.act('act')
    if(g.s.coins!==coins+18)throw Error('duplicate relic reward')
    const a=g.w.chamber.anchor,s=g.s
    s.yaw=Math.atan2(a.x-s.x,s.z-a.z)
    for(let i=0;i<180&&Math.hypot(s.x-a.x,s.z-a.z)>1.05;i++)g.tick(.05,{z:1})
    if(Math.hypot(s.x-a.x,s.z-a.z)>1.2)throw Error('chamber exit')
  })
  record('chamber collision, movement, relic focus, reward and exit (isolated QA positioning)')
  await p.evaluate(()=>{
    qa.go(0)
    const g=qa.g
    g.mobs=[];g.fields=[];g.bolts=[]
    // Real simulation tick, with a shortened QA-only timer and candidate headings.
    for(const tile of g.w.tiles.values()){
      if(g.omen.active)break
      if(tile.type!=='nave'&&tile.type!=='start')continue
      Object.assign(g.s,{x:tile.x,z:tile.z,pitch:0})
      for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
        g.s.yaw=yaw;g.omen.delay=0
        g.tick(.05,{})
        if(g.omen.active)break
      }
    }
    if(g.omen.active?.kind!=='pilgrim')throw Error('omen did not spawn')
    g.tick(1,{})
  })
  await p.waitForFunction(()=>qa.v.omenRoot?.visible&&qa.v.omenMaterial.opacity>0)
  await snap('11-presagio')
  await p.evaluate(()=>{
    const g=qa.g
    g.omen.active.left=.01
    g.tick(.05,{})
    if(g.omen.active)throw Error('omen did not expire')
  })
  await p.waitForFunction(()=>!qa.v.omenRoot.visible)
  record('ambient omen spawn, visual fade and expiry (isolated QA positioning)')
  await p.evaluate(()=>{
    qa.go(0)
    const g=qa.g
    g.mobs=[];g.s.corruption=25;g.s.mana=64
    qa.act('book')
  })
  await p.getByText('El abismo interior',{exact:true}).click()
  await p.getByText('Poderes prohibidos',{exact:true}).click()
  await p.getByText('La visión de los ausentes',{exact:true}).click()
  await snap('12-poder-prohibido')
  await p.getByText('Cancelar',{exact:true}).click()
  await p.evaluate(()=>{if(qa.g.s.mana!==64||qa.g.s.corruption!==25)throw Error('cancel consumed resources')})
  await p.getByText('La visión de los ausentes',{exact:true}).click()
  await p.getByText('Invocar y asumir el precio',{exact:true}).click()
  await p.waitForFunction(()=>qa.page==='play'&&qa.g.echo>0)
  await p.evaluate(()=>{
    const g=qa.g
    if(g.s.corruption!==28||g.s.mana<52||g.s.mana>=54)throw Error('forbidden power cost')
    g.s.corruption=0;g.corrupt();qa.go(0)
  })
  record('forbidden power journal, cancel, confirmed mana/corruption cost and active effect (QA positioning)')
  for (let i = 0; i < 12; i++) {
    await p.evaluate((n) => {
      qa.go(n)
    }, i)
    await p.waitForFunction((n) => qa.v.w.id === n, i)
    await p.waitForTimeout(190)
    await p.evaluate((n) => {
      let g = qa.g,
        p = g.s
      let pos = [0, 4, 5, 6, 8, 9, 10, 11].includes(n) ? [0, 1] : g.w.a
      p.x = pos[0] * 2.6
      p.z = (pos[1] + 1.16) * 2.6
      p.pitch = 0.095
    }, i)
    await snap('region-' + String(i + 1).padStart(2, '0'))
    const decor=await p.evaluate(()=>({planned:qa.v.env.dressing.size,actual:qa.v.env.dressedEdges}))
    assert.ok(decor.planned>0&&decor.planned<=9&&decor.actual===decor.planned)
    if([0,5,11].includes(i)){
      const old=await p.evaluate(()=>{
        const p=qa.g.s,site=[...qa.v.env.dressing.values()][0]
        const old={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch}
        p.x=site.x-site.dx*2.2;p.z=site.z-site.dz*2.2
        p.yaw=Math.atan2(site.dx,-site.dz);p.pitch=.12
        return old
      })
      await snap('region-dressing-'+String(i+1).padStart(2,'0'))
      await p.evaluate(old=>Object.assign(qa.g.s,old),old)
    }
    if ([0,5,11].includes(i)) {
      const pose=await p.evaluate(()=>{
        const g=qa.g,a=g.w.annex,p=g.s
        if(!a)throw Error('missing regional annex')
        const old={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch}
        const [dx,dz]=a.dir
        p.x=(a.end[0]-dx*.85)*2.6;p.z=(a.end[1]-dz*.85)*2.6
        p.yaw=Math.atan2(dx,-dz);p.pitch=.25
        return old
      })
      await snap('region-annex-'+String(i+1).padStart(2,'0'))
      await p.evaluate(old=>Object.assign(qa.g.s,old),pose)
    }
  }
  record('12 region loads, GPU scene creation and screenshots (QA positioning)')
  await p.evaluate(() => {
    let g = qa.g
    g.r.open = true
    g.r.key = true
    g.r.runes = g.w.solution
    g.s.z = -52
    g.s.x = 0
    g.s.pitch = 0.1
  })
  await p.waitForTimeout(440)
  await snap('04-custodio')
  await p.evaluate(() => {
    let g = qa.g
    g.r.boss = true
    g.finish(0)
  })
  await snap('07-desenlace')
  await p.getByText('Seguir explorando', { exact: true }).click()
  await p.evaluate(() => {
    qa.g.s.life = 0
    qa.menu()
  })
  await snap('05-muerte')
  await p.locator('button').first().click()
  await wait(() => qa.g.s.life > 0)
  record('death screen and respawn')
  // Final boss completion above is a synthetic QA setup, not a played campaign.
  await p.evaluate(()=>qa.menu())
  await p.getByText('Iniciar siguiente ciclo',{exact:true}).click()
  await wait(()=>qa.page==='ascension')
  await p.getByText('Cancelar',{exact:true}).click()
  await wait(()=>qa.page==='menu')
  assert.equal(await p.evaluate(()=>qa.g.s.ngCycle),0)
  await p.getByText('Iniciar siguiente ciclo',{exact:true}).click()
  await p.getByText('Confirmar nuevo ciclo',{exact:true}).click()
  await wait(()=>qa.page==='play'&&qa.g.s.ngCycle===1&&qa.g.s.zone===0)
  assert.equal(await p.evaluate(()=>qa.g.s.cycleComplete),false)
  assert.equal(await p.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('hollow404.v2.0')).data).ngCycle),1)
  await p.keyboard.press('KeyJ')
  await wait(()=>qa.page==='book')
  await p.getByText('Crónica de Vaelthar',{exact:true}).click()
  await wait(()=>qa.page==='chronicle')
  await snap('13-cronica')
  await p.getByText('Estadísticas',{exact:true}).click()
  await wait(()=>qa.page==='chronicle-stats')
  await p.getByText(/Los contadores de combate y uso comienzan/).waitFor()
  record('NG+ confirmation, cancel, autosave and chronicle journal (synthetic completion)')
  await p.close()
  build(false)
  await setup()
  await p.goto(url)
  await p.evaluate(() => navigator.serviceWorker.ready)
  await wait(() => !!navigator.serviceWorker.controller)
  assert(await p.evaluate(() => !window.qa))
  await p.getByText('Nueva partida', { exact: true }).click()
  await wait(() => !document.getElementById('hud').hidden && !!localStorage.getItem('hollow404.v2.0'))
  await p.context().setOffline(true)
  await p.reload()
  await wait(() => document.querySelector('nav button')?.disabled === false)
  await p.getByText('Continuar', { exact: true }).click()
  await wait(() => !document.querySelector('#hud').hidden)
  await p.waitForTimeout(650)
  record('release, no QA globals, Pages prefix, PWA offline reload, Continue')
  await p.close()
  await setup()
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.getByText('Configuración', { exact: true }).click()
  await p.locator('button').first().click()
  await wait(() => document.documentElement.lang === 'en')
  await press('Escape')
  await p.getByText('New game', { exact: true }).click()
  await wait(() => !document.querySelector('#hud').hidden)
  await p.waitForTimeout(800)
  record('file URL boot and English')
  assert.deepEqual(errors, [])
  record('zero resource and runtime errors')
  report.passed = true
} finally {
  writeFileSync('qa/browser.json', JSON.stringify(report, null, 2))
  await b.close()
  server.close()
  if (!report.passed) build(false)
}
