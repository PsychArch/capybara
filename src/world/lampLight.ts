import * as T from 'three'
import { tallest, useLamps } from '../art/climate.ts'
import type { Batch } from '../art/materials.ts'
import type { Point } from '../core/geometry.ts'
import { railings } from './fences.ts'
import { shores } from './lake.ts'
import { area, fade, lampHeight, type Pool, pools, spotlightCarry, type Strip, strips, washes } from './lighting.ts'

/** Pixels per meter, fine enough for the soft edge beside a strip of LEDs. */
const scale = 8

/** A black picture of the lit area, seen from above, that is drawn in meters. */
function painting(scale: number) {
  const canvas = document.createElement('canvas')
  canvas.width = area.width * scale
  canvas.height = area.depth * scale
  const c = canvas.getContext('2d')!
  c.scale(scale, scale)
  c.translate(-area.left, -area.back)
  c.fillStyle = 'black'
  c.fillRect(area.left, area.back, area.width, area.depth)
  return c
}

function toTexture({ canvas }: CanvasRenderingContext2D) {
  const picture = new T.CanvasTexture(canvas)
  picture.flipY = false
  picture.generateMipmaps = false
  picture.minFilter = T.LinearFilter
  return picture
}

/** Fill a circle with rings of color, given by their distance from the middle. */
function spread(c: CanvasRenderingContext2D, { x, z }: Point, reach: number, rings: [at: number, color: string][]) {
  const gradient = c.createRadialGradient(x, z, 0, x, z, reach)
  for (const [at, color] of rings) gradient.addColorStop(at, color)
  c.fillStyle = gradient
  c.fillRect(x - reach, z - reach, reach * 2, reach * 2)
}

/** Paint light once. */
function paintLight(pools: Pool[], strips: Strip[]) {
  const c = painting(scale)
  // Where pools meet, the light builds up without burning out.
  c.globalCompositeOperation = 'screen'
  for (const [at, reach, color, strength] of pools)
    spread(c, at, reach, fade.map(([edge, share]) => [edge, `rgba(${color},${strength * share})`]))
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
  return toTexture(c)
}

/**
 * Paint how high the light goes at each place: lamps in red and spotlights in green. The tallest light
 * wins, and slopes down to its neighbors.
 */
function paintHeights() {
  const c = painting(2)
  const share = (height: number) => Math.round((height / tallest) * 255)
  c.globalCompositeOperation = 'lighten'
  c.fillStyle = `rgb(${share(lampHeight)},${share(spotlightCarry)},0)`
  c.fillRect(area.left, area.back, area.width, area.depth)
  for (const [lights, usual, color] of [
    [pools, lampHeight, (height: number) => `rgb(${share(height)},0,0)`],
    [washes, spotlightCarry, (height: number) => `rgb(0,${share(height)},0)`],
  ] as const)
    for (const [at, reach, , , height = usual] of lights)
      if (height > usual) {
        const top = color(height)
        spread(c, at, reach, [[0, top], [0.7, top], [1, color(usual)]])
      }
  return toTexture(c)
}

/** Light the park from everything in lighting.ts. */
export function layLampLight() {
  useLamps(paintLight(pools, strips), paintLight(washes, []), paintHeights(), area)
}

/** Lay the strips, the lights on the railings, and a strip under the edge of everything that stands in the lake. */
export function layStrips(leds: Batch) {
  const wide = 0.06
  const lay = (x: number, z: number, x2: number, z2: number, y: number, tall: number) => {
    const long = Math.hypot(x2 - x, z2 - z)
    leds.add('cube', 0xffffff, (x + x2) / 2, y, (z + z2) / 2, wide, tall, long + 0.01, 0, Math.atan2(x2 - x, z2 - z))
  }
  for (const { path, closed, y } of strips) {
    if (y === undefined) continue
    path.forEach((from, i) => {
      const to = path[i + 1] ?? (closed ? path[0] : undefined)
      if (to) lay(from.x, from.z, to.x, to.z, y, 0.02)
    })
  }
  // A collar of light on every other post.
  for (const posts of railings)
    posts.forEach(({ x, z }, i) => {
      if (i % 2 === 0) leds.add('twig', 0xffffff, x, 0.72, z, 0.1, 0.045)
    })
  for (const [left, right, back, front] of shores) {
    for (const z of [back, front]) lay(left, z, right, z, -0.17, 0.05)
    for (const x of [left, right]) lay(x, back, x, front, -0.17, 0.05)
  }
}
