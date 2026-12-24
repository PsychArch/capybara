import * as T from 'three'
import { night, type Season, season } from '../art/climate.ts'
import { carousel } from '../attractions/places.ts'
import { cos, sin, tau } from '../core/math.ts'
import { room } from '../lagoon/swimDay.ts'
import { cinema, shop } from './places.ts'

type Drift = {
  colors: number[]
  count: number
  size: number
  opacity: number
  /** Meters per second. */
  fall: number
  wind: number
  shape?: 'petal' | 'leaf' | 'flake'
}
/** What drifts through the air. Only summer's pollen stays in the main park, and the rest falls everywhere. */
const drifts: Record<Season, Drift> = {
  spring: { colors: [0xffc4d6, 0xffa5c0, 0xffe4ec], count: 420, size: 0.14, opacity: 1, fall: 0.55, wind: 0.6, shape: 'petal' },
  summer: { colors: [0xffec9b], count: 210, size: 0.049, opacity: 0.84, fall: 0.49, wind: 0.47 },
  autumn: { colors: [0xe89a2c, 0xd9581f, 0xf2be45, 0xb9421f], count: 300, size: 0.2, opacity: 1, fall: 0.8, wind: 0.8, shape: 'leaf' },
  winter: { colors: [0xffffff, 0xeaf4ff], count: 2200, size: 0.125, opacity: 0.95, fall: 0.9, wind: 0.35, shape: 'flake' },
}
const most = 2200

/** Nothing falls under a roof, given as [left, right, back, front, height]. */
const roofs = [
  [32, 40, -14, -9.4, 3.8],
  [room.front - 1.4, room.front + 0.5, room.z - 4.4, room.z + 4.4, 2.9],
  [cinema.x - 4.6, cinema.x + 5, cinema.z - 7, cinema.z + 7, 8],
  [shop.x - 3.6, shop.x + 3.6, shop.z - 3.6, shop.z + 3.6, 4],
  [carousel.x - 5.4, carousel.x + 5.4, carousel.z - 5.4, carousel.z + 5.4, 6],
]

function outline(shape: 'petal' | 'leaf' | 'flake') {
  const size = 32,
    canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')!
  c.translate(size / 2, size / 2)
  c.rotate(0.6)
  c.fillStyle = 'white'
  c.beginPath()
  if (shape === 'flake') c.arc(0, 0, 13, 0, tau)
  else {
    const wide = shape === 'petal' ? 13 : 9
    c.moveTo(0, 15)
    c.bezierCurveTo(-wide * 1.4, 4, -wide, -13, 0, shape === 'petal' ? -9 : -15)
    c.bezierCurveTo(wide, -13, wide * 1.4, 4, 0, 15)
  }
  c.fill()
  return new T.CanvasTexture(canvas)
}
const wrap = (value: number, middle: number, span: number) => {
  const from = middle - span / 2
  return from + ((((value - from) % span) + span) % span)
}

/** Petals, leaves or snow drifting through the park. Returns a function that moves them. */
export function createPetals(scene: T.Scene) {
  const petals = new T.BufferGeometry()
  const positions = new Float32Array(most * 3)
  petals.setAttribute('position', new T.BufferAttribute(positions, 3))
  petals.setAttribute('color', new T.BufferAttribute(new Float32Array(most * 3), 3))
  const material = new T.PointsMaterial({ transparent: true, vertexColors: true })
  const dust = new T.Points(petals, material)
  dust.frustumCulled = false
  scene.add(dust)
  const shapes = new Map<string, T.Texture>()
  let drift = drifts.summer
  season.follow((now) => {
    drift = drifts[now]
    const { shape } = drift
    if (shape && !shapes.has(shape)) shapes.set(shape, outline(shape))
    material.map = shape ? shapes.get(shape)! : null
    material.alphaTest = shape ? 0.4 : 0
    material.size = drift.size
    material.opacity = drift.opacity
    material.needsUpdate = true
    const { color } = petals.attributes
    const tints = drift.colors.map((tint) => new T.Color(tint))
    for (let i = 0; i < most; i++) {
      const { r, g, b } = tints[i % tints.length]
      color.setXYZ(i, r, g, b)
    }
    color.needsUpdate = true
    petals.setDrawRange(0, drift.count)
  })
  night.follow((dark) => material.color.set(0xffffff).lerp(new T.Color(0xb4c2ee), dark))

  return (time: number, camera: T.Vector3) => {
    const { count, fall, wind, shape } = drift
    for (let i = 0; i < count * 3; i += 3) {
      let x = ((i * 11.6 + time * wind) % 60) - 30 + sin(time + i) * 0.44,
        y = 12 - ((i * 7.431 + time * fall) % 12),
        z = ((i * 13.583) % 45) - 12 + cos(time + i) * 0.71
      if (shape) {
        // Follow the camera, so that there is weather at the lagoon and on every ride too.
        x = wrap(x, camera.x, 34)
        y = wrap(y * 1.17, Math.max(7, camera.y), 14)
        z = wrap(z * 0.98, camera.z, 34)
        for (const [left, right, back, front, height] of roofs)
          if (y < height && x > left && x < right && z > back && z < front) y = -5
      }
      positions[i] = x
      positions[i + 1] = y
      positions[i + 2] = z
    }
    petals.attributes.position.needsUpdate = true
  }
}
