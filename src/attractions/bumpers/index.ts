import { dot } from '../../art/mapBrush.ts'
import type { AttractionEntry } from '../attraction.ts'
import { bumpers } from '../places.ts'
import { createBumpers } from './bumpers.ts'
import { paints } from './round.ts'

export const capyBumpers: AttractionEntry = {
  place: bumpers,
  create: ({ scene, audio }) => createBumpers(scene, audio),
  map: {
    label: { x: bumpers.x, z: bumpers.z + bumpers.depth / 2 + 1 },
    icon(c) {
      c.fillStyle = '#59adaf'
      c.fillRect(-bumpers.width / 2, -bumpers.depth / 2, bumpers.width, bumpers.depth)
      dot(c, 0, 0, 5.3, '#fff9e0', 'white')
      for (const side of [-1, 1]) {
        c.save()
        c.translate(side * 2.1, 0)
        c.rotate(side * 0.33)
        dot(c, 0, -1.35, 1.1, '#bb7134')
        c.fillStyle = side < 0 ? paints.Pink : paints.Blue
        c.beginPath()
        c.roundRect(-1.92, -0.7, 3.84, 2.1, 0.9)
        c.fill()
        c.fillStyle = '#263052'
        c.fillRect(-2.09, 1.06, 4.18, 0.65)
        c.restore()
      }
    },
  },
}
