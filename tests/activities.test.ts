import * as T from 'three'
import { createCoaster } from '../src/attractions/coaster/coaster.ts'
import { coasterDuration, placeAlongTrack, routeDistance, trackLength } from '../src/attractions/coaster/track.ts'
import { jumpDuration, landingDuration } from '../src/characters/poses.ts'
import { distance, offset } from '../src/core/geometry.ts'
import { availableSeats, closestSeat, jumpArc, jumpHeight, Movement } from '../src/game/movement.ts'
import { obstacles } from '../src/world/obstacles.ts'
import { benches, seatedVisitors } from '../src/world/scenery.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

test('a running jump follows a single arc, has no second takeoff, and lands cleanly', () => {
  const m = new Movement(),
    p = new T.Vector3(0, 0, 23)
  for (let i = 0; i < 40; i++) m.step(p, 0.01, 0, -1, true)
  const start = p.z
  assert.ok(m.jump())
  for (let i = 0; i < 38; i++) m.step(p, 0.01, 0, -1, true)
  assert.ok(Math.abs(p.y - jumpHeight) < 0.0001)
  assert.ok(start - p.z > 2.65)
  assert.ok(!m.jump())
  assert.equal(jumpArc(jumpDuration), 0)
  for (let i = 0; i < 38; i++) m.step(p, 0.01, 0, -1, true)
  assert.equal(p.y, 0)
  assert.ok(m.landing)
  m.step(p, landingDuration + 0.01, 0, 0, false)
  assert.ok(m.jump())
})

test('Shift accelerates beyond walking and diagonal speed stays normalized', () => {
  function distanceWalked(x: number, z: number, run: boolean) {
    const m = new Movement(),
      p = new T.Vector3(0, 0, 9)
    for (let i = 0; i < 30; i++) m.step(p, 1 / 60, x, z, run)
    return p.distanceTo(new T.Vector3(0, 0, 9))
  }
  const running = distanceWalked(0, -1, true)
  assert.ok(running > 2 * distanceWalked(0, -1, false))
  assert.ok(Math.abs(running - distanceWalked(1, -1, true)) < 1e-6)
})

test('all available seats avoid seated guests and have unobstructed exits', () => {
  assert.equal(availableSeats.filter((seat) => seat.kind !== 'lounger').length, 19)
  assert.equal(availableSeats.filter((seat) => seat.kind === 'lounger').length, 3)
  for (const seat of availableSeats) {
    for (const [index, , x] of seatedVisitors) {
      const [bx, bz, yaw] = benches[index]
      assert.ok(distance(seat, offset({ x: bx, z: bz, yaw }, x, 0.112)) > 0.9)
    }
    const m = new Movement(),
      p = new T.Vector3()
    assert.equal(closestSeat(seat), seat)
    m.sit(p, seat)
    assert.equal(p.y, seat.height)
    assert.ok(!m.jump())
    m.step(p, 0.02, 0, 0, false)
    assert.equal(m.seat, seat)
    m.step(p, 0.02, 0, 1, false)
    assert.equal(m.seat, undefined)
    assert.equal(p.y, 0)
    for (const o of obstacles) assert.ok(distance(p, o) >= o.r + 0.415)
  }
})

test('coaster track has continuous banked motion, a high crest and a level return', () => {
  const car = new T.Object3D()
  let prev = -1,
    crest = 0,
    maxBank = 0,
    peakSpeed = 0
  for (let i = 0; i <= 800; i++) {
    const s = routeDistance(i / 800)
    assert.ok(s > prev)
    if (i > 0) peakSpeed = Math.max(peakSpeed, ((s - prev) * 800) / coasterDuration)
    prev = s
    placeAlongTrack(s, car)
    const right = new T.Vector3(1, 0, 0).applyQuaternion(car.quaternion)
    maxBank = Math.max(maxBank, Math.abs(right.y))
    crest = Math.max(crest, car.position.y)
    assert.ok(Math.abs(car.quaternion.length() - 1) < 0.00001)
  }
  assert.ok(peakSpeed > 12 && crest > 18 && maxBank > 0.45)
  assert.ok(Math.abs(prev - trackLength) < 0.00001)
  assert.ok(car.position.distanceTo(new T.Vector3(-30, 0.62, 4)) < 0.00001)
})

test('coaster dispatch, early departure and replay return to the same platform', () => {
  const scene = new T.Scene(),
    camera = new T.Vector3(),
    express = createCoaster(scene)
  const position = () => express.mount.getWorldPosition(new T.Vector3())
  const initial = position()
  let t = 0
  const run = (seconds: number) => {
    for (let i = 0; i < Math.round(30 * seconds); i++)
      express.update({ t: (t += 1 / 30), dt: 1 / 30, camera, steer: 0, throttle: 0 })
  }
  express.arrive()
  run(1)
  assert.equal(express.phase, 'boarding')
  run(10)
  assert.equal(express.phase, 'riding')
  assert.ok(position().y > 18)
  express.reset()
  run(0.1)
  assert.ok(position().distanceTo(initial) < 0.0001)
  express.arrive()
  run(2.1 + coasterDuration)
  assert.equal(express.phase, 'leaving')
  run(2)
  assert.equal(express.phase, 'running')
  assert.ok(position().distanceTo(initial) < 0.0001)
})
