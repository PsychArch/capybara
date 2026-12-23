import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Triple } from '../core/geometry.ts'
import { random } from '../core/random.ts'

type Paint = string | T.Material

export const palette = {
  teal: '#168d8d',
  dark: '#11505b',
  aqua: '#50c6b4',
  mint: '#b9e7c3',
  cream: '#fff1c9',
  butter: '#ffcd61',
  orange: '#ff8724',
  coral: '#eb5045',
  cherry: '#ac3340',
  pink: '#ffadb0',
  gold: '#efb450',
  brown: '#733d2a',
  toast: '#c5783f',
  biscuit: '#e9a95e',
  cocoa: '#442632',
  leaf: '#36965b',
  green: '#91be43',
  paper: '#fffbeb',
}

export function painting(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function print(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  return new T.MeshStandardMaterial({
    map: painting(w, h, draw),
    roughness: 0.64,
    alphaTest: 0.45,
    side: T.FrontSide,
  })
}

const enamel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.06 })
export const brass = new T.MeshStandardMaterial({ color: palette.gold, metalness: 0.47, roughness: 0.29 })
export const bulb = new T.MeshStandardMaterial({
  color: '#fff6da',
  emissive: '#ffd483',
  emissiveIntensity: 0.8,
  roughness: 0.33,
})
export const windowGlass = new T.MeshStandardMaterial({
  color: '#a0f1ed',
  roughness: 0.17,
  transparent: true,
  depthWrite: false,
  opacity: 0.18,
  side: T.DoubleSide,
})

let grain: T.MeshStandardMaterial | undefined
let twill: T.MeshStandardMaterial | undefined
type Finish = 'grain' | 'twill'

// Tileable grain, growth rings and small variations in varnish. The twill
// version modulates both colour and normals along the diagonal woven seams.
function finish(mode: Finish) {
  if (mode === 'grain' && grain) return grain
  if (mode === 'twill' && twill) return twill
  const wood = mode === 'grain'
  const w = 512,
    h = 256
  const map = painting(w, h, (ctx) => {
    const image = ctx.createImageData(w, h)
    const rnd = random(130)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = (x / w) * Math.PI * 2,
          v = (y / h) * Math.PI * 2
        const rings = v * 22 + Math.sin(u * 2 + v * 3) + Math.sin(u * 4 + v * 7) * 0.24
        const weave = (x + y) % 6 === 0 || (x - y) % 4 === 0 ? 14 : 0
        const value =
          (wood
            ? 226 + Math.sin(rings) * 10 + Math.sin(4 * rings) * 4 - Math.pow(Math.max(0, Math.cos(rings)), 9) * 18
            : 242 - weave) + Math.floor(rnd() * 16)
        const i = (x + y * w) * 4
        image.data[i] = image.data[i + 1] = image.data[i + 2] = value
        image.data[i + 3] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    map,
    bumpMap: map,
    bumpScale: wood ? 0.007 : 0.0015,
    roughness: wood ? 0.54 : 0.82,
  })
  if (wood) grain = material
  else twill = material
  return material
}

const spheres = new Map<number, T.SphereGeometry>()
const block = new T.BoxGeometry()
const tile = new T.PlaneGeometry()

// Build in nested local coordinates, then batch static parts by finish. Each
// template and its imprinted labels are shared by all copies around the park.
export class Kit {
  private readonly parts = new Map<T.Material, T.BufferGeometry[]>()
  private parent = new T.Matrix4()

  private transform(p: Triple, angles: Triple = [0, 0, 0], scale: Triple = [1, 1, 1]) {
    return new T.Matrix4()
      .compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...angles)), new T.Vector3(...scale))
      .premultiply(this.parent)
  }

  local(at: Triple, rotation: Triple, build: () => void, size = 1) {
    const prev = this.parent
    this.parent = this.transform(at, rotation, [size, size, size])
    build()
    this.parent = prev
  }

  private put(geo: T.BufferGeometry, color: Paint, m: T.Matrix4, surface?: Finish) {
    const mat = typeof color === 'string' ? (surface ? finish(surface) : enamel) : color
    geo.applyMatrix4(m)
    const count = geo.getAttribute('position').count
    if (typeof color === 'string') {
      const paint = new T.Color(color)
      const colors = new Float32Array(count * 3)
      for (let i = 0; i < count * 3; i += 3) paint.toArray(colors, i)
      geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    }
    if (!geo.index) {
      const indices = new Uint32Array(count)
      for (let i = 0; i < count; i++) indices[i] = i
      geo.setIndex(new T.BufferAttribute(indices, 1))
    }
    let list = this.parts.get(mat)
    if (!list) this.parts.set(mat, (list = []))
    list.push(geo)
  }

  box(at: Triple, size: Triple, color: Paint, radius = 0, rot?: Triple, surface?: Finish) {
    if (radius) {
      this.put(new RoundedBoxGeometry(...size, 1, radius), color, this.transform(at, rot), surface)
    } else {
      this.put(block.clone(), color, this.transform(at, rot, size), surface)
    }
  }

  ellipse(at: Triple, radii: Triple, color: Paint, rot?: Triple, segments = 12) {
    let geo = spheres.get(segments)
    if (!geo) spheres.set(segments, (geo = new T.SphereGeometry(1, segments, Math.ceil(segments * 0.62))))
    this.put(geo.clone(), color, this.transform(at, rot, radii))
  }

  cyl(at: Triple, top: number, bottom: number, height: number, color: Paint, rot?: Triple, sides = 16) {
    this.put(new T.CylinderGeometry(top, bottom, height, sides), color, this.transform(at, rot))
  }

  wedge(at: Triple, top: number, bottom: number, height: number, color: string, start: number, arc: number) {
    this.put(new T.CylinderGeometry(top, bottom, height, 4, 1, true, start, arc), color, this.transform(at), 'twill')
  }

  hoop(at: Triple, radius: number, thickness: number, color: Paint, rot?: Triple, segments = 24) {
    this.put(new T.TorusGeometry(radius, thickness, 6, segments), color, this.transform(at, rot))
  }

  pipe(points: Triple[], radius: number, color: Paint, steps = points.length * 3) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    this.put(new T.TubeGeometry(path, steps, radius, 6), color, this.parent)
  }

  shape(shape: T.Shape, at: Triple, depth: number, color: Paint, bevel = 0.01, surface?: Finish) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
      curveSegments: 8,
    })
    this.put(geo, color, this.transform(at), surface)
  }

  label(at: Triple, width: number, height: number, mat: T.Material, rot?: Triple) {
    this.put(tile.clone(), mat, this.transform(at, rot, [width, height, 1]))
  }

  group(name: string) {
    const root = new T.Group()
    root.name = name
    for (const [mat, parts] of this.parts) {
      const mesh = new T.Mesh(mergeGeometries(parts)!, mat)
      mesh.receiveShadow = !mat.transparent
      mesh.castShadow = !mat.transparent && mat.alphaTest === 0
      root.add(mesh)
    }
    return root
  }
}

export function fixture(name: string, draw: (kit: Kit) => void) {
  let template: T.Group
  return () => {
    if (!template) {
      const kit = new Kit()
      draw(kit)
      template = kit.group(name)
    }
    return template.clone()
  }
}
