import { paints } from '../attractions/bumpers/round.ts'
import { island, poolFence, river, groves, slide, orangeBucket } from '../lagoon/lagoon.ts'
import {
  beds,
  bumpers,
  flying,
  practice,
  trapezeDeck,
  rides,
  shop,
  cinema,
  popcornStand,
  coaster,
  fountain,
  pierHalfWidth,
  type Point,
  offset,
} from '../world/layout.ts'

const circle = Math.PI * 2
export function createMaps() {
  const map = document.querySelector<HTMLCanvasElement>('#map canvas')!,
    ctx = map.getContext('2d')!
  const big = document.querySelector<HTMLCanvasElement>('#parkmap canvas')!,
    bc = big.getContext('2d')!
  const art = document.createElement('canvas')
  art.width = 1580
  art.height = 1120
  const c = art.getContext('2d')!
  const draw = (x: number, y: number, r: number, fill: string, stroke = '', line = 0.8) => {
    c.beginPath()
    c.arc(x, y, r, 0, circle)
    c.fillStyle = fill
    c.fill()
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = line
      c.stroke()
    }
  }
  c.translate(560, 560)
  c.scale(10, 10)
  c.fillStyle = '#7cd9dc'
  c.fillRect(-56, -56, 158, 112)
  for (let i = -55; i < 102; i += 4)
    for (let j = -55; j < 56; j += 6) {
      c.fillStyle = '#b2eeeb'
      c.fillRect(i, j + Math.cos(i), 1.8, 0.22)
    }
  c.beginPath()
  c.rect(-32, -15, 64, 42)
  c.rect(-32, 27, 40, 8)
  c.rect(-8, 35, 16, 14)
  c.rect(32, 23, practice.x + 11 - 32, 4)
  c.rect(-5, -31, 14, 10)
  c.rect(rides[0].x - pierHalfWidth, -22, 2 * pierHalfWidth, 8)
  c.fillStyle = '#fae4a7'
  c.fill()
  c.beginPath()
  c.roundRect(island.left, -island.halfLength, island.right - island.left, island.halfLength * 2, 4)
  c.rect(32, -14, 8, 12)
  c.rect(32, -island.bridgeWidth / 2, island.left - 32, island.bridgeWidth)
  c.fill()
  c.beginPath()
  c.ellipse(river.x, river.z, river.rx * (1 + river.width), river.rz * (1 + river.width), 0, 0, circle)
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
  for (const z of groves) draw(river.x, z, 3.1, '#93c94b', '#429d68', 0.4)
  draw(orangeBucket.x, orangeBucket.z, 2, '#ff8615', '#fff6cf', 0.5)
  draw(slide.x, slide.z, 4, '#fff5ce')
  c.beginPath()
  c.moveTo(slide.x, slide.z + 2)
  c.bezierCurveTo(76, slide.z - 4, 62, slide.z + 4, 69, slide.z - 2)
  c.strokeStyle = '#ec7020'
  c.lineWidth = 1.3
  c.stroke()
  for (const [x, z, r] of beds) draw(x, z, r, '#9bce65', '#6bb876', 0.5)
  draw(fountain.x, fountain.z, 4, '#4ecac7', '#fff5ce')
  for (const [i, r] of rides.entries()) {
    if (i > 0) draw(r.x, r.z, r.radius, i === 1 ? '#e8ab99' : '#aec9bc', '#fffbe0')
    c.save()
    c.translate(r.x, r.z)
    draw(0, 0, 5, '#fff7db', '#fffef8')
    c.lineWidth = 0.6
    c.strokeStyle = '#964236'
    c.lineJoin = 'round'
    if (i === 0) {
      draw(0, -0.45, 3.06, '#bdf1e8', '#ac5632', 0.5)
      c.beginPath()
      c.moveTo(-1.96, 3.64)
      c.lineTo(0, -0.45)
      c.lineTo(1.96, 3.64)
      c.stroke()
      for (let j = 0; j < 8; j++)
        draw(3.18 * Math.sin(j * 0.785), -0.45 + 3.18 * Math.cos(j * 0.785), 0.86, j % 2 ? '#ff8343' : '#df4136')
      draw(0, -0.45, 1.02, '#e6522e')
    } else if (i === 1) {
      c.fillStyle = '#bd442c'
      c.fillRect(-3, 2, 6, 1.16)
      c.fillStyle = '#da9448'
      for (let j = -1; j <= 1; j++) c.fillRect(j * 2 - 0.31, -0.96, 0.62, 3.2)
      c.beginPath()
      c.moveTo(-4, -0.35)
      c.lineTo(0, -3.8)
      c.lineTo(4, -0.35)
      c.fillStyle = '#ed5145'
      c.fill()
      draw(0, -3.65, 0.72, '#ffc642')
    } else {
      draw(2.47, -0.42, 1.42, '#fffbee', '#228381')
      c.beginPath()
      c.arc(-0.65, -0.88, 3.25, 0, Math.PI)
      c.fillStyle = '#31b3a4'
      c.fill()
      draw(-0.65, -1.89, 1.24, '#ff8c28')
      c.fillStyle = '#288589'
      c.fillRect(-3, 2.32, 5.5, 0.68)
    }
    c.restore()
  }
  c.save()
  c.translate(bumpers.x, bumpers.z)
  c.fillStyle = '#59adaf'
  c.fillRect(-bumpers.width / 2, -bumpers.depth / 2, bumpers.width, bumpers.depth)
  draw(0, 0, 5.3, '#fff9e0', 'white')
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * 2.1, 0)
    c.rotate(side * 0.33)
    draw(0, -1.35, 1.1, '#bb7134')
    c.fillStyle = side < 0 ? paints.Pink : paints.Blue
    c.beginPath()
    c.roundRect(-1.92, -0.7, 3.84, 2.1, 0.9)
    c.fill()
    c.fillStyle = '#263052'
    c.fillRect(-2.09, 1.06, 4.18, 0.65)
    c.restore()
  }
  c.restore()
  c.save()
  c.fillStyle = '#f1bf81'
  const { left, right, front, back } = trapezeDeck
  c.fillRect(left, front, right - left, back - front)
  draw(practice.x, practice.z + 5, 3.1, '#44b3a9', '#fff9e0', 0.42)
  c.translate(practice.x + 16, practice.z + 4)
  draw(0, 0, 5.24, '#fff9e0', 'white')
  c.rotate(-0.36)
  c.fillStyle = '#393767'
  for (const side of [-1, 1]) c.fillRect(2.24 * side - 0.19, -3.4, 0.38, 5.34)
  c.fillStyle = '#e44269'
  c.fillRect(-3, 1.64, 6, 0.75)
  draw(0, 0, 1.78, '#bb7134')
  for (const side of [-1, 1]) draw(1.12 * side, -1.44, 0.52, '#7d472d')
  c.restore()
  c.save()
  c.translate(coaster.x, coaster.z)
  draw(0, 0, 5, '#fff7db', 'white')
  c.fillStyle = '#207976'
  for (let i = 0; i < 7; i++) c.fillRect(i - 3, 0.8 - 1.3 * Math.cos(i * 0.9), 0.35, 2.4 + 1.3 * Math.cos(i * 0.9))
  c.beginPath()
  for (let i = 0; i <= 30; i++) c.lineTo(i * 0.23 - 3.45, 0.75 - 1.3 * Math.cos(i * 0.18))
  c.strokeStyle = '#e5461b'
  c.lineWidth = 0.8
  c.stroke()
  draw(-1, -2, 0.86, '#f24c23')
  draw(0.75, -1.75, 0.82, '#ed8a13')
  c.restore()
  draw(cinema.x, cinema.z, 5, '#644179', '#fff7db')
  c.fillStyle = '#ffdf77'
  c.textAlign = 'center'
  c.font = '700 4.8px Fredoka'
  c.fillText('5D', cinema.x, cinema.z + 1.51)
  c.save()
  c.translate(popcornStand.x, popcornStand.z)
  draw(0, 0, 2.36, '#fff9e0', 'white', 0.32)
  for (let i = -2; i <= 2; i++) {
    c.fillStyle = i % 2 ? 'white' : '#dc392e'
    c.fillRect(i * 0.53 - 0.27, -0.63, 0.54, 2.23)
    draw(i * 0.53, -0.83 - (i % 2 ? 0.27 : 0), 0.55, '#ffb62b')
  }
  c.restore()
  draw(shop.x, shop.z, 4.8, '#fff9e0', 'white')
  c.fillStyle = '#ce7226'
  c.beginPath()
  c.moveTo(shop.x, shop.z + 4)
  c.lineTo(shop.x - 2.5, shop.z - 1)
  c.lineTo(shop.x + 2.5, shop.z - 1)
  c.fill()
  draw(shop.x, shop.z - 1.35, 2.37, '#fd7da3')
  function player(g: CanvasRenderingContext2D, x: number, y: number, yaw: number, scale: number) {
    g.save()
    g.translate(x, y)
    g.rotate(-yaw)
    g.scale(scale, scale)
    g.beginPath()
    g.moveTo(0, -1.2)
    g.lineTo(0.86, 0.8)
    g.lineTo(0, 0.48)
    g.lineTo(-0.86, 0.8)
    g.closePath()
    g.strokeStyle = 'white'
    g.lineWidth = 0.32
    g.lineJoin = 'round'
    g.stroke()
    g.fillStyle = '#d93523'
    g.fill()
    g.restore()
  }
  return {
    small(p: Point, yaw: number) {
      const center = Math.min(56, Math.max(0, p.x - 12))
      const centerZ = Math.min(12, Math.max(4.6, p.z - 16))
      ctx.drawImage(art, 120 + center * 10, 120 + centerZ * 10, 880, 880, 0, 0, 420, 420)
      const x = ((p.x - center) * 420) / 88,
        z = ((p.z - centerZ) * 420) / 88
      const scale = Math.min(1, 185 / Math.max(0.01, Math.hypot(x, z)))
      player(ctx, 210 + x * scale, 210 + z * scale, yaw, 20)
    },
    large(p: Point, yaw: number) {
      const scale = 7
      const mapX = (x: number) => 280 + x * scale
      const mapY = (z: number) => 266 + z * scale
      bc.drawImage(
        art,
        560 - (mapX(0) * 10) / scale,
        560 - (mapY(0) * 10) / scale,
        8200 / scale,
        6700 / scale,
        0,
        0,
        820,
        670,
      )
      bc.lineJoin = 'round'
      bc.textAlign = 'center'
      bc.lineWidth = 7
      bc.font = '900 18px Nunito'
      for (const [name, x, y] of [
        [rides[0].name, mapX(rides[0].x), mapY(-32.5)],
        [rides[1].name, mapX(-14), mapY(-9)],
        [rides[2].name, mapX(20), mapY(-14)],
        ['Citrus Rush Coaster', mapX(-27), mapY(11.5)],
        [bumpers.name, mapX(bumpers.x), mapY(bumpers.z + bumpers.depth / 2 + 1)],
        [flying.name, mapX(practice.x + 16), mapY(back + 3)],
        [cinema.name, mapX(28), mapY(23)],
        ['Capy Restaurant', mapX(36), mapY(-15)],
        ['Capy Creamery', mapX(10), mapY(19)],
        ['Lake Gardens', mapX(fountain.x), mapY(25)],
        [island.name, mapX(river.x), mapY(-22)],
        [slide.name, mapX(66), mapY(16)],
      ] as const) {
        bc.strokeStyle = '#fff7df'
        bc.strokeText(name, x, y)
        bc.fillStyle = '#713624'
        bc.fillText(name, x, y)
      }
      const entries = [...rides, coaster, cinema, slide, bumpers].map((r) => offset(r, 0, r.reach))
      for (const { x, z } of [...entries, practice, flying]) {
        bc.beginPath()
        bc.arc(mapX(x), mapY(z), 5, 0, circle)
        bc.fillStyle = '#ae5c28'
        bc.fill()
      }
      player(bc, mapX(p.x), mapY(p.z), yaw, 19)
    },
  }
}
