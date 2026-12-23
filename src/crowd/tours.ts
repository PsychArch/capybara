import { circuits } from '../attractions/places.ts'
import type { Pose } from '../characters/poses.ts'
import { offset, type Placement } from '../core/geometry.ts'
import { pi } from '../core/math.ts'
import { shop } from '../world/places.ts'
import { benches, seatedVisitors } from '../world/scenery.ts'

export type Stop = Placement & { wait: number; action: Pose }
/** Guests repeat their stops forever. One who starts by sitting never leaves. */
export type Tour = {
  /** The guest's number, which decides how they look. */
  guest: number
  stops: Stop[]
  /** Whether they start with an ice cream. */
  cone?: boolean
  /** Meters per second. Leave out for a random stroll. */
  speed?: number
}

const tour = (guest: number, stops: Stop[], options: Pick<Tour, 'cone' | 'speed'> = {}): Tour => ({
  guest,
  stops,
  ...options,
})
const stop = (x: number, z: number, yaw = 0, wait = 0, action: Pose = 'idle'): Stop => ({ x, z, yaw, wait, action })
/** A stop given relative to a place, with x to the side and z in front. */
function local(place: Placement, x: number, z: number, turn: number, wait: number, action?: Pose) {
  const p = offset(place, x, z)
  return stop(p.x, p.z, place.yaw + turn, wait, action)
}

// The entrance promenade. The family and the children with cones amble
// towards the camera on either side, keeping the centre of the path clear.
const promenade = [
  tour(
    64,
    [
      stop(-2.4, 20, 0.63, 4.6, 'eat'),
      stop(-1.69, 21.2, 0.48, 5, 'eat'),
      stop(-3.44, 21.5, -0.61, 4),
      stop(-3.31, 19.04, 1.04, 2, 'eat'),
    ],
    { cone: true, speed: 0.67 },
  ),
  tour(
    45,
    [
      stop(-3.56, 19.27, 0.92, 5, 'talk'),
      stop(-2.91, 20.66, 1.04, 5, 'talk'),
      stop(-3.86, 20.1, 0.42, 4),
      stop(-3.21, 17.82, 0.08, 4, 'wave'),
    ],
    { speed: 0.74 },
  ),
  tour(
    56,
    [
      stop(2.64, 18.12, -0.16, 3.2, 'talk'),
      stop(2.45, 21.01, 0.88, 6, 'talk'),
      stop(4, 19.78, -0.64, 5),
      stop(3.45, 16.9, -0.83, 2),
    ],
    { speed: 0.74 },
  ),
  tour(
    24,
    [
      stop(1.55, 18.55, 0.16, 3.4, 'eat'),
      stop(1.46, 21.28, 1.23, 5, 'eat'),
      stop(2.92, 19.37, 0.3, 4),
      stop(2.47, 16.75, 0.32, 3, 'eat'),
    ],
    { cone: true, speed: 0.77 },
  ),
  tour(
    43,
    [
      stop(3.82, 18.48, -0.66, 4.2, 'wave'),
      stop(3.72, 21.33, -1.8, 5, 'talk'),
      stop(4.6, 18.57, -1.22, 6),
      stop(4.34, 15.94, -0.7, 3),
    ],
    { speed: 0.86 },
  ),
]

// Friends sit together by the fountain. Two more watch the passing parade.
const onBenches = seatedVisitors.map(([index, guest, x, turn]) => {
  const [bx, bz, yaw] = benches[index]
  return tour(guest, [local({ x: bx, z: bz, yaw }, x, 0.112, turn, Infinity, 'sit')])
})

// Waiting groups leave each loading lane open. The children lean in to
// watch passing riders and occasionally turn to wave to their parents.
const watchingRides = circuits.flatMap((ride) => {
  const { guests } = ride.queue
  const side = -ride.queue.side
  const front = ride.reach + ride.queue.gap
  return [
    tour(guests[0], [
      local(ride, 1.74 * side, front, pi + 0.43 * side, 7, 'wave'),
      local(ride, 2.11 * side, front + 0.54, 0.26 * side, 4, 'talk'),
    ]),
    tour(guests[1], [
      local(ride, 2.42 * side, front + 1.36, pi + 0.55 * side, 5, 'talk'),
      local(ride, 2.8 * side, front + 1.86, pi + 0.27 * side, 8),
    ]),
  ]
})

// Customers alternate between the counter and tasting their orders.
const orderingIceCream = [
  local(shop, -1.6, 3.61, pi, 4, 'talk'),
  local(shop, -2.93, 4.42, -0.96, 5, 'eat'),
  local(shop, -2.68, 5.69, -1.94, 3, 'eat'),
  local(shop, -1.37, 5.76, 2.94, 3),
  local(shop, -1.34, 4.72, pi, 3),
]
const startingAt = (first: number) => [...orderingIceCream.slice(first), ...orderingIceCream.slice(0, first)]
const customers = [
  tour(22, startingAt(0), { speed: 0.96 }),
  tour(61, startingAt(2), { cone: true, speed: 0.96 }),
  tour(32, startingAt(4), { speed: 0.96 }),
]

