import { Vector3 } from 'three'
import { slideDuration, slidePose } from '../src/attractions/glowGrove/route.ts'
import { slide } from '../src/attractions/places.ts'
import { distance, offset } from '../src/core/geometry.ts'
import { Movement } from '../src/game/movement.ts'
import { bucketCycle, island, landing, river, riverPoint, waterAt } from '../src/lagoon/geography.ts'
import { cubbies, cubbyAt, room, shower, SwimDay } from '../src/lagoon/swimDay.ts'
import { constrain } from '../src/world/boundaries.ts'

import test from 'node:test'
import assert from 'node:assert/strict'

test('the bridge is continuous in both directions and solid along both rails', () => {
  for (const dir of [-1, 1]) {
    const start = dir > 0 ? 30 : 41
    const p = { x: start, z: 0 }
    for (let i = 0; i < 110; i++) {
      p.x += 0.1 * dir
      constrain(p)
    }
    assert.ok(Math.abs(p.x - start - 11 * dir) < 1e-6)
    for (const x of [31, 36, 41]) {
      const q = { x, z: x === 36 ? 0 : 5 }
      for (let i = 0; i < 80; i++) {
        if (x === 36) q.z += dir * 0.1
        else q.x += x === 31 ? 0.1 : -0.1
        constrain(q)
      }
      if (x === 36) assert.ok(Math.abs(q.z) < island.bridgeWidth / 2)
      else assert.ok(x === 31 ? q.x < 32 : q.x > island.left)
    }
  }
})

test('wading, floating, paddling onto shore and jumping back in', () => {
  const motion = new Movement()
  const p = new Vector3(41, 0, 0)
  motion.toggleTube()
  assert.equal(motion.tube, false)
  const move = (frames: number, x: number) => {
    for (let i = 0; i < frames; i++) motion.step(p, 1 / 60, x, 0, false)
  }
  move(46, 1)
  assert.ok(motion.depth > 0 && motion.depth < 1)
  move(36, 1)
  assert.equal(motion.depth, 1)
  assert.ok(p.y < -0.6)
  assert.ok(!motion.jump())
  motion.toggleTube()
  move(1, 0)
  assert.ok(motion.tube && p.y > 0)
  motion.toggleTube()
  move(1, 0)
  assert.ok(motion.wet && !motion.tube)
  motion.toggleTube()
  move(112, -1)
  assert.ok(!motion.wet && !motion.tube)
  assert.equal(p.y, 0)
  assert.ok(motion.jump())
  move(80, 1)
  assert.ok(!motion.airborne && motion.wet)
})

test('a hands-free lap closes in 50 seconds and steering can overcome the current', () => {
  for (const dt of [1 / 45, 1 / 60]) {
    for (const radius of [0.94, 1, 1.05]) {
      const start = riverPoint(0, radius)
      const p = new Vector3(start.x, 0, start.z)
      const motion = new Movement()
      motion.step(p, 0, 0, 0, false)
      if (dt === 1 / 60) motion.toggleTube()
      for (let i = 0; i < Math.round(river.period / dt); i++) {
        motion.step(p, dt, 0, 0, false)
        assert.equal(motion.depth, 1)
      }
      assert.ok(distance(p, start) < 1e-5)
      for (let i = 0; i < 60; i++) motion.step(p, dt, 0, -1, true)
      assert.ok(p.z < -1)
    }
  }
  assert.equal(waterAt(landing).flow, 0)
})

test('the orange fills, wobbles, tips, pours and resets', () => {
  assert.equal(bucketCycle(0).fill, 0)
  assert.equal(bucketCycle(19).fill, 1)
  assert.notEqual(bucketCycle(19.1).angle, 0)
  assert.ok(bucketCycle(22).angle < -Math.PI / 2)
  assert.equal(bucketCycle(22).pour, 1)
  assert.deepEqual(bucketCycle(25), bucketCycle(0))
})

test('the lift, banked flume and splashdown form a continuous route with a dry exit', () => {
  const entry = offset(slide, 0, slide.reach)
  const dry = { ...entry }
  constrain(dry)
  assert.deepEqual(dry, entry)
  assert.equal(waterAt(entry).depth, 0)
  let prev = slidePose(0)
  for (let i = 1; i <= slideDuration * 60; i++) {
    const next = slidePose(i / 60)
    assert.ok(next.position.distanceTo(prev.position) < 0.24)
    assert.ok(next.rotation.angleTo(prev.rotation) < 0.22)
    prev = next
  }
  assert.ok(distance(prev.position, landing) < 0.001)
  assert.equal(waterAt(prev.position).depth, 1)
})

