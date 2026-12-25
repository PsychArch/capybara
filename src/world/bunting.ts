import type { Batch } from '../art/materials.ts'
import { sin } from '../core/math.ts'
import { archZ } from './places.ts'
import { cinemaLamp } from './scenery.ts'

const citrus = [0xffbd37, 0xff7246, 0xffdf8c, 0x22bcad, 0xf45656]

/** Strings of pennants and lights between poles, as [x, z, x2, z2, height]. */
export function hangBunting(garden: Batch, leds: Batch) {
  for (const [x, z, x2, z2, height] of [
    [-7, archZ, -5.8, 21.3, 6.2],
    [7, archZ, 7.22, 21.8, 6.2],
    [-5.8, 21.3, -6.1, 10.5, 5.6],
    [7.22, 21.8, 10.9, 6.3, 5.6],
    [-6.1, 10.5, 10.9, 6.3, 6.7],
    [-16, 11.5, -6.1, 10.5, 5.1],
    [10.9, 6.3, 18, 7, 5.1],
    [...cinemaLamp, 18, 7, 5.1],
  ]) {
    const yaw = Math.atan2(z - z2, x2 - x)
    const at = (t: number) => [x + (x2 - x) * t, height - 1.07 * sin(t * Math.PI), z + (z2 - z) * t]
    for (const [u, v] of [
      [x, z],
      [x2, z2],
    ])
      garden.add('twig', 0x296663, u, height / 2, v, 0.045, height, 0.045)
    const n = Math.round(Math.hypot(x2 - x, z2 - z) * 1.6)
    for (let i = 0; i < n; i++) {
      const a = at(i / n),
        b = at((i + 1) / n),
        c = at((i + 0.5) / n)
      garden.rod(0x764a37, 0.021, a, b)
      garden.add(
        'pennant',
        citrus[i % 5],
        c[0],
        c[1] - 0.35,
        c[2],
        0.31,
        0.67,
        0.045,
        Math.PI,
        yaw,
        (a[1] - b[1]) / 0.7,
      )
      leds.add('bud', 0xffffff, a[0], a[1] - 0.097, a[2], 0.055, 0.08, 0.055)
    }
  }
}
