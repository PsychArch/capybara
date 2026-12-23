import * as T from 'three'
import { Art } from '../../art/art.ts'
import { capy, citrus, deck, rail, step } from '../../art/motifs.ts'
import { brass, coral, cream, gold, lamp, leaf, mint, pine, teal } from '../../art/palette.ts'
import type { Triple } from '../../core/geometry.ts'
import { cos, pi, sin, tau } from '../../core/math.ts'
import { carousel as place } from '../places.ts'
import { group, type RideModel } from './model.ts'

const view = { distance: 4.25, height: 1.61 }
function canopy(a: Art) {
  const count = 24,
    span = tau / count
  const polar = (t: number, r: number, y: number): Triple => [sin(t) * r, y, cos(t) * r]
  for (let i = 0; i < count; i++) {
    const t = i * span,
      c = i % 2 ? cream : coral
    // Each fabric gore has a shallow bow between its raised seams.
    const fabric = (u: number, v: number): Triple => {
      const r = 7.24 - 6.77 * v
      const y = 5.21 + 2.11 * v + 1.57 * v * v + 0.126 * sin(u * pi) * sin(v * pi)
      return polar(t + u * span, r, y)
    }
    a.surface(c, 6, 8, fabric)
    a.surface(
      i % 2 ? cream : 0xffc885,
      3,
      5,
      (u, v) => {
        const p = fabric(u, v)
        p[1] -= 0.055
        return p
      },
      true,
    )
    a.pipe(gold, [fabric(0, 0), fabric(0, 0.25), fabric(0, 0.5), fabric(0, 0.75), fabric(0, 1)], 0.031, 9, 5)
    a.rod(teal, polar(t, 1.46, 4.826), polar(t, 7.14, 4.86), 0.089)
    a.rod(gold, polar(t, 1.46, 4.717), polar(t, 7.14, 4.76), 0.023)
    // Valance and piping below the cornice.
    const hem = (u: number) => 4.56 - 0.38 * sin(pi * u)
    const ruffle = (u: number, v: number) => polar(t + span * u, 7.208 + 0.068 * (1 - v), hem(u) * (1 - v) + v * 4.89)
    a.surface(i % 2 ? teal : pine, 9, 1, ruffle)
    a.surface(cream, 9, 1, ruffle, true)
    for (let j = 0; j < 8; j++) a.rod(gold, ruffle(j / 8, 0), ruffle((j + 1) / 8, 0), 0.052, 5)
    a.ell(lamp, ...ruffle(0, 0), 0.087, 0.104, 0.087, 7)
    a.frame(...polar(t + span * 0.5, 7.257, 4.59), t + span * 0.5, () => {
      a.block(gold, 0, 0, 0, 0.353, 0.353, 0.069, pi / 4)
      a.block(i % 2 ? coral : mint, 0, 0, 0.049, 0.237, 0.237, 0.042, pi / 4)
      a.ell(lamp, 0, 0, 0.093, 0.074, 0.074, 0.047, 7)
    })
    for (let j = 0; j < 3; j++) a.ell(lamp, ...polar(t + (j * span) / 3, 7.284, 5.029), 0.071, 0.073, 0.071, 6)
    // Delicate pendants hanging between ribs.
    for (let j = 1; j <= 3; j++) a.ell(lamp, ...polar(t, j * 1.38 + 1.44, 4.728), 0.064, 0.067, 0.064, 6)
  }
  a.disc(coral, 5.021, 7.247, 0.319, 7.247, 96)
  a.rim(gold, 5.191, 7.246, 0.093, 96)
  a.rim(gold, 4.864, 7.242, 0.083, 96)
  a.rim(teal, 4.856, 5.83, 0.095, 72)
  a.rim(cream, 4.856, 3.24, 0.074, 48)
  a.lathe(
    teal,
    [
      [0.68, 8.595],
      [0.74, 8.806],
      [0.455, 9.035],
      [0.31, 9.323],
      [0, 9.42],
    ],
    28,
  )
  a.rim(gold, 8.859, 0.724, 0.066, 32)
  a.rim(gold, 9.182, 0.39, 0.042, 24)
  a.rod(gold, [0, 9.134, 0], [0, 11.26, 0], 0.063, 9)
  a.ell(gold, 0, 11.27, 0, 0.152, 0.153, 0.152, 11)
  // Curved swallowtail pennant, visible on either side.
  const flag = (u: number, v: number): Triple => {
    const x = u * (2.24 - 0.52 * (1 - Math.abs(v * 2 - 1)))
    return [x, 9.87 + v * 1.17 - 0.27 * x + 0.114 * sin(4 * x), 0.17 * sin(4 * x)]
  }
  for (const reverse of [true, false]) a.surface(coral, 18, 8, flag, reverse)
  a.frame(0, 8.999, 0, 0, () => citrus(a), 0.88)
}

