import * as T from 'three'
import { season } from '../art/climate.ts'
import { led } from '../art/kit.ts'
import { Batch, occlusion, shadow } from '../art/materials.ts'
import { createChair, createCinema } from '../cinema/building.ts'
import { createPopcornStand } from '../cinema/popcornStand.ts'
import type { Placement } from '../core/geometry.ts'
import { cos, pi, sin } from '../core/math.ts'
import { random } from '../core/random.ts'
import { createArch } from './arch.ts'
import { hangBunting } from './bunting.ts'
import { createCreamery } from './creamery.ts'
import { fencePier, fenceShore } from './fences.ts'
import { createFountain } from './fountain.ts'
import { createBalloons, createBench, createBin, createCart, createLamp, createSign } from './furniture.ts'
import { createGarden } from './garden.ts'
import { layPaving, layPier, layTiles } from './ground.ts'
import { layLampLight, layStrips } from './lampLight.ts'
import { floatLilies } from './lilies.ts'
import { createPetals } from './petals.ts'
import { archZ, cinema, popcornStand, shop } from './places.ts'
import { balloonStands, benches, bins, carts, chairs, lamps, signs } from './scenery.ts'

/** Furniture that repeats around the park, and how wide its shadow is. */
const furniture: { create: () => T.Group; spots: number[][]; width: number }[] = [
  { create: createChair, spots: chairs, width: 1.2 },
  { create: createBench, spots: benches, width: 2.1 },
  { create: createLamp, spots: lamps, width: 1 },
  { create: createCart, spots: carts, width: 3.1 },
  { create: createBin, spots: bins, width: 1.1 },
  { create: createSign, spots: signs, width: 1 },
]

/** Build everything between the attractions. */
export function park(scene: T.Scene) {
  const rng = random(107)
  const ao = occlusion()
  const shade = (x: number, z: number, w: number, d: number) => scene.add(shadow(ao, x, z, w, d))
  function place<Model extends T.Object3D>(model: Model, { x, z, yaw }: Placement) {
    model.position.set(x, 0, z)
    model.rotation.y = yaw
    scene.add(model)
    return model
  }

  const base = new Batch(),
    fence = new Batch()
  layPaving(scene, base)
  layPier(scene, base)
  layTiles(base)
  fencePier(base, fence)
  const lilies = new Batch(),
    pond = new T.Group()
  floatLilies(lilies, rng)
  lilies.build(pond, true)
  scene.add(pond)
  // The pads sink to the bottom before the lake freezes.
  season.follow((now) => (pond.visible = now !== 'winter'))
  fenceShore(fence)
  base.build(scene, false)
  fence.build(scene, true)

  place(createArch(), { x: 0, z: archZ, yaw: pi })
  place(createCreamery(), shop)
  shade(shop.x, shop.z, 14, 12)
  place(createCinema(), cinema)
  shade(cinema.x, cinema.z, 14, 18)
  const popcorn = createPopcornStand()
  place(popcorn.root, popcornStand)
  shade(popcornStand.x, popcornStand.z, 3.7, 5.4)
  for (const { create, spots, width } of furniture) {
    const model = create()
    for (const [x, z, yaw = 0] of spots) {
      place(model.clone(), { x, z, yaw })
      shade(x, z, width * 1.5, width * 1.35)
    }
  }
  const bunch = createBalloons()
  const balloons = balloonStands.map(([x, z], i) => place(bunch.clone(), { x, z, yaw: i * 2 }))

  const leds = new Batch()
  const sway = createGarden(scene, shade, rng, leds, (garden) => hangBunting(garden, leds))
  layStrips(leds)
  leds.build(scene, false, led)
  const spray = createFountain(scene, rng)
  const drift = createPetals(scene)
  layLampLight()

  function draw(time: number, camera: T.Vector3) {
    popcorn.draw()
    sway(time)
    balloons.forEach((balloon, i) => {
      balloon.rotation.z = 0.063 * sin(time * 0.88 + i)
      balloon.rotation.x = 0.074 * cos(time + i)
    })
    spray(time)
    drift(time, camera)
  }
  return { draw, popcorn }
}
