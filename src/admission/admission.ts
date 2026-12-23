import { distance, type Point } from '../core/geometry.ts'
import { clamp } from '../core/math.ts'
import { archZ, desks } from '../world/places.ts'

export class Admission {
  pass: 'none' | 'ticket' | 'stub' = 'none'

  open = false
  private inside = false

  constrain(p: Point) {
    if (this.pass === 'stub') {
      // Keep the entrance open through a pause or reversal in the doorway.
      // A stub also opens it on the way out, before reaching the rail.
      if (p.z < archZ - 1) this.inside = true
      if (p.z > archZ + 1.6) this.inside = false
      this.open = !this.inside || (p.z > archZ - 0.9 && Math.abs(p.x) < 1.5)
      return
    }
    p.x = clamp(p.x, -2.75, 2.75)
    p.z = clamp(p.z, archZ + 1.4, archZ + 3.5)
  }

  action(p: Point) {
    if (this.pass === 'stub') return
    const selling = this.pass === 'none'
    if (selling ? p.x > -0.55 : p.x < 0.55) return
    if (distance(p, desks[selling ? 0 : 1]) < 2.6) return selling ? 'buy' : 'check'
  }

  interact(p: Point) {
    const action = this.action(p)
    if (action === 'buy') this.pass = 'ticket'
    if (action === 'check') {
      this.pass = 'stub'
      this.open = true
    }
    return action
  }

  prompt(p: Point) {
    const action = this.action(p)
    if (action === 'buy') return 'Buy park ticket'
    if (action === 'check') return 'Show ticket at gate'
    return this.pass === 'none' ? 'Visit the Tickets counter first' : 'Take your ticket to Check In'
  }
}
