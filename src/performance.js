// Adaptive quality changes only the presentation, never simulation.
export class AdaptiveResolution {
  constructor() { this.reset() }
  reset() {
    this.factor = 1
    this.elapsed = 0
    this.frames = 0
    this.good = 0
    this.warmup = 1000
  }
  observe(ms, target) {
    if (!Number.isFinite(ms) || ms <= 0 || ms > 10000) return false
    if (this.warmup > 0) { this.warmup -= ms; return false }
    this.elapsed += ms
    this.frames++
    if (this.elapsed < 1800) return false
    const average = this.elapsed / this.frames, budget = 1000 / target
    this.elapsed = this.frames = 0
    const old = this.factor
    if (average > budget * 1.14) {
      this.factor = Math.max(.55, Math.round((old - .1)*100)/100)
      this.good = 0
    } else if (average < budget * .88) {
      if (++this.good >= 3) {
        this.factor = Math.min(1, Math.round((old + .05)*100)/100)
        this.good = 0
      }
    } else this.good = 0
    if (this.factor !== old) this.warmup = 500
    return this.factor !== old
  }
}
export function renderRatio(dpr, width, quality, scale, factor=1) {
  return Math.min(dpr, 1.65, [580,1152,1600,2560,850][quality]/Math.max(1,width))*scale/100*factor
}
export function distanceSquared(a,b) { return (a.x-b.x)**2+(a.z-b.z)**2 }
export function nearestLamps(lamps,p,count=3) {
  const best = []
  for (const lamp of lamps) {
    const d = distanceSquared(lamp,p)
    let i=best.findIndex(e=>d<e.d)
    if(i<0) i=best.length
    if(i<count) { best.splice(i,0,{lamp,d}); if(best.length>count) best.pop() }
  }
  return best.map(e=>e.lamp)
}

// Same planar culling radius as the previous distance-based calculation.
export function chunkInRange(chunk,p,quality){
 const sphere=chunk.boundingSphere
 const radius=(chunk.userData.detail?(quality===4?14:34):(quality===4?37:68))+sphere.radius
 return distanceSquared(p,sphere.center)<radius*radius
}
export function actorExpired(e){return e.hp<=0&&e.dying<=0}
