import assert from 'node:assert/strict'
import test from 'node:test'
import { Admission } from '../src/admission.ts'
import { archZ, constrain, desks, spawn } from '../src/layout.ts'

test('the queue holds until a seller issues a ticket and a different capy checks it', () => {
  const gate = new Admission()
  const p = { ...spawn }
  function walk(x: number, z: number) {
    for (let i = 0; i < 60; i++) {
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
  walk(0, 0.1)
  assert.ok(p.z < 35)
  walk(0.1, -0.1)
  assert.ok(p.z > archZ)
  assert.equal(gate.interact(p), 'check')
  assert.equal(gate.pass, 'stub')
  assert.equal(gate.interact(p), undefined)
  p.x = 0
  walk(0, -0.1)
  assert.ok(p.z < archZ)
  assert.equal(new Admission().pass, 'none')
})
