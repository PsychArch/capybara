import { cos, pi, sin, tau } from '../core/math.ts'
import type { Art } from './art.ts'
import { brass, cream, dark, gold, lamp, leaf, orange, peach, pine, porcelain, teal } from './palette.ts'

export function citrus(a: Art) {
  a.ell(orange, 0, 0.44, 0, 0.57, 0.47, 0.54, 16)
  a.rod(brass, [0, 0.86, 0], [-0.04, 1.08, 0], 0.042)
  a.ell(leaf, 0.26, 1.04, 0, 0.38, 0.1, 0.15, 10, 0.34)
  a.ell(0x398c53, -0.22, 0.97, 0, 0.28, 0.066, 0.13, 10, -0.2)
  a.ell(cream, -0.215, 0.64, 0.435, 0.072, 0.04, 0.024, 7, 0.38)
}

// A little festival mascot for signs, carved mounts and china.
export function capy(a: Art, c: number, closed = false) {
  a.ell(c, 0, 0, 0, 0.67, 0.565, 0.58, 14)
  for (const side of [-1, 1]) {
    a.ell(c, 0.465 * side, 0.4, -0.04, 0.16, 0.185, 0.115, 9, -0.35 * side)
    a.ell(0x804130, 0.47 * side, 0.425, 0.043, 0.095, 0.11, 0.055, 8, -0.35 * side)
    if (closed) {
      a.pipe(
        dark,
        [
          [0.244 * side, 0.074, 0.526],
          [0.326 * side, 0.045, 0.504],
          [0.41 * side, 0.086, 0.454],
        ],
        0.022,
        5,
        5,
      )
    } else {
      a.ell(dark, 0.315 * side, 0.07, 0.508, 0.048, 0.059, 0.032, 8)
      a.ell(porcelain, 0.315 * side - 0.009, 0.085, 0.535, 0.013, 0.015, 0.008, 6)
    }
    a.ell(peach, 0.393 * side, -0.051, 0.464, 0.089, 0.043, 0.034, 7)
  }
  a.ell(0xbb7147, 0, -0.145, 0.502, 0.29, 0.21, 0.183, 12)
  a.ell(dark, 0, -0.076, 0.681, 0.106, 0.051, 0.025, 8)
  a.rod(dark, [0, -0.081, 0.686], [0, -0.16, 0.686], 0.014, 5)
  for (const s of [-1, 1])
    a.pipe(
      dark,
      [
        [0, -0.16, 0.681],
        [s * 0.063, -0.181, 0.673],
        [s * 0.108, -0.156, 0.669],
      ],
      0.012,
      4,
      5,
    )
}

export function rail(a: Art, r: number, accent: number) {
  const count = Math.ceil(r * 3)
  const span = (tau - 3 / r) / count
  for (let i = 0; i <= count; i++) {
    const theta = 1.5 / r + i * span
    a.frame(sin(theta) * r, 0, cos(theta) * r, theta, () => {
      const big = i === 0 || i === count
      const w = big ? 0.19 : 0.11
      a.block(pine, 0, 0.5, 0, w, 0.94, w)
      a.block(gold, 0, 0.15, 0, w * 1.42, 0.18, w * 1.42)
      a.block(gold, 0, 0.945, 0, w * 1.55, 0.088, w * 1.55)
      a.ell(big ? lamp : accent, 0, big ? 1.16 : 1.07, 0, w * 0.84, w * 0.9, w * 0.84, 8)
      if (i === count) return
      const dx = sin(span) * r,
        dz = (cos(span) - 1) * r
      for (const h of [0.24, 0.91]) a.rod(h > 0.5 ? gold : pine, [0, h, 0], [dx, h, dz], h > 0.5 ? 0.051 : 0.039, 7)
      for (let j = 1; j <= 4; j++) {
        const f = j / 5
        a.rod(teal, [dx * f, 0.24, dz * f], [dx * f, 0.91, dz * f], 0.019, 5)
      }
      a.block(accent, dx * 0.5, 0.58, dz * 0.5, 0.38, 0.38, 0.074, pi / 4)
      a.block(cream, dx * 0.5, 0.58, dz * 0.5 + 0.045, 0.225, 0.225, 0.04, pi / 4)
      a.ell(gold, dx * 0.5, 0.58, dz * 0.5 + 0.074, 0.074, 0.074, 0.038, 6)
    })
  }
}

export function deck(a: Art, r: number, accent: number) {
  a.disc(pine, 0.126, r, 0.22, r, 80)
  a.disc(gold, 0.245, r, 0.062, r, 80)
  a.disc(accent, 0.328, r, 0.11, r - 0.035, 80)
  a.disc(cream, 0.401, r - 0.035, 0.048, r - 0.1, 80)
  a.rim(gold, 0.417, r - 0.06, 0.032, 80)
  for (let i = 0; i < 44; i++) {
    const theta = (i * tau) / 44
    const end = ((i + 1) * tau) / 44
    a.ell(lamp, r * sin(theta), 0.332, r * cos(theta), 0.05, 0.05, 0.05, 6)
    a.surface(
      i % 2 === 0 ? 0xf9d49a : 0xf2c188,
      3,
      1,
      (u, v) => {
        const t = theta + (end - theta) * u
        const d = 0.05 + (r - 0.2) * v
        return [sin(t) * d, 0.427, cos(t) * d]
      },
      true,
    )
  }
  a.rim(accent, 0.425, r - 0.25, 0.04, 80)
  a.rim(gold, 0.425, r - 0.38, 0.025, 80)
}

export function step(a: Art, z: number, w: number) {
  for (let i = 0; i < 3; i++) {
    const depth = 1.02 - i * 0.34
    a.block(i === 2 ? teal : pine, 0, 0.14 * i + 0.07, z - depth * 0.5, w, 0.14, depth)
    a.block(gold, 0, 0.14 * i + 0.128, z - 0.01, w, 0.045, 0.054)
    z -= 0.34
  }
}
