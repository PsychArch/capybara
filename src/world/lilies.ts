import { lanterns, treasure } from '../attractions/places.ts'
import type { Batch } from '../art/materials.ts'
import { cos, sin } from '../core/math.ts'

/** Lily pads and buds north of the park, clear of the pier. */
export function floatLilies(pads: Batch, rng: () => number) {
  for (let i = 0; i < 74; i++) {
    const x = i % 2 === 1 ? -1.4 - rng() * 25 : 5.35 + rng() * 25
    const z = -16 - rng() * 9
    if (Math.abs(x - lanterns.x) < 3 && z > -21) continue
    if (Math.abs(x - treasure.x) < 3 && z > -21) continue
    if (z < -20 && x > -6 && x < 10) continue
    pads.add('disk', i % 2 ? 0x45ab7e : 0x95bd52, x, -0.598, z, 0.27, 0.037, 0.25)
    if (i % 3 === 0)
      for (let j = 0; j < 8; j++)
        pads.add('bud', 0xffacc3, x + 0.08 * sin(j), -0.49, z + 0.08 * cos(j), 0.062, 0.13, 0.058, 0.43, j)
  }
}
