import { night, season, seasons } from '../src/art/climate.ts'
import { lightAt, parseSurroundings, resolve, seasonOn, sunlit } from '../src/game/surroundings.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

const at = (month: number, day: number, hour = 12, minute = 0) => new Date(2026, month - 1, day, hour, minute)

test('seasons follow the northern calendar, and change with the month', () => {
  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => seasonOn(at(month, 15)))
  assert.deepEqual(months, [
    ...['winter', 'winter', 'spring', 'spring', 'spring', 'summer'],
    ...['summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'],
  ])
  assert.equal(seasonOn(at(2, 28, 23, 59)), 'winter')
  assert.equal(seasonOn(at(3, 1, 0)), 'spring')
  assert.equal(seasonOn(at(12, 31)), seasonOn(at(1, 1)))
})

test('it is light at noon and dark at midnight all year, and winter days are the shortest', () => {
  for (let month = 1; month <= 12; month++) {
    assert.equal(lightAt(at(month, 10)), 'day')
    assert.equal(lightAt(at(month, 10, 0)), 'night')
  }
  assert.equal(lightAt(at(7, 1, 19)), 'day')
  assert.equal(lightAt(at(12, 24, 19)), 'night')
  assert.equal(lightAt(at(12, 24, 7, 29)), 'night')
  assert.equal(lightAt(at(12, 24, 7, 30)), 'day')
  assert.equal(lightAt(at(12, 24, 17)), 'night')
  const hours = seasons.map((name) => sunlit[name][1] - sunlit[name][0])
  assert.equal(Math.min(...hours), hours[3])
  assert.equal(Math.max(...hours), hours[1])
})

test('a player can pick the light, the season, both or neither', () => {
  const now = at(12, 24, 21)
  assert.deepEqual(resolve({ light: 'auto', season: 'auto' }, now), { light: 'night', season: 'winter' })
  assert.deepEqual(resolve({ light: 'day', season: 'auto' }, now), { light: 'day', season: 'winter' })
  // The clock keeps the hours of the real date, whatever season is on show.
  assert.deepEqual(resolve({ light: 'auto', season: 'summer' }, at(12, 24, 18)), { light: 'night', season: 'summer' })
})

test('a saved choice is restored, and a damaged one follows the clock', () => {
  assert.deepEqual(parseSurroundings('{"light":"night","season":"spring"}'), { light: 'night', season: 'spring' })
  assert.deepEqual(parseSurroundings('{"light":"dusk","season":"winter"}'), { light: 'auto', season: 'winter' })
  for (const saved of [null, '', 'oops', 'null', '7', '{"light":3}'])
    assert.deepEqual(parseSurroundings(saved), { light: 'auto', season: 'auto' })
})

test('dusk falls gradually while the park is open, and a pick takes effect at once', async () => {
  // The almanac dresses the page, so give it one.
  const page = { dataset: {} as Record<string, string> }
  Object.assign(globalThis, { document: { documentElement: page, querySelector: () => ({ content: '' }) } })
  const { createAlmanac } = await import('../src/game/almanac.ts')
  let now = at(12, 24, 16, 59)
  const almanac = createAlmanac({ light: 'auto', season: 'auto' }, () => now)
  assert.equal(night.level, 0)
  assert.deepEqual(page.dataset, { light: 'day', season: 'winter' })
  now = at(12, 24, 17)
  for (let i = 0; i < 120; i++) almanac.tick(1 / 60)
  assert.ok(night.level > 0 && night.level < 0.5)
  for (let i = 0; i < 900; i++) almanac.tick(1 / 60)
  assert.equal(night.level, 1)
  assert.equal(page.dataset.light, 'night')
  almanac.pick({ light: 'day', season: 'spring' })
  assert.equal(night.level, 0)
  assert.equal(season.level, 'spring')
})
