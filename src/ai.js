import { dist, front, bearing, clamp } from './math.js'
import { waypoint, walk, path, sight } from './physics.js'
import { hurt, damage, shot } from './combat.js'
import { recoverPoise } from './steel.js'
import { senses,encounterAttack,keeperReach,alertPack,flankTarget } from './tactics.js'
export function think(g, e, dt) {
  const p = g.s,
    home = e.home,
    d = dist(p, e),
    territory = dist(p, home),
    style = e.stance
  if (e.hp <= 0) {
    e.dying = Math.max(0, e.dying - dt)
    return
  }
  recoverPoise(e,dt)
  e.age += dt
  e.hit -= dt
  e.chill -= dt
  e.stun -= dt
  e.cd -= dt
  if (e.poison > 0) {
    e.poison -= dt
    e.hp -= dt * 4
    if (e.hp <= 1) {
      e.hp = 1
      hurt(g, e, 2, 0)
      return
    }
  }
  if (d > 32 && e.state === 'idle') return
  if (e.stun > 0) {
    e.state = 'stun'
    return
  }
  const sense=senses(e)
  let vision = d < 17 && sight(g.w, e, p),
    aware = (vision && d < sense.vision) || (g.noise > 0 && d < sense.hearing && (vision || d < 4))
  if (e.boss && e.phase === 1 && e.hp <= e.max * 0.52) {
    e.phase = 2
    e.cd = 0.85
    g.sound('roar', e)
    g.msg('El recuerdo despierta|Memory awakens')
  }
  if (e.state === 'wind') {
    e.timer -= dt
    if (e.timer > 0) return
    let move = e.action,
      power = ((e.boss ? 22 : 13) + g.w.id * 1.8 + e.phase * 2)*(e.damageScale??1)
    if (['bolt', 'fan', 'venom', 'spiral', 'orb', 'wave', 'cross'].includes(move)) {
      let n = { bolt: 1, fan: 3, venom: 2, spiral: 9, orb: 1, wave: 5, cross: 4 }[move]
      for (let i = 0; i < n; i++)
        shot(
          g,
          e,
          e.yaw + (i - (n - 1) / 2) * (move === 'spiral' ? 0.69 : move === 'cross' ? 1.57 : 0.23),
          move === 'venom' ? 4 : e.el,
          power,
          false,
          move === 'orb' ? 4 : 7,
        )
    } else if (move === 'mend') {
      e.hp = Math.min(e.max, e.hp + e.max * 0.08)
    } else if (move === 'snare') {
      g.fields.push({ x: e.aim.x, z: e.aim.z, t: 1.35, el: e.el, power, r: 2.45 })
    } else {
      if (move === 'pounce' || move === 'rush')
        walk(g.w, e, Math.sin(e.yaw) * Math.max(0,Math.min(d - 0.5, 2)), -Math.cos(e.yaw) * Math.max(0,Math.min(d - 0.5, 2)))
      if (
        dist(e, p) < (move === 'quake' ? 5 : move === 'sweep' ? 3.6 : Math.min(3.6, e.reach) + 0.25) &&
        front(e, p, move === 'quake' ? 3.2 : move === 'sweep' ? 2 : 0.89) &&
        sight(g.w, e, p)
      )
        damage(g, power * (move === 'crush' ? 1.3 : 1), e, e.el)
    }
    e.state = 'recover'
    e.cd = (style === 'pack' ? 0.88 : 1.4) * (e.phase === 2 ? 0.68 : 1)
    e.timer = e.cd * 0.57
    g.sound('swing', e)
    return
  }
  if (e.state === 'recover' && (e.timer -= dt) > 0) return
  if (aware && territory < (e.boss ? 12 : 22)) {
    e.memory = sense.memory
    e.last = { x: p.x, z: p.z }
    if (style === 'pack' && vision && e.age >= (e.alertAt||0)) {
      e.alertAt=e.age+.8
      alertPack(g,e)
    }
  } else e.memory = Math.max(0, (e.memory || 0) - dt)
  let target = e.memory ? (vision ? p : e.last) : home
  if (!e.memory && style === 'patrol')
    target = { x: home.x + Math.sin(e.age * 0.6) * 2.6, z: home.z + Math.cos(e.age * 0.6) * 2 }
  if (!e.memory && dist(e, target) < 0.48) {
    e.state = 'idle'
    return
  }
  if (e.memory && vision) {
    g.danger = true
    if (e.boss) g.boss = e
    let move = encounterAttack(e,d)
    let reach = keeperReach(move,e)
    if (d < reach && e.cd <= 0 && (g.cadence <= 0 || e.boss)) {
      e.yaw = bearing(e, p)
      e.timer = e.tell * (e.phase === 2 ? 0.8 : 1)
      e.state = 'wind'
      e.aim = { x: p.x, z: p.z }
      e.action = move
      e.count++
      g.cadence = 0.38
      g.sound('warn', e)
      if(!e.boss){const voice=['chant','hound','chant','sentinel','wings','hound','chant','wings'][e.shape];if(voice)g.sound(voice,e)}
      return
    }
    if ((style === 'kite' && d < 5) || (style === 'timid' && e.hp < e.max * 0.4 && d < 6))
      target = { x: e.x * 2 - p.x, z: e.z * 2 - p.z }
    else if (style === 'flank' && d > 3)
      target = flankTarget(g.w,e,p)
    else if (d < Math.min(reach * 0.68, style === 'guard' ? 2 : 1.6)) {
      e.yaw = bearing(e, p)
      e.state = 'guard'
      return
    }
  }
  e.state = e.memory ? (vision ? 'pursue' : 'search') : 'patrol'
  if (!sight(g.w, e, target, 0.35)) {
    if (!e.next || e.age > e.repath || dist(e, e.next) < 0.32) {
      e.next = waypoint(g.w, e, target, 0.35)
      e.repath = e.age + 0.6
    }
    if (e.next) target = e.next
  }
  e.yaw = bearing(e, target)
  let speed =
    (e.memory ? (style === 'pack' ? 3.2 : style === 'ambush' ? 3.7 : e.boss ? 2.1 : 1.79) : 0.85) *
    (e.chill > 0 ? 0.48 : 1) *
    dt
  let dx = Math.sin(e.yaw) * speed,
    dz = -Math.cos(e.yaw) * speed
  for (let m of g.mobs)
    if (e !== m && m.hp > 0 && dist(e, m) < 1) {
      dx += (e.x - m.x) * dt
      dz += (e.z - m.z) * dt
    }
  walk(g.w, e, dx, dz, 0.35)
}
