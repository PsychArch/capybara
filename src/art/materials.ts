import * as T from 'three'
import { surfaced } from './surface.ts'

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
/** Painted scenery, unless a batch is built from another material. */
let paintwork: T.Material | undefined
const plain = () => (paintwork ??= surfaced(new T.MeshStandardMaterial({ roughness: 0.7 }), 'paint'))
const flat = new T.PlaneGeometry()
/** A lumpy ball, for distant treetops. */
function puffGeometry() {
  const geometry = new T.SphereGeometry(1, 12, 8)
  const p = geometry.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const lump = 1 + 0.13 * Math.sin(5 * x + 2 * y) * Math.sin(4 * z - 3 * y) + 0.07 * Math.sin(9 * y + 7 * x)
    p.setXYZ(i, x * lump, y * lump, z * lump)
  }
  geometry.computeVertexNormals()
  return geometry
}
const primitives = {
  cube: new T.BoxGeometry(),
  ball: new T.SphereGeometry(1, 14, 9),

  bud: new T.SphereGeometry(1, 6, 4),
  petal: new T.SphereGeometry(1, 5, 3),
  puff: puffGeometry(),
  twig: new T.CylinderGeometry(1, 1, 1, 8),
  cone: new T.ConeGeometry(1, 1, 9),
  pole: new T.CylinderGeometry(0.74, 1, 1, 9),
  disk: new T.CylinderGeometry(1, 1, 1, 48),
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
      shape === 'bud' || shape === 'petal' || shape === 'puff' || shape === 'ball'
        ? shape + ':' + Math.floor(x / 16) + ':' + Math.floor(z / 16)
        : shape
    if (!this.shapes.has(key)) this.shapes.set(key, { shape, matrices: [], colors: [] })
    const b = this.shapes.get(key)!
    this.obj.updateMatrix()
    b.matrices.push(this.obj.matrix.clone())
    b.colors.push(new T.Color(color))
  }
  build(group: T.Object3D, castShadow = true, mat: T.Material = plain()) {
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
