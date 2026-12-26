import * as T from 'three'
import { night } from '../../art/climate.ts'
import { brass, bulb, Kit, palette as p, print } from '../../art/kit.ts'
import { text } from '../../art/lettering.ts'
import { pi, tau } from '../../core/math.ts'
import { mine } from '../places.ts'
import { chute, frame, rail, railLength, radius } from './story.ts'

const sides = [-1, 1]
const front: [number, number, number] = [0, pi, 0]

function sign(k: Kit, title: string, x: number, y: number, z: number) {
  k.box([x, y, z], [4.4, 0.96, 0.2], p.cream, 0.1)
  k.box([x, y, z - 0.06], [4.27, 0.84, 0.16], p.dark, 0.08)
  k.label(
    [x, y, z - 0.15],
    4,
    0.8,
    print(640, 128, (c) => {
      text(c, title, 320, 62, 102, p.cream, 598)
    }),
    front,
  )
}

function trestle(k: Kit) {
  for (let i = -2; i * 0.75 <= railLength; i++) {
    const d = i * 0.75
    const { x, y, z } = rail(d)
    const { yaw, pitch } = frame(d)
    k.local([x, y, z], [0, yaw, 0], () => {
      k.box([0, -0.17, 0], [2.55, 0.22, 0.36], p.brown, 0, [pitch, 0, 0], 'wood')
      if (i % 4) return
      for (const side of sides) {
        k.box([side, -y / 2 - 0.63, 0], [0.25, y + 0.95, 0.25], p.toast, 0, undefined, 'wood')
        k.cyl([side * 1.18, 0, 0], 0.095, 0.095, 0.14, bulb, undefined, 8)
      }
    })
  }
  for (const s of sides) {
    const points = Array.from({ length: Math.ceil(railLength / 0.75) + 3 }, (_, i) => {
      const d = (i - 2) * 0.75
      const { yaw } = frame(d)
      return rail(d)
        .add(new T.Vector3(0.88 * s * Math.cos(yaw), 0, -0.88 * s * Math.sin(yaw)))
        .toArray()
    })
    k.pipe(points, 0.09, p.dark, 210)
    k.pipe(
      Array.from({ length: 21 }, (_, i) => {
        const { x, y, z } = chute(i / 20)
        if (i % 5 === 0 && i > 0) k.box([x + s * 0.62, (y - radius - 1) / 2, z], [0.18, y - radius + 1, 0.18], p.teal)
        return [x + s * 0.62, y - radius + 0.06, z]
      }),
      0.075,
      p.gold,
    )
  }
}

// Timber portals frame the first climb. At the bottom of the dip a pair of
// amethyst outcrops split to let the train through, bright even at night.
function workings(k: Kit) {
  const crystal = new T.MeshStandardMaterial({ color: '#9471fa', emissive: '#5630a9', roughness: 0.22 })
  for (const d of [10, 14, 18, 40, 44, 48]) {
    const { x, y, z } = rail(d)
    k.local([x, y, z], [0, frame(d).yaw, 0], () => {
      for (const s of sides) {
        k.box([s * 2, 1.96, 0], [0.28, 4.9, 0.28], p.brown, 0, undefined, 'wood')
        k.box([s * 1.54, 3.79, 0], [0.22, 1.45, 0.23], p.toast, 0, [0, 0, s * 0.8], 'wood')
        k.ellipse([s * 1.79, 2.64, 0], [0.14, 0.27, 0.14], bulb)
        if (d < 40) continue
        k.ellipse([s * 3.75, -y, 0], [1.9, y + 1.6, 2.7], '#4a536e', undefined, 8)
        for (let j = -1; j <= 1; j++) {
          const height = j === 0 ? 3.9 : 2.6
          k.cyl([s * 2.95, height / 2, j], 0.36, 0.52, height, crystal, [0.32 * j, 0, -s * 0.13], 5)
          k.cyl([s * 3.17, height, j * 1.4], 0, 0.36, 0.76, crystal, [0.32 * j, 0, -s * 0.13], 5)
        }
      }
      k.box([0, 4.38, 0], [4.8, 0.36, 0.42], p.toast, 0, undefined, 'wood')
      for (const i of [-1, 0, 1]) k.ellipse([i * 0.52, 4.18, 0], [0.12, 0.12, 0.12], bulb)
    })
  }
}

