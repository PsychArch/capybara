import * as T from 'three'
import { cycleDuration } from '../world/layout.ts'
import {
  Art,
  brass,
  capy,
  citrus,
  coral,
  cream,
  deck,
  dark,
  gold,
  lamp,
  leaf,
  mint,
  orange,
  peach,
  pi,
  pine,
  porcelain,
  rail,
  sin,
  cos,
  step,
  tau,
  teal,
  type Point,
} from '../art/art.ts'

export type RideKind = 'wheel' | 'carousel' | 'cups'
export interface Ride {
  root: T.Group
  seats: T.Object3D[]
  update: (t: number) => void
  gate: (open: number, index?: number) => void
  passengerView?: (enabled: boolean) => void
}

export function duration(kind: RideKind) {
  return cycleDuration[kind]
}
export function createRide(kind: RideKind): Ride {
  if (kind === 'wheel') return wheel()
  if (kind === 'carousel') return carousel()
  return cups()
}

function group(parent: T.Object3D, x = 0, y = 0, z = 0, yaw = 0) {
  const obj = new T.Group()
  parent.add(obj)
  obj.position.set(x, y, z)
  obj.rotation.y = yaw
  return obj
}

const hubY = 16.5,
  wheelR = 13,
  pods = 16
function wheel(): Ride {
  const root = new T.Group()
  root.name = 'Mandarin Sky Wheel'
  const b = new Art()
  const frontStand = group(root)
  // Station and paired, flared A-frames on either side of the cars.
  b.block(pine, 0, 0.19, 0, 9.6, 0.38, 7.1)
  for (let i = -12; i <= 12; i++) b.block(i % 2 ? 0xf1bd82 : 0xffd59e, i * 0.38, 0.399, 0, 0.368, 0.05, 7.08)
  step(b, 4.49, 2.75)
  b.build(root)
  for (const s of [-1, 1]) {
    for (const x of [-1, 1]) {
      b.block(pine, 5.55 * x, 0.43, 3.05 * s, 1.78, 0.86, 1.83)
      b.block(gold, 5.55 * x, 0.91, 3.05 * s, 1.92, 0.13, 1.94)
      b.block(teal, 5.55 * x, 1.15, 3.05 * s, 1.64, 0.42, 1.67)
      const leg = (h: number, dx = 0, dz = 0): Point => [
        x * ((1 - h) * 5.9 + dx),
        h * hubY,
        s * (1.83 + (1 - h) * 1.29 + dz),
      ]
      b.rod(pine, leg(0.075), leg(1), 0.55, 12)
      b.rod(teal, leg(0.08, 0, 0.12), leg(1, 0, 0.12), 0.495, 12)
      b.rod(gold, leg(0.08, 0, 0.607), leg(0.946, 0, 0.607), 0.051)
      for (let j = 0; j < 6; j++) {
        const u = 0.09 + j * 0.155
        b.rod(j % 2 === 0 ? cream : gold, leg(u), leg(u + 0.015), 0.638, 12)
      }
      const z = s * 3.5,
        xa = x * 1.445,
        xb = x * 4.37
      for (const f of [0, 0.5, 1]) {
        const xx = xa + (xb - xa) * f
        b.rod(pine, [xx, 0.426, z], [xx, 1.41, z], 0.078, 8)
        b.ell(gold, xx, 1.415, z, 0.092, 0.095, 0.092, 8)
        if (f === 0) b.ell(lamp, xx, 1.59, z, 0.148, 0.157, 0.148, 9)
      }
      for (const h of [0.67, 1.32]) b.rod(teal, [xa, h, z], [xb, h, z], 0.046)
      for (let i = 1; i < 12; i++) {
        const xx = xa + ((xb - xa) * i) / 12
        b.rod(teal, [xx, 0.67, z], [xx, 1.32, z], 0.019, 5)
      }
    }
    b.build(s === 1 ? frontStand : root)
  }
  b.rod(brass, [0, hubY, -3], [0, hubY, 3], 0.89, 32)
  b.build(root)

  const rim = group(root, 0, hubY)
  const frontRim = group(rim)
  const point = (theta: number, r: number, z: number): Point => [sin(theta) * r, -cos(theta) * r, z]
  const delta = tau / pods
  for (const s of [-1, 1]) {
    const z = s * 1.38
    b.frame(0, 0, z, 0, () => {
      const bearing = new T.CylinderGeometry(2.54, 2.54, 0.31, 40)
      b.add(bearing, pine, 0, 0, 0, 1, 1, 1, new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), pi / 2))
      b.hoop(gold, 0, 2.53, 0.137, 48)
    })
    b.hoop(pine, z, wheelR, 0.19, 128)
    b.hoop(teal, z, wheelR + 0.34, 0.12, 128)
    b.hoop(gold, z, wheelR - 1.05, 0.106, 128)
    b.hoop(coral, z, wheelR - 1.36, 0.132, 128)
    b.hoop(teal, z, 4.98, 0.125)
    b.hoop(cream, z, 4.76, 0.067)
    for (let i = 0; i < pods; i++) {
      const t = i * delta,
        pin = point(t, wheelR, z)
      b.rod(cream, point(t - delta, 2.37, z), pin, 0.109)
      b.rod(i % 2 ? teal : coral, point(t + delta, 2.37, z), pin, 0.118)
      b.rod(cream, point(t, 1.96, z), pin, 0.075)
      b.rod(gold, point(t - delta / 2, 4.81, z), point(t, wheelR - 1.28, z), 0.047, 5)
      b.rod(gold, point(t + delta / 2, 4.81, z), point(t, wheelR - 1.28, z), 0.047, 5)
      b.ell(coral, ...pin, 0.38, 0.38, 0.17, 10)
      b.ell(gold, ...point(t, wheelR, z + s * 0.168), 0.248, 0.248, 0.069, 9)
      b.ell(lamp, ...point(t, wheelR, z + s * 0.242), 0.13, 0.13, 0.047, 7)
      for (let j = 0; j < 4; j++) {
        const r0 = j % 2 === 0 ? wheelR + 0.31 : wheelR - 1.32
        const u = t + (j * delta) / 4
        b.rod(teal, point(u, r0, z), point(u + delta / 4, 2 * wheelR - 1 - r0, z), 0.07)
        b.ell(lamp, ...point(u + delta / 8, wheelR, z + 0.177 * s), 0.082, 0.082, 0.059, 6)
      }
    }
    b.build(s === 1 ? frontRim : rim)
  }
  for (let i = 0; i < pods; i++)
    b.rod(brass, point(i * delta, wheelR, -1.54), point(i * delta, wheelR, 1.54), 0.114, 10)
  b.build(rim)
  // The medallion stays upright on the stationary hub.
  for (const s of [-1, 1]) {
    b.frame(0, hubY, s * 2.83, s === 1 ? 0 : pi, () => {
      b.add(
        new T.CylinderGeometry(3.38, 3.38, 0.52, 64),
        pine,
        0,
        0,
        -0.25,
        1,
        1,
        1,
        new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), pi / 2),
      )
      b.hoop(gold, 0, 3.3, 0.132)
      b.hoop(orange, 0.05, 2.98, 0.087)
      b.ell(cream, 0, 0, 0.018, 3.02, 3.02, 0.268, 28)
      for (let i = 0; i < 40; i++) {
        const t = (tau * i) / 40
        b.ell(lamp, sin(t) * 3.14, cos(t) * 3.14, 0.12, 0.089, 0.089, 0.076, 7)
      }
      b.frame(0, -0.465, 0.23, 0, () => capy(b, 0xe4a360, true), 3.56)
      b.frame(0, 1.29, 0.326, 0, () => citrus(b), 1.31)
    })
  }
  b.build(root)
  // Sharing the moulds keeps all sixteen suspended cars cheap to render.
  const templates = [coral, teal, orange, 0x54b995].map(gondola)
  const cabins: T.Group[] = [],
    seats: T.Object3D[] = [],
    doors: T.Group[] = []
  for (let i = 0; i < pods; i++) {
    const form = templates[i % templates.length]
    const cabin = form.car.clone()
    const door = form.gate.clone()
    cabin.add(door)
    root.add(cabin)
    cabins.push(cabin)
    doors.push(door)
    seats.push(group(cabin, 0, 0.51, -0.095))
  }
  function update(t: number) {
    const angle = (t * tau) / duration('wheel')
    rim.rotation.z = angle
    for (let i = 0; i < pods; i++) {
      const phase = angle + delta * i
      cabins[i].position.set(sin(phase) * wheelR, hubY - cos(phase) * wheelR - 2.89, 0)
    }
  }
  update(0)
  return {
    root,
    seats,
    update,
    gate(open, index = 0) {
      doors[index].rotation.y = open * 1.53
    },
    passengerView(enabled) {
      // The front truss is between the tracking camera and the passenger.
      frontStand.visible = frontRim.visible = !enabled
    },
  }
}

