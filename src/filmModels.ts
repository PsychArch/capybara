import * as T from 'three'
import { createCapybara } from './characters.ts'
import {
  Art,
  capy,
  citrus,
  cream,
  coral,
  dark,
  gold,
  lamp,
  mint,
  orange,
  peach,
  pine,
  porcelain,
  teal,
  pi,
  tau,
  sin,
  cos,
} from './rideArt.ts'
import { painting } from './fixtureKit.ts'

// A tiny amphibious propeller plane with a citrus spinner and folding pontoons.
export function skipper() {
  const group = new T.Group(),
    prop = new T.Group(),
    a = new Art()
  const pilot = createCapybara(0, 'player')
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

export function nova(tint: number) {
  const group = new T.Group(),
    shape = new T.Shape()
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 0.54 : 1.15
    return new T.Vector2(sin((i * pi) / 5) * r, cos((i * pi) / 5) * r)
  })
  const start = points[9].clone().lerp(points[0], 0.5)
  shape.moveTo(start.x, start.y)
  for (let i = 0; i < 10; i++) {
    const point = points[i],
      end = point.clone().lerp(points[(i + 1) % 10], 0.5)
    shape.quadraticCurveTo(point.x, point.y, end.x, end.y)
  }
  const geometry = new T.ExtrudeGeometry(shape, {
    bevelSize: 0.09,
    bevelThickness: 0.127,
    bevelSegments: 4,
    depth: 0.22,
    curveSegments: 7,
  })
  geometry.center()
  const body = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.55, roughness: 0.41 }),
  )
  group.add(body)
  const a = new Art()
  for (const s of [-1, 1]) {
    a.ell(dark, 0.199 * s, 0.04, 0.245, 0.055, 0.093, 0.033, 12)
    a.ell(lamp, 0.199 * s - 0.014, 0.076, 0.275, 0.022, 0.023, 0.012)
    a.ell(peach, 0.306 * s, -0.073, 0.244, 0.089, 0.043, 0.019, 10)
  }
  a.pipe(
    dark,
    [
      [-0.092, -0.086, 0.244],
      [0, -0.135, 0.245],
      [0.092, -0.086, 0.244],
    ],
    0.017,
  )
  a.build(group, false)
  return group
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

// Camera-space velvet and velvet-backed seats create a physical proscenium.
// The camera passes through the opening after the title.
export function auditorium(camera: T.Camera) {
  const group = new T.Group(),
    seats = new T.Group()
  camera.add(group)
  group.add(seats)
  const a = new Art()
  const drapes = [-1, 1].map((side) => {
    const cloth = new T.Group()
    for (let i = 0; i < 23; i++) {
      const x = side * (i * 0.119 + 0.055)
      a.ell(i % 2 ? 0xab1337 : 0x851535, x, 0, 0, 0.117, 1.96, 0.078, 12)
      a.ell(i % 2 ? gold : 0xd98132, x, -0.805, 0.023, 0.116, 0.056, 0.068, 9)
    }
    a.block(gold, 0, 0, 0.072, 0.024, 2.4, 0.012)
    a.build(cloth, false)
    group.add(cloth)
    return cloth
  })
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.51
    a.ell(pine, x, -0.884, 0.22, 0.249, 0.267, 0.09, 13)
    a.ell(0x193150, x, -0.897, 0.245, 0.235, 0.242, 0.094, 13)
    a.frame(x, -0.712, 0.135, pi, () => capy(a, i % 2 ? 0x914422 : 0xbc7349), 0.243)
    if (i % 3 === 0) a.frame(x, -0.583, 0.136, 0, () => citrus(a), 0.106)
    a.ell(gold, x, -0.799, 0.339, 0.045, 0.025, 0.011)
  }
  a.build(seats, false)
  const titles = ['Star Skipper', 'The End'].map((text) => {
    const texture = painting(1024, 1024, (ctx) => {
      ctx.font = '700 137px Fredoka,sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 23
      ctx.strokeStyle = '#591620'
      ctx.strokeText(text, 512, 526)
      ctx.fillStyle = '#ffac3c'
      ctx.fillText(text, 512, 526)
      ctx.fillStyle = '#fff3ca'
      ctx.fillText(text, 512, 507)
      ctx.fillStyle = '#ffd352'
      for (const y of [394, 655]) {
        ctx.fillRect(296, y, 432, 5)
        for (const x of [263, 761]) {
          ctx.beginPath()
          ctx.arc(x, y + 2, 9, 0, tau)
          ctx.fill()
        }
      }
    })
    const label = new T.Mesh(
      new T.PlaneGeometry(1.36, 1.36),
      new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    )
    label.position.set(0, 0, 0.38)
    group.add(label)
    return label
  })
  return (opening: number, outro: boolean, aspect: number, halfHeight: number) => {
    group.visible = opening < 1
    if (!group.visible) return
    group.position.z = -3
    group.scale.set((halfHeight * aspect) / 1.76, halfHeight, halfHeight)
    drapes[0].position.x = -opening * 2
    drapes[1].position.x = opening * 2
    seats.position.y = -opening * 0.52
    titles.forEach((title, i) => {
      title.visible = i === Number(outro)
      title.material.opacity = Math.max(0, 1 - 4 * opening)
      title.scale.x = Math.min(1, 1.76 / aspect)
    })
  }
}