function buildings(k: Kit) {
  // Open-ended log cabin and the mill beyond the shore railing.
  for (const x of [0, 6]) {
    const z = x ? 6 : 0
    k.box([x, 0.14, z], [5.5, 0.35, 4.4], p.toast, 0.06, undefined, 'wood')
    for (const s of sides) {
      for (const end of sides) {
        k.box([x + 2.43 * s, 1.55, z + end * 1.85], [0.31, 5, 0.31], p.brown, 0, undefined, 'wood')
        k.ellipse([x + 2.43 * s, 3.44, z + end * 2.06], [0.14, 0.2, 0.14], bulb)
      }
      for (let j = 0; j < 10; j++) {
        k.box(
          [x + s * 2.46, 0.48 + j * 0.36, z],
          [0.25, 0.35, 3.7],
          j % 2 ? p.toast : p.biscuit,
          0.04,
          undefined,
          'wood',
        )
      }
      const pitch: [number, number, number] = [0, 0, -s * 0.39]
      k.box([x + s * 1.46, 4.63, z], [3.24, 0.24, 5.1], x ? p.coral : p.teal, 0.08, pitch)
      k.box([x + s * 1.46, 4.63, z - 2.56], [3.26, 0.2, 0.15], p.cream, 0.04, pitch)
      for (let i = 0; i < 6; i++)
        k.ellipse([x + s * (0.24 + i * 0.48), 5.1 - i * 0.2, z - 2.65], [0.063, 0.063, 0.063], bulb)
    }
    sign(k, x ? 'Juice Workshop' : mine.name, x, 4, z - 2.34)
  }
  for (let i = 0; i < 3; i++) k.box([0, 0.05 + i * 0.1, -2.8 + i * 0.28], [3, 0.1, 0.35], p.biscuit, 0.03)
  k.ellipse([0, 5.18, -2.65], [0.44, 0.44, 0.44], new T.MeshStandardMaterial({ color: p.orange, emissive: '#ff7200' }))
  k.ellipse([0.24, 5.6, -2.65], [0.33, 0.12, 0.12], p.leaf, [0, 0, 0.35])
  k.box([6, 0.87, 4], [5, 1.2, 0.22], p.teal)
  k.box([6, 1.5, 3.87], [5.2, 0.16, 0.52], p.cream, 0.06)
  for (const s of sides) k.box([6 + s * 1.96, 2.6, 4], [1, 2.5, 0.22], p.teal)
  k.box([6, 3.52, 4], [3, 0.7, 0.22], p.teal)
  for (let i = 0; i < 3; i++) {
    k.cyl([6.7 + i * 0.34, 1.8, 3.76], 0.13, 0.1, 0.43, p.orange)
    k.cyl([6.7 + i * 0.34, 2.02, 3.76], 0.14, 0.14, 0.06, p.cream)
    k.cyl([6.7 + i * 0.34, 2.14, 3.76], 0.02, 0.02, 0.24, p.coral, [0, 0, 0.2])
  }
}

function cart() {
  const k = new Kit()
  k.box([0, 0.53, 0], [2.32, 0.35, 1.75], p.dark, 0.08)
  k.box([0, 0.77, -0.23], [2.05, 0.17, 0.83], p.cherry, 0.07)
  for (const s of sides) {
    for (const z of [-0.57, 0.57]) {
      k.cyl([0.89 * s, 0.34, z], 0.29, 0.29, 0.24, p.cocoa, [0, 0, pi / 2])
      k.cyl([1.02 * s, 0.34, z], 0.13, 0.13, 0.07, brass, [0, 0, pi / 2])
    }
    k.box([s * 1.1, 0.94, 0], [0.14, 0.74, 1.8], p.toast, 0.04, undefined, 'wood')
    k.box([0, 0.94, s * 0.82], [2.26, 0.74, 0.14], p.biscuit, 0.04, undefined, 'wood')
    for (const y of [0.64, 1.29]) {
      k.box([s * 1.12, y, 0], [0.17, 0.12, 1.88], p.dark, 0.03)
      k.box([0, y, s * 0.84], [2.41, 0.12, 0.17], p.dark, 0.03)
    }
    for (const x of [-1, 1]) k.ellipse([x, 0.97, s * 0.9], [0.07, 0.07, 0.06], brass)
    k.cyl([0, 0.97, s * 0.94], 0.24, 0.24, 0.15, brass, [pi / 2, 0, 0])
    k.ellipse([0, 0.97, s * 1.02], [0.18, 0.18, 0.08], bulb)
  }
  return k.group('Mine car')
}

function orange() {
  const k = new Kit()
  const rind = new T.MeshStandardMaterial({ color: '#ff8008', emissive: '#ff6800' })
  night.follow((dark) => (rind.emissiveIntensity = 0.48 * dark))
  k.ellipse([0, 0, 0], [radius, radius, radius], rind, undefined, 36)
  // Freckles around the rind make the rotation legible even head on.
  for (let i = 0; i < 84; i++) {
    const y = (2 * (i + 0.5)) / 84 - 1,
      r = Math.sqrt(1 - y * y),
      a = i * tau * 0.618
    k.ellipse(
      [radius * r * Math.cos(a), radius * y, radius * r * Math.sin(a)],
      [0.053, 0.053, 0.053],
      i % 3 ? p.butter : '#de5408',
      undefined,
      6,
    )
  }
  k.cyl([0, 1.48, 0], 0.09, 0.12, 0.22, p.brown)
  for (const s of sides) k.ellipse([0.44 * s, 1.55, 0], [0.6, 0.13, 0.28], s > 0 ? p.leaf : p.green, [0, 0, s * 0.23])
  return k.group('Rolling mandarin')
}

export function buildMine(scene: T.Scene) {
  const k = new Kit()
  trestle(k)
  workings(k)
  buildings(k)
  const root = k.group(mine.name)
  root.position.set(mine.x, 0, mine.z)
  scene.add(root)
  const shutter = new Kit(),
    scent = new Kit()
  for (let i = 0; i < 5; i++)
    shutter.box([6, 1.7 + i * 0.34, 4.01], [3, 0.34, 0.13], i % 2 ? p.biscuit : p.toast, 0.03, undefined, 'wood')
  for (const s of [-1, 0, 1])
    scent.pipe(
      [
        [s * 0.45, 0, 0],
        [s * 0.45 + 0.12, 0.34, -0.12],
        [s * 0.45 - 0.12, 0.68, -0.28],
        [s * 0.45, 1, -0.35],
      ],
      0.023,
      bulb,
    )
  const door = shutter.group('Sliding shutter'),
    aroma = scent.group('Sweet aroma')
  const car = cart(),
    fruit = orange()
  root.add(car, fruit, door, aroma)
  return { root, car, fruit, door, aroma }
}
