import type { Point } from '../core/geometry.ts'
import { clamp } from '../core/math.ts'

export const island = { left: 40, right: 72, halfLength: 20, bridgeWidth: 4, name: 'Yuzu Lagoon' }
export const river = { x: 54, z: 0, rx: 9, rz: 13, width: 0.22, period: 50 }
export const groves = [-7.4, 7.4]
export const orangeBucket = { x: 54, z: -9.4, period: 25 }
export const landing = { x: 56, z: 2 }
export const palms = [
  [42, -11],
  [44, -15],
  [49, -17],
  [60, -17],
  [66, -13],
  [70, -6],
  [70, 15],
  [43, 14],
  [47, 18],
  [62, 17],
]
export const loungers = [49, 52, 56, 59]
export const restingGuest = 59
export const loungerSeat = (x: number) => ({ x, z: 17.39, yaw: Math.PI, height: 0.57, kind: 'lounger' as const })
export const arches = [
  { x: 45, z: -5.67, yaw: -0.38 },
  { x: 63, z: 5.67, yaw: -0.38 },
]
export const supports = [
  { x: 70, z: -5, spans: [0.14, 0.87] },
  { x: 52, z: -17, spans: [0.29] },
  { x: 42, z: -6, spans: [0.44] },
  { x: 54, z: 7.4, spans: [0.59] },
]
export const groveRadius = 3.1
export function riverPoint(angle: number, radius = 1) {
  return { x: river.x + river.rx * radius * Math.cos(angle), z: river.z + river.rz * radius * Math.sin(angle) }
}

// Leave a two-way opening facing the bridge. Render and collide against
// the same short chords, just outside the shallow edge.
export const poolFence = Array.from({ length: 65 }, (_, i) =>
  riverPoint(-Math.PI + 0.24 + (i / 64) * (2 * Math.PI - 0.38), 1 + river.width + 0.012),
)

// The same ellipse drives the painted shore, map, drift and guest paths.
// Rotate in normalized space so the current never pushes a swimmer onto land.
export function waterAt(p: Point, dt = 0) {
  const x = (p.x - river.x) / river.rx,
    z = (p.z - river.z) / river.rz
  const r = Math.hypot(x, z)
  if (r >= 1 + river.width) return { depth: 0, flow: 0, heading: 0, dx: 0, dz: 0 }
  let depth = clamp((1 + river.width - r) * 8)
  for (const center of groves)
    depth = Math.min(depth, clamp((Math.hypot(p.x - river.x, p.z - center) - groveRadius) / 1.15))
  const flow = clamp(1.9 - Math.abs(r - 1) * 10) * depth
  const turn = (flow * dt * 2 * Math.PI) / river.period
  return {
    depth,
    flow,
    heading: Math.atan2(-river.rx * z, river.rz * x),
    dx: river.rx * (x * (Math.cos(turn) - 1) - z * Math.sin(turn)),
    dz: river.rz * (z * (Math.cos(turn) - 1) + x * Math.sin(turn)),
  }
}
export function bucketCycle(t: number) {
  const time = t % orangeBucket.period
  const tip = clamp((time - 21) / 0.8) * clamp((24.5 - time) / 1.3)
  return {
    fill: clamp(time / 19) * clamp((22.3 - time) / 1.2),
    angle: -1.83 * tip + (time > 19 && time < 21 ? Math.sin((time - 19) * Math.PI * 4) * 0.09 : 0),
    pour: clamp((time - 21.35) * 4) * clamp((23.4 - time) * 3),
  }
}
