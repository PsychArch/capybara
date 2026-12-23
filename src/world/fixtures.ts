import { island } from '../lagoon/lagoon.ts'
import * as T from 'three'
import { Kit, type Point, fixture, palette as p, brass, bulb, windowGlass } from '../art/kit.ts'
import { logo, typeLabel, menu, pennant } from '../art/lettering.ts'

const { PI, sin, cos } = Math
const flat: Point = [0, 0, 0]
const front: Point = [PI / 2, 0, 0]
const across: Point = [0, 0, PI / 2]
const sides = [-1, 1]

function mandarin(k: Kit, at: Point, r: number, detail = 10) {
  k.local(
    at,
    flat,
    () => {
      k.ellipse(flat, [1, 0.87, 1], p.orange, undefined, detail)
      k.ellipse([0.38, 0.99, 0], [0.62, 0.15, 0.31], p.leaf, [0, -0.2, 0.45], detail)
      k.cyl([0, 0.88, 0], 0.074, 0.098, 0.34, p.brown, undefined, 6)
    },
    r,
  )
}

function scallop(k: Kit, at: Point, width: number, drop: number, color: string) {
  const half = width * 0.5
  const hem = new T.Shape()
    .moveTo(-half, 0)
    .lineTo(half, 0)
    .lineTo(half, -drop * 0.48)
    .bezierCurveTo(half * 0.95, -drop * 1.19, -half * 0.95, -drop * 1.19, -half, -drop * 0.48)
    .closePath()
  k.shape(hem, at, 0.047, color, 0.004, 'twill')
}

// The same round-faced emblem appears in porcelain, painted timber and gelato.
function mascot(k: Kit, at: Point, scale: number, color = p.biscuit, detail = 20) {
  const detailPart = Math.max(8, Math.round(detail * 0.56))
  k.local(
    at,
    flat,
    () => {
      k.ellipse(flat, [0.99, 0.78, 0.83], color, undefined, detail)
      k.ellipse([0, -0.12, 0.72], [0.53, 0.37, 0.27], p.toast, undefined, detail)
      k.ellipse([0, 0.017, 0.99], [0.159, 0.083, 0.065], p.cocoa, undefined, detailPart)
      k.pipe(
        [
          [0, -0.02, 1],
          [0, -0.135, 0.994],
        ],
        0.015,
        p.brown,
        2,
      )
      for (const s of sides) {
        k.ellipse([s * 0.66, 0.55, 0.03], [0.222, 0.242, 0.16], color, [0, 0, s * -0.5], detailPart)
        k.ellipse([s * 0.685, 0.594, 0.142], [0.127, 0.136, 0.055], p.brown, undefined, detailPart)
        k.ellipse([s * 0.519, 0.125, 0.7], [0.067, 0.083, 0.052], p.cocoa, undefined, detailPart)
        k.ellipse([s * 0.532, 0.164, 0.735], [0.019, 0.021, 0.017], p.paper, undefined, 6)
        k.ellipse([s * 0.65, -0.047, 0.62], [0.105, 0.062, 0.037], '#ea8362', [0, s * 0.59, 0], detailPart)
        k.pipe(
          [
            [0, -0.124, 0.994],
            [s * 0.079, -0.172, 0.99],
            [s * 0.148, -0.129, 0.98],
          ],
          0.018,
          p.brown,
          5,
        )
      }
      mandarin(k, [-0.08, 0.92, 0.04], 0.248, detailPart)
    },
    scale,
  )
}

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
    k.hoop([x, 0.605, -0.084], 0.107, 0.021, brass, [0, PI / 2, 0], 12)
    k.ellipse([x, 1.083, -0.36], [0.065, 0.068, 0.065], brass, undefined, 7)
    for (const z of [-0.316, 0.297]) k.cyl([x, 0.03, z], 0.075, 0.095, 0.06, p.dark, undefined, 8)
    for (const y of [0.714, 0.884, 1.054]) {
      k.cyl([x * 0.89, y, -0.155 - (y - 0.71) * 0.185], 0.021, 0.021, 0.014, brass, [0.17 + PI / 2, 0, 0], 7)
    }
  }
  for (const i of [-1, 0, 1]) {
    const c = i === 0 ? '#dc9154' : '#d38146'
    k.box([0, 0.469, 0.172 * i + 0.04], [2.19, 0.084, 0.164], c, 0.019, flat, 'grain')
    k.box([0, 0.884 + 0.17 * i, -0.228 - 0.03 * i], [2.19, 0.149, 0.071], c, 0.017, [-0.17, 0, 0], 'grain')
  }
})

