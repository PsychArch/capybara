import { night, type Season, season } from '../art/climate.ts'
import { dot } from '../art/mapBrush.ts'
import { attractionCatalog } from '../attractions/catalog.ts'
import { entrance, pierHalfWidth, wheel } from '../attractions/places.ts'
import type { Point } from '../core/geometry.ts'
import { cos, pi, sin, tau } from '../core/math.ts'
import { random } from '../core/random.ts'
import { groves, island, orangeBucket, poolFence, river } from '../lagoon/geography.ts'
import { cinema, fountain, popcornStand, shop } from '../world/places.ts'
import { beds, lamps, trees } from '../world/scenery.ts'

type Brush = CanvasRenderingContext2D

/** The whole park is painted once, ten pixels to the meter. */
const art = { width: 1580, height: 1160, scale: 10, center: 560 }

function paintWater(c: Brush, now: Season) {
  if (now === 'winter') return paintIce(c)
  const depth = c.createRadialGradient(12, 6, 20, 12, 6, 92)
  depth.addColorStop(0, '#8fe3dd')
  depth.addColorStop(1, '#4fb9c9')
  c.fillStyle = depth
  c.fillRect(-56, -56, 158, 116)
  // Little waves, in pairs.
  const rnd = random(17)
  c.strokeStyle = '#d5f7ef99'
  c.lineWidth = 0.28
  c.lineCap = 'round'
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 158 - 56,
      y = rnd() * 116 - 56
    c.beginPath()
    c.arc(x, y, 0.9, pi * 1.15, pi * 1.85)
    c.arc(x + 1.6, y, 0.9, pi * 1.15, pi * 1.85)
    c.stroke()
  }
}

/** The frozen lake, with drifts of snow and a few cracks. */
function paintIce(c: Brush) {
  c.fillStyle = '#c3e0ed'
  c.fillRect(-56, -56, 158, 116)
  const rnd = random(17)
  for (let i = 0; i < 90; i++) {
    c.fillStyle = i % 3 ? '#eef6fa' : '#d8ebf4'
    c.beginPath()
    c.ellipse(rnd() * 158 - 56, rnd() * 116 - 56, 3 + rnd() * 6, 0.8 + rnd() * 1.4, 0, 0, tau)
    c.fill()
  }
  c.strokeStyle = '#ffffffcc'
  c.lineWidth = 0.22
  for (let i = 0; i < 60; i++) {
    let x = rnd() * 158 - 56,
      y = rnd() * 116 - 56
    c.beginPath()
    c.moveTo(x, y)
    for (let k = 0; k < 3; k++) c.lineTo((x += rnd() * 5 - 1), (y += rnd() * 4 - 2))
    c.stroke()
  }
}

/** The dry land, as one outline. */
function ground() {
  const land = new Path2D()
  land.rect(-32, -15, 64, 42)
  land.rect(-32, 27, 40, 8)
  land.rect(-8, 35, 16, 14)
  land.rect(32, 23, 12, 4)
  return land
}
function paintGround(c: Brush, now: Season) {
  const land = ground(),
    sand = new Path2D(),
    boards = new Path2D()
  sand.roundRect(island.left, -island.halfLength, island.right - island.left, island.halfLength * 2, 4)
  boards.rect(-5, -31, 14, 10)
  boards.rect(wheel.x - pierHalfWidth, -22, 2 * pierHalfWidth, 8)
  boards.rect(32, -14, 8, 12)
  boards.rect(32, -island.bridgeWidth / 2, island.left - 32, island.bridgeWidth)
  // Foam, then a shadow on the water, then the land itself.
  c.lineJoin = 'round'
  for (const [width, color] of [
    [3, '#c9f4ea88'],
    [1.5, '#f1fff5cc'],
  ] as const) {
    c.strokeStyle = color
    c.lineWidth = width
    for (const shape of [land, sand, boards]) c.stroke(shape)
  }
  c.save()
  c.translate(0, 0.8)
  c.fillStyle = '#a8713f'
  for (const shape of [land, sand, boards]) c.fill(shape)
  c.restore()

  const rnd = random(23)
  c.save()
  c.clip(land)
  c.fillStyle = '#f7e2b0'
  c.fillRect(-32, -15, 80, 66)
  for (let j = 0; j < 44; j++)
    for (let i = 0; i < 34; i++) {
      c.fillStyle = ['#fbeabf', '#f3d9a2', '#f8ddb0', '#fff0cc'][Math.floor(rnd() * 4)]
      c.beginPath()
      c.roundRect(-34 + i * 2.4 + (j % 2) * 1.2, -15 + j * 1.5, 2.2, 1.3, 0.25)
      c.fill()
    }
  c.restore()
  c.save()
  c.clip(sand)
  c.fillStyle = now === 'winter' ? '#f3f3ee' : '#fce3a6'
  c.fillRect(island.left, -island.halfLength, 40, 40)
  for (let i = 0; i < 700; i++) {
    c.fillStyle = i % 2 ? '#e9bd7466' : '#fff6d499'
    c.fillRect(island.left + rnd() * 32, rnd() * 40 - 20, 0.3, 0.3)
  }
  c.restore()
  c.save()
  c.clip(boards)
  for (let z = -31; z < 3; z += 0.8) {
    c.fillStyle = ['#d99a5f', '#e2a66c', '#cf8d54'][Math.floor(rnd() * 3)]
    c.fillRect(-6, z, 48, 0.7)
  }
  c.restore()
}

