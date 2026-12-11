import { valid } from './rpg.js'
export const MAX_SAVE_LENGTH = 800000
// Imports are untrusted; reject prototype-sensitive keys and excessive nesting before validation.
function parseSave(raw){
 const value=JSON.parse(raw),stack=[[value,0]]
 while(stack.length){
  const [v,depth]=stack.pop()
  if(v===null||typeof v!=='object')continue
  if(depth>32)throw Error('depth')
  for(const k of Object.keys(v)){
   if(['__proto__','constructor','prototype'].includes(k))throw Error('reserved key')
   stack.push([v[k],depth+1])
  }
 }
 return value
}
export const key = (i) => 'hollow404.v2.' + i
function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16)
}
export function encode(s) {
  if (!valid(s)) throw Error('state')
  let data = JSON.stringify(s)
  if(data.length>MAX_SAVE_LENGTH)throw Error('size')
  parseSave(data)
  const raw = JSON.stringify({ version: 2, date: Date.now(), data, checksum: hash(data) })
  if (raw.length > MAX_SAVE_LENGTH) throw Error('size')
  return raw
}
export function decode(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > MAX_SAVE_LENGTH) throw Error('size')
  const f = parseSave(raw)
  if (!f || typeof f !== 'object' || Array.isArray(f)) throw Error('version')
  if (f.version === 1 && f.state) {
    f.state.seen ??= []
    f.data = JSON.stringify(f.state)
    f.checksum = hash(f.data)
  } else if (f.version !== 2) throw Error('version')
  if (typeof f.data !== 'string' || hash(f.data) !== f.checksum) throw Error('checksum')
  let s = parseSave(f.data)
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
