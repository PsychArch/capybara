import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { season } from '../src/art/climate.ts'
import { attractionCatalog } from '../src/attractions/catalog.ts'
import { flight, flyingLanterns } from '../src/attractions/lanterns/index.ts'
import { entrance, lanterns, treasure, wheel } from '../src/attractions/places.ts'
import { lakeTreasure } from '../src/attractions/treasure/index.ts'
import { crabZ, knockTime, shellZ, voyage } from '../src/attractions/treasure/route.ts'
import { distance } from '../src/core/geometry.ts'
import { touchPrompt } from '../src/ui/touch.ts'
import { constrain } from '../src/world/boundaries.ts'

function make(entry) {
  const scene = new T.Scene(),
    sounds: string[] = []
  // Stub only the sign and treasure-map canvas in the headless simulation.
  globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {} }) }) }
  const ride = entry.create({ scene, audio: { effect: (name) => sounds.push(name) } })
  delete globalThis.document
  const camera = new T.PerspectiveCamera(64, 390 / 844, 0.08, 310)
  const seat = new T.Vector3(),
    look = new T.Vector3()
  let t = 0
  function advance(dt: number) {
    t += dt
    ride.update({ t, dt, camera: camera.position, steer: 0, throttle: 0 })
    ride.mount.getWorldPosition(seat)
    if (ride.phase !== 'running') {
      ride.view({ camera, look, seat, first: false, yaw: 0, pitch: 0, zoom: 1 })
      assert.ok(camera.position.toArray().every(Number.isFinite))
    }
  }
  return { ride, advance, scene, seat, sounds }
}

test('the north shore has two clear, distinct approaches on the ordinary park map', () => {
  assert.equal(new Set(attractionCatalog.map((r) => r.place.kind)).size, attractionCatalog.length)
  for (const ride of [treasure, lanterns]) {
    assert.ok(attractionCatalog.some((r) => r.place === ride))
    const entry = entrance(ride)
    for (let z = entry.z; z <= -9; z += 0.1) {
      const x = entry.x - (ride === lanterns ? (z - entry.z) * 0.48 : 0)
      const p = { x, z }
      constrain(p)
      assert.deepEqual(p, { x, z })
    }
    for (const other of attractionCatalog)
      if (other.place !== ride) assert.ok(distance(entry, entrance(other.place)) > 6.36)
  }
})

test('the dive stays in its open pool at the surface and misses both claws and the shell', () => {
  for (let i = 0; i <= 3300; i++) {
    const { x, y, z } = voyage(i / 100)
    if (y > -3) assert.equal(Math.hypot(x, z), 0)
    assert.ok(Math.hypot(x, z - crabZ) > 5)
    assert.ok(Math.hypot(x - 6, z - shellZ) > 5)
  }
})

test('only a deliberate knock opens the pearl after the chart and crab, including under winter ice', () => {
  const { ride, advance, scene, sounds } = make(lakeTreasure)
  for (const now of ['summer', 'winter'] as const) {
    season.set(now)
    ride.arrive(new T.Vector3())
    advance(6)
    assert.ok(scene.getObjectByName('Treasure chart')!.visible)
    const crab = scene.getObjectByName('Claw greeter')!
    assert.equal(crab.visible, false)
    ride.interact()
    advance(4)
    assert.ok(crab.visible && crab.position.y > 1.5)
    assert.ok(!scene.getObjectByName('Treasure chart')!.visible)
    advance(15)
    advance(60)
    assert.equal(ride.inspect().diveTime, knockTime)
    assert.equal(scene.getObjectByName('Moon pearl')!.visible, false)
    assert.deepEqual(touchPrompt(ride.hint(false)).actions[0], { code: 'KeyE', label: 'Knock on the shell' })
    ride.interact()
    ride.interact()
    advance(2)
    assert.equal(ride.inspect().shellOpen, 1)
    assert.ok(scene.getObjectByName('Moon pearl')!.visible)
    advance(12.1)
    assert.equal(ride.phase, 'running')
  }
  assert.equal(sounds.filter((s) => s === 'knock').length, 2)
  ride.arrive(new T.Vector3())
  advance(19)
  ride.reset()
  assert.equal(ride.inspect().shellOpen, 0)
  assert.equal(ride.phase, 'running')
  season.set('summer')
})

test('lanterns cross the lake, clear the wheel, allow seated waves and return for repeat flights', () => {
  const { ride, advance, seat } = make(flyingLanterns)
  const home = flight(0)
  let prev = home,
    overLake = false
  for (let i = 0; i <= 500; i++) {
    const at = flight(i / 10)
    assert.ok(at.distanceTo(prev) < 0.85)
    assert.ok(at.z > wheel.z + 5)
    if (at.z > 36 && at.x < -8 && at.y > 14) overLake = true
    prev = at
  }
  assert.ok(overLake)
  assert.ok(prev.distanceTo(home) < 0.001)
  for (let i = 0; i < 2; i++) {
    ride.arrive(new T.Vector3())
    advance(8)
    assert.ok(seat.y > 15)
    assert.ok(touchPrompt(ride.hint(false)).actions.some((a) => a.code === 'KeyF'))
    assert.ok(ride.wave())
    assert.equal(ride.carry({ position: new T.Vector3(), start: new T.Vector3(), seat }), 'sitWave')
    advance(2)
    assert.ok(!ride.inspect().waving)
    advance(40.2)
    assert.equal(ride.phase, 'running')
    assert.equal(ride.boarding, 0)
  }
  ride.arrive(new T.Vector3())
  advance(17)
  ride.reset()
  assert.equal(ride.phase, 'running')
})
