import * as T from 'three'
import { brass, fixture, led, palette as p } from '../art/kit.ts'
import { pennant, typeLabel } from '../art/lettering.ts'
import { mandarin, scallop } from '../art/mascot.ts'
import type { Triple } from '../core/geometry.ts'
import { cos, pi, sin } from '../core/math.ts'
import { island } from '../lagoon/geography.ts'

const flat: Triple = [0, 0, 0]
const front: Triple = [pi / 2, 0, 0]
const across: Triple = [0, 0, pi / 2]
const sides = [-1, 1]

export const createBench = fixture('Boardwalk bench', (k) => {
  for (const s of sides) {
    const x = s * 0.82
    k.pipe(
      [
        [x, 0.024, 0.297],
        [x, 0.42, 0.19],
        [x, 0.46, -0.216],
        [x, 0.025, -0.316],
      ],
      0.058,
      p.dark,
      10,
    )
    k.pipe(
      [
        [x, 0.42, -0.235],
        [x, 0.56, -0.261],
        [x, 1.09, -0.358],
      ],
      0.052,
      p.dark,
      5,
    )
    k.pipe(
      [
        [x, 0.349, 0.186],
        [x, 0.656, 0.23],
        [x, 0.734, 0.082],
        [x, 0.734, -0.28],
      ],
      0.043,
      p.teal,
      10,
    )
    k.hoop([x, 0.605, -0.084], 0.107, 0.021, brass, [0, pi / 2, 0], 12)
    k.ellipse([x, 1.083, -0.36], [0.065, 0.068, 0.065], brass, undefined, 7)
    for (const z of [-0.316, 0.297]) k.cyl([x, 0.03, z], 0.075, 0.095, 0.06, p.dark, undefined, 8)
    for (const y of [0.714, 0.884, 1.054]) {
      k.cyl([x * 0.89, y, -0.155 - (y - 0.71) * 0.185], 0.021, 0.021, 0.014, brass, [0.17 + pi / 2, 0, 0], 7)
    }
  }
  for (const i of [-1, 0, 1]) {
    const c = i === 0 ? '#dc9154' : '#d38146'
    k.box([0, 0.469, 0.172 * i + 0.04], [2.19, 0.084, 0.164], c, 0.019, flat, 'wood')
    k.box([0, 0.884 + 0.17 * i, -0.228 - 0.03 * i], [2.19, 0.149, 0.071], c, 0.017, [-0.17, 0, 0], 'wood')
  }
  k.box([0, 0.418, 0.262], [2, 0.022, 0.022], led)
})

export const createBin = fixture('Recycling capy', (k) => {
  k.cyl([0, 0.4, 0], 0.342, 0.302, 0.8, p.teal)
  k.cyl([0, 0.067, 0], 0.33, 0.343, 0.13, p.dark)
  for (let i = 0; i < 16; i++) {
    const a = (i * pi) / 8
    k.box([0.317 * sin(a), 0.46, 0.317 * cos(a)], [0.097, 0.619, 0.023], i % 2 ? p.teal : '#139797', 0, [
      0.05 * cos(a),
      a,
      -0.05 * sin(a),
    ])
  }
  k.cyl([0, 0.787, 0], 0.374, 0.375, 0.077, brass)
  k.ellipse([0, 0.814, 0], [0.376, 0.296, 0.376], p.aqua, undefined, 16)
  for (const s of sides) {
    k.ellipse([s * 0.234, 1.042, 0], [0.086, 0.104, 0.066], p.teal, [0, 0, -s * 0.49], 9)
    k.ellipse([s * 0.132, 0.991, 0.274], [0.024, 0.034, 0.023], p.dark, undefined, 7)
  }
  k.box([0, 0.884, 0.331], [0.407, 0.092, 0.092], p.dark, 0.039, [-0.31, 0, 0])
  for (let i = 0; i < 3; i++) {
    k.local([0, 0.49, 0.359], [0, 0, (2 * pi * i) / 3], () => {
      k.box([-0.031, 0.071, 0], [0.136, 0.037, 0.02], p.cream)
      k.cyl([0.067, 0.071, 0], 0, 0.055, 0.084, p.cream, [0, 0, -pi / 2], 4)
    })
  }
})

