import * as T from 'three'
import { night } from '../../art/climate.ts'
import { brass, bulb, fixture, palette as p } from '../../art/kit.ts'
import { dot } from '../../art/mapBrush.ts'
import { createGuest } from '../../characters/capybara.ts'
import { clamp, cos, pi, sin, smooth, tau } from '../../core/math.ts'
import {
  type Attraction,
  type AttractionContext,
  type AttractionEntry,
  type RidePhase,
  standardPrompts,
} from '../attraction.ts'
import { dock } from '../dock.ts'
import { entrance, lanterns } from '../places.ts'

const silk = new T.MeshStandardMaterial({ color: '#ff800c', emissive: '#ff6300', roughness: 0.68 })
night.follow((dark) => (silk.emissiveIntensity = 0.13 + 0.58 * dark))
const lantern = fixture('Mandarin lantern', (k) => {
  // Open windows between two ribbed halves of a paper mandarin.
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    k.local([0, 0, 0], [0, a, 0], () => {
      k.ellipse([0, 0.39, 0.77], [0.45, 0.57, 0.79], silk, [-0.25, 0, 0])
      k.ellipse([0, 3.38, 0.77], [0.46, 0.7, 0.84], silk, [0.31, 0, 0])
      k.ellipse([0, 2.98, 1.46], [0.063, 0.082, 0.063], bulb)
      if (i % 3 === 1)
        k.pipe(
          [
            [0, 0.66, 1.42],
            [0, 1.6, 1.69],
            [0, 3.15, 1.43],
          ],
          0.045,
          brass,
        )
    })
  }
  for (const y of [0.76, 3.06]) {
    k.hoop([0, y, 0], 1.49, 0.085, p.cherry, [pi / 2, 0, 0])
    k.hoop([0, y + 0.08, 0], 1.49, 0.036, brass, [pi / 2, 0, 0])
  }
  k.cyl([0, 0.6, 0], 1.29, 1.16, 0.43, p.toast)
  k.cyl([0, 0.87, 0], 1.23, 1.25, 0.18, p.cherry)
  k.cyl([0, 4.09, 0], 0.1, 0.18, 0.5, p.brown)
  k.ellipse([0.48, 4.3, 0], [0.72, 0.13, 0.32], p.leaf, [0, 0, 0.22])
  k.ellipse([-0.32, 4.25, 0], [0.46, 0.11, 0.23], p.green, [0, 0, -0.32])
  k.ellipse([0, 0.08, 0], [0.54, 0.25, 0.54], bulb)
  for (const s of [-1, 1]) {
    k.cyl([s * 1.31, 0.17, 0], 0.034, 0.034, 0.71, p.cherry)
    k.ellipse([s * 1.31, -0.15, 0], [0.1, 0.1, 0.1], brass)
    k.cyl([s * 1.31, -0.37, 0], 0.065, 0.15, 0.34, p.coral)
  }
})

const { x, z } = lanterns
const path = new T.CatmullRomCurve3(
  [
    [x, 16, z],
    [23, 19, -6],
    [22, 21, 18],
    [9, 22, 34],
    [-10, 21, 40],
    [-30, 22, 30],
    [-33, 23, 6],
    [-21, 21, -7],
    [-3, 20, -9],
    [11, 18, -10],
    [x, 16, z],
  ].map(([x, y, z]) => new T.Vector3(x, y, z)),
)
export const board = 2,
  land = 48,
  finish = 50
export function flight(t: number, out = new T.Vector3()) {
  const u = smooth((t - 5) / 40)
  path.getPointAt(u, out)
  const lift = smooth((t - board) / 6) * smooth((land - t) / 6)
  out.y = 0.17 + lift * (out.y + 0.34 * sin(t * 1.1))
  return out
}

