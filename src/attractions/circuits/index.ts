import { dot } from '../../art/mapBrush.ts'
import type { AttractionEntry } from '../attraction.ts'
import { carousel, type CircuitPlace, cups, wheel } from '../places.ts'
import { createCarousel } from './carousel.ts'
import { createCircuit } from './circuit.ts'
import type { RideModel } from './model.ts'
import { createTeacups } from './teacups.ts'
import { createWheel } from './wheel.ts'

function circuit(place: CircuitPlace, model: () => RideModel, map: AttractionEntry['map']): AttractionEntry {
  return { place, map, create: ({ scene }) => createCircuit(scene, place, model()) }
}

export const skyWheel = circuit(wheel, createWheel, {
  label: { x: wheel.x, z: -32.5 },
  icon(c) {
    dot(c, 0, 0, 5, '#fff7db', '#fffef8')
    dot(c, 0, -0.45, 3.06, '#bdf1e8', '#ac5632', 0.5)
    c.beginPath()
    c.moveTo(-1.96, 3.64)
    c.lineTo(0, -0.45)
    c.lineTo(1.96, 3.64)
    c.lineJoin = 'round'
    c.stroke()
    for (let j = 0; j < 8; j++)
      dot(c, 3.18 * Math.sin(j * 0.785), -0.45 + 3.18 * Math.cos(j * 0.785), 0.86, j % 2 ? '#ff8343' : '#df4136')
    dot(c, 0, -0.45, 1.02, '#e6522e')
  },
})

export const lilyPondCarousel = circuit(carousel, createCarousel, {
  label: { x: -14, z: -9 },
  icon(c) {
    dot(c, 0, 0, carousel.radius, '#e8ab99', '#fffbe0')
    dot(c, 0, 0, 5, '#fff7db', '#fffef8')
    c.fillStyle = '#bd442c'
    c.fillRect(-3, 2, 6, 1.16)
    c.fillStyle = '#da9448'
    for (let j = -1; j <= 1; j++) c.fillRect(j * 2 - 0.31, -0.96, 0.62, 3.2)
    c.beginPath()
    c.moveTo(-4, -0.35)
    c.lineTo(0, -3.8)
    c.lineTo(4, -0.35)
    c.fillStyle = '#ed5145'
    c.fill()
    dot(c, 0, -3.65, 0.72, '#ffc642')
  },
})

export const hotSpringTeacups = circuit(cups, createTeacups, {
  label: { x: 20, z: -14 },
  icon(c) {
    dot(c, 0, 0, cups.radius, '#aec9bc', '#fffbe0')
    dot(c, 0, 0, 5, '#fff7db', '#fffef8')
    dot(c, 2.47, -0.42, 1.42, '#fffbee', '#228381')
    c.beginPath()
    c.arc(-0.65, -0.88, 3.25, 0, Math.PI)
    c.fillStyle = '#31b3a4'
    c.fill()
    dot(c, -0.65, -1.89, 1.24, '#ff8c28')
    c.fillStyle = '#288589'
    c.fillRect(-3, 2.32, 5.5, 0.68)
  },
})
