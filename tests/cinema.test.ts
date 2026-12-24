import * as T from 'three'
import { createFilm } from '../src/cinema/film.ts'
import { caption, filmIds, films, snacks } from '../src/cinema/screenings.ts'

import assert from 'node:assert/strict'
import test from 'node:test'

// Only the lettering uses Canvas. Exercise the actual geometry and film clocks in Node.
const canvas = { getContext: () => ({ fillText() {} }) }
Object.assign(globalThis, { document: { createElement: () => canvas } })

test('each lobby sign has one film with captions between the opening and closing curtains', () => {
  assert.deepEqual(
    filmIds.map((id) => films[id].room),
    ['Airplane', 'Underwater', 'Dinosaurs', 'Candy World'],
  )
  assert.equal(new Set(filmIds.map((id) => films[id].title)).size, 4)
  for (const id of filmIds) {
    const { duration, cues } = films[id]
    let previous = 0
    for (const [start, line] of cues) {
      assert.ok(start >= previous + 3)
      assert.equal(caption(id, start), line)
      previous = start
    }
    assert.ok(duration - previous >= 6)
    assert.equal(caption(id, duration - 3), '')
    assert.equal(caption(id, 0), '')
  }
})

test('three cabin rows bank in flight, fish seats sway under rippling light and dinosaur heads vary', () => {
  for (const id of ['air', 'sea', 'dino'] as const) {
    const film = createFilm(id)
    const { rows, scene } = film.room
    film.update(1, 1.6)
    assert.ok(rows.length >= 3)
    assert.ok(rows.every((row) => row.every((chair) => chair.visible)))
    const front = rows.at(-1)![0]
    const roll = front.rotation.z
    const particles = scene.children.find((child) => child instanceof T.InstancedMesh) as T.InstancedMesh
    const initial = particles.instanceMatrix.version
    film.update(10, 1.6)
    assert.ok(front.visible)
    if (id === 'dino') {
      assert.equal(new Set(rows[0].map((chair) => chair.name)).size, 3)
      assert.equal(particles.visible, false)
      film.update(31, 1.6)
      assert.ok(particles.visible)
    } else {
      assert.notEqual(front.rotation.z, roll)
      assert.ok(particles.instanceMatrix.version > initial)
      if (id === 'sea') {
        let walls = 0
        scene.traverse((child) => {
          if (child instanceof T.Mesh && child.material instanceof T.ShaderMaterial) {
            assert.equal(child.material.uniforms.time.value, 10)
            walls++
          }
        })
        assert.equal(walls, 2)
      }
    }
    film.update(1, 1.6)
    assert.equal(front.rotation.z, roll)
  }
})

test('Candy World previews every snack and shows the chosen seat on each replay', () => {
  const film = createFilm('candy')
  const { designs } = film.room
  const visible = () => designs.filter((chair) => chair.visible).map((chair) => chair.name)
  for (const choice of snacks) {
    film.update(-1, 1.6)
    assert.deepEqual(visible(), snacks)
    for (const t of [0, 7, 19, 27, 35, 39]) {
      film.update(t, 1.6, choice)
      assert.deepEqual(visible(), [choice])
    }
  }
})
