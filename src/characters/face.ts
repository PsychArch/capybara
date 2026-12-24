import type { Triple } from '../core/geometry.ts'
import { pi } from '../core/math.ts'
import { hats } from './hats.ts'
import type { Look } from './look.ts'
import { Fur, Shiny } from './material.ts'
import type { Sculpt } from './sculpt.ts'
import { Ear, Head, Jaw, Lids } from './skeleton.ts'
import { Espresso, Ink, type Outfit } from './wardrobe.ts'

type Eyewear = { color: number; rim: number; strap: number }
const spectacles: Eyewear = { color: Espresso, rim: 0.011, strap: 0.009 }
const goggles = (color: number): Eyewear => ({ color, rim: 0.026, strap: 0.021 })

export function face(s: Sculpt, look: Look, outfit: Outfit) {
  const { mood, elder } = look
  const { fur, muzzle, paw } = look.coat
  const eyewear = outfit.goggles === undefined ? look.glasses && spectacles : goggles(outfit.goggles)
  const { q } = s
  // Broad forehead, low cheeks, a long squared-off bridge and barrel muzzle.
  s.form(Head, fur, [0, 1.223, 0.036], [0.429, 0.346, 0.385], {
    finish: Fur,
    detail: 1.85,
    taper: -0.085,
    exponent: 0.84,
    hairs: 1780,
  })
  s.form(Head, muzzle, [0, 1.143, 0.364], [0.293, 0.187, 0.222], {
    finish: Fur,
    detail: 1.45,
    exponent: 0.71,
    taper: -0.05,
    hairs: 250,
  })
  s.form(Head, paw, [0, 1.218, 0.564], [0.122, 0.057, 0.037], { detail: 1.08, exponent: 0.8 })
  for (let i = 0; i < 2; ++i) {
    const f = i * 2 - 1,
      ear = Ear + i
    const tucked = outfit.hat ? hats[outfit.hat].tucksEars
      : look.profile?.theme === 'pirate' || look.profile?.theme === 'magician'
    const earX = tucked ? 0.362 : 0.282,
      earY = tucked ? 1.393 : 1.497
    s.form(ear, paw, [earX * f, earY, 0.037], [0.095, 0.114, 0.068], {
      rotation: [0, 0, -f * 0.47],
      finish: Fur,
      hairs: 110,
    })
    if (q) {
      s.form(ear, 0x723c2c, [earX * f, earY + 0.009, 0.084], [0.069, 0.087, 0.029], {
        rotation: [0, 0, -f * 0.47],
        detail: 0.88,
      })
      s.form(ear, 0xd48268, [(earX - 0.008) * f, earY - 0.005, 0.103], [0.043, 0.06, 0.023], {
        rotation: [0, 0, -f * 0.47],
        detail: 0.82,
      })
    }

    const x = 0.246 * f,
      y = 1.294,
      z = 0.362
    if (q) {
      s.form(Head, 0xe98a5b, [0.32 * f, 1.192, 0.308], [0.075, 0.043, 0.022], {
        rotation: [0, 0.72 * f, 0],
        detail: 0.82,
      })
      s.form(Head, paw, [x, y + 0.004, z - 0.01], [0.059, 0.05, 0.019], { rotation: [0, 0.58 * f, 0], detail: 0.87 })
      const tilt = (mood === 3 ? -0.019 : 0.004) * f
      s.cord(
        Head,
        elder ? 0xffe7bc : paw,
        [
          [x - 0.04, y + 0.077 - tilt, z - 0.004 + 0.021 * f],
          [x, y + 0.088, z - 0.012],
          [x + 0.04, y + 0.077 + tilt, z - 0.004 - 0.021 * f],
        ],
        elder ? 0.013 : 0.008,
        true,
      )
    }
    s.form(Lids, Ink, [x, y, z + 0.003], [0.052, 0.055, 0.035], { rotation: [0, f * 0.55, 0], finish: Shiny })
    s.form(Lids, 0xffffff, [x - 0.009 + f * 0.013, y + 0.018, z + 0.036], [0.014, 0.014, 0.009], { detail: 0.57 })
    if (q)
      s.form(Lids, 0xffd7b0, [x + 0.012 + f * 0.016, y - 0.017, z + 0.031], [0.006, 0.006, 0.006], { detail: 0.41 })
    s.form(Head, Ink, [0.061 * f, 1.221, 0.595], [0.032, 0.021, 0.012], {
      rotation: [0, f * 0.15, -f * 0.39],
      detail: 0.83,
    })
    if (q) {
      for (let k = 0; k < 3; ++k) {
        const y = 1.157 - 0.021 * k
        const start: Triple = [f * (0.155 + 0.028 * (k % 2)), y, 0.565]
        s.form(Head, paw, start, [0.009, 0.009, 0.01], { detail: 0.41 })
        if (q === 2)
          s.cord(
            Head,
            0x753e26,
            [start, [0.306 * f, y + 0.012, 0.546], [f * (0.407 + 0.014 * (k % 2)), y + 0.022 - 0.023 * k, 0.47]],
            0.0018,
            true,
          )
      }
      if (eyewear) {
        const path: Triple[] = []
        for (let a = 0; a <= 24; ++a) {
          const ang = (a * pi) / 12
          path.push([x + 0.114 * Math.cos(ang), y + 0.099 * Math.sin(ang), 0.443 - f * 0.068 * Math.cos(ang)])
        }
        s.cord(Head, eyewear.color, path, eyewear.rim)
        s.cord(
          Head,
          eyewear.color,
          [
            [0.363 * f, y, 0.375],
            [0.43 * f, y, 0.215],
            [0.41 * f, y - 0.026, -0.035],
          ],
          eyewear.strap,
          true,
        )
      }
    }
  }
  if (q && eyewear)
    s.cord(
      Head,
      eyewear.color,
      [
        [-0.132, 1.29, 0.51],
        [0, 1.345, 0.541],
        [0.132, 1.29, 0.51],
      ],
      eyewear.strap,
      true,
    )
  if (q) {
    s.cord(
      Head,
      Espresso,
      [
        [0, 1.187, 0.591],
        [0, 1.116, 0.59],
      ],
      0.007,
    )
    s.cord(
      Head,
      Ink,
      [
        [-0.082, 1.123, 0.586],
        [0, 1.11, 0.59],
        [0.082, 1.123, 0.586],
      ],
      0.008,
      true,
    )
    s.form(Jaw, Espresso, [0, 1.081, 0.587], [0.064, 0.038, 0.009], { detail: 0.8 })
    s.form(Jaw, 0xf4827c, [0, 1.065, 0.595], [0.042, 0.019, 0.008], { detail: 0.72 })
  }
}
