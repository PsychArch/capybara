import type { Triple } from '../core/geometry.ts'
import { daisy } from './daisy.ts'
import { Cloth, Fur, Leather, Straw, Waffle } from './material.ts'
import type { Sculpt } from './sculpt.ts'
import { Head } from './skeleton.ts'
import { Cream, type Outfit } from './wardrobe.ts'

type Hat = {
  build: (s: Sculpt, outfit: Outfit) => void
  /** The brim or cap pushes the ears out and down. */
  tucksEars: boolean
  /** Top of the head for an adult, in meters. */
  height: number
}
export const bareHeight = 1.622

function brimmed(s: Sculpt, crown: number, trim: number, finish: number, rimColor: number) {
  s.form(Head, crown, [0, 1.607, -0.032], [0.353, 0.104, 0.31], {
    exponent: 0.49,
    taper: -0.11,
    detail: 1.55,
    finish,
  })
  s.form(Head, crown, [0, 1.515, -0.023], [0.52, 0.032, 0.46], {
    rotation: [-0.034, 0, 0.026],
    exponent: 1,
    detail: 1.56,
    finish,
  })
  s.form(Head, trim, [0, 1.569, -0.032], [0.369, 0.037, 0.328], {
    exponent: 0.31,
    detail: 1.45,
    finish: Cloth,
    taper: -0.018,
  })
  if (s.q) {
    const rim: Triple[] = []
    for (let k = 0; k <= 48; k++) {
      const a = (k * Math.PI) / 24,
        x = Math.sin(a) * 0.516,
        z = Math.cos(a) * 0.46
      rim.push([x, 1.516 + x * 0.026 + z * 0.034, z - 0.023])
    }
    s.cord(Head, rimColor, rim, 0.009)
    daisy(s, Head, [0.268, 1.593, -0.303], 0.072)
    daisy(s, Head, [-0.243, 1.59, 0.265], 0.067)
  }
}

export function mandarin(s: Sculpt, y: number) {
  s.form(Head, 0xff7a0e, [0, y, 0], [0.121, 0.093, 0.118], { exponent: 0.85, detail: 1.33, finish: Leather })
  s.form(Head, 0x67381d, [0, y + 0.098, 0], [0.011, 0.022, 0.011], { detail: 0.52 })
  s.form(Head, 0x59a443, [-0.063, y + 0.117, 0], [0.08, 0.026, 0.041], { rotation: [0.2, 0, -0.24], detail: 0.85 })
}

function cap(s: Sculpt, { pants, trim }: Outfit) {
  s.form(Head, pants, [0, 1.522, 0.029], [0.38, 0.189, 0.37], {
    finish: Cloth,
    exponent: 0.82,
    taper: -0.27,
    detail: 1.42,
  })
  s.form(Head, trim, [0, 1.481, 0.342], [0.355, 0.035, 0.241], { rotation: [-0.09, 0, 0], finish: Cloth })
  s.form(Head, trim, [0, 1.712, 0.027], [0.035, 0.022, 0.035])
  if (s.q) daisy(s, Head, [0, 1.58, 0.365], 0.065)
}

function bow(s: Sculpt, { trim }: Outfit) {
  s.form(Head, trim, [0.177, 1.547, 0.202], [0.048, 0.063, 0.04], { finish: Cloth })
  for (const f of [-1, 1])
    s.form(Head, trim, [0.177 + f * 0.082, 1.54, 0.184], [0.08, 0.098, 0.042], {
      rotation: [0, 0, -f * 0.21],
      taper: 0.14,
      exponent: 0.72,
      finish: Cloth,
    })
}

function beret(s: Sculpt, { shirt, pants, hatColor = shirt }: Outfit) {
  s.form(Head, hatColor, [0, 1.56, 0.016], [0.371, 0.135, 0.349], {
    rotation: [0, 0, -0.26],
    taper: 0.12,
    finish: Cloth,
  })
  s.form(Head, pants, [0.038, 1.694, 0.016], [0.019, 0.035, 0.019])
}

function swimCap(s: Sculpt, { shirt, hatColor = shirt, hatFinish = Cloth }: Outfit) {
  s.form(Head, hatColor, [0, 1.448, 0.025], [0.435, 0.222, 0.393], {
    exponent: 0.84,
    taper: -0.21,
    detail: 1.9,
    finish: hatFinish,
  })
}

function beanie(s: Sculpt, { shirt, trim, hatColor = shirt }: Outfit) {
  s.form(Head, hatColor, [0, 1.52, 0.012], [0.4, 0.232, 0.372], {
    exponent: 0.88,
    taper: -0.24,
    detail: 1.6,
    finish: Waffle,
  })
  s.form(Head, trim, [0, 1.418, 0.02], [0.432, 0.068, 0.4], { exponent: 0.5, detail: 1.55, finish: Waffle })
  s.form(Head, Cream, [0, 1.785, 0.01], [0.105, 0.1, 0.105], { finish: Fur, hairs: 90 })
}

const wide = { tucksEars: true, height: 1.716 }
const small = { tucksEars: false, height: bareHeight }

/** Every hat. A new one needs an entry here, and in `guestHats` if visitors may wear it. */
export const hats = {
  boater: {
    ...wide,
    build: (s, { trim, hatColor = 0xf7bd58 }) => brimmed(s, hatColor, trim, Straw, 0xc78338),
  },
  sunHat: { ...wide, build: (s, { trim, hatColor = Cream }) => brimmed(s, hatColor, trim, Cloth, trim) },
  brim: { ...wide, build: (s, { pants, trim, hatColor = pants }) => brimmed(s, hatColor, trim, Cloth, trim) },
  cap: { ...wide, build: cap },
  beanie: { tucksEars: true, height: 1.88, build: beanie },
  swimCap: { ...wide, build: swimCap },
  // The beret squashes the ears but is no taller than they are.
  beret: { tucksEars: true, height: bareHeight, build: beret },
  bow: { ...small, build: bow },
  daisy: { ...small, build: (s) => s.q && daisy(s, Head, [-0.247, 1.472, 0.251], 0.096) },
  mandarin: { tucksEars: false, height: 1.8, build: (s) => mandarin(s, 1.644) },
} satisfies Record<string, Hat>
export type HatName = keyof typeof hats

export function headwear(s: Sculpt, outfit: Outfit) {
  if (outfit.hat) hats[outfit.hat].build(s, outfit)
  if (outfit.mandarin) mandarin(s, 1.773)
}
export function hatHeight({ hat, mandarin }: Outfit) {
  if (mandarin) return 1.908
  return hat ? hats[hat].height : bareHeight
}
