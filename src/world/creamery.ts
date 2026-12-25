import { brass, bulb, fixture, globe, Kit, led, palette as p, windowGlass } from '../art/kit.ts'
import { logo, menu, typeLabel } from '../art/lettering.ts'
import { mandarin, mascot, scallop } from '../art/mascot.ts'
import type { Triple } from '../core/geometry.ts'
import { cos, pi, sin } from '../core/math.ts'

const flat: Triple = [0, 0, 0]
const front: Triple = [pi / 2, 0, 0]
const across: Triple = [0, 0, pi / 2]
const sides = [-1, 1]

function cone(k: Kit, at: Triple, scale: number, scoop: string) {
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
          const path: Triple[] = []
          for (let j = 0; j < 7; j++) {
            const f = j / 6
            const a = (i * 2 * pi) / count + sign * 2.31 * f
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
          const at: Triple = [0.995 * sin(a) * sin(b), 0.785 * cos(b), 0.838 * cos(a) * sin(b)]
          k.ellipse(at, [0.052, 0.017, 0.018], [p.coral, p.teal, p.orange, p.paper, p.pink][i % 5], [0, a, 0], 7)
        }
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6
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
  k.box([0, 1.84, 0], [width, 3.64, 0.218], p.cream, 0.042, flat, 'wood')
  k.box([0, 0.604, 0.118], [width, 1.178, 0.118], p.teal, 0.012, flat, 'wood')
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
    k.box([x, 1.52, 0.267], [3.272, 0.121, 0.341], p.biscuit, 0.025, flat, 'wood')
    for (const j of [-1, 1]) {
      k.box([x + j * 0.516, 2.265, 0.224], [0.067, 1.52, 0.058], p.cream)
      k.box([x + j * 1.775, 2.437, 0.22], [0.408, 1.554, 0.138], p.teal, 0.033, flat, 'wood')
      for (let m = 0; m < 7; m++) {
        k.box([x + j * 1.775, 1.88 + m * 0.182, 0.317], [0.341, 0.079, 0.067], p.aqua, 0, [0.371, 0, 0])
      }
    }
    k.box([x, 2.553, 0.225], [2.922, 0.079, 0.064], p.cream)
    k.box([x, 1.322, 0.392], [2.751, 0.341, 0.452], p.coral, 0.034, flat, 'wood')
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
  k.local([0, 0, -2.33], [0, pi, 0], () => shopWall(k, 9.6))
  for (const s of sides) k.local([s * 4.742, 0, 0], [0, (s * pi) / 2, 0], () => shopWall(k, 4.642))
  // A second logo faces the boardwalk.
  const sign = logo('Capy Creamery')
  k.box([0, 3.792, 0], [9.73, 0.95, 4.78], p.coral, 0.104, flat, 'wood')
  k.box([0, 3.497, 0], [10.096, 0.205, 5.077], p.cherry, 0.065)
  k.box([0, 4.192, 0], [10.104, 0.14, 5.122], p.cream, 0.034)
  k.box([0, 4.328, 0], [10.182, 0.16, 5.196], p.teal, 0.075)
  // Strips of light trace the roof, the awning, the shelf and the foot of the counter.
  k.box([0, 4.255, 0], [10.2, 0.034, 5.214], led)
  k.box([0, 2.93, 2.62], [9.1, 0.03, 0.05], led)
  k.box([0, 1.85, -1.38], [7.5, 0.024, 0.03], led)
  k.box([0, 0.21, 2.672], [9.42, 0.03, 0.02], led)
  k.label([0, 3.884, -2.419], 4.576, 0.675, sign, [0, pi, 0])
  // Roof mascot and its striped plinth.
  k.cyl([0, 4.518, 0.835], 1.677, 1.741, 0.226, p.coral, undefined, 32)
  k.hoop([0, 4.631, 0.835], 1.677, 0.063, brass, front, 32)
  cone(k, [0, 6.207, 0.835], 1.17, '#ffe0a6')
  for (const s of sides) {
    for (const z of [-2.306, 2.262]) {
      k.box([s * 4.677, 1.877, z], [0.441, 3.742, 0.422], p.coral, 0.052, flat, 'wood')
      k.box([s * 4.677, 0.441, z], [0.518, 0.872, 0.515], p.teal, 0.038)
      k.box([s * 4.677, 0.859, z], [0.592, 0.087, 0.582], brass, 0.02)
    }
    k.cyl([s * 4.683, 4.489, 2.193], 0.253, 0.292, 0.176, p.dark)
    mandarin(k, [s * 4.683, 4.748, 2.193], 0.272)
  }
  // Lanterns on the shop ends, framed menu board and sample cone.
  k.box([0, 0.487, 2.297], [9.372, 0.946, 0.637], p.teal, 0.029, flat, 'wood')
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
    k.box([s * 4.024, 1.943, 2.183], [1.537, 2.852, 0.148], p.cream, 0.064, flat, 'wood')
    k.box([s * 3.932, 1.921, 2.277], [1.25, 1.691, 0.115], p.biscuit, 0.045, flat, 'wood')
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
    k.ellipse([s * 4.648, 2.183, 2.827], [0.143, 0.196, 0.143], globe)
    k.cyl([s * 4.648, 2.36, 2.827], 0.08, 0.193, 0.14, p.dark)
    k.cyl([s * 4.648, 2.359, 2.827], 0.078, 0.136, 0.167, brass)
  }
  bakery(k)
  // Back wall behind the vendor with a shelf of striped syrup canisters.
  k.box([0, 1.545, -1.989], [7.873, 2.431, 0.124], p.mint, 0.015, flat, 'wood')
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 0.597
    k.cyl([x, 2.238, -1.689], 0.213, 0.23, 0.451, [p.coral, p.butter, p.teal, p.pink][i % 4], undefined, 11)
    k.cyl([x, 2.197, -1.689], 0.231, 0.231, 0.166, p.cream, undefined, 11)
    k.cyl([x, 2.503, -1.689], 0.149, 0.252, 0.134, brass, undefined, 11)
  }
  k.box([0, 1.937, -1.704], [7.6, 0.155, 0.672], p.biscuit, 0.031, flat, 'wood')
  k.box([0, 0.593, -1.284], [8.805, 1.187, 1.242], p.teal, 0.038)
  k.box([0, 1.157, -1.264], [8.863, 0.094, 1.265], p.cream, 0.036)
  // A continuous striped valance with a brass rail and an individual bulb
  // beneath each scallop projects beyond the service windows.
  for (let i = -8; i <= 8; i++) {
    const x = 0.581 * i
    const c = i % 2 ? p.cream : p.coral
    k.box([x, 3.233, 2.741], [0.583, 0.073, 1.574], c, 0.017, [0.407, 0, 0], 'cloth')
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
