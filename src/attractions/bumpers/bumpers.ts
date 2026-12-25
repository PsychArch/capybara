import * as T from 'three'
import { bulb, fixture, Kit, led, palette as p } from '../../art/kit.ts'
import { typeLabel } from '../../art/lettering.ts'
import { occlusion, shadow } from '../../art/materials.ts'
import type { ParkAudio } from '../../audio/parkAudio.ts'
import { createGuest } from '../../characters/capybara.ts'
import type { Triple } from '../../core/geometry.ts'
import { clamp } from '../../core/math.ts'
import {
  type Attraction,
  type RidePhase,
  type Rider,
  type RideView,
  standardPrompts,
  type Tick,
} from '../attraction.ts'
import { bumpers, entrance } from '../places.ts'
import { BumperRound, type Paint, paints, tireRadius } from './round.ts'

const flat: Triple = [Math.PI / 2, 0, 0]
const ink = '#263052',
  teal = '#176779'
const floor = 0.16
const { width, depth } = bumpers
const neon = ['#ff5487', '#ffc82c', '#57ffbe', '#46cfff', '#bc83ff'].map(
  (color) => new T.MeshBasicMaterial({ color, toneMapped: false }),
)

const makePost = fixture('Corner post', (post) => {
  post.cyl([0, 2.9, 0], 0.17, 0.2, 5.8, teal)
  for (const y of [0.6, 4.9]) post.cyl([0, y, 0], 0.28, 0.28, 0.34, p.butter)
  for (let j = 0; j < 5; j++) post.cyl([0, 1.3 + 0.72 * j, 0], 0.21, 0.21, 0.13, neon[j])
})

function pavilion() {
  const k = new Kit()
  k.box([0, -0.42, 0], [width + 0.4, 1, depth + 0.4], teal, 0.1)
  for (let i = 0; i < width; i++)
    for (let j = 0; j < depth; j++)
      k.box([i + 0.5 - width / 2, floor - 0.05, j + 0.5 - depth / 2], [1, 0.1, 1], (i + j) % 2 ? '#549aa4' : '#50939e')
  for (const r of [2.6, 2.8, 5.9]) k.hoop([0, floor, 0], r, 0.034, p.cream, flat, 80)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    k.box([4.35 * Math.sin(a), floor, 4.35 * Math.cos(a)], [0.43, 0.026, 0.43], p.butter, 0, [0, a + Math.PI / 4, 0])
  }

  const posts: T.Group[] = []
  // Low rubber edging leaves an uninterrupted view out over the lake.
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - 0.13),
      z = side * (depth / 2 - 0.13)
    for (const y of [0.27, 0.4]) {
      const color = y < 0.4 ? ink : p.butter
      k.box([x, y, 0], [0.26, 0.16, depth], color, 0.07)
      k.box([0, y, z], [width, 0.16, 0.26], color, 0.07)
    }
    for (const end of [-1, 1]) {
      const corner = end * (depth / 2 - 0.18)
      const column = makePost()
      column.position.set(x, 0, corner)
      posts.push(column)
    }
  }
  // Strips of light run around the rink and along the edge of the roof.
  for (const side of [-1, 1]) {
    k.box([side * (width / 2 - 0.27), 0.32, 0], [0.03, 0.04, depth - 0.6], led)
    k.box([0, 0.32, side * (depth / 2 - 0.27)], [width - 0.6, 0.04, 0.03], led)
  }
  k.box([0, 5.925, 0], [width + 1.05, 0.035, depth + 1.05], led)
  k.box([0, 5.77, 0], [width + 1, 0.74, depth + 1], ink, 0.3)
  k.box([0, 6.19, 0], [width + 0.7, 0.29, depth + 0.7], p.coral, 0.14)
  k.box([0, 5.99, 0], [width + 1.04, 0.095, depth + 1.04], p.butter, 0.04)
  for (let i = 0; i < 5; i++) {
    const r = 1 + i * 1.52
    k.hoop([0, 5.35, 0], r, 0.084, neon[i], flat, 72)
    for (let j = 0; j < 8 + i * 8; j++) {
      const a = (j * Math.PI) / (4 + i * 4)
      k.ellipse([Math.sin(a) * r, 5.22, Math.cos(a) * r], [0.13, 0.18, 0.13], neon[(i + j) % 5], undefined, 8)
    }
  }
  const front = -depth / 2 - 0.54
  for (let i = -20; i <= 20; i++) k.ellipse([i * 0.5, 5.68, front], [0.135, 0.135, 0.1], neon[(i + 20) % 5])
  k.box([0, 5.67, front - 0.1], [9.6, 2.04, 0.35], p.butter, 0.17)
  k.box([0, 5.67, front - 0.23], [9.36, 1.81, 0.27], p.cherry, 0.13)
  k.label([0, 5.68, front - 0.38], 8.6, 1.51, typeLabel(bumpers.name), [0, Math.PI, 0])
  return { root: k.group(bumpers.name), posts }
}

