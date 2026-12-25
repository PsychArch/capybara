import type { Batch } from '../art/materials.ts'
import { bumpers, pierHalfWidth, practiceArea, wheel } from '../attractions/places.ts'
import type { Point } from '../core/geometry.ts'
import { island, poolFence } from '../lagoon/geography.ts'
import { archZ } from './places.ts'

/** A straight run of railing with n gaps, starting at (x, z) and ending (dx, dz) further on. */
type Rail = [x: number, z: number, dx: number, dz: number, n: number]

const pierSides = [wheel.x - pierHalfWidth, wheel.x + pierHalfWidth]
const pierRails = pierSides.map((x): Rail => [x, -15, 0, -6.8, 4])

const side = island.bridgeWidth / 2
/** Railings around the park, the entrance, the practice area and the island. */
const shoreRails: Rail[] = [
  [-32, 35, 24, 0, 14],
  ...[-1, 1].flatMap((s): Rail[] => [
    [s * 8, s > 0 ? 27 : 35, 0, s > 0 ? 18 : 10, s > 0 ? 11 : 6],
    [s * 8, archZ - 1, -s * 7, 0, 4],
    [s, archZ - 1, 0, 1, 1],
  ]),
  [8, practiceArea.front, bumpers.x - 10, 0, 5],
  [bumpers.x + 2, practiceArea.front, practiceArea.left - bumpers.x - 2, 0, 5],
  [32, 23, practiceArea.right - 32, 0, 7],
  [practiceArea.right, 23, 0, practiceArea.back - 23, 6],
  [practiceArea.left, practiceArea.front, 0, practiceArea.back - practiceArea.front, 4],
  [-32, 35, 0, -23, 14],
  [-32, -1, 0, -14, 8],
  [32, 23, 0, side - 23, 12],
  [32, -15, 0, 9, 6],
  ...[-1, 1].flatMap((sign): Rail[] => {
    const edge = sign < 0 ? 6 : side
    return [
      [32, sign * side, island.left - 32, 0, 5],
      [island.left, sign * edge, 0, sign * (island.halfLength - edge), 10],
      [island.left, sign * island.halfLength, island.right - island.left, 0, 19],
    ]
  }),
  [island.right, -island.halfLength, 0, island.halfLength * 2, 23],
  [-32, -15, 32 + wheel.x - pierHalfWidth, 0, 18],
  [32, -15, wheel.x + pierHalfWidth - 32, 0, 16],
]

/** The posts of every railing beside the water, which carry lights at night. */
export const railings: Point[][] = [...pierRails, ...shoreRails].map(([x, z, dx, dz, n]) =>
  Array.from({ length: n + 1 }, (_, i) => ({ x: x + (i * dx) / n, z: z + (i * dz) / n })),
)

function build(fence: Batch, [x, z, dx, dz, n]: Rail) {
  for (let i = 0; i <= n; i++) {
    const px = x + (i * dx) / n,
      pz = z + (i * dz) / n
    fence.add('twig', 0x176b71, px, 0.47, pz, 0.086, 0.94, 0.086)
    fence.add('bud', 0xf9af30, px, 0.99, pz, 0.122, 0.127, 0.122)
    if (i < n)
      for (const y of [0.39, 0.82])
        fence.rod(y > 0.5 ? 0xfff0bd : 0x32969c, 0.055, [px, y, pz], [px + dx / n, y, pz + dz / n])
  }
}

/** The pier's railings, on piles that stand in the lake. */
export function fencePier(base: Batch, fence: Batch) {
  for (const rail of pierRails) build(fence, rail)
  for (const x of pierSides)
    for (let i = 0; i < 5; i++) base.add('twig', 0x754831, x, -0.52, -15.1 - 1.7 * i, 0.14, 1.08, 0.14)
}

export function fenceShore(fence: Batch) {
  for (const rail of shoreRails) build(fence, rail)
  for (const [i, post] of poolFence.entries()) {
    const next = poolFence[i + 1]
    fence.add('twig', 0x176b71, post.x, 0.32, post.z, 0.075, 0.64, 0.075)
    fence.add('bud', 0xffb431, post.x, 0.68, post.z, 0.11, 0.11, 0.11)
    if (next)
      for (const y of [0.24, 0.55])
        fence.rod(y > 0.4 ? 0xfff0bd : 0x32969c, 0.048, [post.x, y, post.z], [next.x, y, next.z])
  }
}