/** Lawn, then the shadowed, middle and sunny leaves of a tree, and the color of its flowers or fruit. */
const gardens: Record<Season, { lawn: string; leaves: [string, string, string]; fruit: string }> = {
  spring: { lawn: '#9bd35c', leaves: ['#e07f9d', '#f5a6bd', '#ffd0dc'], fruit: '#fff3f6' },
  summer: { lawn: '#8cc552', leaves: ['#4f9c43', '#6cb547', '#93cf57'], fruit: '#ff9416' },
  autumn: { lawn: '#c3b04a', leaves: ['#c2521f', '#e2812b', '#f3b23f'], fruit: '#ff9416' },
  winter: { lawn: '#eef5fa', leaves: ['#a58a76', '#cfc4bd', '#ffffff'], fruit: '#ffffff' },
}

/** A flower bed with a stone curb. */
function paintBed(c: Brush, x: number, z: number, r: number, now: Season) {
  dot(c, x, z + 0.4, r + 0.1, '#a8713f66')
  dot(c, x, z, r, gardens[now].lawn, '#efb378', 0.6)
  if (now === 'winter') return
  const petals = ['#ff714d', '#fff8cc', '#fca4b2', '#ffc31d', '#b989fc']
  const n = Math.round(r * 5)
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n
    dot(c, x + cos(a) * (r - 0.75), z + sin(a) * (r - 0.75), 0.24, petals[i % 5])
  }
}

function paintTree(c: Brush, x: number, z: number, size: number, now: Season) {
  const { leaves, fruit } = gardens[now]
  dot(c, x + 0.4, z + 0.8, 2.3 * size, '#47682f55')
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7
    dot(c, x + cos(a) * 1.25 * size, z + sin(a) * 1.25 * size, 1.15 * size, leaves[0])
  }
  dot(c, x, z, 1.7 * size, leaves[1])
  dot(c, x - 0.5, z - 0.6, 1.05 * size, leaves[2])
  for (const [dx, dz] of [
    [0.9, 0.5],
    [-1.1, 0.8],
    [0.4, -1.2],
  ])
    dot(c, x + dx * size, z + dz * size, 0.32, fruit)
}

/** The name of a place on a paper tag. */
function paintLabel(c: Brush, name: string, x: number, y: number) {
  const width = c.measureText(name).width + 18
  c.beginPath()
  c.roundRect(x - width / 2, y - 17, width, 24, 12)
  c.save()
  c.shadowColor = '#5b2c1355'
  c.shadowBlur = 5
  c.shadowOffsetY = 2
  c.fillStyle = '#fffaeb'
  c.fill()
  c.restore()
  c.strokeStyle = '#e4b678'
  c.lineWidth = 1.5
  c.stroke()
  c.fillStyle = '#713624'
  c.fillText(name, x, y)
}

