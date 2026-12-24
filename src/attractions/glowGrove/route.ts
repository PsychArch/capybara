import * as T from 'three'
import { clamp, cos, pi, sin, smooth } from '../../core/math.ts'
import { landing } from '../../lagoon/geography.ts'
import { slide } from '../places.ts'

export const liftTime = 5,
  rideTime = 12,
  flight = 1
export const liftHeight = (time: number) => 12.8 * smooth((time - 0.8) / 3.7) * (1 - smooth((time - liftTime) / 4))
export const slideDuration = liftTime + rideTime + flight
export const route = new T.CatmullRomCurve3(
  [
    [slide.x, 14, slide.z - 3],
    [69, 13.5, -2],
    [67, 12, -8],
    [61, 11.6, -12],
    [52, 10.6, -11],
    [47, 9.8, -5],
    [51, 8, 0],
    [58, 7.4, -3],
    [64, 6.2, -7],
    [68, 5.3, -2],
    [65, 4.4, 2],
    [60, 3.8, 2],
  ].map((p) => new T.Vector3(...p)),
)
route.arcLengthDivisions = 1200
export const up = new T.Vector3(0, 1, 0)
const mouth = route.getPointAt(1)
export const finish = new T.Vector3(landing.x, -0.72, landing.z)
export function frame(s: number) {
  const center = route.getPointAt(s)
  const forward = route.getTangentAt(s)
  const right = up.clone().cross(forward).normalize()
  const bend = route
    .getTangentAt(clamp(s + 0.028))
    .sub(route.getTangentAt(clamp(s - 0.028)))
    .dot(right)
  right.applyAxisAngle(forward, clamp(-bend * 0.62, -0.55, 0.55) * Math.sin(pi * s))
  const normal = forward.clone().cross(right)
  return { center, right, normal, forward }
}
export function slidePose(time: number) {
  const f = clamp((time - liftTime) / rideTime)
  const s = 0.48 * f + 0.52 * f * f
  const { center, normal, right, forward } = frame(s)
  const position = center.addScaledVector(normal, -1.08)
  const rotation = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right, normal, forward))
  if (time < liftTime) {
    position.set(slide.x, 0.12 + liftHeight(time), slide.z - 3 * smooth((time - 4.16) / 0.84))
  } else if (time >= liftTime + rideTime) {
    const a = clamp((time - liftTime - rideTime) / flight)
    position.lerp(finish, a)
    position.y += 3.1 * a * (1 - a)
  }
  return { position, rotation }
}
export const waterfall = { x: mouth.x, z: mouth.z, height: mouth.y }

const spans = route.getSpacedPoints(110)
// Sweep the third-person camera below the low end of the flume.
export function clearance(p: T.Vector3, h: number, yaw: number, pitch: number, d: number) {
  const x = sin(yaw) * cos(pitch),
    z = cos(yaw) * cos(pitch),
    y = sin(pitch) + 0.059
  for (const c of spans) {
    const dx = c.x - p.x,
      dy = c.y - h,
      dz = c.z - p.z
    const along = dx * x + dy * y + dz * z
    const det = along * along - (x * x + y * y + z * z) * (dx * dx + dy * dy + dz * dz - 1.74 ** 2)
    if (along > 0 && det > 0) d = Math.min(d, (along - Math.sqrt(det)) / (x * x + y * y + z * z))
  }
  return d
}