export const createBin = fixture('Recycling capy', (k) => {
  k.cyl([0, 0.4, 0], 0.342, 0.302, 0.8, p.teal)
  k.cyl([0, 0.067, 0], 0.33, 0.343, 0.13, p.dark)
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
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
    k.local([0, 0.49, 0.359], [0, 0, (2 * PI * i) / 3], () => {
      k.box([-0.031, 0.071, 0], [0.136, 0.037, 0.02], p.cream)
      k.cyl([0.067, 0.071, 0], 0, 0.055, 0.084, p.cream, [0, 0, -PI / 2], 4)
    })
  }
})

export const createLamp = fixture('Festival lamp', (k) => {
  k.cyl([0, 0.098, 0], 0.214, 0.26, 0.196, p.dark)
  k.cyl([0, 0.44, 0], 0.121, 0.179, 0.56, p.teal)
  k.cyl([0, 2.23, 0], 0.062, 0.101, 3.096, p.dark)
  for (const [y, r] of [
    [0.24, 0.198],
    [0.692, 0.16],
    [0.804, 0.111],
    [2.87, 0.096],
    [3.525, 0.097],
    [3.76, 0.104],
  ]) {
    k.cyl([0, y, 0], r, r, 0.06, brass, undefined, 10)
  }
  k.ellipse([0, 3.87, 0], [0.077, 0.111, 0.077], brass, undefined, 9)
  for (const s of sides) {
    const x = s * 0.642
    k.pipe(
      [
        [0, 3, 0],
        [0.39 * s, 3.13, 0],
        [x, 3.34, 0],
        [x, 3.62, 0],
      ],
      0.039,
      p.dark,
      8,
    )
    k.pipe(
      [
        [0, 3.5, 0],
        [0.232 * s, 3.26, 0],
        [s * 0.383, 3.163, 0],
      ],
      0.029,
      brass,
      6,
    )
    k.cyl([x, 3.53, 0], 0.164, 0.083, 0.135, p.teal, undefined, 12)
    k.cyl([x, 3.608, 0], 0.152, 0.17, 0.036, brass, undefined, 12)
    k.ellipse([x, 3.761, 0], [0.205, 0.239, 0.205], bulb, undefined, 12)
    k.cyl([x, 3.967, 0], 0.064, 0.172, 0.086, p.teal, undefined, 12)
    k.ellipse([x, 4.036, 0], [0.044, 0.065, 0.044], brass, undefined, 7)
  }
  k.cyl([0.435, 2.889, 0], 0.023, 0.023, 0.936, brass, across, 8)
  const flag = pennant()
  for (const s of sides) k.label([0.494, 2.341, 0.004 * s], 0.633, 1.1, flag, [0, s === 1 ? 0 : PI, 0])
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
        'grain',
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
    const a = i * PI * 0.8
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
  const step = (2 * PI) / 12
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
  k.box([0, 0.741, 0], [2.2, 0.68, 0.974], p.teal, 0.05, flat, 'grain')
  k.box([0, 0.412, 0], [2.28, 0.102, 1.025], p.dark, 0.014)
  k.box([0, 1.083, 0], [2.36, 0.103, 1.11], p.biscuit, 0.034, flat, 'grain')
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
      for (let i = 0; i < 5; i++) k.box([x, 0.371, z], [0.021, 0.594, 0.026], p.biscuit, 0, [0, 0, (i * PI) / 5])
      k.cyl([x, 0.371, z], 0.08, 0.08, 0.115, brass, front, 9)
    }
    k.box([x, 0.888, 0.492], [0.038, 0.324, 0.019], brass)
  }
  k.label([0, 0.766, 0.5], 1.38, 0.271, typeLabel('Fresh Citrus'))
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.701
    k.box([x, 1.188, 0.067], [0.623, 0.108, 0.619], p.toast, 0.022, flat, 'grain')
    for (const s of sides) k.box([x, 1.256, 0.067 + s * 0.304], [0.65, 0.177, 0.037], p.biscuit, 0, flat, 'grain')
    for (let j = 0; j < 5; j++) {
      const a = j * PI * 0.5
      const at: Point = [
        x + (j === 4 ? 0 : 0.176 * sin(a)),
        j === 4 ? 1.509 : 1.338,
        0.067 + (j === 4 ? 0 : 0.173 * cos(a)),
      ]
      if (i === 0 || j === 4) mandarin(k, at, 0.122, 7)
      else k.ellipse(at, [0.127, 0.122, 0.123], i === 1 ? p.butter : p.orange, undefined, 8)
    }
  }
})

