import * as T from 'three'
import type { Triple } from '../core/geometry.ts'
import { tau } from '../core/math.ts'
import { dice } from '../core/random.ts'

type Form = {
  finish?: number
  rotation?: Triple
  // The exponent controls the progression from a round sphere to a squircle.
  exponent?: number
  taper?: number
  detail?: number
  hairs?: number
  shadow?: number
}
const power = (v: number, n: number) => (n === 1 ? v : Math.sign(v) * Math.pow(Math.abs(v), n))
const palette = new Map<number, T.Color>()
function shade(color: number) {
  let c = palette.get(color)
  if (!c) {
    c = new T.Color(color)
    palette.set(color, c)
  }
  return c
}

export class Sculpt {
  q: number
  private random = dice(23)
  private points: number[] = []
  private normals: number[] = []
  private rgb: number[] = []
  private joint: number[] = []
  private uvs: number[] = []
  private finishes: number[] = []
  private tris: number[] = []

  constructor(quality: number) {
    this.q = quality
  }

  private vertex(
    j: number,
    p: T.Vector3,
    n: T.Vector3,
    tint: T.Color,
    light: number,
    u: number,
    v: number,
    finish: number,
  ) {
    this.points.push(p.x, p.y, p.z)
    this.normals.push(n.x, n.y, n.z)
    this.rgb.push(Math.min(255, tint.r * light), Math.min(255, tint.g * light), Math.min(255, tint.b * light))
    this.joint.push(j, 0, 0, 0)
    this.uvs.push(u, v)
    this.finishes.push(finish)
  }

  form(j: number, color: number, center: Triple, radii: Triple, spec: Form = {}) {
    const [rx, ry, rz] = radii
    const { detail = 1, exponent = 1, taper = 0, finish = 0, hairs = 0, shadow = 0 } = spec
    const width = Math.max(6, 2 * Math.round([3.5, 5.5, 8][this.q] * detail))
    const rows = Math.max(4, Math.round(width * 0.67))
    const repeat = Math.max(1, Math.round((rx + rz) * 5.5))
    const base = this.points.length / 3
    const tint = shade(color),
      ctr = new T.Vector3(...center)
    const quat = spec.rotation && new T.Quaternion().setFromEuler(new T.Euler(...spec.rotation))
    const p = new T.Vector3(),
      n = new T.Vector3()
    function evalPoint(a: number, b: number) {
      const h = power(Math.sin(b), exponent),
        r = power(Math.cos(b), exponent)
      const x = power(Math.sin(a), exponent) * r,
        z = power(Math.cos(a), exponent) * r
      p.set(rx * x * (1 + taper * h), ry * h, rz * z * (1 + taper * h))
      const inv = 2 / exponent
      n.set(power(x, inv - 1) / rx, power(h, inv - 1) / ry, power(z, inv - 1) / rz)
      n.y -= (taper * (n.x * x * rx + n.z * z * rz)) / ry
      n.normalize()
      if (quat) {
        p.applyQuaternion(quat)
        n.applyQuaternion(quat)
      }
      p.add(ctr)
    }
    for (let b = 0; b <= rows; ++b)
      for (let a = 0; a <= width; ++a) {
        evalPoint((a / width) * tau, (b / rows - 0.5) * Math.PI)
        const light = 255 * (1 - 0.22 * Math.max(0, -n.y) - shadow * Math.max(0, n.y))
        this.vertex(j, p, n, tint, light, (repeat * a) / width, (b / rows) * ry * 5.8, finish)
        if (b === rows || a === width) continue
        const ix = base + a + b * (width + 1)
        if (b !== 0) this.tris.push(ix, ix + 1, ix + width + 1)
        if (b !== rows - 1) this.tris.push(ix + width + 1, ix + 1, ix + width + 2)
      }
    if (hairs && this.q === 2) {
      // Fine silhouette-breaking guard hairs, directed down and back.
      const side = new T.Vector3(),
        end = new T.Vector3(),
        dir = new T.Vector3()
      for (let k = 0; k < hairs; ++k) {
        const a = this.random() * tau,
          b = Math.asin(this.random() * 2 - 1)
        evalPoint(a, b)
        dir.set((this.random() - 0.5) * 0.53, -0.89, -0.58)
        dir.addScaledVector(n, -dir.dot(n)).normalize()
        side.crossVectors(n, dir).multiplyScalar(0.0013 + this.random() * 0.0015)
        const len = 0.009 + this.random() * 0.016,
          i = this.points.length / 3
        end
          .copy(p)
          .addScaledVector(n, len * 0.51)
          .addScaledVector(dir, len)
        const l = (192 + this.random() * 92) * (1 - 0.19 * Math.max(0, -n.y))
        this.vertex(j, p.sub(side), n, tint, l, 0, 0, 0)
        this.vertex(j, p.addScaledVector(side, 2), n, tint, l, 0, 0, 0)
        this.vertex(j, end, n, tint, l * 1.15, 0, 0, 0)
        this.tris.push(i, i + 2, i + 1)
      }
    }
  }

  cord(j: number, color: number, path: Triple[], radius: number, smooth = false, finish = 0) {
    const ctrl = path.map((p) => new T.Vector3(...p))
    const line = smooth && this.q ? new T.CatmullRomCurve3(ctrl).getPoints((path.length - 1) * this.q * 2) : ctrl
    const sides = this.q === 2 ? 6 : 4
    const dn = new T.Vector3(),
      b = new T.Vector3(),
      a = new T.Vector3()
    const p = new T.Vector3(),
      n = new T.Vector3()
    for (let l = 0; l < line.length; ++l) {
      dn.subVectors(line[Math.min(l + 1, line.length - 1)], line[Math.max(0, l - 1)]).normalize()
      if (!l) a.set(Math.abs(dn.y) > 0.9 ? 1 : 0, Math.abs(dn.y) > 0.9 ? 0 : 1, 0)
      b.crossVectors(dn, a).normalize()
      a.crossVectors(b, dn)
      const base = this.points.length / 3
      for (let i = 0; i < sides; ++i) {
        n.copy(a)
          .multiplyScalar(Math.cos((i * tau) / sides))
          .addScaledVector(b, Math.sin((i * tau) / sides))
        p.copy(line[l]).addScaledVector(n, radius)
        this.vertex(j, p, n, shade(color), 255, i / sides, l * 0.1, finish)
        if (l) {
          const f = base + i,
            g = base + ((i + 1) % sides)
          this.tris.push(f - sides, g - sides, f, f, g - sides, g)
        }
      }
    }
  }

  mesh() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geo.setAttribute('color', new T.Uint8BufferAttribute(this.rgb, 3, true))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2))
    geo.setAttribute('finish', new T.Uint8BufferAttribute(this.finishes, 1))
    geo.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.joint, 4))
    const weights = new Uint8Array(this.joint.length)
    for (let i = 0; i < weights.length; i += 4) weights[i] = 255
    geo.setAttribute('skinWeight', new T.Uint8BufferAttribute(weights, 4, true))
    geo.setIndex(this.tris)
    return geo
  }
}
