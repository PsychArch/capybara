import * as T from 'three'
import { useLamps } from '../art/climate.ts'
import type { Batch } from '../art/materials.ts'
import { shores } from './lake.ts'
import { area, type Pool, pools, type Strip, strips, washes } from './lighting.ts'

/** Pixels per meter, fine enough for the soft edge beside a strip of LEDs. */
const scale = 8

/** Paint light once, seen from above. */
function paintLight(pools: Pool[], strips: Strip[]) {
  const canvas = document.createElement('canvas')
  canvas.width = area.width * scale
  canvas.height = area.depth * scale
  const c = canvas.getContext('2d')!
  c.fillStyle = 'black'
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.scale(scale, scale)
  c.translate(-area.left, -area.back)
  // Where pools meet, the light builds up without burning out.
  c.globalCompositeOperation = 'screen'
  for (const [{ x, z }, reach, color, strength] of pools) {
    const pool = c.createRadialGradient(x, z, 0, x, z, reach)
    for (const [at, share] of [
      [0, 1],
      [0.2, 0.8],
      [0.45, 0.38],
      [0.7, 0.13],
      [1, 0],
    ])
      pool.addColorStop(at, `rgba(${color},${strength * share})`)
    c.fillStyle = pool
    c.fillRect(x - reach, z - reach, reach * 2, reach * 2)
  }
  c.lineCap = c.lineJoin = 'round'
  for (const { path, closed, color, reach, strength } of strips) {
    c.beginPath()
    for (const { x, z } of path) c.lineTo(x, z)
    if (closed) c.closePath()
    // Wide, faint strokes under narrow ones blur the edge. Safari has no blur filter.
    const strokes = 7
    c.strokeStyle = `rgba(${color},${strength / strokes})`
    for (let i = 1; i <= strokes; i++) {
      c.lineWidth = 2 * reach * (i / strokes) ** 1.6
      c.stroke()
    }
  }
  const picture = new T.CanvasTexture(canvas)
  picture.flipY = false
  picture.generateMipmaps = false
  picture.minFilter = T.LinearFilter
  return picture
}

/** Light the park from everything in lighting.ts. */
export function layLampLight() {
  useLamps(paintLight(pools, strips), paintLight(washes, []), area)
}

/** Lay the strips themselves, and one under the edge of everything that stands in the lake. */
export function layStrips(leds: Batch) {
  const wide = 0.06
  const lay = (x: number, z: number, x2: number, z2: number, y: number, tall: number) => {
    const long = Math.hypot(x2 - x, z2 - z)
    leds.add('cube', 0xffffff, (x + x2) / 2, y, (z + z2) / 2, wide, tall, long + 0.01, 0, Math.atan2(x2 - x, z2 - z))
  }
  for (const { path, closed, y } of strips)
    path.forEach((from, i) => {
      const to = path[i + 1] ?? (closed ? path[0] : undefined)
      if (to) lay(from.x, from.z, to.x, to.z, y, 0.02)
    })
  for (const [left, right, back, front] of shores) {
    for (const z of [back, front]) lay(left, z, right, z, -0.17, 0.05)
    for (const x of [left, right]) lay(x, back, x, front, -0.17, 0.05)
  }
}
