import * as T from 'three'
import { cos, pi, sin, smooth, tau } from '../core/math.ts'
import { random } from '../core/random.ts'

// Every surface pattern in the park, as the layers of one tiling texture. Each texel holds
// a tone, the slope of the relief in two directions, and how glossy that spot is.
export const finishes = ['paint', 'wood', 'bark', 'stone', 'leaf', 'sand', 'cloth'] as const
export type Finish = (typeof finishes)[number]

const size = 512
type Field = Float32Array
type Pattern = { height: Field; tone: Field; gloss?: (height: number, tone: number) => number; relief: number }

const wrap = (n: number) => n & (size - 1)

/** Smooth noise that repeats every `across` by `down` cells. */
function noise(seed: number, across: number, down = across): Field {
  const rnd = random(seed)
  const lattice = Float32Array.from({ length: across * down }, rnd)
  const out = new Float32Array(size * size)
  const column = Array.from({ length: size }, (_, x) => {
    const u = (x * across) / size,
      i = Math.floor(u)
    return { i, j: (i + 1) % across, f: smooth(u - i) }
  })
  for (let y = 0; y < size; y++) {
    const v = (y * down) / size,
      row = Math.floor(v),
      f = smooth(v - row)
    const a = row * across,
      b = ((row + 1) % down) * across
    for (let x = 0; x < size; x++) {
      const c = column[x]
      const top = lattice[a + c.i] + (lattice[a + c.j] - lattice[a + c.i]) * c.f
      const low = lattice[b + c.i] + (lattice[b + c.j] - lattice[b + c.i]) * c.f
      out[y * size + x] = top + (low - top) * f
    }
  }
  return out
}

function field(at: (i: number, x: number, y: number) => number): Field {
  const out = new Float32Array(size * size)
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) out[i] = at(i, x, y)
  return out
}

/** Hand-brushed enamel: broad mottling under fine strokes. */
function paint(): Pattern {
  const broad = noise(11, 5),
    blotch = noise(12, 17),
    strokes = noise(13, 34, 110),
    speck = noise(14, 256)
  const height = field((i) => strokes[i] * 0.7 + speck[i] * 0.3)
  const tone = field((i) => broad[i] * 0.42 + blotch[i] * 0.3 + strokes[i] * 0.22 + speck[i] * 0.06)
  return { height, tone, relief: 0.22, gloss: (_, t) => 0.35 + 0.4 * t }
}

/** Grain running along U, with growth rings and a few knots. */
function wood(): Pattern {
  const warp = noise(21, 3, 9),
    fiber = noise(22, 10, 256),
    pore = noise(23, 40, 256),
    broad = noise(24, 3, 7)
  const knots = [
    [90, 120],
    [330, 390],
  ]
  const height = field((i, x, y) => {
    let v = (y / size) * 15 + (warp[i] - 0.5) * 3.4
    for (const [kx, ky] of knots) {
      const dx = (wrap(x - kx + 256) - 256) / 46,
        dy = (wrap(y - ky + 256) - 256) / 17
      v += 2.3 * Math.exp(-dx * dx - dy * dy)
    }
    const ring = v - Math.floor(v)
    return smooth(ring / 0.8) * (1 - smooth((ring - 0.86) / 0.14)) * 0.55 + fiber[i] * 0.33 + (pore[i] > 0.76 ? 0 : 0.12)
  })
  return { height, tone: field((i) => height[i] * 0.72 + broad[i] * 0.28), relief: 0.9, gloss: (h) => 0.3 + h * 0.4 }
}

/** Furrowed plates running along V. */
function bark(): Pattern {
  const warp = noise(31, 7, 4),
    ridge = noise(32, 22, 7),
    split = noise(33, 11, 19),
    fine = noise(34, 128, 48)
  const height = field((i) => {
    const furrow = Math.abs(ridge[i] - 0.5 + (warp[i] - 0.5) * 0.25) * 2
    return smooth(furrow * 2.3) * 0.7 * (0.6 + 0.4 * smooth(Math.abs(split[i] - 0.5) * 9)) + fine[i] * 0.3
  })
  return { height, tone: field((i) => height[i] * 0.8 + warp[i] * 0.2), relief: 2.2, gloss: () => 0.1 }
}

/** Pitted stone with a scatter of mineral flecks. */
function stone(): Pattern {
  const broad = noise(41, 4),
    mid = noise(42, 23),
    fine = noise(43, 90),
    grit = noise(44, 256)
  const height = field((i) => mid[i] * 0.3 + fine[i] * 0.34 + grit[i] * 0.36 - (fine[i] > 0.79 ? 0.28 : 0))
  const tone = field((i) => broad[i] * 0.34 + mid[i] * 0.24 + height[i] * 0.42 + (grit[i] > 0.93 ? 0.3 : 0))
  return { height, tone, relief: 0.8, gloss: (h) => 0.2 + h * 0.25 }
}

