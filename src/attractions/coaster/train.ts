import * as T from 'three'
import { Art } from '../../art/art.ts'
import { capy, citrus } from '../../art/motifs.ts'
import { brass, coral, cream, dark, gold, lamp, orange, pine, porcelain, strip, teal } from '../../art/palette.ts'
import { createGuest } from '../../characters/capybara.ts'
import type { Triple } from '../../core/geometry.ts'
import { tau } from '../../core/math.ts'
import { coaster } from '../places.ts'
import { placeAlongTrack, routeDistance, trackLength, trackPoint } from './track.ts'

const sides = [-1, 1],
  scarlet = 0xc53335,
  indigo = 0x183750

function makeRails(root: T.Group) {
  const a = new Art()
  for (const [x, y, r, color] of [
    [0, -0.46, 0.155, scarlet],
    [-0.52, 0, 0.081, coral],
    [0.52, 0, 0.081, coral],
    [-0.52, 0.057, 0.033, gold],
    [0.52, 0.057, 0.033, gold],
    // A line of light under each rail.
    [-0.6, -0.05, 0.026, strip],
    [0.6, -0.05, 0.026, strip],
  ]) {
    a.surface(
      color,
      640,
      color === strip ? 4 : 8,
      (u, v) => trackPoint(u, x + r * Math.cos(tau * v), y + r * Math.sin(tau * v)).toArray(),
      true,
    )
  }
  // Cross ties and tubular truss underneath the two running rails.
  const ties = Math.ceil(trackLength / 0.59)
  for (let i = 0; i < ties; i++) {
    const f = i / ties
    const left = trackPoint(f, -0.58, -0.092).toArray(),
      right = trackPoint(f, 0.58, -0.092).toArray()
    a.rod(scarlet, left, right, 0.065)
    for (const side of sides) {
      const corner = trackPoint(f, 0.51 * side, -0.084).toArray()
      const joint = trackPoint((i + 0.48) / ties, 0, -0.45).toArray()
      a.rod(i % 2 ? orange : coral, corner, joint, 0.043, 5)
    }
    if (i % 4 === 0) for (const end of [left, right]) a.ell(lamp, ...end, 0.071, 0.07, 0.07, 6)
    if (i > 8 && i < 54) {
      a.rod(indigo, trackPoint(f, 0, -0.056).toArray(), trackPoint((i + 1) / ties, 0, -0.056).toArray(), 0.075, 5)
      a.rod(brass, trackPoint(f, -0.133, -0.012).toArray(), trackPoint(f, 0.133, -0.012).toArray(), 0.048)
    }
  }
  a.build(root)
  const spacing = 1 / 31
  for (let i = 0; i < 31; i++) {
    const f = (i + 0.35) * spacing
    const head = trackPoint(f, 0, -0.49)
    const { x, y, z } = head
    if (y < 0.47) continue
    const spread = Math.min(1.52, 0.125 * y)
    const dir = trackPoint(f, 1).sub(trackPoint(f))
    dir.y = 0
    dir.normalize()
    for (const side of sides) {
      const foot = head.clone().addScaledVector(dir, spread * side)
      foot.y = -0.84
      const base = foot.toArray(),
        peak = head.toArray()
      a.rod(pine, base, peak, 0.126, 9)
      a.rod(teal, foot.clone().lerp(head, 0.05).toArray(), foot.clone().lerp(head, 0.97).toArray(), 0.145, 9)
      for (const n of [0.14, 0.8, 0.92])
        a.rod(
          gold,
          foot.clone().lerp(head, n).toArray(),
          foot
            .clone()
            .lerp(head, n + 0.012)
            .toArray(),
          0.161,
        )
      if (y > 4) {
        const shoulder = foot.clone().lerp(head, 0.64)
        a.rod(pine, shoulder.toArray(), trackPoint(f + 0.19 * spacing, 0, -0.45).toArray(), 0.071)
        a.rod(pine, shoulder.toArray(), trackPoint(f - 0.19 * spacing, 0, -0.45).toArray(), 0.071)
      }
      a.frame(foot.x, 0, foot.z, 0, () => {
        a.disc(pine, -0.35, 0.37, 0.9, 0.33, 10)
        a.disc(gold, 0.106, 0.345, 0.07, 0.345, 10)
      })
    }
    if (y > 6) {
      for (const v of [0.25, 0.53]) {
        const span = (1 - v) * spread
        a.rod(
          teal,
          [x - dir.x * span, y * v - 0.84 * (1 - v), z - dir.z * span],
          [x + dir.x * span, y * v - 0.84 * (1 - v), z + dir.z * span],
          0.074,
        )
      }
    }
    a.ell(scarlet, x, y, z, 0.251, 0.193, 0.227)
  }
  a.build(root)
}

