import { items } from '../data/items.js'
import { spellCost } from './abyss.js'
import { staminaCost } from './mastery.js'
import { cycleScale,cycleOf } from './cycles.js'
import { count as recordEvent } from './chronicle.js'
import { contactPoint,addImpact,poiseHit,contactFeedback,firstContact,meleeArc,openingMultiplier } from './steel.js'
import { dist, front, bearing, clamp, wrap } from './math.js'
import { walk, free, sight, height } from './physics.js'
import { stats, xp, grant } from './rpg.js'
import { foes, bosses } from '../data/foes.js'
export function spawn(q, id, zone, cycle=0) {
  let def = (q.boss ? bosses : foes)[q.n] || foes[0]
  let [name, shape, stance, move, el, reach, tell, second] = def
  const scaling=cycleScale(cycle)
  let max = Math.round(((q.boss ? 164 : 42) + zone * (q.boss ? 28 : 6) + shape * 3)*scaling.health)
  return {
    ...q,
    id,
    name,
    shape,
    stance,
    move,
    el,
    reach,
    tell,
    second,
    max,
    damageScale:scaling.damage,
    cycle,
    hp: max,
    home: { ...q },
    yaw: Math.PI,
    state: 'idle',
    cd: 0.4,
    timer: 0,
    age: 0,
    phase: 1,
    count: 0,
    hit: 0,
    stun: 0,
    poison: 0,
    chill: 0,
    dying: 0,
    poise: 0,
    poiseDelay: 0,
  }
}
export function strike(g, mode, charge = 0) {
  if (!['light','heavy','magic'].includes(mode)) return
  charge=Number.isFinite(charge)?clamp(charge,0,1.25):0
  const p = g.s,
    a = stats(p),
    b = a.blade,
    m = a.spell,
    magic = mode === 'magic',
    heavy = mode === 'heavy',
    cost = staminaCost(b.cost,heavy,a.mastery)
  if (g.cool > 0 || g.dodge > 0 || g.ride || g.stagger > 0) return
  let price = spellCost(m.mp,p.corruption,g.w.hazard==='hush')
  if (magic ? p.mana < price : p.sta < cost)
    return g.msg(magic ? 'Falta maná|Need mana' : 'Sin aliento|Out of breath')
  if (magic) p.mana -= price
  else p.sta -= cost
  recordEvent(p,magic?'spells':mode)
  let t = ((magic ? 0.75 : b.speed) * (heavy ? 1.42 : 1)) / Math.min(1.4, 1 + a.dex * 0.016)
  g.cool = t
  g.attack = { t, left: t, mode, charge, hit: false, hitAt:contactPoint(b.style,mode), weapon:b.id, spell:m.id, mastery:a.mastery, spellMastery:a.spellMastery }
  g.noise = 1
  g.sound(magic ? 'magic' : 'swing')
}
function impact(g, hit) {
  let p = g.s,
    a = stats(p),
    b = items[hit.weapon] || a.blade,
    m = items[hit.spell] || a.spell,
    magic = hit.mode === 'magic',
    heavy = hit.mode === 'heavy',
    ranged = magic || b.style === 2
  let dam = magic
    ? m.power + 3 * a.int + p.corruption * 0.18
    : b.dmg + 2 * (b.style === 2 ? a.dex : a.str) + (p.up[b.id] || 0) * 6
  dam *= magic ? (hit.spellMastery?.power??1) : (hit.mastery?.damage??1)
  if (magic) {
    if (m.mode === 1) {
      p.life = Math.min(a.hp, p.life + dam)
      return
    }
    if (m.mode === 3) {
      g.ward = m.power * 0.28 * (hit.spellMastery?.power??1)
      return
    }
    if (m.mode === 4) {
      g.echo = m.power * 0.44 * (hit.spellMastery?.power??1)
      return
    }
  }
  dam *= heavy ? 1.45 + hit.charge : 1
  if (g.riposte > 0) {
    dam *= 2.35
    g.riposte = 0
  }
  if (g.buff > 0) dam *= 1.35
  let el = magic ? m.el : b.el,
    area = magic && m.mode === 2
  if (ranged && !area) {
    shot(g, p, p.yaw, el, dam, true, magic ? 15 : 22, p.pitch)
    if (!magic) g.bolts.at(-1).t = b.range / 22
    if (magic && m.mode === 5)
      for (let d of [-0.22, 0.22]) shot(g, p, p.yaw + d, el, dam * 0.68, true, 16, p.pitch)
    return
  }
  let landed=false, wall=null
  for (let e of g.mobs.filter((e) => e.hp > 0).sort((a, b) => dist(a, p) - dist(b, p))) {
    let r = dist(e, p)
    if (
      r > (area ? 6 : b.range + (e.boss ? 0.65 : 0)) ||
      (!area && (!front(p, e, meleeArc(b.style,heavy)) || Math.abs(Math.tan(p.pitch) * r) > 2.5))
    )
      continue
    if (!sight(g.w,p,e)) {
      if(!magic&&!wall)wall=firstContact(g.w,p,e,free)
      continue
    }
    landed=true
    hurt(g, e, dam, el, heavy || (!magic && b.style === 1))
    if (!magic && b.style === 3) p.mana = Math.min(a.mp, p.mana + 6 + (hit.mastery?.mana??0))
    if (!heavy && !area && b.style !== 4) break
  }
  if(!magic){
    if(!landed&&!wall&&Math.abs(p.pitch)<.55){
      const range=b.range*Math.cos(p.pitch)
      wall=firstContact(g.w,p,{x:p.x+Math.sin(p.yaw)*range,z:p.z-Math.cos(p.yaw)*range},free)
    }
    if(landed)contactFeedback(g,b.style,'hit',heavy)
    else if(wall){
      contactFeedback(g,b.style,'wall',heavy)
      addImpact(g,wall,true,heavy)
      g.sound('metal',wall)
    }
  }
}
export function hurt(g, e, n, el, hard = false) {
  if (e.hp <= 0) return
  if (el && e.el === el) n *= 0.68
  if (el && e.el === (el % 4) + 1) n *= 1.35
  if (e.stance === 'guard' && ['guard','pursue'].includes(e.state) && e.stun<=0 && !hard && front(e, g.s, 1)) n *= 0.45
  n *= openingMultiplier(e)
  if (el === 2) e.chill = 2.3
  if (el === 4) e.poison = 4
  if (hard && !e.boss) e.stun = 0.42
  e.hp -= Math.max(1, Math.round(n))
  e.hit = 0.18
  g.hit = 0.17
  g.sound(e.shape===3||e.stance==='guard'?'metal':hard?'heavyImpact':'fleshImpact', e)
  addImpact(g,e,e.shape===3||e.stance==='guard',hard)
  if(poiseHit(e,hard,n)){
    g.sound('poiseBreak',e)
    g.msg('¡Defensa enemiga rota!|Enemy guard broken!')
  }
  if (e.hp <= 0) {
    e.hp = 0
    e.dying = 1.25
    e.state = 'dead'
    g.r.dead.push(e.id)
    let s = g.s
    recordEvent(s,'kills')
    if(e.boss)recordEvent(s,'bossKills')
    const reward=cycleScale(cycleOf(s)).reward
    xp(s, Math.round((e.boss ? 118 : 26)*reward))
    s.coins += Math.round((e.boss ? 45 : 7)*reward)
    grant(s, 'i2')
    let code = e.n + (e.boss ? 40 : 0)
    if (!s.seen.includes(code)) s.seen.push(code)
    if (e.boss === 1) g.r.boss = true
    if (e.boss === 2) g.r.side = true
    g.msg(e.boss ? 'El sello ha cedido|The seal is broken' : '+'+Math.round(7*reward)+' ◈  ·  +'+Math.round(26*reward)+' XP')
    if (e.boss) g.checkpoint()
  } else {
    let a = bearing(g.s, e)
    walk(g.w, e, Math.sin(a) * (hard ? 0.69 : 0.15), -Math.cos(a) * (hard ? 0.69 : 0.15))
  }
}
export function damage(g, n, origin, el = 0) {
  let p = g.s,
    a = stats(p)
  if (g.immune > 0 || g.ride || p.life <= 0) return
  if (origin && g.block && front(p, origin, 1.6)) {
    if (g.blockTime < a.guard.parry) {
      recordEvent(p,'parries')
      contactFeedback(g,a.blade.style,'parry')
      g.sound('parry')
      g.riposte = 1.6
      origin.stun = 1.5
      g.msg('¡Parada! Contraataca|Parry! Riposte')
      return
    }
    if (p.sta > 9) {
      recordEvent(p,'blocks')
      contactFeedback(g,a.blade.style,'guard')
      p.sta -= 10
      n *= 1 - a.guard.block
      g.sound('metal')
    } else {
      g.stagger = 0.5
      g.sound('guardBreak')
      g.msg('¡Guardia rota!|Guard broken!')
    }
  }
  if (g.ward > 0) n *= 0.46
  if (el === items[p.gear[2]].res) n *= 0.8
  if (el === 2) g.frost = 2
  if (el === 4) g.poison = 4
  p.life = Math.max(
    0,
    p.life - Math.max(1, Math.round((n - a.armor * 0.7) * (1 + p.corruption * 0.003))),
  )
  g.immune = 0.32
  g.flash = 0.42
  g.sound('pain')
  if (origin) {
    let a = bearing(origin, p)
    walk(g.w, p, 0.28 * Math.sin(a), -0.28 * Math.cos(a))
  }
}
export function shot(g, from, yaw, el, dam, own = false, speed = 7, pitch = 0) {
  g.bolts.push({
    x: from.x,
    z: from.z,
    y: height(from.z) + (own ? 1.46 : 1.25),
    vx: Math.sin(yaw) * speed,
    vz: -Math.cos(yaw) * speed,
    vy: speed * Math.tan(pitch),
    from,
    own,
    el,
    dam,
    t: 2.65,
  })
}
export function fighting(g, dt) {
  let h = g.attack
  if (h) {
    h.left -= dt
    if (!h.hit && h.left <= h.t * (1-(h.hitAt??.42))) {
      h.hit = true
      impact(g, h)
    }
    if (h.left <= 0) g.attack = null
  }
  g.bolts = g.bolts.filter((b) => {
    let count = Math.ceil((Math.hypot(b.vx, b.vz) * dt) / 0.2)
    for (let i = 0; i < count; i++) {
      b.x += (b.vx * dt) / count
      b.z += (b.vz * dt) / count
      b.y += (b.vy * dt) / count
      if (!free(g.w, b.x, b.z, 0.04) || b.y < height(b.z)) return false
      for (let q of b.own ? g.mobs : [g.s]) {
        let dy = b.y - height(q.z)
        if (q.hp === 0 || dist(q, b) > (q.boss ? 1 : 0.6) || dy < 0 || dy > (q.boss ? 4 : 2.2)) continue
        if (b.own) hurt(g, q, b.dam * (dy > (q.boss ? 2.6 : 1.65) ? 1.35 : 1), b.el)
        else damage(g, b.dam, b.from, b.el)
        return false
      }
    }
    return (b.t -= dt) > 0
  })
}
