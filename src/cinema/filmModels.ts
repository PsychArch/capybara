import * as T from 'three'
import { Art } from '../art/art.ts'
import { capy, citrus } from '../art/motifs.ts'
import { brass, coral, cream, dark, gold, lamp, leaf, mint, orange, pine, porcelain, teal } from '../art/palette.ts'
import { createPlayer } from '../characters/capybara.ts'
import { cos, pi, sin, tau } from '../core/math.ts'

// A tiny amphibious propeller plane with a citrus spinner and folding pontoons.
export function skipper() {
  const group = new T.Group(),
    prop = new T.Group(),
    a = new Art()
  const pilot = createPlayer()
  group.add(pilot.root, prop)
  pilot.root.position.set(0, 0.22, -0.12)
  a.ell(coral, 0, 0.01, -0.12, 0.63, 0.51, 1.57, 30)
  a.ell(cream, 0, -0.16, -0.16, 0.61, 0.43, 1.47, 30)
  a.ell(pine, 0, 0.39, -0.13, 0.46, 0.17, 0.69, 24)
  a.ell(cream, 0, 0.02, 1.04, 0.481, 0.417, 0.249, 28)
  a.hoop(gold, 1.1, 0.418, 0.053)
  a.ell(coral, 0, 0.43, -1.32, 0.087, 0.62, 0.42, 18)
  a.ell(gold, 0, 0.52, -1.32, 0.092, 0.38, 0.34, 18)
  a.ell(teal, 0, 0.15, -1.28, 0.91, 0.064, 0.34, 20)
  for (const side of [-1, 1]) {
    a.ell(coral, 1.39 * side, 0, 0, 1.32, 0.112, 0.546, 32, 0.11 * side)
    a.ell(gold, 1.41 * side, 0.006, 0.067, 1.28, 0.116, 0.509, 26, 0.11 * side)
    a.ell(cream, 1.98 * side, 0.07, 0.03, 0.239, 0.128, 0.461, 24, 0.08 * side)
    a.ell(teal, 2.37 * side, 0.108, 0, 0.33, 0.103, 0.356, 22, 0.11 * side)
    a.ell(lamp, 2.625 * side, 0.193, 0.03, 0.065, 0.065, 0.073)
    a.rod(pine, [side * 0.31, -0.3, 0.4], [side * 0.69, -0.668, 0.58], 0.041)
    a.rod(pine, [side * 0.32, -0.28, -0.64], [side * 0.69, -0.668, -0.24], 0.041)
    a.ell(teal, side * 0.69, -0.683, 0.12, 0.217, 0.18, 0.991, 24)
    a.ell(cream, side * 0.69, -0.734, 0.12, 0.216, 0.151, 0.96, 24)
    a.ell(pine, side * 0.69, -0.69, 0.998, 0.108, 0.102, 0.086)
    a.ell(lamp, side * 0.69, -0.69, 1.04, 0.052, 0.048, 0.072)
    a.ell(gold, side * 0.606, 0.09, 0.18, 0.023, 0.095, 0.18, 12)
  }
  a.build(group, false)
  for (let i = 0; i < 3; i++) {
    const u = (i * tau) / 3
    a.ell(pine, -sin(u) * 0.43, cos(u) * 0.43, 0, 0.111, 0.427, 0.044, 14, u)
    a.ell(cream, -sin(u) * 0.787, cos(u) * 0.787, 0, 0.073, 0.074, 0.041, 12, u)
  }
  a.ell(orange, 0, 0, 0.067, 0.211, 0.211, 0.247, 20)
  a.build(prop, false)
  prop.position.set(0, 0.012, 1.296)
  return { group, prop, pilot }
}

export function reefFish(tint: number) {
  const a = new Art(),
    body = new T.Group(),
    tail = new T.Group()
  a.ell(tint, 0, 0, 0, 0.56, 0.312, 0.206, 16)
  a.ell(cream, 0.187, 0, 0, 0.068, 0.302, 0.202, 15)
  a.ell(cream, -0.233, 0, 0, 0.056, 0.29, 0.194, 15)
  a.ell(tint, -0.067, 0.256, 0, 0.219, 0.19, 0.034, 10, 0.36)
  for (const side of [-1, 1]) {
    a.ell(tint, -0.056, -0.03, 0.189 * side, 0.187, 0.086, 0.044, 11, 0.36)
    a.ell(dark, 0.34, 0.06, 0.164 * side, 0.055, 0.064, 0.038)
    a.ell(porcelain, 0.362, 0.077, 0.197 * side, 0.016, 0.015, 0.013)
    a.ell(tint, -0.126, 0.089 * side, 0, 0.219, 0.099, 0.05, 11, -0.62 * side)
  }
  a.build(body, false)
  tail.position.x = -0.46
  for (const side of [-1, 1]) a.ell(tint, -0.145, 0.096 * side, 0, 0.215, 0.088, 0.052, 12, -0.62 * side)
  a.build(tail, false)
  body.add(tail)
  return body
}

