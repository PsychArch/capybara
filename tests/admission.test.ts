import { Admission } from '../src/admission/admission.ts'
import { constrain } from '../src/world/boundaries.ts'
import { archZ, desks, spawn } from '../src/world/places.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

test('the queue holds until a seller issues a ticket and a different capy checks it', () => {
  const gate = new Admission()
  const p = { ...spawn }
  function walk(x: number, z: number, steps = 60) {
    for (let i = 0; i < steps; i++) {
      p.x += x
      p.z += z
      constrain(p)
      gate.constrain(p)
    }
  }
  walk(0, -0.1)
  assert.ok(p.z > archZ)
  assert.equal(gate.interact(p), undefined)
  walk(0.1, 0)
  assert.ok(p.x < 3 && p.x > desks[1].x)
  assert.equal(gate.interact(p), undefined)
  walk(-0.1, 0)
  assert.equal(gate.interact(p), 'buy')
  assert.equal(gate.interact(p), undefined)
  walk(0, 0.1, 85)
  assert.ok(p.z < archZ + 4)
  walk(0.1, -0.1)
  assert.ok(p.z > archZ)
  assert.equal(gate.open, false)
  assert.equal(gate.interact(p), 'check')
  assert.ok(gate.open)
  assert.equal(gate.pass, 'stub')
  assert.equal(gate.interact(p), undefined)
  walk(-0.1, 0, Math.round(p.x * 10))
  walk(0, -0.1, Math.round((p.z - archZ) * 10))
  assert.ok(gate.open && Math.abs(p.z - archZ) < 0.3)
  walk(0, -0.1)
  assert.ok(p.z < archZ)
  assert.equal(gate.open, false)
  walk(0, 0.1, 85)
  assert.ok(p.z > archZ + 1 && gate.open)
  walk(0, -0.1)
  assert.ok(p.z < archZ && !gate.open)
  assert.equal(gate.pass, 'stub')
  assert.equal(new Admission().pass, 'none')
})
