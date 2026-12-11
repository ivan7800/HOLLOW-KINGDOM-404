import { tutorialStep } from './tutorial.js'
import { combatActions,keyboardDefaults,padDefaults,swapBinding,keyLabel,padLabel } from './bindings.js'
import { achievements,refreshChronicle } from './chronicle.js'
import { canAscend,planAscension,cycleLabel } from './cycles.js'
import { explorationModes,explorationPolicy,mapTiles,explorationProgress,mapGoal,mapView } from './exploration.js'
import { traces, passage } from './discovery.js'
import { inventoryOrders,inventoryGrades,itemGrade,inventoryList,compareGear } from './inventory.js'
import { itemIllustration } from './item-art.js'
import { expeditionReward } from './expedition.js'
import { inscriptionEntry } from './inscriptions.js'
import { condition } from './quests.js'
import { vows } from '../data/people.js'
import { merchandise, buy, sell, upgrade, craft } from './economy.js'
import { Game, labels } from './game.js'
import { items, slots, attributes, elements } from '../data/items.js'
import { regions } from '../data/regions.js'
import { people, endings } from '../data/people.js'
import { foes, bosses } from '../data/foes.js'
import { stats, equip, initial, rest, grant, target } from './rpg.js'
import { save, load, encode, decode, MAX_SAVE_LENGTH } from './save.js'
import { bi, dist, front, bearing, wrap, clamp } from './math.js'
import { waypoint, path, sight, cell, U } from './physics.js'
import { Controls, config } from './input.js'
import { rites, riteStatus, nearRite, riteCompass } from './rites.js'
import { abyssTier,abyssTiers,spellCost,forbiddenPowers,forbiddenCost,forbiddenStatus,forbiddenReasons } from './abyss.js'
import { chamberNames } from './chambers.js'
import { Sound } from './audio.js'
import { Renderer } from './render.js'
const $ = (id) => document.getElementById(id),
  dom = $('menu'),
  hud = $('hud'),
  cv = $('world')
const cfg = config(),
  sound = new Sound(cfg),
  tr = (s) => bi(s, cfg.en),
  name = (id) => tr(items[id].name)
const ui = { play: () => page === 'play', player: () => g?.s, action, back, nav }
let g,
  view,
  controls,
  page = '',
  buttons = [],
  focus = 0,
  previous = () => home(),
  note = '',
  until = 0,
  zoneTime = 0,
  lastTick = 0,
  toast = '',
  resumeAt = 0
