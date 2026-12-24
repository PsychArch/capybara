import type { OutfitName } from '../characters/look.ts'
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
type Facility = { label: string } & (
  | { action?: undefined }
  | { action: 'change'; z: number; into: OutfitName }
  | { action: Wash }
)

/** A visit to the lagoon, from changing at a cubby to changing back. It is a swim, or a skate while the lagoon is frozen. */
export class SwimDay {
  stage: 'park' | 'skating' | 'changed' | 'ready' | 'swam' | 'rinsed' | 'dry' = 'park'
  readonly girl: boolean
  constructor(girl: boolean) {
    this.girl = girl
  }

  get outfit(): OutfitName {
    return this.stage === 'park' ? 'park' : this.stage === 'skating' ? 'skate' : 'swim'
  }
  get swimsuit() {
    return this.outfit === 'swim'
  }

  change(outfit: OutfitName) {
    this.stage = ({ park: 'park', skate: 'skating', swim: 'changed' } as const)[outfit]
  }

  finishWash(action: Wash) {
    this.stage = action === 'dry' ? 'dry' : this.stage === 'swam' ? 'rinsed' : 'ready'
  }

  swim() {
    if (this.swimsuit) this.stage = 'swam'
  }

  interaction(p: Point, frozen = false): Facility | undefined {
    if (p.x < 40 || p.x > room.front + 1.55 || waterAt(p).depth) return
    const z = cubbyAt(p)
    const wing = this.girl ? 'Girls (pink)' : 'Boys (green)'
    if (z !== undefined) {
      if (z > room.z !== this.girl) return { label: 'Use the ' + wing + ' cubbies' }
      return this.cubby(z, frozen)
    }
    const atShower = Math.hypot(p.x - shower.x, p.z - shower.z) < 1
    const bench = Math.abs(p.z - room.z) / room.bay
    if (!atShower && (bench < 2 || bench > 3 || p.x < room.front)) return
    if (frozen) return this.winterBench(atShower, wing)
    if (this.stage === 'park') return { label: 'Change in the ' + wing + ' cubbies first' }
    if (this.stage === 'skating') return { label: 'The ice has melted! Change back at ' + wing }
    if (this.stage === 'dry') return { label: 'All dry! Change back at ' + wing }
    if (this.stage === 'rinsed')
      return atShower ? { label: 'Rinsed! Use a towel at the bench' } : { label: 'Dry off with a towel', action: 'dry' }
    if (this.stage === 'ready') return { label: 'Ready to swim or slide!' }
    return atShower
      ? { label: this.stage === 'swam' ? 'Shower after swimming' : 'Shower before swimming', action: 'shower' }
      : { label: 'Shower at the bridge end first' }
  }

  /** What to change into behind the curtain. */
  private cubby(z: number, frozen: boolean): Facility {
    const change = (label: string, into: OutfitName): Facility => ({ label, action: 'change', z, into })
    if (this.stage === 'park')
      return frozen ? change('Change into skating gear', 'skate') : change('Change into swimsuit', 'swim')
    // Nobody has to wash off a skate, or use a frozen shower.
    if (!frozen && this.stage === 'swam') return { label: 'Shower at the bridge end first' }
    if (!frozen && this.stage === 'rinsed') return { label: 'Dry off at the towel bench first' }
    const early = !frozen && this.stage === 'changed'
    return change(early ? 'Change back · Shower near the bridge' : 'Change back into park clothes', 'park')
  }

  private winterBench(atShower: boolean, wing: string): Facility {
    if (atShower) return { label: 'The shower is frozen until spring' }
    if (this.stage === 'skating') return { label: 'Laced up and ready to skate!' }
    return { label: 'Get your skates in the ' + wing + ' cubbies' }
  }
}
