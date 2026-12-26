import * as T from 'three'
import { brass, bulb, Kit, palette as p, print, windowGlass } from '../../art/kit.ts'
import { text } from '../../art/lettering.ts'
import { cos, pi, sin, smooth, tau } from '../../core/math.ts'
import { random } from '../../core/random.ts'
import { bubbles, eddy, eddyZ, home, mapTime, mapZ, rise, shellZ, voyage } from './route.ts'

const sides = [-1, 1]
const glow = new T.MeshBasicMaterial({ color: '#81ffff' })
const gold = new T.MeshBasicMaterial({ color: '#ffe85a' })

function wreck() {
  const k = new Kit()
  // The missing middle planks lead through the bow to a timber chart room.
  for (const s of sides) {
    for (let i = 0; i < 11; i++) {
      const y = 0.27 + i * 0.52
      const color = i % 2 ? p.brown : p.toast
      k.box([s * (4.3 + 0.1 * i), y, -25], [0.38, 0.51, 14], color, 0, undefined, 'wood')
      k.box([s * (3.55 + 0.05 * i), y, -18], [1.95 + 0.1 * i, 0.51, 0.48], color, 0, undefined, 'wood')
    }
    for (const z of [-18, -22, -26, -31]) {
      k.box([s * 4.21, 2.8, z], [0.32, 5.6, 0.38], p.cocoa)
      k.box([s * 2.5, 2.7, z], [0.26, 5.6, 0.32], p.brown)
      k.ellipse([s * 2.24, 3.46, z + 0.12], [0.14, 0.28, 0.14], bulb)
    }
    k.pipe(
      [
        [0, 9, -19],
        [s * 2.2, 6.95, -18.6],
        [s * 5.12, 5.6, -18],
      ],
      0.055,
      p.cream,
    )
    for (let i = 0; i < 5; i++) {
      k.ellipse(
        [s * (3 + i * 0.47), 0.42, -17.58],
        [0.46, 0.65 + 0.38 * sin(4 * i), 0.72],
        i % 2 ? p.leaf : p.teal,
        undefined,
        7,
      )
      k.pipe(
        [
          [s * (3 + i * 0.46), 5.8, -17.7],
          [s * (3.1 + i * 0.46), 5.4, -17.54],
          [s * (3 + i * 0.46), 4.9 + 0.35 * sin(i), -17.53],
        ],
        0.065,
        p.leaf,
      )
    }
    k.hoop([s * 3.77, 3.26, -17.7], 0.53, 0.11, brass)
    k.ellipse([s * 3.77, 3.26, -17.8], [0.47, 0.47, 0.14], p.dark)
    k.box([s * 3.45, 2.5, -30.5], [2.35, 5, 0.3], p.teal)
    k.hoop([s * 3.14, 2.82, -30.25], 0.58, 0.1, brass)
    k.ellipse([s * 3.14, 2.82, -30.25], [0.49, 0.49, 0.08], glow)
  }
  k.box([0, 5.6, -25], [11, 0.35, 14.8], p.toast, 0, undefined, 'wood')
  k.box([0, 5.18, -17.78], [10.9, 0.29, 0.32], brass)
  k.hoop([-3.8, 2.52, -17.5], 0.18, 0.05, brass)
  k.box([-3.8, 1.88, -17.5], [0.105, 1.05, 0.1], brass)
  k.box([-3.8, 2.2, -17.5], [0.84, 0.1, 0.1], brass)
  k.pipe(
    [
      [-4.47, 1.85, -17.5],
      [-3.8, 1.3, -17.5],
      [-3.13, 1.85, -17.5],
    ],
    0.085,
    brass,
  )
  k.local([0, 5.6, -19], [0, 0, -0.17], () => {
    k.cyl([0, 2.1, 0], 0.12, 0.23, 5.1, p.brown)
    k.box([0, 3.68, 0], [6.6, 0.18, 0.22], p.brown)
    for (let i = -4; i <= 4; i++)
      k.box([i * 0.6, 2.37, 0.32], [0.61, 2.6 - (i === -2 ? 1 : 0), 0.13], i % 2 ? p.cream : p.coral)
    k.box([0.88, 4.36, 0], [1.8, 0.67, 0.07], p.teal)
  })
  for (let i = 0; i < 17; i++) k.box([0, 0.06, -18 - i * 0.84], [9, 0.12, 0.82], p.toast, 0, undefined, 'wood')
  k.box([0, 4.84, -22], [8.6, 1, 0.32], p.dark)
  k.label(
    [0, 4.83, -21.82],
    4.6,
    0.85,
    print(640, 120, (c) => text(c, 'Captain’s Cabin', 320, 58, 82, p.butter, 610)),
  )
  const wheel = new Kit()
  for (let j = 0; j < 10; j++)
    wheel.box([0, 0.25 + j * 0.51, mapZ - 0.65], [4.62, 0.5, 0.32], j % 2 ? p.biscuit : p.toast, 0, undefined, 'wood')
  wheel.hoop([0, 3.2, mapZ - 0.4], 1, 0.1, p.brown)
  for (let i = 0; i < 4; i++) wheel.box([0, 3.2, mapZ - 0.4], [0.12, 2.72, 0.1], p.toast, 0, [0, 0, (i * pi) / 4])
  wheel.ellipse([0, 3.2, mapZ - 0.29], [0.25, 0.25, 0.14], brass)
  return { hull: k.group('Sunken ship'), helm: wheel.group('Captain’s wheel') }
}

