import * as T from 'three'
import { createPaving } from '../art/ground.ts'
import { Batch } from '../art/materials.ts'
import { surfaced } from '../art/surface.ts'
import { pierHalfWidth, wheel } from '../attractions/places.ts'
import { cos, sin, tau } from '../core/math.ts'

/** Lay the paving, with foundations that reach into the lake. */
export function layPaving(scene: T.Scene, base: Batch) {
  const paving = createPaving()
  // One stretch of paving, centered on (x, z).
  function lay(x: number, z: number, w: number, d: number) {
    const tiles = new T.Mesh(new T.PlaneGeometry(w, d), paving(w, d))
    tiles.rotation.x = -Math.PI / 2
    tiles.position.set(x, 0, z)
    tiles.receiveShadow = true
    scene.add(tiles)
  }
  lay(0, 5.75, 64, 42.5)
  base.add('cube', 0xb78c65, 0, -0.56, 5.75, 64, 1.1, 42.5)
  // Extend the paving only under the entrance and the cinema promenade.
  for (const [x, z, w, d] of [
    [-12, 31, 40, 8],
    [0, 42, 16, 14],
    [38, 25, 12, 4],
  ]) {
    base.add('cube', 0xb78c65, x, -0.56, z, w, 1.1, d)
    lay(x, z, w, d)
  }
}

/** Boards out to the wheel. */
export function layPier(scene: T.Scene, base: Batch) {
  const boards = new Batch()
  boards.add('cube', 0x854631, wheel.x, -0.53, wheel.z, 14, 0.96, 9.6)
  for (let n = 0; n < 40; n++) {
    const z = -15.67 - n * 0.38
    const w = z > wheel.z + 4.8 ? 2 * pierHalfWidth + 0.25 : 14
    boards.add('cube', [0xd08a57, 0xda9760, 0xc9834c, 0xd6955a][n % 4], wheel.x, -0.041, z, w, 0.08, 0.373)
    for (const side of [-1, 1]) base.add('twig', 0x614931, wheel.x + side * 2.1, 0.003, z, 0.03, 0.007, 0.03)
  }
  boards.build(scene, false, surfaced(new T.MeshStandardMaterial({ roughness: 0.78 }), 'wood'))
}

export function layTiles(base: Batch) {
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
}