// The type on the station is made of individually rounded, enameled tubing.
function letters(a: Art) {
  const font: Record<string, number[][]> = {
    C: [[5, 7, 4, 8, 1.4, 8, 0, 6.3, 0, 1.7, 1.4, 0, 4, 0, 5, 1]],
    I: [
      [0, 8, 4, 8],
      [2, 8, 2, 0],
      [0, 0, 4, 0],
    ],
    T: [
      [0, 8, 5, 8],
      [2.5, 8, 2.5, 0],
    ],
    R: [
      [0, 0, 0, 8, 3.8, 8, 5, 7, 5, 5, 3.6, 4, 0, 4],
      [2.2, 4, 5.1, 0],
    ],
    U: [[0, 8, 0, 1.55, 1.4, 0, 3.6, 0, 5, 1.55, 5, 8]],
    S: [[5, 7.35, 4, 8, 1.35, 8, 0, 6.8, 0, 5.5, 1.3, 4.4, 3.8, 3.7, 5, 2.65, 5, 1.3, 3.6, 0, 1, 0, 0, 0.75]],
    H: [
      [0, 0, 0, 8],
      [0, 4, 5, 4],
      [5, 8, 5, 0],
    ],
  }
  const name = 'CITRUS RUSH'
  for (let i = 0; i < name.length; i++) {
    const ch = name[i]
    if (ch === ' ') continue
    for (const [paint, depth, dy, r] of [
      [indigo, 0.037, -0.05, 0.112],
      [cream, 0.118, 0, 0.091],
    ]) {
      for (const path of font[ch]) {
        let previous: Triple | undefined
        for (let k = 0; k < path.length; k += 2) {
          const p: Triple = [
            (i - 5) * 0.701 + (path[k] - (ch === 'I' ? 2 : 2.5)) * 0.083 + path[k + 1] * 0.009,
            4.63 + path[k + 1] * 0.106 + dy,
            depth,
          ]
          a.ell(paint, ...p, r, r, r, 7)
          if (previous) a.rod(paint, previous, p, r, 9)
          previous = p
        }
      }
    }
  }
}

function makeStation(root: T.Group) {
  const a = new Art()
  const station = new T.Group()
  station.position.set(coaster.x, 0, coaster.z)
  station.rotation.y = coaster.yaw
  root.add(station)
  // Station uses +Z towards the plaza and +X along the train.
  a.block(pine, -1, 0.151, 0, 11.77, 0.29, 5.75)
  for (const side of sides) {
    a.block(teal, -1, 0.615, side * 1.91, 11.77, 0.679, 1.86)
    a.block(gold, -1, 0.86, side * 2.844, 11.77, 0.057, 0.035)
    for (let i = 0; i < 36; i++)
      a.block(i % 2 ? 0xffd291 : 0xe9ad77, -6.711 + i * 0.326, 0.965, side * 1.91, 0.317, 0.048, 1.85)
    for (let i = 0; i < 23; i++) a.block(i % 2 ? coral : cream, -6.618 + i * 0.51, 1, side * 1.031, 0.509, 0.02, 0.094)
  }
  for (let k = 0; k < 6; k++) {
    const height = 0.165 * (k + 1)
    a.block(k % 2 ? teal : pine, 0, height * 0.5, 2.841 + (5.5 - k) * 0.193, 2.78, height, 0.193)
    a.block(gold, 0, height - 0.028, 2.841 + (6 - k) * 0.193, 2.81, 0.055, 0.029)
  }
  for (const side of sides) {
    const x = side * 1.41
    for (const [z, h] of [
      [3.92, 1.08],
      [2.93, 1.921],
    ]) {
      a.rod(pine, [x, h - 0.87, z], [x, h, z], 0.064)
      a.ell(lamp, x, h, z, 0.12, 0.12, 0.12)
    }
    a.rod(gold, [x, 1.08, 3.92], [x, 1.921, 2.93], 0.051)
  }
  for (const [lo, hi, z] of [
    [-6.75, -1.41, 2.67],
    [1.41, 4.75, 2.67],
    [-6.75, 4.75, -2.67],
  ]) {
    const count = Math.ceil((hi - lo) * 3)
    for (let i = 0; i <= count; i++) {
      const x = lo + ((hi - lo) * i) / count
      a.rod(i % 4 ? teal : pine, [x, 0.99, z], [x, 1.878, z], i % 4 ? 0.031 : 0.073, 6)
      if (i % 4 === 0) a.ell(gold, x, 1.877, z, 0.102, 0.103, 0.102, 7)
    }
    a.rod(gold, [lo, 1.878, z], [hi, 1.878, z], 0.062)
    a.rod(pine, [lo, 1.225, z], [hi, 1.225, z], 0.047)
  }
  for (const x of [-4.26, 4.26]) {
    a.block(pine, x, 2.905, 2.47, 0.35, 3.96, 0.35)
    for (const z of [2.35, 2.62]) a.rod(teal, [x, 1.1, z], [x, 4.91, z], 0.161, 10)
    for (const y of [1.22, 1.62, 3.7, 4.18]) {
      a.block(gold, x, y, 2.47, 0.481, 0.12, 0.609)
      a.ell(lamp, x, y + 0.18, 2.711, 0.082, 0.082, 0.105)
    }
    a.frame(x, 4.99, 2.87, 0, () => citrus(a), 0.87)
  }
  a.frame(0, 0, 2.92, 0, () => {
    for (const [z, w, h, d, color] of [
      [-0.33, 9.56, 1.99, 0.47, pine],
      [-0.124, 9.37, 1.84, 0.219, gold],
      [-0.04, 9.19, 1.714, 0.088, scarlet],
    ]) {
      a.block(color, 0, 5.05, z, w, h, d)
    }
    for (let i = 0; i <= 31; i++)
      for (const side of sides) a.ell(lamp, -4.51 + (i * 9.02) / 31, 5.05 + 0.754 * side, 0.048, 0.056, 0.056, 0.056, 6)
    letters(a)
    a.frame(0, 6.516, -0.481, 0, () => capy(a, 0xdd924d), 1.38)
    a.frame(0, 7.095, -0.51, 0, () => citrus(a), 0.66)
    for (const side of sides) {
      a.ell(0xa36035, side * 0.58, 6.014, 0.079, 0.203, 0.141, 0.16)
      for (let i = 0; i < 3; i++)
        a.rod(
          i === 1 ? coral : gold,
          [side * (1.25 + 0.3 * i), 6.21, 0.058],
          [side * (1.44 + 0.43 * i), 6.622 - 0.13 * i, 0.058],
          0.075,
        )
    }
  })
  a.build(station)
}

