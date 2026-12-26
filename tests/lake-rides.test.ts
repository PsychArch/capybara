import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { season } from '../src/art/climate.ts'
import { attractionCatalog } from '../src/attractions/catalog.ts'
import { companion, fleetSize, flight, flyingLanterns } from '../src/attractions/lanterns/index.ts'
import { entrance, lanterns, treasure, wheel } from '../src/attractions/places.ts'
import { lakeTreasure } from '../src/attractions/treasure/index.ts'
import {
  ashore,
  crabZ,
  eddyZ,
  finish,
  knockTime,
  mapTime,
  photo,
  shellZ,
  voyage,
} from '../src/attractions/treasure/route.ts'
import { distance } from '../src/core/geometry.ts'
import { touchPrompt } from '../src/ui/touch.ts'
import { shores } from '../src/world/lake.ts'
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
  return { ride, advance, scene, seat, sounds, camera }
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
  for (let i = 0; i <= finish * 100; i++) {
    const { x, y, z } = voyage(i / 100)
    if (y > -3) assert.equal(Math.hypot(x, z), 0)
    assert.ok(Math.hypot(x, z - crabZ) > 5)
    assert.ok(Math.hypot(x - 6, z - shellZ) > 5)
    assert.ok(Math.hypot(x - 6, z - eddyZ) > 4)
  }
})

test('the cabin and the shell wait independently, then the pearl lights the way home', () => {
  const { ride, advance, scene, sounds, camera, seat } = make(lakeTreasure)
  const object = (name: string) => scene.getObjectByName(name)!
  const projected = (point: T.Vector3) => {
    camera.updateMatrixWorld()
    const p = point.clone().project(camera)
    assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1, String(p.toArray()))
  }
  let trips = 0
  for (const now of ['summer', 'winter'] as const) {
    season.set(now)
    camera.aspect = now === 'winter' ? 390 / 844 : 16 / 9
    camera.updateProjectionMatrix()
    ride.arrive(new T.Vector3())
    ride.interact()
    advance(7)
    assert.match(ride.hint(false), /glowfish/)
    projected(object('Guide fish').getWorldPosition(new T.Vector3()))
    assert.equal(object('Treasure chart').visible, false)
    advance(6)
    assert.match(ride.hint(false), /sunken ship/)
    advance(6)
    assert.match(ride.hint(false), /captain/)
    assert.equal(object('Treasure chart').visible, false)
    advance(60)
    assert.equal(ride.inspect().diveTime, mapTime)
    const map = object('Treasure chart')
    assert.ok(map.visible)
    for (const x of [-1.8, 1.8]) projected(map.localToWorld(new T.Vector3(x, 0, 0.08)))
    assert.deepEqual(touchPrompt(ride.hint(false)).actions[0], { code: 'KeyE', label: 'Take the map' })
    assert.equal(object('Claw greeter').visible, false)
    ride.interact()
    ride.interact()
    advance(31 - mapTime)
    const crab = object('Claw greeter')
    assert.ok(crab.visible && crab.position.y > 1.5)
    projected(crab.getWorldPosition(new T.Vector3()))
    assert.ok(!map.visible)
    advance(5)
    assert.match(ride.hint(false), /bubble/)
    const curtains = scene.getObjectsByProperty('name', 'Bubble curtains')
    assert.equal(curtains.length, 2)
    for (const spray of curtains) {
      assert.ok(spray.visible)
      const center = new T.Box3().setFromObject(spray).getCenter(new T.Vector3())
      assert.ok(Math.abs(center.x - seat.x) < 1)
      projected(center)
    }
    assert.equal(object('Whirlpool').scale.x, 0)
    advance(5)
    assert.match(ride.hint(false), /whirlpool/)
    projected(object('Whirlpool').localToWorld(new T.Vector3(0, 2, 0)))
    advance(60)
    assert.equal(ride.inspect().diveTime, knockTime)
    const gem = object('Moon pearl')
    assert.equal(gem.visible, false)
    assert.deepEqual(touchPrompt(ride.hint(false)).actions[0], { code: 'KeyE', label: 'Knock on the shell' })
    ride.interact()
    ride.interact()
    advance(2)
    assert.equal(ride.inspect().shellOpen, 1)
    assert.ok(gem.visible)
    advance(photo - knockTime - 2 + 0.5)
    const center = gem.getWorldPosition(new T.Vector3())
    projected(center)
    projected(seat)
    const ray = new T.Raycaster(camera.position, center.clone().sub(camera.position).normalize())
    scene.updateMatrixWorld()
    const hits = ray.intersectObjects(scene.children).filter((hit) => hit.object.visible && hit.object.parent.visible)
    assert.equal(hits[0].object.parent.name, gem.name)
    assert.ok(object('Pearl trail').visible)
    assert.equal(object('Souvenir pearl').visible, false)
    advance(ashore - photo)
    assert.ok(gem.visible && object('Souvenir pearl').visible)
    assert.equal(ride.boarding, 0)
    assert.equal(ride.inspect().pearls, trips)
    advance(3)
    assert.equal(ride.phase, 'running')
    assert.equal(ride.inspect().pearls, ++trips)
    assert.equal(ride.souvenir, 'Pearl × ' + trips)
    assert.ok(ride.near(entrance(treasure)))
  }
  assert.equal(sounds.filter((s) => s === 'knock').length, 2)
  ride.arrive(new T.Vector3())
  advance(35)
  ride.reset()
  assert.equal(ride.inspect().shellOpen, 0)
  assert.equal(ride.inspect().pearls, 2)
  assert.equal(ride.phase, 'running')
  season.set('summer')
})

