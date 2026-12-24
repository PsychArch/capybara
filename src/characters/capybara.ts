import * as T from 'three'
import { season } from '../art/climate.ts'
import { Animator } from './animator.ts'
import { apparel } from './clothing.ts'
import { face } from './face.ts'
import { hatHeight, headwear } from './hats.ts'
import { HeldTreat } from './held.ts'
import { guestLook, type Look, type OutfitName, type PlayerName, players, vendorLook } from './look.ts'
import { dollMaterial } from './material.ts'
import type { Pose } from './poses.ts'
import { Sculpt } from './sculpt.ts'
import { costume, astronautHelmet } from './costumes.ts'
import { Head, Body, createSkeleton } from './skeleton.ts'
import type { Treat } from './treats.ts'
import { bladeHeight, type Outfit } from './wardrobe.ts'

function sculpt(look: Look, outfit: Outfit, detail: number) {
  const s = new Sculpt(detail)
  face(s, look, outfit)
  headwear(s, outfit)
  apparel(s, outfit, look.coat)
  if (look.profile && outfit === look.outfits.park) costume(s, look.profile)
  return s.mesh()
}

/** More detail up close. Switch a little later when moving away, to avoid flicker. */
function detailAt(distance: number, current: number) {
  if (distance < (current === 2 ? 5.4 : 4.55)) return 2
  return distance < (current ? 13.5 : 12) ? 1 : 0
}

/**
 * Build a capybara from its look: one skinned mesh on an animated skeleton. Outdoors, they dress
 * for the season.
 */
export function createCapybara(look: Look, outdoors = true) {
  const root = new T.Group()
  root.name = look.name
  const size = new T.Group()
  size.scale.set(look.scale * look.breadth, look.scale, look.scale)
  root.add(size)
  const bones = createSkeleton()
  const helmet = look.profile?.theme === 'astronaut' ? astronautHelmet(bones[Head]) : undefined
  const held = new HeldTreat(bones[Body])
  const animator = new Animator(bones, look, held)

  let outfit: OutfitName = 'park'
  let detail = look.closeUp ? 2 : 0
  const models = new Map<string, T.BufferGeometry>()
  const wrappedUp = () => outdoors && outfit === 'park' && season.level === 'winter' && !!look.outfits.winter
  const worn = () => look.outfits[wrappedUp() ? 'winter' : outfit] ?? look.outfits.park
  function model() {
    if (helmet) helmet.visible = worn() === look.outfits.park
    const key = (wrappedUp() ? 'winter' : outfit) + detail
    let geometry = models.get(key)
    if (!geometry) models.set(key, (geometry = sculpt(look, worn(), detail)))
    return geometry
  }
  const skinned = new T.SkinnedMesh(model(), dollMaterial)
  skinned.add(bones[Body])
  skinned.bind(new T.Skeleton(bones))
  skinned.castShadow = true
  skinned.receiveShadow = true
  skinned.boundingSphere = new T.Sphere(new T.Vector3(0, 0.805, 0), 1.31)
  size.add(skinned)

  let wetMaterial: T.MeshStandardMaterial | undefined
  /** Darken the fur and clothes, from 0 when dry to 1 when soaked. */
  function setWet(depth: number) {
    if (depth > 0 && !wetMaterial) {
      wetMaterial = dollMaterial.clone()
      wetMaterial.onBeforeCompile = dollMaterial.onBeforeCompile
    }
    wetMaterial?.color.setRGB(1 - 0.25 * depth, 1 - 0.25 * depth, 1 - 0.19 * depth)
    skinned.material = depth > 0 ? wetMaterial! : dollMaterial
  }

  function update(t: number, dt: number, pose: Pose, distance: number) {
    if (!animator.update(t, dt, pose, distance)) return
    const next = look.closeUp ? 2 : detailAt(distance, detail)
    if (detail !== next) {
      detail = next
      skinned.geometry = model()
    }
    skinned.castShadow = distance < 26
  }
  if (outdoors) season.follow(() => (skinned.geometry = model()))
  update(0, 0, 'idle', look.closeUp ? 0 : 35)
  animator.restart()

  return {
    root,
    height: look.scale * hatHeight(look.outfits.park),
    update,
    setWet,
    setTreat: (treat?: Treat | T.Group) => held.set(treat),
    wear(name: OutfitName) {
      outfit = name
      size.position.y = worn().skates ? bladeHeight * look.scale : 0
      skinned.geometry = model()
    },
  }
}
export type Capybara = ReturnType<typeof createCapybara>

export const createGuest = (seed: number) => createCapybara(guestLook(seed))
export const createVendor = (seed: number) => createCapybara(vendorLook(seed))
export const createPlayer = (name: PlayerName = 'boy') => createCapybara(players[name].look)
/** A player in a film, where the seasons outside don't matter. */
export const createActor = () => createCapybara(players.boy.look, false)
