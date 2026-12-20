import { archZ, clamp, desks, distance, type Point } from './layout.ts'

export class Admission {
  pass: 'none' | 'ticket' | 'stub' = 'none'

  constrain(p: Point) {
    if (this.pass === 'stub') return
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
    if (action === 'check') this.pass = 'stub'
    return action
  }

  prompt(p: Point) {
    const action = this.action(p)
    if (action === 'buy') return '<kbd>E</kbd> Buy park ticket'
    if (action === 'check') return '<kbd>E</kbd> Show ticket at gate'
    return this.pass === 'none' ? 'Visit the Tickets counter first' : 'Take your ticket to Check In'
  }
}
