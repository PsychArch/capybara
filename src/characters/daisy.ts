import type { Triple } from '../core/geometry.ts'
import type { Sculpt } from './sculpt.ts'
import { Cream, Golden } from './wardrobe.ts'

export function daisy(s: Sculpt, joint: number, [x, y, z]: Triple, r: number) {
  for (let i = 0; i < 6; ++i) {
    const a = (i * Math.PI) / 3
    s.form(joint, Cream, [x + Math.sin(a) * r * 0.52, y + Math.cos(a) * r * 0.52, z], [r * 0.25, r * 0.46, r * 0.16], {
      rotation: [0, 0, -a],
      detail: 0.48,
    })
  }
  s.form(joint, Golden, [x, y, z], [r * 0.31, r * 0.31, r * 0.24], { detail: 0.5 })
}
