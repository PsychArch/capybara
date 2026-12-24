import { dot } from '../../art/mapBrush.ts'
import type { AttractionEntry } from '../attraction.ts'
import { coaster } from '../places.ts'
import { createCoaster } from './coaster.ts'

const height = (i: number) => 0.8 - 1.3 * Math.cos(i * 0.9)

export const citrusRush: AttractionEntry = {
  place: coaster,
  create: ({ scene }) => createCoaster(scene),
  map: {
    label: { name: 'Citrus Rush Coaster', x: -27, z: 11.5 },
    icon(c) {
      dot(c, 0, 0, 5, '#fff7db', 'white')
      c.fillStyle = '#207976'
      for (let i = 0; i < 7; i++) c.fillRect(i - 3, height(i), 0.35, 2.4 + 1.3 * Math.cos(i * 0.9))
      c.beginPath()
      for (let i = 0; i <= 30; i++) c.lineTo(i * 0.23 - 3.45, 0.75 - 1.3 * Math.cos(i * 0.18))
      c.strokeStyle = '#e5461b'
      c.lineWidth = 0.8
      c.stroke()
      dot(c, -1, -2, 0.86, '#f24c23')
      dot(c, 0.75, -1.75, 0.82, '#ed8a13')
    },
  },
}