function archPanel(width: number, bottom: number, crown: number, slope: number) {
  return new T.Shape()
    .moveTo(-width, bottom)
    .quadraticCurveTo(0, bottom + slope * 0.72, width, bottom)
    .lineTo(width, crown - slope - 0.28)
    .quadraticCurveTo(width, crown - slope, width - 0.27, crown - slope + 0.067)
    .quadraticCurveTo(0, crown + slope * 0.84, -width + 0.27, crown - slope + 0.067)
    .quadraticCurveTo(-width, crown - slope, -width, crown - slope - 0.28)
    .closePath()
}

export const createArch = fixture('Mandarin gate', (k) => {
  const name = logo('Capybara')
  const subtitle = typeLabel('A M U S E M E N T   P A R K')
  // Fluted porcelain pillars, stepped plinths and mandarin finials.
  for (const s of sides) {
    const x = 7 * s
    for (const [y, w, h, color] of [
      [0.166, 1.91, 0.332, p.dark],
      [0.366, 1.744, 0.122, p.butter],
      [0.981, 1.599, 1.122, p.teal],
      [1.51, 1.724, 0.146, p.dark],
      [1.629, 1.846, 0.115, p.cream],
    ] as const)
      k.box([x, y, 0], [w, h, w], color, 0.047)
    k.cyl([x, 3.971, 0], 0.582, 0.698, 4.621, p.cream, undefined, 24)
    for (let i = 0; i < 12; i++) {
      k.local([x, 3.997, 0], [0, (PI * i) / 6, 0], () => {
        k.cyl([0, 0, 0.607], 0.041, 0.138, 4.44, p.butter, undefined, 8)
      })
    }
    for (const [y, r, h, color] of [
      [1.757, 0.778, 0.166, p.coral],
      [1.913, 0.761, 0.146, brass],
      [5.325, 0.702, 0.147, brass],
      [5.479, 0.774, 0.199, p.coral],
      [5.636, 0.833, 0.124, p.cream],
      [6.49, 0.781, 1.598, p.teal],
      [7.213, 0.905, 0.232, p.dark],
      [7.362, 0.946, 0.089, brass],
      [7.534, 0.845, 0.238, p.coral],
    ] as const)
      k.cyl([x, y, 0], r, r, h, color, undefined, 20)
    k.ellipse([x, 7.628, 0], [0.844, 0.273, 0.844], p.coral, undefined, 18)
    mandarin(k, [x, 8.163, 0], 0.484, 16)
    for (const dir of sides) {
      k.local([x, 6.478, dir * 0.767], [0, dir > 0 ? 0 : PI, 0], () => {
        k.cyl(flat, 0.61, 0.61, 0.16, brass, front, 28)
        k.cyl([0, 0, 0.09], 0.532, 0.532, 0.04, p.coral, front, 28)
        mascot(k, [0, -0.06, 0.114], 0.407, p.cream, 12)
      })
      k.local([x, 1.002, dir * 0.811], [0, dir > 0 ? 0 : PI, 0], () => {
        k.box(flat, [0.622, 0.622, 0.02], brass, 0.01, [0, 0, PI / 4])
        k.box([0, 0, 0.03], [0.521, 0.521, 0.036], p.dark, 0.01, [0, 0, PI / 4])
        mandarin(k, [0, -0.019, 0.05], 0.205)
      })
    }
    // Brackets curled into the underside of the lintel.
    k.pipe(
      [
        [6.492 * s, 4.007, 0],
        [5.813 * s, 4.949, 0],
        [4.131 * s, 5.912, 0],
      ],
      0.131,
      p.teal,
      15,
    )
    k.hoop([5.957 * s, 5.279, 0], 0.321, 0.074, brass, undefined, 18)
  }
  k.shape(archPanel(6.776, 5.568, 8.549, 1.11), [0, 0, -0.306], 0.612, p.dark, 0.081)
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.659
    const y = 5.592 + 0.399 * (1 - (x / 6.75) ** 2)
    k.ellipse([x, y, 0], [0.339, 0.298, 0.257], i % 2 ? p.cream : p.coral)
  }
  mascot(k, [0, 8.719, 0], 1.002, p.biscuit, 26)
  for (const dir of sides) {
    k.local(flat, [0, dir === 1 ? 0 : PI, 0], () => {
      k.shape(archPanel(6.646, 5.672, 8.456, 1.11), [0, 0, 0.387], 0.081, brass, 0.035)
      k.shape(archPanel(6.553, 5.769, 8.364, 1.11), [0, 0, 0.491], 0.045, p.teal, 0.029)
      k.label([0, 7.061, 0.59], 9.578, 1.994, name)
      k.box([0, 5.826, 0.633], [6.724, 0.676, 0.168], p.dark, 0.077)
      k.label([0, 5.826, 0.724], 6.232, 0.528, subtitle)
      for (let i = -16; i <= 16; i++) {
        if (!i) continue
        const x = i * 0.374
        const y = 8.218 - 1.047 * (x / 6.41) ** 2
        k.ellipse([x, y, 0.572], [0.067, 0.067, 0.073], bulb, flat, 7)
      }
      for (const s of sides) {
        for (let i = 0; i < 3; i++) {
          const size = [0.288, 0.147, 0.103][i]
          const x = [5.246, 4.793, 5.635][i] * s
          const y = [6.667, 7.011, 6.263][i]
          k.box([x, y, 0.618], [size, size, 0.069], i ? p.cream : p.butter, 0.031, [0, 0, PI / 4])
        }
        k.ellipse([s * 0.693, 8.412, 0.577], [0.246, 0.154, 0.232], p.biscuit, flat, 14)
      }
    })
  }
})

