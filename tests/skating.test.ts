import { Vector3 } from 'three'
import { season } from '../src/art/climate.ts'
import { jumpDuration } from '../src/characters/poses.ts'
import { Movement } from '../src/game/movement.ts'
import { river, waterAt } from '../src/lagoon/geography.ts'
import { cubbies, room, shower, SwimDay } from '../src/lagoon/swimDay.ts'

import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'

afterEach(() => season.set('summer'))

/** Set off south from the middle of the lagoon, where there is room to skate, then let go. */
function outing(skates: boolean, run = false) {
  const motion = new Movement()
  const p = new Vector3(river.x - 3, 0, river.z - 4)
  const move = (seconds: number, z: number) => {
    for (let i = 0; i < seconds * 60; i++) motion.step(p, 1 / 60, 0, z, run, skates)
  }
  return { motion, p, move }
}

test('the lagoon only freezes in winter', () => {
  const { motion, p, move } = outing(true)
  move(0.5, 0)
  assert.ok(motion.wet && !motion.icy)
  motion.toggleTube()
  move(0.2, 0)
  assert.ok(motion.tube)
  // A swimmer is lifted onto the new ice, without the float.
  season.set('winter')
  move(0.1, 0)
  assert.ok(motion.icy && !motion.wet && !motion.tube)
  assert.equal(p.y, 0)
  const { x, z } = p
  move(2, 0)
  assert.ok(Math.hypot(p.x - x, p.z - z) < 0.5, 'no current carries a skater')
  season.set('spring')
  move(0.5, 0)
  assert.ok(motion.wet && !motion.icy)
  assert.ok(p.y < 0)
})

test('skates are fast and keep gliding, while shoes only shuffle', () => {
  season.set('winter')
  const travel = (skates: boolean) => {
    const { motion, p, move } = outing(skates)
    move(1, 1)
    const start = p.z
    move(0.6, 0)
    return { speed: motion.speed, glide: p.z - start }
  }
  const skater = travel(true),
    walker = travel(false)
  assert.ok(skater.glide > 1.5 && skater.speed > 2.5)
  assert.ok(walker.glide < skater.glide / 3)
})

test('a skater can jump on the ice and lands back on it', () => {
  season.set('winter')
  const { motion, p, move } = outing(true)
  move(0.2, 0)
  assert.ok(motion.jump())
  move(jumpDuration / 2, 0)
  assert.ok(p.y > 1 && motion.icy)
  move(jumpDuration, 0)
  assert.equal(p.y, 0)
})

test('the ice keeps skaters inside the park and never throws them', () => {
  season.set('winter')
  for (let a = 0; a < 12; a++) {
    const { motion, p } = outing(true, true)
    const angle = (a / 12) * Math.PI * 2
    for (let i = 0; i < 360; i++) {
      motion.step(p, 1 / 60, Math.cos(angle), Math.sin(angle), true, true)
      assert.ok(Number.isFinite(p.x + p.z) && motion.speed < 12, `${motion.speed}`)
    }
  }
})

test('in winter the cubbies hand out skating gear, with no shower or towel', () => {
  for (const girl of [true, false]) {
    const day = new SwimDay(girl)
    const [mine, other] = [girl, !girl].map((pink) => {
      const z = cubbies.find((c) => c > room.z === pink)!
      return { x: room.front, z }
    })
    assert.equal(waterAt(mine).depth, 0)
    assert.equal(day.interaction(other, true)?.action, undefined)
    const enter = day.interaction(mine, true)
    assert.ok(enter?.action === 'change' && enter.into === 'skate')
    assert.equal(day.interaction(shower, true)?.action, undefined)
    day.change(enter.into)
    assert.equal(day.outfit, 'skate')
    day.swim()
    assert.equal(day.outfit, 'skate')
    // The way back works in any season.
    for (const frozen of [true, false]) {
      const leave = day.interaction(mine, frozen)
      assert.ok(leave?.action === 'change' && leave.into === 'park')
    }
    // Someone who swam when the lagoon froze can change straight back.
    day.change('swim')
    day.swim()
    const back = day.interaction(mine, true)
    assert.ok(back?.action === 'change' && back.into === 'park')
    assert.equal(day.interaction(mine, false)?.action, undefined)
  }
})
