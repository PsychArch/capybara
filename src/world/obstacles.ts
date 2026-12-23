import { attractionFootprints } from '../attractions/places.ts'
import { offset, type Point } from '../core/geometry.ts'
import { diningFootprint } from '../dining/places.ts'
import { lagoonFootprint } from '../lagoon/footprint.ts'
import { archZ, cinema, desks, fountain, popcornStand, shop } from './places.ts'
import { beds, benches, bins, carts, chairs, lamps, signs, trees } from './scenery.ts'

/** A circle that nobody can walk through, and that the camera avoids up to its height. */
export type Obstacle = Point & { r: number; h: number }

const circles = (list: readonly number[][], r: number, h: number) => list.map(([x, z]) => ({ x, z, r, h }))

const cinemaWalls: Obstacle[] = []
for (let z = -5.3; z <= 5.4; z += 0.9)
  for (const side of [-1.85, 1.85]) cinemaWalls.push({ x: cinema.x + side, z: cinema.z + z, r: 2.25, h: 9 })
const shopWalls = Array.from({ length: 9 }, (_, i) => ({ ...offset(shop, i - 4, 0), r: 2.75, h: 7 }))

export const obstacles: Obstacle[] = [
  ...desks.map((desk) => ({ ...desk, r: 0.95, h: 1.8 })),
  ...lagoonFootprint,
  ...beds.map(([x, z, r]) => ({ x, z, r, h: 0.6 })),
  ...circles(trees, 0.5, 7),
  ...circles(lamps, 0.23, 4),
  ...circles(chairs, 0.56, 1.38),
  ...circles(bins, 0.36, 1.12),
  ...circles(signs, 0.32, 2.15),
  ...circles(carts, 1.5, 3.5),
  ...circles(
    [
      [-7, archZ],
      [7, archZ],
    ],
    0.98,
    9,
  ),
  ...benches.flatMap(([x, z, yaw]) =>
    [-0.7, 0, 0.7].map((side) => ({ ...offset({ x, z, yaw }, side, 0), r: 0.44, h: 1.05 })),
  ),
  ...cinemaWalls,
  ...[-0.93, 0, 0.93].map((side) => ({ ...offset(popcornStand, side, 0), r: 0.86, h: 3.36 })),
  { ...fountain, r: 3.55, h: 3.75 },
  ...shopWalls,
  ...attractionFootprints,
  ...diningFootprint,
]
