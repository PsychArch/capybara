import { mine } from '../attractions/places.ts'
import * as T from 'three'
import { season } from '../art/climate.ts'
import { breeze, canopyMaterial, growGrass, scatterLeaves, Sprigs } from '../art/foliage.ts'
import { lawnMaterial } from '../art/ground.ts'
import { Batch } from '../art/materials.ts'
import { surfaced } from '../art/surface.ts'
import { cos, sin, tau } from '../core/math.ts'
import { random } from '../core/random.ts'
import { featured } from './lighting.ts'
import { beds, trees } from './scenery.ts'

const flowers = [0xff714d, 0xff4c61, 0xffc31d, 0xfff8cc, 0xfca4b2, 0xb989fc]

/** Parts that share a material, so that the whole garden takes a few draw calls. */
type Beds = { garden: Batch; fruit: Batch; curbs: Batch; trunks: Batch; leaves: Batch; blossom: Batch; canopy: Batch; crowns: Batch; twigs: Batch; sprigs: Sprigs }
type Shade = (x: number, z: number, w: number, d: number) => void

function plantBeds(scene: T.Scene, { curbs, leaves, blossom, sprigs }: Beds, shade: Shade, rng: () => number) {
  const turf = lawnMaterial()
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
      curbs.add(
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
        const green = j % 2 ? 0x58963b : 0x81b436,
          tall = 0.13 + rng() * 0.29
        leaves.add('bud', green, px, 0.36, pz, 0.26, tall, 0.25)
        for (const lean of [-0.6, 0.6]) {
          const outward = new T.Vector3(sin(ang + lean * 2) * 0.6, 0.8, cos(ang + lean * 2) * 0.6)
          sprigs.add(green, outward.clone().multiplyScalar(0.17).add(new T.Vector3(px, 0.3 + tall * 0.55, pz)), outward, 0.42)
        }
        if (k === 0) continue
        const y = 0.66 + rng() * 0.25
        const color = flowers[(Math.floor(i / 4) + k) % flowers.length]
        blossom.add('bud', 0xffb122, px, y + 0.048, pz, 0.074, 0.055, 0.074)
        for (let l = 0; l < 5; l++) {
          const b = (l * tau) / 5
          blossom.add('petal', color, px + sin(b) * 0.082, y, pz + cos(b) * 0.082, 0.084, 0.049, 0.098, 0, b)
        }
      }
      if (i % 2 === 0) {
        const at = new T.Vector3(x + sin(a) * (r - 1.12), 0.42, z + cos(a) * (r - 1.12))
        leaves.add('bud', 0x66a337, at.x, at.y, at.z, 0.62, 0.38, 0.65)
        sprigs.cover(0x66a337, at, new T.Vector3(0.6, 0.36, 0.63), 13, 0.5, 0)
      }
    }
  }
}

/** What is left of a branch in winter: twigs, with snow in the forks. */
function winterTwigs(twigs: Batch, tip: T.Vector3, a: number, s: number, rnd: () => number) {
  const limb = (from: T.Vector3, turn: number, rise: number, length: number, r: number) => {
    const to = from.clone().add(new T.Vector3(sin(turn), rise, cos(turn)).normalize().multiplyScalar(length * s))
    twigs.rod(0x96613a, r * s, from.toArray(), to.toArray(), 'pole')
    return to
  }
  for (let i = 0; i < 5; i++) {
    const turn = a + (i - 2) * 0.75 + rnd() * 0.4
    const fork = limb(tip, turn, 0.35 + rnd() * 1.2, 0.85 + rnd() * 0.5, 0.085)
    twigs.add('ball', 0xf4f9ff, fork.x, fork.y + 0.05 * s, fork.z, 0.15 * s, 0.09 * s, 0.15 * s)
    for (const side of [-0.6, 0.1, 0.7]) limb(fork, turn + side + rnd() * 0.3, 0.3 + rnd(), 0.5 + rnd() * 0.45, 0.042)
  }
  twigs.add('ball', 0xf4f9ff, tip.x, tip.y + 0.1 * s, tip.z, 0.27 * s, 0.13 * s, 0.27 * s)
}