// Friends pause to chat and share a snack in the plaza.
const plaza = [
  tour(42, [stop(-2.77, 13.85, 0.58, 5, 'talk'), stop(-3.41, 13.14, 0.97, 5, 'wave')]),
  tour(33, [stop(-1.49, 14.42, -1.27, 6, 'eat'), stop(-1.87, 15.06, -2.27, 4, 'talk')], { cone: true }),
  tour(70, [stop(10.02, -4.92, -0.21, 7, 'talk'), stop(9.81, -4.43, -0.6, 5)]),
  tour(51, [stop(9.15, -3.74, 1.78, 5, 'eat'), stop(9.42, -3.09, 2.68, 4, 'eat')], { cone: true }),
]

// The remaining walkers take longer circuits through the gardens.
const strollers = [
  tour(40, [
    stop(0.81, 11.87, -0.32),
    stop(-0.84, 15.71, -0.6, 4, 'wave'),
    stop(-1.11, 8.28),
    stop(0.26, 3.11, 1.5, 3),
  ]),
  tour(20, [
    stop(2.31, 12.61, 0.27),
    stop(3.43, 14.47, -0.54, 4, 'talk'),
    stop(4.21, 7.12),
    stop(1.87, 6.13, -1.11, 3),
  ]),
  tour(
    74,
    [
      stop(-1.92, 9.73, 0.2, 2, 'eat'),
      stop(-0.72, 12.51, 0.74, 5, 'eat'),
      stop(-2.36, 7.02, -1.1, 3),
      stop(-4.41, 8.5),
    ],
    { cone: true },
  ),
  tour(49, [
    stop(-3.46, 6.78, -0.36),
    stop(-4.68, 11.51, -0.9, 4),
    stop(-7.96, 9.93),
    stop(-6.13, 6.02, -1.94, 2, 'wave'),
  ]),
  tour(28, [stop(3.36, 5.95, 0.62), stop(5.32, 8.89, 0.84, 2), stop(6.16, 4.99), stop(3.36, -1.17, -0.41, 3)]),
  tour(57, [
    stop(0.55, 2.87, 0.5, 2),
    stop(1.54, 6.45, 1.62, 3, 'wave'),
    stop(1.79, -4.74),
    stop(-0.89, -6.79, -0.65, 2),
  ]),
  tour(23, [stop(-4.32, 1.62, 0.26), stop(-3.19, 4.97, 0.57, 5, 'eat'), stop(-5.77, 3.03), stop(-5.1, -1.8, -1.9, 2)], {
    cone: true,
  }),
  tour(92, [
    stop(-1.12, -6.18, 2.87),
    stop(0.5, -11.38, 2.93, 4),
    stop(3.24, -10.27, -2.6, 4),
    stop(0.52, -3, 0.19, 2),
  ]),
  tour(36, [stop(6.47, -6.5, -1.35), stop(2.72, -5.01, -0.2, 4), stop(5.29, -2.18), stop(7.52, -3.51, 1.14, 4)]),
  tour(
    58,
    [
      stop(-14.88, 15.11, -0.74),
      stop(-15.27, 20.45, -1.62, 4, 'eat'),
      stop(-13.84, 23.66),
      stop(-14.26, 10.91, 2.81, 4),
    ],
    { cone: true },
  ),
  tour(78, [
    stop(-19.41, 12.33, 1.64),
    stop(-15.28, 11.86, 2.28, 3),
    stop(-19.48, 9.82),
    stop(-22.24, 12.72, 0, 4, 'wave'),
  ]),
  tour(29, [stop(18.44, 20.16, 0.61), stop(19.4, 22.16, -1.16, 4), stop(18.63, 17.36), stop(18.24, 17.14, -0.9, 3)]),
  tour(171, [stop(-25.6, 6.1, -1.28, 6, 'wave'), stop(-25.5, 7.7, 0.61, 4, 'talk')]),
  tour(172, [stop(-24.9, 7.6, 0.7, 4, 'talk'), stop(-24.1, 5.7, -0.64, 4)]),
  tour(174, [stop(21.8, 12.65, -1.75, 4, 'talk'), stop(22.06, 11.77, 0.38, 4, 'wave')]),
  tour(175, [stop(21.5, 17.2, 1.72, 4), stop(20.8, 18, 1.24, 6, 'talk')]),
]

/** Everyone who wanders the park. To add a guest, add a tour to one of the groups. */
export const tours: Tour[] = [...promenade, ...onBenches, ...watchingRides, ...customers, ...plaza, ...strollers]
