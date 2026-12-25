import * as T from 'three'
import type { Triple } from '../core/geometry.ts'
import { pi } from '../core/math.ts'
import { night } from './climate.ts'
import type { Finish } from './grain.ts'
import { led } from './kit.ts'
import { lamp, strip } from './palette.ts'
import { type Axis, finishCode, partsMaterial, plankShift } from './surface.ts'

// Small indexed batches keep the rides' trim, railings and fasteners inexpensive to draw.

type Batch = { pos: number[]; nor: number[]; finish: number[]; col: number[]; idx: number[] }
function emptyBatch(): Batch {
  return { pos: [], nor: [], finish: [], col: [], idx: [] }
}

const bulb = new T.MeshBasicMaterial()
const bulbGlow = [new T.Color(2.9, 1.9, 0.82), new T.Color(3.7, 2.85, 1.8)]
night.follow((dark) => bulb.color.lerpColors(bulbGlow[0], bulbGlow[1], dark))
const box = new T.BoxGeometry()
const balls = new Map<number, T.SphereGeometry>()
const rods = new Map<number, T.CylinderGeometry>()
const up = new T.Vector3(0, 1, 0)
const v = new T.Vector3(),
  n = new T.Vector3(),
  q = new T.Quaternion()
const mat = new T.Matrix4(),
  normal = new T.Matrix3(),
  color = new T.Color()
const xyz = new T.Vector3(),
  scale = new T.Vector3()

export class Art {
  solid = emptyBatch()
  light = emptyBatch()
  strips = emptyBatch()
  base = new T.Matrix4()
  private finish = finishCode('paint')
  private parts = 0
  /** Make everything in `draw` from wood, bark or cloth. The grain runs along one axis of the model. */
  made(finish: Finish, axis: Axis, draw: () => void) {
    const outer = this.finish
    this.finish = finishCode(finish, axis)
    draw()
    this.finish = outer
  }
  frame(x: number, y: number, z: number, yaw: number, draw: () => void, s = 1) {
    const parent = this.base
    this.base = parent
      .clone()
      .multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
      .scale(scale.setScalar(s))
    draw()
    this.base = parent
  }
  add(geo: T.BufferGeometry, c: number, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rot?: T.Quaternion) {
    mat.compose(xyz.set(x, y, z), rot ?? q.identity(), scale.set(w, h, d)).premultiply(this.base)
    normal.getNormalMatrix(mat)
    const b = c === lamp ? this.light : c === strip ? this.strips : this.solid
    const lit = b !== this.solid
    const offset = b.pos.length / 3
    const { position, normal: nor } = geo.attributes
    const finish = this.finish + plankShift(this.parts++)
    if (!lit) color.setHex(c)
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mat)
      b.pos.push(v.x, v.y, v.z)
      if (!lit) {
        n.fromBufferAttribute(nor, i).applyNormalMatrix(normal)
        b.nor.push(n.x, n.y, n.z)
        b.finish.push(finish)
        b.col.push(color.r, color.g, color.b)
      }
    }
    const index = geo.index
    if (index) for (let i = 0; i < index.count; i++) b.idx.push(index.getX(i) + offset)
    else for (let i = 0; i < position.count; i++) b.idx.push(i + offset)
  }
  ell(c: number, x: number, y: number, z: number, w: number, h: number, d: number, seg = 10, tilt = 0) {
    if (!balls.has(seg)) balls.set(seg, new T.SphereGeometry(1, seg, Math.max(3, Math.round(seg * 0.62))))
    this.add(balls.get(seg)!, c, x, y, z, w, h, d, q.setFromAxisAngle(n.set(0, 0, 1), tilt))
  }
  block(c: number, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
    this.add(box, c, x, y, z, w, h, d, q.setFromAxisAngle(n.set(0, 0, 1), tilt))
  }
  rod(c: number, a: Triple, b: Triple, r: number, seg = 7) {
    if (!rods.has(seg)) rods.set(seg, new T.CylinderGeometry(1, 1, 1, seg, 1, true))
    v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const length = v.length()
    this.add(
      rods.get(seg)!,
      c,
      (a[0] + b[0]) * 0.5,
      (a[1] + b[1]) * 0.5,
      (a[2] + b[2]) * 0.5,
      r,
      length,
      r,
      q.setFromUnitVectors(up, v.normalize()),
    )
  }
  pipe(c: number, path: Triple[], r: number, segments = 12, radial = 6) {
    this.add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map((a) => new T.Vector3(...a))), segments, r, radial), c)
  }
  disc(c: number, y: number, r: number, h: number, top = r, seg = 48) {
    this.add(new T.CylinderGeometry(top, r, h, seg), c, 0, y, 0)
  }
  rim(c: number, y: number, r: number, w: number, seg = 64) {
    this.add(new T.TorusGeometry(r, w, 5, seg), c, 0, y, 0, 1, 1, 1, q.setFromAxisAngle(n.set(1, 0, 0), pi / 2))
  }
  hoop(c: number, z: number, r: number, w: number, seg = 80) {
    this.add(new T.TorusGeometry(r, w, 6, seg), c, 0, 0, z)
  }
  lathe(c: number, profile: [number, number][], segments = 32) {
    this.add(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        segments,
      ),
      c,
    )
  }
  // Parametric cloth, painted wedges and porcelain panels. u increases clockwise from +Z.
  surface(c: number, cols: number, rows: number, point: (u: number, v: number) => Triple, reverse = false) {
    const geo = new T.BufferGeometry()
    const positions: number[] = [],
      indices: number[] = []
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          f = j / rows
        positions.push(...point(u, f))
        if (i === cols || j === rows) continue
        const a = j * (cols + 1) + i,
          b = a + 1,
          d = a + cols + 1,
          e = d + 1
        if (reverse) indices.push(a, d, b, d, e, b)
        else indices.push(a, b, d, d, b, e)
      }
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    this.add(geo, c)
  }
  build(parent: T.Object3D, cast = true) {
    for (const [b, m] of [
      [this.solid, partsMaterial],
      [this.light, bulb],
      [this.strips, led],
    ] as const) {
      if (b.pos.length === 0) continue
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3))
      if (b === this.solid) {
        geo.setAttribute('normal', new T.Float32BufferAttribute(b.nor, 3))
        geo.setAttribute('color', new T.Float32BufferAttribute(b.col, 3))
        geo.setAttribute('finish', new T.Float32BufferAttribute(b.finish, 1))
      }
      geo.setIndex(b.idx)
      const mesh = new T.Mesh(geo, m)
      mesh.castShadow = cast && b === this.solid
      mesh.receiveShadow = b === this.solid
      parent.add(mesh)
    }
    this.solid = emptyBatch()
    this.light = emptyBatch()
    this.strips = emptyBatch()
  }
}
