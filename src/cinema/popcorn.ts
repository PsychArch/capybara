export const flavors = ['Chocolate', 'Strawberry', 'Plain'] as const
export type Flavor = (typeof flavors)[number]

// One launch per sound. Sparse first and last pops surround a faster burst.
export const launches = [
  0.13, 0.44, 0.62, 0.81, 0.94, 1.06, 1.14, 1.29, 1.35, 1.47, 1.56, 1.63, 1.69, 1.8, 1.87, 1.96, 2.03, 2.12, 2.18, 2.26,
  2.39, 2.46, 2.55, 2.69, 2.82, 2.98, 3.23, 3.52,
]
export const flight = 0.65
export const batchDuration = launches[launches.length - 1] + flight

export class Popper {
  private batch?: { flavor: Flavor; elapsed: number; popped: number }

  get phase() {
    return !this.batch ? 'idle' : this.batch.elapsed < batchDuration ? 'popping' : 'ready'
  }
  get flavor() {
    return this.batch?.flavor
  }
  get elapsed() {
    return this.batch?.elapsed ?? 0
  }
  start(flavor: Flavor) {
    if (this.batch) return false
    this.batch = { flavor, elapsed: 0, popped: 0 }
    return true
  }
  step(dt: number, pop: () => void) {
    const b = this.batch
    if (!b || this.phase !== 'popping') return
    b.elapsed += dt
    while (b.popped < launches.length && b.elapsed >= launches[b.popped]) {
      b.popped++
      pop()
    }
  }
  take() {
    if (this.phase !== 'ready') return
    const flavor = this.flavor
    this.batch = undefined
    return flavor
  }
}
