import * as T from 'three'
import { brass, bulb, Kit, palette as p, print, windowGlass } from '../../art/kit.ts'
import { text } from '../../art/lettering.ts'
import { cos, pi, sin, smooth, tau } from '../../core/math.ts'
import { random } from '../../core/random.ts'
import { expedition } from './expedition.ts'
import { crabZ, mapZ, shellZ } from './route.ts'

const sides = [-1, 1]
const blue = new T.MeshBasicMaterial({ color: 0x52ffff })
const pearl = new T.MeshBasicMaterial({ color: 0xfff9ef })

export function submarine() {
  const k = new Kit()
  k.ellipse([0, 0, 0], [1.55, 0.62, 1.75], p.teal, undefined, 28)
  k.ellipse([0, 0.22, 0], [1.52, 0.5, 1.74], p.butter, undefined, 28)
  k.ellipse([0, 0.5, 0], [1.42, 0.28, 1.65], p.dark)
  k.ellipse([0, 0.68, 0], [1.54, 2.05, 1.74], windowGlass, undefined, 32)
  k.hoop([0, 0.68, 0], 1.53, 0.062, brass, [pi / 2, 0, 0])
  k.ellipse([0, 2.6, 0], [0.65, 0.17, 0.76], p.teal)
  k.ellipse([0, 2.8, 0], [0.17, 0.2, 0.17], bulb)
  for (const s of sides) {
    k.box([0.53 * s, 0.81, 0.22], [0.94, 0.22, 0.72], p.coral, 0.1)
    k.ellipse([s * 1.35, 0.05, 0], [0.32, 0.3, 1.1], p.orange)
    k.ellipse([s * 1.35, 0.05, -0.98], [0.21, 0.2, 0.19], bulb)
    k.hoop([s * 0.69, 0.2, 1.45], 0.23, 0.05, brass)
    k.ellipse([s * 0.69, 0.2, 1.45], [0.2, 0.2, 0.12], p.dark)
    k.pipe(
      [
        [s * 1.45, 0.68, 0],
        [s * 1.14, 1.96, 0],
        [s * 0.36, 2.61, 0],
      ],
      0.05,
      p.teal,
    )
  }
  return k.group('Bubble cabin')
}

function chart() {
  const k = new Kit()
  k.box([0, 0, 0], [3.6, 2.32, 0.14], p.toast, 0.09)
  k.label(
    [0, 0, 0.08],
    3.46,
    2.17,
    print(800, 500, (c) => {
      c.fillStyle = '#ffedb6'
      c.fillRect(0, 0, 800, 500)
      text(c, 'Pearl Grotto', 400, 63, 68, p.dark, 670)
      const dot = (x: number, y: number, r: number, color: string) => {
        c.fillStyle = color
        c.beginPath()
        c.arc(x, y, r, 0, tau)
        c.fill()
      }
      c.strokeStyle = p.teal
      c.lineWidth = 12
      c.lineCap = 'round'
      c.setLineDash([12, 25])
      c.beginPath()
      c.moveTo(105, 360)
      c.bezierCurveTo(210, 290, 430, 465, 492, 315)
      c.lineTo(604, 184)
      c.stroke()
      dot(105, 360, 32, p.teal)
      dot(105, 360, 20, p.cream)
      text(c, 'Start', 105, 441, 44, p.dark, 160)
      dot(340, 226, 55, p.coral)
      for (const s of sides) {
        dot(340 + s * 80, 191, 30, p.coral)
        dot(340 + s * 22, 204, 12, p.cocoa)
      }
      text(c, 'Crab', 340, 312, 41, p.cherry, 150)
      for (let i = -3; i <= 3; i++) dot(663 + i * 21, 193 + i * i * 5, 33, p.pink)
      for (let i = 0; i < 5; i++) {
        dot(492 + 19 * i, 277 - i * 17, 12 + i, p.teal)
        dot(492 + 19 * i, 277 - i * 17, 8 + i, p.aqua)
      }
      text(c, 'Swirl', 537, 359, 37, p.teal, 120)
      dot(663, 234, 40, p.cherry)
      dot(663, 234, 32, 'white')
      text(c, 'Pearl', 663, 330, 44, p.dark, 180)
    }),
  )
  return k.group('Treasure chart')
}

function crab() {
  const k = new Kit()
  k.ellipse([0, 0, 0], [1.5, 0.93, 0.84], p.coral, undefined, 24)
  k.ellipse([0, -0.31, 0.41], [1.05, 0.53, 0.49], p.orange)
  for (const s of sides) {
    for (let i = 0; i < 3; i++)
      k.pipe(
        [
          [s * 0.94, -0.3, 0.4 - i * 0.4],
          [s * (1.4 + i * 0.22), -0.33, 0.45 - i * 0.57],
          [s * (1.56 + i * 0.29), -1.1, 0.51 - i * 0.7],
        ],
        0.105,
        p.coral,
      )
    k.ellipse([s * 0.59, 0.73, 0.34], [0.38, 0.43, 0.35], p.paper)
    k.ellipse([s * 0.57, 0.74, 0.62], [0.21, 0.26, 0.13], p.cocoa)
    k.ellipse([s * 0.54, 0.82, 0.75], [0.065, 0.065, 0.03], pearl)
    k.ellipse([s * 0.82, 0.12, 0.71], [0.23, 0.12, 0.06], p.pink)
    k.pipe(
      [
        [s, 0, 0],
        [s * 1.68, 0.16, 0],
        [s * 2.05, 0.76, 0.22],
      ],
      0.16,
      p.cherry,
    )
    for (const jaw of sides)
      k.ellipse([s * 2.04 + jaw * 0.28, 1.03, 0.18], [0.32, 0.62, 0.34], p.coral, [0, 0, -jaw * 0.48])
  }
  k.pipe(
    [
      [-0.36, 0, 0.86],
      [0, -0.15, 0.93],
      [0.36, 0, 0.86],
    ],
    0.055,
    p.cocoa,
  )
  return k.group('Claw greeter')
}

