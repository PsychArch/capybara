import * as T from 'three'
import { Batch, soil } from '../art/materials.ts'
import { cos, sin, tau } from '../core/math.ts'
import { random } from '../core/random.ts'
import { beds, trees } from './scenery.ts'

const flowers = [0xff714d, 0xff4c61, 0xffc31d, 0xfff8cc, 0xfca4b2, 0xb989fc]

/** Parts that share a material, so that the whole garden takes a few draw calls. */
type Beds = { garden: Batch; leaves: Batch; blossom: Batch; canopy: Batch; clusters: Batch }
type Shade = (x: number, z: number, w: number, d: number) => void

/** Leaves sway once `wind` is updated. */
function createFoliage() {
  const foliage = new T.MeshLambertMaterial()
  const wind = { value: 0 }
  foliage.onBeforeCompile = (s) => {
    s.uniforms.breeze = wind
    s.vertexShader =
      'uniform float breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    float h=instanceMatrix[3].y;
    transformed.x+=sin(instanceMatrix[3].x*3.0+breeze*1.8)*(.06+.045*position.y);
    `,
      )
  }
  return { foliage, wind }
}

function plantBeds(scene: T.Scene, { garden, leaves, blossom }: Beds, shade: Shade, rng: () => number) {
  const turf = soil()
  for (const [x, z, r] of beds) {
    const lawn = new T.Mesh(new T.CircleGeometry(r, 48), turf)
    lawn.rotation.x = -Math.PI / 2
    lawn.position.set(x, 0.22, z)
    lawn.receiveShadow = true
    scene.add(lawn)
    const n = Math.round((tau * r) / 0.48)
    shade(x, z, r * 2.7, r * 2.7)
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      garden.add(
        'cube',
        [0xe39b65, 0xefb378, 0xffdf97][i % 3],
        x + r * sin(a),
        0.127,
        z + r * cos(a),
        0.47,
        0.26,
        0.19,
        0,
        a,
      )
      const j = (i * 5) % n
      for (let k = 0; k < 3; k++) {
        const dist = r - 0.24 - rng() * 0.85,
          ang = a + rng() * 0.18
        const px = x + sin(ang) * dist,
          pz = z + cos(ang) * dist
        leaves.add('bud', j % 2 ? 0x58963b : 0x81b436, px, 0.36, pz, 0.26, 0.13 + rng() * 0.29, 0.25)
        if (k === 0) continue
        const y = 0.53 + rng() * 0.25
        const color = flowers[(Math.floor(i / 4) + k) % flowers.length]
        blossom.add('bud', 0xffb122, px, y + 0.048, pz, 0.074, 0.055, 0.074)
        for (let l = 0; l < 5; l++) {
          const b = (l * tau) / 5
          blossom.add('bud', color, px + sin(b) * 0.082, y, pz + cos(b) * 0.082, 0.084, 0.049, 0.098, 0, b)
        }
      }
      if (i % 2 === 0)
        leaves.add('bud', 0x66a337, x + sin(a) * (r - 1.12), 0.42, z + cos(a) * (r - 1.12), 0.62, 0.38, 0.65)
    }
  }
}

function plantTrees({ garden, leaves, canopy, clusters }: Beds, shade: Shade, rng: () => number) {
  const sprig = random(384)
  for (const [x, z, s] of trees) {
    garden.add('pole', 0x8d502e, x, 1.8 * s, z, s * 0.398, 3.6 * s, 0.37 * s)
    shade(x, z, 5, 5)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + x,
        l = i === 6 ? 0.4 : 1.15 + rng()
      const px = x + s * sin(a) * l,
        pz = z + s * cos(a) * l,
        py = s * (4.4 + rng() * 0.67 + i * 0.26)
      garden.rod(0x975330, 0.195 * s, [x, 2.34 * s, z], [px, py, pz], 'pole')
      const green = i > 3 ? 0x8cc334 : 0x5ba939
      canopy.add('ball', green, px, py, pz, s * 1.69, s * 1.49, s * 1.72)
      for (let j = 0; j < 22; j++) {
        const u = j * 2.4,
          v = j / 11 - 1,
          d = Math.sqrt(1 - v * v)
        const lx = px + 1.52 * s * d * sin(u),
          ly = py + 1.32 * s * v,
          lz = pz + 1.54 * s * d * cos(u)
        leaves.add(
          'bud',
          v < -0.22 ? (j % 2 ? 0x539939 : 0x338552) : j % 3 === 1 ? 0xa9cb3f : green,
          lx,
          ly,
          lz,
          0.51 * s,
          0.39 * s,
          0.56 * s,
          0,
          u,
          0.3,
        )
        for (let n = 0; n < 10; n++) {
          const ang = sprig() * tau,
            len = sprig() * 0.49 * s
          const dx = sin(ang) * len,
            dz = cos(ang) * len
          const dy = (0.5 - sprig()) * 0.62 * s
          const light = new T.Color([0x83bc3b, 0x559c42, 0xb4d547, 0x69af42][n % 4])
          if (v < -0.36) light.multiplyScalar(0.75)
          clusters.add(
            'sparkle',
            light,
            lx + dx + 0.18 * sin(u),
            ly + dy + 0.1 * v,
            lz + dz + 0.18 * cos(u),
            0.089,
            0.043,
            0.184,
            -0.3 + dy * 1.5,
            ang,
            sprig(),
          )
        }
        if (j % 4 === 0 && j < 16) {
          const cx = lx + 0.39 * sin(u),
            cy = ly - 0.24,
            cz = lz + 0.39 * cos(u)
          garden.add('ball', j % 3 ? 0xff9416 : 0xffbd16, cx, cy, cz, 0.204, 0.188, 0.204)
          leaves.add('bud', 0x26824e, cx + 0.12, cy + 0.185, cz, 0.19, 0.045, 0.092, 0, 0, 0.5)
        }
      }
    }
  }
}

function plantBorders({ garden, leaves }: Beds, rng: () => number) {
  // Tall garden borders and a few low gaps overlooking the lake.
  for (let i = 0; i < 80; i++) {
    const x = i < 32 ? i * 2 - 31 : (i % 2 ? 1 : -1) * 31.7,
      z = i < 32 ? 35 : 34 - (i - 32)
    if ((x > 30 && z < 4) || (x < -30 && z < 14) || (x > 30 && z > 6 && z < 23)) continue
    if ((z === 35 && x > -9) || (x > 30 && z >= 23)) continue
    leaves.add('ball', i % 2 ? 0x6caa48 : 0x92bf39, x, 0.36, z, 1.7, 1.12, 1.37)
    if (i % 3 === 0) garden.add('ball', i % 2 ? 0x337e54 : 0x519e56, x, 0.8, z, 1.09, 3 + rng() * 3, 1.18)
  }
}

/** Plant the garden and add `extras` made from its materials. Returns a function that sways it. */
export function createGarden(scene: T.Scene, shade: Shade, rng: () => number, extras: (garden: Batch) => void) {
  const { foliage, wind } = createFoliage()
  const parts: Beds = {
    garden: new Batch(),
    leaves: new Batch(),
    blossom: new Batch(),
    canopy: new Batch(),
    clusters: new Batch(),
  }
  plantBeds(scene, parts, shade, rng)
  plantTrees(parts, shade, rng)
  plantBorders(parts, rng)
  extras(parts.garden)
  parts.garden.build(scene, true)
  parts.canopy.build(scene, true, foliage)
  for (const part of [parts.leaves, parts.blossom, parts.clusters]) part.build(scene, false, foliage)
  return (time: number) => {
    wind.value = time
  }
}
