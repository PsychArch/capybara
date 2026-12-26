import { offset, type Placement, type Point } from '../core/geometry.ts'
import type { Obstacle } from '../world/obstacles.ts'

// Where each attraction stands. This file has no 3D code, so that paths,
// collisions, sound, guests and the map can all read from the same data.
export type AttractionPlace = Placement & {
  kind: string
  name: string
  /** Distance from the center to the entrance, along the front. */
  reach?: number
}

/** Rides that turn without stopping. A vacant seat is brought to the entrance on request. */
const circuit = <Kind extends string>(place: {
  kind: Kind
  name: string
  x: number
  z: number
  yaw: number
  reach: number
  radius: number
  /** Seats that line up with the entrance. Guests take the odd ones and any inner row. */
  seats: number
  /** Seconds per turn. */
  cycle: number
  /** How far into its first turn the ride is when the park opens. */
  headStart: number
  /** Depth of the soft shadow under the ride. */
  shade: number
  /** Seat n is filled by guest number `guests + n`. */
  guests: number
  queue: {
    /** The side of the steps for a guest who boards. The others wait on the opposite side. */
    side: 1 | -1
    /** Whether one waiting guest gets on and off between turns. */
    boards: boolean
    /** Distance from the entrance to the watching crowd, and who is in it. */
    gap: number
    guests: [number, number]
  }
}) => place

export const wheel = circuit({
  kind: 'wheel',
  name: 'Mandarin Sky Wheel',
  x: 2,
  z: -26,
  yaw: 0,
  reach: 5.25,
  radius: 14,
  seats: 16,
  cycle: 40,
  headStart: 1.5,
  shade: 14,
  guests: 62,
  queue: { side: 1, boards: false, gap: 7.09, guests: [76, 86] },
})
export const carousel = circuit({
  kind: 'carousel',
  name: 'Lily Pond Carousel',
  x: -15,
  z: 0,
  yaw: 0.94,
  reach: 8.75,
  radius: 8,
  seats: 8,
  cycle: 21,
  headStart: 4.72,
  shade: 21.6,
  guests: 80,
  queue: { side: 1, boards: true, gap: 0.65, guests: [54, 25] },
})
export const cups = circuit({
  kind: 'cups',
  name: 'Hot Spring Teacups',
  x: 20,
  z: -5,
  yaw: -0.9,
  reach: 7.8,
  radius: 7,
  seats: 6,
  cycle: 18,
  headStart: 7.94,
  shade: 18.9,
  guests: 98,
  queue: { side: -1, boards: true, gap: 0.65, guests: [53, 60] },
})
export const circuits = [wheel, carousel, cups]
export type CircuitPlace = (typeof circuits)[number]

export const coaster = { kind: 'coaster', name: 'Citrus Rush', x: -30, z: 4, yaw: Math.PI / 2, reach: 4 } as const
export const lanterns = { kind: 'lanterns', name: 'Flying Orange Lanterns', x: 15.6, z: -18, yaw: 0, reach: 4.6 } as const
export const treasure = { kind: 'treasure', name: 'Lake Treasure Boat', x: -21.8, z: -18, yaw: 0, reach: 4.8 } as const
export const mine = { kind: 'mine', name: 'Orange Mine', x: -20, z: 33, yaw: Math.PI, reach: 4.5 } as const
export const slide = { kind: 'slide', name: 'Glow Grove', x: 69, z: 8, yaw: Math.PI, reach: 3 } as const
export const bumpers = {
  kind: 'bumpers',
  name: 'Capy Bumpers',
  x: 18.5,
  z: 35.5,
  yaw: Math.PI,
  reach: 10,
  width: 20,
  depth: 16,
} as const
export const flying = { kind: 'trapeze', name: 'Flying Capybara', x: 39.4, z: 31, yaw: Math.PI } as const
export const practice = { name: 'Practice Swing', x: 33, z: flying.z }
export const trapezeDeck = { left: 29, right: 65, front: 27, back: 41 }
export const practiceArea = { ...trapezeDeck, right: 44, back: 32.5 }

/** How close to an entrance the player must stand to board. */
export const entryRadius = 3.18
export const entrance = (place: Placement & { reach?: number }): Point => offset(place, 0, place.reach ?? 0)

export const pierHalfWidth = 2.54

const along = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step + 1e-9) + 1 }, (_, i) => from + i * step)

/** Everything solid that belongs to an attraction. Add a new ride's footprint here. */
export const attractionFootprints: Obstacle[] = [
  ...along(-2, 2, 1).map((x) => ({ x: mine.x + x, z: mine.z, r: 2.15, h: 5.5 })),
  // The coaster's track, then the station around it.
  ...along(-8, 16, 1).map((z) => ({ x: coaster.x, z, r: 1.19, h: 4 })),
  ...along(-0.5, 10.5, 1).map((z) => ({ x: coaster.x, z, r: 3.12, h: 7 })),
  ...[carousel, cups].map(({ x, z, radius }) => ({ x, z, r: radius, h: 12 })),
  ...along(-11, 11, 2).map((x) => ({ x: wheel.x + x, z: wheel.z, r: 4.65, h: 30 })),
  { x: slide.x, z: slide.z, r: 1.9, h: 17 },
]