/** Overlapping leaves, laid from the shaded depths to the sunlit top. */
function leaf(): Pattern {
  const rnd = random(51)
  const height = new Float32Array(size * size),
    tone = new Float32Array(size * size)
  const count = 1150
  for (let n = 0; n < count; n++) {
    const top = n / count
    const cx = rnd() * size,
      cy = rnd() * size,
      angle = rnd() * tau
    const long = 24 + rnd() * 15,
      wide = long * (0.38 + rnd() * 0.12)
    const c = cos(angle),
      s = sin(angle),
      tint = (rnd() - 0.5) * 0.3
    for (let y = -long; y <= long; y++)
      for (let x = -long; x <= long; x++) {
        const u = (x * c + y * s) / long,
          v = (y * c - x * s) / wide
        if (Math.abs(u) >= 1) continue
        const edge = Math.pow(1 - u * u, 0.75) * (1 - 0.32 * u)
        const across = Math.abs(v) / edge
        if (across >= 1) continue
        const i = wrap(Math.floor(cy + y)) * size + wrap(Math.floor(cx + x))
        const vein = 0.5 + 0.5 * cos((u * 9 - Math.abs(v) * 2.6) * pi)
        const midrib = across < 0.09 ? 0.16 : 0
        height[i] = top * 0.55 + 0.4 * Math.sqrt(1 - across * across) - midrib * 0.6 + vein * 0.035
        tone[i] = 0.12 + top * 0.55 + tint + midrib + (1 - across) * 0.12 + vein * 0.05 + u * 0.07
      }
  }
  return { height, tone, relief: 2.4, gloss: (h) => 0.2 + h * 0.4 }
}

/** Wind-blown ripples and loose grains. */
function sand(): Pattern {
  const warp = noise(61, 5),
    grit = noise(62, 256),
    broad = noise(63, 6)
  const height = field((i, _, y) => 0.5 + 0.34 * sin((y / size) * tau * 13 + warp[i] * 8) * (0.4 + broad[i]) + grit[i] * 0.2)
  const tone = field((i) => height[i] * 0.34 + broad[i] * 0.3 + grit[i] * 0.36)
  return { height, tone, relief: 1.1, gloss: (_, t) => (t > 0.72 ? 0.6 : 0.05) }
}

/** Twill, woven on the diagonal. */
function cloth(): Pattern {
  const slub = noise(71, 60, 9),
    fuzz = noise(72, 256)
  const height = field((i, x, y) => {
    const rib = 0.5 + 0.5 * sin(((x + y) / size) * tau * 32)
    const thread = 0.5 + 0.5 * sin(((x - y) / size) * tau * 64)
    return rib * 0.6 + thread * 0.2 + fuzz[i] * 0.2
  })
  return { height, tone: field((i) => height[i] * 0.7 + slub[i] * 0.3), relief: 0.8, gloss: () => 0.05 }
}

const patterns: Record<Finish, () => Pattern> = { paint, wood, bark, stone, leaf, sand, cloth }

function pack({ height, tone, gloss = () => 0.3, relief }: Pattern, out: Uint8Array, start: number) {
  let sum = 0
  for (const value of tone) sum += value
  // Center each tone, so that a texture never changes a surface's average color.
  const shift = 0.5 - sum / tone.length
  const byte = (n: number) => Math.max(0, Math.min(255, Math.round(n * 255)))
  for (let y = 0, i = 0; y < size; y++)
    for (let x = 0; x < size; x++, i++) {
      const dx = height[y * size + wrap(x + 1)] - height[y * size + wrap(x - 1)]
      const dy = height[wrap(y + 1) * size + x] - height[wrap(y - 1) * size + x]
      const at = start + i * 4
      out[at] = byte(tone[i] + shift)
      out[at + 1] = byte(0.5 + dx * relief)
      out[at + 2] = byte(0.5 + dy * relief)
      out[at + 3] = byte(gloss(height[i], tone[i]))
    }
}

let grain: T.DataArrayTexture | undefined
/** Drawn the first time that a surface needs it. */
export function grainTexture() {
  if (grain) return grain
  const layer = size * size * 4
  const data = new Uint8Array(layer * finishes.length)
  finishes.forEach((name, i) => pack(patterns[name](), data, layer * i))
  grain = new T.DataArrayTexture(data, size, size, finishes.length)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.magFilter = T.LinearFilter
  grain.minFilter = T.LinearMipmapLinearFilter
  grain.anisotropy = 4
  grain.generateMipmaps = grain.needsUpdate = true
  return grain
}