function gondola(accent: number) {
  const car = new T.Group(),
    gate = new T.Group(),
    a = new Art()
  a.disc(pine, -0.089, 1.03, 0.157, 1.176, 24)
  a.disc(cream, 0.006, 1.166, 0.036, 1.166, 24)
  a.rim(gold, -0.12, 1.095, 0.053, 28)
  // Open-air cabin with a scooped shell and a sliding half-door.
  const gap = 0.68
  for (const [b, start, end] of [
    [a, gap, tau - gap],
    [new Art(), -gap, gap],
  ] as const) {
    function side(v: number, t: number): Point {
      const r = 1.141 + 0.13 * sin(v * pi * 0.814)
      return [sin(t) * r, v * 0.766, cos(t) * r]
    }
    const count = b === a ? 21 : 7
    for (const [low, high, c] of [
      [0, 0.15, accent],
      [0.15, 0.25, gold],
      [0.25, 0.96, cream],
      [0.96, 1, accent],
    ]) {
      b.surface(c, count, 1, (u, v) => side(low + (high - low) * v, start + (end - start) * u))
    }
    b.surface(accent, count, 2, (u, v) => side(v, start + (end - start) * u), true)
    for (let k = 0; k < count; k++) {
      const t = start + ((end - start) * k) / count
      b.rod(gold, side(1, t), side(1, t + (end - start) / count), 0.045, 6)
    }
    if (b !== a) {
      b.ell(0xca8050, 0, 0.41, 1.245, 0.28, 0.187, 0.113, 9)
      b.ell(dark, 0, 0.461, 1.346, 0.094, 0.052, 0.029, 8)
      b.rod(dark, [0, 0.422, 1.358], [0, 0.362, 1.358], 0.012, 5)
      for (const s of [-1, 1]) {
        b.pipe(
          dark,
          [
            [0, 0.362, 1.358],
            [s * 0.064, 0.335, 1.345],
            [s * 0.105, 0.36, 1.344],
          ],
          0.012,
          4,
          5,
        )
        b.ell(dark, 0.4 * s, 0.517, 1.193, 0.052, 0.064, 0.046, 8)
        b.ell(peach, 0.49 * s, 0.394, 1.177, 0.082, 0.045, 0.036, 7)
      }
      b.build(gate)
    }
  }
  for (const s of [-1, 1]) {
    a.ell(accent, 0.598 * s, 0.833, 1.045, 0.142, 0.158, 0.104, 8)
    a.ell(peach, 0.588 * s, 0.858, 1.131, 0.081, 0.081, 0.044, 7)
    for (const z of [-1, 1]) {
      a.rod(pine, [s * 0.77, 0.728, z * 0.938], [s * 0.654, 2.181, z * 0.79], 0.049, 7)
      a.rod(gold, [s * 0.765, 0.728, z * 0.938], [s * 0.76, 1.018, z * 0.919], 0.058, 7)
      a.rod(accent, [s * 0.748, 2.152, z * 0.73], [0, 2.824, z * 1.124], 0.055, 6)
    }
    a.rod(pine, [0, 2.29, s * 0.87], [0, 2.89, s * 1.126], 0.091, 7)
    a.ell(gold, 0, 2.89, s * 1.13, 0.175, 0.175, 0.126, 8)
  }
  a.block(pine, 0, 0.245, -0.2, 1.35, 0.474, 0.65)
  a.ell(accent, 0, 0.455, -0.205, 0.846, 0.095, 0.438, 10)
  a.ell(accent, 0, 0.724, -0.567, 0.76, 0.397, 0.108, 10)
  a.disc(cream, 2.15, 1.321, 0.095, 1.291, 28)
  a.rim(gold, 2.112, 1.31, 0.053, 28)
  a.lathe(
    accent,
    [
      [1.293, 2.18],
      [1.174, 2.323],
      [0.861, 2.435],
      [0.468, 2.493],
      [0, 2.521],
    ],
    24,
  )
  for (let i = 0; i < 12; i++) {
    const t = (i * tau) / 12
    a.ell(i % 2 ? lamp : gold, sin(t) * 1.3, 2.126, cos(t) * 1.3, 0.052, 0.057, 0.052, 6)
  }
  a.build(car)
  return { car, gate }
}

function canopy(a: Art) {
  const count = 24,
    span = tau / count
  const polar = (t: number, r: number, y: number): Point => [sin(t) * r, y, cos(t) * r]
  for (let i = 0; i < count; i++) {
    const t = i * span,
      c = i % 2 ? cream : coral
    // Each fabric gore has a shallow bow between its raised seams.
    const fabric = (u: number, v: number): Point => {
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
  const flag = (u: number, v: number): Point => {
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

function carousel(): Ride {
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
    const theta = (t * tau) / duration('carousel')
    floor.rotation.y = theta
    for (let i = 0; i < animals.length; i++) animals[i].position.y = 1.742 - 0.262 * cos(3 * theta + i * 2.37)
  }
  update(0)
  return { root, seats, update, gate() {} }
}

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
  function spout(u: number, t: number, inside = false): Point {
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

function cups(): Ride {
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
    const angle = (t * tau) / duration('cups')
    floor.rotation.y = angle
    for (let i = 0; i < rides.length; i++) {
      const phase = (i * tau) / rides.length
      rides[i].rotation.y = phase + angle * (i % 2 === 0 ? 1 : -3) + 0.35 * sin(3 * angle + phase)
    }
  }
  update(0)
  return { root, seats, update, gate() {} }
}