export function jelly(tint: number) {
  const jelly = new T.Group(),
    a = new Art()
  a.ell(tint, 0, 0.23, 0, 0.86, 0.605, 0.83, 22)
  for (let i = 0; i < 8; i++) {
    const u = (i * tau) / 8
    const dx = 0.62 * cos(u),
      dz = 0.62 * sin(u)
    a.ell(tint, dx, 0, dz, 0.256, 0.19, 0.256)
    a.ell(lamp, dx * 1.367, 0.11, dz * 1.367, 0.042, 0.042, 0.042)
    a.pipe(
      i % 2 ? cream : mint,
      [
        [dx, 0, dz],
        [dx * 0.72, -0.46, dz * 0.75],
        [dx * 0.93 + 0.11, -1, dz * 0.89],
        [dx * 0.77, -1.42 - 0.15 * sin(i), dz * 0.75],
      ],
      0.045,
      12,
    )
  }
  for (const side of [-1, 1]) a.ell(dark, 0.25 * side, 0.33, 0.785, 0.048, 0.092, 0.043)
  a.build(jelly, false)
  return jelly
}

// The same sculpted heads appear on seat backs and on the dinosaurs in the film.
export const scales = [0x53bb67, 0xe58149, 0x56b8c9]
export function dinosaurHead(a: Art, kind: number) {
  const color = scales[kind]
  if (kind === 1) {
    for (let i = -4; i <= 4; i++)
      a.ell(gold, 0.65 * sin(i * 0.41), 0.56 * cos(i * 0.41) + 0.12, -0.17, 0.24, 0.23, 0.14)
    a.ell(coral, 0, 0.16, -0.15, 0.8, 0.75, 0.16)
  }
  a.ell(color, 0, 0.08, 0, 0.62, 0.55, 0.49, 20)
  a.ell(cream, 0, -0.29, 0.34, 0.54, 0.26, 0.45, 16)
  if (!kind) {
    a.ell(dark, 0, -0.23, 0.48, 0.51, 0.18, 0.37, 20)
    for (let i = -2; i <= 2; i++) a.ell(cream, 0.166 * i, -0.18, 0.82 - 0.02 * i * i, 0.062, 0.115, 0.05)
  }
  a.ell(color, 0, -0.06, 0.46, 0.59, 0.28, 0.46, 20)
  for (const d of [-1, 1]) {
    if (kind === 1) a.ell(cream, d * 0.4, 0.47, 0.29, 0.12, 0.32, 0.11, 12, -d * 0.3)
    if (kind === 2) a.ell(gold, d * 0.23, 0.63, 0, 0.11, 0.24, 0.1, 12, -d * 0.4)
    a.ell(cream, 0.31 * d, 0.227, 0.4, 0.156, 0.194, 0.091)
    a.ell(dark, 0.3 * d, 0.237, 0.48, 0.086, 0.12, 0.041)
    a.ell(lamp, 0.3 * d - 0.025, 0.28, 0.52, 0.026, 0.03, 0.012)
    a.ell(pine, 0.15 * d, 0.003, 0.897, 0.033, 0.046, 0.018)
  }
  if (kind === 1) a.ell(cream, 0, 0.17, 0.78, 0.1, 0.21, 0.09)
}
export function snackBack(a: Art, kind: number) {
  if (kind === 0) {
    a.hoop(0xcb642b, 0, 0.42, 0.225, 36)
    a.hoop(0xff81af, 0.087, 0.42, 0.21, 36)
  } else if (kind === 1) {
    a.ell(0xb76130, 0, 0, 0, 0.64, 0.64, 0.18, 24)
    a.ell(0xf7b459, 0, 0, 0.05, 0.61, 0.61, 0.18, 24)
    for (let i = 1; i <= 14; i++) {
      const r = 0.14 * Math.sqrt(i)
      a.ell(dark, r * cos(i * 2.4), r * sin(i * 2.4), 0.23 - 0.006 * i, 0.063, 0.073, 0.039)
    }
  } else if (kind === 2) {
    for (let i = -3; i <= 3; i++)
      a.block(i % 2 ? 0x8d5fca : 0xcf86ed, i * 0.123, -0.26, 0, 0.126, 0.59, 0.26, -0.045 * i)
    for (let j = 0; j < 3; j++) a.ell(j % 2 ? 0xff8aab : cream, 0, 0.06 + j * 0.184, 0, 0.65 - j * 0.16, 0.23, 0.25, 18)
    a.ell(coral, 0, 0.64, 0, 0.135, 0.135, 0.13)
  } else {
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        a.block(dark, i * 0.36, j * 0.4, 0, 0.36, 0.4, 0.18)
        a.block(0xa65132, i * 0.36, j * 0.4, 0.082, 0.306, 0.35, 0.083)
      }
    a.block(gold, 0, -0.23, 0.18, 1.13, 0.62, 0.06)
    a.block(coral, 0, -0.26, 0.22, 1.15, 0.54, 0.06)
    a.frame(0, -0.26, 0.26, 0, () => a.hoop(cream, 0, 0.15, 0.041, 24))
  }
  if (kind === 0 || kind === 2)
    for (let i = 0; i < 24; i++) {
      const u = i * 2.4
      a.block(
        [cream, pine, gold, coral][i % 4],
        cos(u) * 0.42,
        kind === 0 ? sin(u) * 0.42 : 0.16 + 0.11 * sin(u),
        kind === 0 ? 0.3 : 0.24,
        0.09,
        0.034,
        0.026,
        u,
      )
    }
}

