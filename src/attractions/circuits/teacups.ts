import * as T from 'three'
import { Art } from '../../art/art.ts'
import { citrus, deck, rail, step } from '../../art/motifs.ts'
import { coral, cream, dark, gold, lamp, orange, peach, pine, porcelain, strip, teal } from '../../art/palette.ts'
import type { Triple } from '../../core/geometry.ts'
import { cos, pi, sin, tau } from '../../core/math.ts'
import { cups as place } from '../places.ts'
import { group, type RideModel } from './model.ts'

const view = { distance: 4.65, height: 2.34 }
function teaPot(a: Art) {
  a.disc(pine, 0.546, 1.787, 0.238, 1.665, 48)
  a.rim(gold, 0.586, 1.715, 0.08)
  a.disc(teal, 0.848, 1.598, 0.378, 1.236, 48)
  a.rim(cream, 0.904, 1.391, 0.057, 40)
  a.disc(gold, 1.093, 1.267, 0.132, 1.326, 40)
  a.lathe(
    porcelain,
    [
      [0.871, 1.153],
      [1.14, 1.257],
      [1.4, 1.54],
      [1.546, 1.908],
      [1.58, 2.335],
      [1.511, 2.687],
      [1.337, 3.031],
      [1.132, 3.215],
      [1.12, 3.373],
    ],
    48,
  )
  a.rim(gold, 1.215, 1.088, 0.055, 40)
  a.rim(orange, 1.39, 1.256, 0.069, 40)
  a.rim(teal, 3.302, 1.141, 0.083, 40)
  a.rim(gold, 3.415, 1.223, 0.058, 40)
  a.lathe(
    coral,
    [
      [1.286, 3.405],
      [1.164, 3.576],
      [0.953, 3.713],
      [0.592, 3.825],
      [0, 3.876],
    ],
    40,
  )
  a.frame(0, 3.802, 0, 0, () => citrus(a), 0.99)
  // Twin mascot faces give riders on both sides a good view.
  for (const f of [-1, 1]) {
    a.frame(0, 2.288, 0, f === 1 ? 0 : pi, () => {
      a.ell(0xe69963, 0, -0.183, 1.498, 0.59, 0.425, 0.313, 14)
      a.ell(dark, 0, -0.034, 1.784, 0.207, 0.106, 0.067, 10)
      a.rod(dark, [0, -0.065, 1.808], [0, -0.224, 1.819], 0.029, 7)
      for (const s of [-1, 1]) {
        a.pipe(
          dark,
          [
            [0, -0.219, 1.816],
            [0.14 * s, -0.287, 1.803],
            [0.207 * s, -0.227, 1.786],
          ],
          0.026,
          7,
        )
        a.pipe(
          dark,
          [
            [0.523 * s, 0.15, 1.488],
            [0.737 * s, 0.066, 1.397],
            [0.948 * s, 0.144, 1.254],
          ],
          0.04,
          7,
        )
        a.ell(peach, 0.996 * s, -0.081, 1.19, 0.183, 0.089, 0.164, 9)
      }
    })
  }
  for (const s of [-1, 1]) {
    a.ell(porcelain, 0.885 * s, 3.14, 0.681, 0.304, 0.393, 0.266, 11, -s * 0.356)
    a.ell(peach, 0.875 * s, 3.174, 0.826, 0.211, 0.262, 0.157, 10, -s * 0.356)
  }
  a.pipe(
    coral,
    [
      [1.136, 2.959, 0],
      [1.853, 3.16, 0],
      [2.35, 2.83, 0],
      [2.372, 2.243, 0],
      [2.032, 1.829, 0],
      [1.301, 1.717, 0],
    ],
    0.164,
    29,
    10,
  )
  a.pipe(
    gold,
    [
      [1.62, 3.149, 0.16],
      [1.886, 3.157, 0.16],
      [2.35, 2.83, 0.16],
      [2.372, 2.243, 0.16],
      [2.032, 1.829, 0.16],
      [1.503, 1.73, 0.16],
    ],
    0.037,
    24,
    6,
  )
  // Curved spout with a flared gold lip.
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(-1.17, 2.11, 0),
    new T.Vector3(-1.747, 2.116, 0),
    new T.Vector3(-2.062, 2.506, 0),
    new T.Vector3(-2.209, 3.079, 0),
    new T.Vector3(-2.564, 3.419, 0),
  ])
  function spout(u: number, t: number, inside = false): Triple {
    const pt = curve.getPoint(t),
      tan = curve.getTangent(t)
    const w = 0.259 + 0.258 * (1 - t) ** 2 + 0.13 * t ** 8 - (inside ? 0.064 : 0)
    return [pt.x + tan.y * w * sin(tau * u), pt.y - tan.x * w * sin(tau * u), w * cos(tau * u)]
  }
  a.surface(porcelain, 16, 14, spout)
  a.surface(pine, 16, 6, (u, v) => spout(u, 0.64 + 0.36 * v, true), true)
  for (let i = 0; i < 18; i++) a.rod(gold, spout(i / 18, 1), spout((i + 1) / 18, 1), 0.065)
  for (let i = 0; i < 28; i++) {
    const t = (tau * i) / 28
    a.ell(lamp, 1.69 * sin(t), 0.695, 1.69 * cos(t), 0.064, 0.067, 0.064, 6)
    a.ell(cream, 1.205 * sin(t), 3.492, 1.205 * cos(t), 0.052, 0.064, 0.052, 6)
  }
}

