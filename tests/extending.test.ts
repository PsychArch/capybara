import * as T from 'three'
import { season } from '../src/art/climate.ts'
import { attractionCatalog } from '../src/attractions/catalog.ts'
import { attractionFootprints, entrance } from '../src/attractions/places.ts'
import { createCapybara } from '../src/characters/capybara.ts'
import { hats } from '../src/characters/hats.ts'
import { guestLook, type Look, players, vendorLook } from '../src/characters/look.ts'
import { type Pose, poses } from '../src/characters/poses.ts'
import { garments } from '../src/characters/wardrobe.ts'
import { distance } from '../src/core/geometry.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

// These read the lists that new rides, clothes and poses are added to, so an
// incomplete entry fails here before anyone meets it in the park.

const sculpted = (look: Look, outdoors = true) => {
  const capybara = createCapybara(look, outdoors)
  // Come close enough for the small details, such as petals.
  capybara.update(1, 0, 'idle', 2)
  let mesh: T.SkinnedMesh | undefined
  capybara.root.traverse((part) => {
    if (part instanceof T.SkinnedMesh) mesh = part
  })
  return { capybara, mesh: mesh! }
}
const finite = (values: ArrayLike<number>) => Array.from(values).every(Number.isFinite)

test('every attraction has its own name, kind and a clear entrance', () => {
  const places = attractionCatalog.map((entry) => entry.place)
  assert.equal(new Set(places.map((p) => p.kind)).size, places.length)
  assert.equal(new Set(places.map((p) => p.name)).size, places.length)
  for (const place of places)
    for (const o of attractionFootprints) assert.ok(distance(entrance(place), o) > o.r, place.name + ' is blocked')
})

test('every garment and hat can be sculpted onto a guest', () => {
  const guest = guestLook(5)
  const wearing = (outfit: Partial<Look['outfits']['park']>): Look => ({
    ...guest,
    outfits: { park: { ...guest.outfits.park, ...outfit } },
  })
  const bare = sculpted(wearing({ hat: undefined })).mesh.geometry.attributes.position.count
  for (const garment of Object.values(garments))
    assert.ok(finite(sculpted(wearing({ garment })).mesh.geometry.attributes.position.array))
  for (const hat of Object.keys(hats) as (keyof typeof hats)[]) {
    const { position } = sculpted(wearing({ hat })).mesh.geometry.attributes
    assert.ok(finite(position.array) && position.count > bare, hat)
  }
})

test('every player character has a label and can change clothes and back', () => {
  for (const { label, look } of Object.values(players)) {
    assert.ok(label)
    const { capybara, mesh } = sculpted(look)
    const clothes = mesh.geometry
    capybara.wear('swim')
    assert.notEqual(mesh.geometry, clothes)
    capybara.wear('park')
    assert.equal(mesh.geometry, clothes)
  }
})

test('every pose moves the joints to finite positions, with or without a treat', () => {
  const { capybara } = sculpted(guestLook(5))
  let t = 0
  for (const treat of [undefined, 'ice cream'] as const) {
    capybara.setTreat(treat)
    for (const pose of Object.keys(poses) as Pose[]) {
      for (let i = 0; i < 30; i++) capybara.update((t += 1 / 60), 1 / 60, pose, 2)
      capybara.root.updateMatrixWorld()
      capybara.root.traverse((part) => assert.ok(finite(part.matrixWorld.elements), pose))
    }
  }
})

test('everyone wraps up for winter, except in films', () => {
  for (const look of [guestLook(5), vendorLook(3), players.boy.look, players.girl.look]) {
    const { capybara, mesh } = sculpted(look)
    const { mesh: actor } = sculpted(look, false)
    const costume = actor.geometry,
      clothes = mesh.geometry
    season.set('winter')
    const coat = mesh.geometry
    assert.notEqual(coat, clothes, look.name)
    assert.equal(actor.geometry, costume)
    // Other outfits don't change with the season.
    if (look.outfits.swim) {
      capybara.wear('swim')
      const suit = mesh.geometry
      season.set('summer')
      assert.equal(mesh.geometry, suit)
      season.set('winter')
      capybara.wear('park')
      assert.equal(mesh.geometry, coat)
    }
    season.set('spring')
    assert.equal(mesh.geometry, clothes)
    season.set('summer')
  }
})
