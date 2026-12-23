import * as T from 'three'
import { createPlayer } from '../src/characters/capybara.ts'
import { cinemaInteraction } from '../src/cinema/places.ts'
import { batchDuration, flavors, launches, Popper } from '../src/cinema/popcorn.ts'
import { distance } from '../src/core/geometry.ts'
import { constrain } from '../src/world/boundaries.ts'
import { cinemaDoor, popcornCounter } from '../src/world/places.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

test('each batch pops once per kernel, waits for pickup and locks in its flavor', () => {
  const machine = new Popper()
  for (const flavor of flavors) {
    const pops: number[] = []
    const record = () => pops.push(machine.elapsed)
    machine.step(10, record)
    assert.equal(machine.phase, 'idle')
    assert.ok(machine.start(flavor))
    for (let i = 0; i < 100; i++) {
      machine.step((batchDuration - 0.01) / 100, record)
      assert.equal(machine.take(), undefined)
      assert.equal(machine.phase, 'popping')
      assert.equal(machine.start('Plain'), false)
    }
    assert.equal(pops.length, launches.length)
    assert.equal(new Set(pops).size, launches.length)
    machine.step(0.02, record)
    assert.equal(machine.phase, 'ready')
    machine.step(3600, record)
    assert.equal(pops.length, launches.length)
    assert.equal(machine.start('Chocolate'), false)
    assert.equal(machine.take(), flavor)
    assert.equal(machine.take(), undefined)
    assert.equal(machine.phase, 'idle')
  }
})

test('walking from the counter to the curtains changes the interaction and has no obstacles', () => {
  const prompts = new Set()
  for (let i = 0; i <= 40; i++) {
    const point = {
      x: popcornCounter.x + ((cinemaDoor.x - popcornCounter.x) * i) / 40,
      z: popcornCounter.z + ((cinemaDoor.z - popcornCounter.z) * i) / 40,
    }
    const adjusted = { ...point }
    constrain(adjusted)
    assert.ok(distance(point, adjusted) < 0.001)
    const prompt = cinemaInteraction(point)
    if (prompt) prompts.add(prompt)
  }
  assert.deepEqual([...prompts], ['popcorn', 'movie'])
  assert.equal(cinemaInteraction({ x: 0, z: 0 }), undefined)
})

test('the same bucket can move between the hand and cinema seat and be put away', () => {
  const hero = createPlayer()
  const armrest = new T.Group()
  const snack = { flavor: 'Chocolate', bucket: new T.Group() } as const
  hero.setTreat(snack)
  hero.update(1, 1, 'walk', 0)
  const hand = snack.bucket.parent
  assert.ok(hand)
  assert.equal(hero.root.getObjectById(snack.bucket.id), snack.bucket)
  hero.setTreat()
  armrest.add(snack.bucket)
  assert.equal(hero.root.getObjectById(snack.bucket.id), undefined)
  hero.setTreat(snack)
  hero.update(2, 1, 'sit', 0)
  assert.equal(snack.bucket.parent, hand)
  assert.equal(armrest.children.length, 0)
  hero.setTreat()
  assert.equal(snack.bucket.parent, null)
})
