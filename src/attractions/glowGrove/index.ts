import { dot } from '../../art/mapBrush.ts'
import type { AttractionEntry } from '../attraction.ts'
import { slide } from '../places.ts'
import { createGlowGrove } from './glowGrove.ts'

export const glowGrove: AttractionEntry = {
  place: slide,
  create: ({ scene }) => createGlowGrove(scene),
  map: {
    label: { x: 66, z: 16 },
    icon(c) {
      dot(c, 0, 0, 4, '#fff5ce')
      c.beginPath()
      c.moveTo(0, 2)
      c.bezierCurveTo(7, -4, -7, 4, 0, -2)
      c.strokeStyle = '#ec7020'
      c.lineWidth = 1.3
      c.stroke()
    },
  },
}
