import { distance, type Point } from '../../core/geometry.ts'
import { clamp } from '../../core/math.ts'
import { bumpers } from '../places.ts'

export const paints = { Pink: '#ff4988', Blue: '#228aff', Mint: '#00ca9d', Gold: '#ffb200' }
export type Paint = keyof typeof paints
export const tireRadius = 1.08
const maxX = bumpers.width / 2 - tireRadius - 0.28
const maxZ = bumpers.depth / 2 - tireRadius - 0.28
const spinDuration = 0.8
const countdown = ['3', '2', '1', 'Go!']

function car(x: number, z: number, yaw: number, waypoint = 0) {
  return { x, z, yaw, vx: 0, vz: 0, spin: 0, direction: 1, waypoint }
}
type Car = ReturnType<typeof car>

// Alternate perimeter runs with crossings. A bump sends the guest on to
// their next destination instead of repeatedly steering into the same car.
const route: Point[] = [
  { x: 0.65, z: -5 },
  { x: 7, z: -4 },
  { x: 6, z: 6 },
  { x: 7, z: -4 },
  { x: -7, z: 4 },
  { x: 0, z: 6 },
  { x: 7, z: -5 },
  { x: -7, z: -4 },
]
function autopilot(c: Car, index: number) {
  const target = route[c.waypoint % route.length]
  const delta = Math.atan2(target.x - c.x, target.z - c.z) - c.yaw
  const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
  if (distance(c, target) < 1.4) c.waypoint++
  return { steer: clamp(turn * 2, -1, 1), speed: (4 + index * 0.27) * clamp(Math.cos(turn), 0.12, 1) }
}

function move(c: Car, dt: number, steer: number, speed: number) {
  if (c.spin > 0) {
    c.yaw += c.direction * dt * 1.6 * Math.sin((Math.PI * c.spin) / spinDuration)
    c.spin = Math.max(0, c.spin - dt)
    speed = 0
  } else {
    c.yaw += steer * 2.35 * dt
  }
  const grip = 1 - Math.exp(-dt * (c.spin > 0 ? 2.8 : 5))
  c.vx += (Math.sin(c.yaw) * speed - c.vx) * grip
  c.vz += (Math.cos(c.yaw) * speed - c.vz) * grip
  c.x += c.vx * dt
  c.z += c.vz * dt
}

function contain(c: Car) {
  if (Math.abs(c.x) > maxX) {
    c.x = Math.sign(c.x) * maxX
    if (c.x * c.vx > 0) c.vx *= -0.55
  }
  if (Math.abs(c.z) > maxZ) {
    c.z = Math.sign(c.z) * maxZ
    if (c.z * c.vz > 0) c.vz *= -0.55
  }
}

function collide(a: Car, b: Car) {
  const d = distance(a, b)
  if (d >= tireRadius * 2) return false
  const nx = d ? (b.x - a.x) / d : 1,
    nz = d ? (b.z - a.z) / d : 0
  const overlap = tireRadius - d / 2
  a.x -= nx * overlap
  a.z -= nz * overlap
  b.x += nx * overlap
  b.z += nz * overlap
  const closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz
  if (closing <= 0) return false
  // Replace the normal component while retaining some sideways slide. Even
  // the faster driver recoils, and resting contact cannot restart a spin.
  const kick = clamp(closing * 0.36, 1.4, 3.3)
  const fresh = a.spin === 0 || b.spin === 0
  for (const c of [a, b]) {
    const side = c === a ? -1 : 1
    const slide = (c.vx * nz - c.vz * nx) * 0.48
    c.vx = slide * nz + side * nx * kick
    c.vz = -slide * nx + side * nz * kick
    if (c.spin === 0) {
      c.spin = spinDuration
      c.direction = side
      c.waypoint++
    }
  }
  return fresh
}

export class BumperRound {
  readonly cars = [
    car(0, -4.7, 0),
    car(0.65, 4.7, Math.PI),
    car(-6.8, 3, 1.3, 2),
    car(6.8, 3, -1.3, 5),
    car(-6, -4, 0, 4),
    car(6, -4, 0, 2),
  ]
  private time = 0
  get countdown() {
    return countdown[Math.floor(this.time + 1e-9)] ?? ''
  }
  step(dt: number, steer: number, throttle: number) {
    this.time += dt
    const driving = Math.min(dt, this.time - 3)
    if (driving < 1e-9) return false
    move(this.cars[0], driving, steer, throttle * (throttle > 0 ? 7.5 : 4.4))
    for (let i = 1; i < this.cars.length; i++) {
      const c = this.cars[i]
      const input = autopilot(c, i)
      move(c, driving, input.steer, input.speed)
    }
    let bumped = false
    for (let i = 0; i < this.cars.length; i++) {
      for (let j = i + 1; j < this.cars.length; j++) {
        if (collide(this.cars[i], this.cars[j]) && i === 0) bumped = true
      }
    }
    for (const c of this.cars) contain(c)
    return bumped
  }
}
