import * as T from 'three'
import { cos, pi, sin, tau } from '../core/math.ts'
import { random } from '../core/random.ts'
import { lampLit, night, season, seasonalLeaf, type Season, snowColor, uniforms } from './climate.ts'
import { plants } from './quality.ts'
import { surfaced } from './surface.ts'

type Shader = T.WebGLProgramParametersWithUniforms

/** The breeze, shared by everything that grows. Set its value to the time. */
export const breeze = { value: 0 }

function sway(shader: Shader) {
  shader.uniforms.breeze = breeze
  shader.vertexShader =
    'uniform float breeze;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      `transformed.x += sin(instanceMatrix[3].x*3. + breeze*1.8)*(.06 + .045*position.y);
      #include <project_vertex>`,
    )
}

/** Recolor plants that are drawn as many small copies. `snow` is a formula for how much of it settles. */
function change(shader: Shader, turf: boolean, snow: string) {
  shader.uniforms.season = uniforms.season
  lampLit(shader)
  shader.vertexShader =
    `${seasonalLeaf}
    varying vec2 changed;
    ` +
    shader.vertexShader.replace(
      '#include <color_vertex>',
      `#include <color_vertex>
      vec4 leaf = seasonalLeaf(vColor.rgb, instanceMatrix[3].xyz, ${turf ? '1.' : '0.'});
      vColor.rgb = leaf.rgb;
      changed = vec2(leaf.a, season.z*(${snow}));`,
    )
  shader.fragmentShader =
    'varying vec2 changed;\n' +
    shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Take the green out of the texture where the leaf is no longer green.
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), changed.x);`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, ${snowColor}, changed.y);`,
      )
}

/** Solid canopies and bushes, which move with the breeze. */
export const canopyMaterial = () => surfaced(new T.MeshLambertMaterial(), 'leaf', 1, sway)

// A sprig of leaves on a clear background. It is nearly white, so that every sprig
// can have its own green.
function drawSprig() {
  const size = 256,
    canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')!
  const rnd = random(218)
  const count = 19
  for (let i = 0; i < count; i++) {
    const outer = i < 11
    const angle = outer ? (i * tau) / 11 + rnd() * 0.3 : (i * tau) / 8 + 0.4
    const reach = outer ? 54 + rnd() * 9 : 16 + rnd() * 12
    const long = 32 + rnd() * 9,
      wide = long * 0.44
    c.save()
    c.translate(size / 2 + sin(angle) * reach, size / 2 - cos(angle) * reach)
    c.rotate(angle + (rnd() - 0.5) * 0.9)
    const light = (outer ? 58 : 76) + rnd() * 13
    const fill = c.createLinearGradient(-wide, 0, wide, 0)
    fill.addColorStop(0, `hsl(70 32% ${light + 8}%)`)
    fill.addColorStop(0.49, `hsl(74 30% ${light + 2}%)`)
    fill.addColorStop(0.51, `hsl(88 28% ${light - 9}%)`)
    fill.addColorStop(1, `hsl(88 28% ${light - 4}%)`)
    c.fillStyle = fill
    c.beginPath()
    c.moveTo(0, long)
    c.bezierCurveTo(-wide * 1.35, long * 0.3, -wide, -long * 0.6, 0, -long)
    c.bezierCurveTo(wide, -long * 0.6, wide * 1.35, long * 0.3, 0, long)
    c.fill()
    c.strokeStyle = `hsl(64 48% ${Math.min(96, light + 17)}%)`
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(0, long)
    c.lineTo(0, -long * 0.8)
    c.stroke()
    c.restore()
  }
  // Fill the clear texels too, or distant leaves would get dark outlines.
  const { data } = c.getImageData(0, 0, size, size)
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] < 8) data.set([188, 196, 160, 0], i)
  const map = new T.DataTexture(new Uint8Array(data.buffer), size, size)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.generateMipmaps = map.needsUpdate = true
  return map
}

/** One sprig lies on the surface of the bush and one stands up from it, to break the outline. */
function sprigGeometry() {
  const pos: number[] = [],
    nor: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (const standing of [false, true]) {
    const start = pos.length / 3
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      if (standing) pos.push(x * 0.5, 0, y * 0.5 + 0.12)
      else pos.push(x * 0.5, y * 0.5, 0.05)
      // Light the sprig as part of a round bush, not as a flat card.
      nor.push(...new T.Vector3(x * 0.42, standing ? 0 : y * 0.42, 1).normalize().toArray())
      uv.push((x + 1) / 2, (y + 1) / 2)
    }
    idx.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(idx)
  return geometry
}

