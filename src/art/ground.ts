import * as T from 'three'
import { clamp, smooth } from '../core/math.ts'
import { random } from '../core/random.ts'
import { detail } from './quality.ts'
import { surfaced } from './surface.ts'

/** The paving repeats after this many meters. */
export const pavingTile = 6.4
const size = 1024,
  columns = 8,
  rows = 16

/** Lay one tile of worn sandstone setts, and work out how the light falls on it. */
function laySetts() {
  const rnd = random(983)
  const wide = size / columns,
    deep = size / rows
  const paint = new T.Color()
  const stones = Array.from({ length: columns * rows }, () => ({
    color: paint
      .setHSL((24 + rnd() * 13) / 360, 0.36 + rnd() * 0.24, 0.69 + rnd() * 0.13)
      .toArray()
      .map((n) => n * 255),
    tilt: [(rnd() - 0.5) * 0.09, (rnd() - 0.5) * 0.09],
    lift: rnd() * 1.1,
    corner: 8 + rnd() * 9,
    inset: 0.2 + rnd() * 1.1,
    chip: [rnd() * wide, rnd() * deep, rnd() < 0.3 ? 5 + rnd() * 7 : 0],
  }))
  const height = new Float32Array(size * size),
    color = new Uint8ClampedArray(size * size * 4)
  const mortar = [172, 142, 110],
    moss = [142, 150, 84]
  for (let y = 0, i = 0; y < size; y++) {
    const row = Math.floor(y / deep)
    const v = y - (row + 0.5) * deep
    for (let x = 0; x < size; x++, i++) {
      const shifted = (x + (row % 2) * wide * 0.5) % size
      const column = Math.floor(shifted / wide)
      const u = shifted - (column + 0.5) * wide
      const s = stones[row * columns + column]
      // How far inside the rounded edge of its stone this point is.
      const px = Math.abs(u) - wide / 2 + s.corner + s.inset,
        py = Math.abs(v) - deep / 2 + s.corner + s.inset
      let inside = s.corner - Math.hypot(Math.max(px, 0), Math.max(py, 0)) - Math.min(Math.max(px, py), 0)
      const wobble = Math.sin(x * 0.11 + row * 2) * 0.7 + Math.sin(y * 0.17 + column * 3) * 0.7
      inside += wobble
      const [cx, cy, chip] = s.chip
      if (chip) inside = Math.min(inside, Math.hypot(u + wide / 2 - (cx > wide / 2 ? wide : 0), v + deep / 2 - cy) - chip)
      const top = smooth(inside / 5)
      const grit = rnd()
      height[i] = top * (6 + s.lift + u * s.tilt[0] + v * s.tilt[1]) + grit * 0.55
      const worn = smooth(1 - Math.abs(inside - 4) / 4) * 0.1
      const light = 1 + worn + (grit - 0.5) * 0.07 + (v / deep) * 0.03
      const green = clamp(Math.sin(x * 0.0184 + 1) * Math.sin(y * 0.0123 + 2) * 1.6)
      for (let k = 0; k < 3; k++) {
        const joint = (mortar[k] + (moss[k] - mortar[k]) * green) * (0.8 + grit * 0.3)
        color[i * 4 + k] = joint + (s.color[k] * light - joint) * clamp(top * 1.25)
      }
      color[i * 4 + 3] = 255
    }
  }
  return { height, color }
}

function repeating(pixels: Uint8Array | Uint8ClampedArray, colorSpace: T.ColorSpace) {
  const map = new T.DataTexture(new Uint8Array(pixels.buffer), size, size)
  map.colorSpace = colorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 8
  map.generateMipmaps = map.needsUpdate = true
  return map
}

/** Turn heights, in pixels, into the directions that the surface faces. */
function normals(height: Float32Array) {
  const out = new Uint8Array(size * size * 4)
  const at = (x: number, y: number) => height[(y & (size - 1)) * size + (x & (size - 1))]
  for (let y = 0, i = 0; y < size; y++)
    for (let x = 0; x < size; x++, i += 4) {
      const dx = (at(x - 1, y) - at(x + 1, y)) / 2,
        dy = (at(x, y - 1) - at(x, y + 1)) / 2
      const k = 127 / Math.hypot(dx, dy, 1)
      out[i] = 128 + dx * k
      out[i + 1] = 128 + dy * k
      out[i + 2] = 128 + k
      out[i + 3] = 255
    }
  return out
}

/** Worn stone paving. Returns a function that makes the material for an area of a given size. */
export function createPaving() {
  const { height, color } = laySetts()
  const map = repeating(color, T.SRGBColorSpace),
    relief = repeating(normals(height), T.NoColorSpace)
  return (width: number, depth: number) => {
    const material = new T.MeshStandardMaterial({ roughness: 0.84, normalScale: new T.Vector2(0.75, 0.75) })
    const fit = (texture: T.Texture) => {
      const copy = texture.clone()
      copy.repeat.set(width / pavingTile, depth / pavingTile)
      return copy
    }
    material.map = fit(map)
    const bumps = fit(relief)
    detail.follow((level) => {
      material.normalMap = level === 2 ? bumps : null
    })
    return surfaced(material, 'stone')
  }
}

export function lawnMaterial() {
  const material = new T.MeshStandardMaterial({ color: 0x86b545, roughness: 0.95 })
  // Grass fades in autumn, where leaves turn red.
  material.defines = { ...material.defines, TURF: '' }
  return surfaced(material, 'leaf', 0.45)
}
