import { clamp, pi, smooth } from '../../core/math.ts'

export const castOff = 1.8,
  forest = 5,
  wreck = 12,
  cabin = 18,
  mapTime = 22,
  crabTime = 28,
  bubbles = 36,
  eddy = 41,
  knockTime = 52,
  photo = 57,
  home = 61,
  rise = 76,
  surface = 80,
  ashore = 82,
  finish = 85

export const mapZ = -30,
  crabZ = -45,
  eddyZ = -62,
  shellZ = -81

// [time, x, z, x velocity, z velocity]. The room and the shell are real
// stops. On the way back a separate lantern trail skirts the wreck.
const course = [
  [forest, 0, 0, 0, 0],
  [9, -1.2, -6, 0, -2],
  [wreck, 0, -11, 0, -1.4],
  [cabin, 0, -21, 0, -1.9],
  [mapTime, 0, mapZ + 4.5, 0, 0],
  [mapTime + 2, 0, mapZ + 4.5, 0, 0],
  [crabTime, 0, -32, 0, -2.4],
  [31, 0, -38, 0, -1.2],
  [34, 6, -42, 1, -2.4],
  [bubbles, 6, -48, 0, -3],
  [eddy, 6, -56, 0, -1.4],
  [44, 10.8, eddyZ, 0, -2.7],
  [47, 6, -68, -0.6, -2],
  [knockTime, 6, shellZ + 8, 0, 0],
  [home, 6, shellZ + 8, 0, 0],
  [65, 16, -63, 0, 6],
  [71, 16, -16, 0, 6],
  [74, 9, -2, -5, 2],
  [rise, 0, 0, 0, 0],
]

export function voyage(t: number) {
  const ease = (start: number, end: number) => smooth((t - start) / (end - start))
  const dive = ease(castOff, forest) * (1 - ease(rise, surface))
  let x = 0,
    z = 0
  for (let i = 1; i < course.length; i++) {
    const [a, ax, az, vx, vz] = course[i - 1],
      [b, bx, bz, wx, wz] = course[i]
    if (t > b) continue
    const u = clamp((t - a) / (b - a))
    const k = (b - a) * u * (1 - u)
    x = ax + (bx - ax) * smooth(u) + k * ((1 - u) * vx - u * wx)
    z = az + (bz - az) * smooth(u) + k * ((1 - u) * vz - u * wz)
    break
  }
  const yaw =
    -0.88 * (ease(30, 32) - ease(32, 35)) -
    0.77 * (ease(40, 42) - 2 * ease(42, 46) + ease(46, 48)) -
    pi * ease(54.5, photo) +
    0.9 * (ease(home, 62.5) - ease(62.5, 65)) -
    (pi / 2) * (ease(71, rise) + ease(rise, surface))
  return {
    x,
    y: -0.32 - 10.3 * dive,
    z,
    yaw,
    open: ease(knockTime, knockTime + 1.6),
    boarding: ease(0, castOff) * (1 - ease(surface, ashore)),
  }
}
