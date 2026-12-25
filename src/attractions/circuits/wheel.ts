import * as T from 'three'
import { Art } from '../../art/art.ts'
import { capy, citrus, step } from '../../art/motifs.ts'
import { brass, coral, cream, dark, gold, lamp, orange, peach, pine, strip, teal } from '../../art/palette.ts'
import type { Triple } from '../../core/geometry.ts'
import { cos, pi, sin, tau } from '../../core/math.ts'
import { wheel as place } from '../places.ts'
import { group, type RideModel, type RideViewpoint } from './model.ts'

const hubY = 16.5,
  wheelR = 13,
  pods = 16

// Watch from a fixed side, and look out over the park from the cabin.
const view: RideViewpoint = {
  distance: 5.8,
  height: 0.93,
  angle: 0.2,
  passenger: (seat) => ({
    yaw: Math.atan2(1 - seat.x, 31),
    dip: Math.atan2(seat.y, 32),
    height: 1.15,
    forward: 0.94,
  }),
}
export function createWheel(): RideModel {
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
      const leg = (h: number, dx = 0, dz = 0): Triple => [
        x * ((1 - h) * 5.9 + dx),
        h * hubY,
        s * (1.83 + (1 - h) * 1.29 + dz),
      ]
      b.rod(pine, leg(0.075), leg(1), 0.55, 12)
      b.rod(teal, leg(0.08, 0, 0.12), leg(1, 0, 0.12), 0.495, 12)
      b.rod(gold, leg(0.08, 0, 0.607), leg(0.946, 0, 0.607), 0.051)
      b.rod(strip, leg(0.1, 0, 0.66), leg(0.94, 0, 0.66), 0.03, 5)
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
  const point = (theta: number, r: number, z: number): Triple => [sin(theta) * r, -cos(theta) * r, z]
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
    b.hoop(strip, z + s * 0.12, wheelR + 0.34, 0.046, 128)
    b.hoop(strip, z + s * 0.125, 4.98, 0.035)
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
    const angle = (t * tau) / place.cycle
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
    view,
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
    function side(v: number, t: number): Triple {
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
  // A halo under the roof lights the faces inside.
  a.rim(strip, 2.085, 1.12, 0.024, 28)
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
