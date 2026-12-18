// Small indexed batches keep the rides' trim, railings and fasteners inexpensive to draw.
import * as T from 'three'

export const pi = Math.PI
export const tau = pi * 2
export const { sin, cos } = Math
export const gold = 0xf9b84c,
  brass = 0xb36b36,
  cream = 0xfff0cb,
  porcelain = 0xfffae8
export const coral = 0xe55045,
  teal = 0x179e9d,
  pine = 0x125563,
  mint = 0x84dfc7
export const peach = 0xff9172,
  dark = 0x44242a,
  orange = 0xff9028,
  leaf = 0x6cba59
export const lamp = -1
export type Point = [number, number, number]
type Batch = { pos: number[]; nor: number[]; uv: number[]; col: number[]; idx: number[] }
function emptyBatch(): Batch {
  return { pos: [], nor: [], uv: [], col: [], idx: [] }
}

function makeGrain() {
  let seed = 77
  const size = 128
  const texels = new Uint8Array(size * size)
  for (let i = 0; i < texels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    texels[i] = seed >>> 24
  }
  const map = new T.DataTexture(texels, size, size, T.RedFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipMapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}
const enamel = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.45,
  metalness: 0.12,
  bumpMap: makeGrain(),
  bumpScale: 0.003,
})
const bulb = new T.MeshBasicMaterial({ color: new T.Color(2.9, 1.9, 0.82) })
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
  base = new T.Matrix4()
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
    const b = c === lamp ? this.light : this.solid
    const offset = b.pos.length / 3
    const { position, normal: nor, uv } = geo.attributes
    if (c !== lamp) color.setHex(c)
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mat)
      b.pos.push(v.x, v.y, v.z)
      if (c !== lamp) {
        n.fromBufferAttribute(nor, i).applyNormalMatrix(normal)
        b.nor.push(n.x, n.y, n.z)
        b.uv.push(uv.getX(i), uv.getY(i))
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
  rod(c: number, a: Point, b: Point, r: number, seg = 7) {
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
  pipe(c: number, path: Point[], r: number, segments = 12, radial = 6) {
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
  surface(c: number, cols: number, rows: number, point: (u: number, v: number) => Point, reverse = false) {
    const geo = new T.BufferGeometry()
    const positions: number[] = [],
      uvs: number[] = [],
      indices: number[] = []
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          f = j / rows
        positions.push(...point(u, f))
        uvs.push(u, f)
        if (i === cols || j === rows) continue
        const a = j * (cols + 1) + i,
          b = a + 1,
          d = a + cols + 1,
          e = d + 1
        if (reverse) indices.push(a, d, b, d, e, b)
        else indices.push(a, b, d, d, b, e)
      }
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    this.add(geo, c)
  }
  build(parent: T.Object3D, cast = true) {
    for (const [b, m] of [
      [this.solid, enamel],
      [this.light, bulb],
    ] as const) {
      if (b.pos.length === 0) continue
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3))
      if (b === this.solid) {
        geo.setAttribute('normal', new T.Float32BufferAttribute(b.nor, 3))
        geo.setAttribute('color', new T.Float32BufferAttribute(b.col, 3))
        geo.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
      }
      geo.setIndex(b.idx)
      const mesh = new T.Mesh(geo, m)
      mesh.castShadow = cast && b === this.solid
      mesh.receiveShadow = b === this.solid
      parent.add(mesh)
    }
    this.solid = emptyBatch()
    this.light = emptyBatch()
  }
}

export function citrus(a: Art) {
  a.ell(orange, 0, 0.44, 0, 0.57, 0.47, 0.54, 16)
  a.rod(brass, [0, 0.86, 0], [-0.04, 1.08, 0], 0.042)
  a.ell(leaf, 0.26, 1.04, 0, 0.38, 0.1, 0.15, 10, 0.34)
  a.ell(0x398c53, -0.22, 0.97, 0, 0.28, 0.066, 0.13, 10, -0.2)
  a.ell(cream, -0.215, 0.64, 0.435, 0.072, 0.04, 0.024, 7, 0.38)
}