test('the dry approach from the bridge reaches every cubby and leaves a path to the beach', () => {
  const p = new Vector3(41.55, 0, 0)
  assert.equal(cubbyAt(p), undefined)
  for (const z of [...cubbies, 12.8]) {
    for (let i = 0; i < 150 && p.z < z; i++) {
      const x = Math.min(room.front + 0.75, 41.55 + p.z * 0.14)
      p.x = x
      p.z = Math.min(z, p.z + 0.05)
      constrain(p)
      assert.equal(p.x, x)
      assert.equal(waterAt(p).depth, 0)
    }
    assert.equal(cubbyAt(p), z === 12.8 ? undefined : z)
  }
  for (const z of cubbies) {
    const visitor = new Vector3(room.front + 0.75, 0, z)
    const motion = new Movement()
    for (let i = 0; i < 120; i++) motion.step(visitor, 1 / 60, 1, 0, false)
    assert.equal(motion.wet, false)
    assert.equal(cubbyAt(visitor), undefined)
  }
})

for (const girl of [false, true]) {
  test((girl ? 'girl' : 'boy') + ' uses both matching cubbies and dries off after a swim', () => {
    const day = new SwimDay(girl)
    const x = room.front + 0.6
    const bench = { x, z: room.z + (girl ? 2.5 : -2.5) * room.bay }
    for (const z of cubbies) {
      const spot = day.interaction({ x, z })
      if (z > room.z === girl) assert.equal(spot?.action, 'change')
      else {
        assert.equal(spot?.action, undefined)
        assert.match(spot!.label, girl ? /Girls/ : /Boys/)
      }
    }
    const door = { x, z: cubbies[girl ? 2 : 1] }
    assert.equal(day.interaction(shower)?.action, undefined)
    day.change('swim')
    assert.equal(day.interaction(shower)?.action, 'shower')
    day.finishWash('shower')
    assert.equal(day.interaction(bench)?.action, undefined)
    day.swim()
    assert.equal(day.interaction(door)?.action, undefined)
    assert.equal(day.interaction(bench)?.action, undefined)
    assert.equal(day.interaction(shower)?.action, 'shower')
    day.finishWash('shower')
    assert.equal(day.interaction(door)?.action, undefined)
    assert.equal(day.interaction(bench)?.action, 'dry')
    day.finishWash('dry')
    assert.equal(day.interaction(door)?.action, 'change')
    day.change('park')
    day.swim()
    assert.equal(day.swimsuit, false)
  })
}

test('diagonal movement after rinsing stays dry all the way to the girls’ wing', () => {
  const motion = new Movement()
  const p = new Vector3(shower.x, 0, shower.z)
  const day = new SwimDay(true)
  day.change('swim')
  day.swim()
  day.finishWash('shower')
  function walk(x: number, z: number, done: () => boolean) {
    for (let i = 0; i < 200 && !done(); i++) {
      motion.step(p, 1 / 45, x, z, true)
      assert.equal(motion.depth, 0)
    }
    assert.ok(done())
  }
  walk(1, 1, () => p.z >= 6)
  walk(-1, 0, () => p.x <= 42.2)
  walk(0, 1, () => p.z >= 11.7)
  assert.equal(day.interaction(p)?.action, 'dry')
  day.finishWash('dry')
  walk(0, -1, () => p.z <= 10.6)
  assert.equal(day.interaction(p)?.action, 'change')
})

test('the east rail stops swimmers, the west gap lets them out and the slide landing leads back to the bridge', () => {
  for (const sign of [-1, 1]) {
    const motion = new Movement()
    const p = new Vector3(54 + sign * 8, 0, 0)
    for (let i = 0; i < 100; i++) motion.step(p, 1 / 45, sign, 0, true)
    if (sign === 1) assert.ok(motion.wet)
    else assert.ok(!motion.wet && p.x < 42)
  }
  const p = new Vector3(landing.x, 0, landing.z)
  const motion = new Movement()
  for (let i = 0; i < 180 && p.x > 42; i++) motion.step(p, 1 / 45, -1, 0, true)
  assert.ok(p.x <= 42 && !motion.wet)
})
