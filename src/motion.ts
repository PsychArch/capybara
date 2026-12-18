import { benches, chairs, seatedVisitors, distance, offset, constrain, type Point } from './layout.ts'

import { jumpDuration as jumpSeconds, landingDuration } from './characters.ts'
export const jumpHeight = 1.37
export function jumpArc(elapsed: number) {
  const f = elapsed / jumpSeconds
  return Math.max(0, 4 * jumpHeight * f * (1 - f))
}
export type Seat = Point & { yaw: number; kind: 'chair' | 'bench'; height: number }
export const availableSeats: Seat[] = [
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
    const front = offset(this.seat, 0, 1.2)
    point.x = front.x
    point.z = front.z
    point.y = 0
    this.seat = undefined
    constrain(point)
  }
  jump() {
    if (this.seat || this.airborne || this.landing) return false
    this.jumpTime = 0
    return true
  }
  step(p: Point & { y: number }, dt: number, x: number, z: number, run: boolean) {
    const moving = Math.hypot(x, z)
    if (this.seat) {
      if (!moving) return
      this.stand(p)
    }
    const rate = (run ? 7.7 : 3.26) / (moving || 1)
    const k = 1 - Math.exp(-dt * (this.airborne ? 4.8 : moving ? 17 : 29))
    this.vx += k * (x * rate - this.vx)
    this.vz += k * (z * rate - this.vz)
    p.x += this.vx * dt
    p.z += this.vz * dt
    if (this.jumpTime !== Infinity) {
      this.jumpTime += dt
      p.y = jumpArc(this.jumpTime)
      if (!this.airborne && !this.landing) this.jumpTime = Infinity
    }
    constrain(p)
  }
}