// Small pools of broken golden light on the lake beneath passing lanterns.
// The park's lake shader handles full mirror reflections on higher settings.
const shimmer = fixture('Lantern glints', (k) => {
  for (let i = 0; i < 16; i++) {
    const a = i * 1.73
    k.ellipse([sin(a) * 0.26, 0, i * 0.21 - 1.6], [0.22 + 0.41 * sin((pi * i) / 16), 0.013, 0.047], bulb, undefined, 6)
  }
})
function passing(scene: T.Scene) {
  return [
    [-18, -32, 11],
    [22, -30, 10],
    [-16, 49, 13],
    [13, -37, 16],
  ].map(([x, z, y], i) => {
    const basket = lantern(),
      guest = createGuest(189 + i),
      glints = shimmer()
    guest.root.position.y = 0.96
    basket.add(guest.root)
    scene.add(basket, glints)
    return (t: number, dt: number, camera: T.Vector3) => {
      const a = t * 0.16 + i * 2
      basket.position.set(x + 3 * cos(a), y + 1.2 * sin(a * 1.4), z + 3 * sin(a))
      basket.rotation.y = i % 2 ? a : 0.42 * sin(a)
      glints.visible = night.level > 0.25
      glints.position.set(basket.position.x, -0.595, basket.position.z)
      glints.scale.setScalar(night.level * (0.84 + 0.12 * sin(t * 4 + i)))
      guest.update(t, dt, sin(a) > 0.8 ? 'sitWave' : 'sit', camera.distanceTo(basket.position))
    }
  })
}
function create({ scene, audio }: AttractionContext): Attraction {
  const entry = entrance(lanterns)
  dock(scene, lanterns, '#a13b24')
  const basket = lantern(),
    mount = new T.Group(),
    others = passing(scene)
  // One short-range light moves with the player so hats and waving paws
  // stay visible above the static park lighting at night.
  const glow = new T.PointLight(0xffc279, 0, 3)
  glow.position.set(0, 2.7, 1)
  basket.add(glow)
  night.follow((dark) => (glow.intensity = 3.4 * dark))
  scene.add(basket)
  mount.position.set(0, 0.96, 0)
  basket.add(mount)
  let time = -1,
    wave = 0
  const phase = (): RidePhase => (time < 0 ? 'running' : time < board ? 'boarding' : time < land ? 'riding' : 'leaving')
  const prompts = standardPrompts({ place: lanterns, entry, phase })
  function place() {
    flight(time, basket.position)
    basket.rotation.y = -tau * smooth((time - 5) / 40)
  }
  function reset() {
    time = -1
    wave = 0
    place()
  }
  reset()
  const target = new T.Vector3()
  return {
    ...prompts,
    place: lanterns,
    entry,
    mount,
    get phase() {
      return phase()
    },
    get boarding() {
      return smooth(time / board) * smooth((finish - time) / (finish - land))
    },
    arrive() {
      time = 0
    },
    reset,
    wave() {
      if (phase() !== 'riding') return false
      wave = 1.7
      return true
    },
    hint(first) {
      return phase() === 'riding'
        ? 'Flying Orange Lanterns <kbd>F</kbd> Wave <kbd>C</kbd> ' +
            (first ? 'Outside' : 'Rider view') +
            ' <kbd>Esc</kbd> Exit'
        : prompts.hint(first)
    },
    update({ t, dt, camera }) {
      for (const fly of others) fly(t, dt, camera)
      if (time < 0) return
      if (time < board && time + dt >= board) audio.effect('bell')
      time += dt
      wave = Math.max(0, wave - dt)
      if (time >= finish) reset()
      else place()
    },
    carry(rider) {
      const u = this.boarding
      rider.position.lerpVectors(time >= land ? target.set(entry.x, 0, entry.z) : rider.start, rider.seat, u)
      rider.position.y += sin(pi * u) * 1.18
      rider.facing = basket.rotation.y
      return u < 0.86 ? 'walk' : wave ? 'sitWave' : 'sit'
    },
    view({ camera, look, seat, first, yaw, pitch, zoom }) {
      const high = smooth((seat.y - 1.13) / 12)
      const turn = tau * smooth((time - 5) / 40)
      if (first) {
        const a = basket.rotation.y + yaw
        camera.position.copy(seat).y += 1.12
        camera.position.x += 0.52 * sin(a)
        camera.position.z += 0.52 * cos(a)
        look.set(sin(a), -Math.tan(clamp(0.43 * high + pitch, -0.3, 1)), cos(a)).add(camera.position)
      } else {
        // Arc past the dock sign, then look inwards over the cabin and coasters.
        const arc = smooth(time - 1.65)
        const a =
          yaw -
          turn +
          arc * 1.26 +
          (pi - 1.26) * smooth((time - 9) / 6) +
          pi * smooth((time - 36) / 7) +
          1.26 * smooth((time - 43) / 3) * smooth((48.4 - time) / 1.1)
        const d = 5.9 * zoom * clamp(1 / camera.aspect, 1, 1.6)
        camera.position.set(seat.x + d * sin(a), seat.y + 1.24 + d * (0.28 * high + pitch), seat.z + d * cos(a))
        look.copy(seat).y += 0.72
      }
      camera.lookAt(look)
    },
    inspect: () => ({ flightTime: time, waving: wave > 0 }),
  }
}

export const flyingLanterns: AttractionEntry = {
  place: lanterns,
  create,
  map: {
    label: { x: 18.8, z: -22.2 },
    icon(c) {
      dot(c, 0, 0, 3.7, '#ff8a1c', 'white')
      dot(c, 0, 0, 2.5, '#ffcf4f')
      dot(c, 0, 0, 1.35, '#fff6d0')
      dot(c, 0.9, -3.3, 0.8, '#528637')
    },
  },
}
