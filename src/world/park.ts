import * as T from 'three'
import { island, poolFence } from '../lagoon/lagoon.ts'
import { Batch, occlusion, shadow, paving, soil } from '../art/materials.ts'
import {
  archZ,
  beds,
  bumpers,
  chairs,
  cinema,
  cinemaLamp,
  benches,
  bins,
  carts,
  fountain,
  lamps,
  random,
  rides,
  pierHalfWidth,
  practiceArea,
  popcornStand,
  shop,
  signs,
  trees,
} from './layout.ts'
import { createCinema, createChair } from '../cinema/building.ts'
import { createPopcornStand } from '../cinema/popcornStand.ts'
import * as fixtures from './fixtures.ts'

const tau = 2 * Math.PI,
  { cos, sin } = Math
const citrus = [0xffbd37, 0xff7246, 0xffdf8c, 0x22bcad, 0xf45656]
const flowers = [0xff714d, 0xff4c61, 0xffc31d, 0xfff8cc, 0xfca4b2, 0xb989fc]

export function park(scene: T.Scene) {
  const rng = random(107)
  const ao = occlusion()
  const shade = (x: number, z: number, w: number, d: number) => scene.add(shadow(ao, x, z, w, d))
  const floor = new T.Mesh(new T.PlaneGeometry(64, 42.5), paving())
  floor.material.map!.repeat.y = 42.5 / 6.4
  floor.rotation.x = -Math.PI / 2
  floor.position.z = 5.75
  floor.receiveShadow = true
  scene.add(floor)
  const base = new Batch(),
    fence = new Batch()
  base.add('cube', 0xb78c65, 0, -0.56, 5.75, 64, 1.1, 42.5)
  // Extend the paving only under the entrance and the cinema promenade.
  for (const [x, z, w, d] of [[-12, 31, 40, 8], [0, 42, 16, 14], [38, 25, 12, 4]]) {
    base.add('cube', 0xb78c65, x, -0.56, z, w, 1.1, d)
    const tiles = new T.Mesh(new T.PlaneGeometry(w, d), floor.material.clone())
    const map = floor.material.map!.clone()
    map.repeat.set(w / 6.4, d / 6.4)
    tiles.material.map = tiles.material.bumpMap = map
    tiles.rotation.x = -Math.PI / 2
    tiles.position.set(x, 0, z)
    tiles.receiveShadow = true
    scene.add(tiles)
  }
  const wheel = rides[0]
  base.add('cube', 0x854631, wheel.x, -0.53, wheel.z, 14, 0.96, 9.6)
  for (let n = 0; n < 40; n++) {
    const z = -15.67 - n * 0.38
    const w = z > wheel.z + 4.8 ? 2 * pierHalfWidth + 0.25 : 14
    base.add('cube', [0xd08a57, 0xda9760, 0xc9834c, 0xd6955a][n % 4], wheel.x, -0.041, z, w, 0.08, 0.373)
    for (const side of [-1, 1]) base.add('twig', 0x614931, wheel.x + side * 2.1, 0.003, z, 0.03, 0.007, 0.03)
  }
  for (const x of [wheel.x - pierHalfWidth, wheel.x + pierHalfWidth]) {
    rail(x, -15, 0, -6.8, 4)
    for (let i = 0; i < 5; i++) base.add('twig', 0x754831, x, -0.52, -15.1 - 1.7 * i, 0.14, 1.08, 0.14)
  }
  for (let i = 0; i < 74; i++) {
    const x = i % 2 === 1 ? -1.4 - rng() * 25 : 5.35 + rng() * 25
    const z = -16 - rng() * 9
    if (z < -20 && x > -6 && x < 10) continue
    fence.add('disk', i % 2 ? 0x45ab7e : 0x95bd52, x, -0.598, z, 0.27, 0.037, 0.25)
    if (i % 3 === 0)
      for (let j = 0; j < 8; j++)
        fence.add('bud', 0xffacc3, x + 0.08 * sin(j), -0.49, z + 0.08 * cos(j), 0.062, 0.13, 0.058, 0.43, j)
  }
  function rail(x: number, z: number, dx: number, dz: number, n: number) {
    for (let i = 0; i <= n; i++) {
      const px = x + (i * dx) / n,
        pz = z + (i * dz) / n
      fence.add('twig', 0x176b71, px, 0.47, pz, 0.086, 0.94, 0.086)
      fence.add('bud', 0xf9af30, px, 0.99, pz, 0.122, 0.127, 0.122)
      if (i < n)
        for (const y of [0.39, 0.82])
          fence.rod(y > 0.5 ? 0xfff0bd : 0x32969c, 0.055, [px, y, pz], [px + dx / n, y, pz + dz / n])
    }
  }
  rail(-32, 35, 24, 0, 14)
  for (const s of [-1, 1]) {
    rail(s * 8, s > 0 ? 27 : 35, 0, s > 0 ? 18 : 10, s > 0 ? 11 : 6)
    rail(s * 8, archZ - 1, -s * 7, 0, 4)
    rail(s, archZ - 1, 0, 1, 1)
  }
  rail(8, practiceArea.front, bumpers.x - 10, 0, 5)
  rail(bumpers.x + 2, practiceArea.front, practiceArea.left - bumpers.x - 2, 0, 5)
  rail(32, 23, practiceArea.right - 32, 0, 7)
  rail(practiceArea.right, 23, 0, practiceArea.back - 23, 6)
  rail(practiceArea.left, practiceArea.front, 0, practiceArea.back - practiceArea.front, 4)
  for (const [i, post] of poolFence.entries()) {
    const next = poolFence[i + 1]
    fence.add('twig', 0x176b71, post.x, 0.32, post.z, 0.075, 0.64, 0.075)
    fence.add('bud', 0xffb431, post.x, 0.68, post.z, 0.11, 0.11, 0.11)
    if (next) for (const y of [0.24, 0.55])
      fence.rod(y > 0.4 ? 0xfff0bd : 0x32969c, 0.048, [post.x, y, post.z], [next.x, y, next.z])
  }
  rail(-32, 35, 0, -23, 14)
  rail(-32, -1, 0, -14, 8)
  const side = island.bridgeWidth / 2
  rail(32, 23, 0, side - 23, 12)
  rail(32, -15, 0, 9, 6)
  for (const sign of [-1, 1]) {
    rail(32, sign * side, island.left - 32, 0, 5)
    const edge = sign < 0 ? 6 : side
    rail(island.left, sign * edge, 0, sign * (island.halfLength - edge), 10)
    rail(island.left, sign * island.halfLength, island.right - island.left, 0, 19)
  }
  rail(island.right, -island.halfLength, 0, island.halfLength * 2, 23)
  rail(-32, -15, 32 + wheel.x - pierHalfWidth, 0, 18)
  rail(32, -15, wheel.x + pierHalfWidth - 32, 0, 16)
  // Ceramic tile inlays along the promenade.
  for (const x of [-3.45, 3.45]) {
    for (const i of [-1, 1]) base.add('cube', 0xbb6e44, x + i * 0.18, 0.004, 19, 0.056, 0.008, 32)
    for (let i = 0; i < 83; i++)
      base.add('cube', [0x4faaa3, 0xfff0c1, 0xf3925e, 0xffce78][i % 4], x, 0.004, 3.28 + i * 0.385, 0.28, 0.009, 0.36)
  }
  for (const [x, z, r] of [
    [0, 3, 4.2],
    [2, -12, 2.2],
    [-21, 18, 4.5],
    [-15, 0, 9.15],
    [20, -5, 8.1],
    [0, 29, 2.65],
  ]) {
    for (let i = 0, n = Math.round((tau * r) / 0.39); i < n; i++) {
      const a = (i * tau) / n
      base.add(
        'cube',
        [0xc66c49, 0xfdb966, 0xecd294, 0x559f96][i % 4],
        x + r * sin(a),
        0.012,
        z + r * cos(a),
        0.367,
        0.008,
        0.25,
        0,
        a,
      )
    }
  }
  base.build(scene, false)
  fence.build(scene, true)
  function place(obj: T.Group, x: number, z: number, yaw = 0) {
    obj.position.set(x, 0, z)
    obj.rotation.y = yaw
    scene.add(obj)
    return obj
  }
  place(fixtures.createArch(), 0, archZ, Math.PI)
  place(fixtures.createCreamery(), shop.x, shop.z, shop.yaw)
  shade(shop.x, shop.z, 14, 12)
  const repeat = (fn: () => T.Group, locations: number[][], width: number) => {
    const model = fn()
    for (const [x, z, yaw] of locations) {
      place(model.clone(), x, z, yaw ?? 0)
      shade(x, z, width * 1.5, width * 1.35)
    }
  }
  place(createCinema(), cinema.x, cinema.z, cinema.yaw)
  shade(cinema.x, cinema.z, 14, 18)
  const popcorn = createPopcornStand()
  place(popcorn.root, popcornStand.x, popcornStand.z, popcornStand.yaw)
  shade(popcornStand.x, popcornStand.z, 3.7, 5.4)
  repeat(createChair, chairs, 1.2)
  repeat(fixtures.createBench, benches, 2.1)
  repeat(fixtures.createLamp, lamps, 1)
  repeat(fixtures.createCart, carts, 3.1)
  repeat(fixtures.createBin, bins, 1.1)
  repeat(fixtures.createSign, signs, 1)
  const bunch = fixtures.createBalloons()
  const balloons = [
    [-5.3, 20.9],
    [6.8, 21.4],
    [8, 6],
    [-5, -6],
    [-17, 11],
    [21, 24],
    [-7.7, 28],
    [6, -13.8],
  ].map(([x, z], i) => place(bunch.clone(), x, z, i * 2))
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
  const leaves = new Batch(),
    garden = new Batch(),
    blossom = new Batch(),
    canopy = new Batch()
  const clusters = new Batch(),
    sprig = random(384)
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
  // Tall garden borders and a few low gaps overlooking the lake.
  for (let i = 0; i < 80; i++) {
    const x = i < 32 ? i * 2 - 31 : (i % 2 ? 1 : -1) * 31.7,
      z = i < 32 ? 35 : 34 - (i - 32)
    if ((x > 30 && z < 4) || (x < -30 && z < 14) || (x > 30 && z > 6 && z < 23)) continue
    if ((z === 35 && x > -9) || (x > 30 && z >= 23)) continue
    leaves.add('ball', i % 2 ? 0x6caa48 : 0x92bf39, x, 0.36, z, 1.7, 1.12, 1.37)
    if (i % 3 === 0) garden.add('ball', i % 2 ? 0x337e54 : 0x519e56, x, 0.8, z, 1.09, 3 + rng() * 3, 1.18)
  }
  for (const [x, z, x2, z2, height] of [
    [-7, archZ, -5.8, 21.3, 6.2],
    [7, archZ, 7.22, 21.8, 6.2],
    [-5.8, 21.3, -6.1, 10.5, 5.6],
    [7.22, 21.8, 10.9, 6.3, 5.6],
    [-6.1, 10.5, 10.9, 6.3, 6.7],
    [-16, 11.5, -6.1, 10.5, 5.1],
    [10.9, 6.3, 18, 7, 5.1],
    [...cinemaLamp, 18, 7, 5.1],
  ]) {
    const yaw = Math.atan2(z - z2, x2 - x)
    const at = (t: number) => [x + (x2 - x) * t, height - 1.07 * sin(t * Math.PI), z + (z2 - z) * t]
    for (const [u, v] of [
      [x, z],
      [x2, z2],
    ])
      garden.add('twig', 0x296663, u, height / 2, v, 0.045, height, 0.045)
    const n = Math.round(Math.hypot(x2 - x, z2 - z) * 1.6)
    for (let i = 0; i < n; i++) {
      const a = at(i / n),
        b = at((i + 1) / n),
        c = at((i + 0.5) / n)
      garden.rod(0x764a37, 0.021, a, b)
      garden.add(
        'pennant',
        citrus[i % 5],
        c[0],
        c[1] - 0.35,
        c[2],
        0.31,
        0.67,
        0.045,
        Math.PI,
        yaw,
        (a[1] - b[1]) / 0.7,
      )
      garden.add('bud', 0xfff3bf, a[0], a[1] - 0.097, a[2], 0.065, 0.098, 0.065)
    }
  }
  garden.build(scene, true)
  canopy.build(scene, true, foliage)
  leaves.build(scene, false, foliage)
  blossom.build(scene, false, foliage)
  clusters.build(scene, false, foliage)
  const water = new Batch(),
    statue = new Batch()
  const { x, z } = fountain
  statue.add('disk', 0x198f98, x, 0.22, z, 3.55, 0.44, 3.55)
  statue.add('disk', 0xffe3a7, x, 0.49, z, 3.6, 0.13, 3.6)
  statue.add('disk', 0x40c8dd, x, 0.56, z, 3.33, 0.04, 3.33)
  statue.add('disk', 0x229f96, x, 0.93, z, 0.87, 0.84, 0.87)
  statue.add('disk', 0xffd47b, x, 1.34, z, 1.1, 0.14, 1.1)
  const gold = 0xf69930
  statue.add('ball', gold, x, 1.9, z, 0.83, 0.79, 0.71)
  statue.add('ball', gold, x + 0.27, 2.68, z, 0.9, 0.78, 0.79)
  statue.add('ball', 0xbd5f27, x + 1, 2.46, z, 0.47, 0.47, 0.68)
  for (const a of [-1, 1]) {
    statue.add('ball', gold, x - 0.08, 3.28, z + a * 0.48, 0.22, 0.29, 0.23)
    statue.add('ball', 0x542022, x + 0.86, 2.9, z + a * 0.5, 0.086)
    statue.add('ball', 0x542022, x + 1.42, 2.64, z + a * 0.14, 0.06)
    statue.add('ball', gold, x + 0.52, 1.84, z + a * 0.55, 0.44, 0.26, 0.21)
  }
  statue.add('ball', 0xff7f13, x + 0.28, 3.59, z, 0.26)
  statue.add('ball', 0x42a435, x + 0.1, 3.84, z, 0.23, 0.07, 0.14, 0, 0, -0.54)
  statue.build(scene, true, new T.MeshStandardMaterial({ metalness: 0.18, roughness: 0.37 }))
  for (let n = 0; n < 10; n++) {
    const a = (tau * n) / 10
    for (let i = 0; i < 16; i++) {
      const point = (f: number) => [
        x + sin(a) * (1.07 + f * 2),
        1.28 + 4 * f * (1 - f) - 0.7 * f,
        z + cos(a) * (1.07 + f * 2),
      ]
      water.rod(0x89e5ed, 0.049, point(i / 16), point((i + 1) / 16))
      const [px, py, pz] = point(i / 16)
      water.add('bud', 0xfffee1, px + 0.08 * rng(), py + 0.1 * rng(), pz, 0.033)
    }
  }
  const spray = new T.Group()
  water.build(spray, false)
  scene.add(spray)
  const petals = new T.BufferGeometry()
  const positions = new Float32Array(630)
  for (let i = 0; i < positions.length; i++) positions[i] = rng()
  petals.setAttribute('position', new T.BufferAttribute(positions, 3))
  const dust = new T.Points(
    petals,
    new T.PointsMaterial({ color: 0xffec9b, size: 0.049, transparent: true, opacity: 0.84 }),
  )
  dust.frustumCulled = false
  scene.add(dust)
  function draw(time: number) {
    popcorn.draw()
    wind.value = time
    balloons.forEach((v, i) => {
      v.rotation.z = 0.063 * Math.sin(time * 0.88 + i)
      v.rotation.x = 0.074 * Math.cos(time + i)
    })
    spray.position.y = 0.044 * Math.cos(time * 6)
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = ((i * 11.6 + time * 0.47) % 60) - 30 + Math.sin(time + i) * 0.44
      positions[i + 1] = 12 - ((i * 7.431 + time * 0.49) % 12)
      positions[i + 2] = ((i * 13.583) % 45) - 12 + Math.cos(time + i) * 0.71
    }
    petals.attributes.position.needsUpdate = true
  }
  return { draw, popcorn }
}
