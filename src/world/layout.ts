import { poolFence, room, arches, supports, groveRadius, island, palms, groves, river, slide, loungers } from '../lagoon/lagoon.ts'
export type Point = { x: number; z: number }
export type RideName = 'wheel' | 'carousel' | 'cups'
export const promenade = { x: 0, z: 23 }
export const rides = [
  { kind: 'wheel', name: 'Mandarin Sky Wheel', x: 2, z: -26, yaw: 0, reach: 5.25, radius: 14 },
  { kind: 'carousel', name: 'Lily Pond Carousel', x: -15, z: 0, yaw: 0.94, reach: 8.75, radius: 8 },
  { kind: 'cups', name: 'Hot Spring Teacups', x: 20, z: -5, yaw: -0.9, reach: 7.8, radius: 7 },
] as const
export const coaster = { kind: 'coaster', name: 'Citrus Rush', x: -30, z: 4, yaw: Math.PI / 2, reach: 4 } as const
export const bumpers = {
  kind: 'bumpers', name: 'Capy Bumpers', x: 18.5, z: 35.5, yaw: Math.PI, reach: 10, width: 20, depth: 16,
} as const
export const flying = { kind: 'trapeze', name: 'Flying Capybara', x: 39.4, z: 31, yaw: Math.PI } as const
export const practice = { name: 'Practice Swing', x: 33, z: flying.z }
export const trapezeDeck = { left: 29, right: 65, front: 27, back: 41 }
export const practiceArea = { ...trapezeDeck, right: 44, back: 32.5 }
export const entryRadius = 3.18
export const cinema = { name: '5D Cinema', x: 27.6, z: 15, yaw: -Math.PI / 2, reach: 5.7 }
export const cinemaDoor = offset(cinema, 0, cinema.reach)
export const popcornStand = { ...offset(cinema, 4.95, 5.3), yaw: cinema.yaw }
export const popcornCounter = offset(popcornStand, 0, 1.75)
export function cinemaInteraction(p: Point) {
  if (distance(p, cinemaDoor) < 3) return 'movie'
  if (distance(p, popcornCounter) < 2.1) return 'popcorn'
}
export const shop = { x: 11.4, z: 12, yaw: -0.82 }
export function offset(c: Point & { yaw: number }, x: number, z: number) {
  return { x: c.x + x * Math.cos(c.yaw) + z * Math.sin(c.yaw), z: c.z + z * Math.cos(c.yaw) - x * Math.sin(c.yaw) }
}
export const pierHalfWidth = 2.54
export const counter = offset(shop, 0, 3.55)
export const fountain = { x: -21, z: 18 }
export const trees = [
  [-9, 18, 1.03],
  [9.6, 23, 1.1],
  [-11, 28, 0.94],
  [-17, 30, 1.22],
  [-28, 32, 1.08],
  [-25, 29, 1.24],
  [-9, -11, 0.81],
  [29, -11, 1.28],
  [28, 5, 0.85],
  [-30, 23, 0.96],
  [-18, -12, 1.2],
  [11, -11, 0.9],
]
export const beds = [
  [-7.9, 18, 3.4],
  [9.1, 23, 3.1],
  [-11, 29, 3.6],
  [-17, 30, 2.5],
  [-25, 31, 4.7],
  [-9, -12.2, 2.75],
  [29, -11, 3.7],
  [28, 5, 3.2],
  [-3.4, -5.8, 1.65],
  [9.6, 0.4, 2.1],
  [-16.9, -13, 1.85],
  [11.5, -12.4, 1.85],
]
export const benches = [
  [-12.6, 18, Math.PI / 2],
  [-21, 23.6, Math.PI],
  [-26.7, 18, Math.PI / 2],
  [4.8, 23, -Math.PI / 2],
  [-5.3, 14, 1.9],
  [-5.6, 37, Math.PI / 2],
  [18.3, 12.2, -Math.PI / 2],
  [-13, -13, 0],
  [7, -13.25, 0],
  [19, -13.4, 0],
  [-3.7, -8, 0.1 + Math.PI],
  [7, 0, -Math.PI / 2],
  [-4, 30, Math.PI],
]
export const chairs = [
  [5.2, 17.7, -1.02],
  [6.5, 18.6, -0.79],
  [-16, 22.7, -2.62],
  [-17.3, 23.4, -2.47],
  [-24.6, -11, 1],
  [19, 8.8, 0.4],
  [20.5, 8.5, -0.54],
]
export const seatedVisitors = [
  [1, 27, -0.47, 0.25],
  [1, 21, 0.47, -0.3],
  [3, 47, -0.49, 0],
  [8, 46, 0.49, 0],
]
export const cinemaLamp = [20.6, 22.65]
export const lamps = [
  [-5.8, 21.3],
  [7.22, 21.8],
  [-6.1, 10.5],
  [10.9, 6.3],
  [-5.8, -5],
  [8.6, -2],
  [-9, -14.5],
  [12, -14.5],
  [-16, 11.5],
  [-24, 24],
  cinemaLamp,
  [-25.4, 10.4],
  [-25.4, -1.3],
  [18, 7],
  [25, -13],
  [-6.7, 29.5],
  [6.7, 29.5],
  [-1, -14.5],
]
export const carts = [
  [-11.5, 11.8, 1.1],
  [5.7, 37, -2.5],
]
export const signs = [
  [-4.87, 16.97, 0.35],
  [6.8, 7, -0.5],
  [-5, -10, 0],
]
export const bins = [
  [5.4, 26],
  [12.7, 18.3],
  [-10, 10.4],
  [-23, 22],
  [11, -5],
  [-1.8, -14],
]
export const archZ = 45
export const spawn = { x: 0, z: archZ + 3.3 }
export const desks = [{ x: -2.1, z: archZ }, { x: 2.1, z: archZ }]
export type Obstacle = Point & { r: number; h: number }
export const obstacles: Obstacle[] = []
for (const desk of desks) obstacles.push({ ...desk, r: 0.95, h: 1.8 })
function circles(list: readonly number[][], r: number, h: number, bed = false) {
  for (const [x, z, s] of list) obstacles.push({ x, z, r: bed ? s : r, h })
}
circles(palms, 0.46, 6)
// The camera handles the cubbies as a single building.
for (let i = -9; i <= 9; i++)
  obstacles.push({ x: room.front - 0.58, z: room.z + i * 0.41, r: 0.66, h: 0 })
