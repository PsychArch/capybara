import { dot } from '../art/mapBrush.ts'
import { attractionCatalog } from '../attractions/catalog.ts'
import { entrance, pierHalfWidth, wheel } from '../attractions/places.ts'
import type { Point } from '../core/geometry.ts'
import { cos, tau } from '../core/math.ts'
import { groves, island, orangeBucket, poolFence, river } from '../lagoon/geography.ts'
import { cinema, fountain, popcornStand, shop } from '../world/places.ts'
import { beds } from '../world/scenery.ts'

type Brush = CanvasRenderingContext2D

/** The whole park is painted once, ten pixels to the meter. */
const art = { width: 1580, height: 1120, scale: 10, center: 560 }

function paintWater(c: Brush) {
  c.fillStyle = '#7cd9dc'
  c.fillRect(-56, -56, 158, 112)
  c.fillStyle = '#b2eeeb'
  for (let i = -55; i < 102; i += 4) for (let j = -55; j < 56; j += 6) c.fillRect(i, j + cos(i), 1.8, 0.22)
}

function paintGround(c: Brush) {
  c.fillStyle = '#fae4a7'
  c.beginPath()
  c.rect(-32, -15, 64, 42)
  c.rect(-32, 27, 40, 8)
  c.rect(-8, 35, 16, 14)
  c.rect(32, 23, 12, 4)
  c.rect(-5, -31, 14, 10)
  c.rect(wheel.x - pierHalfWidth, -22, 2 * pierHalfWidth, 8)
  c.fill()
  c.beginPath()
  c.roundRect(island.left, -island.halfLength, island.right - island.left, island.halfLength * 2, 4)
  c.rect(32, -14, 8, 12)
  c.rect(32, -island.bridgeWidth / 2, island.left - 32, island.bridgeWidth)
  c.fill()
}

function paintLagoon(c: Brush) {
  c.beginPath()
  c.ellipse(river.x, river.z, river.rx * (1 + river.width), river.rz * (1 + river.width), 0, 0, tau)
  c.fillStyle = '#31c3cd'
  c.fill()
  c.strokeStyle = '#fff5ce'
  c.lineWidth = 0.54
  c.stroke()
  c.beginPath()
  for (const post of poolFence) c.lineTo(post.x, post.z)
  c.strokeStyle = '#176b71'
  c.lineWidth = 0.38
  c.stroke()
  for (const z of groves) dot(c, river.x, z, 3.1, '#93c94b', '#429d68', 0.4)
  dot(c, orangeBucket.x, orangeBucket.z, 2, '#ff8615', '#fff6cf', 0.5)
}

function paintCinema(c: Brush) {
  dot(c, 0, 0, 5, '#644179', '#fff7db')
  c.fillStyle = '#ffdf77'
  c.textAlign = 'center'
  c.font = '700 4.8px Fredoka'
  c.fillText('5D', 0, 1.51)
}
function paintPopcorn(c: Brush) {
  dot(c, 0, 0, 2.36, '#fff9e0', 'white', 0.32)
  for (let i = -2; i <= 2; i++) {
    c.fillStyle = i % 2 ? 'white' : '#dc392e'
    c.fillRect(i * 0.53 - 0.27, -0.63, 0.54, 2.23)
    dot(c, i * 0.53, -0.83 - (i % 2 ? 0.27 : 0), 0.55, '#ffb62b')
  }
}
function paintCreamery(c: Brush) {
  dot(c, 0, 0, 4.8, '#fff9e0', 'white')
  c.fillStyle = '#ce7226'
  c.beginPath()
  c.moveTo(0, 4)
  c.lineTo(-2.5, -1)
  c.lineTo(2.5, -1)
  c.fill()
  dot(c, 0, -1.35, 2.37, '#fd7da3')
}