export function submarine() {
  const group = new T.Group(),
    a = new Art(),
    rotor = new T.Group()
  a.ell(gold, 0, 0, 0, 1.58, 0.92, 0.85, 28)
  a.ell(orange, 0, -0.31, 0, 1.48, 0.66, 0.792, 24)
  a.block(gold, 0, 0.86, 0, 0.94, 0.45, 0.51)
  a.pipe(
    brass,
    [
      [0, 1, 0],
      [0, 1.45, 0],
      [0.39, 1.49, 0],
    ],
    0.118,
  )
  a.ell(pine, 0.38, 1.49, 0, 0.12, 0.21, 0.21)
  a.ell(lamp, 1.52, -0.12, 0, 0.15, 0.18, 0.2)
  a.hoop(pine, 0.75, 0.665, 0.105)
  a.hoop(cream, 0.846, 0.664, 0.046)
  a.ell(0x208ea7, 0, 0, 0.8, 0.64, 0.64, 0.13, 30)
  for (const d of [-1, 1]) a.ell(pine, d * 1.07, 0.028, 0.625, 0.169, 0.169, 0.09, 16)
  a.build(group, false)
  rotor.position.x = -1.54
  for (const d of [-1, 1]) a.ell(teal, 0, d * 0.33, 0, 0.097, 0.43, 0.15)
  a.ell(brass, 0, 0, 0, 0.18, 0.18, 0.18)
  a.build(rotor, false)
  group.add(rotor)
  // A little pilot peering through the glass.
  a.frame(0, 0, 0.93, 0, () => capy(a, 0xd78a42), 0.72)
  a.build(group, false)
  return { group, rotor }
}

export function whale() {
  const group = new T.Group(),
    a = new Art(),
    tail = new T.Group()
  const blue = 0x5e79c8
  a.ell(blue, 0, 0, 0, 1.67, 1.05, 0.97, 28)
  a.ell(cream, -0.14, -0.39, 0, 1.52, 0.695, 0.883, 28)
  a.ell(blue, 0.96, 0.05, 0, 1.35, 0.61, 0.6, 22)
  a.ell(blue, 0.38, -0.55, 0.87, 0.76, 0.284, 0.176, 15, -0.52)
  a.ell(dark, -0.85, 0.027, 0.855, 0.089, 0.116, 0.05)
  a.ell(lamp, -0.88, 0.064, 0.898, 0.032, 0.034, 0.017)
  a.pipe(
    dark,
    [
      [-1.64, -0.19, 0.25],
      [-1.38, -0.315, 0.597],
      [-1, -0.22, 0.792],
    ],
    0.029,
  )
  a.build(group, false)
  tail.position.set(2, 0.1, 0)
  for (const d of [-1, 1]) a.ell(blue, 0.39, d * 0.328, 0, 0.653, 0.246, 0.19, 18, d * 0.68)
  a.build(tail, false)
  group.add(tail)
  return { group, tail }
}

