import * as T from 'three'
import { Art } from '../art/art.ts'
import { print } from '../art/kit.ts'
import { text } from '../art/lettering.ts'
import { brass, coral, cream, gold, mint, peach, pine, strip, teal } from '../art/palette.ts'
import { pi } from '../core/math.ts'
import { cubbies, room, shower } from './swimDay.ts'

export function changingRoom(scene: T.Group) {
  const b = new Art()
  const { front, z, bay } = room
  const blue = 0x1054b8
  const sign = print(1536, 320, (ctx) => {
    text(ctx, 'Capy Changing Room', 768, 115, 153, '#fff9df', 1450)
    ctx.lineWidth = 18
    ctx.lineCap = 'round'
    for (const y of [222, 269]) {
      ctx.strokeStyle = y === 222 ? '#fff9df' : '#73edff'
      ctx.beginPath()
      ctx.moveTo(48, y)
      for (let x = 48; x < 1488; x += 180) ctx.bezierCurveTo(x + 60, y - 58, x + 120, y + 58, x + 180, y)
      ctx.stroke()
    }
  })
  function board(
    x: number,
    y: number,
    depth: number,
    yaw: number,
    w: number,
    h: number,
    material: T.Material,
    color: number,
  ) {
    b.frame(x, y, depth, yaw, () => {
      b.block(gold, 0, 0, 0, w + 0.12, h + 0.12, 0.12)
      b.block(color, 0, 0, 0.05, w, h, 0.09)
    })
    const face = new T.Mesh(new T.PlaneGeometry(w, h), material)
    face.rotation.y = yaw
    face.position.set(x + Math.sin(yaw) * 0.1, y, depth + Math.cos(yaw) * 0.1)
    scene.add(face)
  }
  board(front, 3.34, z, pi / 2, 5.1, 1.04, sign, blue)
  board(front - 0.4, 2.52, 2.66, -1.8, 2.25, 0.65, sign, blue)
  b.rod(brass, [front - 0.29, 2.52, 2.66], [front - 0.52, 2.52, 4.2], 0.065)
  b.block(mint, front - 1.21, 1.37, z, 0.14, 2.74, 6 * bay)
  for (let i = -3; i <= 3; i++) b.block(cream, front - 0.58, 1.37, z + i * bay, 1.3, 2.74, 0.1)
  for (let i = 0; i < 24; i++) {
    const center = z - 3 * bay + ((i + 0.5) * bay) / 4
    b.block(i % 2 ? cream : teal, front - 0.51, 2.82, center, 1.64, 0.16, bay / 4)
  }
  b.block(strip, front + 0.3, 2.725, z, 0.045, 0.03, 6 * bay)
  const badge = (name: string) => print(512, 160, (ctx) => text(ctx, name, 256, 80, 128, '#fff9df', 470))
  board(shower.x, 2.29, shower.z, pi / 2, 1.28, 0.4, badge('Shower'), blue)
  b.block(mint, shower.x, 0.025, shower.z, 1.32, 0.05, 1.28)
  b.pipe(
    brass,
    [
      [40.61, 0, shower.z],
      [40.61, 2.17, shower.z],
      [shower.x, 2.17, shower.z],
    ],
    0.055,
  )
  b.ell(teal, shower.x, 2.04, shower.z, 0.26, 0.08, 0.26)
  for (const side of [-1, 1]) {
    const name = side < 0 ? 'Boys' : 'Girls'
    const label = print(640, 160, (ctx) => text(ctx, name, 320, 80, 146, '#fff9df', 580))
    board(front + 0.04, 2.49, z + side * bay, pi / 2, 2.67, 0.52, label, side < 0 ? pine : 0xaf3556)
    const bench = z + side * 2.5 * bay
    board(front, 1.94, bench, pi / 2, 1.2, 0.38, badge('Towels'), pine)
    b.frame(front - 0.34, 0, bench, pi / 2, () => {
      b.block(brass, 0, 0.51, 0, 1.26, 0.12, 0.66)
      b.block(pine, 0, 1.62, -0.51, 1.23, 0.18, 0.09)
      for (const x of [-0.47, 0.47]) b.block(pine, x, 0.23, 0, 0.1, 0.46, 0.48)
      for (const x of [-0.4, 0, 0.4]) {
        b.pipe(
          gold,
          [
            [x, 1.62, -0.46],
            [x, 1.46, -0.33],
            [x, 1.57, -0.21],
          ],
          0.035,
        )
        b.ell(gold, x, 1.57, -0.21, 0.055, 0.055, 0.055)
      }
      for (const i of [0, 1, 2]) b.block([teal, cream, peach][i], -0.19, 0.63 + i * 0.12, 0, 0.71, 0.12, 0.49)
    })
  }
  b.build(scene)
  const curtains = new Map<number, T.Group>()
  for (const center of cubbies) {
    const curtain = new T.Group()
    curtain.position.set(front, 0, center - bay / 2 + 0.05)
    for (let i = 0; i < 10; i++) {
      const color = center < z ? (i % 2 ? teal : mint) : i % 2 ? coral : peach
      b.ell(gold, 0, 2.14, 0.065 + i * 0.13, 0.04, 0.06, 0.04)
      b.block(color, (i % 2) * 0.032, 1.12, 0.065 + i * 0.13, 0.09, 2, 0.14)
      b.block(cream, 0.09, 0.29, 0.065 + i * 0.13, 0.04, 0.07, 0.14)
    }
    b.build(curtain)
    scene.add(curtain)
    curtains.set(center, curtain)
  }
  const spray = new T.Group()
  for (let i = 0; i < 24; i++)
    b.ell(0x64dfff, Math.sin(i * 2.4) * 0.39, i / 14, Math.cos(i * 2.4) * 0.39, 0.032, 0.105, 0.032)
  b.build(spray)
  scene.add(spray)
  const towel = new T.Group()
  b.block(cream, 0, 0, 0, 0.84, 0.58, 0.6)
  for (const y of [-0.21, 0.21]) b.block(teal, 0, y, 0, 0.85, 0.055, 0.61)
  b.build(towel)
  scene.add(towel)
  spray.visible = towel.visible = false
  // In winter a pair of skates hangs from every hook, ready to borrow.
  const skates = new T.Group()
  for (const side of [-1, 1])
    b.frame(front - 0.34, 0, z + side * 2.5 * bay, pi / 2, () => {
      for (const [i, x] of [-0.4, 0, 0.4].entries())
        for (const foot of [-1, 1])
          b.frame(x + foot * 0.075, 1.2 - (foot > 0 ? 0.05 : 0), -0.1, 0, () => {
            const color = [cream, coral, teal][i]
            b.rod(cream, [0, 0.22, 0], [-foot * 0.075, 0.38, -0.08], 0.008)
            b.block(color, 0, 0.12, -0.05, 0.11, 0.22, 0.13)
            b.ell(color, 0, 0.03, 0.03, 0.062, 0.062, 0.14)
            for (const at of [-0.06, 0.09]) b.block(brass, 0, -0.055, at, 0.02, 0.07, 0.03)
            b.block(0xdfe9f2, 0, -0.1, 0.02, 0.016, 0.035, 0.31)
          })
    })
  b.build(skates)
  scene.add(skates)
  return {
    skates,
    curtain(center: number, open: number) {
      curtains.get(center)!.scale.z = 1 - 0.92 * open
    },
    wash(action: string, p: T.Vector3, t: number) {
      spray.visible = action === 'shower'
      spray.position.set(p.x, 0.36 - ((t * 2) % 0.3), p.z)
      towel.visible = action === 'dry'
      towel.position.set(p.x, 0.72 + Math.sin(t * 15) * 0.14, p.z)
    },
  }
}