function makeCart(index: number) {
  const cart = new T.Group()
  const a = new Art()
  const paint = [coral, teal, orange][index]
  a.block(indigo, 0, 0.18, 0, 1.114, 0.247, 1.567)
  for (const side of sides) {
    for (const z of [-0.47, 0.47]) {
      const x = side * 0.52
      a.rod(dark, [x - 0.083, 0.189, z], [x + 0.083, 0.189, z], 0.124, 11)
      a.ell(gold, side * 0.625, 0.189, z, 0.063, 0.092, 0.092)
      a.rod(pine, [x, 0.217, z], [x, 0.39, z], 0.063)
    }
    a.ell(paint, side * 0.613, 0.682, 0, 0.187, 0.446, 0.997, 14)
    a.ell(cream, side * 0.758, 0.692, 0, 0.058, 0.154, 0.663)
    a.ell(gold, side * 0.798, 0.692, 0, 0.039, 0.068, 0.467)
    a.ell(cream, side * 0.603, 1.066, 0.012, 0.102, 0.065, 0.756)
  }
  a.ell(paint, 0, 0.497, -0.011, 0.782, 0.33, 1.025, 18)
  a.ell(indigo, 0, 0.706, -0.079, 0.586, 0.096, 0.715)
  a.ell(indigo, 0, 1.09, -0.481, 0.605, 0.645, 0.172, 12)
  a.ell(paint, 0, 1.075, -0.541, 0.644, 0.71, 0.148, 14)
  a.ell(0x904837, 0, 1.146, -0.352, 0.513, 0.511, 0.079, 12)
  a.ell(0xc2674a, 0, 0.78, -0.061, 0.544, 0.079, 0.488, 12)
  a.frame(0, 0.818, 0.732, 0, () => capy(a, 0xe49b52, index !== 0), 0.699)
  a.frame(0, 1.12, 0.733, 0, () => citrus(a), 0.34)
  a.rod(dark, [-0.51, 1.136, 0.317], [0.51, 1.136, 0.317], 0.057, 10)
  a.rod(indigo, [-0.362, 1.136, 0.317], [0.362, 1.136, 0.317], 0.069, 10)
  for (const side of sides) {
    a.rod(gold, [side * 0.487, 0.824, 0.5], [side * 0.487, 1.136, 0.317], 0.039)
    a.ell(porcelain, side * 0.482, 1.136, 0.317, 0.063, 0.068, 0.063)
  }
  for (const side of sides) a.ell(strip, side * 0.7, 0.4, 0, 0.03, 0.03, 0.72, 8)
  if (index !== 2) a.block(brass, 0, 0.319, -1.041, 0.183, 0.131, 0.541)
  a.build(cart)
  return cart
}

export function createTrain(scene: T.Scene) {
  const root = new T.Group()
  root.name = coaster.name
  scene.add(root)
  makeStation(root)
  makeRails(root)
  const cars = [0, 1, 2].map((index) => {
    const car = makeCart(index)
    root.add(car)
    const mount = new T.Group()
    mount.position.set(0, 0.845, -0.059)
    car.add(mount)
    const guest = index === 0 ? null : createGuest(154 + index)
    if (guest) mount.add(guest.root)
    return { car, mount, guest }
  })
  function update(t: number, dt: number, progress: number | null, cam: T.Vector3) {
    const d = routeDistance(progress ?? 0)
    for (let i = 0; i < cars.length; i++) {
      const { car, guest } = cars[i]
      placeAlongTrack(d - i * 2.284, car)
      if (guest)
        guest.update(
          t,
          dt,
          progress !== null && progress > 0.484 && progress < 0.88 ? 'joy' : 'sit',
          cam.distanceTo(car.position),
        )
      car.updateMatrixWorld()
    }
  }
  update(0, 0, null, new T.Vector3())
  return { seat: cars[0].mount, update }
}
