import { clamp, smooth } from '../../core/math.ts'
import type { RidePhase } from '../attraction.ts'
import type { CircuitPlace } from '../places.ts'

// Guests occupy odd-numbered outer seats. Bring the next vacant one to the gate.
export function nextSeat({ seats, cycle }: CircuitPlace, time: number) {
  const interval = cycle / seats
  const step = Math.ceil(time / (2 * interval)) * 2
  return { index: (seats - (step % seats)) % seats, stop: step * interval }
}

const docking = 1.85,
  boarding = 2.04,
  leaving = 1.75

/** The clock of a ride that turns without stopping, except to pick up the player. */
export class CircuitSchedule {
  phase: RidePhase = 'running'
  /** Where the ride is in its turn, in seconds. */
  time: number
  slot = 0
  private elapsed = 0
  private since = 0
  private stop = 0
  private readonly place: CircuitPlace
  constructor(place: CircuitPlace) {
    this.place = place
    this.time = place.headStart
  }

  /** How far the player has walked to the gate. */
  get approach() {
    return this.phase === 'docking' ? smooth(this.elapsed / 1.6) : 1
  }
  get progress() {
    return this.phase === 'riding' ? this.elapsed / this.place.cycle : 0
  }
  get boarding() {
    if (this.phase === 'boarding') return smooth((this.elapsed - 0.36) / 1.15)
    if (this.phase === 'riding') return 1
    if (this.phase === 'leaving') return 1 - smooth((this.elapsed - 0.32) / 1.12)
    return 0
  }
  get gate() {
    if (this.phase === 'boarding') return smooth(this.elapsed / 0.44) - smooth((this.elapsed - 1.49) / 0.49)
    if (this.phase === 'leaving') return smooth(this.elapsed / 0.35) - smooth((this.elapsed - 1.26) / 0.45)
    return 0
  }

  arrive() {
    const choice = nextSeat(this.place, this.time)
    this.since = this.time
    this.slot = choice.index
    this.stop = choice.stop
    this.enter('docking')
  }
  reset() {
    this.phase = 'running'
  }

  /** Move the clock on. The ride waits while a guest is crossing to or from a seat. */
  step(dt: number, waiting: boolean) {
    const { cycle } = this.place
    if (!waiting || this.phase !== 'docking') this.elapsed += dt
    switch (this.phase) {
      case 'running':
        if (!waiting) this.time = ((this.time % cycle) + dt) % cycle
        break
      case 'docking':
        this.time = this.since + (this.stop - this.since) * smooth(this.elapsed / docking)
        if (this.elapsed >= docking) this.enter('boarding')
        break
      case 'boarding':
        if (this.elapsed >= boarding) this.enter('riding')
        break
      case 'riding': {
        // Integrate a gentle acceleration and braking curve over a full circuit.
        const f = clamp(this.elapsed / cycle)
        this.time = this.stop + cycle * (f - (Math.sin(f * Math.PI * 2) * 0.58) / (Math.PI * 2))
        if (this.elapsed >= cycle) this.enter('leaving')
        break
      }
      case 'leaving':
        if (this.elapsed >= leaving) this.reset()
    }
  }
  private enter(phase: RidePhase) {
    this.phase = phase
    this.elapsed = 0
  }
}
