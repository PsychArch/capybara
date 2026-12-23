import * as T from 'three'
import { occlusion, shadow } from '../art/materials.ts'
import { type Capybara, createGuest } from '../characters/capybara.ts'
import type { Pose } from '../characters/poses.ts'
import { distance } from '../core/geometry.ts'
import { angleDiff, heading } from '../core/math.ts'
import { random } from '../core/random.ts'
import { constrain } from '../world/boundaries.ts'
import { type Tour, tours } from './tours.ts'

const greetingRange = 5.4
const seatHeight = 0.513
const topSpeed = 1.7

/** One wandering guest, who follows a tour and steps around the others. */
class Guest {
  readonly body: Capybara
  readonly position: T.Vector3
  readonly seated: boolean
  readonly phase: number
  /** Seconds left of waving back to the player. */
  greeting = 0
  private readonly tour: Tour
  private readonly speed: number
  private next: number
  private wait: number
  private facing: number
  private action: Pose

  constructor(tour: Tour, speed: number, phase: number) {
    const [start] = tour.stops
    this.tour = tour
    this.speed = speed
    this.phase = phase
    this.next = 1 % tour.stops.length
    this.wait = start.wait
    this.facing = start.yaw
    this.action = start.action
    this.seated = start.action === 'sit'
    this.body = createGuest(tour.guest)
    this.position = this.body.root.position
    this.position.set(start.x, this.seated ? seatHeight : 0, start.z)
    this.body.root.rotation.y = start.yaw
    if (!this.seated) constrain(this.position)
    if (tour.cone) this.body.setTreat('ice cream')
  }

  /** Move for one step and return how the guest should pose. */
  step(dt: number, player: T.Vector3, others: Guest[]): Pose {
    const { root } = this.body
    const greeting = this.greeting > 0
    const velocity = greeting ? this.greet(dt, player) : this.follow(dt)
    if (!this.seated) {
      this.avoid(velocity, player, others)
      const step = Math.min(1, topSpeed / Math.hypot(velocity.x, velocity.z)) * dt
      this.position.x += velocity.x * step
      this.position.z += velocity.z * step
      constrain(this.position)
    }
    root.rotation.y += angleDiff(this.facing, root.rotation.y) * (1 - Math.exp(-6 * dt))
    if (greeting) return this.seated ? 'joy' : 'wave'
    if (Math.hypot(velocity.x, velocity.z) > 0.22) return 'walk'
    return this.action
  }

  private greet(dt: number, player: T.Vector3) {
    this.greeting -= dt
    if (!this.seated) this.facing = heading(player.x - this.position.x, player.z - this.position.z)
    return { x: 0, z: 0 }
  }

  /** Head for the next stop, or wait at this one. */
  private follow(dt: number) {
    const { stops } = this.tour
    const p = this.position,
      target = stops[this.next]
    if (this.wait > 0) {
      this.wait -= dt
      this.facing = stops[(this.next + stops.length - 1) % stops.length].yaw
      return { x: 0, z: 0 }
    }
    const d = distance(p, target)
    if (d < 0.16) {
      this.wait = target.wait
      this.facing = target.yaw
      this.action = target.action
      this.next = (this.next + 1) % stops.length
      if (target.action === 'eat') this.body.setTreat('ice cream')
      if (target.action === 'idle') this.body.setTreat()
      return { x: 0, z: 0 }
    }
    const x = ((target.x - p.x) * this.speed) / d,
      z = ((target.z - p.z) * this.speed) / d
    this.facing = heading(x, z)
    return { x, z }
  }

  /** Steer away from anyone too close. The player's own movement is never affected. */
  private avoid(velocity: { x: number; z: number }, player: T.Vector3, others: Guest[]) {
    const push = (from: T.Vector3, room: number, strength: number) => {
      const x = this.position.x - from.x,
        z = this.position.z - from.z
      if (x * x + z * z >= room * room) return
      const d = Math.max(0.001, Math.hypot(x, z))
      const force = ((room - d) / d) * strength
      velocity.x += force * x
      velocity.z += force * z
    }
    for (const other of others) if (other !== this) push(other.position, other.seated ? 1.14 : 0.9, 3.3)
    push(player, 1.34, 4.5)
  }
}

export function createCrowd(scene: T.Scene) {
  const rng = random(76),
    shade = occlusion()
  const guests = tours.map((tour) => {
    const guest = new Guest(tour, tour.speed ?? 0.85 + rng() * 0.48, rng() * 7)
    if (!guest.seated) {
      const w = guest.body.height * 0.83
      guest.body.root.add(shadow(shade, 0, 0, w, w * 0.86))
    }
    scene.add(guest.body.root)
    return guest
  })

  return {
    update(t: number, dt: number, camera: T.Vector3, player: T.Vector3) {
      for (const guest of guests) {
        const pose = guest.step(dt, player, guests)
        guest.body.update(t + guest.phase, dt, pose, camera.distanceTo(guest.position))
      }
    },
    /** Everyone close by waves back. Returns where the closest one is. */
    wave(player: T.Vector3) {
      let closest: T.Vector3 | null = null,
        best = greetingRange
      for (const guest of guests) {
        const d = distance(guest.position, player)
        if (d > greetingRange) continue
        guest.greeting = 1.7 + rng() * 0.72
        if (d < best) {
          closest = guest.position
          best = d
        }
      }
      return closest?.clone() ?? null
    },
  }
}
