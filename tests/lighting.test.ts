import { attractionFootprints, bumpers, circuits, coaster, entrance, slide } from '../src/attractions/places.ts'
import { distance } from '../src/core/geometry.ts'
import { island } from '../src/lagoon/geography.ts'
import { area, pools, strips, washes } from '../src/world/lighting.ts'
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

test('every entrance, counter and path has a lamp nearby', () => {
  const places = [
    ...[...circuits, coaster, slide, bumpers].map((ride) => entrance(ride)),
    ...[cinemaDoor, counter, popcornCounter, fountain, spawn],
    { x: 32, z: 0 },
    { x: island.left, z: 0 },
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
