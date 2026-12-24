import { dot } from '../../art/mapBrush.ts'
import type { AttractionEntry } from '../attraction.ts'
import { flying, practice, trapezeDeck } from '../places.ts'
import { high } from './run.ts'
import { createTrapeze } from './trapeze.ts'

const { left, right, front, back } = trapezeDeck

export const flyingCapybara: AttractionEntry = {
  place: flying,
  create: ({ scene, audio }) => createTrapeze(scene, audio),
  map: {
    label: { x: high.x, z: back + 3 },
    entrances: [practice],
    icon(c) {
      c.fillStyle = '#f1bf81'
      c.fillRect(left - flying.x, front - flying.z, right - left, back - front)
      c.translate(practice.x - flying.x, practice.z - flying.z)
      dot(c, 0, 5, 3.1, '#44b3a9', '#fff9e0', 0.42)
      c.translate(high.x - practice.x, 4)
      dot(c, 0, 0, 5.24, '#fff9e0', 'white')
      c.rotate(-0.36)
      c.fillStyle = '#393767'
      for (const side of [-1, 1]) c.fillRect(2.24 * side - 0.19, -3.4, 0.38, 5.34)
      c.fillStyle = '#e44269'
      c.fillRect(-3, 1.64, 6, 0.75)
      dot(c, 0, 0, 1.78, '#bb7134')
      for (const side of [-1, 1]) dot(c, 1.12 * side, -1.44, 0.52, '#7d472d')
    },
  },
}
