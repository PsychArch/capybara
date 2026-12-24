import { choices, parseGraphics, presetOf, presets } from '../src/game/graphics.ts'
import { lighterPreset } from '../src/ui/frameRate.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

const [light, balanced, high, ultra] = presets.map((preset) => preset.graphics)

test('every preset uses levels that exist, and each one asks for at least as much as the last', () => {
  presets.forEach(({ graphics }, i) => {
    for (const { key, levels } of choices) {
      assert.ok(levels[graphics[key]], `${presets[i].name} has no level for ${key}`)
      if (i) assert.ok(graphics[key] >= presets[i - 1].graphics[key])
    }
    assert.equal(presetOf(graphics), i)
  })
})

test('saved graphics are restored, and damaged ones fall back to High', () => {
  assert.deepEqual(parseGraphics(JSON.stringify(ultra)), ultra)
  assert.deepEqual(parseGraphics(JSON.stringify({ ...light, shadows: 2 })), { ...light, shadows: 2 })
  for (const saved of [null, '', 'oops', 'null', '7', '{"detail":9,"glow":-1,"shadows":"2","sharpness":1.5}'])
    assert.deepEqual(parseGraphics(saved), high)
})

test('a fine-tuned mix matches no preset', () => {
  assert.equal(presetOf({ ...high, reflections: 0 }), -1)
})

test('a slow park is offered the next lighter preset, down to Light', () => {
  assert.equal(lighterPreset(ultra), high)
  assert.equal(lighterPreset(high), balanced)
  assert.equal(lighterPreset({ ...high, glow: 0 }), balanced)
  assert.equal(lighterPreset(balanced), light)
  assert.equal(lighterPreset(light), undefined)
})