function makeCar(color: string) {
  const k = new Kit()
  const paint = new T.MeshStandardMaterial({ color, roughness: 0.26, metalness: 0.14 })
  k.cyl([0, 0.23, 0], 0.97, 0.97, 0.32, ink, undefined, 40)
  k.hoop([0, 0.23, 0], tireRadius - 0.17, 0.17, '#232337', flat, 40)
  k.hoop([0, 0.42, 0], 0.88, 0.045, p.cream, flat, 40)
  k.hoop([0, 0.075, 0], 0.86, 0.028, led, flat, 40)
  k.cyl([0, 0.51, 0], 0.82, 0.92, 0.22, paint, undefined, 40)
  k.hoop([0, 0.61, 0], 0.716, 0.143, paint, flat, 40)
  k.cyl([0, 0.62, 0], 0.62, 0.62, 0.025, ink, undefined, 32)
  k.box([0, 0.8, -0.56], [1.04, 0.62, 0.28], paint, 0.135)
  k.box([0, 0.86, -0.44], [0.88, 0.45, 0.18], p.cream, 0.09)
  k.ellipse([0, 0.66, 0.59], [0.66, 0.23, 0.37], paint)
  k.hoop([0, 0.92, 0.36], 0.205, 0.035, ink, [0.73, 0, 0])
  k.cyl([0, 0.813, 0.47], 0.045, 0.055, 0.32, ink, [-0.82, 0, 0])
  for (const side of [-1, 1]) {
    k.ellipse([0.4 * side, 0.682, 0.832], [0.128, 0.11, 0.063], bulb)
    k.ellipse([0.48 * side, 0.594, -0.71], [0.132, 0.08, 0.05], neon[0], [0, -side * 0.52, 0])
    k.box([0.18 * side, 0.817, -0.706], [0.09, 0.53, 0.014], p.cream)
  }
  // A short spring aerial carries a little glowing mandarin.
  k.cyl([0.64, 1.15, -0.46], 0.017, 0.028, 1.13, ink)
  k.ellipse([0.64, 1.75, -0.46], [0.113, 0.102, 0.113], neon[1])
  k.ellipse([0.7, 1.87, -0.46], [0.104, 0.03, 0.048], p.leaf, [0, 0, 0.46])
  const root = k.group('Bumper car')
  root.add(shadow(occlusion(), 0, 0, 3.1, 3.1))
  const seat = new T.Group()
  seat.position.set(0, 0.64, -0.11)
  root.add(seat)
  return { root, seat, paint }
}