function cone(k: Kit, at: Point, scale: number, scoop: string) {
  // Waffle ridges wrap around the taper instead of crossing through the cone.
  const count = scale > 0.9 ? 13 : 7
  k.local(
    at,
    flat,
    () => {
      k.cyl([0, -0.944, 0], 0.733, 0.068, 1.391, p.biscuit, undefined, 24)
      k.hoop([0, -0.278, 0], 0.726, 0.045, p.toast, front, 20)
      for (let i = 0; i < count; i++) {
        for (const sign of sides) {
          const path: Point[] = []
          for (let j = 0; j < 7; j++) {
            const f = j / 6
            const a = (i * 2 * PI) / count + sign * 2.31 * f
            const r = 0.131 + 0.591 * f
            path.push([sin(a) * r, -1.49 + f * 1.205, cos(a) * r])
          }
          k.pipe(path, 0.018, '#ce843f', 7)
        }
      }
      mascot(k, flat, 1, scoop, scale > 0.9 ? 32 : 12)
      if (scale > 0.9) {
        // Candy sprinkles follow the crown of the scoop.
        for (let i = 0; i < 29; i++) {
          const a = i * 2.4
          const b = 0.36 + 0.161 * (i % 4)
          const at: Point = [0.995 * sin(a) * sin(b), 0.785 * cos(b), 0.838 * cos(a) * sin(b)]
          k.ellipse(at, [0.052, 0.017, 0.018], [p.coral, p.teal, p.orange, p.paper, p.pink][i % 5], [0, a, 0], 7)
        }
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6
        k.ellipse([0.722 * sin(a), -0.349, 0.658 * cos(a)], [0.211, 0.203, 0.201], scoop, flat, 8)
      }
    },
    scale,
  )
}