export const createLamp = fixture('Halo lamp', (k) => {
  k.cyl([0, 0.04, 0], 0.27, 0.29, 0.08, brass, undefined, 24)
  k.cyl([0, 0.13, 0], 0.2, 0.25, 0.12, p.dark, undefined, 24)
  k.cyl([0, 1.98, 0], 0.062, 0.088, 3.62, p.dark, undefined, 14)
  for (const [y, r] of [
    [0.2, 0.15],
    [2.72, 0.09],
    [3.66, 0.085],
  ])
    k.cyl([0, y, 0], r, r, 0.045, brass, undefined, 16)
  // A line of light runs up the post, front and back.
  for (const s of sides) k.box([0, 1.52, s * 0.078], [0.034, 2.1, 0.03], led)
  // The halo shines down from under a wide, thin shade.
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * pi) / 3 + pi / 6
    k.pipe(
      [
        [0, 3.6, 0],
        [0.3 * sin(a), 3.72, 0.3 * cos(a)],
        [0.62 * sin(a), 3.86, 0.62 * cos(a)],
      ],
      0.022,
      brass,
      5,
    )
  }
  k.cyl([0, 3.93, 0], 0.66, 0.74, 0.07, p.dark, undefined, 36)
  k.hoop([0, 3.93, 0], 0.735, 0.024, brass, front, 36)
  k.hoop([0, 3.875, 0], 0.62, 0.052, led, front, 36)
  k.cyl([0, 3.9, 0], 0.17, 0.17, 0.05, led, undefined, 18)
  k.cyl([0, 4, 0], 0.09, 0.2, 0.08, brass, undefined, 16)
  mandarin(k, [0, 4.1, 0], 0.1, 10)
  k.cyl([0.435, 2.889, 0], 0.023, 0.023, 0.936, brass, across, 8)
  const flag = pennant()
  for (const s of sides) k.label([0.494, 2.341, 0.004 * s], 0.633, 1.1, flag, [0, s === 1 ? 0 : pi, 0])
})

export const createSign = fixture('Wayfinder', (k) => {
  k.cyl([0, 0.112, 0], 0.186, 0.26, 0.224, p.dark)
  k.cyl([0, 1.19, 0], 0.083, 0.129, 2.156, p.brown, undefined, 9)
  k.cyl([0, 2.192, 0], 0.155, 0.155, 0.092, brass)
  mandarin(k, [0, 2.333, 0], 0.158)
  const names = ['Sky Wheel', 'Carousel', 'Hot Springs', 'Coaster', '5D Cinema', island.name]
  for (let i = 0; i < names.length; i++) {
    const s = i === 5 ? 1 : i % 2 ? -1 : 1
    const label = typeLabel(names[i])
    const y = 2.035 - 0.365 * i
    const shape = new T.Shape()
      .moveTo(-0.81 * s, -0.174)
      .lineTo(0.829 * s, -0.174)
      .lineTo(1.088 * s, 0)
      .lineTo(0.829 * s, 0.174)
      .lineTo(-0.81 * s, 0.174)
      .closePath()
    k.local([0, y, 0.158], [0, 0, 0.042 * s], () => {
      k.shape(
        shape,
        [0, 0, -0.052],
        0.105,
        [p.teal, p.coral, '#34805e', '#b05b28', '#615599', '#078997'][i],
        0.018,
        'wood',
      )
      k.label([0.025 * s, 0, 0.078], 1.37, 0.254, label)
      for (const side of sides) k.cyl([side * 0.748, 0, 0.077], 0.023, 0.023, 0.027, brass, front, 8)
    })
  }
})