// A little festival mascot for signs, carved mounts and china.
export function capy(a: Art, c: number, closed = false) {
  a.ell(c, 0, 0, 0, 0.67, 0.565, 0.58, 14)
  for (const side of [-1, 1]) {
    a.ell(c, 0.465 * side, 0.4, -0.04, 0.16, 0.185, 0.115, 9, -0.35 * side)
    a.ell(0x804130, 0.47 * side, 0.425, 0.043, 0.095, 0.11, 0.055, 8, -0.35 * side)
    if (closed) {
      a.pipe(
        dark,
        [
          [0.244 * side, 0.074, 0.526],
          [0.326 * side, 0.045, 0.504],
          [0.41 * side, 0.086, 0.454],
        ],
        0.022,
        5,
        5,
      )
    } else {
      a.ell(dark, 0.315 * side, 0.07, 0.508, 0.048, 0.059, 0.032, 8)
      a.ell(porcelain, 0.315 * side - 0.009, 0.085, 0.535, 0.013, 0.015, 0.008, 6)
    }
    a.ell(peach, 0.393 * side, -0.051, 0.464, 0.089, 0.043, 0.034, 7)
  }
  a.ell(0xbb7147, 0, -0.145, 0.502, 0.29, 0.21, 0.183, 12)
  a.ell(dark, 0, -0.076, 0.681, 0.106, 0.051, 0.025, 8)
  a.rod(dark, [0, -0.081, 0.686], [0, -0.16, 0.686], 0.014, 5)
  for (const s of [-1, 1])
    a.pipe(
      dark,
      [
        [0, -0.16, 0.681],
        [s * 0.063, -0.181, 0.673],
        [s * 0.108, -0.156, 0.669],
      ],
      0.012,
      4,
      5,
    )
}

export function rail(a: Art, r: number, accent: number) {
  const count = Math.ceil(r * 3)
  const span = (tau - 3 / r) / count
  for (let i = 0; i <= count; i++) {
    const theta = 1.5 / r + i * span
    a.frame(sin(theta) * r, 0, cos(theta) * r, theta, () => {
      const big = i === 0 || i === count
      const w = big ? 0.19 : 0.11
      a.block(pine, 0, 0.5, 0, w, 0.94, w)
      a.block(gold, 0, 0.15, 0, w * 1.42, 0.18, w * 1.42)
      a.block(gold, 0, 0.945, 0, w * 1.55, 0.088, w * 1.55)
      a.ell(big ? lamp : accent, 0, big ? 1.16 : 1.07, 0, w * 0.84, w * 0.9, w * 0.84, 8)
      if (i === count) return
      const dx = sin(span) * r,
        dz = (cos(span) - 1) * r
      for (const h of [0.24, 0.91]) a.rod(h > 0.5 ? gold : pine, [0, h, 0], [dx, h, dz], h > 0.5 ? 0.051 : 0.039, 7)
      for (let j = 1; j <= 4; j++) {
        const f = j / 5
        a.rod(teal, [dx * f, 0.24, dz * f], [dx * f, 0.91, dz * f], 0.019, 5)
      }
      a.block(accent, dx * 0.5, 0.58, dz * 0.5, 0.38, 0.38, 0.074, pi / 4)
      a.block(cream, dx * 0.5, 0.58, dz * 0.5 + 0.045, 0.225, 0.225, 0.04, pi / 4)
      a.ell(gold, dx * 0.5, 0.58, dz * 0.5 + 0.074, 0.074, 0.074, 0.038, 6)
    })
  }
}

export function deck(a: Art, r: number, accent: number) {
  a.disc(pine, 0.126, r, 0.22, r, 80)
  a.disc(gold, 0.245, r, 0.062, r, 80)
  a.disc(accent, 0.328, r, 0.11, r - 0.035, 80)
  a.disc(cream, 0.401, r - 0.035, 0.048, r - 0.1, 80)
  a.rim(gold, 0.417, r - 0.06, 0.032, 80)
  for (let i = 0; i < 44; i++) {
    const theta = (i * tau) / 44
    const end = ((i + 1) * tau) / 44
    a.ell(lamp, r * sin(theta), 0.332, r * cos(theta), 0.05, 0.05, 0.05, 6)
    a.surface(
      i % 2 === 0 ? 0xf9d49a : 0xf2c188,
      3,
      1,
      (u, v) => {
        const t = theta + (end - theta) * u
        const d = 0.05 + (r - 0.2) * v
        return [sin(t) * d, 0.427, cos(t) * d]
      },
      true,
    )
  }
  a.rim(accent, 0.425, r - 0.25, 0.04, 80)
  a.rim(gold, 0.425, r - 0.38, 0.025, 80)
}

export function step(a: Art, z: number, w: number) {
  for (let i = 0; i < 3; i++) {
    const depth = 1.02 - i * 0.34
    a.block(i === 2 ? teal : pine, 0, 0.14 * i + 0.07, z - depth * 0.5, w, 0.14, depth)
    a.block(gold, 0, 0.14 * i + 0.128, z - 0.01, w, 0.045, 0.054)
    z -= 0.34
  }
}
