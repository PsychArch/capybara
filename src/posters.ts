import { films, type FilmId } from './screenings.ts'

export const posterWidth = 480,
  posterHeight = 690
// One illustration for the brass frames on the building and the lobby playbill.
export function paintPoster(c: CanvasRenderingContext2D, id: FilmId) {
  const { color, title } = films[id]
  const [sky, horizon, ground] = {
    air: ['#1265bc', '#72e9fa', '#ffe8c1'],
    sea: ['#091756', '#149aa4', '#0a3067'],
    dino: ['#165348', '#f9d252', '#519d49'],
    candy: ['#ac256b', '#ffadc0', '#fff0cc'],
  }[id]
  const gradient = c.createLinearGradient(0, 0, 0, 690)
  gradient.addColorStop(0, sky)
  gradient.addColorStop(0.68, horizon)
  gradient.addColorStop(1, ground)
  c.fillStyle = gradient
  c.fillRect(0, 0, 480, 690)
  const cream = '#fff8db',
    ink = '#471e30',
    honey = '#ffbc36',
    red = '#fa4638'
  function oval(fill: string, x: number, y: number, w: number, h = w, r = 0) {
    c.fillStyle = fill
    c.beginPath()
    c.ellipse(x, y, w, h, r, 0, Math.PI * 2)
    c.fill()
  }
  function stroke(fill: string, width: number, path: string) {
    c.strokeStyle = fill
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.lineWidth = width
    c.stroke(new Path2D(path))
  }
  function face(x: number, y: number, s: number) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    for (const d of [-1, 1]) {
      oval('#8b412d', 70 * d, -55, 25, 28)
      oval(ink, 70 * d, -55, 14, 17)
    }
    oval('#d97a38', 0, 0, 102, 87)
    oval('#ffb858', 0, -4, 97, 78)
    oval('#af5730', 0, 27, 54, 35)
    for (const d of [-1, 1]) {
      oval(ink, d * 48, -8, 8, 12)
      oval('white', d * 48 + 2, -12, 2.7)
      oval('#f68150', d * 69, 11, 15, 8)
      oval(ink, d * 12, 14, 5, 7, d * 0.6)
    }
    stroke(ink, 5, 'M-14 35 Q0 48 14 35')
    oval('#ff7027', 0, -80, 28, 24)
    oval('#4fb955', 18, -102, 19, 9, -0.45)
    c.restore()
  }
  for (let i = 0; i < 44; i++) {
    const x = (i * 149) % 480,
      y = (i * 97) % 690
    oval('#ffffffaa', x, y, 2 + (i % 3))
    if (i % 4 === 0) (oval(cream, x, y, 1.5, 12), oval(cream, x, y, 9, 1.5))
  }
  if (id === 'air') {
    oval('#fff3aa', 341, 302, 113)
    for (let i = 0; i < 14; i++) oval(i % 2 ? cream : 'white', (i * 89) % 500, 480 + ((i * 79) % 219), 97, 82)
    c.save()
    c.translate(235, 404)
    c.rotate(-0.28)
    oval(red, 0, 49, 287, 41)
    oval(honey, 0, 39, 279, 33)
    for (const d of [-1, 1]) oval(cream, 185 * d, 39, 23, 32)
    face(0, -35, 1.08)
    oval(red, 0, 95, 109, 102)
    oval(cream, 0, 98, 90, 80)
    oval('#21496a', 0, 98, 164, 19, -0.2)
    oval('#21496a', 0, 98, 24, 120, -0.2)
    oval(honey, 0, 98, 37)
    oval('#fff5bc', -8, 89, 17, 12, -0.4)
    c.restore()
  } else if (id === 'sea') {
    for (let i = 0; i < 19; i++) {
      const x = (i * 97) % 480,
        y = 180 + ((i * 127) % 495)
      oval('#b3fcff77', x, y, 13 + (i % 6))
      oval('white', x - 5, y - 6, 4)
    }
    stroke(honey, 32, 'M230 331 V256 H283')
    oval(ink, 284, 256, 9, 24)
    oval('#f58827', 222, 449, 197, 151)
    oval(honey, 220, 433, 194, 141)
    oval(ink, 236, 437, 133)
    oval('#5ededd', 236, 437, 116)
    face(236, 452, 0.93)
    for (const d of [-1, 1]) {
      oval(red, 227 + d * 157, 570, 58, 35)
      oval(red, 227 + d * 98, 570, 21, 31, 0.5)
      oval(cream, 227 + d * 152, 570, 9, 34)
      oval(ink, 227 + d * 184, 565, 6)
    }
    for (let i = 0; i < 14; i++)
      stroke(i % 2 ? '#ff8374' : '#fe4883', 19, 'M' + i * 38 + ' 697 q-35 -31 0 -' + (40 + ((i * 17) % 57)))
  } else if (id === 'dino') {
    oval('#ffed95', 229, 369, 183)
    for (let i = 0; i < 15; i++) oval('#286f59', (i * 83) % 500, 558 + ((i * 61) % 170), 57, 147, i)
    for (let i = 0; i < 6; i++) oval('#e25e35', 340 + i * 24, 295 + i * 39, 30, 34)
    oval('#239e73', 337, 514, 143, 234, -0.4)
    oval('#aadd54', 340, 566, 86, 168, -0.3)
    oval('#116454', 293, 421, 140, 65)
    oval(ink, 270, 398, 121, 57)
    for (let i = 0; i < 5; i++) oval(cream, 186 + i * 38, 410, 14, 27)
    oval('#49be67', 295, 342, 151, 78)
    oval('#49be67', 338, 299, 101, 97)
    oval(cream, 316, 283, 30, 38)
    oval(ink, 305, 290, 16, 23)
    oval('white', 302, 281, 6)
    oval('#165348', 180, 340, 8, 12)
    oval('#165348', 216, 333, 8, 12)
    face(137, 516, 1.17)
  } else {
    for (const [x, y, r] of [
      [44, 335, 79],
      [405, 264, 64],
      [366, 595, 126],
    ]) {
      stroke(cream, 14, 'M' + x + ' ' + y + 'v430')
      oval('#ff5181', x, y, r)
      for (let i = 0; i < 200; i++)
        oval(cream, x + (Math.cos(i * 0.073) * i * r) / 220, y + (Math.sin(i * 0.073) * i * r) / 220, r * 0.095)
    }
    face(145, 422, 1.15)
    for (const d of [-1, 1]) {
      oval('#ae542b', 321 + d * 45, 385, 34, 111, d * 0.23)
      oval('#ffafac', 321 + d * 45, 385, 17, 89, d * 0.23)
    }
    oval('#b25b32', 321, 500, 109, 100)
    oval('#ec9b4e', 321, 495, 102, 93)
    oval(cream, 321, 504, 83, 69)
    for (const d of [-1, 1]) {
      oval(ink, 321 + d * 41, 495, 8, 13)
      oval('#ff918d', 321 + d * 57, 513, 11, 7)
    }
    oval('#fb5568', 321, 520, 12, 9)
    for (let i = 0; i < 10; i++) oval(i % 2 ? cream : '#ffa2ba', (i * 71) % 490, 656 + ((i * 13) % 59), 66)
  }
  const words = title.split(' ')
  const split = words.length === 2 ? 1 : words.length === 3 ? 2 : 3
  c.textAlign = 'center'
  c.lineJoin = 'round'
  for (const [i, line] of [words.slice(0, split), words.slice(split)].entries()) {
    c.font = '700 ' + (i ? 93 : 65) + 'px Fredoka'
    c.strokeStyle = color
    c.lineWidth = 16
    const text = line.join(' ')
    c.strokeText(text, 240, 82 + i * 85, 435)
    c.fillStyle = '#602541'
    c.fillText(text, 240, 88 + i * 85, 435)
    c.fillStyle = i ? '#ffe678' : cream
    c.fillText(text, 240, 82 + i * 85, 435)
  }
}
