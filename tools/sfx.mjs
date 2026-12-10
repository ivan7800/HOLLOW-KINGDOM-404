import { browser } from '../tests/launch.mjs'
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
let module = await build({
  entryPoints: ['src/audio.js'],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'AudioKit',
})
const b = await browser(),
  root = 'assets/sfx'
mkdirSync(root, { recursive: true })
try {
  let page = await b.newPage()
  await page.addScriptTag({ content: module.outputFiles[0].text })
  for (let name of [
    'step',
    'wood',
    'water',
    'swing',
    'stone',
    'pain',
    'warn',
    'roar',
    'metal',
    'parry',
    'magic',
    'wind',
    'whisper',
    'drip',
    'breath',
    'creak',
  ]) {
    let raw = await page.evaluate(async (name) => {
      const sound = new AudioKit.Sound({ fx: 100, music: 0 }),
        c = (sound.c = new OfflineAudioContext(1, 44100 * 3, 44100))
      sound.fx = c.createGain()
      sound.fx.connect(c.destination)
      const buf = (sound.buf = c.createBuffer(1, 44100 * 4, 44100)),
        data = buf.getChannelData(0)
      let seed = 405
      for (let i = 0; i < data.length; i++) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
        data[i] = seed / 2147483648 - 1
      }
      sound.play(name)
      const rendered = await c.startRendering(),
        a = rendered.getChannelData(0)
      let n = a.length
      while (n > 4096 && Math.abs(a[n - 1]) < 0.00001) n--
      let bytes = new Uint8Array(n * 2),
        view = new DataView(bytes.buffer)
      for (let i = 0; i < n; i++) view.setInt16(i * 2, 32767 * Math.max(-1, Math.min(a[i], 1)), true)
      let s = ''
      for (let i = 0; i < bytes.length; i += 10000)
        s += String.fromCharCode(...bytes.slice(i, i + 10000))
      return btoa(s)
    }, name)
    const pcm = Buffer.from(raw, 'base64'),
      h = Buffer.alloc(44)
    h.write('RIFF')
    h.writeUInt32LE(36 + pcm.length, 4)
    h.write('WAVEfmt ', 8)
    h.writeUInt32LE(16, 16)
    h.writeUInt16LE(1, 20)
    h.writeUInt16LE(1, 22)
    h.writeUInt32LE(44100, 24)
    h.writeUInt32LE(88200, 28)
    h.writeUInt16LE(2, 32)
    h.writeUInt16LE(16, 34)
    h.write('data', 36)
    h.writeUInt32LE(pcm.length, 40)
    assert(pcm.some((x) => x !== 0))
    writeFileSync(root + '/' + name + '.wav', Buffer.concat([h, pcm]))
  }
  console.log('16 PCM effects exported')
} finally {
  await b.close()
}
