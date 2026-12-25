import * as T from 'three'
import { brass, bulb, fixture, led, palette as p } from '../art/kit.ts'
import { logo, typeLabel } from '../art/lettering.ts'
import { mandarin, mascot } from '../art/mascot.ts'
import type { Triple } from '../core/geometry.ts'
import { pi } from '../core/math.ts'

const flat: Triple = [0, 0, 0]
const front: Triple = [pi / 2, 0, 0]
const sides = [-1, 1]

function archPanel(width: number, bottom: number, crown: number, slope: number) {
  return new T.Shape()
    .moveTo(-width, bottom)
    .quadraticCurveTo(0, bottom + slope * 0.72, width, bottom)
    .lineTo(width, crown - slope - 0.28)
    .quadraticCurveTo(width, crown - slope, width - 0.27, crown - slope + 0.067)
    .quadraticCurveTo(0, crown + slope * 0.84, -width + 0.27, crown - slope + 0.067)
    .quadraticCurveTo(-width, crown - slope, -width, crown - slope - 0.28)
    .closePath()
}

export const createArch = fixture('Mandarin gate', (k) => {
  const name = logo('Capybara')
  const subtitle = typeLabel('A M U S E M E N T   P A R K')
  // Fluted porcelain pillars, stepped plinths and mandarin finials.
  for (const s of sides) {
    const x = 7 * s
    for (const [y, w, h, color] of [
      [0.166, 1.91, 0.332, p.dark],
      [0.366, 1.744, 0.122, p.butter],
      [0.981, 1.599, 1.122, p.teal],
      [1.51, 1.724, 0.146, p.dark],
      [1.629, 1.846, 0.115, p.cream],
    ] as const)
      k.box([x, y, 0], [w, h, w], color, 0.047)
    k.box([x, 0.441, 0], [1.77, 0.036, 1.77], led)
    k.cyl([x, 5.712, 0], 0.85, 0.85, 0.036, led, undefined, 32)
    k.cyl([x, 3.971, 0], 0.582, 0.698, 4.621, p.cream, undefined, 24)
    for (let i = 0; i < 12; i++) {
      k.local([x, 3.997, 0], [0, (pi * i) / 6, 0], () => {
        k.cyl([0, 0, 0.607], 0.041, 0.138, 4.44, p.butter, undefined, 8)
      })
    }
    for (const [y, r, h, color] of [
      [1.757, 0.778, 0.166, p.coral],
      [1.913, 0.761, 0.146, brass],
      [5.325, 0.702, 0.147, brass],
      [5.479, 0.774, 0.199, p.coral],
      [5.636, 0.833, 0.124, p.cream],
      [6.49, 0.781, 1.598, p.teal],
      [7.213, 0.905, 0.232, p.dark],
      [7.362, 0.946, 0.089, brass],
      [7.534, 0.845, 0.238, p.coral],
    ] as const)
      k.cyl([x, y, 0], r, r, h, color, undefined, 20)
    k.ellipse([x, 7.628, 0], [0.844, 0.273, 0.844], p.coral, undefined, 18)
    mandarin(k, [x, 8.163, 0], 0.484, 16)
    for (const dir of sides) {
      k.local([x, 6.478, dir * 0.767], [0, dir > 0 ? 0 : pi, 0], () => {
        k.cyl(flat, 0.61, 0.61, 0.16, brass, front, 28)
        k.cyl([0, 0, 0.09], 0.532, 0.532, 0.04, p.coral, front, 28)
        mascot(k, [0, -0.06, 0.114], 0.407, p.cream, 12)
      })
      k.local([x, 1.002, dir * 0.811], [0, dir > 0 ? 0 : pi, 0], () => {
        k.box(flat, [0.622, 0.622, 0.02], brass, 0.01, [0, 0, pi / 4])
        k.box([0, 0, 0.03], [0.521, 0.521, 0.036], p.dark, 0.01, [0, 0, pi / 4])
        mandarin(k, [0, -0.019, 0.05], 0.205)
      })
    }
    // Brackets curled into the underside of the lintel.
    k.pipe(
      [
        [6.492 * s, 4.007, 0],
        [5.813 * s, 4.949, 0],
        [4.131 * s, 5.912, 0],
      ],
      0.131,
      p.teal,
      15,
    )
    k.hoop([5.957 * s, 5.279, 0], 0.321, 0.074, brass, undefined, 18)
  }
  k.shape(archPanel(6.776, 5.568, 8.549, 1.11), [0, 0, -0.306], 0.612, p.dark, 0.081)
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.659
    const y = 5.592 + 0.399 * (1 - (x / 6.75) ** 2)
    k.ellipse([x, y, 0], [0.339, 0.298, 0.257], i % 2 ? p.cream : p.coral)
  }
  mascot(k, [0, 8.719, 0], 1.002, p.biscuit, 26)
  for (const dir of sides) {
    k.local(flat, [0, dir === 1 ? 0 : pi, 0], () => {
      // A cove light follows the curve under the lintel.
      const cove = Array.from({ length: 13 }, (_, i): Triple => {
        const t = i / 12
        return [(t * 2 - 1) * 6.2, 5.6 + 1.11 * 0.72 * 2 * t * (1 - t), 0.36]
      })
      k.pipe(cove, 0.034, led, 24)
      k.shape(archPanel(6.646, 5.672, 8.456, 1.11), [0, 0, 0.387], 0.081, brass, 0.035)
      k.shape(archPanel(6.553, 5.769, 8.364, 1.11), [0, 0, 0.491], 0.045, p.teal, 0.029)
      k.label([0, 7.061, 0.59], 9.578, 1.994, name)
      k.box([0, 5.826, 0.633], [6.724, 0.676, 0.168], p.dark, 0.077)
      k.label([0, 5.826, 0.724], 6.232, 0.528, subtitle)
      for (let i = -16; i <= 16; i++) {
        if (!i) continue
        const x = i * 0.374
        const y = 8.218 - 1.047 * (x / 6.41) ** 2
        k.ellipse([x, y, 0.572], [0.067, 0.067, 0.073], bulb, flat, 7)
      }
      for (const s of sides) {
        for (let i = 0; i < 3; i++) {
          const size = [0.288, 0.147, 0.103][i]
          const x = [5.246, 4.793, 5.635][i] * s
          const y = [6.667, 7.011, 6.263][i]
          k.box([x, y, 0.618], [size, size, 0.069], i ? p.cream : p.butter, 0.031, [0, 0, pi / 4])
        }
        k.ellipse([s * 0.693, 8.412, 0.577], [0.246, 0.154, 0.232], p.biscuit, flat, 14)
      }
    })
  }
})
