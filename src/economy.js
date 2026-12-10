import { items } from '../data/items.js'
import { grant, xp, stats } from './rpg.js'
export const category = ['w', 'd', 'a', 't', 'm', 'i']
export const ids = (slot) => Object.keys(items).filter((k) => items[k].slot === slot)
export function merchandise(zone) {
  let result = ['i0', 'i1', 'i2']
  for (let s = 0; s < 6; s++) {
    let list = ids(s)
    for (let i = 0; i < list.length; i++)
      if (Math.floor((i * 12) / list.length) === zone) result.push(list[i])
  }
  return [...new Set(result)]
}
export function buy(s, id) {
  let it = items[id]
  if (!it || s.coins < it.price || (it.slot !== 5 && s.bag[id])) return false
  s.coins -= it.price
  grant(s, id)
  return true
}
export function sell(s, id) {
  if (!s.bag[id] || s.gear.includes(id) || (s.bag[id] < 2 && items[id].slot !== 5)) return false
  s.bag[id]--
  s.coins += Math.max(1, Math.floor(items[id].price * 0.4))
  return true
}
export function upgrade(s) {
  let k = s.gear[0],
    n = s.up[k] || 0,
    cost = 12 + 8 * n
  if (n >= 6 || s.coins < cost || s.bag.i2 < n + 1) return false
  s.bag.i2 -= n + 1
  s.coins -= cost
  s.up[k] = n + 1
  return true
}
export function craft(s, mode) {
  let recipes = [
    ['i0', 2],
    ['i1', 1],
    ['i3', 3],
    ['i4', 3],
  ]
  let [k, n] = recipes[mode]
  if ((s.bag.i2 || 0) < n || !items[k]) return false
  s.bag.i2 -= n
  grant(s, k)
  return true
}
export function prize(n, k, v) {
  if (k === 'chest' && n === 0) return v ? 't0' : 'w1'
  let slot = k === 'chest' ? [0, 1][v] : [4, 3, 0, 2, 5, 1, 3, 4, 2][v]
  let list = ids(slot),
    index = Math.floor((n * list.length) / 12) + (v === 2 || v > 5 ? 1 : 0)
  return list[Math.min(list.length - 1, index)]
}
