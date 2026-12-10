import { clamp, wrap } from './math.js'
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
  sub: 1,
  large: 0,
  invert: 0,
}
export function config() {
  let c = { ...defaults }
  try {
    let v = JSON.parse(localStorage.getItem('hk404.config'))
    const ranges = {
      quality: [0, 4],
      sens: [10, 100],
      fov: [52, 100],
      bob: [0, 100],
      scale: [50, 100],
      brightness: [65, 145],
      fx: [0, 100],
      music: [0, 100],
    }
    for (let k of Object.keys(c)) {
      let [a, b] = ranges[k] || [0, 1]
      if (Number.isInteger(v[k]) && v[k] >= a && v[k] <= b) c[k] = v[k]
    }
  } catch {}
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
      press(keys[e.code] || e.code, true)
    })
    addEventListener('keyup', (e) => press(keys[e.code] || e.code, false))
    canvas.addEventListener('mousedown', (e) => {
      if (!api.play()) return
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
      if (!document.pointerLockElement && api.play() && !this.gamepad) api.action('pause')
    })
    addEventListener('blur', () => {
      this.reset()
      if (api.play()) api.action('pause')
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && api.play()) api.action('pause')
    })
  }
  lock() {
    try {
      this.ignoreMotionUntil = performance.now() + 160
      this.canvas.requestPointerLock()?.catch(() => {})
    } catch {}
  }
  reset() {
    this.held = {}
    this.pressed = {}
    this.stick = [0, 0, 0, 0]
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
        this.reset()
        this.connected = false
        this.last = []
      }
      return
    }
    this.connected = true
    let axis = (n) => (Math.abs(n || 0) > 0.18 ? (Math.sign(n) * (Math.abs(n) - 0.18)) / 0.82 : 0)
    this.stick = [0, 1, 2, 3].map((i) => axis(g.axes[i]))
    let down = g.buttons.map((b) => b.pressed || b.value > 0.48)
    down[12] ||= this.stick[1] < -0.55
    down[13] ||= this.stick[1] > 0.55
    down[14] ||= this.stick[0] < -0.55
    down[15] ||= this.stick[0] > 0.55
    let playing = this.api.play()
    for (let [j, k] of [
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
        (down[j] || this.last[j])
      )
        this.held[k] = k === 'heavy' ? down[3] || down[7] : down[j]
    }
    this.last = down
  }
  sample() {
    let h = this.held,
      a = this.stick,
      on = (k) => (h[k] ? 1 : 0)
    let i = {
      x: on('KeyD') - on('KeyA') + a[0],
      z: on('KeyW') - on('KeyS') - a[1],
      turn: (on('ArrowRight') - on('ArrowLeft') + a[2]) * (1.22 + this.cfg.sens * 0.026),
      look: (on('ArrowUp') - on('ArrowDown') - a[3]) * (this.cfg.invert ? -1 : 1) * 1.65,
    }
    for (let k of ['dodge', 'light', 'heavy', 'block', 'use', 'run', 'magic'])
      i[k] = this.pressed[k] || (!['dodge', 'use'].includes(k) && h[k])
    this.pressed = {}
    return i
  }
}