function plantTrees({ fruit, trunks, crowns, twigs, sprigs }: Beds, shade: Shade, rng: () => number, leds: Batch) {
  const rnd = random(604)
  for (const tree of trees) {
    const [x, z, s] = tree
    trunks.add('pole', 0xa0633a, x, 1.8 * s, z, s * 0.398, 3.6 * s, 0.37 * s)
    // On the trees along the way, tiny lights wind up the trunk and on along the branches.
    const lit = featured.includes(tree)
    for (let i = 0; lit && i < 44; i++) {
      const a = i * 0.46,
        f = 0.2 + (i / 43) * 0.5,
        r = s * 0.41 * (1 - 0.26 * f) + 0.02
      leds.add('bud', 0xffffff, x + sin(a) * r, 3.6 * s * f, z + cos(a) * r, 0.032)
    }
    // Roots spread into the lawn.
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257 + x
      const root = [x + sin(a) * 0.95 * s, 0.17, z + cos(a) * 0.95 * s]
      trunks.rod(0x96592f, 0.15 * s, root, [x + sin(a) * 0.2 * s, 0.62 * s, z + cos(a) * 0.2 * s], 'pole')
    }
    shade(x, z, 5, 5)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + x,
        l = i === 6 ? 0.4 : 1.15 + rng()
      const px = x + s * sin(a) * l,
        pz = z + s * cos(a) * l,
        py = s * (4.4 + rng() * 0.67 + i * 0.26)
      trunks.rod(0xa8673a, 0.195 * s, [x, 2.34 * s, z], [px, py, pz], 'pole')
      for (let j = 0; lit && j < 7; j++) {
        const f = 0.25 + j * 0.12,
          turn = j * 2.4,
          r = 0.19 * s * (1 - 0.26 * f) + 0.03
        leds.add('bud', 0xffffff, x + (px - x) * f + sin(turn) * r, (2.34 + (py / s - 2.34) * f) * s, z + (pz - z) * f + cos(turn) * r, 0.034)
      }
      const green = i > 3 ? 0x8cc334 : 0x5ba939
      crowns.add('ball', green, px, py, pz, s * 1.6, s * 1.4, s * 1.63)
      const center = new T.Vector3(px, py, pz)
      winterTwigs(twigs, center, a, s, rnd)
      sprigs.cover(green, center, new T.Vector3(1.64, 1.44, 1.66).multiplyScalar(s), 78, 0.86 * s, -1, true)
      for (let j = 0; j < 16; j += 4) {
        const u = j * 2.4,
          v = j / 11 - 1,
          d = Math.sqrt(1 - v * v)
        const cx = px + (1.52 * s * d + 0.39) * sin(u),
          cy = py + 1.32 * s * v - 0.24,
          cz = pz + (1.54 * s * d + 0.39) * cos(u)
        fruit.add('ball', j % 3 ? 0xff9416 : 0xffbd16, cx, cy, cz, 0.204, 0.188, 0.204)
        crowns.add('bud', 0x26824e, cx + 0.12, cy + 0.185, cz, 0.19, 0.045, 0.092, 0, 0, 0.5)
      }
    }
  }
}

function plantBorders({ canopy, sprigs }: Beds, rng: () => number) {
  // Tall garden borders and a few low gaps overlooking the lake.
  for (let i = 0; i < 80; i++) {
    const x = i < 32 ? i * 2 - 31 : (i % 2 ? 1 : -1) * 31.7,
      z = i < 32 ? 35 : 34 - (i - 32)
    if ((x > 30 && z < 4) || (x < -30 && z < 14) || (x > 30 && z > 6 && z < 23)) continue
    if (z === 35 && x > mine.x - 4 && x < mine.x + 9) continue
    if ((z === 35 && x > -9) || (x > 30 && z >= 23)) continue
    const green = i % 2 ? 0x6caa48 : 0x92bf39
    canopy.add('ball', green, x, 0.36, z, 1.7, 1.12, 1.37)
    sprigs.cover(green, new T.Vector3(x, 0.36, z), new T.Vector3(1.7, 1.12, 1.37), 44, 0.74, 0)
    if (i % 3) continue
    const cypress = i % 2 ? 0x337e54 : 0x519e6a,
      tall = 3 + rng() * 3
    canopy.add('ball', cypress, x, 0.8, z, 1.05, tall, 1.14)
    sprigs.cover(cypress, new T.Vector3(x, 0.8, z), new T.Vector3(1.05, tall, 1.14), Math.round(26 * tall), 0.66, 0.05)
  }
}

/** Plant the garden and add `extras` made from its materials. Returns a function that sways it. */
export function createGarden(scene: T.Scene, shade: Shade, rng: () => number, leds: Batch, extras: (garden: Batch) => void) {
  const parts: Beds = {
    garden: new Batch(),
    fruit: new Batch(),
    curbs: new Batch(),
    trunks: new Batch(),
    leaves: new Batch(),
    blossom: new Batch(),
    canopy: new Batch(),
    crowns: new Batch(),
    twigs: new Batch(),
    sprigs: new Sprigs(),
  }
  plantBeds(scene, parts, shade, rng)
  plantTrees(parts, shade, rng, leds)
  plantBorders(parts, rng)
  extras(parts.garden)
  const foliage = canopyMaterial()
  parts.garden.build(scene, true)
  const fruit = new T.Group(),
    flowers = new T.Group(),
    crowns = new T.Group(),
    twigs = new T.Group()
  scene.add(fruit, flowers, crowns, twigs)
  parts.fruit.build(fruit, true)
  parts.curbs.build(scene, true, surfaced(new T.MeshStandardMaterial({ roughness: 0.86 }), 'stone', 0.6))
  const bark = surfaced(new T.MeshStandardMaterial({ roughness: 0.95 }), 'bark')
  parts.trunks.build(scene, true, bark)
  parts.twigs.build(twigs, true, bark)
  parts.crowns.build(crowns, true, foliage)
  parts.canopy.build(scene, true, foliage)
  parts.leaves.build(scene, false, foliage)
  parts.blossom.build(flowers, false, foliage)
  season.follow((now) => {
    // The trees blossom before they bear fruit. In winter they are bare, and the flower beds sleep under the snow.
    const winter = now === 'winter'
    fruit.visible = now !== 'spring' && !winter
    flowers.visible = crowns.visible = !winter
    twigs.visible = winter
  })
  parts.sprigs.build(scene)
  growGrass(
    scene,
    beds.map(([x, z, r]) => [x, z, r - 0.5, 0.21]),
  )
  scatterLeaves(
    scene,
    trees.map(([x, z]) => [x, z, (beds.find((bed) => Math.hypot(bed[0] - x, bed[1] - z) < 2)?.[2] ?? 1) + 0.2]),
  )
  return (time: number) => {
    breeze.value = time
  }
}
