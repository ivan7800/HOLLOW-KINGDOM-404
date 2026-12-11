import { regions } from '../data/regions.js'
import { U, cell, loc, height } from './physics.js'
import { planChamber, addChamberTiles } from './chambers.js'
import { riteSite } from './rites.js'
import { addAnnexTiles } from './annexes.js'
export function world(id, { regionalAnnexes = true } = {}) {
  const [name, sky, glow, stone, theme, [a, c, d, e], solution, clue, story, hazard] = regions[id]
  const tiles = new Map(),
    objects = [],
    solid = [],
    closed = new Set(),
    spawns = []
  const room = (p, r, type = 'hall', depth = r, cut = 1) => {
    for (let x = -r; x <= r; x++)
      for (let z = -depth; z <= depth; z++) {
        if (Math.abs(x) + Math.abs(z) > r + depth - cut) continue
        const pos = loc(x + p[0], z + p[1])
        tiles.set(cell(pos.x, pos.z), { ...pos, y: height(pos.z), type })
      }
  }
  const join = (p, q, bend = false, type = 'walk', width = 0) => {
    let [x, z] = p
    while (x !== q[0] || z !== q[1]) {
      room([x, z], width, type, width, 0)
      if ((x !== q[0] && !bend) || z === q[1]) x += Math.sign(q[0] - x)
      else z += Math.sign(q[1] - z)
    }
  }
  const S = [0, 4],
    H = [0, -4],
    G = [0, -14],
    B = [0, -23],
    L = [a[0] - 6, a[1]],
    R = [c[0] + 6, c[1]],
    J = [d[0] - 7, d[1]]
  join(S, H, false, 'bridge', 1)
  join(H, a, id % 2)
  join(H, c, !(id % 2))
  join(a, d, true)
  join(c, e, true)
  join(d, G, true)
  join(e, G, true)
  join(G, B, false, 'stairs')
  join(a, L)
  join(c, R)
  join(d, J)
  join(H, G, false, 'span')
  if (id % 3 === 1) join(S, c, false, 'tunnel')
  if (id % 3 === 2) join(e, [e[0], -20], false, 'bridge')
  room(S, 2, 'start')
  room(H, 3, 'nave', 2)
  room(G, 2, 'gate')
  room(B, 4, 'arena', 4, 2)
  for (let [i, p] of [a, c, d, e].entries())
    room(p, 2 + ((id + i) % 2), 'court', 2, (id + i) % 3 === 0 ? 2 : 1)
  room(L, 1, 'secret', 1, 0)
  room(R, 1, 'veil', 1, 0)
  room(J, 3, 'crypt', 3, 2)
  const put = (kind, p, dx = 0, dz = 0, val = 0) => {
    let pos = loc(p[0] + dx, p[1] + dz)
    let o = { kind, id: objects.length, ...pos, y: height(pos.z), val }
    objects.push(o)
    return o
  }
  const enemy = (p, x, z, n, boss = 0) => spawns.push({ ...loc(p[0] + x, p[1] + z), n, boss })
  put('back', S, 0, 1.94)
  put('altar', S, -1.18, -1)
  put('npc', S, 1.25, -1, id)
  put('tablet', S, -1, 1, 0)
  put('chest', H, -2, 0.55, 0)
  put('stone', H, 2, 0)
  put('hint', H, 0, -1.5)
  put('rune', a, 0, -1, 1)
  put('key', c, 1, 0)
  put('chest', c, -1, -1, 1)
  put('rune', d, 0, -1, 2)
  put('rune', e, 0, -1, 3)
  put('tablet', d, 1, 0, 1)
  put('lever', G, 1.3, 0.7)
  put('gate', [0, -18])
  put('next', B, 0, -3.9)
  put('spring', G, -1.3, 0)
  put('mist', a, -4, 0)
  put('cache', L, 0, 0, 0)
  put('veil', c, 4, 0)
  put('cache', R, 0, 0, 1)
  put('cache', J, 0, -1, 2)
  put('cache', B, -3, 0, 3)
  put('cache', S, 1, 1, 4)
  put('cache', e, 1, 1, 5)
  put('cache', a, 0, 1, 6)
  put('cache', d, -1, 1, 7)
  if (id % 3 === 0) put('cache', B, 3, 0, 8)
  put('lift', H, -1, -1)
  put('lift', G, -1, 1, 1)
  if (id < 8) put('npc', e, -1, 0.5, 12 + id)
  put('trap', d, 0, 1)
  put('trap', e, 1, 0, 1)
  put('trap', c, 0, 1, 2)
  if (id > 0) put('trap', a, -1, 0, 3)
  put('link', L, -1, 0, (id + 6) % 12)
  for (let p of [H, G, B, a, c, d, e, J])
    for (let sign of [-1, 1]) {
      let pos = loc(p[0] + sign * (p === B ? 2.6 : 1.42), p[1] + (p === B ? -2 : 1.48))
      if (p === B) solid.push({ ...pos, r: 0.42, type: 'pillar' })
    }
  for (let [x, z, r] of [
    [3.34, 5.1, 0.51],
    [3.69, -6.42, 0.51],
    [2, -24, 0.52],
    [2.15, -43.1, 0.51],
    [2, -49.5, 0.51],
    [3.6, -67.5, 0.51],
  ])
    for (let sign of [-1, 1]) solid.push({ x: x * sign, z, r })
  for (let p of [a, c, d, e, J])
    for (let sign of [-1, 1]) solid.push({ x: p[0] * U + sign * 2.8, z: p[1] * U - 3.9, r: 0.48 })
  enemy(H, 0, 0, (id * 3) % 40)
  enemy(a, -1, 0, (id * 3 + 1) % 40)
  enemy(c, 0, -1, (id * 3 + 2) % 40)
  enemy(d, 0, 0, (id * 3 + 3) % 40)
  enemy(e, 0, 0, (id * 3 + 4) % 40)
  if (id > 1) {
    enemy(c, -1, 1, (id * 3 + 7) % 40)
    enemy(G, 0, 0, (id * 3 + 10) % 40)
  }
  if (id === 10) enemy(d, -1, 0, 38)
  if (id === 11) enemy(e, 1, -1, 39)
  enemy(B, 0, 0, id, 1)
  enemy(J, 0, 0, id < 8 ? id + 12 : (id + 25) % 40, id < 8 ? 2 : 0)
  const site=riteSite(tiles,solid,objects,spawns)
  const rite=put('rite',[site.x/U,site.z/U],0,0,id)
  const chamber=planChamber({id,tiles,solid,closed,objects,spawns,S},rite)
  addChamberTiles(tiles,chamber)
  const secretDoor=put('secretDoor',chamber.door,0,0,id)
  secretDoor.axis=chamber.axis
  const relic=put('relic',chamber.treasure,0,0,id)
  const annex=regionalAnnexes?addAnnexTiles({id,tiles,solid,objects}):null
  return {
    annex, chamber, secretDoor, relic,
    id,
    rite,
    name,
    sky,
    stone,
    glow,
    theme,
    tiles,
    solid,
    closed,
    objects,
    spawns,
    solution,
    clue,
    story,
    hazard,
    S,
    H,
    G,
    B,
    a,
    c,
    d,
    e,
    J,
    L,
    R,
  }
}
export function sync(w, r, p) {
  w.closed.clear()
  for (let o of w.objects)
    if (
      (o.kind === 'secretDoor' && r.rite !== 2) ||
      (o.kind === 'gate' && !r.open) ||
      (o.kind === 'mist' && !r.mist) ||
      (o.kind === 'veil' && p.corruption < 35 && !r.veil)
    )
      w.closed.add(cell(o.x, o.z))
  if (!r.bridge) for (let z = -7; z >= -11; z--) w.closed.add('0,' + z)
}
