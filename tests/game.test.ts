import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createRide, duration } from '../src/attractions/rides.ts'
import { createCapybara } from '../src/characters/capybara.ts'
import { createStations, nextSeat } from '../src/attractions/stations.ts'
import { slide, waterAt } from '../src/lagoon/lagoon.ts'
import { createCrowd } from '../src/crowd/crowd.ts'
import {
  coaster,
  bumpers,
  flying,
  practice,
  cinemaDoor,
  constrain,
  distance,
  rides,
  offset,
  promenade,
  counter,
  popcornCounter,
  obstacles,
} from '../src/world/layout.ts'

test('all stations and both snack counters can be reached on foot', () => {
  const remaining = [
    ...[...rides, coaster, slide, bumpers].map((r) => offset(r, 0, r.reach)),
    counter,
    popcornCounter,
    cinemaDoor,
    flying,
    practice,
  ]
  const pending = [promenade],
    seen = new Set<string>()
  while (pending.length && remaining.length) {
    const p = pending.pop()!
    const key = p.x + ',' + p.z
    if (seen.has(key)) continue
    seen.add(key)
    const adjusted = { ...p }
    constrain(adjusted)
    if (distance(adjusted, p) > 0.01 || waterAt(p).depth > 0) continue
    for (let i = remaining.length - 1; i >= 0; i--) if (distance(p, remaining[i]) < 1) remaining.splice(i, 1)
    for (const [x, z] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      pending.push({ x: p.x + x, z: p.z + z })
  }
  assert.deepEqual(remaining, [])
  for (const o of obstacles) {
    const p = { x: o.x, z: o.z }
    constrain(p)
    assert.ok(Number.isFinite(p.x + p.z))
  }
})

for (const { kind } of rides) {
  test(kind + ' seats return to their initial poses and reserve an empty seat at the entrance', () => {
    const ride = createRide(kind)
    const pos = () => ride.seats.map((seat) => seat.getWorldPosition(new T.Vector3()))
    const a = pos()
    ride.update(duration(kind))
    pos().forEach((p, i) => assert.ok(p.distanceTo(a[i]) < 0.0001))
    for (let t = 0; t < duration(kind); t += 0.23) {
      const { index, stop } = nextSeat(kind, t)
      assert.ok(index % 2 === 0 && stop >= t)
      ride.update(stop)
      const seat = pos()[index]
      assert.ok(Math.abs(seat.x) < 0.08 && seat.z >= -0.13)
    }
  })
}

test('boarding, interrupted trips, a second booking and automatic exits', () => {
  const scene = new T.Scene(),
    camera = new T.Vector3()
  for (const station of createStations(scene)) {
    let time = 0
    function tick(seconds: number) {
      for (let i = 0; i < Math.ceil(seconds * 25); i++) {
        station.update((time += 0.04), 0.04, camera)
      }
    }
    station.arrive()
    tick(2.25)
    assert.equal(station.phase, 'boarding')
    station.reset()
    assert.equal(station.phase, 'running')
    station.arrive()
    tick(5)
    assert.equal(station.phase, 'riding')
    assert.equal(station.boarding, 1)
    assert.ok(station.progress > 0)
    tick(duration(station.data.kind) + 2)
    assert.equal(station.phase, 'running')
  }
})

test('nearby guests reply to a wave, distant guests do not', () => {
  const scene = new T.Scene(),
    crowd = createCrowd(scene)
  const p = new T.Vector3(promenade.x, 0, promenade.z)
  assert.ok(crowd.wave(p))
  assert.equal(crowd.wave(new T.Vector3(80, 0, 80)), null)
  for (let i = 0; i < 500; i++) crowd.update(i / 20, 0.05, p, p)
  for (const guest of scene.children) {
    assert.ok(Number.isFinite(guest.position.length()))
    assert.ok(Math.abs(guest.position.x) < 32 && guest.position.z < 35)
  }
})

test('the avenue leads onto the bridge and its side rails stop lateral movement', () => {
  const pos = { ...promenade }
  for (let i = 0; i < 450; i++) {
    pos.z -= 0.1
    constrain(pos)
  }
  assert.ok(distance(pos, offset(rides[0], 0, rides[0].reach)) < 3)
  const before = pos.z
  for (let i = 0; i < 120; i++) {
    pos.x += 0.1
    constrain(pos)
  }
  assert.ok(pos.x < 4.3)
  assert.equal(pos.z, before)
})

test('the player can pick up a cone, eat and return to walking', () => {
  const hero = createCapybara(0, 'player')
  hero.setTreat('ice cream')
  for (let i = 0; i < 150; i++) hero.update(i / 60, 1 / 60, i < 128 ? 'eat' : 'walk', 2)
  hero.setTreat()
  hero.root.updateMatrixWorld()
  hero.root.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
})
