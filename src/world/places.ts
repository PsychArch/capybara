import { offset, type Placement } from '../core/geometry.ts'

// Buildings and landmarks. Attractions are in attractions/places.ts.
export const promenade = { x: 0, z: 23 }
export const archZ = 45
export const spawn = { x: 0, z: archZ + 3.3 }
export const desks = [
  { x: -2.1, z: archZ },
  { x: 2.1, z: archZ },
]
export const cinema = { name: '5D Cinema', x: 27.6, z: 15, yaw: -Math.PI / 2, reach: 5.7 }
export const cinemaDoor = offset(cinema, 0, cinema.reach)
export const popcornStand: Placement = { ...offset(cinema, 4.95, 5.3), yaw: cinema.yaw }
export const popcornCounter = offset(popcornStand, 0, 1.75)
export const shop = { x: 11.4, z: 12, yaw: -0.82 }
export const counter = offset(shop, 0, 3.55)
export const fountain = { x: -21, z: 18 }
