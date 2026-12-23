import { distance, type Point } from '../core/geometry.ts'
import type { Obstacle } from '../world/obstacles.ts'

// The dining deck opens onto both banks just north of the bridge rail.
export const tables = [
  { x: 34.2, z: -11.45, name: 'Indoor' },
  { x: 34.2, z: -7.35, name: 'Patio' },
  { x: 37.8, z: -7.35, name: 'Patio' },
]
export type Table = (typeof tables)[number]
export const snackWindow = { x: 38, z: -9.45 }

export function diningAt(p: Point) {
  if (distance(p, snackWindow) < 1.23) return 'window'
  return tables.find((table) => distance(p, table) < 1.92)
}

export const diningFootprint: Obstacle[] = tables.flatMap((table) => [
  { ...table, r: 0.66, h: 0.9 },
  { x: table.x, z: table.z - 1, r: 0.43, h: 1 },
])
for (let x = 32; x <= 40; x += 0.5) {
  diningFootprint.push({ x, z: -13.7, r: 0.16, h: 4 })
  if (x >= 37) diningFootprint.push({ x, z: -10.38, r: 0.22, h: 3.3 })
}
