import type { Point } from '../core/geometry.ts'
import { waterAt } from './geography.ts'

// The doors face east, towards the pool. Each wing ends in a towel bench.
export const room = { front: 41.4, z: 8.4, bay: 1.4 }
export const cubbies = [-1.5, -0.5, 0.5, 1.5].map((i) => room.z + i * room.bay)
export function cubbyAt(p: Point) {
  if (p.x < room.front || p.x > room.front + 1.55 || waterAt(p).depth) return
  return cubbies.find((z) => Math.abs(z - p.z) <= room.bay / 2)
}

export const shower = { x: 41.25, z: room.z - 3.55 * room.bay }

export type Wash = 'shower' | 'dry'
type Facility = { label: string } & ({ action?: undefined } | { action: 'change'; z: number } | { action: Wash })

export class SwimDay {
  stage: 'park' | 'changed' | 'ready' | 'swam' | 'rinsed' | 'dry' = 'park'
  readonly girl: boolean
  constructor(girl: boolean) {
    this.girl = girl
  }

  get swimsuit() {
    return this.stage !== 'park'
  }

  change(suit: boolean) {
    this.stage = suit ? 'changed' : 'park'
  }

  finishWash(action: Wash) {
    this.stage = action === 'dry' ? 'dry' : this.stage === 'swam' ? 'rinsed' : 'ready'
  }

  swim() {
    if (this.stage !== 'park') this.stage = 'swam'
  }

  interaction(p: Point): Facility | undefined {
    if (p.x < 40 || p.x > room.front + 1.55 || waterAt(p).depth) return
    const z = cubbyAt(p)
    const wing = this.girl ? 'Girls (pink)' : 'Boys (green)'
    const rinse = 'Shower at the bridge end first'
    if (z !== undefined) {
      if (z > room.z !== this.girl) return { label: 'Use the ' + wing + ' cubbies' }
      if (this.stage === 'swam') return { label: rinse }
      if (this.stage === 'rinsed') return { label: 'Dry off at the towel bench first' }
      const label =
        this.stage === 'park'
          ? 'Change into swimsuit'
          : this.stage === 'changed'
            ? 'Change back · Shower near the bridge'
            : 'Change back into park clothes'
      return { label, action: 'change', z }
    }
    const atShower = Math.hypot(p.x - shower.x, p.z - shower.z) < 1
    const bench = Math.abs(p.z - room.z) / room.bay
    if (!atShower && (bench < 2 || bench > 3 || p.x < room.front)) return
    if (this.stage === 'park') return { label: 'Change in the ' + wing + ' cubbies first' }
    if (this.stage === 'dry') return { label: 'All dry! Change back at ' + wing }
    if (this.stage === 'rinsed')
      return atShower ? { label: 'Rinsed! Use a towel at the bench' } : { label: 'Dry off with a towel', action: 'dry' }
    if (this.stage === 'ready') return { label: 'Ready to swim or slide!' }
    return atShower
      ? { label: this.stage === 'swam' ? 'Shower after swimming' : 'Shower before swimming', action: 'shower' }
      : { label: rinse }
  }
}
