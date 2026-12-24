import * as T from 'three'
import { random } from '../core/random.ts'

export function paint(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, repeat = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!, size)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.setScalar(repeat)
  t.anisotropy = 8
  return t
}

export function paving() {
  const rnd = random(983)
  const map = paint(1024, (c, n) => {
    c.fillStyle = '#b29072'
    c.fillRect(0, 0, n, n)
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 8; i++) {
        const x = i * 128 + (j % 2) * 64,
          y = j * 64
        const h = 27 + rnd() * 8,
          s = 45 + rnd() * 16,
          l = 73 + rnd() * 12
        const fill = c.createLinearGradient(x, y, x + 10, y + 64)
        fill.addColorStop(0, '#fff1cb')
        fill.addColorStop(0.075, `hsl(${h},${s}%,${l + 2}%)`)
        fill.addColorStop(0.91, `hsl(${h},${s}%,${l}%)`)
        fill.addColorStop(1, `hsl(${h},${s}%,${l - 14}%)`)
        c.fillStyle = fill
        c.beginPath()
        c.roundRect(x + 1, y + 1, 126, 62, 5 + rnd() * 4)
        c.fill()
        for (let k = 0; k < 22; k++) {
          c.fillStyle = k % 2 ? '#fffce134' : '#8744110d'
          c.beginPath()
          c.arc(x + rnd() * 126, y + rnd() * 62, 0.4 + rnd() * 2.1, 0, Math.PI * 2)
          c.fill()
        }
      }
    const im = c.getImageData(0, 0, n, n)
    for (let i = 0; i < im.data.length; i += 4) {
      const a = 18 * (rnd() - 0.5)
      for (let k = 0; k < 3; k++) im.data[i + k] += a
    }
    c.putImageData(im, 0, 0)
  })
  map.repeat.set(10, 8)
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.012, roughness: 0.87 })
}

export function soil() {
  const rnd = random(14)
  const map = paint(512, (c, s) => {
    c.fillStyle = '#92bf52'
    c.fillRect(0, 0, s, s)
    for (let i = 0; i < 45000; i++) {
      c.fillStyle = ['#e0e87172', '#ffeda24d', '#3879366e', '#3287545d'][i % 4]
      const x = rnd() * s,
        y = rnd() * s
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 4, y - 1)
      c.lineTo(x + rnd() * 8 - 4, y - rnd() * 11)
      c.fill()
    }
  })
  return new T.MeshStandardMaterial({ map })
}
let contact: T.MeshBasicMaterial | undefined
export function occlusion() {
  if (contact) return contact
  const pixels = new Uint8Array(128 * 128 * 4)
  for (let i = 0; i < 128 * 128; i++) {
    const r = Math.hypot((i % 128) - 63.5, Math.floor(i / 128) - 63.5) / 64
    pixels.set([78, 32, 21, Math.max(0, Math.round((1 - r) * 235))], 4 * i)
  }
  const tex = new T.DataTexture(pixels, 128, 128)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return (contact = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }))
}
export function shadow(m: T.Material, x: number, z: number, w: number, d: number, y = 0.028) {
  const obj = new T.Mesh(flat, m)
  obj.scale.set(w, d, 1)
  obj.position.set(x, y, z)
  obj.rotation.x = -Math.PI / 2
  return obj
}
const flat = new T.PlaneGeometry()
const primitives = {
  cube: new T.BoxGeometry(),
  ball: new T.SphereGeometry(1, 14, 9),

  bud: new T.SphereGeometry(1, 6, 4),
  twig: new T.CylinderGeometry(1, 1, 1, 8),
  cone: new T.ConeGeometry(1, 1, 9),
  pole: new T.CylinderGeometry(0.74, 1, 1, 9),
  disk: new T.CylinderGeometry(1, 1, 1, 48),
  sparkle: new T.OctahedronGeometry(),
  pennant: new T.ConeGeometry(1, 1, 3),
}

type Shape = keyof typeof primitives
const yAxis = new T.Vector3(0, 1, 0)
export class Batch {
  private shapes = new Map<string, { shape: Shape; matrices: T.Matrix4[]; colors: T.Color[] }>()
  private obj = new T.Object3D()
  add(
    shape: Shape,
    color: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.obj.position.set(x, y, z)
    this.obj.scale.set(w, h, d)
    this.obj.rotation.set(rx, ry, rz, 'YXZ')
    this.push(shape, color)
  }
  rod(color: T.ColorRepresentation, r: number, a: number[], b: number[], shape: Shape = 'twig') {
    const dir = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    this.obj.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
    this.obj.scale.set(r, dir.length(), r)
    this.obj.quaternion.setFromUnitVectors(yAxis, dir.normalize())
    this.push(shape, color)
  }
  private push(shape: Shape, color: T.ColorRepresentation) {
    // Cluster dense vegetation into independently culled groups.
    const { x, z } = this.obj.position
    const key =
      shape === 'bud' || shape === 'sparkle' || shape === 'ball'
        ? shape + ':' + Math.floor(x / 16) + ':' + Math.floor(z / 16)
        : shape
    if (!this.shapes.has(key)) this.shapes.set(key, { shape, matrices: [], colors: [] })
    const b = this.shapes.get(key)!
    this.obj.updateMatrix()
    b.matrices.push(this.obj.matrix.clone())
    b.colors.push(new T.Color(color))
  }
  build(group: T.Object3D, castShadow = true, mat: T.Material = new T.MeshStandardMaterial({ roughness: 0.83 })) {
    for (const { shape, matrices, colors } of this.shapes.values()) {
      const mesh = new T.InstancedMesh(primitives[shape], mat, matrices.length)
      matrices.forEach((m, i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, colors[i])
      })
      mesh.castShadow = castShadow
      mesh.receiveShadow = true
      group.add(mesh)
    }
    this.shapes.clear()
  }
}
