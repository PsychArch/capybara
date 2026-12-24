import { backpack } from './backpack.ts'
import { daisy } from './daisy.ts'
import type { Coat } from './look.ts'
import { Cloth, Fur, Leather, Shiny, Waffle } from './material.ts'
import type { Sculpt } from './sculpt.ts'
import { Ankle, Arm, Body, Elbow, Knee, Leg } from './skeleton.ts'
import { bladeHeight, Cream, Espresso, Golden, type Outfit } from './wardrobe.ts'

const Steel = 0xc9d6e2

function skirt(s: Sculpt, { garment, pants, trim }: Outfit) {
  s.form(Body, pants, [0, 0.507, 0], [0.36, 0.198, 0.296], {
    finish: garment.bottom,
    taper: -0.33,
    exponent: 0.58,
    detail: 1.54,
  })
  s.form(Body, trim, [0, 0.658, 0], [0.339, 0.053, 0.269], {
    taper: -0.027,
    exponent: 0.55,
    finish: Cloth,
    detail: 1.47,
  })
  if (s.q) daisy(s, Body, [0.124, 0.67, 0.244], 0.065)
}

function shorts(s: Sculpt, { garment, pants }: Outfit) {
  s.form(Body, pants, [0, 0.494, 0], [0.333, 0.204, 0.277], { finish: garment.bottom, exponent: 0.64, detail: 1.38 })
}

function overalls(s: Sculpt, outfit: Outfit) {
  const { q } = s
  const { pants } = outfit
  shorts(s, outfit)
  s.form(Body, pants, [0, 0.707, 0.176], [0.217, 0.169, 0.103], { exponent: 0.53, finish: Cloth, shadow: 0.17 })
  if (q) {
    s.form(Body, pants, [0, 0.699, 0.257], [0.121, 0.061, 0.033], { exponent: 0.42, finish: Cloth })
    s.cord(
      Body,
      Cream,
      [
        [-0.111, 0.736, 0.285],
        [0, 0.736, 0.291],
        [0.111, 0.736, 0.285],
      ],
      0.003,
      true,
    )
    if (q === 2) daisy(s, Body, [0, 0.687, 0.291], 0.037)
  }
}

type CutStyle = {
  /** Everything over the shirt, from the waist down. */
  build: (s: Sculpt, outfit: Outfit) => void
  /** Cloth around the thighs, and straps over the shoulders. */
  legs: boolean
  straps: boolean
}
/** The shapes of clothing. Colors and patterns come from the outfit. */
const cuts = {
  overalls: { build: overalls, legs: true, straps: true },
  trousers: { build: shorts, legs: true, straps: false },
  dress: { build: skirt, legs: false, straps: false },
} satisfies Record<string, CutStyle>
export type Cut = keyof typeof cuts

function shoulderStrap(s: Sculpt, f: number, strap: number) {
  s.cord(
    Body,
    strap,
    [
      [f * 0.15, 0.595, -0.231],
      [f * 0.188, 0.881, -0.148],
      [f * 0.195, 0.945, 0],
      [f * 0.181, 0.883, 0.153],
      [f * 0.155, 0.779, 0.242],
    ],
    0.033,
    true,
    Leather,
  )
  if (s.q) s.form(Body, Golden, [f * 0.155, 0.792, 0.262], [0.025, 0.025, 0.014], { finish: Shiny, detail: 0.67 })
}

/** A scarf around the neck, with one end hanging in front. */
function scarf(s: Sculpt, color: number) {
  s.form(Body, color, [0, 0.95, 0.03], [0.315, 0.082, 0.292], { exponent: 0.75, detail: 1.5, finish: Waffle })
  s.form(Body, color, [0.13, 0.8, 0.274], [0.066, 0.165, 0.035], { rotation: [-0.1, 0, 0.1], exponent: 0.5, finish: Waffle })
  if (s.q) s.form(Body, Cream, [0.146, 0.662, 0.287], [0.068, 0.02, 0.034], { rotation: [-0.1, 0, 0.1], exponent: 0.5 })
}