export function castle(sweet: boolean) {
  const group = new T.Group(),
    a = new Art()
  for (let i = -2; i <= 2; i++) {
    const h = i === 0 ? 4.1 : Math.abs(i) === 2 ? 2.84 : 2.16
    a.frame(i * 1.36, 0, i === 0 ? -0.92 : 0, 0, () => {
      a.disc(sweet ? 0xe18b43 : 0xf45887, h / 2, 0.79, h, 0.69, 24)
      for (let j = 0; j < 5; j++) a.rim(j % 2 ? cream : gold, h - 0.13 * j, 0.72, 0.07, 24)
      a.disc(sweet ? gold : 0x994bc9, h + 0.75, sweet ? 0.32 : 0.81, 1.53, sweet ? 0.79 : 0.03)
      if (sweet) {
        a.ell(i % 2 ? mint : 0xff91bc, 0, h + 1.58, 0, 0.96, 0.79, 0.96, 18)
        for (let k = 0; k < 11; k++)
          a.ell(dark, 0.74 * sin(4 * k), 0.4 + ((k * 0.28) % h), 0.74 * cos(4 * k), 0.085, 0.085, 0.085)
      } else {
        for (const d of [-1, 1])
          a.pipe(
            coral,
            [
              [0, h, 0],
              [d * 0.56, h + 0.51, 0],
              [d * 0.69, h + 1, 0],
            ],
            0.13,
          )
      }
      a.ell(sweet ? coral : lamp, 0, h + (sweet ? 2.4 : 1.59), 0, 0.167, 0.167, 0.167)
      a.ell(lamp, 0, h * 0.6, 0.73, 0.23, 0.43, 0.11)
    })
  }
  a.block(sweet ? 0xf5ae53 : coral, 0, 0.94, 0.52, 4.5, 1.88, 1.4)
  a.ell(dark, 0, 0, 1.24, 0.75, 1.63, 0.13, 24)
  for (let i = 0; i <= 12; i++)
    a.ell(i % 2 ? cream : coral, 0.83 * cos((i * pi) / 12), 1.71 * sin((i * pi) / 12), 1.32, 0.175, 0.2, 0.16)
  for (let i = -4; i <= 4; i++) a.ell(i % 2 ? cream : mint, i * 0.5, 1.88, 1.17, 0.31, 0.23, 0.31)
  a.build(group, false)
  return group
}

export function treasure() {
  const group = new T.Group(),
    lid = new T.Group(),
    hat = new T.Group(),
    a = new Art()
  a.block(brass, 0, 0.36, 0, 1.92, 0.72, 1.09)
  for (const d of [-1, 1]) {
    a.block(gold, 0.74 * d, 0.36, 0, 0.128, 0.75, 1.127)
    a.block(gold, 0, 0.36 + d * 0.32, 0, 1.95, 0.088, 1.13)
  }
  a.block(gold, 0, 0.48, 0.594, 0.35, 0.42, 0.085)
  a.ell(dark, 0, 0.48, 0.64, 0.06, 0.093, 0.022)
  a.build(group, false)
  lid.position.set(0, 0.72, -0.55)
  a.block(brass, 0, 0.14, 0.55, 1.93, 0.28, 1.1)
  for (const d of [-1, 1]) a.block(gold, 0.74 * d, 0.14, 0.55, 0.13, 0.31, 1.125)
  a.build(lid, false)
  a.ell(orange, 0, 0, 0, 0.9, 0.105, 0.81, 24)
  a.frame(0, 0.255, 0, 0, () => capy(a, 0xd99755))
  a.ell(cream, 0, 0.79, 0, 0.67, 0.074, 0.58, 24)
  a.ell(gold, 0.056, 0.85, 0.12, 0.24, 0.162, 0.24, 20)
  a.build(hat, false)
  group.add(lid, hat)
  return { group, lid, hat }
}