function kelp() {
  const k = new Kit(),
    rng = random(72)
  for (const s of sides)
    for (let i = 0; i < 44; i++) {
      const x = s * (3.45 + rng() * 5),
        z = -rng() * 16,
        h = 2.6 + rng() * 5
      const leaf = i % 2 ? '#34b98b' : '#168673'
      k.pipe(
        [
          [x, 0, z],
          [x + 0.45, h * 0.37, z],
          [x - 0.2, h * 0.7, z],
          [x + 0.2, h, z],
        ],
        0.074,
        leaf,
        7,
      )
      for (let j = 1; j < 6; j++) {
        const side = j % 2 ? 1 : -1
        k.ellipse(
          [x + sin(j * 1.2) * 0.34 + side * 0.28, (h * j) / 6, z],
          [0.21, 0.79, 0.1],
          j % 3 ? leaf : p.green,
          [0, 0, -side * 0.52],
          6,
        )
      }
      k.ellipse([x + 0.2, h, z], [0.07, 0.12, 0.07], glow, undefined, 6)
    }
  return k.group('Kelp forest')
}

function shoal() {
  const k = new Kit()
  for (let i = -2; i <= 2; i++) {
    const color = i % 2 ? glow : gold
    k.local([i * 0.55, 0.32 * sin(i * 2), -0.44 * Math.abs(i)], [0, i * 0.22, 0], () => {
      k.ellipse([0, 0, 0], [0.3, 0.18, 0.13], color)
      for (const s of sides) {
        k.ellipse([-0.35, s * 0.08, 0], [0.14, 0.07, 0.04], p.coral, [0, 0, -s * 0.54])
        k.ellipse([0.16, 0.04, s * 0.11], [0.046, 0.052, 0.036], p.dark)
      }
      k.ellipse([0, 0.14, 0], [0.13, 0.07, 0.045], p.orange)
    })
  }
  return k.group('Guide fish')
}

function jets(seed: number) {
  const k = new Kit(),
    rng = random(seed)
  for (const s of sides)
    for (let i = 0; i < 30; i++) {
      const r = 0.085 + 0.29 * rng(),
        x = s * (0.35 + rng() * 1.85),
        y = rng() * 9 - 2,
        z = -51 - rng() * 7
      k.ellipse([x, y, z], [r, r, r], windowGlass, undefined, 8)
      k.hoop([x, y, z], r, 0.016, glow, undefined, 12)
      k.ellipse([x - r * 0.39, y + r * 0.51, z + r * 0.74], [r * 0.22, r * 0.11, r * 0.12], bulb, [0, 0, 0.5], 6)
    }
  return k.group('Bubble curtains')
}

function vortex() {
  const k = new Kit()
  for (const s of sides) {
    const spiral = Array.from({ length: 64 }, (_, i): [number, number, number] => {
      const a = (tau * i) / 21,
        r = s * (0.36 + i * 0.037)
      const point: [number, number, number] = [r * sin(a), 0.2 + i * 0.054, r * cos(a)]
      if (i % 3 === 0) k.ellipse(point, [0.14, 0.13, 0.14], bulb, undefined, 6)
      return point
    })
    k.pipe(spiral, 0.066, s === 1 ? glow : p.aqua, 128)
  }
  return k.group('Whirlpool')
}

export function expedition(root: T.Group) {
  const fish = shoal(),
    curtains = [jets(65), jets(66)],
    swirl = vortex()
  swirl.position.set(6, 0, eddyZ)
  const k = new Kit()
  for (let i = 0; i <= 54; i++) {
    const { x, z } = voyage(home + ((rise - home) * i) / 54)
    for (const s of sides) k.ellipse([x + s * 1.85, 0.38, z], [0.19, 0.28, 0.19], i % 3 ? glow : gold, undefined, 8)
  }
  for (const s of sides)
    k.pipe(
      [
        [6, 0.4, shellZ],
        [6 + s * 1.8, 0.4, shellZ + 4],
        [6 + s * 1.85, 0.38, shellZ + 8],
      ],
      0.045,
      glow,
    )
  const trail = k.group('Pearl trail')
  const { hull, helm } = wreck()
  root.add(hull, helm, kelp(), fish, ...curtains, swirl, trail)
  return (time: number, t: number) => {
    const { x, z } = voyage(time)
    helm.position.y = 4.55 * smooth((time - mapTime) / 1.45)
    const returning = time >= home + 4
    fish.visible = time < 15 || (returning && time < rise - 3)
    fish.position.set(x + sin(t * 1.55) * 0.81, 2.96 + 0.42 * sin(2 * t), z + (returning ? 6 : -5.2))
    fish.rotation.y = 0.55 * sin(1.55 * t)
    fish.scale.setScalar(returning ? smooth((time - home - 4) / 2) : 1 - smooth((time - 12) / 3))
    // Two alternating columns rise across the passenger lane, then part
    // just as the spiral comes into view beyond them.
    for (const [i, spray] of curtains.entries()) {
      const part = smooth((time - bubbles - 1) / 2)
      spray.position.set(
        6 + (i ? 1 : -1) * part * 3,
        1.65 * sin(t * 1.7 + i * pi) - 8 * (1 - smooth((time - bubbles + 4) / 3)),
        0,
      )
      spray.visible = time >= bubbles - 4 && time < eddy
    }
    swirl.scale.setScalar(smooth((time - bubbles) / 4))
    swirl.rotation.y = t * 2.1
    trail.visible = time > home - 5
  }
}
