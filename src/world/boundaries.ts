import { pierHalfWidth, practiceArea, wheel } from '../attractions/places.ts'
import type { Point } from '../core/geometry.ts'
import { clamp } from '../core/math.ts'
import { island, poolFence } from '../lagoon/geography.ts'
import { obstacles } from './obstacles.ts'
import { archZ } from './places.ts'

/** Move a point out of obstacles and back onto the paths. */
export function constrain(p: Point, radius = 0.42) {
  for (const o of obstacles) {
    const x = p.x - o.x,
      z = p.z - o.z,
      r = radius + o.r
    if (x * x + z * z >= r * r) continue
    const d = Math.sqrt(x * x + z * z)
    p.x = o.x + (d ? x / d : 1) * r
    p.z = o.z + (d ? z / d : 0) * r
  }
  if (p.x > island.left && p.z < island.halfLength + 1) {
    for (let i = 1; i < poolFence.length; i++) {
      const a = poolFence[i - 1],
        b = poolFence[i]
      const dx = b.x - a.x,
        dz = b.z - a.z
      const t = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz))
      const x = p.x - a.x - t * dx,
        z = p.z - a.z - t * dz
      const d = Math.hypot(x, z)
      if (d > 0 && d < radius + 0.08) {
        p.x += x * ((radius + 0.08) / d - 1)
        p.z += z * ((radius + 0.08) / d - 1)
      }
    }
  }
  if (p.z > 21.5) {
    constrainSouth(p, radius)
    return
  }
  // Resolve each bridge corner against the nearer edge. A movement step is
  // shorter than the player's radius, even when sprinting diagonally.
  const end = 32 - radius,
    start = island.left + radius,
    side = island.bridgeWidth / 2 - radius
  if (p.z < -island.bridgeWidth / 2 && p.z >= -14 && p.x > end && p.x < start) {
    // Enter from the crosswalk. The old north bridge rail still separates the two paths.
    p.z = clamp(p.z, -14 + radius, -island.bridgeWidth / 2 - radius)
    if (p.z < -6 + radius) {
      if (p.x < 32) p.x = end
      else if (p.x > island.left) p.x = start
      else p.x = clamp(p.x, 32 + radius, island.left - radius)
    }
    return
  }
  if (p.x > end && p.x < start && Math.abs(p.z) > side) {
    if (Math.min(p.x - end, start - p.x) < Math.abs(p.z) - side) p.x = p.x < (start + end) / 2 ? end : start
    else p.z = Math.sign(p.z) * side
  }
  if (p.x > end) {
    p.x = Math.min(p.x, island.right - radius)
    p.z = clamp(p.z, -island.halfLength + radius, island.halfLength - radius)
    return
  }
  p.x = Math.max(-32 + radius, p.x)
  const pier = wheel
  const left = pier.x - pierHalfWidth + radius,
    right = pier.x + pierHalfWidth - radius
  if (p.z < -15 + radius && (p.x < left || p.x > right)) {
    if (p.z < -15 + radius - 0.17) p.x = Math.max(left, Math.min(p.x, right))
    else p.z = -15 + radius
  }
  p.z = Math.max(p.z, pier.z + 4.7 + radius)
}
// Project to the nearest connected strip of walkable paving. The court and
// trapeze share a promenade, separated from the lagoon by open lake.
function constrainSouth(p: Point, radius: number) {
  let best = Infinity,
    x = p.x,
    z = p.z
  function strip(left: number, right: number, front: number, back: number) {
    const u = clamp(p.x, left + radius, right - radius)
    const v = clamp(p.z, front + radius, back - radius)
    const d = (p.x - u) ** 2 + (p.z - v) ** 2
    if (d < best) {
      best = d
      x = u
      z = v
    }
  }
  strip(-32, 8, 20, 35)
  strip(-32, 32, 20, practiceArea.front)
  strip(8, practiceArea.right, 23, practiceArea.front)
  strip(practiceArea.left, practiceArea.right, 23, practiceArea.back)
  strip(-8, 8, 32, archZ - 1)
  strip(-0.99, 0.99, archZ - 2, archZ + 2)
  strip(-3.2, 3.2, archZ + 1, archZ + 4)
  p.x = x
  p.z = z
}
