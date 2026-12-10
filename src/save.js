import { valid } from './rpg.js'
export const key = (i) => 'hollow404.v2.' + i
function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16)
}
export function encode(s) {
  if (!valid(s)) throw Error('state')
  let data = JSON.stringify(s)
  return JSON.stringify({ version: 2, date: Date.now(), data, checksum: hash(data) })
}
export function decode(raw) {
  if (!raw || raw.length > 800000) throw Error('size')
  const f = JSON.parse(raw)
  if (f.version === 1 && f.state) {
    f.state.seen ??= []
    f.data = JSON.stringify(f.state)
    f.checksum = hash(f.data)
  } else if (f.version !== 2) throw Error('version')
  if (typeof f.data !== 'string' || hash(f.data) !== f.checksum) throw Error('checksum')
  let s = JSON.parse(f.data)
  if (!valid(s)) throw Error('state')
  return s
}
export function save(s, i = 0, db = localStorage) {
  let k = key(i),
    raw = encode(s),
    old = db.getItem(k)
  if (old) {
    try {
      decode(old)
    } catch {
      old = null
    }
  }
  if (old) db.setItem(k + '.bak', old)
  db.setItem(k, raw)
}
export function load(i = 0, db) {
  try {
    db ??= localStorage
  } catch {
    return null
  }
  for (let suffix of ['', '.bak'])
    try {
      return { s: decode(db.getItem(key(i) + suffix)), backup: !!suffix }
    } catch {}
  return null
}