const icons: { place: Point; icon: (c: Brush) => void }[] = [
  ...attractionCatalog.map(({ place, map }) => ({ place, icon: map.icon })),
  { place: cinema, icon: paintCinema },
  { place: popcornStand, icon: paintPopcorn },
  { place: shop, icon: paintCreamery },
]
const labels: { name: string; x: number; z: number }[] = [
  ...attractionCatalog.map(({ place, map }) => ({ name: place.name, ...map.label })),
  { name: cinema.name, x: 28, z: 23 },
  { name: 'Capy Restaurant', x: 36, z: -15 },
  { name: 'Capy Creamery', x: 10, z: 19 },
  { name: 'Lake Gardens', x: fountain.x, z: 25 },
  { name: island.name, x: river.x, z: -22 },
]
const entrances: Point[] = [
  ...attractionCatalog.flatMap(({ place, map }) => [entrance(place), ...(map.entrances ?? [])]),
  entrance(cinema),
]

function paintPark() {
  const canvas = document.createElement('canvas')
  canvas.width = art.width
  canvas.height = art.height
  const c = canvas.getContext('2d')!
  c.translate(art.center, art.center)
  c.scale(art.scale, art.scale)
  paintWater(c)
  paintGround(c)
  paintLagoon(c)
  for (const [x, z, r] of beds) dot(c, x, z, r, '#9bce65', '#6bb876', 0.5)
  dot(c, fountain.x, fountain.z, 4, '#4ecac7', '#fff5ce')
  for (const { place, icon } of icons) {
    c.save()
    c.translate(place.x, place.z)
    icon(c)
    c.restore()
  }
  return canvas
}

function paintPlayer(c: Brush, x: number, y: number, yaw: number, scale: number) {
  c.save()
  c.translate(x, y)
  c.rotate(-yaw)
  c.scale(scale, scale)
  c.beginPath()
  c.moveTo(0, -1.2)
  c.lineTo(0.86, 0.8)
  c.lineTo(0, 0.48)
  c.lineTo(-0.86, 0.8)
  c.closePath()
  c.strokeStyle = 'white'
  c.lineWidth = 0.32
  c.lineJoin = 'round'
  c.stroke()
  c.fillStyle = '#d93523'
  c.fill()
  c.restore()
}

/** The little map in the corner, and the large one with names. */
export function createMaps() {
  const brush = (selector: string) => document.querySelector<HTMLCanvasElement>(selector)!.getContext('2d')!
  const small = brush('#map canvas'),
    large = brush('#parkmap canvas')
  const park = paintPark()
  return {
    small(p: Point, yaw: number) {
      const size = small.canvas.width,
        span = 88
      const x = Math.min(56, Math.max(0, p.x - 12)),
        z = Math.min(12, Math.max(4.6, p.z - 16))
      const left = 120 + x * art.scale,
        top = 120 + z * art.scale
      small.drawImage(park, left, top, span * art.scale, span * art.scale, 0, 0, size, size)
      const dx = ((p.x - x) * size) / span,
        dz = ((p.z - z) * size) / span
      // Keep the arrow inside the round frame.
      const inside = Math.min(1, 185 / Math.max(0.01, Math.hypot(dx, dz)))
      paintPlayer(small, size / 2 + dx * inside, size / 2 + dz * inside, yaw, 20)
    },
    large(p: Point, yaw: number) {
      const { width, height } = large.canvas
      const scale = 7
      const mapX = (x: number) => 280 + x * scale,
        mapY = (z: number) => 266 + z * scale
      const pixels = art.scale / scale
      const left = art.center - mapX(0) * pixels,
        top = art.center - mapY(0) * pixels
      large.drawImage(park, left, top, width * pixels, height * pixels, 0, 0, width, height)
      large.lineJoin = 'round'
      large.textAlign = 'center'
      large.lineWidth = 7
      large.font = '900 18px Nunito'
      for (const { name, x, z } of labels) {
        large.strokeStyle = '#fff7df'
        large.strokeText(name, mapX(x), mapY(z))
        large.fillStyle = '#713624'
        large.fillText(name, mapX(x), mapY(z))
      }
      for (const { x, z } of entrances) dot(large, mapX(x), mapY(z), 5, '#ae5c28')
      paintPlayer(large, mapX(p.x), mapY(p.z), yaw, 19)
    },
  }
}
