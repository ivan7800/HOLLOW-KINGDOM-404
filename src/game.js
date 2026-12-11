import { quest } from './quests.js'
import { cycleOf } from './cycles.js'
import { claimExpedition } from './expedition.js'
import { inscriptionSite,inscriptionNear,examineInscription } from './inscriptions.js'
import { chronicleInit,count as recordEvent,refreshChronicle } from './chronicle.js'
import { tutorialInit,tutorialTick,tutorialMark } from './tutorial.js'
import { omenState,tickOmen,attractFracture } from './omens.js'
import { recoveryRates,forbiddenPowers,forbiddenCost,forbiddenStatus,forbiddenReasons } from './abyss.js'
import { tickImpacts, tickContact } from './steel.js'
import { chamberNames } from './chambers.js'
import { hazards } from './hazards.js'
import { rites, riteState, riteReady, updateRite, riteUsed, riteLift } from './rites.js'
import { prize } from './economy.js'
import { dist, front, clamp, wrap } from './math.js'
import { world, sync } from './world.js'
import { cell, path, walk, free, sight, loc, height } from './physics.js'
import { initial, record, stats, grant, rest, xp } from './rpg.js'
import { spawn, strike, fighting, damage } from './combat.js'
import { think } from './ai.js'
import { items } from '../data/items.js'
import { regions } from '../data/regions.js'
import { people, endings } from '../data/people.js'
export const labels = {
  inscription: 'Examinar huella|Examine trace',
  secretDoor: 'Puerta del rito|Rite door',
  relic: 'Recuperar reliquia|Recover relic',
  link: 'Atravesar el espejo|Cross the mirror',
  rite: 'Monumento ritual|Ritual monument',
  npc: 'Hablar|Talk',
  altar: 'Descansar y guardar|Rest and save',
  stone: 'Recuerdo de la Piedra|Memory of Stone',
  rune: 'Sello|Seal',
  key: 'Llave del osario|Ossuary key',
  gate: 'Portal|Gate',
  next: 'Descender|Descend',
  back: 'Volver|Go back',
  trap: 'Desactivar|Disarm',
  mist: 'Tocar el muro|Touch wall',
  veil: 'Velo de los nombres|Veil of names',
  cache: 'Vestigio|Vestige',
  lever: 'Tender puente|Lower bridge',
  lift: 'Ascensor|Lift',
  spring: 'Beber|Drink',
  tablet: 'Leer|Read',
  hint: 'Leer el orden|Read the order',
  chest: 'Abrir cofre|Open chest',
}
export class Game {
  constructor(s = initial(), event = () => {}) {
    this.s = s
    chronicleInit(s)
    this.event = event
    this.enter(s.zone, 'load')
  }
  enter(id, how) {
    let s = this.s
    s.zone = id
    this.w = world(id)
    this.inscription=inscriptionSite(this.w)
    this.r = s.zones[id] ??= record()
    sync(this.w, this.r, s)
    if (how !== 'load' || !free(this.w, s.x, s.z)) {
      let back = how === 'back'
      Object.assign(s, { x: 0, z: back ? -63 : 11, yaw: back ? Math.PI : 0, pitch: 0 })
    }
    this.mobs = this.w.spawns.map((q, i) => spawn(q, i, id, cycleOf(s))).filter((e) => !this.r.dead.includes(e.id))
    this.bolts = []
    this.fields = []
    this.attack = null
    this.ride = null
    this.boss = null
    this.block = false
    this.danger = false
    this.weather = 0
    tutorialInit(this)
    this.riteState = riteState()
    this.omen = omenState(id)
    this.abyssCooldown=0
    this.impacts=[]
    this.contactFx=null
    this.elapsed = 0
    this.walked = 0
    this.moving = false
    this.step = 0
    for (let k of [
      'cool',
      'dodge',
      'stagger',
      'immune',
      'blockTime',
      'noise',
      'hit',
      'buff',
      'ward',
      'echo',
      'frost',
      'poison',
      'flash',
      'riposte',
      'cadence',
      'charge',
      'trapDelay',
      'useDelay',
    ])
      this[k] = 0
    this.corrupt()
    this.event('zone', id)
  }
  checkpoint() {
    if (this.s.life > 0) {refreshChronicle(this.s);this.event('save')}
  }
  msg(txt) {
    this.event('msg', txt)
  }
  sound(name, p) {
    this.event('sound', { name, p })
  }
  spent(o) {
    let r = this.r
    return (
      r.taken.includes(o.id) ||
      (o.kind === 'secretDoor' && r.rite === 2) ||
      (o.kind === 'gate' && r.open) ||
      (o.kind === 'mist' && r.mist) ||
      (o.kind === 'veil' && (this.s.corruption >= 35 || r.veil)) ||
      (o.kind === 'lever' && r.bridge)
    )
  }
  nearby() {
    let p = this.s,
      near = null,
      best = 99
    for (let o of this.w.objects) {
      if (this.spent(o)) continue
      let d = dist(p, o)
      if (d > 3 || (d > 0.95 && !front(p, o, 0.94))) continue
      let end = { x: p.x + (o.x - p.x) * 0.5, z: p.z + (o.z - p.z) * 0.5 }
      if (!sight(this.w, p, end)) continue
      let score = d + (front(p, o, 0.48) ? 0 : 0.55)
      if (score < best) {
        best = score
        near = o
      }
    }
    return near||inscriptionNear(this)
  }
  goal() {
    let r = this.r,
      w = this.w,
      obj = (k, v) => w.objects.find((o) => o.kind === k && (v === undefined || o.val === v))
    if (r.runes !== w.solution) return obj('rune', +w.solution[r.runes.length])
    if (!r.key) return obj('key')
    if (!r.open) return obj('gate')
    if (!r.boss) return this.mobs.find((e) => e.boss === 1) || obj('next')
    return obj('next')
  }
  interact(o = this.nearby()) {
    if(o?.kind==='inscription')return examineInscription(this,o)
    if (!o || this.ride || this.spent(o) || dist(this.s, o) > 3) return
    let w = this.w,
      s = this.s,
      r = this.r,
      k = o.kind,
      v = o.val,
      n = w.id
    const take = () => r.taken.push(o.id)
    this.sound('stone', o)
    switch (k) {
      case 'rite': {
        if(r.rite===2)return this.msg('Rito completado|Rite completed')
        r.rite=1
        if(riteReady(this)){
          r.rite=2
          s.coins+=12+n*2
          xp(s,20+n*3)
          sync(w,r,s)
          this.checkpoint()
          this.msg('Rito completado · cámara secreta abierta|Rite completed · secret chamber unlocked')
        }else{
          this.checkpoint()
          this.event('read',rites[n][1])
        }
        return
      }
      case 'secretDoor':
        return this.msg('Completa el rito regional para abrir esta cámara|Complete the regional rite to open this chamber')
      case 'relic': {
        if(r.rite!==2 || !sight(w,s,o))return
        const reward=this.loot('cache',1)
        grant(s,reward)
        grant(s,'i2',2)
        s.coins+=18+n*2
        xp(s,24+n*3)
        take()
        this.event('loot',reward)
        this.msg(chamberNames[n])
        break
      }
      case 'link': {
        let dest = o.val
        if (!s.zones[dest]?.mist || !r.mist)
          return this.msg('Desvela ambos muros de poniente|Reveal both western walls')
        this.enter(dest, 'front')
        Object.assign(s, loc(...this.w.L), { yaw: Math.PI / 2 })
        this.checkpoint()
        return
      }
      case 'back':
        if (n === 0) return this.event('read', w.story)
        this.enter(n - 1, 'back')
        this.checkpoint()
        return
      case 'next':
        if (!r.boss) return this.msg('El custodio aún respira|The keeper still breathes')
        if (n === regions.length - 1) {
          this.event('end')
          return
        }
        this.enter(n + 1, 'front')
        rest(s)
        this.checkpoint()
        return
      case 'altar':
        if (this.danger || this.bolts.some((b) => !b.own) || this.fields.length)
          return this.msg('Hay ojos abiertos|Eyes are watching')
        rest(s)
        s.bag.i0 = Math.max(s.bag.i0, 3)
        this.poison = 0
        this.checkpoint()
        tutorialMark(this,8)
        this.event('rest')
        return
      case 'npc':
        if(v===0)tutorialMark(this,4)
        this.event('npc', v)
        return
      case 'hint':
        this.event('read', w.clue)
        return
      case 'tablet':
        tutorialMark(this,16)
        if (w.hazard === 'ink') s.mana = stats(s).mp
        if (!r.read.includes(v)) {
          r.read.push(v)
          s.codex.push(n * 2 + v)
          xp(s, 12)
        }
        this.checkpoint()
        this.event('read', v ? w.story : w.clue)
        return
      case 'stone':
        if (r.stone) return this.msg('La piedra calla|The stone falls silent')
        this.event('stone')
        return
      case 'key':
        r.key = true
        take()
        this.msg('Llave del osario|Ossuary key')
        break
      case 'rune':
        if (r.runes === w.solution) return this.msg('Sello completo|Seal complete')
        r.runes += v
        if (!w.solution.startsWith(r.runes)) {
          r.runes = ''
          this.msg('Orden incorrecto · Lee el atril central|Wrong order · Read the central lectern')
        } else this.msg(r.runes === w.solution ? 'Sello completo|Seal complete' : '◈ ' + r.runes)
        break
      case 'chest':
      case 'cache': {
        if (k === 'cache' && v === 2 && !r.side && n < 8)
          return this.msg('Vence al guardián de la cripta|Defeat the crypt warden')
        let id = this.loot(k, v)
        grant(s, id)
        grant(s, 'i0')
        s.coins += 9
        xp(s, 12)
        take()
        this.event(k === 'cache' ? 'trace' : 'loot', id)
        break
      }
      case 'gate':
        if (!r.key || r.runes !== w.solution)
          return this.msg(
            !r.key ? 'Necesitas la llave del este|Find the eastern key' : 'Faltan sellos|Missing seals',
          )
        r.open = true
        this.msg('La piedra cede|Stone yields')
        break
      case 'mist':
        r.mist = true
        this.msg('Cámara secreta|Secret chamber')
        break
      case 'veil':
        return this.msg('Requiere 35 de corrupción|Requires 35 corruption')
      case 'trap':
        grant(s, 'i2')
        take()
        this.msg('+1 ◈')
        break
      case 'lever':
        r.bridge = true
        this.msg('Puente y ascensor disponibles|Bridge and lift available')
        break
      case 'lift':
        if (!r.bridge) return this.msg('Busca la palanca junto al portal|Find the lever by the gate')
        this.ride = {
          from: { x: s.x, z: s.z },
          to: w.objects.find((x) => x.kind === 'lift' && x !== o),
          t: 0,
        }
        return
      case 'spring':
        rest(s)
        this.poison = 0
        take()
        this.msg('El agua sabe a hierro|The water tastes of iron')
        break
    }
    sync(w, r, s)
    this.checkpoint()
  }
  loot(k, v) {
    return prize(this.w.id, k, v)
  }
  chooseStone(absorb) {
    if (this.r.stone) return
    this.r.stone = absorb ? 1 : 2
    let p = this.s
    p.corruption = clamp(p.corruption + (absorb ? 20 : -18), 0, 100)
    if (absorb) {
      p.points += 2
      xp(p, 35)
    } else {
      grant(p, 'i0', 3)
      p.coins += 26
    }
    this.corrupt()
    this.checkpoint()
  }
  corrupt() {
    let p = this.s,
      w = this.w,
      r = this.r
    if (p.corruption >= 35) r.veil = true
    sync(w, r, p)
    if (p.corruption >= 60 && !this.mobs.some((m) => m.id === 90) && !r.dead.includes(90))
      this.mobs.push(spawn({ ...loc(...w.H), n: 4, boss: 0 }, 90, w.id, cycleOf(p)))
  }
  quest(id) {
    quest(this, id)
  }
  ends() {
    let p = this.s
    return [
      true,
      p.corruption <= 30,
      p.corruption >= 65,
      Object.values(p.quests).filter((x) => x === 2).length >= 8,
      Object.values(p.zones).filter((r) => r.side).length >= 8,
    ]
  }
  finish(i) {
    if (this.s.life <= 0 || !Number.isInteger(i) || !this.r.boss || this.w.id !== regions.length - 1 || !this.ends()[i] || !endings[i]) return false
    if (!this.s.ends.includes(i)) this.s.ends.push(i)
    this.s.ngCycle=cycleOf(this.s)
    this.s.cycleComplete=true
    this.checkpoint()
    this.event('ending', i)
    return true
  }
  respawn() {
    let s = this.s
    s.deaths++
    s.coins = Math.floor(0.9 * s.coins)
    rest(s)
    s.bag.i0 = Math.max(3, s.bag.i0)
    this.enter(s.zone, 'front')
    this.checkpoint()
  }
  castForbidden(id){
    const status=forbiddenStatus(this,id)
    if(status!=='ready'){this.msg(forbiddenReasons[status]);return false}
    const power=forbiddenPowers.find(p=>p.id===id)
    this.s.mana-=forbiddenCost(this,power)
    this.s.corruption=clamp(this.s.corruption+power.corruption,0,100)
    this[power.effect]=power.seconds
    recordEvent(this.s,'forbidden')
    this.abyssCooldown=18
    attractFracture(this)
    this.cool=Math.max(this.cool,.65)
    this.noise=Math.max(this.noise,.8)
    this.corrupt()
    this.sound('magic',this.s)
    this.checkpoint()
    this.msg(power.name)
    return true
  }
  use(k = this.s.gear[5]) {
    let p = this.s,
      it = items[k],
      a = stats(p)
    if (!it?.effect || !p.bag[k] || this.useDelay > 0 || it.effect === 'ore') return false
    switch (it.effect) {
      case 'heal':
        p.life = Math.min(a.hp, p.life + it.power)
        break
      case 'mana':
        p.mana = Math.min(a.mp, p.mana + it.power)
        break
      case 'pure':
        p.corruption = Math.max(0, p.corruption - it.power)
        this.corrupt()
        break
      case 'antidote':
        this.frost = this.poison = 0
        this.immune = it.power
        break
      case 'stamina':
        p.sta = Math.min(a.st, p.sta + it.power)
        break
      default:
        this[it.effect] = it.power
    }
    if (it.bonus) p.mana = Math.min(a.mp, p.mana + it.bonus)
    this.useDelay = 0.65
    p.bag[k]--
    recordEvent(p,'supplies')
    riteUsed(this,it.effect)
    this.sound('magic')
    return true
  }
  tick(dt, i = {}) {
    let p = this.s,
      w = this.w,
      r = this.r,
      a = stats(p)
    if (p.life <= 0) return
    this.elapsed += dt
    this.abyssCooldown=Math.max(0,this.abyssCooldown-dt)
    p.time += dt
    if (this.ride) {
      let l = this.ride
      l.t += dt / 2.2
      if (l.t >= 1) {
        p.x = l.to.x
        p.z = l.to.z
        this.ride = null
        riteLift(this)
        this.checkpoint()
      }
      return
    }
    for (let k of [
      'cool',
      'dodge',
      'stagger',
      'immune',
      'noise',
      'hit',
      'buff',
      'ward',
      'echo',
      'frost',
      'flash',
      'riposte',
      'cadence',
      'trapDelay',
      'useDelay',
    ])
      this[k] = Math.max(0, this[k] - dt)
    if (this.poison > 0) {
      this.poison -= dt
      p.life = Math.max(1, p.life - 3 * dt)
    }
    p.yaw = wrap(p.yaw + (i.turn || 0) * dt)
    p.pitch = clamp(p.pitch + (i.look || 0) * dt, -1.24, 1.24)
    let x = i.x || 0,
      z = i.z || 0,
      run = i.run && p.sta > 3 && !!(x || z)
    this.block = !!i.block && !this.cool && !this.dodge && !this.stagger
    this.blockTime = this.block ? this.blockTime + dt : 0
    if (i.dodge && p.sta >= 19 && !this.dodge && !this.cool) {
      this.dodge = 0.31
      this.immune = 0.33
      p.sta -= 19
      this.dir = [x, x || z ? z : -1]
      this.sound('swing')
    }
    if (this.dodge) [x, z] = this.dir
    let slow = hazards(this, dt, run)
    let speed =
      ((slow *
        (1 - (items[p.gear[2]].weight || 0) * 0.035) *
        (this.dodge ? 8 : run ? 5.7 : this.block ? 1.8 : 3.7) *
        dt) /
        Math.max(1, Math.hypot(x, z))) *
      (this.frost ? 0.48 : 1) *
      (this.stagger ? 0.25 : 1)
    let dx = (x * Math.cos(p.yaw) + z * Math.sin(p.yaw)) * speed,
      dz = (x * Math.sin(p.yaw) - z * Math.cos(p.yaw)) * speed
    if (w.hazard === 'tide' && w.tiles.get(cell(p.x, p.z))?.type === 'court') dz += dt * 0.84
    let before = { x: p.x, z: p.z }
    walk(w, p, dx, dz)
    for (let e of this.mobs)
      if (e.hp > 0 && dist(e, p) < 0.78 && dist(e, p) < dist(e, before)) {
        p.x = before.x
        p.z = before.z
      }
    let moved = dist(p, before)
    this.moving = moved > 0.0001
    this.walked += moved
    this.step += moved
    if (this.step > 1.8) {
      this.step = 0
      this.sound(
        w.hazard === 'water'
          ? 'water'
          : w.tiles.get(cell(p.x, p.z))?.type === 'bridge'
            ? 'wood'
            : 'step',
      )
      if (run) this.noise = 0.46
    }
    const recovery=recoveryRates(p.corruption,this.danger,this.block,a.dex)
    p.sta = clamp(
      p.sta + dt * (run ? -9 : this.cool || this.dodge ? 0 : recovery.stamina),
      0,
      a.st,
    )
    p.mana = Math.min(a.mp, p.mana + dt * recovery.mana)
    let k = cell(p.x, p.z)
    if (!r.marks.includes(k)) {
      r.marks.push(k)
      if (this.elapsed > 3 && r.marks.length % 12 === 0) this.checkpoint()
    }
    claimExpedition(this)
    if (i.light) strike(this, 'light')
    if (i.magic) strike(this, 'magic')
    if (i.heavy && !this.cool) this.charge = Math.min(1.25, this.charge + dt)
    if (!i.heavy && this.charge) {
      strike(this, 'heavy', this.charge)
      this.charge = 0
    }
    if (i.use) this.use()
    updateRite(this,dt,i,moved,run)
    this.boss = null
    this.danger = false
    tickImpacts(this,dt)
    tickContact(this,dt)
    fighting(this, dt)
    for (let e of this.mobs) {
      think(this, e, dt)
      if (
        e.hp > 0 &&
        dist(e, p) < 15 &&
        ['wind', 'recover', 'pursue', 'guard', 'stun'].includes(e.state)
      ) {
        this.danger = true
        if (e.boss) this.boss = e
      }
    }
    this.fields = this.fields.filter((f) => {
      f.t -= dt
      if (f.t <= 0 && dist(f, p) < f.r && sight(w, p, f)) damage(this, f.power, null, f.el)
      return f.t > 0
    })
    for (let o of w.objects)
      if (o.kind === 'trap' && !this.spent(o) && dist(p, o) < 0.82 && !this.trapDelay) {
        this.trapDelay = 2
        damage(this, 14, null, 4)
      }
    tutorialTick(this)
    tickOmen(this,dt)
    if (p.life <= 0) this.event('dead')
  }
}
