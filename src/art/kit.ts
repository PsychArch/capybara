import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Triple } from '../core/geometry.ts'
import { lampLit, night } from './climate.ts'
import type { Finish } from './grain.ts'
import { type Axis, finishCode, partsMaterial, plankShift } from './surface.ts'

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
  const material = new T.MeshStandardMaterial({
    map: painting(w, h, draw),
    roughness: 0.64,
    alphaTest: 0.45,
    side: T.FrontSide,
  })
  material.onBeforeCompile = lampLit
  return material
}

export const brass = new T.MeshStandardMaterial({ color: palette.gold, metalness: 0.47, roughness: 0.29 })
export const bulb = new T.MeshStandardMaterial({
  color: '#fff6da',
  emissive: '#ffd483',
  emissiveIntensity: 0.8,
  roughness: 0.33,
})
brass.onBeforeCompile = lampLit
const bulbGlow = [new T.Color('#ffd483'), new T.Color('#ffe3bd')]
night.follow((dark) => {
  bulb.emissive.lerpColors(bulbGlow[0], bulbGlow[1], dark)
  bulb.emissiveIntensity = 0.8 + 1.4 * dark
})
/** A bulb the size of a ball. It is as bright as a small one by day, but would dazzle at night. */
export const globe = bulb.clone()
night.follow((dark) => {
  globe.emissive.copy(bulb.emissive)
  globe.emissiveIntensity = 0.8 + 0.25 * dark
})
/** A strip of LEDs behind frosted glass: the color of stone by day, and a crisp warm white at night. */
export const led = new T.MeshBasicMaterial()
const ledGlow = [new T.Color(0.68, 0.61, 0.5), new T.Color(2.4, 1.92, 1.36)]
night.follow((dark) => led.color.lerpColors(ledGlow[0], ledGlow[1], dark))
export const windowGlass = new T.MeshStandardMaterial({
  color: '#a0f1ed',
  roughness: 0.17,
  transparent: true,
  depthWrite: false,
  opacity: 0.18,
  side: T.DoubleSide,
})

const spheres = new Map<number, T.SphereGeometry>()
const block = new T.BoxGeometry()
const tile = new T.PlaneGeometry()

// Build in nested local coordinates, then batch static parts by finish. Each
// template and its imprinted labels are shared by all copies around the park.
// Painted, wooden and woven parts share one material.
export class Kit {
  private readonly parts = new Map<T.Material, T.BufferGeometry[]>()
  private parent = new T.Matrix4()
  private count = 0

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

  private put(geo: T.BufferGeometry, color: Paint, m: T.Matrix4, finish: Finish = 'paint', along: Triple = [1, 0, 0]) {
    const mat = typeof color === 'string' ? partsMaterial : color
    geo.applyMatrix4(m)
    const count = geo.getAttribute('position').count
    if (typeof color === 'string') {
      const paint = new T.Color(color)
      const colors = new Float32Array(count * 3)
      for (let i = 0; i < count * 3; i += 3) paint.toArray(colors, i)
      geo.setAttribute('color', new T.BufferAttribute(colors, 3))
      // Turn the grain with the part, to the nearest axis of the model.
      const grain = new T.Vector3(...along).transformDirection(m).toArray().map(Math.abs)
      const code = finishCode(finish, grain.indexOf(Math.max(...grain)) as Axis) + plankShift(this.count++)
      geo.setAttribute('finish', new T.BufferAttribute(new Float32Array(count).fill(code), 1))
      geo.deleteAttribute('uv')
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

  box(at: Triple, size: Triple, color: Paint, radius = 0, rot?: Triple, finish?: Finish) {
    const longest = size.indexOf(Math.max(...size))
    const along: Triple = [0, 0, 0]
    along[longest] = 1
    if (radius) {
      this.put(new RoundedBoxGeometry(...size, 1, radius), color, this.transform(at, rot), finish, along)
    } else {
      this.put(block.clone(), color, this.transform(at, rot, size), finish, along)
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
    this.put(new T.CylinderGeometry(top, bottom, height, 4, 1, true, start, arc), color, this.transform(at), 'cloth')
  }

  hoop(at: Triple, radius: number, thickness: number, color: Paint, rot?: Triple, segments = 24) {
    this.put(new T.TorusGeometry(radius, thickness, 6, segments), color, this.transform(at, rot))
  }

  pipe(points: Triple[], radius: number, color: Paint, steps = points.length * 3) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    this.put(new T.TubeGeometry(path, steps, radius, 6), color, this.parent)
  }

  shape(shape: T.Shape, at: Triple, depth: number, color: Paint, bevel = 0.01, finish?: Finish) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
      curveSegments: 8,
    })
    this.put(geo, color, this.transform(at), finish)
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