export const createBalloons = fixture('Helium balloons', (k) => {
  k.cyl([0, 0.076, 0], 0.103, 0.133, 0.152, p.teal, undefined, 10)
  k.cyl([0, 0.149, 0], 0.093, 0.104, 0.033, brass, undefined, 10)
  const colors = [p.coral, p.orange, p.aqua, p.pink, p.butter, p.cream]
  for (let i = 0; i < 6; i++) {
    const a = i * pi * 0.8
    const x = i === 5 ? 0.01 : 0.464 * sin(a)
    const z = i === 5 ? 0 : 0.464 * cos(a)
    const y = i === 5 ? 3.555 : 2.587 + i * 0.135
    k.pipe(
      [
        [0, 0.095, 0],
        [0.04, 1.195, -0.02],
        [x * 0.93, y - 0.3, z * 0.93],
      ],
      0.006,
      p.cream,
      5,
    )
    k.local([x, y, z], [z * 0.38, 0, -x * 0.38], () => {
      k.ellipse(flat, [0.284, 0.344, 0.284], colors[i], undefined, 12)
      k.cyl([0, -0.337, 0], 0.018, 0.044, 0.067, colors[i], undefined, 6)
      k.ellipse([-0.116, 0.175, 0.21], [0.029, 0.065, 0.022], p.paper, [-0.54, 0, -0.41], 7)
      if (i % 2 === 0) {
        for (const s of sides) {
          k.ellipse([s * 0.18, 0.237, 0], [0.066, 0.082, 0.061], colors[i], [0, 0, -0.48 * s], 7)
          k.ellipse([s * 0.132, 0.04, 0.245], [0.018, 0.027, 0.016], p.brown, undefined, 6)
        }
        k.ellipse([0, -0.042, 0.273], [0.106, 0.069, 0.034], p.cream, undefined, 8)
        k.ellipse([0, -0.012, 0.304], [0.033, 0.018, 0.013], p.brown, undefined, 6)
      }
    })
  }
})

export const createCart = fixture('Mandarin cart', (k) => {
  // Doubled panels form the underside and outer canopy of the parasol.
  k.cyl([0, 1.81, -0.321], 0.042, 0.072, 2.63, p.brown, undefined, 10)
  const step = (2 * pi) / 12
  for (let i = 0; i < 12; i++) {
    const color = i % 2 ? p.cream : p.coral
    k.wedge([0, 2.842, -0.321], 0.031, 1.53, 0.758, color, step * i, step)
    k.wedge([0, 2.836, -0.321], 0.031, 1.53, 0.758, color, step * (i + 1), -step)
    k.local([0, 2.463, -0.321], [0, (i + 0.5) * step, 0], () => {
      scallop(k, [0, 0.018, 1.458], 0.789, 0.247, color)
      k.pipe(
        [
          [0, 0.758, 0],
          [0.39, 0, 1.47],
        ],
        0.014,
        p.cream,
        2,
      )
      k.ellipse([0.39, -0.023, 1.476], [0.044, 0.058, 0.044], brass, undefined, 6)
    })
  }
  mandarin(k, [0, 3.233, -0.321], 0.121)
  k.box([0, 0.741, 0], [2.2, 0.68, 0.974], p.teal, 0.05, flat, 'wood')
  k.box([0, 0.412, 0], [2.28, 0.102, 1.025], p.dark, 0.014)
  k.box([0, 1.083, 0], [2.36, 0.103, 1.11], p.biscuit, 0.034, flat, 'wood')
  k.pipe(
    [
      [1.071, 0.865, 0.339],
      [1.434, 1, 0.31],
      [1.434, 1, -0.31],
      [1.071, 0.865, -0.339],
    ],
    0.045,
    p.dark,
    10,
  )
  for (const x of [-0.824, 0.824]) {
    for (const z of [-0.538, 0.538]) {
      k.hoop([x, 0.371, z], 0.331, 0.044, p.dark, flat, 18)
      k.hoop([x, 0.371, z], 0.287, 0.019, p.cream, flat, 18)
      for (let i = 0; i < 5; i++) k.box([x, 0.371, z], [0.021, 0.594, 0.026], p.biscuit, 0, [0, 0, (i * pi) / 5])
      k.cyl([x, 0.371, z], 0.08, 0.08, 0.115, brass, front, 9)
    }
    k.box([x, 0.888, 0.492], [0.038, 0.324, 0.019], brass)
  }
  k.label([0, 0.766, 0.5], 1.38, 0.271, typeLabel('Fresh Citrus'))
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.701
    k.box([x, 1.188, 0.067], [0.623, 0.108, 0.619], p.toast, 0.022, flat, 'wood')
    for (const s of sides) k.box([x, 1.256, 0.067 + s * 0.304], [0.65, 0.177, 0.037], p.biscuit, 0, flat, 'wood')
    for (let j = 0; j < 5; j++) {
      const a = j * pi * 0.5
      const at: Triple = [
        x + (j === 4 ? 0 : 0.176 * sin(a)),
        j === 4 ? 1.509 : 1.338,
        0.067 + (j === 4 ? 0 : 0.173 * cos(a)),
      ]
      if (i === 0 || j === 4) mandarin(k, at, 0.122, 7)
      else k.ellipse(at, [0.127, 0.122, 0.123], i === 1 ? p.butter : p.orange, undefined, 8)
    }
  }
})
