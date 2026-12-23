import * as T from 'three'
import { createPlayer } from '../src/characters/capybara.ts'
import { jumpDuration, landingDuration, type Pose } from '../src/characters/poses.ts'

import test from 'node:test'
import assert from 'node:assert/strict'

function playerRig() {
  const player = createPlayer()
  player.setTreat('ice cream')
  const mesh = player.root.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  const { 0: body, 1: head, 9: freeElbow, 14: leftAnkle, 15: rightAnkle } = mesh.skeleton.bones
  const cone = body.children.find((o) => o instanceof T.Group)!
  let time = 0
  const update = (pose: Pose, dt: number) => {
    player.update((time += dt), dt, pose, 0)
    player.root.updateMatrixWorld()
  }
  return { body, head, freeElbow, ankles: [leftAnkle, rightAnkle], cone, update }
}
const at = (o: T.Object3D) => o.getWorldPosition(new T.Vector3())

test('jump tucks the legs, then knees bend on landing with planted feet and upright cone', () => {
  const { body, freeElbow, ankles, cone, update } = playerRig()
  update('run', 0.1)
  for (let i = 0; i <= 76; i++) {
    update('jump', jumpDuration / 76)
    const up = new T.Vector3(0, 1, 0).applyQuaternion(cone.getWorldQuaternion(new T.Quaternion()))
    assert.ok(up.y > 0.89)
    if (i === 38) {
      assert.ok(at(freeElbow).y > 0.9)
      for (const ankle of ankles) assert.ok(at(ankle).y > 0.17)
    }
  }
  const start = at(body)
  for (let i = 0; i <= 17; i++) {
    update('land', landingDuration / 17)
    for (const ankle of ankles) {
      assert.ok(Math.abs(at(ankle).y - 0.135) < 0.012)
      assert.ok(Math.abs(at(ankle).z) < 0.01)
    }
    if (i === 7) assert.ok(at(body).y < start.y - 0.07)
  }
  assert.ok(Math.abs(at(body).y - start.y) < 0.01)
})

test('seated gestures keep hips in place and standing returns the feet to ground immediately', () => {
  const { body, head, freeElbow, ankles, cone, update } = playerRig()
  const scoopToMouth = () =>
    head.worldToLocal(cone.localToWorld(new T.Vector3(0, 0.39, 0))).distanceTo(new T.Vector3(0, 0.104, 0.587))
  update('sit', 0.25)
  const seated = at(body),
    resting = at(freeElbow)
  assert.ok(scoopToMouth() > 0.3)
  for (let i = 0; i < 30; i++) update('sitWave', 1 / 60)
  assert.ok(at(freeElbow).y > resting.y + 0.13)
  assert.ok(at(body).distanceTo(seated) < 0.001)
  for (let i = 0; i <= 30; i++) update('sitEat', 1 / 60)
  assert.ok(scoopToMouth() < 0.18)
  assert.ok(at(body).distanceTo(seated) < 0.001)
  update('idle', 1 / 60)
  for (const ankle of ankles) assert.ok(at(ankle).y > 0.12)
})

test('the swimsuit stays on the same rig through swimming, floating and returning to land', () => {
  const hero = createPlayer()
  const mesh = hero.root.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  const clothes = mesh.geometry
  hero.wear('swim')
  const suit = mesh.geometry
  assert.notEqual(suit, clothes)
  for (const pose of ['swim', 'sit', 'walk'] as const) {
    hero.setWet(pose === 'walk' ? 0 : 1)
    hero.update(1, 0.1, pose, 0)
    assert.equal(mesh.geometry, suit)
  }
  hero.wear('park')
  assert.equal(mesh.geometry, clothes)
})
