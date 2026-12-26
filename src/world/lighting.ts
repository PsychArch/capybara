import { trackPoint } from '../attractions/coaster/track.ts'
import {
  bumpers,
  carousel,
  circuits,
  coaster,
  cups,
  entrance,
  flying,
  mine,
  lanterns,
  treasure,
  pierHalfWidth,
  practice,
  slide,
  wheel,
} from '../attractions/places.ts'
import { high, low, podium } from '../attractions/trapeze/run.ts'
import { offset, type Point } from '../core/geometry.ts'
import { cos, sin, tau } from '../core/math.ts'
import { groves, island, river, riverPoint } from '../lagoon/geography.ts'
import { room } from '../lagoon/swimDay.ts'
import { archZ, cinema, cinemaDoor, counter, fountain, popcornCounter, shop } from './places.ts'
import { lamps, trees } from './scenery.ts'

// Where the park is lit at night. Nothing is drawn here. lampLight.ts turns it into light and fittings.
//
// Light is for the places that matter: the rides, the entrances, the counters and the way between them.
// Gardens, water, forest and open paving stay in the moonlight, which is what makes the rest glow.

/** The part of the park that has lamps, in meters. */
export const area = { left: -50, back: -51, width: 130, depth: 113 }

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
  // Each lamp makes a small island of light along the paths.
  ...lamps.map(([x, z]): Pool => [{ x, z }, 6, white, 0.6]),
  // A faint glow down the middle of the promenade, so that nobody there is only a silhouette.
  ...[12, 21, 30, 38].map((z): Pool => [{ x: 0, z }, 7, white, 0.2]),
  ...[-7, 0, 7].map((x): Pool => [{ x, z: archZ }, 7, white, 0.5, 8.5]),
  [counter, 7, white, 0.75],
  [cinemaDoor, 7, rose, 0.6],
  [popcornCounter, 4.5, white, 0.6],
  [fountain, 6, aqua, 0.5, 4.5],
  // The rides are lit from their entrances all the way up, so that riders never leave the light.
  ...circuits.map((ride): Pool => [entrance(ride), 4, white, 0.45]),
  [carousel, 12, amber, 0.85, 8],
  [cups, 9.5, white, 0.6, 4.5],
  [treasure, 7, aqua, 0.8, 5],
  // Underwater lights share the lamp map. Keep their reach below the surface.
  ...[
    [0, -4.5],
    [0, -15],
    [6, -22],
    [6, -26],
  ].map(([x, z]): Pool => [offset(treasure, x, z), 6, white, 0.92, 0]),
  [lanterns, 7, amber, 0.8, 5],
  [mine, 7, white, 0.85, 6],
  [{ x: mine.x + 6, z: mine.z + 6 }, 6, amber, 0.8, 6],
  ...[5, 10, 15, 20, 23].map((z): Pool => [{ x: mine.x, z: mine.z + z }, 6, white, 0.5, 5 + z * 0.25]),
  [coaster, 7, white, 0.6, 6.5],
  ...track.map((at): Pool => [at, 4, white, 0.24, at.y + 2.6]),
  ...[-12, -6, 0, 6, 12].map((x): Pool => [{ x: wheel.x + x, z: wheel.z }, 7, white, 0.26, 31]),
  [{ x: wheel.x, z: -19 }, 5, white, 0.5],
  ...[-6, 0, 6].flatMap((x) => [-4, 4].map((z): Pool => [{ x: bumpers.x + x, z: bumpers.z + z }, 6.5, lilac, 0.36, 5])),
  [offset(bumpers, 0, bumpers.reach), 5, white, 0.5],
  [slide, 6, aqua, 0.5, 17],
  // Flying Capybara: the takeoff, the arc over the mat and the landing.
  [practice, 5, white, 0.5],
  [low, 5, white, 0.5, low.y],
  [flying, 5, white, 0.55],
  ...[-9.5, -4.8, 0, 4.8].map((x): Pool => [{ x: high.x + x, z: high.z - 0.5 }, 5.5, white, 0.5, high.y + 1.5]),
  [podium, 6, white, 0.65, high.y],
  // The restaurant, the bridge and the changing room.
  [{ x: 36, z: -11 }, 6, white, 0.7, 4.6],
  [{ x: 36, z: 0 }, 5.5, white, 0.5, 5],
  [{ x: room.front, z: room.z }, 5.5, white, 0.55],
  // Lights under the water.
  [river, 15, pool, 0.2],
  ...Array.from({ length: 14 }, (_, i): Pool => [riverPoint((i * tau) / 14, 1.02), 3.2, pool, 0.36]),
]

const cinemaWall = (x: number, z: number): Pool => [offset(cinema, x, z), 1.9, white, 0.9]
const shopWall = (x: number, z: number): Pool => [offset(shop, x, z), 1.8, white, 0.6]

/** The trees that line the way through the park. The other trees stay dark. */
export const featured = trees.filter(([x, z]) => Math.abs(x) < 12 && z < 25)

/** Spotlights in the ground that shine up trees, walls and pillars. */
export const washes: Pool[] = [
  ...featured.map(([x, z, size]): Pool => [{ x, z }, 3.6 * size, leafy, 0.5]),
  ...groves.map((z): Pool => [{ x: river.x, z }, 4, leafy, 0.45]),
  // The gate's pillars, the wheel's feet and the masts of the trapeze.
  ...[-7, 7].map((x): Pool => [{ x, z: archZ }, 3, white, 0.75, 9]),
  ...[-5.5, 5.5].flatMap((x) => [-3, 3].map((z): Pool => [{ x: wheel.x + x, z: wheel.z + z }, 4.2, white, 0.55, 13])),
  ...[-10.5, 10.5].map((x): Pool => [{ x: high.x + x, z: high.z + 2 }, 2.4, white, 0.55, 11]),
  // The posters behind the cinema and on its sides.
  ...[-4.27, 4.27].map((x) => cinemaWall(x, -4.5)),
  ...[cinemaWall(-6.8, 0), cinemaWall(6.8, 0)],
  ...[-1.2, 1.2].map((x) => shopWall(x, -2.9)),
  [fountain, 3.4, white, 0.7],
  [carousel, 8, amber, 0.35],
  [slide, 4.5, aqua, 0.5, 15],
]

/** A strip of LEDs on the ground, which may close into a ring. */
export type Strip = { path: Point[]; closed?: boolean; y: number; color: string; reach: number; strength: number }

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
  // Rings outside the tiles around the rides and the central square.
  ring({ x: 0, z: 3 }, 4.42),
  ring(fountain, 4.72),
  ring(carousel, 9.37),
  ring(cups, 8.32),
  // Under the rim of the fountain.
  ring(fountain, 3.585, 0.405, aqua, 0.8),
  // The lagoon's edge.
  { ...ring(river, 1), path: Array.from({ length: 110 }, (_, i) => riverPoint((i * tau) / 110, 1.225)), color: pool },
]