function teacup(c: number) {
  const a = new Art(),
    cup = new T.Group()
  a.disc(pine, 0.08, 0.69, 0.146, 0.623, 28)
  a.disc(gold, 0.15, 0.731, 0.074, 0.747, 32)
  a.rim(strip, 0.075, 0.72, 0.026, 32)
  a.lathe(
    cream,
    [
      [0.711, 0.15],
      [1.224, 0.183],
      [1.343, 0.247],
      [1.251, 0.251],
      [0.76, 0.221],
      [0, 0.216],
    ],
    32,
  )
  a.rim(c, 0.241, 1.311, 0.055, 32)
  a.disc(gold, 0.332, 0.745, 0.186, 0.618, 32)
  a.lathe(
    c,
    [
      [0.582, 0.357],
      [0.868, 0.441],
      [1.065, 0.637],
      [1.201, 0.865],
      [1.258, 1.118],
      [1.251, 1.284],
      [1.312, 1.349],
    ],
    40,
  )
  a.lathe(
    porcelain,
    [
      [1.312, 1.349],
      [1.205, 1.32],
      [1.181, 1.111],
      [1.123, 0.87],
      [0.916, 0.645],
      [0.823, 0.543],
      [0, 0.51],
    ],
    40,
  )
  a.rim(gold, 1.34, 1.29, 0.056, 40)
  a.rim(porcelain, 1.23, 1.253, 0.044, 40)
  a.rim(cream, 0.559, 0.99, 0.035, 32)
  a.ell(c, 0, 0.761, -0.219, 0.889, 0.212, 0.498, 11)
  a.ell(c, 0, 1.007, -0.627, 0.812, 0.324, 0.132, 10)
  a.pipe(
    c,
    [
      [1.178, 1.132, 0],
      [1.55, 1.261, 0],
      [1.836, 1.115, 0],
      [1.79, 0.816, 0],
      [1.422, 0.625, 0],
      [1.007, 0.647, 0],
    ],
    0.095,
    19,
    8,
  )
  a.pipe(
    gold,
    [
      [1.21, 1.151, 0.089],
      [1.55, 1.261, 0.089],
      [1.836, 1.115, 0.089],
      [1.79, 0.816, 0.089],
      [1.422, 0.625, 0.089],
      [1.007, 0.647, 0.089],
    ],
    0.025,
    19,
    5,
  )
  for (let i = 0; i < 14; i++) {
    const t = (tau * (i + 1)) / 15
    if (cos(t) > 0.69) continue
    a.frame(sin(t) * 1.241, 0.981, cos(t) * 1.241, t, () => {
      for (let j = 0; j < 5; j++) {
        const phi = (tau * j) / 5
        a.ell(cream, sin(phi) * 0.095, cos(phi) * 0.095, 0, 0.038, 0.081, 0.019, 6, -phi)
      }
      a.ell(orange, 0, 0, 0.021, 0.061, 0.063, 0.035, 7)
    })
  }
  // A capybara face on the front of every teacup, complete with little cupped ears.
  a.ell(0xffdb9f, 0, 0.888, 1.164, 0.396, 0.227, 0.147, 11)
  a.ell(dark, 0, 0.974, 1.296, 0.112, 0.06, 0.026, 8)
  a.rod(dark, [0, 0.941, 1.314], [0, 0.848, 1.314], 0.017, 6)
  for (const s of [-1, 1]) {
    a.ell(c, 0.707 * s, 1.38, 1.064, 0.145, 0.173, 0.124, 8, -s * 0.2)
    a.ell(peach, 0.707 * s, 1.414, 1.152, 0.09, 0.094, 0.062, 8, -s * 0.2)
    a.ell(dark, 0.492 * s, 1.014, 1.13, 0.057, 0.073, 0.039, 8)
    a.ell(peach, 0.643 * s, 0.919, 1.041, 0.101, 0.046, 0.066, 8)
    a.pipe(
      dark,
      [
        [0, 0.848, 1.307],
        [0.082 * s, 0.801, 1.298],
        [0.147 * s, 0.836, 1.293],
      ],
      0.017,
      5,
      5,
    )
  }
  a.build(cup)
  return cup
}

export function createTeacups(): RideModel {
  const root = new T.Group(),
    floor = group(root),
    a = new Art()
  root.name = 'Hot Spring Teacups'
  rail(a, 6.825, orange)
  step(a, 6.991, 2.616)
  a.build(root)
  deck(a, 6.5, teal)
  for (let i = 0; i < 36; i++) {
    const start = (tau * i) / 36
    a.surface(
      i % 2 === 0 ? 0x93d9cc : 0xfff5d2,
      4,
      1,
      (u, v) => {
        const t = start + (u * tau) / 36,
          r = 1.6 + v * 4.43
        return [sin(t) * r, 0.439, cos(t) * r]
      },
      true,
    )
  }
  a.rim(gold, 0.44, 3.118, 0.028, 64)
  a.rim(gold, 0.44, 5.857, 0.028, 64)
  teaPot(a)
  a.build(floor)
  const colors = [coral, 0xffb735, 0x39c5ac, 0xf68596, 0x6998e1, 0xff885b]
  const rides: T.Group[] = [],
    seats: T.Object3D[] = []
  for (let i = 0; i < colors.length; i++) {
    const t = (tau * i) / colors.length
    const cup = teacup(colors[i])
    cup.position.set(4.597 * sin(t), 0.442, 4.597 * cos(t))
    floor.add(cup)
    seats.push(group(cup, 0, 0.965, -0.054))
    rides.push(cup)
  }
  function update(t: number) {
    const angle = (t * tau) / place.cycle
    floor.rotation.y = angle
    for (let i = 0; i < rides.length; i++) {
      const phase = (i * tau) / rides.length
      rides[i].rotation.y = phase + angle * (i % 2 === 0 ? 1 : -3) + 0.35 * sin(3 * angle + phase)
    }
  }
  update(0)
  return { root, seats, update, gate() {}, view }
}
