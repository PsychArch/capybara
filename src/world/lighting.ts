import { trackPoint } from '../attractions/coaster/track.ts'
import { bumpers, carousel, coaster, cups, flying, pierHalfWidth, practice, slide, wheel } from '../attractions/places.ts'
import { high, low, podium } from '../attractions/trapeze/run.ts'
import { offset, type Point } from '../core/geometry.ts'
import { cos, sin, tau } from '../core/math.ts'
import { groveRadius, groves, island, palms, river, riverPoint, supports } from '../lagoon/geography.ts'
import { room, shower } from '../lagoon/swimDay.ts'
import { railings } from './fences.ts'
import { archZ, cinema, cinemaDoor, counter, fountain, popcornCounter, shop } from './places.ts'
import { beds, benches, lamps, trees } from './scenery.ts'

// Where the park is lit at night. Nothing is drawn here. lampLight.ts turns it into light and fittings.

/** The part of the park that has lamps, in meters. */
export const area = { left: -50, back: -46, width: 130, depth: 104 }

// Warm white, like the LEDs in a hotel lobby, with a few colors kept for the rides and the water.
const white = '255,208,150',
  // Leaves look fresher in a cooler white, and it keeps bark from turning orange.
  leafy = '238,228,190',
  amber = '255,190,116',
  rose = '255,140,140',
  aqua = '110,226,226',
  pool = '130,226,236',
  lilac = '224,208,255'

/**
 * A light: where, how far it reaches, its color and its strength. The height is where a lamp hangs,
 * or how far up a spotlight carries. Lamps hang just above head height unless they say otherwise.
 */
export type Pool = [at: Point, reach: number, color: string, strength: number, height?: number]
export const lampHeight = 3.4,
  spotlightCarry = 7.7

/** How a pool of light fades, from its middle to its edge. */
export const fade: [at: number, share: number][] = [
  [0, 1],
  [0.2, 0.8],
  [0.45, 0.38],
  [0.7, 0.13],
  [1, 0],
]

/** The coaster's track, every three meters or so. */
const track = Array.from({ length: 44 }, (_, i) => trackPoint(i / 44))

/** Light that falls from lamps and signs. */
export const pools: Pool[] = [
  ...lamps.map(([x, z]): Pool => [{ x, z }, 8.5, white, 0.72]),
  ...[-7, 0, 7].map((x): Pool => [{ x, z: archZ }, 8, white, 0.55, 8.5]),
  // Lights hidden in the trees shine down through the leaves.
  ...trees.map(([x, z, size]): Pool => [{ x, z }, 7.5 * size, white, 0.42]),
  ...[40, 34].map((z): Pool => [{ x: 0, z }, 8, white, 0.45]),
  ...benches.map(([x, z]): Pool => [{ x, z }, 1.7, white, 0.35]),
  [counter, 9, white, 0.75],
  [shop, 6, white, 0.35, 7],
  [cinemaDoor, 9, rose, 0.55],
  [cinema, 9, white, 0.35, 9],
  [popcornCounter, 6, white, 0.6],
  [fountain, 7, aqua, 0.5, 4.5],
  // The rides are lit all the way up, so that riders never leave the light.
  [carousel, 13, amber, 0.85, 8],
  [cups, 11, white, 0.65, 4.5],
  [coaster, 9, white, 0.6, 6.5],
  ...track.map((at): Pool => [at, 5, white, 0.34, at.y + 2.6]),
  ...[-12, -6, 0, 6, 12].map((x): Pool => [{ x: wheel.x + x, z: wheel.z }, 8, white, 0.42, 31]),
  [{ x: wheel.x, z: -19 }, 6, white, 0.5],
  ...[-6, 0, 6].flatMap((x) =>
    [-4, 4].map((z): Pool => [{ x: bumpers.x + x, z: bumpers.z + z }, 7.5, lilac, 0.45, 5]),
  ),
  [offset(bumpers, 0, bumpers.reach), 7, white, 0.5],
  [slide, 7, aqua, 0.5, 17],
  // Flying Capybara: the takeoff, the arc over the mat, the landing and the walk along the front.
  [practice, 7, white, 0.55],
  [low, 6.5, white, 0.55, low.y],
  [flying, 7, white, 0.5],
  ...[-9.5, -4.8, 0, 4.8].map((x): Pool => [{ x: high.x + x, z: high.z - 0.5 }, 7, white, 0.45, high.y + 1.5]),
  [podium, 7.5, white, 0.65, high.y],
  ...[47, 54, 61].map((x): Pool => [{ x, z: flying.z }, 7, white, 0.42]),
  // Plain stretches of paving between the lamps.
  ...[
    [-14, 24],
    [0, 21],
    [0, 13],
    [1.5, 4],
    [1.5, -3.5],
    [2, -10],
    [22, 24.5],
    [30, 24.8],
    [38, 24.8],
    [-21, -7.5],
    [-27, -11],
  ].map(([x, z]): Pool => [{ x, z }, 7, white, 0.4]),
  [{ x: 29, z: 0 }, 7, white, 0.5],
  // The restaurant and the bridge.
  [{ x: 36, z: -11 }, 7, white, 0.7, 4.6],
  [{ x: 36, z: -6 }, 6, white, 0.5],
  [{ x: 36, z: 0 }, 6, white, 0.55, 5],
  // Lights under the water.
  [river, 17, pool, 0.4],
  ...Array.from({ length: 14 }, (_, i): Pool => [riverPoint((i * tau) / 14, 1.02), 3.4, pool, 0.5]),
  ...groves.map((z): Pool => [{ x: river.x, z }, 6, white, 0.45]),
  ...palms.map(([x, z]): Pool => [{ x, z }, 6, white, 0.32]),
  // The banks of the lagoon.
  ...[
    [43, -6],
    [54, -17.5],
    [66, -17],
    [67, -8.5],
    [68.5, 1],
    [64, 10.5],
    [67, 16],
    [54, 18],
    [43, 18],
  ].map(([x, z]): Pool => [{ x, z }, 7, white, 0.28]),
  [{ x: room.front, z: room.z }, 7, white, 0.6],
  [shower, 4, white, 0.4],
]