function drum(a: Art) {
  a.disc(pine, 2.68, 1.506, 4.5, 1.506, 24)
  for (const s of [-1, 1]) {
    a.rim(gold, 2.68 + 1.98 * s, 1.642, 0.095, 48)
    a.rim(teal, 2.68 + 1.82 * s, 1.58, 0.112, 48)
    a.rim(gold, 2.68 + 1.658 * s, 1.542, 0.051, 48)
  }
  for (let i = 0; i < 8; i++) {
    const t = (i * tau) / 8
    a.frame(sin(t) * 1.48, 2.62, cos(t) * 1.48, t, () => {
      a.block(teal, 0, 0, 0.041, 1.16, 3.128, 0.149)
      a.block(mint, 0, 0, 0.121, 0.934, 2.8, 0.017)
      a.ell(cream, 0, 0, 0.145, 0.45, 1.278, 0.039, 12)
      a.ell(0x8ecac4, 0, 0, 0.167, 0.416, 1.19, 0.037, 12)
      for (const s of [-1, 1]) {
        a.rod(gold, [s * 0.52, -1.56, 0.132], [s * 0.52, 1.67, 0.132], 0.042)
        a.block(cream, 0, s * 1.34, 0.146, 0.156, 0.156, 0.027, pi / 4)
        a.ell(lamp, 0, s * 0.876, 0.196, 0.074, 0.089, 0.044, 6)
      }
      a.frame(0, -0.093, 0.315, 0, () => capy(a, i % 2 ? 0xf5b166 : 0xcf8551, i % 2 === 0), 0.598)
      a.frame(0, 0.191, 0.295, 0, () => citrus(a), 0.436)
    })
  }
}

function mount(fur: number, accent: number) {
  const root = new T.Group(),
    a = new Art()
  // Floating lily pad and a carved wooden capybara.
  a.ell(0x318563, 0, -0.916, 0.055, 0.715, 0.081, 0.972, 13)
  a.ell(leaf, 0, -0.893, 0.055, 0.707, 0.074, 0.964, 13)
  a.ell(fur, 0, -0.38, 0, 0.484, 0.439, 0.785, 13)
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) {
      const x = s * 0.278,
        z = f * 0.454
      a.ell(fur, x, -0.642, z, 0.121, 0.235, 0.161, 9)
      a.ell(0x925835, x, -0.811, z + 0.041, 0.122, 0.071, 0.156, 8)
    }
    a.ell(accent, s * 0.437, -0.349, -0.047, 0.081, 0.244, 0.351, 9)
    a.block(gold, s * 0.514, -0.389, -0.048, 0.037, 0.171, 0.171, pi / 4)
    a.ell(cream, s * 0.534, -0.389, -0.048, 0.021, 0.05, 0.05, 6)
    a.pipe(
      brass,
      [
        [s * 0.408, -0.166, 0.29],
        [s * 0.506, -0.291, 0.353],
        [s * 0.513, -0.52, 0.378],
      ],
      0.032,
      6,
    )
    a.ell(gold, s * 0.51, -0.542, 0.353, 0.091, 0.032, 0.124, 7)
  }
  a.ell(gold, 0, -0.083, -0.12, 0.502, 0.134, 0.408, 11)
  a.ell(accent, 0, -0.061, -0.12, 0.47, 0.135, 0.397, 11)
  a.ell(accent, 0, -0.102, 0.477, 0.434, 0.095, 0.304, 10)
  a.frame(0, 0.041, 0.626, 0, () => capy(a, fur), 0.72)
  a.frame(0, 0.414, 0.599, 0, () => citrus(a), 0.282)
  a.build(root)
  return root
}

export function createCarousel(): RideModel {
  const root = new T.Group(),
    a = new Art()
  root.name = 'Lily Pond Carousel'
  const floor = group(root)
  rail(a, 7.83, coral)
  step(a, 8, 2.69)
  a.build(root)
  deck(a, 7.22, coral)
  drum(a)
  canopy(a)
  // One line of mounts circles the centre drum, another follows the outer rim.
  const forms = [mount(0xecad67, coral), mount(0xc17b49, mint), mount(0xffd598, teal)]
  const animals: T.Group[] = [],
    seats: T.Object3D[] = []
  for (let i = 0; i < 12; i++) {
    const outside = i < 8
    const t = outside ? (i * tau) / 8 : ((i - 8 + 0.25) * tau) / 4
    const r = outside ? 5.68 : 3.224
    const x = sin(t) * r,
      z = cos(t) * r
    const animal = forms[i % 3].clone()
    animal.position.set(x, 0, z)
    animal.rotation.y = t
    floor.add(animal)
    animals.push(animal)
    seats.push(group(animal, 0, 0.062, -0.111))
    a.frame(x, 0, z, t, () => {
      const p = -0.735
      a.rod(gold, [0, 0.43, p], [0, 4.87, p], 0.062, 10)
      // Pairs of painted collars on the brass poles.
      for (const h of [0.52, 0.682, 3.91, 4.12, 4.42, 4.6]) {
        a.rod(teal, [0, h - 0.052, p], [0, h + 0.052, p], 0.096, 9)
        a.ell(gold, 0, h + 0.056, p, 0.091, 0.048, 0.091, 7)
      }
      a.ell(coral, 0, 4.245, p, 0.123, 0.152, 0.123, 9)
    })
  }
  a.build(floor)
  function update(t: number) {
    const theta = (t * tau) / place.cycle
    floor.rotation.y = theta
    for (let i = 0; i < animals.length; i++) animals[i].position.y = 1.742 - 0.262 * cos(3 * theta + i * 2.37)
  }
  update(0)
  return { root, seats, update, gate() {}, view }
}
