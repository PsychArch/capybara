import * as T from 'three'
import { clamp, smooth } from '../../core/math.ts'

export const radius = 1.45
export const board = 1.8,
  reveal = 19,
  ding = 24,
  reverse = 25.2,
  delivery = 39,
  leave = 43,
  finish = 44.8

// Cabin → ore lift → west lookout → crystal cut → the high switch.
// Distance, not the curve parameter, drives the sleepers, both rails and both legs.
const track = new T.CatmullRomCurve3(
  [
    [0, 0.55, 0],
    [0, 0.65, 4],
    [-3, 1.8, 8],
    [-10, 4, 8],
    [-16, 5.3, 5],
    [-21, 5.6, 8],
    [-20, 4.3, 13],
    [-14, 2, 17],
    [-10, 2.4, 21],
    [-6, 3.8, 21],
    [-3, 5, 17],
    [0, 6, 13],
    [4, 7, 14],
    [6, 8, 18],
    [6, 9, 22],
    [6, 12, 34],
  ].map(([x, y, z]) => new T.Vector3(x, y, z)),
)
track.arcLengthDivisions = 1200
export const railLength = track.getLength()
const stop = railLength - Math.hypot(12, 3)
export function rail(d: number) {
  if (d < 0) return new T.Vector3(0, 0.55, d)
  return track.getPointAt(clamp(d / railLength))
}

export function frame(d: number) {
  const v = rail(d + 0.45)
    .sub(rail(d - 0.45))
    .normalize()
  return { yaw: Math.atan2(v.x, v.z), pitch: -Math.asin(v.y) }
}

// A separate golden flume bends away from the track to the open back of the mill.
export function chute(u: number) {
  const z = 27 - 21 * u
  return new T.Vector3(6 + 3.7 * Math.sin(Math.PI * u) ** 2, 10.25 + radius - 9.65 * u, z)
}

// Cubic Hermite joins match the speeds at each change of grade, in metres/second.
const stops = [
  [board, 0, 0],
  [5, 8, 3.6],
  [10, 26, 3],
  [14, 44, 5.7],
  [reveal, stop - 11, 3.2],
  [ding, stop, 0],
  [reverse, stop, 0],
  [29, stop - 17, -6],
  [34, 27, -4.5],
  [37, 10, -6],
  [40, 0, 0],
]
function distance(t: number) {
  if (t <= board) return 0
  for (let i = 1; i < stops.length; i++) {
    const [start, from, v] = stops[i - 1],
      [end, to, w] = stops[i]
    if (t > end) continue
    const u = (t - start) / (end - start)
    return from + (to - from) * smooth(u) + (end - start) * u * (1 - u) * ((1 - u) * v - u * w)
  }
  return 0
}

export function story(t: number) {
  const car = distance(t)
  const approach = 7 * smooth((t - reveal) / (ding - reveal))
  const fork = smooth((t - reverse) / (delivery - reverse))
  return {
    car,
    at: rail(car),
    fruit: t < reverse ? new T.Vector3(6, 12 + radius - approach / 4, 34 - approach) : chute(fork),
    roll: -(approach + 24 * fork) / radius,
    window: smooth((t - delivery) / 0.8),
    boarding: smooth(t / board) * smooth((finish - t) / (finish - leave)),
  }
}
