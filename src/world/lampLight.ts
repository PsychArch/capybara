import * as T from 'three'
import { useLamps } from '../art/climate.ts'
import { bumpers, carousel, coaster, cups, flying, practice, slide, wheel } from '../attractions/places.ts'
import { offset, type Point } from '../core/geometry.ts'
import { groves, palms, river } from '../lagoon/geography.ts'
import { room, shower } from '../lagoon/swimDay.ts'
import { archZ, cinemaDoor, counter, fountain, popcornCounter } from './places.ts'
import { lamps } from './scenery.ts'

/** The part of the park that has lamps, in meters. */
const area = { left: -48, back: -46, width: 128, depth: 104 }
const warm = '255,190,110',
  gold = '255,206,128',
  rose = '255,132,120',
  aqua = '70,214,205',
  violet = '196,132,255'

/** A pool of light on the ground: where, how far it reaches, its color and its strength. */
const pools: [Point, number, string, number][] = [
  ...lamps.map(([x, z]): [Point, number, string, number] => [{ x, z }, 8.5, warm, 0.78]),
  ...[-7, 0, 7].map((x): [Point, number, string, number] => [{ x, z: archZ }, 8, gold, 0.6]),
  ...[40, 34].map((z): [Point, number, string, number] => [{ x: 0, z }, 8, warm, 0.42]),
  [carousel, 13, gold, 0.95],
  [cups, 11, gold, 0.6],
  [coaster, 9, warm, 0.7],
  [wheel, 14, gold, 0.65],
  [{ x: wheel.x, z: -19 }, 6, warm, 0.5],
  [counter, 9, gold, 0.85],
  [cinemaDoor, 9, rose, 0.8],
  [popcornCounter, 6, gold, 0.7],
  [fountain, 7, aqua, 0.5],
  [bumpers, 14, violet, 0.75],
  [offset(bumpers, 0, bumpers.reach), 7, gold, 0.5],
  [practice, 9, warm, 0.6],
  [flying, 11, rose, 0.5],
  [{ x: 52, z: flying.z }, 12, violet, 0.45],
  // The restaurant and the bridge.
  [{ x: 36, z: -11 }, 7, gold, 0.85],
  [{ x: 36, z: -6 }, 6, warm, 0.55],
  [{ x: 36, z: 0 }, 6, warm, 0.6],
  // The lagoon glows from below.
  [river, 17, '178,216,220', 0.5],
  ...groves.map((z): [Point, number, string, number] => [{ x: river.x, z }, 7, gold, 0.5]),
  ...palms.map(([x, z]): [Point, number, string, number] => [{ x, z }, 6, warm, 0.42]),
  [{ x: room.front, z: room.z }, 7, gold, 0.7],
  [shower, 4, warm, 0.4],
  [slide, 8, aqua, 0.6],
  [{ x: 54, z: 18 }, 9, warm, 0.5],
]

/** Paint every lamp's light once, seen from above. */
export function layLampLight() {
  const scale = 4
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
  const picture = new T.CanvasTexture(canvas)
  picture.flipY = false
  picture.generateMipmaps = false
  picture.minFilter = T.LinearFilter
  useLamps(picture, area.left, area.back, area.width, area.depth)
}