export function createBumpers(scene: T.Scene, audio: ParkAudio) {
  const { root, posts } = pavilion()
  root.add(...posts)
  root.position.set(bumpers.x, 0, bumpers.z)
  scene.add(root)
  let round = new BumperRound()
  const colors = [p.coral, paints.Mint, paints.Gold, paints.Pink, paints.Blue, '#ab6eff']
  const cars = round.cars.map((_, i) => {
    const model = makeCar(colors[i])
    const guest = i ? createGuest(210 + 2 * i) : undefined
    if (guest) model.seat.add(guest.root)
    root.add(model.root)
    return { ...model, guest }
  })
  let riding = false
  let followYaw = 0
  const entry = entrance(bumpers)
  const phase = (): RidePhase => (riding ? 'riding' : 'running')
  return {
    place: bumpers,
    entry,
    mount: cars[0].seat,
    get round() {
      return round
    },
    tilts: true,
    drivable: true,
    menu: {
      id: 'paints',
      title: bumpers.name,
      question: 'Choose your car color',
      options: Object.keys(paints),
      confirm: 'Start',
      colors: paints,
    },
    get announcement() {
      return round.countdown
    },
    get phase() {
      return phase()
    },
    get boarding() {
      return riding ? 1 : 0
    },
    ...standardPrompts({ place: bumpers, entry, phase }),
    hint: () => '<kbd>W S</kbd> Drive <kbd>A D</kbd> Steer <kbd>C</kbd> Camera <kbd>Esc</kbd> Exit',
    inspect: () => ({ cars: round.cars }),
    arrive(_: T.Vector3, color?: string) {
      if (riding) return
      cars[0].paint.color.set(paints[color as Paint])
      riding = true
      audio.effect('tick')
    },
    reset() {
      riding = false
      followYaw = 0
      for (const post of posts) post.visible = true
      round = new BumperRound()
      cars[0].paint.color.set(colors[0])
    },
    update({ t, dt, camera, steer, throttle }: Tick) {
      if (riding) {
        const before = round.countdown
        if (round.step(dt, steer, throttle)) audio.effect('bump')
        const player = round.cars[0]
        followYaw += (player.yaw - followYaw) * (1 - Math.exp(-dt * (player.spin ? 2 : 9)))
        const after = round.countdown
        if (before !== after && after) audio.effect(after === 'Go!' ? 'bell' : 'tick')
      }
      cars.forEach(({ root, guest }, i) => {
        const car = round.cars[i]
        root.position.set(car.x, floor, car.z)
        root.rotation.y = car.yaw
        const dist = Math.hypot(camera.x - bumpers.x - car.x, camera.z - bumpers.z - car.z)
        guest?.update(t, dt, car.spin > 0.45 ? 'joy' : 'sit', dist)
      })
    },
    carry({ position, seat, rotation }: Rider) {
      position.copy(seat)
      cars[0].seat.getWorldQuaternion(rotation)
      return round.cars[0].spin > 0.45 ? 'joy' : 'sit'
    },
    view({ camera: cam, look, seat: anchor, first, yaw, pitch, zoom }: RideView) {
      const theta = (first ? round.cars[0].yaw : followYaw) + yaw
      const dx = Math.sin(theta),
        dz = Math.cos(theta)
      let d = 0
      if (first) {
        cam.position.set(anchor.x, anchor.y + 0.93, anchor.z)
        look.set(anchor.x + dx, cam.position.y - Math.tan(0.28 + pitch), anchor.z + dz)
      } else {
        // Keep the chase camera out of the trees on the park side.
        const clearance = anchor.z - (bumpers.z - depth / 2 - 1.9)
        d = dz > 0 ? Math.min(4.95 * zoom, clearance / dz) : 4.95 * zoom
        cam.position.set(anchor.x - d * dx, clamp(3.45 + pitch * d, 2.3, 4.45), anchor.z - d * dz)
        look.set(anchor.x + dx, anchor.y + 0.47, anchor.z + dz)
      }
      // Hide only posts between the chase camera and the driver.
      for (const post of posts) {
        const x = post.position.x + bumpers.x - cam.position.x
        const z = post.position.z + bumpers.z - cam.position.z
        const along = x * dx + z * dz
        post.visible = first || along < -0.35 || along > d || Math.abs(x * dz - z * dx) > 1
      }
      cam.lookAt(look)
    },
  } satisfies Attraction & { round: BumperRound }
}
