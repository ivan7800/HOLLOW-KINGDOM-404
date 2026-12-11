import { clamp, wrap } from './math.js'
import { keyboardDefaults,padDefaults,cleanBindings,keyboardAction,padAction } from './bindings.js'
import { TouchControls, deadzone } from './touch.js'
export const defaults = {
  en: 0,
  sens: 50,
  fov: 72,
  quality: 2,
  bob: 38,
  scale: 90,
  brightness: 103,
  fx: 65,
  music: 42,
  guide: 1,
  tutorial: 1,
  sub: 1,
  large: 0,
  invert: 0,
  touch: 0,
  touchSize: 100,
  touchOpacity: 70,
  touchSens: 55,
  leftHand: 0,
  padDead: 18,
  padGlyph: 0,
  keyCombat: keyboardDefaults,
  padCombat: padDefaults,
  padSens: 50,
  haptics: 0,
  adaptive: 0,
  targetFps: 60,
}
export function config() {
  let c = { ...defaults,keyCombat:[...keyboardDefaults],padCombat:[...padDefaults] }
  try {
    let v = JSON.parse(localStorage.getItem('hk404.config'))
    const ranges = {
      quality: [0, 4],
      guide: [0, 2],
      padGlyph: [0, 2],
      touch: [0, 2],
      touchSize: [80, 120],
      touchOpacity: [25, 100],
      touchSens: [10, 100],
      padDead: [5, 35],
      padSens: [10, 100],
      targetFps: [30, 60],
      sens: [10, 100],
      fov: [52, 100],
      bob: [0, 100],
      scale: [50, 100],
      brightness: [65, 145],
      fx: [0, 100],
      music: [0, 100],
    }
    for (let k of Object.keys(c)) {
      if(k==='keyCombat'||k==='padCombat')continue
      let [a, b] = ranges[k] || [0, 1]
      if (Number.isInteger(v[k]) && v[k] >= a && v[k] <= b) c[k] = v[k]
    }
    c.keyCombat=cleanBindings(v.keyCombat,keyboardDefaults)
    c.padCombat=cleanBindings(v.padCombat,padDefaults)
  } catch {}
  c.keyCombat??=[...keyboardDefaults]
  c.padCombat??=[...padDefaults]
  return c
}
const keys = {
  KeyE: 'act',
  KeyF: 'magic',
  KeyQ: 'use',
  Space: 'dodge',
  KeyI: 'bag',
  KeyM: 'map',
  KeyJ: 'book',
  Escape: 'pause',
  Tab: 'pause',
  KeyH: 'help',
  KeyG: 'guide',
  KeyV: 'swap',
  KeyR: 'heavy',
  KeyX: 'light',
  KeyC: 'block',
  KeyP: 'pause',
  ShiftLeft: 'run',
  ShiftRight: 'run',
}
export class Controls {
  constructor(canvas, cfg, api) {
    this.cfg = cfg
    this.api = api
    this.canvas = canvas
    this.held = {}
    this.padHeld = {}
    this.pressed = {}
    this.last = []
    this.stick = [0, 0, 0, 0]
    this.gamepad = false
    let press = (k, v) => {
      if (v && !this.held[k]) {
        this.pressed[k] = true
        api.action(k)
      }
      this.held[k] = v
    }
    this.touch = new TouchControls(cfg, api, (k) => {
      this.gamepad = false
      this.pressed[k] = true
      api.action(k)
    }, (dx, dy) => {
      if (!api.play()) return
      this.gamepad = false
      const p = api.player(), rate = 0.0009 + cfg.touchSens * 0.000045
      p.yaw = wrap(p.yaw + clamp(dx, -120, 120) * rate)
      p.pitch = clamp(p.pitch - clamp(dy, -120, 120) * rate * (cfg.invert ? -1 : 1), -1.24, 1.24)
    })
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.code === 'F5' || e.code === 'F12') return
      if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
      if (e.repeat) return
      this.gamepad = false
      if (!api.play()) {
        if (['Escape', 'Tab', 'Backspace'].includes(e.code)) api.back()
        else if (
          ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Space', 'Tab'].includes(e.code)
        ) {
          e.preventDefault()
          api.nav(e.code)
        } else if (['KeyM', 'KeyI', 'KeyJ', 'KeyH'].includes(e.code)) api.back()
        return
      }
      press(keyboardAction(e.code,cfg,keys[e.code] || e.code), true)
    })
    addEventListener('keyup', (e) => press(keyboardAction(e.code,cfg,keys[e.code] || e.code), false))
    canvas.addEventListener('mousedown', (e) => {
      if (!api.play() || this.touch.enabled()) return
      this.gamepad = false
      if (!document.pointerLockElement) {
        this.lock()
        return
      }
      press(['light', 'heavy', 'block'][e.button], true)
    })
    addEventListener('mouseup', (e) => press(['light', 'heavy', 'block'][e.button], false))
    canvas.oncontextmenu = (e) => e.preventDefault()
    addEventListener('mousemove', (e) => {
      if (api.play() && document.pointerLockElement === canvas) {
        // Cursor warps during recapture are not camera input.
        if (
          performance.now() < this.ignoreMotionUntil ||
          Math.abs(e.movementX) > 230 ||
          Math.abs(e.movementY) > 230
        )
          return
        let p = api.player(),
          rate = 0.00065 + cfg.sens * 0.000036
        p.yaw = wrap(p.yaw + clamp(e.movementX, -250, 250) * rate)
        p.pitch = clamp(
          p.pitch - clamp(e.movementY, -250, 250) * rate * (cfg.invert ? -1 : 1),
          -1.24,
          1.24,
        )
      }
    })
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === canvas) this.ignoreMotionUntil = performance.now() + 160
      if (!document.pointerLockElement && api.play() && !this.gamepad && !this.touch.enabled()) api.action('pause')
    })
    addEventListener('blur', () => {
      this.reset()
      if (api.play()) api.action('pause')
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.reset()
        if (api.play()) api.action('pause')
      }
    })
  }
  lock() {
    if (this.touch.enabled() || this.gamepad) return
    try {
      this.ignoreMotionUntil = performance.now() + 160
      this.canvas.requestPointerLock()?.catch(() => {})
    } catch {}
  }
  reset() {
    this.held = {}
    this.padHeld = {}
    this.pressed = {}
    this.stick = [0, 0, 0, 0]
    this.touch.reset()
  }
  rumble(name) {
    if (!this.cfg.haptics || !this.gamepad || !this.api.play()) return
    const effects={metal:[75,.22,.35],fleshImpact:[65,.24,.14],heavyImpact:[110,.57,.30],parry:[90,.25,.65],guardBreak:[160,.65,.42],poiseBreak:[120,.42,.45],pain:[130,.55,.24]}
    const effect=effects[name]
    if(!effect)return
    try {
      const actuator=Array.from(navigator.getGamepads?.()||[]).find(Boolean)?.vibrationActuator
      if(!actuator?.playEffect)return
      Promise.resolve(actuator.playEffect('dual-rumble',{duration:effect[0],strongMagnitude:effect[1],weakMagnitude:effect[2]})).catch(()=>{})
    } catch {}
  }
  pad() {
    let g
    try {
      g = Array.from(navigator.getGamepads?.() || []).find(Boolean)
    } catch {
      return
    }
    if (!g) {
      if (this.connected) {
        this.padHeld = {}
        this.stick = [0, 0, 0, 0]
        this.gamepad = false
        this.connected = false
        this.padId = ''
        this.last = []
      }
      return
    }
    const id=g.id||''
    if(this.connected&&this.padId!==id){this.padHeld={};this.last=[];this.stick=[0,0,0,0]}
    this.connected = true
    this.padId=id
    this.stick = [0, 1, 2, 3].map((i) => deadzone(g.axes[i], this.cfg.padDead / 100))
    if (this.stick.some((v) => Math.abs(v) > 0.12)) this.gamepad = true
    let down = g.buttons.map((b) => b.pressed || b.value > 0.48)
    down[12] ||= this.stick[1] < -0.55
    down[13] ||= this.stick[1] > 0.55
    down[14] ||= this.stick[0] < -0.55
    down[15] ||= this.stick[0] > 0.55
    let playing = this.api.play()
    this.padHeld = {}
    for (let [j, base] of [
      'act',
      'dodge',
      'use',
      'heavy',
      'block',
      'light',
      'magic',
      'heavy',
      'map',
      'pause',
      'run',
      'swap',
      'guide',
      'bag',
      'book',
      'help',
    ].entries()) {
      const k=padAction(j,this.cfg,base)
      if (this.api.play() !== playing) break
      if (down[j] && !this.last[j]) {
        this.gamepad = true
        if (playing) {
          if (j < 12 || g.buttons[j]?.pressed) {
            this.api.action(k)
            this.pressed[k] = true
          }
        } else if (j === 1 || j === 9) this.api.back()
        else if (j === 0 || j >= 12)
          this.api.nav(j ? 'Arrow' + ['Up', 'Down', 'Left', 'Right'][j - 12] : 'Enter')
      }
      if (
        playing &&
        ['block', 'light', 'heavy', 'run', 'magic'].includes(k) &&
        down[j]
      )
        this.padHeld[k] = true
    }
    this.last = down
  }
  sample() {
    let h = { ...this.held },
      a = this.stick,
      t = this.touch.state,
      on = (k) => (h[k] || this.padHeld[k] || t.held(k) ? 1 : 0)
    let i = {
      x: clamp(on('KeyD') - on('KeyA') + a[0] + t.x, -1, 1),
      z: clamp(on('KeyW') - on('KeyS') - a[1] + t.z, -1, 1),
      turn: (on('ArrowRight') - on('ArrowLeft')) * (1.22 + this.cfg.sens * 0.026) + a[2] * (1.22 + this.cfg.padSens * 0.026),
      look: (on('ArrowUp') - on('ArrowDown') - a[3] * (0.5 + this.cfg.padSens / 100)) * (this.cfg.invert ? -1 : 1) * 1.65,
    }
    for (let k of ['dodge', 'light', 'heavy', 'block', 'use', 'run', 'magic'])
      i[k] = this.pressed[k] || (!['dodge', 'use'].includes(k) && Boolean(on(k)))
    this.pressed = {}
    return i
  }
}