function valve(top: boolean) {
  const k = new Kit()
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.215
    k.ellipse([1.05 * sin(a), 0, 1.05 * cos(a)], [0.43, 0.35, 1.21], i % 2 ? p.pink : '#ff8197', [0, a, 0])
  }
  k.ellipse([0, top ? -0.18 : 0.18, 1.02], [1.65, 0.18, 1.03], p.cream)
  return k.group(top ? 'Shell lid' : 'Shell bed')
}

export function grotto() {
  const root = new T.Group(),
    k = new Kit(),
    rng = random(217)
  const rock = '#285481'
  k.box([0, -0.52, -40], [58, 1, 108], '#147e98')
  for (const s of sides) {
    k.ellipse([s * 1.42, 0.45, crabZ + 1], [1.4, 1.18, 1.06], rock)
    for (let i = 0; i < 6; i++) k.ellipse([6 + s * 4.9, 1, shellZ + 1 - i * 1.7], [1.83, 4 + rng() * 2, 2], rock)
  }
  for (let i = 0; i < 13; i++) {
    const a = (pi * i) / 12
    k.ellipse([6 + 4.9 * cos(a), 5.5 * sin(a), shellZ + 0.1], [1.42, 1.21, 2.5], i % 2 ? rock : '#386fa1')
  }
  k.ellipse([6, 2, shellZ - 3.9], [7, 6, 2], '#152f63')
  // Blue stepping stones lead around the crab and through the arch.
  for (let i = 0; i < 34; i++) {
    const x = 6 * smooth(i / 6)
    k.ellipse([x, 0.24, -36 - i * 1.34], [0.15, 0.11, 0.15], blue)
  }
  for (let i = 0; i < 105; i++) {
    const x = rng() * 48 - 23,
      z = -rng() * 88
    if (x > -3 && x < 20) continue
    k.ellipse([x, 0, z], [1.7 * rng(), rng() * 2.9, 1.7 * rng()], rock)
    for (const s of sides)
      k.pipe(
        [
          [x, 0, z],
          [x + s * 0.45, 1, z],
          [x + s * 0.34, 1.5 + rng() * 2, z],
        ],
        0.11,
        i % 3 ? p.aqua : p.coral,
      )
  }
  for (let i = 0; i < 80; i++) {
    const x = rng() * 24 - 7,
      z = -rng() * 83
    k.ellipse([x, 0, z], [0.25, 0.11, 0.16], i % 3 ? '#57bdb8' : p.biscuit, undefined, 6)
  }
  const sand = k.group('Lake floor')
  const water = new T.Mesh(
    new T.BoxGeometry(56, 10.8, 106),
    new T.MeshBasicMaterial({ color: 0x075077, side: T.BackSide }),
  )
  water.position.set(0, 5.45, -40)
  const shell = valve(false),
    lid = valve(true),
    gem = new Kit()
  shell.position.set(6, 0.85, shellZ - 0.8)
  lid.position.copy(shell.position)
  lid.position.y += 0.49
  gem.ellipse([0, 0, 0], [0.63, 0.63, 0.63], pearl, undefined, 28)
  gem.ellipse([-0.21, 0.18, 0.55], [0.16, 0.16, 0.09], blue)
  const radiance = new T.MeshBasicMaterial({
    color: 0x7bffff,
    blending: T.AdditiveBlending,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  })
  for (const r of [0.75, 0.94, 1.15]) gem.ellipse([0, 0, 0], [r, r, r], radiance, undefined, 24)
  const treasure = gem.group('Moon pearl')
  treasure.position.set(6, 1.8, shellZ + 0.32)
  const greeter = crab(),
    map = chart()
  map.position.set(0, 2.8, mapZ)
  const bubbles = new Kit()
  for (let i = 0; i < 115; i++) {
    const r = 0.032 + rng() * 0.08
    bubbles.hoop([rng() * 22 - 7, rng() * 8, -rng() * 82], r, 0.014, blue, undefined, 8)
  }
  const foam = bubbles.group('Pearl bubbles')
  root.add(sand, water, shell, lid, treasure, greeter, map, foam)
  return { root, lid, treasure, greeter, map, foam, animate: expedition(root) }
}

export function keepsake() {
  const k = new Kit()
  k.ellipse([0, 0, 0], [0.22, 0.22, 0.22], pearl)
  k.hoop([0, 0, 0], 0.27, 0.03, brass)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    k.ellipse([sin(a) * 0.39, cos(a) * 0.39, 0], [0.025, 0.082, 0.025], blue, [0, 0, -a], 6)
  }
  return k.group('Souvenir pearl')
}
