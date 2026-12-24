import * as T from 'three'
import { clamp } from '../../core/math.ts'
import { coaster } from '../places.ts'

// A periodic cubic B-spline keeps slope and curvature continuous through the
// lift, crest, lake dive, camelback and final banked turn.
const level = 0.62
const controls = [
  [coaster.x, level, coaster.z],
  [-30, level, 0],
  [-30, level, -4],
  [-30, 3.8, -9],
  [-30, 10.2, -15],
  [-29.8, 16.9, -20],
  [-27, 19.3, -25],
  [-32, 19.8, -28],
  [-37.5, 18.6, -24],
  [-40, 14.8, -18],
  [-41.6, 6.5, -12],
  [-42.5, 0.7, -5],
  [-43.4, 1.2, 1],
  [-43.4, 7.7, 9],
  [-42.6, 8.6, 13],
  [-40.8, 7.5, 17],
  [-37.2, 7.9, 20.65],
  [-32.4, 7.4, 20.25],
  [-29.8, 4.4, 16.1],
  [-30, level, 12],
  [-30, level, 8],
]
const up = new T.Vector3(0, 1, 0)
const resolution = 640

class CentreLine extends T.Curve<T.Vector3> {
  constructor() {
    super()
    this.arcLengthDivisions = resolution * 4
  }
  getPoint(t: number, target = new T.Vector3()) {
    const w = t * controls.length,
      i = Math.floor(w),
      f = w - i
    const basis = [(1 - f) ** 3, 4 - 6 * f * f + 3 * f ** 3, 1 + 3 * f + 3 * f * f - 3 * f ** 3, f ** 3]
    target.setScalar(0)
    for (let j = 0; j < 4; j++) {
      const [x, y, z] = controls[(i + j + controls.length - 1) % controls.length]
      const weight = basis[j] / 6
      target.x += weight * x
      target.y += weight * y
      target.z += weight * z
    }
    return target
  }
}

const path = new CentreLine()
export const trackLength = path.getLength()
const interval = trackLength / resolution
const points = path.getSpacedPoints(resolution)
const crest = points.reduce((a, p, i) => (p.y > points[a].y ? i : a), 0)
function point(i: number) {
  return points[(i + resolution) % resolution]
}
function tangent(i: number) {
  return point(i + 2)
    .clone()
    .sub(point(i - 2))
    .normalize()
}

// Precompute arc-length frames. Convert height to speed, accounting for drag
// and limiting acceleration entering the brakes and tighter curves.
const frames = points.map((p, i) => {
  const forward = tangent(i)
  const right = up.clone().cross(forward).normalize()
  const normal = forward.clone().cross(right)
  const curvature = tangent(i + 2)
    .sub(tangent(i - 2))
    .multiplyScalar(1 / (4 * interval))
  const coasting = Math.sqrt(4.75 ** 2 + 2 * 9.81 * (points[crest].y - p.y) * 0.71)
  const limit = Math.sqrt(23 / Math.max(0.001, curvature.length()))
  const speed = Math.min(
    i <= crest ? 4.75 : coasting,
    limit,
    Math.sqrt(2 * 2.55 * i * interval),
    Math.sqrt(2 * 3.4 * (resolution - i) * interval),
  )
  return { p, right, normal, forward, curvature, speed, time: 0, rotation: new T.Quaternion() }
})
for (let i = resolution - 1; i >= 0; i--) {
  frames[i].speed = Math.min(frames[i].speed, Math.sqrt(frames[i + 1].speed ** 2 + 2 * 6.3 * interval))
}
for (let i = 1; i <= resolution; i++) {
  const fr = frames[i],
    prev = frames[i - 1]
  fr.speed = Math.min(fr.speed, Math.sqrt(prev.speed ** 2 + 2 * 6.2 * interval))
  fr.time = prev.time + (2 * interval) / (prev.speed + fr.speed)
}
export const coasterDuration = frames[resolution].time
const rotation = new T.Matrix4()
const angles = frames.map(({ normal, right, curvature, speed }) => {
  const lateral = curvature.dot(right) * speed * speed
  const vertical = 9.81 * normal.y + curvature.dot(normal) * speed * speed
  return Math.atan2(lateral, Math.max(6, vertical))
})
for (let i = 0; i <= resolution; i++) {
  const fr = frames[i]
  let sum = 0
  for (let j = -10; j <= 10; j++) sum += angles[(i + resolution + j) % resolution] * (11 - Math.abs(j))
  const bank = clamp(sum / 121, -1.04, 1.04)
  fr.right.applyAxisAngle(fr.forward, -bank)
  fr.normal.applyAxisAngle(fr.forward, -bank)
  fr.rotation.setFromRotationMatrix(rotation.makeBasis(fr.right, fr.normal, fr.forward))
}

export function routeDistance(progress: number) {
  const t = clamp(progress) * coasterDuration
  let lo = 0,
    hi = resolution
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (frames[mid].time < t) lo = mid
    else hi = mid
  }
  const a = frames[lo],
    b = frames[hi],
    dt = t - a.time
  return lo * interval + dt * (a.speed + (0.5 * dt * (b.speed - a.speed)) / (b.time - a.time))
}
export function placeAlongTrack(distance: number, o: T.Object3D) {
  const f = T.MathUtils.euclideanModulo(distance, trackLength) / interval
  const i = Math.min(resolution - 1, Math.floor(f))
  const a = frames[i],
    b = frames[i + 1]
  o.position.lerpVectors(a.p, b.p, f - i)
  o.quaternion.slerpQuaternions(a.rotation, b.rotation, f - i)
}
export function trackPoint(t: number, x = 0, y = 0) {
  const frame = frames[Math.round(clamp(t) * resolution)]
  return frame.p.clone().addScaledVector(frame.right, x).addScaledVector(frame.normal, y)
}
