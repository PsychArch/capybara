import { BumperRound, tireRadius } from '../src/attractions/bumpers/round.ts'
import { bumpers } from '../src/attractions/places.ts'
import { distance } from '../src/core/geometry.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

test('all cars wait through 3, 2, 1 even with the controls held', () => {
  const round = new BumperRound()
  const start = structuredClone(round.cars)
  for (const label of ['3', '2', '1']) {
    assert.equal(round.countdown, label)
    for (let i = 0; i < 60; i++) round.step(1 / 60, 1, 1)
    assert.deepEqual(round.cars, start)
  }
  assert.equal(round.countdown, 'Go!')
  round.step(1 / 60, 1, 1)
  assert.ok(round.cars[0].yaw > 0)
  round.cars.forEach((car, i) => assert.ok(distance(car, start[i]) > 0))
  for (let i = 1; i < 60; i++) round.step(1 / 60, -1, -1)
  assert.equal(round.countdown, '')
  assert.ok(round.cars[0].z < start[0].z)
})

test('both cars recoil and turn gently before their drivers regain control', () => {
  const round = new BumperRound()
  const [hero, guest] = round.cars
  round.step(3, 0, 0)
  let hit = false
  for (let i = 0; i < 60 && !hit; i++) hit = round.step(1 / 60, 0, 1)
  assert.ok(hit)
  assert.ok(hero.vz < 0 && guest.vz > 0)
  const gap = distance(hero, guest)
  assert.ok(gap >= tireRadius * 2 - 1e-6)
  const yaw = [hero.yaw, guest.yaw]
  for (let i = 0; i < 24; i++) round.step(1 / 60, 1, 1)
  assert.ok(distance(hero, guest) > gap && distance(hero, guest) < gap + 2)
  for (const [i, car] of [hero, guest].entries()) {
    assert.ok(car.spin > 0)
    const turn = Math.abs(car.yaw - yaw[i])
    assert.ok(turn > 0.2 && turn < 0.6)
  }
  for (let i = 0; i < 26; i++) round.step(1 / 60, 0, 0)
  assert.equal(hero.spin, 0)
  assert.equal(guest.spin, 0)
  const before = structuredClone([hero, guest])
  for (let i = 0; i < 18; i++) round.step(1 / 60, 1, 1)
  assert.ok(hero.yaw > before[0].yaw)
  assert.ok(distance(hero, before[0]) > 0.5)
  assert.ok(distance(guest, before[1]) > 0.2)
})

test('the open floor contains every car through sustained steering, reversing and bumps', () => {
  const round = new BumperRound()
  for (let i = 0; i < 60 * 45; i++) {
    round.step(1 / 45, Math.sin(i / 140), i % 300 < 215 ? 1 : -1)
    for (const car of round.cars) {
      assert.ok(Math.abs(car.x) + tireRadius < bumpers.width / 2)
      assert.ok(Math.abs(car.z) + tireRadius < bumpers.depth / 2)
      assert.ok(Number.isFinite(car.yaw))
    }
  }
})
