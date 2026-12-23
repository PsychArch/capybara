import { Vector3 } from 'three'
import { bumpers, flying, practice, practiceArea, trapezeDeck } from '../src/attractions/places.ts'
import { grip, high, launchHeight, liftX, low, overhead, podium, TrapezeRun } from '../src/attractions/trapeze/run.ts'
import { createPlayer } from '../src/characters/capybara.ts'
import { distance, offset } from '../src/core/geometry.ts'
import { constrain } from '../src/world/boundaries.ts'
import { archZ, popcornCounter } from '../src/world/places.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

const at = (p: { x: number; z: number }) => new Vector3(p.x, 0, p.z)

function ropeLength(run: TrapezeRun, rig: typeof high) {
  const paws = run.mount.localToWorld(new Vector3(0, grip.height, grip.reach))
  return Math.hypot(paws.x - rig.x - grip.reach, paws.y + overhead - grip.height - rig.y)
}

test('walk from popcorn past bumpers to practice, the ladder and back inside the gate', () => {
  const p = at(popcornCounter)
  const cars = offset(bumpers, 0, bumpers.reach)
  assert.ok(bumpers.z + bumpers.depth / 2 < archZ && trapezeDeck.back < archZ)
  assert.ok(Math.abs(bumpers.x + bumpers.width / 2 - trapezeDeck.left) < 1)
  function walk(x: number, z: number, steps: number) {
    for (let i = 0; i < steps; i++) {
      p.x += x
      p.z += z
      constrain(p)
    }
  }
  walk(-0.05, 0, 22)
  walk(0, 0.05, 111)
  walk(-0.05, 0, 19)
  assert.ok(distance(p, cars) < 0.01)
  walk(0.1, 0, 145)
  walk(0, 0.1, 55)
  assert.ok(distance(p, practice) < 0.01)
  walk(0.1, 0, 64)
  assert.ok(distance(p, flying) < 0.01)
  walk(0, 0.1, 40)
  assert.ok(p.z < practiceArea.back)
  walk(0.1, 0, 70)
  assert.ok(p.x < practiceArea.right)
  p.copy(at(practice))
  walk(0, -0.1, 55)
  walk(-0.1, 0, 145)
  assert.ok(distance(p, cars) < 0.01)
})

test('practice swings both ways close to the mat and ends at its own entrance', () => {
  const run = new TrapezeRun()
  run.arrive(at(practice))
  let left = false,
    right = false
  for (let i = 0; i < 600 && run.stage !== 'idle'; i++) {
    run.step(1 / 60)
    const p = run.mount.position
    assert.ok(!run.music && p.y >= 0 && p.y < 1.2)
    if (run.stage !== 'practice') continue
    assert.equal(run.pose, 'hang')
    assert.ok(Math.abs(ropeLength(run, low) - low.length) < 1e-6)
    if (p.x < low.x - 1) left = true
    if (p.x > low.x + 1) right = true
  }
  assert.ok(left && right)
  assert.deepEqual(run.mount.position, at(practice))
})

test('the main swing starts at the ladder top, releases smoothly and lands seated', () => {
  const run = new TrapezeRun()
  run.arrive(at(flying))
  const visited = new Set<string>()
  const p = run.mount.position
  for (let i = 0; i < 18 * 60; i++) {
    const last = p.clone()
    run.step(1 / 60)
    visited.add(run.stage)
    assert.ok(p.distanceTo(last) < 0.2)
    assert.equal(run.music, run.stage === 'swing' || run.stage === 'flight')
    if (run.stage === 'climb') {
      assert.equal(run.pose, 'climb')
      assert.ok(p.y >= last.y)
    }
    if (run.stage === 'swing') {
      assert.equal(run.pose, 'hang')
      assert.ok(Math.abs(ropeLength(run, high) - high.length) < 1e-6)
      assert.ok(p.y > 1 && p.y < launchHeight + 0.5)
    }
  }
  assert.deepEqual([...visited], ['approach', 'climb', 'launch', 'swing', 'flight', 'seated'])
  assert.ok(launchHeight > 6)
  assert.ok(podium.y > 0 && podium.y < createPlayer().height)
  assert.deepEqual(p, new Vector3(podium.x, podium.y, podium.z))
  assert.equal(run.pose, 'sit')
})

test('optional wave, independent dismount and Cloud Elevator, then repeat without waving', () => {
  const run = new TrapezeRun()
  for (const wave of [true, false]) {
    run.arrive(at(flying))
    run.step(17)
    run.step(45)
    assert.equal(run.pose, 'sit')
    if (wave) {
      run.wave()
      run.step(0.5)
      assert.equal(run.pose, 'sitWave')
      assert.equal(run.mount.position.y, podium.y)
    }
    run.interact()
    run.step(3)
    assert.equal(run.pose, 'idle')
    assert.equal(run.mount.position.y, 0)
    assert.equal(run.cabin.x, liftX)
    run.interact()
    run.step(4)
    assert.ok(run.cabin.y > 4 && run.cabin.x < liftX && run.cabin.x > practice.x)
    assert.ok(distance(run.mount.position, run.cabin) < 1e-6)
    run.step(4)
    assert.equal(run.stage, 'idle')
    assert.deepEqual(run.mount.position, at(practice))
    run.reset()
  }
  run.arrive(at(practice))
  run.step(2)
  assert.equal(run.stage, 'practice')
})

test('interrupting the swing or elevator leaves the next trip ready to go', () => {
  const run = new TrapezeRun()
  run.arrive(at(flying))
  run.step(7)
  assert.ok(run.music)
  run.reset()
  assert.ok(!run.music)
  run.arrive(at(flying))
  run.step(17)
  run.interact()
  run.step(1)
  run.interact()
  run.step(4)
  run.reset()
  assert.equal(run.cabin.x, liftX)
  assert.equal(run.cabin.y, 0)
  run.arrive(at(flying))
  run.step(2)
  assert.equal(run.pose, 'climb')
})
