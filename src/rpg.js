import { items } from '../data/items.js'
import { regions } from '../data/regions.js'
import { clamp } from './math.js'
import { validChronicle } from './chronicle.js'
import { weaponMastery,spellMastery } from './mastery.js'
export function initial() {
  return {
    ngCycle: 0,
    cycleComplete: false,
    zone: 0,
    x: 0,
    z: 11,
    yaw: 0,
    pitch: 0,
    life: 120,
    mana: 64,
    sta: 100,
    level: 1,
    points: 0,
    attrs: [1, 1, 1, 1, 1, 1, 1],
    corruption: 0,
    coins: 18,
    xp: 0,
    time: 0,
    up: {},
    bag: { w0: 1, w2: 1, d0: 1, a0: 1, m0: 1, m1: 1, i0: 4, i1: 2, i2: 3 },
    gear: ['w0', 'd0', 'a0', null, 'm0', 'i0'],
    zones: {},
    quests: {},
    seen: [],
    codex: [],
    ends: [],
    deaths: 0,
  }
}
export function record() {
  return {
    taken: [],
    dead: [],
    marks: [],
    runes: '',
    bridge: false,
    open: false,
    mist: false,
    veil: false,
    key: false,
    stone: 0,
    boss: false,
    side: false,
    read: [],
    rite: 0,
  }
}
export function stats(s) {
  let a = s.attrs.slice(),
    t = items[s.gear[3]]
  if (t) a[t.attr] += t.bonus
  let [v, r, f, d, i, w, p] = a
  return {
    hp: 108 + 12 * v,
    mp: 56 + w * 8,
    st: 94 + r * 6,
    str: f,
    dex: d,
    int: i,
    will: w,
    per: p,
    armor: items[s.gear[2]].armor,
    blade: items[s.gear[0]],
    guard: items[s.gear[1]],
    spell: items[s.gear[4]],
    mastery: weaponMastery(items[s.gear[0]].style,a),
    spellMastery: spellMastery(a),
  }
}
export function rest(s) {
  let a = stats(s)
  s.life = a.hp
  s.mana = a.mp
  s.sta = a.st
}
export function grant(s, k, n = 1) {
  if (items[k]) s.bag[k] = (s.bag[k] || 0) + n
}
export function equip(s, k) {
  let it = items[k]
  if (!it || !s.bag[k] || it.effect === 'ore') return false
  s.gear[it.slot] = k
  return true
}
export const target = (s) => 60 + s.level * 25
export function xp(s, n) {
  s.xp += n
  while (s.xp >= target(s)) {
    s.xp -= target(s)
    s.points += 2
    s.level++
    rest(s)
  }
}
const num = (v, lo = 0, hi = 1e8) => Number.isFinite(v) && v >= lo && v <= hi,
  int = (v, max = 1e6) => num(v, 0, max) && Number.isInteger(v),
  arr = (x, max) => Array.isArray(x) && x.length <= max && x.every((v) => int(v, max)),
  obj = (x) => x && Object.getPrototypeOf(x) === Object.prototype
const indexList = (values, len) =>
  Array.isArray(values) &&
  values.length <= len &&
  new Set(values).size === values.length &&
  values.every((v) => int(v, len - 1))
function validZone(r, zone) {
  if (!obj(r) || !indexList(r.taken, 48) || !indexList(r.dead, 92) || !indexList(r.read, 2))
    return false
  if (
    !Array.isArray(r.marks) ||
    r.marks.length > 600 ||
    !r.marks.every((m) => typeof m === 'string' && /^-?\d{1,2},-?\d{1,2}$/.test(m))
  )
    return false
  if (
    !['bridge', 'open', 'mist', 'veil', 'key', 'boss', 'side'].every(
      (f) => typeof r[f] === 'boolean',
    ) ||
    !int(r.stone, 2)
  )
    return false
  // Old schema-2 saves omit rite. New saves accept only 0/1/2.
  if (Object.hasOwn(r,'rite') && !int(r.rite,2)) return false
  if (Object.hasOwn(r,'annexClaimed') && typeof r.annexClaimed!=='boolean') return false
  if (Object.hasOwn(r,'inscriptionRead') && typeof r.inscriptionRead!=='boolean') return false
  if (Object.hasOwn(r,'tutorial') && (zone!==0 || !int(r.tutorial,127))) return false
  const solution = regions[zone][6]
  return (
    typeof r.runes === 'string' &&
    solution.startsWith(r.runes) &&
    (!r.open || (r.key && r.runes === solution)) &&
    (!r.side || zone < 8)
  )
}
export function valid(s) {
  try {
    if (
      !obj(s) ||
      !int(s.zone, regions.length - 1) ||
      !['x', 'z', 'yaw', 'pitch'].every((k) => num(s[k], -500, 500))
    )
      return false
    if (
      !['life', 'mana', 'sta', 'time'].every((k) => num(s[k])) ||
      !['level', 'points', 'coins', 'xp', 'deaths'].every((k) => int(s[k], 1e8)) ||
      !s.level ||
      s.life <= 0 ||
      !num(s.corruption, 0, 100)
    )
      return false
    if(Object.hasOwn(s,'chronicle')&&!validChronicle(s.chronicle,s.time))return false
    if(Object.hasOwn(s,'ngCycle')&&(!int(s.ngCycle,2)||typeof s.cycleComplete!=='boolean'))return false
    if(Object.hasOwn(s,'cycleComplete')&&(!Object.hasOwn(s,'ngCycle')||typeof s.cycleComplete!=='boolean'))return false
    if(s.cycleComplete&&(!s.zones?.[11]?.boss||!s.ends?.length))return false
    if (!arr(s.attrs, 9999) || s.attrs.length !== 7 || !Array.isArray(s.gear) || s.gear.length !== 6)
      return false
    if (
      ![s.bag, s.up].every(
        (o) => obj(o) && Object.keys(o).every((k) => Object.hasOwn(items, k) && int(o[k])),
      )
    )
      return false
    if (!['i0', 'i1', 'i2'].every((k) => Object.hasOwn(s.bag, k))) return false
    if (
      !s.gear.every(
        (k, i) =>
          (k === null && i === 3) ||
          (typeof k === 'string' &&
            Object.hasOwn(items, k) &&
            items[k].slot === i &&
            Object.hasOwn(s.bag, k) &&
            (i === 5 ? items[k].effect !== 'ore' : s.bag[k] > 0)),
      )
    )
      return false
    if (!indexList(s.seen, 60) || !indexList(s.codex, 24) || !indexList(s.ends, 5)) return false
    if (
      !obj(s.quests) ||
      !Object.entries(s.quests).every(([k, v]) => /^(\d|1\d|2[0-4])$/.test(k) && [1, 2].includes(v))
    )
      return false
    return (
      obj(s.zones) &&
      Object.entries(s.zones).every(([k, r]) => /^(\d|1[01])$/.test(k) && validZone(r, +k))
    )
  } catch {
    return false
  }
}
