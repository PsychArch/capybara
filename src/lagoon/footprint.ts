import { offset } from '../core/geometry.ts'
import type { Obstacle } from '../world/obstacles.ts'
import { arches, groveRadius, groves, loungers, palms, river, supports } from './geography.ts'
import { room } from './swimDay.ts'

export const lagoonFootprint: Obstacle[] = [
  ...palms.map(([x, z]) => ({ x, z, r: 0.46, h: 6 })),
  // The camera handles the cubbies as a single building.
  ...Array.from({ length: 19 }, (_, i) => ({ x: room.front - 0.58, z: room.z + (i - 9) * 0.41, r: 0.66, h: 0 })),
  ...arches.flatMap((arch) => [-1, 1].map((side) => ({ ...offset(arch, side * 2.54, 0), r: 0.145, h: 2.35 }))),
  ...supports.map(({ x, z }) => ({ x, z, r: 0.24, h: 10 })),
  ...groves.map((z) => ({ x: river.x, z, r: groveRadius - 0.41, h: 5 })),
  ...loungers.flatMap((x) => [16.7, 17.6, 18.5].map((z) => ({ x, z, r: 0.52, h: 1.3 }))),
  ...[50.5, 57.5].map((x) => ({ x, z: 18, r: 0.2, h: 3.3 })),
]
