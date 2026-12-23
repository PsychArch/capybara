import { Cloth, Leather, Shiny } from './material.ts'
import type { Sculpt } from './sculpt.ts'
import { Body } from './skeleton.ts'
import { Cream, Espresso, Golden } from './wardrobe.ts'

export function backpack(s: Sculpt, trim: number) {
  const { q } = s
  s.form(Body, trim, [0, 0.68, -0.247], [0.245, 0.262, 0.141], { exponent: 0.51, finish: Leather, detail: 1.44 })
  s.form(Body, 0x8b3b29, [0, 0.815, -0.299], [0.242, 0.115, 0.102], { exponent: 0.47, finish: Leather, detail: 1.29 })
  s.form(Body, trim, [0, 0.833, -0.303], [0.246, 0.111, 0.11], { exponent: 0.44, finish: Leather, detail: 1.31 })
  s.form(Body, 0xf29634, [0, 0.579, -0.351], [0.19, 0.098, 0.054], { exponent: 0.46, finish: Cloth, detail: 1.3 })
  if (!q) return
  s.cord(
    Body,
    0x934229,
    [
      [-0.09, 0.911, -0.25],
      [-0.067, 0.982, -0.27],
      [0.067, 0.982, -0.27],
      [0.09, 0.911, -0.25],
    ],
    0.019,
    true,
    Leather,
  )
  for (const f of [-1, 1]) {
    s.form(Body, Espresso, [f * 0.152, 0.778, -0.395], [0.029, 0.122, 0.02], { exponent: 0.48, finish: Leather })
    s.form(Body, Golden, [f * 0.152, 0.719, -0.414], [0.036, 0.034, 0.012], { exponent: 0.46, finish: Shiny })
    s.form(Body, Espresso, [f * 0.152, 0.719, -0.427], [0.023, 0.019, 0.007], { exponent: 0.46 })
  }
  // Sun patch and contrasting saddle-stitching on the flap.
  s.form(Body, Golden, [0, 0.812, -0.415], [0.054, 0.054, 0.012], { finish: Cloth })
  for (let k = 0; k < 10; ++k) {
    const a = k * 0.2 * Math.PI
    s.cord(
      Body,
      Cream,
      [
        [Math.sin(a) * 0.064, 0.812 + Math.cos(a) * 0.064, -0.415],
        [Math.sin(a) * 0.083, 0.812 + Math.cos(a) * 0.083, -0.414],
      ],
      0.005,
    )
  }
  if (q === 2) {
    for (let i = -7; i <= 7; ++i) {
      const x = i * 0.02
      s.cord(
        Body,
        Cream,
        [
          [x - 0.006, 0.64, -0.404 + 0.24 * x * x],
          [x + 0.006, 0.64, -0.404 + 0.24 * x * x],
        ],
        0.0025,
      )
    }
  }
}
