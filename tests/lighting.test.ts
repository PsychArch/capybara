import { trackPoint } from '../src/attractions/coaster/track.ts'
import { attractionFootprints, bumpers, circuits, coaster, entrance, slide, wheel } from '../src/attractions/places.ts'
import { high, podium } from '../src/attractions/trapeze/run.ts'
import { distance, type Point } from '../src/core/geometry.ts'
import { island } from '../src/lagoon/geography.ts'
import { constrain } from '../src/world/boundaries.ts'
import { area, fade, lampHeight, pools, strips, washes } from '../src/world/lighting.ts'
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
  // Railings only add light. They have no strip in the ground.
  for (const { path } of strips.filter(({ y }) => y !== undefined))
    for (const point of path)
      for (const ride of attractionFootprints) assert.ok(distance(point, ride) > ride.r, `${point.x}, ${point.z}`)
})

function share(away: number) {
  const next = fade.findIndex(([at]) => at >= away)
  if (next < 0) return 0
  if (next === 0) return fade[0][1]
  const [a, from] = fade[next - 1],
    [b, to] = fade[next]
  return from + ((away - a) / (b - a)) * (to - from)
}
const lampLight = (at: Point) =>
  pools.reduce((sum, [lamp, reach, , strength]) => sum + strength * share(distance(at, lamp) / reach), 0)
const railingLight = (at: Point) =>
  Math.max(
    0,
    ...strips.flatMap(({ path, reach, strength }) => path.map((p) => strength * share(distance(at, p) / reach))),
  )

test('nowhere that you can walk is dark', () => {
  const dark: string[] = []
  let walked = 0
  for (let x = area.left; x < area.left + area.width; x += 1.5)
    for (let z = area.back; z < area.back + area.depth; z += 1.5) {
      const at = { x, z }
      constrain(at)
      if (distance(at, { x, z }) > 0.01) continue
      walked++
      const light = lampLight(at)
      if (light < 0.12 && light + railingLight(at) < 0.12) dark.push(`${x}, ${z}: ${light.toFixed(2)}`)
    }
  assert.ok(walked > 1000)
  assert.deepEqual(dark, [])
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
