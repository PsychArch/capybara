import { bumpers, carousel, coaster, cups, flying, pierHalfWidth, practice, slide, wheel } from '../attractions/places.ts'
import { offset, type Point } from '../core/geometry.ts'
import { cos, sin, tau } from '../core/math.ts'
import { groveRadius, groves, island, palms, river, riverPoint } from '../lagoon/geography.ts'
import { room, shower } from '../lagoon/swimDay.ts'
import { archZ, cinema, cinemaDoor, counter, fountain, popcornCounter, shop } from './places.ts'
import { beds, benches, lamps, trees } from './scenery.ts'

// Where the park is lit at night. This file has no 3D code. lampLight.ts turns it into light and fittings.

/** The part of the park that has lamps, in meters. */
export const area = { left: -48, back: -46, width: 128, depth: 104 }

// Warm white, like the LEDs in a hotel lobby, with a few colors kept for the rides and the water.
const white = '255,208,150',
  amber = '255,184,104',
  rose = '255,120,130',
  aqua = '70,222,226',
  pool = '130,226,236',
  violet = '186,132,255'

/** A pool of light: where, how far it reaches, its color and its strength. */
export type Pool = [Point, number, string, number]

/** Light that falls from lamps and signs. */
export const pools: Pool[] = [
  ...lamps.map(([x, z]): Pool => [{ x, z }, 8.5, white, 0.85]),
  ...[-7, 0, 7].map((x): Pool => [{ x, z: archZ }, 8, white, 0.62]),
  // Lights hidden in the trees shine down through the leaves.
  ...trees.map(([x, z, size]): Pool => [{ x, z }, 7.5 * size, white, 0.45]),
  ...[40, 34].map((z): Pool => [{ x: 0, z }, 8, white, 0.45]),
  ...benches.map(([x, z]): Pool => [{ x, z }, 1.7, white, 0.4]),
  [carousel, 13, amber, 0.95],
  [cups, 11, white, 0.7],
  [coaster, 9, white, 0.75],
  [wheel, 14, white, 0.75],
  [{ x: wheel.x, z: -19 }, 6, white, 0.5],
  [counter, 9, white, 0.9],
  [cinemaDoor, 9, rose, 0.75],
  [popcornCounter, 6, white, 0.75],
  [fountain, 7, aqua, 0.55],
  [bumpers, 14, violet, 0.75],
  [offset(bumpers, 0, bumpers.reach), 7, white, 0.55],
  [practice, 9, white, 0.65],
  [flying, 11, rose, 0.5],
  [{ x: 52, z: flying.z }, 12, violet, 0.45],
  // Plain stretches of paving between the lamps.
  ...[
    [-14, 24],
    [0, 21],
    [0, 13],
    [2, -10],
    [22, 24.5],
    [30, 24.8],
    [38, 24.8],
  ].map(([x, z]): Pool => [{ x, z }, 7, white, 0.4]),
  // The way to the lagoon, which used to be the darkest corner of the park.
  [{ x: 29, z: 0 }, 7, white, 0.6],
  // The restaurant and the bridge.
  [{ x: 36, z: -11 }, 7, white, 0.9],
  [{ x: 36, z: -6 }, 6, white, 0.6],
  [{ x: 36, z: 0 }, 6, white, 0.6],
  // Lights under the water.
  [river, 17, pool, 0.42],
  ...Array.from({ length: 14 }, (_, i): Pool => [riverPoint((i * tau) / 14, 1.02), 3.4, pool, 0.55]),
  ...groves.map((z): Pool => [{ x: river.x, z }, 6, white, 0.5]),
  ...palms.map(([x, z]): Pool => [{ x, z }, 5, white, 0.4]),
  [{ x: room.front, z: room.z }, 7, white, 0.75],
  [shower, 4, white, 0.45],
  [slide, 8, aqua, 0.65],
  [{ x: 54, z: 18 }, 9, white, 0.55],
]

const cinemaWall = (x: number, z: number): Pool => [offset(cinema, x, z), 1.9, white, 1]
const shopWall = (x: number, z: number): Pool => [offset(shop, x, z), 1.8, white, 0.7]
const across = [-5.2, -2.6, 0, 2.6, 5.2]