function paintCompass(c: Brush, x: number, y: number, r: number) {
  dot(c, x, y, r, '#fffaebdd', '#d99a5f', 2)
  for (let i = 0; i < 8; i++) {
    const long = i % 2 ? 0.45 : 0.78
    for (const side of [-1, 1]) {
      c.save()
      c.translate(x, y)
      c.rotate((i * tau) / 8)
      c.beginPath()
      c.moveTo(0, -r * long)
      c.lineTo(side * r * 0.15, -r * 0.13)
      c.lineTo(0, 0)
      c.closePath()
      c.fillStyle = i === 0 ? (side < 0 ? '#ef6043' : '#c43f24') : side < 0 ? '#d99a5f' : '#8b5230'
      c.fill()
      c.restore()
    }
  }
}

function paintLagoon(c: Brush, now: Season) {
  c.beginPath()
  c.ellipse(river.x, river.z, river.rx * (1 + river.width), river.rz * (1 + river.width), 0, 0, tau)
  c.fillStyle = now === 'winter' ? '#d3ecf7' : '#31c3cd'
  c.fill()
  c.strokeStyle = '#fff5ce'
  c.lineWidth = 0.54
  c.stroke()
  c.beginPath()
  for (const post of poolFence) c.lineTo(post.x, post.z)
  c.strokeStyle = '#176b71'
  c.lineWidth = 0.38
  c.stroke()
  for (const z of groves) dot(c, river.x, z, 3.1, gardens[now].lawn, '#429d68', 0.4)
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
  { name: 'Capy Restaurant', x: 37, z: -18.4 },
  { name: 'Capy Creamery', x: 10, z: 19 },
  { name: 'Lake Gardens', x: fountain.x, z: 25 },
  { name: island.name, x: river.x, z: -22 },
]
const entrances: Point[] = [
  ...attractionCatalog.flatMap(({ place, map }) => [entrance(place), ...(map.entrances ?? [])]),
  entrance(cinema),
]

/** Dim the map, and light the lamps. */
function paintNight(c: Brush) {
  c.save()
  c.globalCompositeOperation = 'multiply'
  c.fillStyle = '#7f8cd0'
  c.fillRect(-56, -56, 158, 116)
  c.globalCompositeOperation = 'screen'
  for (const [x, z] of lamps) {
    const pool = c.createRadialGradient(x, z, 0, x, z, 6)
    pool.addColorStop(0, '#ffc46b99')
    pool.addColorStop(1, '#ffc46b00')
    c.fillStyle = pool
    c.fillRect(x - 6, z - 6, 12, 12)
  }
  c.restore()
}

function paintPark(now: Season, dark: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = art.width
  canvas.height = art.height
  const c = canvas.getContext('2d')!
  c.translate(art.center, art.center)
  c.scale(art.scale, art.scale)
  paintWater(c, now)
  paintGround(c, now)
  paintLagoon(c, now)
  for (const [x, z, r] of beds) paintBed(c, x, z, r, now)
  for (const [x, z, size] of trees) paintTree(c, x, z, size, now)
  dot(c, fountain.x, fountain.z, 4, now === 'winter' ? '#d3ecf7' : '#4ecac7', '#fff5ce')
  if (dark) paintNight(c)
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
  let park: HTMLCanvasElement | undefined,
    painted = ''
  /** The park as it looks now. It is painted again only when the season or the light changes. */
  function current() {
    const dark = night.level > 0.5
    const look = season.level + dark
    if (!park || look !== painted) park = paintPark(season.level, dark)
    painted = look
    return park
  }
  return {
    small(p: Point, yaw: number) {
      const size = small.canvas.width,
        span = 88
      const x = Math.min(56, Math.max(0, p.x - 12)),
        z = Math.min(12, Math.max(4.6, p.z - 16))
      const left = 120 + x * art.scale,
        top = 120 + z * art.scale
      small.drawImage(current(), left, top, span * art.scale, span * art.scale, 0, 0, size, size)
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
      large.drawImage(current(), left, top, width * pixels, height * pixels, 0, 0, width, height)
      large.lineJoin = 'round'
      large.textAlign = 'center'
      large.font = '900 16px Nunito'
      for (const { x, z } of entrances) dot(large, mapX(x), mapY(z), 5, '#ae5c28')
      for (const { name, x, z } of labels) paintLabel(large, name, mapX(x), mapY(z))
      paintCompass(large, 52, height - 54, 36)
      paintPlayer(large, mapX(p.x), mapY(p.z), yaw, 19)
    },
  }
}