for (const arch of arches)
  for (const side of [-1, 1]) obstacles.push({ ...offset(arch, side * 2.54, 0), r: 0.145, h: 2.35 })
for (const { x, z } of supports) obstacles.push({ x, z, r: 0.24, h: 10 })
for (const z of groves) obstacles.push({ x: river.x, z, r: groveRadius - 0.41, h: 5 })
obstacles.push({ ...slide, r: 1.9, h: 17 })
for (const x of loungers) for (const z of [16.7, 17.6, 18.5]) obstacles.push({ x, z, r: 0.52, h: 1.3 })
for (const x of [50.5, 57.5]) obstacles.push({ x, z: 18, r: 0.2, h: 3.3 })
circles(beds, 1, 0.6, true)
circles(trees, 0.5, 7)
circles(lamps, 0.23, 4)
circles(chairs, 0.56, 1.38)
circles(bins, 0.36, 1.12)
circles(signs, 0.32, 2.15)
circles(carts, 1.5, 3.5)
circles(
  [
    [-7, archZ],
    [7, archZ],
  ],
  0.98,
  9,
)
for (const [x, z, yaw] of benches) {
  for (const a of [-0.7, 0, 0.7]) obstacles.push({ ...offset({ x, z, yaw }, a, 0), r: 0.44, h: 1.05 })
}
for (let z = -8; z <= 16; z++) obstacles.push({ x: coaster.x, z, r: 1.19, h: 4 })
for (let z = -0.5; z <= 10.5; z += 1) obstacles.push({ x: coaster.x, z, r: 3.12, h: 7 })
for (let z = -5.3; z <= 5.4; z += 0.9) {
  obstacles.push(
    { x: cinema.x - 1.85, z: cinema.z + z, r: 2.25, h: 9 },
    { x: cinema.x + 1.85, z: cinema.z + z, r: 2.25, h: 9 },
  )
}
for (const x of [-0.93, 0, 0.93]) obstacles.push({ ...offset(popcornStand, x, 0), r: 0.86, h: 3.36 })
obstacles.push({ ...fountain, r: 3.55, h: 3.75 })
for (const r of rides.slice(1)) obstacles.push({ x: r.x, z: r.z, r: r.radius, h: 12 })
for (let i = -4; i <= 4; i++) obstacles.push({ ...offset(shop, i, 0), r: 2.75, h: 7 })
for (let i = -11; i <= 11; i += 2) obstacles.push({ x: rides[0].x + i, z: rides[0].z, r: 4.65, h: 30 })
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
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
      const a = poolFence[i - 1], b = poolFence[i]
      const dx = b.x - a.x, dz = b.z - a.z
      const t = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz))
      const x = p.x - a.x - t * dx, z = p.z - a.z - t * dz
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
  const pier = rides[0]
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
  let best = Infinity, x = p.x, z = p.z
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
export const cycleDuration = { wheel: 40, carousel: 21, cups: 18 }
export const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n))
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// The dining deck opens onto both banks just north of the bridge rail.
export const tables = [
  { x: 34.2, z: -11.45, name: 'Indoor' },
  { x: 34.2, z: -7.35, name: 'Patio' },
  { x: 37.8, z: -7.35, name: 'Patio' },
]
export const snackWindow = { x: 38, z: -9.45 }
export function diningAt(p: Point) {
  if (distance(p, snackWindow) < 1.23) return 'window'
  return tables.find(table => distance(p, table) < 1.92)
}
for (const table of tables) {
  obstacles.push({ ...table, r: 0.66, h: 0.9 }, { x: table.x, z: table.z - 1, r: 0.43, h: 1 })
}
for (let x = 32; x <= 40; x += 0.5) {
  obstacles.push({ x, z: -13.7, r: 0.16, h: 4 })
  if (x >= 37) obstacles.push({ x, z: -10.38, r: 0.22, h: 3.3 })
}
