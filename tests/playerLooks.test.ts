import { SwimDay, cubbies, room } from '../src/lagoon/swimDay.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createCapybara } from '../src/characters/capybara.ts'
import type { Pose } from '../src/characters/poses.ts'
import { character } from '../src/characters/look.ts'
import { defaultPlayerLook, playerLooks } from '../src/characters/playerLooks.ts'

function playerMesh(look = defaultPlayerLook) {
  const hero = createCapybara(character(look).look)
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

test('the character house has six named capybaras with profiles and different outfits', () => {
  assert.equal(playerLooks.length, 6)
  assert.equal(new Set(playerLooks.map((look) => look.id)).size, 6)
  assert.equal(new Set(playerLooks.map((look) => look.name)).size, 6)
  assert.equal(new Set(playerLooks.map((look) => look.givenName)).size, 6)
  assert.equal(new Set(playerLooks.map((look) => look.title)).size, 6)
  for (const look of playerLooks) {
    assert.ok(look.name.trim())
    assert.ok(look.blurb.trim())
    assert.ok(look.givenName.trim())
    assert.ok(look.title.trim())
    assert.ok(look.gender === 'Boy' || look.gender === 'Girl')
    assert.ok(Number.isInteger(look.age) && look.age >= 9 && look.age <= 11)
    assert.ok(look.introduction.trim().length > 20)
    assert.ok(look.hobbies.trim())
    assert.ok(look.dream.trim())
    assert.ok(Boolean(look.quote?.trim() || look.secret?.trim()), 'each profile needs a quote or a secret')
    const displayedText = [
      look.name,
      look.givenName,
      look.title,
      look.gender,
      look.introduction,
      look.hobbies,
      look.dream,
      look.quote ?? '',
      look.secret ?? '',
      look.blurb,
    ].join(' ')
    assert.doesNotMatch(displayedText, /[\u3400-\u9fff]/, 'the character house should be English-only')
    assert.ok(/^[0-9a-f]{6}$/.test(look.card.toString(16).padStart(6, '0')))
  }
  const outfits = playerLooks.map((look) => fingerprint(playerMesh(look).mesh))
  assert.equal(new Set(outfits).size, playerLooks.length, 'each character needs a distinct park outfit')

  const swimsuits = playerLooks.map((look) => {
    const { hero, mesh } = playerMesh(look)
    hero.wear('swim')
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
    hero.wear('swim')
    assert.notEqual(mesh.geometry, clothes)
    const helmet = hero.root.getObjectByName('astronaut helmet')
    assert.equal(Boolean(helmet), look.theme === 'astronaut')
    if (helmet) assert.equal(helmet.visible, false)
    hero.wear('skate')
    assert.notEqual(mesh.geometry, clothes)
    if (helmet) assert.equal(helmet.visible, false)
    hero.wear('park')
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

test('all six friends follow their profile to the right wing for swimming and skating', () => {
  for (const profile of playerLooks) {
    const day = new SwimDay(character(profile).girl)
    for (const frozen of [false, true]) {
      for (const z of cubbies) {
        const option = day.interaction({ x: room.front + 0.4, z }, frozen)
        if ((z > room.z) === (profile.gender === 'Girl')) {
          assert.equal(option?.action, 'change')
          assert.equal(option.into, frozen ? 'skate' : 'swim')
        } else {
          assert.equal(option?.action, undefined)
          assert.match(option.label, new RegExp('Use the ' + profile.gender + 's'))
        }
      }
    }
  }
})