const cinemaWall = (x: number, z: number): Pool => [offset(cinema, x, z), 1.9, white, 0.9]
const shopWall = (x: number, z: number): Pool => [offset(shop, x, z), 1.8, white, 0.6]

/** Spotlights in the ground that shine up trees, walls and pillars. */
export const washes: Pool[] = [
  ...trees.map(([x, z, size]): Pool => [{ x, z }, 4.3 * size, leafy, 0.62]),
  ...palms.map(([x, z]): Pool => [{ x, z }, 3.6, leafy, 0.7]),
  ...groves.map((z): Pool => [{ x: river.x, z }, 4.6, leafy, 0.7]),
  // The hedges and cypresses along the west and south of the garden.
  ...Array.from({ length: 6 }, (_, i): Pool => [{ x: -29.5 + i * 3.9, z: 34 }, 2.9, leafy, 0.55]),
  ...Array.from({ length: 5 }, (_, i): Pool => [{ x: -31, z: 31.5 - i * 3.9 }, 2.9, leafy, 0.55]),
  // The gate's pillars, the wheel's feet and the masts of the trapeze.
  ...[-7, 7].map((x): Pool => [{ x, z: archZ }, 3, white, 0.8, 9]),
  ...[-5.5, 5.5].flatMap((x) => [-3, 3].map((z): Pool => [{ x: wheel.x + x, z: wheel.z + z }, 4.6, white, 0.7, 15])),
  ...[-10.5, 10.5].map((x): Pool => [{ x: high.x + x, z: high.z + 2 }, 2.6, white, 0.7, 11]),
  ...[-3.24, 3.24].map((x): Pool => [{ x: low.x + x, z: low.z + 2 }, 2, white, 0.6]),
  ...[-5.2, -2.6, 0, 2.6, 5.2].map((x) => cinemaWall(x, -4.5)),
  ...[-2.9, 0, 2.9].flatMap((z) => [cinemaWall(-6.8, z), cinemaWall(6.8, z)]),
  ...[-3.6, -1.2, 1.2, 3.6].map((x) => shopWall(x, -2.9)),
  ...[-1.2, 1.2].flatMap((z) => [shopWall(-5.2, z), shopWall(5.2, z)]),
  [fountain, 3.4, white, 0.8],
  [carousel, 8, amber, 0.4],
  ...[33, 36, 39].map((x): Pool => [{ x, z: -13.4 }, 2, white, 0.6]),
  [slide, 4.5, aqua, 0.6, 15],
  ...supports.map(({ x, z }): Pool => [{ x, z }, 3, white, 0.6, 11]),
]

/** A line of light on the ground, which may close into a ring. With a height, it is a strip of LEDs. */
export type Strip = { path: Point[]; closed?: boolean; y?: number; color: string; reach: number; strength: number }

const line = (x: number, z: number, x2: number, z2: number, reach = 1.1): Strip => ({
  path: [
    { x, z },
    { x: x2, z: z2 },
  ],
  y: 0.012,
  color: white,
  reach,
  strength: 0.62,
})
function ring({ x, z }: Point, r: number, y = 0.012, color = white, reach = 0.95): Strip {
  const n = Math.max(24, Math.round(r * 9))
  const path = Array.from({ length: n }, (_, i) => ({ x: x + r * sin((i * tau) / n), z: z + r * cos((i * tau) / n) }))
  return { path, closed: true, y, color, reach, strength: 0.6 }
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
  // The lights on the railings' posts run together along the water.
  ...railings.map((path): Strip => ({ path, color: white, reach: 3.2, strength: 0.34 })),
]