function bakery(k: Kit) {
  const fillings = [p.pink, p.cream, p.mint, '#f7a052']
  // Tubs and the pastry display share a curved glass counter with brass ribs.
  for (const s of sides) {
    const x = s * 2.143
    k.box([x, 1.056, 2.376], [2.243, 0.07, 0.679], p.cream, 0.025)
    k.box([x, 1.308, 2.694], [2.211, 0.439, 0.025], windowGlass, 0, [-0.097, 0, 0])
    k.box([x, 1.53, 2.385], [2.215, 0.026, 0.601], windowGlass)
    k.box([x, 1.53, 2.685], [2.239, 0.037, 0.043], brass)
    for (const u of sides) {
      const edge = x + u * 1.091
      k.box([edge, 1.302, 2.383], [0.025, 0.429, 0.578], windowGlass)
      k.pipe(
        [
          [edge, 1.102, 2.699],
          [edge, 1.474, 2.676],
          [edge, 1.534, 2.601],
          [edge, 1.536, 2.126],
        ],
        0.02,
        brass,
        7,
      )
    }
    for (let i = 0; i < 4; i++) {
      const u = x - 0.789 + 0.526 * i
      if (s === -1) {
        k.box([u, 1.172, 2.393], [0.51, 0.16, 0.482], '#b6c8c0', 0.04)
        k.box([u, 1.261, 2.393], [0.452, 0.086, 0.425], fillings[i], 0.035)
        for (let j = 0; j < 3; j++) {
          k.ellipse([u + 0.118 * (j - 1), 1.295, 2.393], [0.092, 0.077, 0.176], fillings[i], [0, 0.07, 0], 9)
        }
      } else {
        for (const j of [-1, 1]) {
          const y = j === 1 ? 1.162 : 1.299
          const z = 2.395 + j * 0.115
          if (j === -1) k.cyl([u, 1.165, z], 0.117, 0.15, 0.148, p.coral, undefined, 8)
          k.hoop([u, y, z], 0.118, 0.07, p.toast, front, 13)
          k.hoop([u, y + 0.031, z], 0.12, 0.062, fillings[(i + j + 1) % 4], front, 13)
          for (let a = 0; a < 6; a++) {
            k.box(
              [u + 0.115 * sin(a), y + 0.093, z + 0.114 * cos(a)],
              [0.014, 0.01, 0.046],
              [p.cherry, p.paper, p.teal][a % 3],
              0,
              [0, i + a, 0],
            )
          }
        }
      }
    }
  }
  // Porcelain tasting spoons and a brass hotel bell on the counter.
  k.cyl([0.718, 1.146, 2.28], 0.106, 0.077, 0.25, p.coral)
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.204
    k.cyl([0.72 + a * 0.167, 1.331, 2.28], 0.013, 0.013, 0.301, p.cream, [0, 0, -a], 6)
    k.ellipse([0.72 + a * 0.327, 1.48, 2.28], [0.035, 0.063, 0.016], p.cream, [0, 0, -a], 7)
  }
  k.cyl([-0.644, 1.058, 2.458], 0.148, 0.157, 0.061, p.brown)
  k.ellipse([-0.644, 1.105, 2.458], [0.137, 0.106, 0.137], brass)
  k.cyl([-0.644, 1.224, 2.458], 0.036, 0.021, 0.045, p.dark)
}

function shopWall(k: Kit, width: number) {
  k.box([0, 1.84, 0], [width, 3.64, 0.218], p.cream, 0.042, flat, 'grain')
  k.box([0, 0.604, 0.118], [width, 1.178, 0.118], p.teal, 0.012, flat, 'grain')
  k.box([0, 1.179, 0.162], [width, 0.099, 0.177], p.aqua, 0.012)
  k.box([0, 0.135, 0.183], [width, 0.266, 0.122], p.dark, 0.012)
  const panels = Math.round(width / 0.361)
  for (let i = 1; i < panels; i++) {
    k.box([width * (i / panels - 0.5), 0.686, 0.183], [0.036, 0.872, 0.021], p.dark)
  }
  for (let i = 0; i < (width < 6 ? 1 : 2); i++) {
    const x = width < 6 ? 0 : (i - 0.5) * 4.45
    k.box([x, 2.287, 0.133], [3.094, 1.701, 0.093], p.coral, 0.046)
    k.box([x, 2.284, 0.172], [2.923, 1.52, 0.069], p.dark, 0.021)
    k.box([x, 1.52, 0.267], [3.272, 0.121, 0.341], p.biscuit, 0.025, flat, 'grain')
    for (const j of [-1, 1]) {
      k.box([x + j * 0.516, 2.265, 0.224], [0.067, 1.52, 0.058], p.cream)
      k.box([x + j * 1.775, 2.437, 0.22], [0.408, 1.554, 0.138], p.teal, 0.033, flat, 'grain')
      for (let m = 0; m < 7; m++) {
        k.box([x + j * 1.775, 1.88 + m * 0.182, 0.317], [0.341, 0.079, 0.067], p.aqua, 0, [0.371, 0, 0])
      }
    }
    k.box([x, 2.553, 0.225], [2.922, 0.079, 0.064], p.cream)
    k.box([x, 1.322, 0.392], [2.751, 0.341, 0.452], p.coral, 0.034, flat, 'grain')
    for (let m = 0; m < 9; m++) {
      const u = x + 0.302 * (m - 4)
      const y = 1.603 + 0.088 * cos(3.74 * m)
      k.ellipse([u, 1.52, 0.396], [0.234, 0.132, 0.213], m % 2 ? p.leaf : p.green, flat, 8)
      k.ellipse([u, y, 0.527], [0.097, 0.086, 0.094], [p.butter, p.cream, p.pink][m % 3], flat, 8)
    }
  }
}

