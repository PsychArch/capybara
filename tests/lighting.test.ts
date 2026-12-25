import { trackPoint } from '../src/attractions/coaster/track.ts'
import {
  attractionFootprints,
  bumpers,
  circuits,
  coaster,
  entrance,
  flying,
  practice,
  slide,
  wheel,
} from '../src/attractions/places.ts'
import { high, podium } from '../src/attractions/trapeze/run.ts'
import { distance, type Point } from '../src/core/geometry.ts'
import { room } from '../src/lagoon/swimDay.ts'
import { constrain } from '../src/world/boundaries.ts'
import { area, lampHeight, pools, strips, washes } from '../src/world/lighting.ts'
import { cinemaDoor, counter, fountain, popcornCounter, spawn } from '../src/world/places.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

test('every light fits in the picture that lights the park, or its edge would show as a line', () => {
  const inside = (x: number, z: number, reach: number) =>
    x - reach >= area.left &&
    x + reach <= area.left + area.width &&
    z - reach >= area.back &&
    z + reach <= area.back + area.depth
  for (const [{ x, z }, reach] of [...pools, ...washes]) assert.ok(inside(x, z, reach), `light at ${x}, ${z}`)
  for (const { path, reach } of strips) for (const { x, z } of path) assert.ok(inside(x, z, reach), `strip at ${x}, ${z}`)
})

test('every entrance and counter has a lamp nearby', () => {
  const places = [
    ...[...circuits, coaster, slide, bumpers].map((ride) => entrance(ride)),
    ...[flying, practice, cinemaDoor, counter, popcornCounter, fountain, spawn],
    { x: room.front, z: room.z },
  ]
  for (const at of places)
    assert.ok(
      pools.some(([lamp, reach]) => distance(lamp, at) < reach * 0.7),
      `it is dark at ${at.x}, ${at.z}`,
    )
})

test('strips in the ground stay out from under the rides', () => {
  for (const { path } of strips)
    for (const point of path)
      for (const ride of attractionFootprints) assert.ok(distance(point, ride) > ride.r, `${point.x}, ${point.z}`)
})

test('much of the park stays dark, but a light is never far away', () => {
  const lit = (at: Point) =>
    pools.some(([lamp, reach]) => distance(lamp, at) < reach * 0.7) ||
    strips.some(({ path, reach }) => path.some((p) => distance(p, at) < reach))
  const edge = (at: Point) => Math.min(...pools.map(([lamp, reach]) => distance(lamp, at) - reach))
  let walked = 0,
    dark = 0
  for (let x = area.left; x < area.left + area.width; x += 1.5)
    for (let z = area.back; z < area.back + area.depth; z += 1.5) {
      const at = { x, z }
      constrain(at)
      if (distance(at, { x, z }) > 0.01) continue
      walked++
      if (!lit(at)) dark++
      assert.ok(edge(at) < 12, `${x}, ${z} is ${edge(at).toFixed(1)} m from the nearest light`)
    }
  const share = dark / walked
  assert.ok(share > 0.3 && share < 0.6, `${(share * 100).toFixed()}% of the ground is dark`)
})

test('riders stay in the light all the way up', () => {
  const seats = [
    ...Array.from({ length: 200 }, (_, i) => {
      const { x, y, z } = trackPoint(i / 200)
      return { x, y: y + 1, z, ride: 'coaster' }
    }),
    ...Array.from({ length: 24 }, (_, i) => {
      const turn = (i / 24) * Math.PI * 2
      return { x: wheel.x + 13 * Math.sin(turn), y: 15 + 13 * Math.cos(turn), z: wheel.z, ride: 'wheel' }
    }),
    { ...high, ride: 'trapeze' },
    { ...podium, ride: 'trapeze' },
    { ...slide, y: 13, ride: 'slide' },
  ]
  for (const { ride, ...seat } of seats)
    assert.ok(
      pools.some(
        ([lamp, reach, , , height = lampHeight]) => height >= seat.y && distance(lamp, seat) < reach * 0.7,
      ),
      `the ${ride} is dark at ${seat.x}, ${seat.y}, ${seat.z}`,
    )
})
