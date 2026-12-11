// Arrangement of the beginning of Dies irae, Graduale Romanum (Vatican, 1908), p. 83*.
// Relative durations and orchestration for this game. No sampled performances.
const chant = [
  5, 4, 5, 2, 4, 0, 2, 2, 5, 5, 7, 5, 4, 2, 4, 5, 4, 2, 0, 0, 4, 5, 7, 5, 4, 2, 0, 2, 4, 2, 2,
]
export class Sound {
  constructor(config) {
    this.config = config
    this.next = 0
    this.fxTime = 0
    this.index = 0
  }
  init() {
    if (this.c) return this.c.resume()
    let c = (this.c = new AudioContext()),
      out = c.createDynamicsCompressor()
    out.connect(c.destination)
    this.fx = c.createGain()
    this.music = c.createGain()
    this.fx.connect(out)
    this.music.connect(out)
    const delay = c.createDelay(),
      echo = c.createGain()
    delay.delayTime.value = 0.24
    echo.gain.value = 0.23
    this.fx.connect(delay)
    this.music.connect(delay)
    delay.connect(echo)
    echo.connect(delay)
    echo.connect(out)
    let buf = (this.buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate)),
      data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    this.air = this.noise(3, 210, 0.075, 0, true)
    this.vol()
  }
  vol() {
    if (!this.c) return
    this.music.gain.value = this.config.music / 100
    this.fx.gain.value = this.config.fx / 100
  }
  noise(t, f, v, pan = 0, loop = false, kind = 'bandpass') {
    let c = this.c,
      now = c.currentTime,
      n = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain(),
      p = c.createStereoPanner()
    n.buffer = this.buf
    n.loop = loop
    b.type = kind
    b.frequency.value = f
    b.Q.value = 0.8
    p.pan.value = pan
    g.gain.value = loop ? v : 0.001
    if (!loop) {
      g.gain.linearRampToValueAtTime(v, now + 0.025)
      g.gain.exponentialRampToValueAtTime(0.0001, now + t)
    }
    n.connect(b).connect(g).connect(p).connect(this.fx)
    n.start(now, Math.random() * 0.4)
    if (!loop) n.stop(now + t)
    return b
  }
  play(name, pos, s) {
    if (!this.c) return
    let pan = 0,
      vol = 1
    if (pos && s) {
      pan = Math.sin(Math.atan2(pos.x - s.x, s.z - pos.z) - s.yaw)
      vol = Math.min(1, 5 / Math.max(1, Math.hypot(s.x - pos.x, s.z - pos.z)))
    }
    let [t, f, v] = {
      step: [0.23, 310, 0.29],
      wood: [0.27, 165, 0.48],
      water: [0.47, 1220, 0.19],
      swing: [0.34, 740, 0.36],
      stone: [1.4, 125, 0.56],
      pain: [0.51, 260, 0.5],
      warn: [0.82, 128, 0.81],
      roar: [2, 97, 0.92],
      metal: [0.44, 3900, 0.28],
      fleshImpact: [.21,420,.37],
      heavyImpact: [.39,160,.58],
      guardBreak: [.68,2100,.47],
      poiseBreak: [.45,240,.48],
      parry: [1.4, 5100, 0.29],
      magic: [1.3, 1900, 0.2],
      wind: [2.5, 167, 0.19],
      whisper: [2, 1450, 0.07],
      echo: [2.4, 810, .16],
      spectralStep: [1.65, 155, .18],
      bell: [3.1, 980, .19],
      drip: [0.3, 2450, 0.12],
      breath: [1.5, 530, 0.13],
      creak: [1, 430, 0.14],
    }[name] || [0.3, 200, 0.1]
    if(name==='bell'){
      const c=this.c,now=c.currentTime
      for(const [i,h] of [1,2.01,2.76].entries()){
        const o=c.createOscillator(),gain=c.createGain(),p=c.createStereoPanner()
        o.type='sine';o.frequency.value=196*h;p.pan.value=pan
        gain.gain.setValueAtTime(.0001,now)
        gain.gain.exponentialRampToValueAtTime(.10*vol/(i+1),now+.035)
        gain.gain.exponentialRampToValueAtTime(.0001,now+2.8)
        o.connect(gain).connect(p).connect(this.fx);o.start(now);o.stop(now+2.9)
      }
      return
    }
    let b = this.noise(t, f, v * vol, pan)
    b.frequency.exponentialRampToValueAtTime(
      f * (['magic', 'drip', 'creak'].includes(name) ? 2.5 : 0.35),
      this.c.currentTime + t * 0.88,
    )
    if (['metal', 'parry', 'stone', 'warn', 'drip', 'creak'].includes(name)) {
      b.Q.value = 9
      this.noise(0.19, 180, 0.39 * vol, pan)
    }
  }
  update(g, paused) {
    let c = this.c
    if (!c) return
    let now = c.currentTime,
      s = g?.s,
      zone = s?.zone || 0,
      alert = g?.danger && !paused
    this.air.frequency.value = 135 + 52 * Math.sin(now * 0.6) + zone * 9
    if (now > this.fxTime) {
      this.play(
        s?.sta < 20
          ? 'breath'
          : s?.corruption >= 35
            ? 'whisper'
            : ['wind', 'drip', 'creak'][Math.floor(Math.random() * 3)],
      )
      this.fxTime = now + 3 + Math.random() * 5
    }
    if (this.next > now || paused || g?.ride) return
    let i = this.index++ % chant.length,
      t = (alert ? 0.46 : 1.52) * (1 - zone * 0.014) * ([7, 19, 30].includes(i) ? 2 : 1)
    this.next = now + t + (i === 30 ? 7 : 0)
    let freq = 130.813 * 2 ** ((chant[i] - [0, 3, 5, 2, 7, 1, 4, 6, 9, 8, 3, 5][zone]) / 12)
    let voices = alert ? [1, 2, 0.5] : [1, 0.5, 1.004]
    if (s?.corruption > 49) voices.push(0.502)
    for (let [j, k] of voices.entries()) {
      let o = c.createOscillator(),
        v = c.createGain(),
        b = c.createBiquadFilter()
      o.type = (j + zone) % 3 === 0 ? 'triangle' : j === 2 ? 'sawtooth' : 'sine'
      o.frequency.value = freq * k
      b.frequency.value = (alert ? 740 : 390) + zone * 13
      b.Q.value = 1.7
      v.gain.value = 0.0001
      v.gain.linearRampToValueAtTime(j === 0 ? 0.093 : 0.042, now + (alert ? 0.04 : 0.43))
      v.gain.exponentialRampToValueAtTime(0.0001, now + t * 2.25)
      o.connect(b).connect(v).connect(this.music)
      o.start()
      o.stop(now + t * 2.25)
    }
  }
}