export const createCreamery = fixture('Capy Creamery', (k) => {
  k.box([0, 0.038, 0], [9.822, 0.08, 4.915], p.brown, 0.022)
  k.local([0, 0, -2.33], [0, PI, 0], () => shopWall(k, 9.6))
  for (const s of sides) k.local([s * 4.742, 0, 0], [0, (s * PI) / 2, 0], () => shopWall(k, 4.642))
  // A second logo faces the boardwalk.
  const sign = logo('Capy Creamery')
  k.box([0, 3.792, 0], [9.73, 0.95, 4.78], p.coral, 0.104, flat, 'grain')
  k.box([0, 3.497, 0], [10.096, 0.205, 5.077], p.cherry, 0.065)
  k.box([0, 4.192, 0], [10.104, 0.14, 5.122], p.cream, 0.034)
  k.box([0, 4.328, 0], [10.182, 0.16, 5.196], p.teal, 0.075)
  k.label([0, 3.884, -2.419], 4.576, 0.675, sign, [0, PI, 0])
  // Roof mascot and its striped plinth.
  k.cyl([0, 4.518, 0.835], 1.677, 1.741, 0.226, p.coral, undefined, 32)
  k.hoop([0, 4.631, 0.835], 1.677, 0.063, brass, front, 32)
  cone(k, [0, 6.207, 0.835], 1.17, '#ffe0a6')
  for (const s of sides) {
    for (const z of [-2.306, 2.262]) {
      k.box([s * 4.677, 1.877, z], [0.441, 3.742, 0.422], p.coral, 0.052, flat, 'grain')
      k.box([s * 4.677, 0.441, z], [0.518, 0.872, 0.515], p.teal, 0.038)
      k.box([s * 4.677, 0.859, z], [0.592, 0.087, 0.582], brass, 0.02)
    }
    k.cyl([s * 4.683, 4.489, 2.193], 0.253, 0.292, 0.176, p.dark)
    mandarin(k, [s * 4.683, 4.748, 2.193], 0.272)
  }
  // Lanterns on the shop ends, framed menu board and sample cone.
  k.box([0, 0.487, 2.297], [9.372, 0.946, 0.637], p.teal, 0.029, flat, 'grain')
  for (let i = -12; i <= 12; i++) {
    k.box([i * 0.352, 0.503, 2.624], [0.04, 0.797, 0.042], p.aqua)
  }
  k.box([0, 0.103, 2.322], [9.469, 0.196, 0.684], p.dark, 0.02)
  k.box([0, 0.925, 2.32], [9.569, 0.094, 0.737], brass, 0.027)
  k.box([0, 0.982, 2.287], [9.647, 0.096, 0.874], p.cream, 0.036)
  k.cyl([0, 0.553, 2.657], 0.311, 0.311, 0.071, brass, front, 24)
  k.cyl([0, 0.553, 2.701], 0.269, 0.269, 0.052, p.dark, front, 24)
  mandarin(k, [0, 0.532, 2.73], 0.167)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const length = 1.436 - i * 0.292
      k.box([s * (0.367 + length * 0.5), 0.652 - i * 0.091, 2.668], [length, 0.027, 0.025], brass)
      k.ellipse([s * (0.383 + length), 0.652 - i * 0.091, 2.668], [0.049, 0.034, 0.025], brass, flat, 7)
    }
  }
  const board = menu()
  for (const s of sides) {
    k.box([s * 4.024, 1.943, 2.183], [1.537, 2.852, 0.148], p.cream, 0.064, flat, 'grain')
    k.box([s * 3.932, 1.921, 2.277], [1.25, 1.691, 0.115], p.biscuit, 0.045, flat, 'grain')
    if (s === -1) k.label([s * 3.932, 1.921, 2.339], 1.159, 1.608, board)
    else {
      k.box([3.932, 1.921, 2.341], [1.156, 1.604, 0.042], p.mint, 0.017)
      k.local([3.932, 2.164, 2.449], [0, 0, -0.19], () => cone(k, flat, 0.437, p.pink))
      k.label([3.932, 1.294, 2.416], 1.093, 0.188, typeLabel('Berry Bliss', p.brown))
    }
    k.cyl([s * 3.277, 1.913, 2.153], 0.071, 0.094, 2.9, brass)
    k.pipe(
      [
        [s * 4.609, 2.708, 2.402],
        [s * 4.652, 2.576, 2.816],
        [s * 4.648, 2.333, 2.827],
      ],
      0.036,
      p.dark,
      9,
    )
    k.ellipse([s * 4.648, 2.183, 2.827], [0.143, 0.196, 0.143], bulb)
    k.cyl([s * 4.648, 2.36, 2.827], 0.08, 0.193, 0.14, p.dark)
    k.cyl([s * 4.648, 2.359, 2.827], 0.078, 0.136, 0.167, brass)
  }
  bakery(k)
  // Back wall behind the vendor with a shelf of striped syrup canisters.
  k.box([0, 1.545, -1.989], [7.873, 2.431, 0.124], p.mint, 0.015, flat, 'grain')
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 0.597
    k.cyl([x, 2.238, -1.689], 0.213, 0.23, 0.451, [p.coral, p.butter, p.teal, p.pink][i % 4], undefined, 11)
    k.cyl([x, 2.197, -1.689], 0.231, 0.231, 0.166, p.cream, undefined, 11)
    k.cyl([x, 2.503, -1.689], 0.149, 0.252, 0.134, brass, undefined, 11)
  }
  k.box([0, 1.937, -1.704], [7.6, 0.155, 0.672], p.biscuit, 0.031, flat, 'grain')
  k.box([0, 0.593, -1.284], [8.805, 1.187, 1.242], p.teal, 0.038)
  k.box([0, 1.157, -1.264], [8.863, 0.094, 1.265], p.cream, 0.036)
  // A continuous striped valance with a brass rail and an individual bulb
  // beneath each scallop projects beyond the service windows.
  for (let i = -8; i <= 8; i++) {
    const x = 0.581 * i
    const c = i % 2 ? p.cream : p.coral
    k.box([x, 3.233, 2.741], [0.583, 0.073, 1.574], c, 0.017, [0.407, 0, 0], 'twill')
    scallop(k, [x, 2.946, 3.419], 0.573, 0.363, c)
    k.cyl([x, 2.692, 3.339], 0.042, 0.037, 0.204, p.brown, undefined, 7)
    k.ellipse([x, 2.564, 3.339], [0.056, 0.077, 0.057], bulb, undefined, 8)
  }
  k.cyl([0, 2.842, 3.341], 0.054, 0.054, 9.964, brass, across)
  k.box([0, 4.188, 2.59], [8.391, 1.424, 0.192], p.cherry, 0.093)
  k.box([0, 4.233, 2.671], [8.265, 1.372, 0.159], p.butter, 0.071)
  k.box([0, 4.233, 2.741], [8.14, 1.241, 0.144], p.coral, 0.067)
  k.label([0, 4.229, 2.832], 7.603, 1.234, sign)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      k.ellipse([s * 3.953, 3.869 + 0.247 * i, 2.842], [0.064, 0.065, 0.044], bulb, undefined, 8)
    }
  }
})
