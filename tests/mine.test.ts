import assert from 'node:assert/strict'
import test from 'node:test'
import {
  board,
  delivery,
  ding,
  finish,
  frame,
  leave,
  rail,
  reveal,
  radius,
  reverse,
  story,
} from '../src/attractions/mine/story.ts'
import { coaster, entrance, mine } from '../src/attractions/places.ts'
import { distance } from '../src/core/geometry.ts'
import { constrain } from '../src/world/boundaries.ts'
import { obstacles } from '../src/world/obstacles.ts'

test('Orange Mine has its own unobstructed approach from the fountain path', () => {
  const entry = entrance(mine)
  assert.ok(distance(entry, entrance(coaster)) > 20)
  for (let x = 0; x >= entry.x; x -= 0.1) {
    const at = { x, z: 24.8 }
    const after = { ...at }
    constrain(after)
    assert.deepEqual(after, at)
  }
  for (let z = 24.8; z <= entry.z; z += 0.1) {
    for (const o of obstacles) assert.ok(distance({ x: entry.x, z }, o) >= o.r + 0.42)
  }
})

test('the orange closes in while the car is climbing, then waits for the bell before reverse', () => {
  const start = story(reveal),
    near = story(ding)
  assert.equal(story(board).boarding, 1)
  assert.ok(near.at.y > start.at.y + 1)
  assert.ok(near.fruit.z < start.fruit.z - 6)
  assert.ok(near.roll < start.roll - 4)
  assert.deepEqual(story(reverse), near)
  assert.ok(reverse - ding >= 0.75)
  for (let frame = 0; frame <= finish * 60; frame++) {
    const t = frame / 60
    const { car, fruit } = story(t)
    assert.ok(rail(car).distanceTo(fruit) > radius + 1.6)
    if (t < ding) assert.ok(car <= story(t + 1 / 60).car)
    if (t >= reverse) assert.ok(car >= story(t + 1 / 60).car)
  }
})

test('the orange reaches the workshop before the shutter opens and both riders disembark', () => {
  const delivered = story(delivery)
  assert.equal(delivered.fruit.x, 6)
  assert.equal(delivered.fruit.z, 6)
  assert.equal(delivered.window, 0)
  assert.ok(delivered.car > 0)
  assert.equal(story(leave).window, 1)
  assert.equal(story(leave).car, 0)
  assert.equal(story(leave).boarding, 1)
  assert.equal(story(finish).boarding, 0)
})

test('both camera modes keep the approach clear on wide and tall screens, with one bell per trip', async () => {
  const T = await import('three')
  const { orangeMine } = await import('../src/attractions/mine/index.ts')
  const scene = new T.Scene()
  const sounds: string[] = []
  // The two station signs only need a text canvas when building the model.
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {} }) }) }
  const ride = orangeMine.create({ scene, audio: { effect: (name) => sounds.push(name) } })
  delete globalThis.document
  const camera = new T.PerspectiveCamera(64, 1, 0.08, 310)
  const seat = new T.Vector3(),
    look = new T.Vector3()
  const ray = new T.Raycaster()
  const fruit = scene.getObjectByName('Rolling mandarin')!
  const step = (t: number, dt: number) => ride.update({ t, dt, camera: camera.position, steer: 0, throttle: 0 })
  ride.arrive(seat)
  step(7, 7)
  ride.reset()
  assert.equal(ride.phase, 'running')
  for (let trip = 1; trip <= 2; trip++) {
    ride.arrive(seat)
    for (let frame = 1; frame <= finish * 20 + 1; frame++) {
      const t = frame / 20
      step(t, 0.05)
      if (t < reveal + 1.5 || t > reverse || frame % 5) continue
      scene.updateMatrixWorld()
      ride.mount.getWorldPosition(seat)
      const center = fruit.getWorldPosition(new T.Vector3())
      for (const aspect of [390 / 844, 16 / 9])
        for (const first of [false, true]) {
          camera.aspect = aspect
          camera.updateProjectionMatrix()
          ride.view({ camera, look, seat, first, facing: 0, yaw: 0, pitch: 0, zoom: 1 })
          camera.updateMatrixWorld()
          const projected = center.clone().project(camera)
          assert.ok(Math.abs(projected.x) < 0.9 && Math.abs(projected.y) < 0.9)
          ray.set(camera.position, center.clone().sub(camera.position).normalize())
          const hit = ray.intersectObjects(scene.children)[0]
          assert.ok(hit?.object.parent === fruit, `blocked at ${t}s by ${hit?.object.parent?.name}`)
        }
    }
    assert.equal(ride.phase, 'running')
    ride.reset()
    assert.equal(ride.inspect?.().window, 1)
    assert.deepEqual(sounds, Array(trip).fill('bell'))
  }
})

test('the car winds along the same rails in reverse, dipping and climbing between bends', () => {
  assert.ok(story(ding).car > 68)
  assert.ok(finish > 40 && finish < 55)
  for (const [start, end] of [
    [board, ding],
    [reverse, 40],
  ]) {
    let left = 0,
      right = 0,
      climb = 0,
      drop = 0,
      last = story(start)
    for (let i = 1; i <= 800; i++) {
      const now = story(start + ((end - start) * i) / 800)
      const turn = frame(now.car).yaw - frame(last.car).yaw
      left += Math.max(0, turn)
      right += Math.max(0, -turn)
      climb += Math.max(0, now.at.y - last.at.y)
      drop += Math.max(0, last.at.y - now.at.y)
      assert.ok(now.at.distanceTo(last.at) < 0.25)
      assert.deepEqual(now.at, rail(now.car))
      last = now
    }
    assert.ok(left > 4 && right > 4 && climb > 3 && drop > 3)
  }
})
