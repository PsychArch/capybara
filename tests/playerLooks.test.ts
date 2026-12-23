import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createCapybara, type Pose } from '../src/characters.ts'
import { defaultPlayerLook, playerLooks } from '../src/playerLooks.ts'

function playerMesh(look = defaultPlayerLook) {
  const hero = createCapybara(0, 'player', look)
  const mesh = hero.root.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  return { hero, mesh }
}

function fingerprint(mesh: T.SkinnedMesh) {
  const positions = mesh.geometry.getAttribute('position')
  const colors = mesh.geometry.getAttribute('color')
  let hash = 2166136261
  for (let i = 0; i < positions.count; i++) {
    const values = [positions.getX(i), positions.getY(i), positions.getZ(i), colors.getX(i), colors.getY(i), colors.getZ(i)]
    for (const value of values) {
      hash = Math.imul(hash ^ Math.round(value * 1000), 16777619)
    }
  }
  return hash >>> 0
}

test('the character house has six named capybaras with different outfits', () => {
  assert.equal(playerLooks.length, 6)
  assert.equal(new Set(playerLooks.map((look) => look.id)).size, 6)
  assert.equal(new Set(playerLooks.map((look) => look.name)).size, 6)
  for (const look of playerLooks) {
    assert.ok(look.name.trim())
    assert.ok(look.blurb.trim())
    assert.ok(/^[0-9a-f]{6}$/.test(look.card.toString(16).padStart(6, '0')))
  }
  const outfits = playerLooks.map((look) => fingerprint(playerMesh(look).mesh))
  assert.equal(new Set(outfits).size, playerLooks.length, 'each character needs a distinct park outfit')

  const swimsuits = playerLooks.map((look) => {
    const { hero, mesh } = playerMesh(look)
    hero.setSwimsuit(true)
    return fingerprint(mesh)
  })
  assert.equal(new Set(swimsuits).size, playerLooks.length, 'each character needs a distinct swimsuit')
})

test('every character has a working swimsuit, all poses and an optional space helmet', () => {
  const poses: Pose[] = ['idle', 'swim', 'splash', 'walk', 'run', 'jump', 'land', 'sit', 'wave', 'eat', 'joy', 'talk']
  for (const look of playerLooks) {
    const { hero, mesh } = playerMesh(look)
    assert.equal(mesh.skeleton.bones.length, 16)
    hero.setTreat('ice cream')
    const clothes = mesh.geometry
    assert.ok(fingerprint(mesh) !== 0)
    let t = 0
    for (const pose of poses) {
      t += 1 / 60
      hero.update(t, 1 / 60, pose, 0)
      hero.root.updateMatrixWorld(true)
      assert.ok(new T.Box3().setFromObject(hero.root).isEmpty() === false, look.id + ' stays visible in ' + pose)
    }
    hero.setSwimsuit(true)
    assert.notEqual(mesh.geometry, clothes)
    const helmet = hero.root.getObjectByName('astronaut helmet')
    assert.equal(Boolean(helmet), look.theme === 'astronaut')
    if (helmet) assert.equal(helmet.visible, false)
    hero.setSwimsuit(false)
    assert.equal(mesh.geometry, clothes)
    if (helmet) assert.equal(helmet.visible, true)
    const positions = mesh.geometry.getAttribute('position')
    for (let i = 0; i < positions.count; i++)
      assert.ok(Number.isFinite(positions.getX(i) + positions.getY(i) + positions.getZ(i)))
  }
})

test('a capybara keeps the default look when no profile is passed', () => {
  const fallback = playerMesh()
  const explicit = playerMesh(playerLooks[0])
  assert.equal(fingerprint(fallback.mesh), fingerprint(explicit.mesh))
  assert.equal(defaultPlayerLook.id, playerLooks[0].id)
})
