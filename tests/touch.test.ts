import { stickInput, touchPrompt } from '../src/ui/touch.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

test('keyboard prompts become labelled touch buttons', () => {
  assert.deepEqual(touchPrompt('<kbd>E</kbd> Sit · Mint table'), {
    text: '',
    actions: [{ code: 'KeyE', label: 'Sit · Mint table' }],
  })
  assert.deepEqual(touchPrompt('Sky Wheel <kbd>C</kbd> Rider view <kbd>Esc</kbd> Exit'), {
    text: 'Sky Wheel',
    actions: [
      { code: 'KeyC', label: 'Rider view' },
      { code: 'Escape', label: 'Exit' },
    ],
  })
  assert.deepEqual(touchPrompt('Boarding Sky Wheel…'), { text: 'Boarding Sky Wheel…', actions: [] })
})

test('keys with their own touch controls are left out of the prompt', () => {
  const codes = (prompt: string) => touchPrompt(prompt).actions.map((a) => a.code)
  assert.deepEqual(codes('<kbd>W S</kbd> Drive <kbd>A D</kbd> Steer <kbd>C</kbd> Camera <kbd>Esc</kbd> Exit'), [
    'KeyC',
    'Escape',
  ])
  assert.deepEqual(codes('<kbd>E</kbd> Float in tube <kbd>Space</kbd> Splash'), ['KeyE'])
  assert.deepEqual(codes('<kbd>Space</kbd> Twirl'), [])
  assert.deepEqual(codes('<kbd>E</kbd> Stand up <kbd>B</kbd> Bite · <kbd>N</kbd> Sip'), ['KeyE'])
})

test('the stick ignores a resting thumb, walks and runs at the edge', () => {
  assert.deepEqual(stickInput(5, 3, 50), { x: 0, y: 0, run: false })
  assert.deepEqual(stickInput(0, -30, 50), { x: 0, y: -0.6, run: false })
  const edge = stickInput(300, 400, 50)
  assert.ok(edge.run)
  assert.ok(Math.abs(Math.hypot(edge.x, edge.y) - 1) < 1e-9)
})