export function dinosaur(kind: number) {
  const group = new T.Group(),
    head = new T.Group(),
    a = new Art(),
    c = scales[kind]
  const neck = kind === 2 ? 1.16 : 0.34
  a.ell(c, 0, 0.89, 0, 0.63, 0.74, 0.71, 18)
  a.ell(cream, 0, 0.85, 0.33, 0.49, 0.6, 0.46, 17)
  a.ell(c, 0, 0.64, -0.81, 0.37, 0.25, 1.07)
  a.rod(c, [0, 1, 0], [0, 1.12 + neck, 0.41], 0.336, 16)
  for (const d of [-1, 1]) a.ell(c, d * 0.54, 1, 0.423, 0.154, 0.17, 0.29)
  a.build(group, false)
  dinosaurHead(a, kind)
  a.build(head, false)
  head.position.set(0, 1.27 + neck, 0.35)
  group.add(head)
  const feet = [-1, 1].map((d) => {
    const leg = new T.Group()
    a.ell(c, 0, -0.25, 0, 0.27, 0.451, 0.305)
    a.ell(c, 0, -0.51, 0.09, 0.272, 0.169, 0.416)
    for (let j = -1; j <= 1; j++) a.ell(cream, j * 0.132, -0.565, 0.407, 0.072, 0.077, 0.152)
    a.build(leg, false)
    leg.position.set(d * 0.395, 0.67, 0)
    group.add(leg)
    return leg
  })
  return { group, head, feet }
}

export function rabbit(mom = false) {
  const group = new T.Group(),
    a = new Art(),
    cookie = 0xd6883e
  for (const d of [-1, 1]) {
    a.ell(cookie, d * 0.24, 1.57, 0, 0.153, 0.51, 0.109, 16, -0.19 * d)
    a.ell(0xffb7a9, d * 0.24, 1.57, 0.069, 0.09, 0.4, 0.058, 16, -0.19 * d)
    a.ell(cookie, d * 0.194, 0.15, 0.13, 0.184, 0.136, 0.243)
    a.ell(cookie, d * 0.337, 0.56, 0.07, 0.148, 0.256, 0.15, 12, d * 0.47)
  }
  a.ell(cookie, 0, 0.56, 0, 0.37, 0.467, 0.32, 16)
  a.ell(cream, 0, 0.52, 0.24, 0.233, 0.31, 0.106)
  a.ell(cookie, 0, 1.09, 0, 0.53, 0.457, 0.42, 20)
  a.ell(cream, 0, 1.06, 0.19, 0.451, 0.35, 0.27, 18)
  for (const d of [-1, 1]) {
    a.ell(dark, d * 0.187, 1.104, 0.44, 0.048, 0.079, 0.035)
    a.ell(0xf38c79, d * 0.277, 1, 0.407, 0.074, 0.036, 0.023)
    a.ell(mom ? teal : coral, 0.28 + d * 0.104, 1.47, 0.232, 0.123, 0.1, 0.055, 12, -d * 0.35)
  }
  a.ell(coral, 0, 1.02, 0.46, 0.061, 0.05, 0.037)
  a.ell(gold, 0.28, 1.47, 0.274, 0.05, 0.051, 0.04)
  a.build(group, false)
  return group
}

export function picnic() {
  const group = new T.Group(),
    a = new Art()
  for (const d of [-1, 1]) a.block(brass, d * 1.56, 0.39, 0, 0.147, 0.78, 0.77)
  a.block(coral, 0, 0.78, 0, 4.47, 0.123, 1.55)
  for (let i = -8; i <= 8; i++) a.block(cream, i * 0.25, 0.78, 0.781, 0.122, 0.12, 0.025)
  for (const x of [-1.6, -0.56, 0.6, 1.64]) a.frame(x, 0.87, 0, 0, () => a.disc(cream, 0, 0.523, 0.055))
  a.ell(cream, -1.6, 0.967, 0, 0.48, 0.133, 0.32, 20)
  a.ell(0x9e3829, -1.6, 0.991, 0, 0.44, 0.144, 0.28, 20)
  for (let i = -1; i <= 1; i++) a.block(dark, -1.6 + i * 0.124, 1.124, 0, 0.033, 0.027, 0.32)
  a.frame(-0.56, 0.95, 0, 0, () => {
    a.disc(orange, 0, 0.49, 0.12)
    a.disc(gold, 0.07, 0.44, 0.034)
    for (let i = 0; i < 7; i++) a.ell(coral, 0.31 * sin(i * 2.7), 0.091, 0.31 * cos(i * 2.7), 0.083, 0.013, 0.083)
  })
  for (const z of [-0.31, 0.31])
    for (const [i, color] of [gold, dark, leaf, coral, gold].entries())
      a.ell(color, 0.6, 0.977 + i * 0.092, z, 0.33, i === 4 ? 0.14 : 0.078, 0.293, 15)
  for (let i = 0; i < 5; i++)
    a.frame(1.64 + 0.22 * sin(i * 2), 1.02 + 0.092 * i, 0.22 * cos(i * 2), 0, () => citrus(a), 0.37)
  a.build(group, false)
  return group
}