/** Leaves let no sun through at night. */
const darkness = { value: 0 }
night.follow((dark) => (darkness.value = dark))

function sprigMaterial() {
  const material = new T.MeshLambertMaterial({ map: drawSprig(), alphaTest: 0.42, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    sway(shader)
    // Snow lies on the sprigs that face the sky.
    change(shader, false, 'smoothstep(.1, .75, normalize(instanceMatrix[2].xyz).y + .3*sin(instanceMatrix[3].x*31.))')
    shader.uniforms.night = darkness
    shader.fragmentShader = 'uniform float night;\n' + shader.fragmentShader
    // Both sides of a sprig face away from the middle of the bush. Its leaves let some sun through.
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'),
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.2, .23, .05) * (1. - .93*night);`,
      )
  }
  return material
}

/** Draws a share of the instances that depends on the graphics settings. */
function drawShare(mesh: T.InstancedMesh, shares: [number, number, number]) {
  const total = mesh.count
  plants.follow((level) => {
    mesh.count = Math.round(total * shares[level])
    mesh.visible = mesh.count > 0
  })
}

const forward = new T.Vector3(0, 0, 1)
type Instance = { matrix: T.Matrix4; color: T.Color }

function plant(scene: T.Object3D, geometry: T.BufferGeometry, material: T.Material, list: Instance[]) {
  const mesh = new T.InstancedMesh(geometry, material, list.length)
  list.forEach(({ matrix, color }, i) => {
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color)
  })
  mesh.receiveShadow = true
  mesh.computeBoundingSphere()
  scene.add(mesh)
  return mesh
}

const bareInWinter = ' falls'

/** Sprigs of leaves that cover trees and bushes. */
export class Sprigs {
  private readonly rnd = random(733)
  private readonly cells = new Map<string, Instance[]>()

  /** Add a sprig at a point on a bush, facing away from its middle. One that falls is gone in winter. */
  add(color: T.ColorRepresentation, at: T.Vector3, outward: T.Vector3, size: number, brightness = 1, falls = false) {
    const spin = new T.Quaternion().setFromAxisAngle(forward, this.rnd() * tau)
    const turn = new T.Quaternion().setFromUnitVectors(forward, outward.clone().normalize()).multiply(spin)
    const matrix = new T.Matrix4().compose(at, turn, new T.Vector3().setScalar(size * (0.85 + this.rnd() * 0.4)))
    const tint = new T.Color(color).multiplyScalar(brightness * (1.16 + this.rnd() * 0.34))
    const key = Math.floor(at.x / 16) + ':' + Math.floor(at.z / 16) + (falls ? bareInWinter : '')
    if (!this.cells.has(key)) this.cells.set(key, [])
    this.cells.get(key)!.push({ matrix, color: tint })
  }

  /** Cover an ellipsoid evenly. The underside is darker. */
  cover(color: T.ColorRepresentation, center: T.Vector3, radius: T.Vector3, count: number, size: number, from = -1, falls = false) {
    for (let i = 0; i < count; i++) {
      const y = from + ((1 - from) * (i + 0.5)) / count,
        around = Math.sqrt(1 - y * y),
        a = i * 2.39996 + this.rnd()
      const outward = new T.Vector3(sin(a) * around, y, cos(a) * around)
      const at = outward.clone().multiply(radius).add(center)
      this.add(color, at, outward.divide(radius), size, 0.72 + 0.28 * Math.min(1, y + 0.9), falls)
    }
  }

  build(scene: T.Object3D) {
    const geometry = sprigGeometry(),
      material = sprigMaterial()
    const crowns = new T.Group()
    scene.add(crowns)
    season.follow((now) => (crowns.visible = now !== 'winter'))
    for (const [key, list] of this.cells) {
      // Mix the order, so that drawing fewer thins every bush evenly.
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(this.rnd() * (i + 1))
        ;[list[i], list[j]] = [list[j], list[i]]
      }
      drawShare(plant(key.endsWith(bareInWinter) ? crowns : scene, geometry, material, list), [0.4, 0.75, 1])
    }
  }
}

/** Five curved blades, dark at the root. */
function tuftGeometry() {
  const pos: number[] = [],
    col: number[] = [],
    nor: number[] = [],
    idx: number[] = []
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      lean = 0.25 + 0.09 * i,
      h = 1 - 0.11 * i,
      start = pos.length / 3
    const x = sin(a) * 0.12,
      z = cos(a) * 0.12
    for (const [side, up] of [
      [-1, 0],
      [1, 0],
      [-0.7, 0.55],
      [0.7, 0.55],
      [0, 1],
    ]) {
      const out = lean * up * up
      pos.push(x + cos(a) * side * 0.085 + sin(a) * out, h * up, z - sin(a) * side * 0.085 + cos(a) * out)
      const shade = 0.5 + 0.62 * up
      col.push(shade, shade, shade * 0.92)
      nor.push(sin(a) * 0.35, 1, cos(a) * 0.35)
    }
    idx.push(start, start + 1, start + 2, start + 2, start + 1, start + 3, start + 2, start + 3, start + 4)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geometry.setIndex(idx)
  return geometry
}

/** Grow grass on round lawns, given as [x, z, radius, height]. */
export function growGrass(scene: T.Object3D, lawns: number[][]) {
  const rnd = random(909)
  const geometry = tuftGeometry()
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = breeze
    shader.vertexShader =
      'uniform float breeze;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `vec3 root = instanceMatrix[3].xyz;
        transformed.x += position.y*position.y*(.2*sin(root.x*.9 + root.z*.6 + breeze*1.6) + .07*sin(root.z*5. + breeze*4.));
        #include <project_vertex>`,
      )
    change(shader, true, '.35 + .5*position.y')
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'),
    )
  }
  const greens = [0x86bd3d, 0x6fae3a, 0xa5cb4c, 0x5c9f3b]
  const spot = new T.Object3D()
  for (const [x, z, r, y] of lawns) {
    const list: Instance[] = []
    for (let i = 0; i < r * r * pi * 40; i++) {
      const a = rnd() * tau,
        d = Math.sqrt(rnd()) * (r - 0.12)
      spot.position.set(x + sin(a) * d, y, z + cos(a) * d)
      spot.rotation.set(0, rnd() * tau, 0)
      spot.scale.set(0.34, 0.15 + rnd() * 0.17, 0.34)
      spot.updateMatrix()
      list.push({ matrix: spot.matrix.clone(), color: new T.Color(greens[i % 4]).multiplyScalar(0.95 + rnd() * 0.3) })
    }
    drawShare(plant(scene, geometry, material, list), [0, 0.35, 1])
  }
}

