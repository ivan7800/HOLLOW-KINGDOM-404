import { regionScores,scoreState,scoreStep,audioPosition,ambienceEvent,classicTitleStep } from './score.js'
export class Sound {
  constructor(config) {
    this.config = config
    this.next = 0
    this.fxTime = 0
    this.index = 0
    this.mode='pause'
    this.zone=-1
    this.voices=new Set()
    this.voiceGains=new Map()
    this.trackVoices=new Set()
    this.fxNodes=new Set()
  }
  init() {
    if (this.c) return this.c.resume().catch(()=>{})
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!AC)return
    let c
    try {c=this.c=new AC()} catch{return}
    const out = c.createDynamicsCompressor()
    out.connect(c.destination)
    this.fx = c.createGain()
    this.music = c.createGain()
    this.fx.connect(out)
    this.musicBus=c.createGain()
    this.music.connect(this.musicBus).connect(out)
    const delay = c.createDelay(),
      echo = c.createGain()
    delay.delayTime.value = 0.24
    echo.gain.value = 0.23
    this.fx.connect(delay)
    this.musicBus.connect(delay)
    delay.connect(echo)
    echo.connect(delay)
    echo.connect(out)
    let buf = (this.buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate)),
      data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    this.air = this.noise(3, 210, 0.075, 0, true)
    this.musicBus.gain.value=0
    this.vol()
    return c.resume().catch(()=>{})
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
    if(!loop){
      if(this.fxNodes.size>=32){n.disconnect();b.disconnect();g.disconnect();p.disconnect();return b}
      this.fxNodes.add(n)
      n.onended=()=>{this.fxNodes.delete(n);n.disconnect();b.disconnect();g.disconnect();p.disconnect()}
    }
    n.start(now, Math.random() * 0.4)
    if (!loop) n.stop(now + t)
    return b
  }
  play(name, pos, s) {
    if (!this.c || this.c.state!=='running') return
    const {pan,vol}=audioPosition(pos,s)
    let [t, f, v] = {
      step: [0.23, 310, 0.29],
      wood: [0.27, 165, 0.48],
      water: [0.47, 1220, 0.19],
      swing: [0.34, 740, 0.36],
      stone: [1.4, 125, 0.56],
      pain: [0.51, 260, 0.5],
      warn: [0.82, 128, 0.81],
      roar: [2, 97, 0.92],
      hound: [.44,185,.24],
      wings: [.36,1420,.19],
      sentinel: [.5,290,.24],
      chant: [.9,560,.18],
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
        if(this.fxNodes.size>=32){o.disconnect();gain.disconnect();p.disconnect();break}
        this.fxNodes.add(o);o.onended=()=>{this.fxNodes.delete(o);o.disconnect();gain.disconnect();p.disconnect()}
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
  tone(freq,duration,volume,cutoff,type='sine',attack=.12,track=false,q=1.2){
    if(!this.c||this.voices.size>=24||!Number.isFinite(freq))return
    const c=this.c,now=c.currentTime,o=c.createOscillator(),v=c.createGain(),b=c.createBiquadFilter()
    o.type=type;o.frequency.value=freq;b.frequency.value=cutoff;b.Q.value=q
    v.gain.setValueAtTime(.0001,now)
    v.gain.linearRampToValueAtTime(volume,now+Math.min(attack,duration*.3))
    v.gain.exponentialRampToValueAtTime(.0001,now+duration)
    o.connect(b).connect(v).connect(this.music)
    this.voices.add(o)
    this.voiceGains.set(o,v.gain)
    if(track)this.trackVoices.add(o)
    o.onended=()=>{this.voices.delete(o);this.trackVoices.delete(o);this.voiceGains.delete(o);o.disconnect();b.disconnect();v.disconnect()}
    o.start(now);o.stop(now+duration)
  }
  fadeTrack(now){
    // Retire only old music notes, not death/ending cues or sound effects.
    for(const o of this.trackVoices){
      const gain=this.voiceGains.get(o)
      if(!gain)continue
      if(typeof gain.cancelAndHoldAtTime==='function')gain.cancelAndHoldAtTime(now)
      else {const v=gain.value;gain.cancelScheduledValues(now);gain.setValueAtTime(v,now)}
      gain.setTargetAtTime(.0001,now,.18)
    }
    this.trackVoices.clear()
  }
  cue(name){
    if(!this.c||this.c.state!=='running')return
    if(name==='death'||name==='ending'){
      // Brief original harmonic cue; it does not change game state.
      for(const ratio of (name==='death'?[1,.707,.5]:[1,1.5,2]))this.tone(110*ratio,2.4,.055,380,'sine',.6)
    }
  }
  update(g,paused){
    const c=this.c
    if(!c||c.state!=='running')return
    const now=c.currentTime,s=g?.s,zone=s?.zone||0,p=regionScores[zone]||regionScores[0]
    const mode=scoreState(g,paused)
    if(mode!==this.mode||zone!==this.zone){
      this.fadeTrack(now)
      this.mode=mode;this.zone=zone;this.index=0;this.next=now+.3
      this.musicBus.gain.setTargetAtTime(mode==='pause'?.20:1,now,.28)
    }
    this.air.frequency.setTargetAtTime(p.air+22*Math.sin(now*.55),now,.2)
    if(mode!=='pause'&&g&&now>this.fxTime){
      const name=ambienceEvent(zone,s.corruption,s.sta,Math.random())
      const angle=Math.random()*Math.PI*2,distance=4+Math.random()*5
      const pos=Number.isFinite(s.x)&&Number.isFinite(s.z)&&name!=='breath'?{x:s.x+Math.sin(angle)*distance,z:s.z-Math.cos(angle)*distance}:undefined
      this.play(name,pos,s)
      this.fxTime=now+5+Math.random()*7
    }
    if(mode==='pause'||g?.ride||this.next>now)return
    if(mode==='title'){
      const step=classicTitleStep(this.index++)
      this.next=now+step.interval
      for(const voice of step.voices)this.tone(step.note*voice.ratio,step.duration,voice.volume,step.cutoff,voice.type,step.attack,true,step.q)
      return
    }
    const step=scoreStep(zone,mode,this.index++,s?.corruption||0)
    this.next=now+step.duration
    if(step.rest)return
    for(const [j,k] of step.voices.entries()){
      this.tone(step.note*k*(j===2?1+step.detune:1),step.duration*1.65,j===0?.077:.026,step.cutoff,j===1?'triangle':'sine',mode==='battle'||mode==='boss'?.055:.38,true)
    }
  }
}