/** A steel blade on two posts, below the sole. */
function blade(s: Sculpt, ankle: number, x: number) {
  for (const z of [-0.06, 0.13]) s.form(ankle, Steel, [x, -0.012, z], [0.026, 0.034, 0.03], { finish: Shiny, detail: 0.6 })
  s.form(ankle, Steel, [x, -bladeHeight + 0.026, 0.046], [0.016, 0.026, 0.215], {
    exponent: 0.6,
    finish: Shiny,
    detail: 0.9,
  })
}

export function apparel(s: Sculpt, outfit: Outfit, { fur, paw }: Coat) {
  const { garment, shirt, pants, trim, stockings, shoes = trim } = outfit
  const { q } = s
  const cut = cuts[garment.cut]
  s.form(Body, shirt, [0, 0.685, 0], [0.317, 0.354, 0.25], {
    finish: garment.top,
    taper: -0.14,
    exponent: 0.88,
    detail: 1.54,
    shadow: 0.32,
  })
  cut.build(s, outfit)
  if (outfit.scarf !== undefined) scarf(s, outfit.scarf)
  for (let i = 0; i < 2; i++) {
    const f = i * 2 - 1
    if (cut.straps || outfit.backpack) shoulderStrap(s, f, outfit.backpack ? trim : pants)
    // Sleeves, articulated forearms, three little claws, and separate shoes.
    s.form(Arm + i, shirt, [f * 0.336, 0.783, 0], [0.117, 0.147, 0.134], {
      rotation: [0, 0, f * 0.17],
      exponent: 0.8,
      finish: garment.top,
    })
    s.form(Arm + i, trim, [f * 0.351, 0.697, 0], [0.114, 0.034, 0.134], { rotation: [0, 0, f * 0.17], finish: Cloth })
    s.form(Elbow + i, outfit.mittens === undefined ? fur : shirt, [f * 0.369, 0.586, 0.015], [0.089, 0.146, 0.097], outfit.mittens === undefined ? { finish: Fur, hairs: 130 } : { finish: garment.top })
    s.form(Elbow + i, outfit.mittens ?? paw, [f * 0.375, 0.489, 0.04], [0.089, 0.085, 0.101], { finish: Fur, exponent: 0.79 })
    if (q && outfit.mittens === undefined)
      for (let k = -1; k <= 1; k++) {
        s.form(Elbow + i, Espresso, [f * 0.377 + k * 0.041, 0.426, 0.079], [0.018, 0.026, 0.027], { detail: 0.51 })
      }
    if (stockings !== undefined)
      s.form(Knee + i, stockings, [f * 0.148, 0.265, 0], [0.126, 0.17, 0.134], { finish: Cloth })
    else s.form(Knee + i, fur, [f * 0.148, 0.206, 0], [0.113, 0.142, 0.117], { finish: Fur })
    if (cut.legs)
      s.form(Leg + i, pants, [f * 0.148, 0.329, 0], [0.134, 0.124, 0.149], { finish: Cloth, exponent: 0.65 })
    if (outfit.kneePads !== undefined)
      s.form(Knee + i, outfit.kneePads, [f * 0.148, 0.262, 0.108], [0.084, 0.07, 0.05], { exponent: 0.7, finish: Leather })
    if (outfit.skates) blade(s, Ankle + i, f * 0.148)
    s.form(Ankle + i, shoes, [f * 0.148, 0.092, 0.046], [0.125, 0.087, 0.182], { exponent: 0.72, finish: Leather })
    s.form(Ankle + i, Cream, [f * 0.148, 0.038, 0.046], [0.129, 0.035, 0.184], { exponent: 0.59 })
    if (q) {
      s.form(Ankle + i, Cream, [f * 0.148, 0.184, 0], [0.117, 0.054, 0.123], { finish: Cloth, exponent: 0.7 })
      for (let z = 0.1; z <= 0.14; z += 0.04)
        s.cord(
          Ankle + i,
          Cream,
          [
            [f * 0.148 - 0.062, 0.15, z],
            [f * 0.148, 0.176, z],
            [f * 0.148 + 0.062, 0.15, z],
          ],
          0.007,
          true,
        )
    }
  }
  if (outfit.backpack) backpack(s, trim)
}