/** Spotlights in the ground that shine up trees, walls and pillars. */
export const washes: Pool[] = [
  ...trees.map(([x, z, size]): Pool => [{ x, z }, 4.3 * size, white, 0.75]),
  ...palms.map(([x, z]): Pool => [{ x, z }, 3.6, white, 0.95]),
  ...groves.map((z): Pool => [{ x: river.x, z }, 4.6, white, 0.9]),
  // The hedges and cypresses along the west and south of the garden.
  ...Array.from({ length: 6 }, (_, i): Pool => [{ x: -29.5 + i * 3.9, z: 34 }, 2.9, white, 0.6]),
  ...Array.from({ length: 5 }, (_, i): Pool => [{ x: -31, z: 31.5 - i * 3.9 }, 2.9, white, 0.6]),
  // The gate's pillars and the wheel's feet.
  ...[-7, 7].map((x): Pool => [{ x, z: archZ }, 3, white, 1]),
  ...[-5.5, 5.5].flatMap((x) => [-3, 3].map((z): Pool => [{ x: wheel.x + x, z: wheel.z + z }, 4.6, white, 1])),
  ...across.map((x) => cinemaWall(x, -4.5)),
  ...[-2.9, 0, 2.9].flatMap((z) => [cinemaWall(-6.8, z), cinemaWall(6.8, z)]),
  ...[-3.6, -1.2, 1.2, 3.6].map((x) => shopWall(x, -2.9)),
  ...[-1.2, 1.2].flatMap((z) => [shopWall(-5.2, z), shopWall(5.2, z)]),
  [fountain, 3.4, white, 0.9],
  [carousel, 8, amber, 0.45],
  ...[33, 36, 39].map((x): Pool => [{ x, z: -13.4 }, 2, white, 0.7]),
  [slide, 4.5, aqua, 0.9],
]

/** A strip of LEDs set into the ground, as a path that may close into a ring. */
export type Strip = { path: Point[]; closed?: boolean; y: number; color: string; reach: number; strength: number }

const line = (x: number, z: number, x2: number, z2: number, reach = 1.1): Strip => ({
  path: [
    { x, z },
    { x: x2, z: z2 },
  ],
  y: 0.012,
  color: white,
  reach,
  strength: 0.75,
})
function ring({ x, z }: Point, r: number, y = 0.012, color = white, reach = 0.95): Strip {
  const n = Math.max(24, Math.round(r * 9))
  const path = Array.from({ length: n }, (_, i) => ({ x: x + r * sin((i * tau) / n), z: z + r * cos((i * tau) / n) }))
  return { path, closed: true, y, color, reach, strength: 0.7 }
}

const bridgeEdge = island.bridgeWidth / 2 - 0.3
export const strips: Strip[] = [
  // Both sides of the promenade, from the ticket desks to the bridge.
  ...[-3.73, 3.73].map((x) => line(x, 3, x, 43.4)),
  // The path past Capy Bumpers to the trapeze.
  line(8.4, 26.72, 43.6, 26.72),
  // The bridge and the wheel's pier.
  ...[-bridgeEdge, bridgeEdge].map((z) => line(32, z, island.left, z)),
  ...[-1, 1].map((side) => {
    const x = wheel.x + side * (pierHalfWidth - 0.3)
    return line(x, -15.2, x, -21.2)
  }),
  // Rings outside the tiles around the rides and squares.
  ring({ x: 0, z: 3 }, 4.42),
  ring({ x: 2, z: -12 }, 2.42),
  ring({ x: 0, z: 29 }, 2.87),
  ring(fountain, 4.72),
  ring(carousel, 9.37),
  ring(cups, 8.32),
  // Under the rim of the fountain.
  ring(fountain, 3.585, 0.405, aqua, 0.8),
  // Every flower bed seems to float.
  ...beds.map(([x, z, r]) => ring({ x, z }, r + 0.12, 0.025)),
  // The lagoon's edge and its two islands.
  { ...ring(river, 1), path: Array.from({ length: 110 }, (_, i) => riverPoint((i * tau) / 110, 1.225)), color: pool },
  ...groves.map((z) => ring({ x: river.x, z }, groveRadius + 0.06, 0.05)),
]
