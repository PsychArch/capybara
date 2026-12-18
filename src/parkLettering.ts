import { palette as p, print } from './fixtureKit.ts'

// Round sign-painter's alphabet. Coordinates share a 130-unit baseline, so
// descenders tuck into the space below the adjacent letter.
const glyphs: Record<string, [number, string]> = {
  C: [118, 'M94 37 C95 -4 18 -1 17 78 C16 151 90 136 99 98'],
  a: [98, 'M77 81 C72 34 14 47 14 95 C14 138 72 143 77 85 M77 57 V128'],
  p: [98, 'M17 55 V163 M17 87 C19 44 81 39 81 91 C81 132 32 144 17 103'],
  y: [98, 'M16 56 V93 C16 140 78 128 78 92 M78 56 V116 C78 160 47 177 17 152'],
  b: [98, 'M17 17 V124 M17 90 C18 44 80 40 81 89 C82 134 26 144 17 99'],
  r: [72, 'M17 55 V127 M17 93 Q23 53 54 56'],
  e: [95, 'M17 93 L78 83 C78 44 15 39 15 91 C15 136 57 136 76 119'],
  m: [135, 'M15 54 V126 M15 84 C15 48 67 41 67 81 V126 M67 84 C67 47 119 41 119 81 V126'],
  ' ': [48, ''],
}

export function logo(name: 'Capybara' | 'Capy Creamery') {
  const short = name === 'Capybara'
  return print(2048, short ? 512 : 384, (ctx) => {
    const letters = [...name].map((ch) => glyphs[ch])
    const width = letters.reduce((v, [w]) => v + w + 4, 0)
    const ink = new Path2D()
    let x = 0
    for (const [w, strokes] of letters) {
      const flourish = short ? 17 * Math.pow((x - width * 0.45) / (width * 0.45), 2) : 0
      ink.addPath(new Path2D(strokes), new DOMMatrix([1, 0, -0.12, 1, x + 16, flourish]))
      x += w + 4
    }
    ctx.scale(2048 / (width + 64), ctx.canvas.height / (short ? 239 : 224))
    ctx.translate(25, 18)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const layer = (lineWidth: number, color: string, dy: number) => {
      ctx.save()
      ctx.translate(0, dy)
      ctx.strokeStyle = color
      ctx.lineWidth = lineWidth
      ctx.stroke(ink)
      ctx.restore()
    }
    layer(51, short ? '#093d47' : '#8f2944', 10)
    layer(46, short ? '#ffd268' : '#ffd39b', 6)
    layer(41, short ? '#c0482a' : '#ba3350', 1)
    layer(30, short ? '#f9ae46' : '#ffb782', 3)
    layer(28, '#fff0cf', 0)
    layer(22, '#fffbdf', -2)
  })
}

type Context = CanvasRenderingContext2D
export function text(ctx: Context, msg: string, x: number, y: number, size: number, color: string, maxWidth: number) {
  ctx.font = `700 ${size}px Fredoka, "Trebuchet MS", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(msg, x, y, maxWidth)
}

export function typeLabel(msg: string, color = p.cream) {
  return print(1024, 160, (ctx) => text(ctx, msg, 512, 80, 130, color, 978))
}

export function menu() {
  return print(512, 696, (c) => {
    c.fillStyle = '#185855'
    c.fillRect(0, 0, 512, 696)
    c.strokeStyle = '#f2c46b'
    c.lineWidth = 4
    c.beginPath()
    c.roundRect(14, 14, 484, 668, 28)
    c.stroke()
    text(c, 'TODAY’S', 256, 64, 40, '#ffdda1', 440)
    text(c, 'Scoops', 256, 132, 92, p.paper, 436)
    const flavours = ['Mandarin', 'Wild Berry', 'Matcha', 'Vanilla']
    const swatches = ['#ff9e47', '#f2898a', '#9bd788', '#ffdfac']
    for (let i = 0; i < 4; i++) {
      const y = 250 + i * 104
      c.fillStyle = p.biscuit
      c.beginPath()
      c.moveTo(52, y - 4)
      c.lineTo(88, y + 40)
      c.lineTo(115, y - 8)
      c.fill()
      c.fillStyle = swatches[i]
      for (const dx of [-20, 20, 0]) {
        c.beginPath()
        c.arc(83 + dx, y + (dx ? -30 : -12), dx ? 10 : 29, 0, Math.PI * 2)
        c.fill()
      }
      c.fillStyle = p.cocoa
      for (const dx of [-12, 12]) {
        c.beginPath()
        c.arc(83 + dx, y - 12, 4, 0, Math.PI * 2)
        c.fill()
      }
      text(c, flavours[i], 297, y, 52, p.cream, 320)
    }
    text(c, 'MADE BY CAPYS', 256, 635, 31, '#ffd486', 420)
  })
}

export function pennant() {
  return print(256, 448, (c) => {
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(256, 0)
    c.lineTo(256, 380)
    c.lineTo(128, 446)
    c.lineTo(0, 380)
    c.fillStyle = p.coral
    c.fill()
    c.strokeStyle = p.butter
    c.lineWidth = 26
    c.stroke()
    c.fillStyle = p.butter
    for (let i = 0; i < 12; i++) {
      c.save()
      c.translate(128, 194)
      c.rotate((i / 6) * Math.PI)
      c.beginPath()
      c.ellipse(0, 102, 4, 14, 0, 0, Math.PI * 2)
      c.fill()
      c.restore()
    }
    const circle = (x: number, y: number, w: number, h: number, color: string) => {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI)
      c.fill()
    }
    for (const side of [-1, 1]) circle(128 + side * 52, 151, 20, 23, p.cream)
    circle(128, 200, 80, 65, p.cream)
    circle(128, 218, 37, 28, p.toast)
    circle(128, 202, 16, 10, p.brown)
    circle(128, 124, 29, 22, p.orange)
    circle(145, 104, 16, 8, p.green)
    for (const side of [-1, 1]) circle(128 + side * 43, 190, 6, 8, p.cocoa)
    text(c, 'CAPY', 128, 344, 58, p.paper, 194)
  })
}
