import { jumpDuration as jumpSeconds, landingDuration } from '../characters/poses.ts'
import { distance, offset, type Point } from '../core/geometry.ts'
import { loungers, loungerSeat, restingGuest, waterAt } from '../lagoon/geography.ts'
import { constrain } from '../world/boundaries.ts'
import { benches, chairs, seatedVisitors } from '../world/scenery.ts'

export const jumpHeight = 1.37
export function jumpArc(elapsed: number) {
  const f = elapsed / jumpSeconds
  return Math.max(0, 4 * jumpHeight * f * (1 - f))
}
export type Seat = Point & { yaw: number; kind: 'chair' | 'bench' | 'lounger'; height: number }
export const availableSeats: Seat[] = [
  ...loungers.filter((x) => x !== restingGuest).map(loungerSeat),
  ...chairs.map(([x, z, yaw]) => ({ ...offset({ x, z, yaw }, 0, 0.17), yaw, kind: 'chair' as const, height: 0.53 })),
  ...benches.flatMap(([x, z, yaw], index) => {
    const booked = seatedVisitors.filter(([i]) => i === index)
    if (booked.length >= 2) return []
    const lateral = booked.length ? -booked[0][2] : 0
    return [{ ...offset({ x, z, yaw }, lateral, 0.19), yaw, kind: 'bench' as const, height: 0.518 }]
  }),
]
export function closestSeat(point: Point) {
  let best: Seat | undefined,
    range = 2.13
  for (const seat of availableSeats) {
    const d = distance(seat, point)
    if (d >= range) continue
    best = seat
    range = d
  }
  return best
}

export class Movement {
  seat?: Seat
  depth = 0
  driftHeading?: number
  tube = false
  private bob = 0
  get wet() {
    return this.depth > 0 && !this.airborne
  }
  toggleTube() {
    if (this.wet) this.tube = !this.tube
  }
  private vx = 0
  private vz = 0
  private jumpTime = Infinity
  get airborne() {
    return this.jumpTime < jumpSeconds
  }
  get landing() {
    return this.jumpTime >= jumpSeconds && this.jumpTime < jumpSeconds + landingDuration
  }
  stop() {
    this.vx = this.vz = 0
    this.jumpTime = Infinity
  }
  sit(point: Point & { y: number }, seat: Seat) {
    if (this.airborne) return
    this.stop()
    this.seat = seat
    point.x = seat.x
    point.z = seat.z
    point.y = seat.height
  }
  stand(point: Point & { y: number }) {
    if (!this.seat) return
    const front = this.seat.kind === 'lounger' ? offset(this.seat, 1.14, 0.67) : offset(this.seat, 0, 1.2)
    point.x = front.x
    point.z = front.z
    point.y = 0
    this.seat = undefined
    constrain(point)
  }
  jump() {
    if (this.wet || this.seat || this.airborne || this.landing) return false
    this.jumpTime = 0
    return true
  }
  step(p: Point & { y: number }, dt: number, x: number, z: number, run: boolean) {
    const moving = Math.hypot(x, z)
    if (this.seat) {
      if (!moving) return
      this.stand(p)
    }
    const current = this.wet ? waterAt(p, dt) : null
    const swim = this.tube ? (run ? 3.5 : 2.25) : run ? 4.9 : 2.85
    const rate = (this.wet ? swim : run ? 7.7 : 3.26) / (moving || 1)
    const k = 1 - Math.exp(-dt * (this.airborne ? 4.8 : this.wet ? (this.tube ? 4.9 : 6) : moving ? 17 : 29))
    this.vx += k * (x * rate - this.vx)
    this.vz += k * (z * rate - this.vz)
    p.x += this.vx * dt + (current?.dx ?? 0)
    p.z += this.vz * dt + (current?.dz ?? 0)
    if (this.jumpTime !== Infinity) {
      this.jumpTime += dt
      p.y = jumpArc(this.jumpTime)
      if (!this.airborne && !this.landing) this.jumpTime = Infinity
    }
    constrain(p)
    const water = waterAt(p)
    this.depth = this.airborne ? 0 : water.depth
    this.driftHeading = water.flow > 0 ? water.heading : undefined
    if (!this.wet) this.tube = false
    if (!this.airborne) {
      this.bob += dt * 3.4
      p.y = !this.wet
        ? 0
        : this.tube
          ? 0.18 + 0.04 * Math.sin(this.bob)
          : this.depth * (-0.72 + 0.045 * Math.sin(this.bob))
    }
  }
}
