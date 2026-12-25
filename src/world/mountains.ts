import * as T from 'three'
import { season } from '../art/climate.ts'
import { Batch } from '../art/materials.ts'
import { surfaced } from '../art/surface.ts'
import { random } from '../core/random.ts'

/** Spotlights along the far shore, at the feet of the trees nearest to the water. */
function shoreLights(shader: T.WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <lights_fragment_end>',
    `#include <lights_fragment_end>
    if (lampPower > 0.) {
      float around = atan(surfacePlace.x, surfacePlace.z)*7.0028;
      float spot = floor(around);
      float strength = fract(sin(spot*12.99)*437.6);
      float beam = 1. - smoothstep(.04, .5, abs(around - spot - .5));
      reflectedLight.indirectDiffuse += diffuseColor.rgb*vec3(1., .84, .56)
        *(lampPower*(.35 + .75*strength)*beam*exp(-.2*max(0., surfacePlace.y)));
    }`,
  )
}

/** A distant tree without its leaves. */
function bareTree(trees: Batch, x: number, y: number, z: number, h: number, i: number) {
  const color = i % 2 ? 0x8a6552 : 0x9c7660
  const limb = (from: number, a: number, out: number, up: number, r: number) =>
    trees.rod(
      color,
      r * h,
      [x, y + from * h, z],
      [x + out * h * Math.sin(a), y + up * h, z + out * h * Math.cos(a)],
      'pennant',
    )
  limb(-0.15, i, 0.05, 0.85, 0.045)
  for (let k = 0; k < 8; k++) limb(0.12 + 0.05 * (k % 4), i + k * 2.4, 0.42 - 0.03 * k, 0.5 + 0.055 * k, 0.028)
}

// Concentric ridgelines surround the lake. Color the slopes with altitude
// gradients, keeping contrast low behind the park's skyline.
export function mountains(scene: T.Scene) {
  const rnd = random(387)
  const ridgeMaterial = surfaced(
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    'leaf',
    5,
    shoreLights,
  )
  const pines = new Batch(),
    crowns = new Batch(),
    bare = new Batch()
  for (let layer = 0; layer < 3; layer++) {
    const rows = 24,
      cols = 324
    const mesh = new T.PlaneGeometry(2, 2, cols, rows)
    const xyz = mesh.attributes.position
    const colors = []
    const foot = new T.Color([0x418671, 0x488f8c, 0x6785a6][layer])
    const crest = new T.Color([0x9ccd64, 0x7dbcae, 0x94bfd1][layer])
    const sample = (a: number, f: number) => {
      const phase = layer * 7.14
      const { sin, cos } = Math
      const h =
        7 +
        layer * 8 +
        3 * sin(7 * a + phase) +
        2.5 * cos(a * 12 - phase) +
        1.4 * sin(a * 24 + phase) +
        0.65 * sin(a * 53 + phase)
      const east = 33 * T.MathUtils.smoothstep(sin(a), 0.65, 0.91)
      // Keep the shoreline and trees beyond both southern ride piers.
      const south = 25 * T.MathUtils.smoothstep(cos(a), 0.56, 0.84)
      const base = 50 + east + south + layer * 19 + 3.4 * sin(a * 8 + phase) + 1.6 * cos(a * 19 - phase)
      const elevation = Math.pow(Math.sin(f * Math.PI * 0.58), 1.4)
      const d = base + (f + f * elevation) * 12
      return [sin(a) * d, -1 + h * elevation, cos(a) * d]
    }
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const f = j / rows
        const [x, y, z] = sample((2 * Math.PI * i) / cols, f)
        xyz.setXYZ(j * (cols + 1) + i, x, y, z)
        const hue = foot
          .clone()
          .lerp(crest, f)
          .multiplyScalar(0.94 + 0.06 * Math.sin(x * 2) * Math.sin(z * 2) + 0.055 * rnd())
        colors.push(hue.r, hue.g, hue.b)
      }
    mesh.computeVertexNormals()
    mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    scene.add(new T.Mesh(mesh, ridgeMaterial))
    if (layer > 1) continue
    for (let i = 0; i < 500; i++) {
      const f = 0.095 + rnd() * 0.62
      const [x, y, z] = sample(i * 2.39996, f)
      const h = 2 + rnd() * (layer ? 3 : 5)
      if (i % 4 === 0) {
        for (let k = 0; k < 3; k++) {
          const w = h * (0.28 - 0.05 * k)
          pines.add('cone', k % 2 ? 0x3c8972 : 0x307d70, x, y + h * (0.18 + k * 0.26), z, w, h * 0.7, w)
        }
      } else {
        crowns.add('puff', i % 2 ? 0x6baa58 : 0x83b958, x, y, z, h * 0.46, h * 0.54, h * 0.46)
        bareTree(bare, x, y, z, h, i)
      }
    }
  }
  const leaves = surfaced(new T.MeshLambertMaterial(), 'leaf', 2.4, shoreLights)
  const summer = new T.Group(),
    winter = new T.Group()
  scene.add(summer, winter)
  pines.build(scene, false, leaves)
  crowns.build(summer, false, leaves)
  bare.build(winter, false, surfaced(new T.MeshLambertMaterial(), 'bark', 2.4, shoreLights))
  season.follow((now) => {
    winter.visible = now === 'winter'
    summer.visible = !winter.visible
  })
}