/** What lies under the trees. Snow hides it in winter. */
const litter: Record<Season, number[]> = {
  spring: [0xffc7d9, 0xffaec6, 0xffe3ea, 0xff9dbb, 0xffd0de, 0x9ec441],
  summer: [0x9ec441, 0xffb052, 0xffc7c9, 0xfff0d2, 0x7fae3c, 0xff9f7d],
  autumn: [0xe8932a, 0xd9541e, 0xf0b93a, 0xb93a1c, 0xc97a24, 0xe86a22],
  winter: [0xffffff],
}

/** Leaves and petals that have come to rest around the trees, given as [x, z, reach]. */
export function scatterLeaves(scene: T.Object3D, spots: number[][]) {
  const rnd = random(515)
  const petal = new T.CircleGeometry(1, 6).rotateX(-pi / 2)
  const spot = new T.Object3D()
  const list: Instance[] = [],
    kinds: number[] = []
  for (const [x, z, reach] of spots)
    for (let i = 0; i < 46; i++) {
      const a = rnd() * tau,
        d = reach + Math.pow(rnd(), 1.7) * 3.2,
        s = 0.035 + rnd() * 0.035
      const px = x + sin(a) * d,
        pz = z + cos(a) * d
      spot.position.set(px, 0.016 + rnd() * 0.006, pz)
      spot.rotation.set((rnd() - 0.5) * 0.3, rnd() * tau, 0)
      spot.scale.set(s, 1, s * 1.7)
      spot.updateMatrix()
      // Nothing settles on the lake.
      if (Math.abs(px) < 31.8 && pz > -14.8 && pz < 34.5 && (px < 7.8 || pz < 26.8)) {
        list.push({ matrix: spot.matrix.clone(), color: new T.Color() })
        kinds.push(Math.floor(rnd() * 6))
      }
    }
  const material = new T.MeshLambertMaterial()
  material.onBeforeCompile = lampLit
  const mesh = plant(scene, petal, material, list)
  drawShare(mesh, [0, 0.6, 1])
  const color = new T.Color()
  season.follow((now) => {
    const colors = litter[now]
    kinds.forEach((kind, i) => mesh.setColorAt(i, color.set(colors[kind % colors.length])))
    mesh.instanceColor!.needsUpdate = true
    // Keep the share that the graphics settings chose.
    material.visible = now !== 'winter'
  })
}