export function start() {
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    if (g && g.s.life > 0) write()
    panel(
      'gpu',
      tr('Se ha perdido la imagen|Graphics context lost'),
      [[tr('Recargar|Reload'), () => location.reload()]],
      {
        text:
          '<p>' +
          tr('Recarga para recuperar el último guardado.|Reload to restore the last save.') +
          '</p>',
        noBack: true,
      },
    )
  })

  controls = new Controls(cv, cfg, ui)
  // Trusted gestures unlock title music without requiring a campaign to start.
  addEventListener('click',e=>{if(page==='home'&&e.isTrusted&&!e.target.closest?.('button'))sound.init()},{capture:true})
  addEventListener('keydown',e=>{if(page==='home'&&e.isTrusted&&!e.repeat&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))sound.init()},{capture:true})
  apply()
  home()
  $('file').onchange = async (e) => {
    try {
      let f = e.target.files[0]
      if (!f || f.size > MAX_SAVE_LENGTH*4) throw Error('size')
      let s = decode(await f.text())
      ask(
        '¿Cargar la partida importada?|Load imported save?',
        () => {
          try {save(s,0)} catch {return read('No se pudo guardar la importación. Se conserva el progreso.|Could not save imported game. Progress preserved.',g?menu:home)}
          game(s,false)
        },
        () => files(false),
      )
    } catch {
      read(
        'Archivo inválido. Se conserva el progreso.|Invalid file. Progress preserved.',
        g ? menu : home,
      )
    } finally {
      e.target.value = ''
    }
  }
  addEventListener('resize', () => view?.resize())
  addEventListener('pagehide', () => {
    if (g && page !== 'home' && page !== 'dead') write()
  })
  requestAnimationFrame(frame)
  if (__QA__)
    window.qa = {
      get g() {
        return g
      },
      get v() {
        return view
      },
      get page() {
        return page
      },
      game,
      cfg,
      go: (n) => {
        g.enter(n, 'front')
        rest(g.s)
        play()
      },
      act: action,
      menu,
      pad: () => controls.pad(),
      controls,
      sound,
    }
}
function apply() {
  document.documentElement.lang = cfg.en ? 'en' : 'es'
  document.documentElement.style.setProperty('--scale', cfg.large ? 1.19 : 1)
  try {
    localStorage.setItem('hk404.config', JSON.stringify(cfg))
  } catch {}
  sound.vol()
  controls?.touch.sync()
  view?.resize()
}
function write(slot = 0) {
  if (!g || g.s.life <= 0) return false
  try {
    refreshChronicle(g.s)
    save(g.s, slot)
    return true
  } catch {
    notify('No se pudo guardar. Exporta tu partida.|Save failed. Export your game.')
    return false
  }
}
function notify(s) {
  note = tr(s)
  until = performance.now() + 3000
}
function event(k, v) {
  if (k === 'msg') notify(v)
  if(k==='omen'&&cfg.sub&&performance.now()>=until)notify(v)
  if (k === 'save') write()
  if (k === 'zone') {
    zoneTime = performance.now() + 4100
    lastTick = -1
    note = ''
  }
  if (k === 'sound') {
    sound.play(v.name, v.p, g.s)
    controls?.rumble(v.name)
    if (cfg.sub && v.name === 'warn') {
      toast = tr('Ataque inminente|Incoming attack')
      resumeAt = performance.now() + 810
    }
  }
  if (k === 'dead') {sound.cue('death');dead()}
  if (k === 'stone') stone()
  if (k === 'npc') npc(v)
  if (k === 'rest') altar()
  if (k === 'read') read(v)
  if(k==='inscription')showInscription(v,play)
  if (k === 'loot') detail(v, play)
  if (k === 'trace') {
    let t = traces(g.s, g.s.zone)
    panel(
      'trace',
      tr(t.title),
      [
        [tr('Examinar recompensa|Inspect reward'), () => detail(v, play), name(v)],
        [tr('Continuar|Continue'), play],
      ],
      {
        label: tr('Vestigio|Vestige') + ' · ' + t.found + ' / ' + t.total,
        text: '<p>' + passage(t, cfg.en) + '</p>'+fragmentText(t),
      },
    )
  }
  if (k === 'end') end()
  if (k === 'ending') {sound.cue('ending');ending(v)}
}
function game(s,persist=true) {
  mapZoom=1
  Object.assign(bagView,{slot:-1,order:'category',equipped:false})
  try {
    view ??= new Renderer(cv, cfg)
    g = new Game(s, event)
    g.corrupt()
    play()
    if(persist)write()
  } catch (e) {
    console.error(e)
    read(
      'WebGL 2 no está disponible. Activa la aceleración gráfica.|WebGL 2 unavailable. Enable hardware acceleration.',
      home,
    )
  }
}
function play() {
  if (!g) return home()
  page = 'play'
  if (view) view.lastDraw = 0
  controls.reset()
  dom.hidden = true
  dom.innerHTML = ''
  hud.hidden = false
  controls.touch.sync()
  buttons = []
  lastTick = -1
  sound.init()
  if (!controls.gamepad && navigator.userActivation?.isActive) controls.lock()
}
function nav(key) {
  let cols = dom.querySelector('.grid') && innerWidth / innerHeight > 1.2 ? 2 : 1
  if (key === 'Enter' || key === 'Space') {
    buttons[focus]?.click()
    return
  }
  if (key === 'ArrowRight' || key === 'ArrowLeft') {
    let b = buttons[focus]
    if (b?.adjust) {
      b.adjust(key === 'ArrowRight' ? 1 : -1)
      return
    }
  }
  let d = key === 'ArrowUp' ? -cols : key === 'ArrowDown' ? cols : key === 'ArrowLeft' ? -1 : 1
  select((focus + d + buttons.length) % buttons.length)
}
function select(n) {
  buttons[focus]?.classList.remove('active')
  focus = n
  let b = buttons[n]
  b?.classList.add('active')
  b?.focus({ preventScroll: true })
  b?.scrollIntoView({ block: 'nearest' })
}
function back() {
  if (page === 'dead') return
  if (page !== 'home') previous()
}
function open(id) {
  page = id
  buttons = []
  focus = 0
  dom.hidden = false
  dom.className = id === 'home' ? 'home' : ''
  hud.hidden = true
  if (document.pointerLockElement) document.exitPointerLock()
  controls?.reset()
  controls?.touch.sync()
}
function button(parent, txt, fn, extra = '', off = false, adjust = null) {
  let b = document.createElement('button')
  b.type = 'button'
  b.innerHTML = '<b>' + txt + '</b>' + (extra ? '<span>' + extra + '</span>' : '')
  b.disabled = off
  if (!off) {
    let n = buttons.length
    buttons.push(b)
    b.adjust = adjust
    b.onmouseenter = () => {
      if (!controls.gamepad && buttons[n] === b) select(n)
    }
    b.onclick = () => {
      sound.init()
      fn()
    }
  }
  parent.appendChild(b)
  return b
}
function home() {
  open('home')
  g = null
  previous = home
  let resume = load()
  dom.innerHTML =
    '<div class="dust">' +
    Array.from(
      { length: 53 },
      (_, j) =>
        '<i style="left:' +
        ((j * 71) % 99) +
        '%;top:' +
        (((j * 31) % 86) + 10) +
        '%;animation-delay:-' +
        j * 0.73 +
        's"></i>',
    ).join('') +
    '</div><section class="title"><h1>Hollow<br>Kingdom</h1><div class="crest">404</div><div class="subtitle">The Gods Beneath the Stone</div><nav></nav></section><footer><span>◇ &nbsp; ' +
    tr(
      'INTRO &nbsp; Elegir &nbsp; · &nbsp; ↑ ↓ &nbsp; Navegar|ENTER &nbsp; Select &nbsp; · &nbsp; ↑ ↓ &nbsp; Navigate',
    ) +
    '</span><span>VAELTHAR &nbsp; / &nbsp; 0.9.0</span></footer>'
  let n = dom.querySelector('nav')
  button(
    n,
    tr('Continuar|Continue'),
    () => {
      game(resume.s)
      if (resume.backup) notify('Copia recuperada|Backup restored')
    },
    '',
    !resume,
  )
  button(n, tr('Nueva partida|New game'), () =>
    resume
      ? ask('¿Reemplazar el autoguardado?|Replace autosave?', () => game(initial()), home)
      : game(initial()),
  )
  button(n, tr('Cargar partida|Load game'), () => files(false))
  button(n, tr('Configuración|Settings'), settings)
  button(n, tr('Cómo jugar|How to play'), help)
  button(n,tr('Escuchar tema original|Listen to original theme'),()=>sound.update(null,false),'Dies irae')
  button(n, tr('Créditos|Credits'), () =>
    panel('credits', tr('Créditos|Credits'), [], {
      text:
        '<p>HOLLOW KINGDOM-404 · I. Roig</p><p>Three.js · Web Audio<br>Cinzel · EB Garamond · Inter</p><p>Dies irae · Graduale Romanum (1908)<br>' +
        tr('Adaptación para Vaelthar|Adapted for Vaelthar') +
        '</p><small>OpenAI · Codex · ImageGen</small>',
      back: home,
    }),
  )
  select(0)
}
function panel(id, title, rows = [], opts = {}) {
  open(id)
  previous = opts.back || play
  dom.innerHTML =
    '<section class="panel ' +
    (opts.wide ? '' : 'narrow') +
    '"><div class="label">' +
    (opts.label || 'Hollow Kingdom &nbsp; ◇ &nbsp; 404') +
    '</div><h2>' +
    title +
    '</h2><div class="rule" style="flex:none"></div><div class="body">' +
    (opts.text || '') +
    '<div class="rows ' +
    (opts.grid ? 'grid' : '') +
    '"></div></div><div class="foot"><small>' +
    tr(
      '↑ ↓ &nbsp; Elegir &nbsp; · &nbsp; Intro / A &nbsp; Aceptar|↑ ↓ &nbsp; Select &nbsp; · &nbsp; Enter / A &nbsp; Confirm',
    ) +
    '</small></div></section>'
  for (let row of rows) button(dom.querySelector('.rows'), ...row)
  if (!opts.noBack)
    button(
      dom.querySelector('.foot'),
      '‹ ' + tr('Volver|Back') + ' &nbsp; <small>Esc / B</small>',
      back,
    )
  select(Math.min(opts.at || 0, buttons.length - 1))
  if (!opts.at) dom.querySelector('.body').scrollTop = 0
}
function read(t, b = play) {
  panel('read', tr('Inscripción|Inscription'), [], { text: '<p>' + tr(t) + '</p>', back: b })
}
function ask(t, fn, b) {
  panel(
    'ask',
    tr(t),
    [
      [tr('Cancelar|Cancel'), b],
      [tr('Confirmar|Confirm'), fn],
    ],
    { back: b },
  )
}
function menu() {
  if (!g) return home()
  if (g.s.life <= 0) return dead()
  let s = g.s
  panel(
    'menu',
    tr(g.w.name),
    [
      ['Reanudar|Resume', play],
      ['Inventario|Inventory', bag],
      ['Atributos|Attributes', level],
      ['Mapa|Map', map],
      ['Diario|Journal', book],
      ['Misiones|Quests', quests],
      ['Bestiario|Bestiary', bestiary],
      ['Guardar partida|Save game', () => files(true)],
      ['Cargar partida|Load game', () => files(false)],
      ['Configuración|Settings', settings],
      ['Cómo jugar|How to play', help],
      ...(canAscend(s)?[['Iniciar siguiente ciclo|Start next cycle',()=>ascension(menu)]]:[]),
      [
        'Guardar y salir|Save and quit',
        () => {
          if (write()) home()
          else read('Exporta tu progreso antes de salir.|Export your progress before leaving.', menu)
        },
      ],
    ].map(([s, f]) => [tr(s), f]),
    { wide: true, grid: true, label: status(), noBack: true, back: play },
  )
}
function status() {
  let s = g.s
  return (
    tr('Nivel |Level ') +
    s.level +
    ' · ' +
    s.coins +
    ' ◈ · ' +
    tr('Corrupción |Corruption ') +
    s.corruption +
    '% · '+cycleLabel(s)
  )
}
function files(saving) {
  let rows = []
  for (let i = saving ? 1 : 0; i <= 3; i++) {
    let a = load(i),
      s = a?.s
    let txt =
      (i ? tr('Ranura |Slot ') + i : 'Auto') +
      (a?.backup ? ' ✧' : '') +
      ' · ' +
      (s ? tr(regions[s.zone][0]) : tr('Vacía|Empty'))
    let fn = () => {
      if (saving) {
        if (write(i)) {
          notify('Partida guardada|Game saved')
          play()
        } else read('No se pudo guardar|Could not save', menu)
      } else game(s)
    }
    rows.push([
      txt,
      () =>
        (saving && s) || (!saving && g)
          ? ask('¿Sustituir el progreso actual?|Replace current progress?', fn, () => files(saving))
          : fn(),
      s ? Math.floor(s.time / 60) + ' min' : '',
      !saving && !a,
    ])
  }
  if (g)
    rows.push([
      tr('Exportar JSON|Export JSON'),
      () => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([encode(g.s)], { type: 'application/json' }))
        a.download = 'Vaelthar-' + Date.now() + '.json'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 9000)
      },
    ])
  rows.push([tr('Importar JSON|Import JSON'), () => $('file').click()])
  panel('files', tr(saving ? 'Guardar partida|Save game' : 'Cargar partida|Load game'), rows, {
    wide: true,
    back: g ? menu : home,
  })
}
function settings(at = 0) {
  let fields = [
    ['en', 'Idioma|Language', ['Español', 'English']],
    [
      'quality',
      'Imagen|Visuals',
      [
        'Retro PS1',
        'Retro PS2',
        tr('Cinemático|Cinematic'),
        tr('Nítido moderno|Modern'),
        tr('Bajo consumo|Low power'),
      ],
    ],
    ['scale', 'Resolución interna|Render scale', 50, 100, 10],
    ['fov', 'Campo de visión|Field of view', 52, 100, 4],
    ['brightness', 'Brillo|Brightness', 65, 145, 5],
    ['sens', 'Sensibilidad|Sensitivity', 10, 100, 5],
    ['bob', 'Balanceo de cámara|Head bob', 0, 100, 10],
    ['music', 'Música|Music', 0, 100, 5],
    ['fx', 'Efectos|Effects', 0, 100, 5],
    ['guide', 'Modo de exploración|Exploration mode', explorationModes.map(tr)],
    ['tutorial','Tutorial inicial|First steps tutorial'],
    ['sub', 'Subtítulos de peligro|Danger captions'],
    ['large', 'Texto grande|Large text'],
    ['invert', 'Invertir eje Y|Invert Y'],
    ['touch', 'Controles táctiles|Touch controls', [tr('Automático|Auto'), tr('Sí|On'), tr('No|Off')]],
    ['touchSize', 'Tamaño táctil|Touch size', 80, 120, 10],
    ['touchOpacity', 'Opacidad táctil|Touch opacity', 25, 100, 5],
    ['touchSens', 'Sensibilidad táctil|Touch sensitivity', 10, 100, 5],
    ['leftHand', 'Modo zurdo|Left-handed layout'],
    ['padDead', 'Zona muerta mando|Controller deadzone', 5, 35, 1],
    ['padSens', 'Sensibilidad mando|Controller sensitivity', 10, 100, 5],
    ['haptics','Vibración mando|Controller vibration'],
    ['adaptive', 'Resolución adaptativa|Adaptive resolution'],
    ['targetFps', 'Objetivo FPS|Target FPS', 30, 60, 10],
    ['padGlyph','Símbolos de mando|Controller symbols',[tr('Automático|Auto'),'Xbox / Steam Deck','PlayStation']],
  ]
  panel(
    'settings',
    tr('Configuración|Settings'),
    [...fields.map(([k, label, m, max, step], i) => {
      m ??= [tr('No|Off'), tr('Sí|On')]
      let fn = (d) => {
        cfg[k] = Array.isArray(m)
          ? (cfg[k] + m.length + d) % m.length
          : clamp(cfg[k] + step * d, m, max)
        apply()
        settings(i)
      }
      return [
        tr(label),
        () => fn(1),
        '‹ &nbsp; ' + (Array.isArray(m) ? m[cfg[k]] : cfg[k]) + ' &nbsp; ›',
        false,
        fn,
      ]
    }),[tr('Personalizar combate|Customize combat'),bindingsMenu]],
    { at, back: g ? menu : home, label: tr('Ajustar con ← → o pulsar|Adjust with ← → or press') },
  )
}
const bindingNames=['Ataque ligero|Light attack','Ataque fuerte|Heavy attack','Bloqueo|Block','Conjuro|Spell','Provisión|Supply']
const padKey=action=>padLabel(cfg,action,controls?.padId||'')
function bindingsMenu(at=0){
 const rows=[]
 for(const [key,base,device] of [['keyCombat',keyboardDefaults,'Teclado|Keyboard'],['padCombat',padDefaults,'Mando|Controller']]){
  for(const [i,action] of combatActions.entries()){
   const row=rows.length
   const change=d=>{cfg[key]=swapBinding(cfg[key],base,action,d);controls.reset();apply();bindingsMenu(row)}
   rows.push([tr(device)+' · '+tr(bindingNames[i]),()=>change(1),key==='keyCombat'?keyLabel(cfg,action):padKey(action),false,change])
  }
 }
 rows.push([tr('Restablecer controles|Reset controls'),()=>{cfg.keyCombat=[...keyboardDefaults];cfg.padCombat=[...padDefaults];controls.reset();apply();bindingsMenu()}])
 panel('bindings',tr('Personalizar combate|Customize combat'),rows,{at,back:settings,wide:true,text:'<small>'+tr('Pulsa o usa ← → para intercambiar controles sin duplicados. Movimiento, ratón, menús y pausa permanecen fijos. El botón superior de la cara del mando mantiene el ataque fuerte alternativo.|Press or use ← → to swap bindings without duplicates. Movement, mouse, menus and pause stay fixed. The top face button remains an alternate heavy attack.')+'</small>'})
}
function tutorialBinding(t,pad,touch){
 if(t.index===5&&!touch)return pad?padKey('light'):keyLabel(cfg,'light')+' / '+tr('clic izquierdo|left click')
 if(t.index===6&&!touch)return pad?padKey('block'):keyLabel(cfg,'block')+' / '+tr('clic derecho|right click')
 if(t.kind&&!touch&&pad)return padKey('act')
 return tr(t.keys[pad?1:touch?2:0])
}
function help() {
  let rows = [
    'WASD · Ratón o flechas|WASD · Mouse or arrows',
    'E · '+padKey('act'),
    tr('Clic izq.|Left click')+' · '+keyLabel(cfg,'light')+' · '+padKey('light'),
    keyLabel(cfg,'heavy')+' · '+tr('Central|Middle')+' · '+padKey('heavy'),
    keyLabel(cfg,'block')+' · '+tr('Clic der.|Right click')+' · '+padKey('block'),
    'Espacio · B / ○|Space · B / ○',
    'Mayús · L3|Shift · L3',
    keyLabel(cfg,'magic')+' · '+padKey('magic'),
    'V · R3',
    keyLabel(cfg,'use')+' · '+padKey('use'),
    'I · J · M · Esc / Start',
    'G · H',
  ].map(tr)
  let d = [
    'Caminar y mirar · dos sticks|Walk and look · both sticks',
    'Hablar, abrir, leer, descansar en un altar|Talk, open, read, rest at an altar',
    'Ataque rápido o disparo con arco|Quick attack or bow shot',
    'Mantén y suelta para cargar|Hold and release to charge',
    'Bloquea justo al impacto y contraataca|Block at impact and riposte',
    'Esquiva en movimiento, atrás en reposo|Dodge while moving, backstep at rest',
    'Correr · consume resistencia|Run · costs stamina',
    'Usar hechizo equipado|Cast equipped spell',
    'Cambiar de hechizo|Cycle spell',
    'Usar provisión equipada|Use equipped supply',
    'Inventario, diario, mapa y pausa|Inventory, journal, map and pause',
    'Alternar guía y abrir ayuda|Toggle guide and open help',
  ]
  panel('help', tr('La primera vigilia|First watch'), [], {
    back: g ? play : home,
    wide: true,
    text:
      '<p>' +
      tr(
        'Habla con Ona a la derecha. El altar a la izquierda repone tus lágrimas. Cruza el arco, lee el atril y busca los sellos. La barra verde se recupera al dejar de atacar. Guarda también en ranuras desde la pausa.|Talk to Ona on the right. The altar on the left restores tears. Cross the arch, read the lectern and find the seals. The green bar fills when you stop attacking. You can also save to slots from pause.',
      ) +
      '</p>' +
      rows
        .map(
          (r, i) =>
            '<div class="grid"><span class="gold">' + r + '</span><span>' + tr(d[i]) + '</span></div>',
        )
        .join(''),
  })
}
function detail(id, b = bag) {
  const it = items[id],
    p = g.s,
    st = it.slot,
    has = p.bag[id],
    rows = []
  let descr = describe(id)
  if (has && it.effect !== 'ore')
    rows.push([
      tr('Equipar|Equip'),
      () => {
        equip(p, id)
        write()
        play()
      },
    ])
  if (st === 5 && has && it.effect !== 'ore')
    rows.push([
      tr('Usar|Use'),
      () => {
        if (g.use(id)) write()
        play()
      },
    ])
  panel('detail', name(id), rows, {
    text: '<div class="hk-item-detail">'+itemIllustration(id)+'<div><p>' + tr(it.lore) + '</p><p class="teal">' + descr + '</p></div></div>'+comparisonText(p,id),
    label: tr(slots[st]) + ' · × ' + (has || 0),
    back: b,
  })
}
function describe(id) {
  let it = items[id],
    st = it.slot
  return [
    () =>
      tr('Daño |Damage ') +
      (it.dmg + 6 * (g.s.up[id] || 0)) +
      ' · ' +
      it.range +
      ' m · ' +
      it.speed +
      ' s · ' +
      it.cost +
      ' SP · ' +
      tr(elements[it.el]),
    () => tr('Bloqueo |Block ') + Math.round(it.block * 100) + '% · ' + it.parry + ' s',
    () => tr('Defensa |Defense ') + it.armor + ' · ' + tr(elements[it.res]),
    () => tr(attributes[it.attr]) + ' +' + it.bonus,
    () => tr(elements[it.el]) + ' · ' + it.power + ' / ' + it.mp + ' MP',
    () => '+ ' + it.power,
  ][st]()
}
const bagView={slot:-1,order:'category',equipped:false}
const bagIcons=['⚔','⛨','◈','✧','✦','▣']
const bagOrderLabels=['Categoría|Category','Nombre|Name','Valor|Value','Grado|Grade']
function comparisonText(s,id){
 const it=items[id],q=compareGear(s,id)
 let text='<p><small>'+tr('Grado de catálogo|Catalogue grade')+' · '+tr(inventoryGrades[itemGrade(it)])+'</small></p>'
 if(!q)return text
 text+='<div class="hk-item-compare">'+itemIllustration(q.current)+'<p><strong>'+tr('Comparar con|Compare with')+' '+name(q.current)+'</strong></p></div>'
 if(!q.comparable)text+='<small>'+tr('Distinta familia o función: diferencias sin valoración de mejora.|Different family or function: differences without upgrade judgement.')+'</small>'
 if(it.slot===0||it.slot===4)text+='<p><small>'+tr('Valores base; no incluyen especializaciones ni resistencias enemigas.|Base values; excludes mastery and enemy resistances.')+'</small></p>'
 text+=q.rows.map(row=>'<p><small>'+tr(row.label)+'</small> · '+row.current+' → '+row.candidate+
  ' <span class="'+(row.better>0?'teal':row.better<0?'gold':'')+'">'+
  (row.better>0?'▲ ':row.better<0?'▼ ':'')+(row.delta>0?'+':'')+row.delta+'</span></p>').join('')
 return text
}
function inventoryFilters(){
 const set=(key,value)=>{bagView[key]=value;bag()}
 panel('bag-filters',tr('Filtros de inventario|Inventory filters'),[
  [tr('Todos los objetos|All items'),()=>set('slot',-1),bagView.slot===-1?'◆':''],
  ...slots.map((label,i)=>[bagIcons[i]+' '+tr(label),()=>set('slot',i),bagView.slot===i?'◆':'']),
  [tr('Solo equipados|Equipped only'),()=>set('equipped',!bagView.equipped),bagView.equipped?'◆':'◇'],
  ...inventoryOrders.map((order,i)=>[tr('Orden|Sort')+' · '+tr(bagOrderLabels[i]),()=>set('order',order),bagView.order===order?'◆':'']),
  [tr('Restablecer filtros|Reset filters'),()=>{Object.assign(bagView,{slot:-1,order:'category',equipped:false});bag()}]
 ],{back:bag,wide:true,grid:true})
}
function bag() {
 let s=g.s
 const list=inventoryList(s,{...bagView,en:!!cfg.en})
 const category=bagView.slot===-1?tr('Todos|All'):tr(slots[bagView.slot])
 const summary=category+' · '+tr(bagOrderLabels[inventoryOrders.indexOf(bagView.order)])+
   (bagView.equipped?' · '+tr('Equipados|Equipped'):'')
 panel('bag',tr('Inventario|Inventory'),[
  [tr('Filtros y orden|Filters and sorting'),inventoryFilters,summary],
  ...list.map(k=>[
   (s.gear.includes(k)?'◆ ':'◇ ')+bagIcons[items[k].slot]+' '+name(k),
   ()=>detail(k),
   (items[k].slot===5?'×'+s.bag[k]:tr(slots[items[k].slot]))+' · '+tr(inventoryGrades[itemGrade(items[k])])
  ])
 ],{
  wide:true,grid:true,label:status(),
  text:'<small>'+list.length+' '+tr('objetos · ◆ Equipado|items · ◆ Equipped')+'</small>'+
   (list.length?'':'<p>'+tr('No hay objetos con estos filtros.|No items match these filters.')+'</p>')
 })
 const rows=dom.querySelectorAll('.rows button')
 list.forEach((id,i)=>{
  const row=rows[i+1];row.classList.add('hk-item-row');row.dataset.itemId=id
  row.insertAdjacentHTML('afterbegin',itemIllustration(id))
 })
}
function masteryText(a){
 const m=a.mastery,s=a.spellMastery
 const pct=x=>Math.round(x*100)
 return '<p><strong>'+tr('Dominio del arma|Weapon mastery')+' · '+tr(m.name)+' '+m.rank+'/3</strong></p><small>'+
 tr('Daño|Damage')+' +'+pct(m.damage-1)+'% · '+tr('Coste de resistencia|Stamina cost')+' −'+pct(1-m.cost)+'%'+
 (m.mana?' · +'+m.mana+' MP '+tr('por impacto|per hit'):'')+
 (m.next===null?' · '+tr('Máximo|Maximum'):' · '+tr('Siguiente rango|Next rank')+': '+tr(attributes[m.attr])+' '+m.next)+
 '</small><p><strong>'+tr('Dominio de conjuros|Spell mastery')+' '+s.rank+'/3</strong></p><small>'+
 tr('Potencia|Power')+' +'+pct(s.power-1)+'% · '+(s.next===null?tr('Máximo|Maximum'):tr('Inteligencia y voluntad|Intelligence and will')+' '+s.next)+'</small>'
}
function level() {
  let s = g.s,
    a = stats(s)
  panel(
    'level',
    tr('Atributos|Attributes'),
    attributes.map((n, i) => [
      tr(n),
      () => {
        if (s.points) {
          s.points--
          s.attrs[i]++
          write()
          level()
        }
      },
      s.attrs[i] + (s.points ? ' +' : ''),
    ]),
    {
      label: status(),
      text:
        '<p>' +
        s.xp +
        ' / ' +
        target(s) +
        ' XP · ' +
        s.points +
        tr(' puntos| points') +
        '</p><small>' +
        a.hp +
        ' HP · ' +
        a.mp +
        ' MP · ' +
        a.st +
        ' SP</small>'+masteryText(a)+'<p><small>' +
        tr(
          'Sube un atributo con cada punto. La fuerza mejora el cuerpo a cuerpo, la destreza acelera los ataques y la percepción revela vestigios.|Spend a point to raise an attribute. Strength improves melee damage, dexterity speeds attacks and perception reveals traces.',
        ) +
        '</small></p>',
      back: menu,
    },
  )
}
function fragmentText(t){
  if(!t.fragments.length)return '<p>'+tr('Aún no has recuperado ningún fragmento.|You have not recovered a fragment yet.')+'</p>'
  return '<p><strong>'+tr('Fragmentos recuperados|Recovered fragments')+'</strong></p>'+
    t.fragments.map(f=>'<p><small>'+tr('Vestigio|Vestige')+' '+(f.slot+1)+' · </small>'+tr(f.text)+'</p>').join('')
}
function memories() {
  let entries = Object.keys(g.s.zones).map((k) => traces(g.s, +k)),
    total = entries.reduce((n, q) => n + q.found, 0)
  panel(
    'memories',
    tr('Los ausentes|The absent'),
    entries.map((t) => [
      tr(t.title),
      () => {
        let txt = '<p>' + passage(t, cfg.en) + '</p>'+fragmentText(t)
        if (t.clue && cfg.guide) txt += '<small>' + tr(t.clue) + '</small>'
        panel('memory', tr(t.title), [], { label: tr(regions[t.id][0]), text: txt, back: memories })
      },
      t.found + ' / ' + t.total,
    ]),
    {
      label: total + ' / 100 · ' + tr('Vestigios|Vestiges'),
      back: book,
      text:
        '<small>' +
        tr(
          'Reúne vestigios en cada región para restaurar los relatos y descubrir sus fragmentos individuales. La guía ofrece una pista por descubrir.|Find vestiges in each region to restore stories and discover individual fragments. Guidance reveals a hint for the next one.',
        ) +
        '</small>',
    },
  )
}
function chronicleJournal(){
 const a=refreshChronicle(g.s),c=g.s.chronicle
 const groups=[...new Set(achievements.map(x=>x.category))]
 const measures=[
 ['Tiempo total registrado|Total recorded playtime',Math.floor(a.time/60)+' min'],
 ['Muertes registradas|Recorded deaths',a.deaths],
 ['Tiempo desde activación de crónica|Time since chronicle activation',Math.floor((a.time-c.since)/60)+' min'],
 ['Enemigos vencidos|Enemies defeated',a.kills],
 ['Custodios vencidos|Bosses defeated',a.bossKills],
 ['Paradas|Parries',a.parries],
 ['Bloqueos|Blocks',a.blocks],
 ['Ataques ligeros|Light attacks',a.light],
 ['Ataques fuertes|Heavy attacks',a.heavy],
 ['Conjuros lanzados|Spells cast',a.spells],
 ['Provisiones usadas|Supplies used',a.supplies],
 ['Poderes prohibidos invocados|Forbidden powers invoked',a.forbidden],
 ['Grietas observadas|Fractures observed',a.fractures]
 ]
 panel('chronicle',tr('Crónica de Vaelthar|Chronicle of Vaelthar'),[
  ...groups.map(cat=>[tr(cat),()=>chronicleGroup(cat),achievements.filter(x=>x.category===cat&&c.earned.includes(x.id)).length+' / '+achievements.filter(x=>x.category===cat).length]),
  [tr('Estadísticas|Statistics'),()=>panel('chronicle-stats',tr('Estadísticas|Statistics'),[],{back:chronicleJournal,wide:true,text:measures.map(([n,v])=>'<p>'+tr(n)+' · <strong>'+v+'</strong></p>').join('')+'<small>'+tr('Los contadores de combate y uso comienzan al activar esta versión; los datos históricos anteriores no se reconstruyen.|Combat and usage counters begin when this version is activated; earlier historical events are not reconstructed.')+'</small>'})]
 ],{back:book,wide:true,label:c.earned.length+' / '+achievements.length+' '+tr('logros|achievements'),text:'<p>'+tr('Los logros desbloqueados se conservan entre ciclos. El progreso regional se refiere al ciclo actual.|Unlocked achievements persist across cycles. Regional progress refers to the current cycle.')+'</p>'})
}
function chronicleGroup(category){
 const a=refreshChronicle(g.s),earned=new Set(g.s.chronicle.earned)
 const list=achievements.filter(x=>x.category===category)
 panel('chronicle-group',tr(category),list.map(x=>[
  (earned.has(x.id)?'◆ ':'◇ ')+tr(x.name),
  ()=>read(tr(x.description)+' · '+(earned.has(x.id)?x.target:Math.min(a[x.key],x.target))+' / '+x.target,()=>chronicleGroup(category)),
  earned.has(x.id)?tr('Conseguido|Unlocked'):Math.min(a[x.key],x.target)+' / '+x.target
 ]),{back:chronicleJournal,wide:true,label:list.filter(x=>earned.has(x.id)).length+' / '+list.length})
}
function expeditionJournal(){
 const found=Object.values(g.s.zones).filter(r=>r.annexClaimed).length
 const rows=regions.map((region,id)=>{
  const claimed=!!g.s.zones[id]?.annexClaimed,reward=expeditionReward(id)
  return [tr(region[0]),()=>read(tr(reward.name)+' · '+name(reward.item)+' × '+reward.quantity+' · +'+reward.coins+' ◈ · +'+reward.xp+' XP',expeditionJournal),claimed?tr('Descubierto|Discovered'):tr('Sin descubrir|Undiscovered'),!claimed]
 })
 panel('expeditions',tr('Lugares olvidados|Forgotten landmarks'),rows,{wide:true,back:book,label:found+' / 12',text:'<p>'+tr('Explora hasta el extremo de cada anexo regional para reclamar una recompensa única por campaña. Los lugares no descubiertos permanecen ocultos.|Explore to the end of each regional annex to claim a one-time reward per campaign. Undiscovered landmarks remain hidden.')+'</p>'})
}
function showInscription(entry,back){
 panel('inscription',tr(entry.title),[],{back,text:'<p>'+tr(entry.text)+'</p>',label:entry.first?'+'+entry.reward+' XP':tr('Huella del pasado|Trace of the past')})
}
function inscriptionJournal(){
 const found=regions.filter((_,id)=>g.s.zones[id]?.inscriptionRead).length
 panel('inscriptions',tr('Huellas del pasado|Traces of the past'),regions.map((r,id)=>{
  const seen=!!g.s.zones[id]?.inscriptionRead,entry=inscriptionEntry(id)
  return [tr(r[0]),()=>showInscription(entry,inscriptionJournal),seen?tr(entry.title):tr('Sin descubrir|Undiscovered'),!seen]
 }),{back:book,wide:true,label:found+' / 12',text:'<p>'+tr('Examina los restos del reino cuando no haya peligro. Las huellas descubiertas se conservan durante esta campaña.|Examine the remains of the kingdom when safe. Discovered traces are retained during this campaign.')+'</p>'})
}
function book() {
  let rows = g.s.codex.map((i) => [
    tr(regions[i >> 1][0]) + ' · ' + (i % 2 ? 'II' : 'I'),
    () => read(regions[i >> 1][i % 2 ? 8 : 7], book),
  ])
  rows.unshift(
    [tr('Los ausentes · Vestigios|The absent · Vestiges'), memories],
    [tr('Crónica de Vaelthar|Chronicle of Vaelthar'),chronicleJournal],
    [tr('Lugares olvidados|Forgotten landmarks'),expeditionJournal],
    [tr('Huellas del pasado|Traces of the past'),inscriptionJournal],
    [tr('Encargos|Quests'), quests],
    [tr('Ritos regionales|Regional rites'), ritualJournal],
    [tr('El abismo interior|The abyss within'), abyssJournal],
    [tr('Bestiario|Bestiary'), bestiary],
  )
  panel('book', tr('Diario de piedra|Stone journal'), rows, {
    wide: true,
    text:
      '<p>' +
      tr(g.w.clue) +
      '</p><small>' +
      tr(
        'La piedra amplifica la magia y el daño recibido. El velo se abre al 35 %.|Stone amplifies spells and incoming damage. The veil opens at 35%.',
      ) +
      '</small>',
  })
}
function abyssJournal(){
 const tier=abyssTier(g.s.corruption),a=stats(g.s)
 const pct=v=>Math.round((v-1)*100)
 const signed=v=>(v>0?'+':'')+v+'%'
 panel('abyss',tr('El abismo interior|The abyss within'),[[tr('Poderes prohibidos|Forbidden powers'),forbiddenJournal],...abyssTiers.map(t=>[
   (tier===t?'◆ ':'◇ ')+tr(t.name)+' · '+t.min+'%',
   ()=>read(tr(t.name)+' · '+tr('Regeneración de maná|Mana recovery')+' '+signed(pct(t.mana))+' · '+tr('Recuperación de resistencia|Stamina recovery')+' '+signed(pct(t.stamina))+' · '+tr('Coste base de hechizos|Base spell cost')+' '+signed(pct(t.spell))+' · '+tr('Alcance adicional de vestigios|Extra vestige range')+' '+t.cache+' m',abyssJournal),
   tier===t?tr('Actual|Current'):''
 ])],{back:book,label:g.s.corruption+'% · '+tr(tier.name),text:'<p>'+tr('El poder tiene un precio: mayor daño recibido, peor recuperación física y presagios más frecuentes. Los umbrales del velo (35%), aparición hostil (60%) y finales (30% / 65%) se conservan.|Power has a price: greater incoming damage, slower physical recovery and more frequent omens. Veil (35%), hostile manifestation (60%) and ending thresholds (30% / 65%) are unchanged.')+'</p><small>'+tr('Coste actual del conjuro|Current spell cost')+' '+spellCost(a.spell.mp,g.s.corruption,g.w.hazard==='hush')+' MP</small>'})
}
function forbiddenJournal(){
 panel('forbidden',tr('Poderes prohibidos|Forbidden powers'),forbiddenPowers.map(power=>[
   tr(power.name),()=>forbiddenDetail(power),
   forbiddenStatus(g,power.id)==='ready'?tr('Disponible|Available'):tr(forbiddenReasons[forbiddenStatus(g,power.id)])
 ]),{back:abyssJournal,label:g.s.corruption+'% · '+Math.floor(g.s.mana)+' MP',text:'<p>'+tr('Cada invocación consume maná, aumenta la corrupción hasta un máximo del 100% y exige 18 segundos de recuperación en juego. Al salir de la región o cargar una partida se pierden los efectos activos. Desde el 50% de corrupción, invocar atrae una grieta: obsérvala a distancia para revelar vestigios temporalmente.|Each invocation spends mana, raises corruption up to 100% and requires 18 seconds of active play to recover. Leaving the region or loading a save clears active effects. From 50% corruption, invoking attracts a fracture: watch it from a distance to temporarily reveal vestiges.')+'</p>'})
}
function forbiddenDetail(power){
 const status=forbiddenStatus(g,power.id)
 const rows=status==='ready'?[
   [tr('Cancelar|Cancel'),forbiddenJournal],
   [tr('Invocar y asumir el precio|Invoke and accept the price'),()=>{if(g.castForbidden(power.id))play();else forbiddenJournal()}]
 ]:[[tr(forbiddenReasons[status]),forbiddenJournal]]
 panel('forbidden-detail',tr(power.name),rows,{back:forbiddenJournal,label:forbiddenCost(g,power)+' MP · +'+power.corruption+'% ◇',text:'<p>'+tr(power.description)+'</p><p>'+tr('Corrupción mínima|Minimum corruption')+': '+power.min+'% · '+tr('Duración|Duration')+': '+power.seconds+' s.</p><small>'+tr('Corrupción después de invocar|Corruption after invocation')+': '+Math.min(100,g.s.corruption+power.corruption)+'%</small>'})
}
function ritualJournal() {
  const known=Object.keys(g.s.zones).map(Number).filter(n=>g.s.zones[n].rite>0)
  const done=known.filter(n=>g.s.zones[n].rite===2).length
  panel('rites',tr('Ritos regionales|Regional rites'),known.map(n=>[
    tr(rites[n][0])+(g.s.zones[n].rite===2?' · '+tr(chamberNames[n]):''),()=>read(rites[n][1],ritualJournal),
    g.s.zones[n].rite===2?'◆':n===g.w.id?riteStatus(g):'◇'
  ]),{back:book,label:done+' / 12',text:'<p>'+tr('Descubre los monumentos. Sus ritos son opcionales y conceden monedas y experiencia; además abren una cámara con una reliquia. El progreso de acción se reinicia al abandonar la región; los logros permanentes se conservan.|Discover the monuments. Rites are optional and award coins and experience; they also unlock a relic chamber. Action progress resets when leaving the region; permanent accomplishments remain.')+'</p>'})
}
function quests() {
  let s = g.s
  panel(
    'quests',
    tr('Encargos|Quests'),
    Object.keys(s.quests).map((i) => [
      tr(people[i][2]),
      () => read(people[i][s.quests[i] === 2 ? 4 : 1], quests),
      s.quests[i] === 2 ? '◆' : '◇',
    ]),
    {
      text:
        '<p>' +
        tr(
          'Habla con los testigos y vuelve a verlos tras cumplir el encargo.|Speak to witnesses and return once the task is done.',
        ) +
        '</p>',
      back: book,
    },
  )
}
function bestiary() {
  panel(
    'bestiary',
    tr('Bestiario|Bestiary'),
    g.s.seen.map((i) => {
      let d = i >= 40 ? bosses[i - 40] : foes[i]
      return [
        tr(d[0]),
        () =>
          read(tr(d[0]) + ' · ' + tr(elements[d[4]]) + ' · ' + d[5] + ' m · ' + d[6] + ' s', bestiary),
        tr(elements[d[4]]),
      ]
    }),
    { back: book, label: tr('Enemigos derrotados|Defeated foes') },
  )
}
let mapZoom=1
function map() {
  const progress=explorationProgress(g.w,g.r)
  const zoomBy=d=>{mapZoom=clamp(mapZoom+d,1,2.5);map()}
  panel('map', tr(g.w.name), [
    [tr('Zoom|Zoom'),()=>zoomBy(mapZoom>=2.5?-1.5:.5),mapZoom.toFixed(1)+'×',false,d=>zoomBy(d*.5)],
    [tr('Modo de exploración|Exploration mode'),()=>{cfg.guide=(cfg.guide+1)%3;apply();map()},tr(explorationModes[cfg.guide])]
  ], {
    wide: true,
    label:tr(explorationModes[cfg.guide])+' · '+progress.visited+' / '+progress.total+' '+tr('casillas exploradas|tiles explored'),
    text:
      '<canvas id="map" width="1200" height="640"></canvas><small>' +
      tr(
        '▲ Tú &nbsp; ◆ Objetivo &nbsp; ◇ Hallazgo &nbsp; ··· Ruta &nbsp; ◆ Violeta: rito · Verde: completo|▲ You &nbsp; ◆ Goal &nbsp; ◇ Discovery &nbsp; ··· Route &nbsp; ◆ Violet: rite · Green: complete',
      ) +
      '</small>',
  })
  let c = $('map').getContext('2d'),
    w = g.w,
    s = g.s,
    marks = new Set(g.r.marks),
    goal = (cfg.guide&&cfg.tutorial&&tutorialStep(g)?.goal)||g.goal()
  const visibleEntries=mapTiles(w,g.r,cfg.guide,!!g.echo),visible=visibleEntries.map(([,o])=>o)
  const visibleKeys=new Set(visibleEntries.map(([k])=>k))
  const policy=explorationPolicy(cfg.guide)
  const marker=mapGoal(g,goal,cfg.guide,visibleKeys)
  const {scale,cx,cz}=mapView(visible,s,mapZoom)
  c.translate(600-cx*scale,320-cz*scale)
  c.scale(scale,scale)
  for (let [k, o] of visibleEntries) {
    let visited = marks.has(k)
    c.fillStyle = w.closed.has(k) ? '#873d33' : visited ? '#937854' : '#344143'
    c.fillRect(o.x / U - 0.48, o.z / U - 0.48, 0.96, 0.96)
  }
  if(policy.route&&goal){
    const dest=goal.kind==='gate'&&!g.r.open?{x:0,z:-17*U}:goal
    const route=path(w,s,dest)
    if(route.length){c.beginPath();c.moveTo(s.x/U,s.z/U);for(const t of route)c.lineTo(t.x/U,t.z/U);c.strokeStyle='#e7c889';c.lineWidth=.12;c.setLineDash([.22,.18]);c.stroke();c.setLineDash([])}
  }
  for (let o of [...w.objects.filter(o=>o!==goal),marker].filter(Boolean)) {
    if (
      (o !== marker && g.spent(o)) ||
      (o !== marker && !marks.has(cell(o.x, o.z)))
    )
      continue
    c.save()
    c.translate(o.x / U, o.z / U)
    c.rotate(0.785)
    c.fillStyle = o === marker ? '#ffd385' : o.kind==='rite' ? (g.r.rite===2?'#9bd18a':'#d6a5ff') : '#8fdacd'
    c.fillRect(-0.35, -0.35, 0.7, 0.7)
    c.restore()
  }
  if(g.r.annexClaimed&&w.annex&&marks.has(w.annex.end.join(','))){
    c.beginPath();c.arc(w.annex.end[0],w.annex.end[1],.32,0,Math.PI*2);c.fillStyle='#9bd18a';c.fill()
  }
  c.translate(s.x / U, s.z / U)
  c.rotate(s.yaw)
  c.beginPath()
  c.moveTo(0, -0.85)
  c.lineTo(0.54, 0.61)
  c.lineTo(-0.54, 0.61)
  c.closePath()
  c.fillStyle = 'white'
  c.fill()
}
function stone() {
  panel(
    'stone',
    tr('El Recuerdo de la Piedra|Memory of Stone'),
    [
      [
        tr('Incorporar el recuerdo|Take the memory'),
        () => {
          g.chooseStone(true)
          play()
        },
        '+20% · +2 PT',
      ],
      [
        tr('Dejarlo ir|Let it go'),
        () => {
          g.chooseStone(false)
          play()
        },
        '−18% · +26 ◈',
      ],
    ],
    {
      text:
        '<p>' +
        tr(g.w.story) +
        '</p><small>' +
        tr(
          'La corrupción aumenta tu magia y el daño sufrido. Desde el 25 % cambia la recuperación de recursos. El velo cede al 35 %. Consulta El abismo interior en el diario.|Corruption increases magic and incoming damage. Resource recovery changes from 25%. The veil opens at 35%. See The abyss within in the journal.',
        ) +
        '</small>',
    },
  )
}
function npc(id) {
  const a = people[id],
    q = g.s.quests[id],
    extra = vows.findIndex((v) => v[0] === id)
  let rows = [
    [
      tr(
        q
          ? condition(g, id)
            ? 'Entregar|Complete'
            : 'En curso|In progress'
          : 'Aceptar encargo|Accept task',
      ),
      () => {
        g.quest(id)
        npc(id)
      },
      tr(a[2]),
      q === 2,
    ],
    [tr('Comerciar|Trade'), () => shop(id >= 20 ? vows[id - 20][0] : id)],
  ]
  if (q === 2 && extra >= 0) rows.unshift([tr('Segundo encargo|Second task'), () => npc(20 + extra)])
  panel('npc', tr(a[0]), rows, {
    text:
      '<p>' +
      tr(a[q === 2 ? 4 : 1]) +
      '</p>' +
      (g.s.corruption >= 50
        ? '<small>' +
          tr(
            'La pared pronuncia la respuesta antes que sus labios.|The wall answers before their lips move.',
          ) +
          '</small>'
        : ''),
  })
}
function shop(id, selling = false) {
  let s = g.s,
    list = selling
      ? Object.keys(s.bag).filter(
          (k) => s.bag[k] && !s.gear.includes(k) && (s.bag[k] > 1 || items[k].slot === 5),
        )
      : merchandise(s.zone)
  panel(
    'shop',
    tr(people[id][0]),
    [
      [
        tr(selling ? 'Ir a comprar|Buy' : 'Vender provisiones y duplicados|Sell supplies & duplicates'),
        () => shop(id, !selling),
      ],
      ...list.map((k) => [
        name(k) + ' <small> · ' + describe(k) + '</small>',
        () => {
          if ((selling ? sell : buy)(s, k)) {
            write()
            shop(id, selling)
          }
        },
        (selling ? Math.max(1, Math.floor(items[k].price * 0.4)) : items[k].price) + ' ◈',
        !selling && (s.coins < items[k].price || (items[k].slot !== 5 && s.bag[k] > 0)),
      ]),
    ],
    { label: status(), wide: true, back: () => npc(id) },
  )
}
function forge() {
  let s = g.s,
    k = s.gear[0],
    n = s.up[k] || 0
  panel(
    'forge',
    tr('Forja y alambique|Forge & still'),
    [
      [
        name(k) + ' +' + n,
        () => {
          if (upgrade(s)) {
            write()
            forge()
          }
        },
        12 + 8 * n + ' ◈ · ' + (n + 1) + ' ' + name('i2'),
        n >= 6 || s.coins < 12 + 8 * n || s.bag.i2 < n + 1,
      ],
      ...[2, 1, 3, 3].map((cost, i) => [
        name(['i0', 'i1', 'i3', 'i4'][i]),
        () => {
          if (craft(s, i)) {
            write()
            forge()
          }
        },
        cost + ' ' + name('i2'),
        s.bag.i2 < cost,
      ]),
    ],
    { label: s.coins + ' ◈ · ' + s.bag.i2 + ' ' + name('i2'), back: altar },
  )
}
function altar() {
  let s = g.s
  panel(
    'altar',
    tr('Santuario|Sanctuary'),
    [
      [tr('Continuar|Continue'), play],
      [tr('Forja y alambique|Forge & still'), forge],
      [tr('Atributos|Attributes'), level],
      ...Object.keys(s.zones).map((k) => [
        tr(regions[k][0]),
        () => {
          g.enter(+k, 'front')
          write()
          play()
        },
        '◇',
        +k === s.zone,
      ]),
    ],
    { label: tr('Descanso · Guardado automático|Rest · Autosave'), wide: true },
  )
}
function dead() {
  panel(
    'dead',
    tr('La piedra te recuerda|The stone remembers'),
    [
      [
        tr('Despertar en el umbral|Wake at the threshold'),
        () => {
          g.respawn()
          play()
        },
      ],
    ],
    { noBack: true, label: tr('Muerte · Conservas los hallazgos|Death · Discoveries kept') },
  )
}
function end() {
  panel(
    'end',
    tr('¿Quién va a recordarte?|Who will remember you?'),
    endings.map(([n], i) => [
      tr(n),
      () => g.finish(i),
      ['', '≤30%', '≥65%', '8 ◈', '8 ◆'][i],
      !g.ends()[i],
    ]),
    {
      text:
        '<p>' +
        tr(
          'En la última página del censo, tu letra.|On the last page of the census, your handwriting.',
        ) +
        '</p><small>' +
        tr(
          'Los caminos dependen de la corrupción, de ocho encargos cumplidos o de ocho criptas liberadas.|Paths depend on corruption, eight finished tasks or eight cleared crypts.',
        ) +
        '</small>',
    },
  )
}
function ascension(backTo){
  if(!canAscend(g.s))return backTo()
  const next=planAscension(g.s,rest)
  const label=cycleLabel(next)
  panel('ascension',label+' · '+tr('El reino vuelve a despertar|The kingdom wakes again'),[
    [tr('Cancelar|Cancel'),backTo],
    [tr('Exportar campaña actual|Export current campaign'),()=>{
      const a=document.createElement('a'),url=URL.createObjectURL(new Blob([encode(g.s)],{type:'application/json'}))
      a.href=url;a.download='Vaelthar-'+cycleLabel(g.s)+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
    }],
    [tr('Confirmar nuevo ciclo|Confirm new cycle'),()=>{
      if(!canAscend(g.s))return backTo()
      const candidate=planAscension(g.s,rest)
      try{save(candidate,0)}catch{return read('No se pudo guardar el nuevo ciclo. La campaña actual sigue intacta.|Could not save the new cycle. The current campaign is unchanged.',backTo)}
      game(candidate,false)
    }]
  ],{back:backTo,text:'<p>'+tr('Conservas nivel, atributos, objetos, mejoras, monedas, bestiario y finales históricos. Se reinician regiones, misiones, sellos, diarios regionales y corrupción. Recuperas vida, maná y resistencia.|Keep level, attributes, items, upgrades, coins, bestiary and historical endings. Regions, quests, seals, regional journal and corruption reset. Health, mana and stamina are restored.')+'</p><p>'+tr('El autoguardado se reemplaza. Exporta una copia antes de confirmar. Las ranuras manuales no se modifican.|Autosave is replaced. Export a copy before confirming. Manual slots are unchanged.')+'</p>'})
}
function ending(i) {
  panel(
    'ending',
    tr(endings[i][0]),
    [
      [tr('Volver al menú|Return to menu'), home],
      [tr('Seguir explorando|Keep exploring'), play],
      ...(canAscend(g.s)?[[tr('Iniciar siguiente ciclo|Start next cycle'),()=>ascension(()=>ending(i))]]:[]),
    ],
    {
      label: 'Vaelthar · ' + (i + 1),
      text:
        '<p>' +
        tr(endings[i][1]) +
        '</p><small>' +
        tr('Finales|Endings') +
        ' ' +
        g.s.ends.length +
        ' / 5 · ' +
        tr('Muertes|Deaths') +
        ' ' +
        g.s.deaths +
        ' · ' +
        Math.floor(g.s.time / 60) +
        ' min</small>',
      noBack: true,
    },
  )
}
function action(k) {
  if (!ui.play()) return
  if (k === 'act') g.interact()
  if (k === 'pause') menu()
  if (k === 'map') map()
  if (k === 'book') book()
  if (k === 'bag') bag()
  if (k === 'help') help()
  if (k === 'guide') {
    cfg.guide = (cfg.guide+1)%3
    apply()
    notify(explorationModes[cfg.guide])
  }
  if (k === 'swap') {
    let p = g.s,
      list = Object.keys(p.bag).filter((k) => items[k].slot === 4 && p.bag[k])
    equip(p, list[(list.indexOf(p.gear[4]) + 1) % list.length])
    notify(items[p.gear[4]].name)
  }
}
function updateHUD(now) {
  let s = g.s,
    w = g.w,
    a = stats(s),
    near = g.nearby(),
    pad = controls.gamepad,
    touch = controls.touch.enabled() && !pad
  for (let [k, v] of [
    ['hp', s.life / a.hp],
    ['mp', s.mana / a.mp],
    ['sp', s.sta / a.st],
  ])
    $(k).style.width = clamp(v * 100, 0, 100) + '%'
  $('numbers').textContent =
    Math.ceil(s.life) +
    ' / ' +
    a.hp +
    '   ·   ' +
    Math.floor(s.mana) +
    ' MP   ·   ' +
    s.corruption +
    '% ◇ '+['I','II','III','IV','V'][abyssTiers.indexOf(abyssTier(s.corruption))]
  $('zone').textContent = tr(w.name)
  $('zone').style.opacity = now < zoneTime ? 1 : 0
  $('prompt').innerHTML = near
    ? '<kbd>' +
      (pad ? padKey('act') : touch ? tr('Usar|Use') : 'E') +
      '</kbd> &nbsp; ' +
      tr(labels[near.kind]) +
      (near.kind==='inscription'?' · '+tr(g.r.inscriptionRead?'Ya examinada|Already examined':'Nueva|New'): '')+
      (near.kind === 'rune' ? ' ' + ['', 'Ⅰ', 'Ⅱ', 'Ⅲ'][near.val] : near.kind==='rite' ? ' · '+tr(rites[w.id][0])+' · '+riteStatus(g) : '')
    : ''
  $('msg').textContent = now < resumeAt ? toast : now < until ? note : g.r.rite===1&&nearRite(g) ? tr('Rito|Rite')+' '+riteStatus(g)+riteCompass(g,cfg.en) : ''
  $('reticle').textContent = g.hit ? '✧' : g.riposte > 0 ? '✦' : g.charge >= 1 ? '◆' : g.charge ? '◈' : g.block ? '◉' : g.attack&&!g.attack.hit ? '◌' : '◇'
  $('quick').innerHTML =
    '<kbd>' +
    (pad ? padKey('magic') : touch ? tr('Magia|Spell') : keyLabel(cfg,'magic')) +
    '</kbd> ' +
    name(s.gear[4]) +
    '<br><kbd>' +
    (pad ? padKey('use') : touch ? tr('Poción|Potion') : keyLabel(cfg,'use')) +
    '</kbd> ' +
    name(s.gear[5]) +
    ' × ' +
    s.bag[s.gear[5]]
  const tutorial=cfg.tutorial?tutorialStep(g):null
  $('goal').hidden = !cfg.guide&&!tutorial
  if (tutorial&&(!cfg.guide||!tutorial.goal)){
    $('goal').innerHTML='<small>'+tr('Primeros pasos|First steps')+' · '+(tutorial.index+1)+'/7</small><br><b>'+tr(tutorial.title)+'</b><br>'+tutorialBinding(tutorial,pad,touch)+' · '+tr(tutorial.text)
  } else if (cfg.guide) {
    let goal = tutorial?.goal||g.goal(),
      dest = goal
    if (goal.kind === 'gate' && !g.r.open) dest = { x: 0, z: -17 * U }
    let aim = explorationPolicy(cfg.guide).route ? waypoint(w, s, dest) : dest,
      angle = wrap(bearing(s, aim) - s.yaw)
    $('goal').innerHTML =
      (tutorial?'<small>'+tr('Primeros pasos|First steps')+' · '+(tutorial.index+1)+'/7</small><br><strong>'+tr(tutorial.title)+'</strong><br>':'')+
      '<b><span style="display:inline-block;transform:rotate(' +
      angle +
      'rad)">↑</span> &nbsp; ' +
      (goal.kind ? tr(labels[goal.kind]) : tr(goal.name)) +
      (goal.kind === 'rune' ? ' ' + goal.val : '') +
      ' · ' +
      Math.ceil(dist(s, goal)) +
      ' m</b><br>' +
      tr('Mapa |Map ') +
      (pad ? padKey('map') : touch ? tr('Mapa|Map') : 'M') +
      ' &nbsp; · &nbsp; ' +
      tr('Ayuda |Help ') +
      (pad ? '→' : touch ? '?' : 'H')
  }
  let enemy =
    g.boss || g.mobs.find((e) => e.hp > 0 && dist(e, s) < 8 && front(s, e, 0.53) && sight(w, s, e))
  $('enemy').innerHTML = enemy
    ? tr(enemy.name) +
      '<div class="bar"><i style="width:' +
      (enemy.hp / enemy.max) * 100 +
      '%"></i></div>'
    : ''
  let effects = [
    ['poison', 'Veneno|Poison'],
    ['frost', 'Frío|Frost'],
    ['buff', 'Fuerza|Might'],
    ['ward', 'Manto|Ward'],
    ['echo', 'Visión|Vision'],
    ['riposte', 'Réplica|Riposte'],
  ]
    .filter(([k]) => g[k] > 0)
    .map(([k, l]) => tr(l) + ' ' + Math.ceil(g[k]) + 's')
  if (s.points > 0) effects.push('+' + s.points + ' PT')
  $('effects').textContent = effects.join(' · ')
  let hint = pad
    ? 'A · ' +
      tr('Interactuar|Interact') +
      ' / RB · ' +
      tr('Atacar|Attack') +
      ' / LB · ' +
      tr('Bloqueo|Block')
    : !document.pointerLockElement
      ? 'Clic · ' + tr('Capturar ratón|Capture mouse')
      : g.walked < 6
        ? 'WASD · ' + tr('Moverse|Move') + ' · E · ' + tr('Hablar o descansar|Talk or rest')
        : g.walked < 22
          ? tr(
              'Clic izq. atacar · Der. bloquear · Espacio esquivar|Left attack · Right block · Space dodge',
            )
          : tr('I Equipo · J Diario · V Hechizo · Esc Pausa|I Gear · J Journal · V Spell · Esc Pause')
  if (!w.id && !pad && document.pointerLockElement) {
    if (g.walked < 5)
      hint = tr(
        'WASD para andar · Ratón para mirar · E ante Ona o el altar|WASD to walk · Mouse to look · E by Ona or the altar',
      )
    else if (g.walked < 17)
      hint = tr(
        'F lanza Ascua · Clic izq. ataca · Mantén R y suelta|F casts Ember · Left click strikes · Hold R and release',
      )
    else if (g.walked < 32)
      hint = tr(
        'I para equipar el botín · V cambia el hechizo · Q cura|I to equip loot · V changes spell · Q heals',
      )
    else if (!g.r.open && g.r.runes !== w.solution)
      hint = tr(
        'Lee el atril · El muro oeste oculta un vestigio · J abre el diario|Read the lectern · A trace lies behind the west wall · J opens the journal',
      )
    else if (!g.r.bridge)
      hint = tr(
        'Activa la palanca al norte para abrir el atajo|Use the northern lever to open a shortcut',
      )
  }
  if (enemy && !w.id)
    hint = tr(
      pad
        ? 'LB bloqueo · B esquiva · RB contraataque|LB block · B dodge · RB riposte'
        : 'Clic der. justo al impacto · Espacio esquiva · Verde = resistencia|Right click on impact · Space dodges · Green = stamina',
    )
  if (touch) hint = tr('Joystick · desliza para mirar · Usar para interactuar|Stick · drag to look · Use to interact')
  $('tip').textContent = cfg.guide && (!enemy || !w.id) ? hint : ''
  $('hurt').style.opacity = g.flash * 1.9
}
let prev = 0,
  clock = 0
function frame(now) {
  let dt = Math.min(0.12, (now - prev) / 1000)
  prev = now
  controls.pad()
  controls.touch.sync()
  if (ui.play()) {
    clock += dt
    while (clock >= 1 / 60 && ui.play()) {
      g.tick(1 / 60, controls.sample())
      clock -= 1 / 60
    }
    if (ui.play()) {
      view.draw(g, g.s.time, dt)
      if (now - lastTick > 74 || lastTick === -1) {
        updateHUD(now)
        lastTick = now
      }
    }
  }
  sound.update(g, !ui.play() && page !== 'home')
  requestAnimationFrame(frame)
}