test('all lanterns stay over the bay for any dispatch phase, clear of the wheel and each other', () => {
  const home = flight(0)
  let prev = home,
    path = 0
  assert.ok(fleetSize >= 12)
  const clear = (p: T.Vector3) => {
    for (const [l, r, b, f] of shores)
      assert.ok(Math.hypot(Math.max(0, l - p.x, p.x - r), Math.max(0, b - p.z, p.z - f)) > 1.75)
    assert.ok(p.x >= 15.5 && p.x < 38 && p.z <= -18 && p.z >= -36)
    assert.ok(Math.hypot(Math.max(0, Math.abs(p.x - wheel.x) - 14), p.z - wheel.z) > 4)
  }
  for (let i = 0; i <= 500; i++) {
    const t = i / 10,
      at = flight(t)
    clear(at)
    path += at.distanceTo(prev)
    assert.ok(at.distanceTo(prev) < 0.55)
    prev = at
    for (let j = 0; j < fleetSize; j++) {
      const other = companion(t, j)
      clear(other)
      assert.ok(distance(other, companion(t, j + 1)) > 4)
    }
    // The two orbits overlap only during the high crossing. Even the
    // highest companion roof must clear the passenger's lowest tassel.
    for (let j = 0; j < 90; j++) {
      const other = companion(j * 0.5, 0)
      if (distance(at, other) < 3.6) assert.ok(at.y > 10.9 + 5.2)
    }
  }
  assert.ok(path > 80 && flight(25).y < flight(12).y - 4)
  assert.ok(prev.distanceTo(home) < 0.001)
})

test('passengers rise into the formation, wave, land and immediately reboard', () => {
  const { ride, advance, seat, scene } = make(flyingLanterns)
  const fleet = scene.children.find((c) => c instanceof T.InstancedMesh && c.name === 'Mandarin lantern')
  assert.ok(fleet && fleet.count === fleetSize)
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

test('both lantern views frame other gondolas during the scenic loop', () => {
  const { ride, advance, camera, seat } = make(flyingLanterns)
  ride.arrive(new T.Vector3())
  advance(12)
  for (let t = 13; t <= 37; t++) {
    advance(1)
    for (const first of [true, false])
      for (const aspect of [390 / 844, 16 / 9]) {
        camera.aspect = aspect
        camera.updateProjectionMatrix()
        ride.view({ camera, seat, look: new T.Vector3(), first, yaw: 0, pitch: 0, zoom: 1 })
        camera.updateMatrixWorld()
        const visible = Array.from({ length: fleetSize }, (_, i) => {
          const point = companion(t, i)
          point.y += 2
          return point.project(camera)
        }).filter((p) => p.z < 1 && p.z > 0 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1)
        assert.ok(visible.length >= (aspect < 1 ? 1 : 3), 'flying alone at ' + t)
      }
  }
})
