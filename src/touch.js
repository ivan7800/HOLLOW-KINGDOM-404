// Pointer ownership is independent from mouse, keyboard and Gamepad API.
export function deadzone(value, threshold = 0.18) {
  const v = Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0
  const d = Number.isFinite(threshold) ? Math.max(0, Math.min(0.95, threshold)) : 0.18
  return Math.abs(v) <= d ? 0 : Math.sign(v) * (Math.abs(v) - d) / (1 - d)
}
export class TouchState {
  constructor() { this.reset() }
  reset() { this.pointers = new Map(); this.x = 0; this.z = 0 }
  begin(id, role) {
    if (this.pointers.has(id) || [...this.pointers.values()].includes(role)) return false
    this.pointers.set(id, role)
    return true
  }
  move(id, dx, dy, radius) {
    if (this.pointers.get(id) !== 'move' || !(radius > 0)) return false
    const scale = Math.max(radius, Math.hypot(dx, dy))
    this.x = dx / scale
    this.z = -dy / scale
    return true
  }
  end(id) {
    if (this.pointers.get(id) === 'move') this.x = this.z = 0
    this.pointers.delete(id)
  }
  held(role) { return [...this.pointers.values()].includes(role) }
}
const actions = [
  ['pause','Ⅱ','Pause'], ['bag','Equipo','Gear'], ['map','Mapa','Map'],
  ['book','Diario','Journal'], ['guide','Guía','Guide'], ['help','?','Help'],
  ['act','Usar','Use'], ['light','Atacar','Attack'], ['heavy','Fuerte','Heavy'],
  ['block','Bloquear','Block'], ['dodge','Esquivar','Dodge'], ['magic','Magia','Spell'],
  ['use','Poción','Potion'], ['run','Correr','Run'], ['swap','Cambiar','Swap'],
]
export class TouchControls {
  constructor(cfg, api, action, look) {
    this.cfg = cfg
    this.api = api
    this.state = new TouchState()
    this.media = window.matchMedia('(pointer: coarse)')
    this.captures = new Map()
    this.root = document.createElement('div')
    this.root.id = 'touch-controls'
    this.root.hidden = true
    this.root.setAttribute('role','group')
    this.root.setAttribute('aria-label','Touch controls')
    const make = (cls, parent=this.root) => {
      const el = document.createElement('div')
      el.className = cls
      parent.append(el)
      return el
    }
    const zone = make('hk-look')
    const stick = make('hk-stick')
    this.knob = make('hk-knob', stick)
    const menu = make('hk-touch-menu'), combat = make('hk-touch-actions')
    this.buttons = actions.map(([role,es,en],index) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.tabIndex = -1
      el.dataset.touchAction = role
      ;(index < 6 ? menu : combat).append(el)
      this.bind(el, role, null, null, () => action(role))
      return {el,es,en}
    })
    this.bind(stick, 'move', (e) => {
      const b = stick.getBoundingClientRect()
      this.moveOrigin = {x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2}
      this.moveStick(e)
    }, (e) => this.moveStick(e))
    this.bind(zone, 'look', (e) => { this.lastLook = {x:e.clientX,y:e.clientY} }, (e) => {
      if (!this.lastLook) return
      look(e.clientX-this.lastLook.x,e.clientY-this.lastLook.y)
      this.lastLook={x:e.clientX,y:e.clientY}
    })
    document.body.append(this.root)
    window.addEventListener('orientationchange', () => this.reset())
    window.addEventListener('resize', () => this.reset())
    this.sync()
  }
  enabled() { return this.cfg.touch === 1 || (this.cfg.touch !== 2 && this.media.matches) }
  sync() {
    const visible = this.enabled() && this.api.play()
    if (!visible && !this.root.hidden) this.reset()
    this.root.hidden = !visible
    document.documentElement.classList.toggle('hk-touch-playing', visible)
    const key = [this.cfg.en,this.cfg.leftHand,this.cfg.touchSize,this.cfg.touchOpacity].join(':')
    if (key === this.lastSettings) return
    this.lastSettings=key
    this.root.classList.toggle('hk-left-hand', Boolean(this.cfg.leftHand))
    this.root.style.setProperty('--touch-size', (this.cfg.touchSize || 100)/100)
    this.root.style.setProperty('--touch-opacity', (this.cfg.touchOpacity || 70)/100)
    for (const {el,es,en} of this.buttons) {
      el.textContent = this.cfg.en ? en : es
      el.setAttribute('aria-label', el.textContent)
    }
  }
  bind(el,role,start,move,action) {
    el.addEventListener('pointerdown', e => {
      if (!this.api.play() || this.root.hidden || !this.state.begin(e.pointerId,role)) return
      e.preventDefault()
      this.captures.set(e.pointerId,el)
      try { el.setPointerCapture(e.pointerId) } catch {}
      el.classList.add('hk-held')
      start?.(e)
      action?.()
    })
    el.addEventListener('pointermove', e => {
      if (this.state.pointers.get(e.pointerId)!==role) return
      e.preventDefault()
      move?.(e)
    })
    const end = e => {
      if (this.state.pointers.get(e.pointerId)!==role) return
      this.state.end(e.pointerId)
      this.captures.delete(e.pointerId)
      el.classList.remove('hk-held')
      if (role==='move') this.center()
      if (role==='look') this.lastLook=null
    }
    for (const event of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(event,end)
    el.addEventListener('contextmenu', e => e.preventDefault())
  }
  moveStick(e) {
    const o=this.moveOrigin
    if (!o || !this.state.move(e.pointerId,e.clientX-o.x,e.clientY-o.y,o.r)) return
    this.knob.style.transform='translate('+this.state.x*65+'%, '+(-this.state.z*65)+'%)'
  }
  center() { this.knob.style.transform=''; this.moveOrigin=null }
  reset() {
    const captures=[...this.captures]
    this.captures.clear()
    this.state.reset()
    for (const [id,el] of captures) {
      el.classList.remove('hk-held')
      try { if (el.hasPointerCapture(id)) el.releasePointerCapture(id) } catch {}
    }
    this.lastLook=null
    this.center()
  }
}
