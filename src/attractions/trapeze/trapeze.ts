import * as T from 'three'
import { night } from '../../art/climate.ts'
import { Kit, led, palette as p } from '../../art/kit.ts'
import { typeLabel } from '../../art/lettering.ts'
import type { ParkAudio } from '../../audio/parkAudio.ts'
import { createGuest } from '../../characters/capybara.ts'
import { distance, type Point, type Triple } from '../../core/geometry.ts'
import { cos, pi, sin } from '../../core/math.ts'
import type { Attraction, Rider, RideView, Tick } from '../attraction.ts'
import { entryRadius, flying, practice, trapezeDeck } from '../places.ts'
import { elevatorName, grip, high, launchHeight, low, podium, practiceAt, TrapezeRun } from './run.ts'

const ink = '#393767',
  violet = '#8653b0',
  rose = '#e44269',
  blue = '#3c9dbf'
const pastels = [p.paper, '#ffd1df', '#c7ecff', '#dcc7ff', '#b1f1de']
const flat: Triple = [pi / 2, 0, 0]
const across: Triple = [0, 0, pi / 2]

function cloud(k: Kit, at: Triple, size: number, color: string) {
  k.local(
    at,
    [0, 0, 0],
    () => {
      k.ellipse([0, 0, 0], [0.88, 0.23, 0.32], color)
      k.ellipse([0.08, 0.16, 0], [0.39, 0.41, 0.35], color)
      for (const i of [-1, 1]) k.ellipse([0.46 * i, 0.09, 0], [0.31, 0.29, 0.29], color)
    },
    size,
  )
}

function sign(k: Kit, at: Triple, name: string, width: number, color: string) {
  const h = width / 5
  k.local(at, [0, pi, 0], () => {
    k.box([0, 0, 0], [width, h, 0.26], p.butter, 0.13)
    // Light from behind outlines the sign.
    k.box([0, 0, 0], [width + 0.04, h + 0.04, 0.035], led)
    k.box([0, 0, 0.09], [width - 0.13, h - 0.12, 0.18], color, 0.09)
    k.label([0, 0, 0.186], width * 0.94, h * 0.78, typeLabel(name))
  })
}

function cabin() {
  const k = new Kit()
  k.cyl([0, 0.04, 0], 1.47, 1.28, 0.32, violet, undefined, 36)
  k.cyl([0, 0.18, 0], 1.46, 1.46, 0.06, p.cream, undefined, 36)
  k.hoop([0, 0.1, 0], 1.43, 0.048, p.butter, flat, 40)
  k.hoop([0, 0.218, 0], 1.3, 0.024, led, flat, 40)
  k.hoop([0, 2.745, 0], 1.24, 0.04, led, flat, 40)
  for (let i = 0; i < 12; i++) {
    const a = (pi * i) / 6
    k.local([1.36 * sin(a), 0, 1.36 * cos(a)], [0, a, 0], () => {
      cloud(k, [0, -0.01, 0], 0.53, pastels[i % 5])
      cloud(k, [0, 2.83, 0], 0.63, pastels[(i + 2) % 5])
    })
    k.wedge([0, 3.15, 0], 0.24, 1.63, 0.78, i % 2 ? violet : '#ef91ae', a, pi / 6)
  }
  k.ellipse([0, 3.56, 0], [0.24, 0.27, 0.24], p.butter)
  for (const side of [-1, 1]) {
    for (const z of [-0.69, 0.69]) {
      k.cyl([side * 1.12, 1.52, z], 0.065, 0.065, 2.75, p.butter)
      for (let i = 0; i < 3; i++) cloud(k, [side * 1.12, 0.75 + i * 0.72, z], 0.35, pastels[i + 1])
    }
    k.box([side * 1.12, 0.89, 0], [0.12, 0.13, 1.47], p.cream, 0.06)
  }
  sign(k, [0, 2.68, -1.43], elevatorName, 3.48, ink)
  return k.group(elevatorName)
}

function bar(length: number) {
  const k = new Kit(),
    handleKit = new Kit()
  for (const side of [-1, 1]) {
    const z = side * 0.51
    k.cyl([0, -length / 2, z], 0.034, 0.034, length, ink)
    for (const y of [-length + 0.23, -0.29]) k.cyl([0, y, z], 0.055, 0.055, 0.33, p.butter)
    handleKit.cyl([0, -0.54, z], 0.043, 0.043, 1.08, p.butter)
    handleKit.cyl([0, -0.96, z], 0.064, 0.064, 0.31, rose)
    handleKit.ellipse([0, 0, z], [0.11, 0.11, 0.11], rose)
  }
  handleKit.cyl([0, 0, 0], 0.058, 0.058, 1.32, p.butter, flat)
  const ropes = k.group('Trapeze ropes')
  const handle = handleKit.group('Flying bar')
  handle.position.y = -length
  ropes.add(handle)
  return { ropes, handle }
}

function buildStage(lamps: T.Material[]) {
  const k = new Kit()
  const { front, back, left, right } = trapezeDeck
  const center = (left + right) / 2
  k.box([center, -0.59, (front + back) / 2], [right - left, 1.08, back - front], ink, 0.18)
  for (let i = 0; i < (back - front) / 0.4; i++)
    k.box(
      [center, -0.042, front + 0.2 + i * 0.4],
      [right - left, 0.08, 0.394],
      i % 2 ? '#e9b579' : '#e2a470',
      0,
      undefined,
      'wood',
    )
  for (const { x, z } of [practice, flying]) {
    k.cyl([x, 0.006, z], 1.42, 1.42, 0.012, x === flying.x ? rose : p.teal, undefined, 40)
    k.hoop([x, 0.016, z], 1.29, 0.025, led, flat, 40)
    for (const side of [-1, 1]) k.box([x + side * 0.26, 0.02, z], [0.72, 0.012, 0.2], p.cream, 0, [0, side * 0.71, 0])
  }
  // The two mats share a striped edge and gold stitching.
  for (const [x, z, width, color] of [
    [low.x, low.z, 7.4, p.teal],
    [high.x + 1, high.z, 22, violet],
  ] as const) {
    k.box([x, 0.05, z], [width, 0.1, 4.74], color, 0.05, undefined, 'cloth')
    for (const s of [-1, 1]) {
      k.box([x, 0.101, z + s * 2.16], [width - 0.32, 0.014, 0.05], led)
      for (let j = 0; j < width - 0.6; j++)
        k.box([x - width / 2 + 0.51 + j, 0.103, z + s * 2.29], [0.49, 0.015, 0.13], p.cream)
    }
  }
  for (const rig of [high, low]) {
    const { x, y, z } = rig,
      span = rig === high ? 10.5 : 3.24
    const back = z + 2
    for (const side of [-1, 1]) {
      const u = x + side * span
      k.cyl([u, y / 2, back], 0.14, 0.21, y, blue)
      k.cyl([u, 0.45, back], 0.33, 0.46, 0.9, ink)
      for (let j = 1; j < y; j++) k.cyl([u, j, back], 0.213, 0.213, 0.12, j % 2 ? p.butter : p.cream)
      k.ellipse([u, y + 0.14, back], [0.37, 0.38, 0.37], rose)
      // A line of light up each mast.
      k.box([u, y / 2 + 0.5, back - 0.23], [0.04, y - 1.4, 0.04], led)
      k.pipe(
        [
          [u, y - 1.8, back],
          [u - side * 0.75, y - 0.54, back],
          [u - side * 2, y, back],
        ],
        0.096,
        p.butter,
      )
    }
    k.cyl([x, y, back], 0.17, 0.17, span * 2, ink, across)
    k.cyl([x, y, z + 0.58], 0.12, 0.12, 3.1, ink, flat)
    k.box([x, y - 0.18, back], [span * 2 - 0.5, 0.03, 0.05], led)
    k.pipe(
      [
        [x, y, z - 0.93],
        [x, y + 0.7, z + 0.5],
        [x, y, back],
      ],
      0.08,
      p.butter,
    )
    const count = Math.round(span * 2)
    for (let j = 0; j <= count * 2; j++)
      k.ellipse([x + (j / count - 1) * span, y, back - 0.16], [0.145, 0.145, 0.11], lamps[j % lamps.length])
  }
  for (const side of [-1, 1]) {
    k.cyl([low.x + side * 1.8, low.y + 0.64, low.z + 2], 0.07, 0.07, 1.28, ink)
  }
  sign(k, [low.x, low.y + 1.46, low.z + 1.84], practice.name, 4.72, p.dark)
  sign(k, [high.x, high.y + 1.13, high.z + 1.84], flying.name, 10, rose)
  for (const side of [-1, 1]) {
    cloud(k, [high.x + side * 6.48, high.y + 1.1, high.z + 2], 2.15, pastels[side + 1])
    cloud(k, [low.x + side * 2.78, low.y + 1.1, low.z + 2], 0.88, p.paper)
  }
  // Ladder and takeoff ledge.
  const y = launchHeight,
    z = high.z - 1.52
  k.box([flying.x, y - 0.16, high.z - 0.17], [1.85, 0.32, 2.7], rose, 0.12)
  k.box([flying.x, y - 0.24, high.z - 0.17], [1.88, 0.03, 2.73], led)
  for (const side of [-1, 1]) {
    k.cyl([flying.x + side * 0.62, y / 2 + 0.36, z], 0.086, 0.086, y + 0.72, ink)
    k.ellipse([flying.x + side * 0.62, y + 0.72, z], [0.13, 0.13, 0.13], p.butter)
    k.box([flying.x + side * 0.62, y / 2 + 0.2, z - 0.09], [0.035, y - 0.3, 0.03], led)
    k.cyl([flying.x + side * 0.64, y / 2, high.z + 0.85], 0.13, 0.16, y, p.teal)
  }
  for (let j = 1; j <= 16; j++)
    k.cyl([flying.x, (y * j) / 16, z], 0.064, 0.064, 1.25, j % 2 ? p.butter : p.cream, across)
  // Keep the rungs clear up to the last step.
  k.cyl([flying.x + 2.58, 2.11, z], 0.085, 0.085, 4.22, ink)
  sign(k, [flying.x + 2.58, 3.76, z - 0.18], flying.name, 4, rose)
  // A bank of chasing bulbs follows the arc behind the performer.
  const arch: Triple[] = []
  for (let j = 0; j <= 36; j++) {
    const a = (j / 18 - 1) * 1.2
    const x = high.x + 10.75 * sin(a),
      y = high.y - 10.75 * cos(a)
    arch.push([x, y, high.z + 2])
    k.ellipse([x, y, high.z + 1.89], [0.21, 0.21, 0.18], lamps[j % lamps.length])
    if (j % 3 === 0) k.hoop([x, y, high.z + 1.88], 0.32, 0.039, p.butter)
    k.ellipse([practice.x + 6.7 + j * 0.54, 0.21, high.z + 2], [0.17, 0.17, 0.17], lamps[(36 - j) % lamps.length])
  }
  k.pipe(arch, 0.115, ink)
  for (const [h, r, color] of [
    [0.26, 1.29, rose],
    [0.49, 1.34, p.butter],
    [podium.y, 1.31, blue],
  ] as const)
    k.cyl([podium.x, h - 0.105, podium.z], r, r, 0.21, color, undefined, 40)
  k.hoop([podium.x, podium.y, podium.z], 1.16, 0.028, led, flat, 40)
  k.hoop([podium.x, 0.115, podium.z], 1.33, 0.03, led, flat, 40)
  return k.group(flying.name)
}

/** The colored bulbs at rest. They glow softly at night. */
const resting = () => 0.14 + 0.62 * night.level
/** The bulbs chase each other during the act, but slowly and softly at night, which is easier on the eyes. */
function chasing(t: number, share: number) {
  const day = 1.2 + 1.18 * cos(t * 9 - share * 2 * pi),
    dark = 0.95 + 0.4 * cos(t * 2.6 - share * 2 * pi)
  return day + (dark - day) * night.level
}

export function createTrapeze(scene: T.Scene, audio: ParkAudio) {
  const run = new TrapezeRun()
  const lamps = ['#ff3973', '#ffbd1a', '#45ff97', '#28caff', '#cd72ff'].map(
    (color) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.14 }),
  )
  const lift = cabin()
  const rigs = [high, low].map((rig) => {
    const { ropes, handle } = bar(rig.length)
    ropes.position.set(rig.x + grip.reach, rig.y, rig.z)
    scene.add(ropes)
    return { ropes, handle }
  })
  scene.add(buildStage(lamps), lift)
  const guests = [-1, 1].map((side) => {
    const guest = createGuest(250 + side)
    guest.root.position.set(podium.x + side * 2.18, 0.1, podium.z + 0.92)
    guest.root.rotation.y = pi + side * 0.92
    scene.add(guest.root)
    return guest
  })
  let view = 5,
    angle = 0
  return {
    run,
    place: flying,
    tilts: true,
    get entry() {
      return run.practicing ? practice : flying
    },
    mount: run.mount,
    boarding: 1,
    get phase() {
      return run.stage === 'idle' ? ('running' as const) : ('riding' as const)
    },
    get landing() {
      return run.mount.position
    },
    near: (p: Point) => practiceAt(p) || distance(flying, p) < entryRadius,
    invitation: (p: Point) => (practiceAt(p) ? 'Try the practice swing' : 'Climb · ' + flying.name),
    inspect: () => ({ trapeze: run.stage, pose: run.pose }),
    interact: () => run.interact(),
    wave() {
      if (run.stage !== 'seated') return false
      run.wave()
      return true
    },
    arrive(p: T.Vector3) {
      run.arrive(p)
    },
    reset() {
      run.reset()
      audio.trapeze(false)
      angle = 0
      view = 5
    },
    update({ t, dt, camera }: Tick) {
      const before = run.stage
      run.step(dt)
      if (run.stage !== before) {
        audio.trapeze(run.music)
        if (run.stage === 'seated') audio.effect('sit')
        if (run.stage === 'elevator') audio.effect('bell')
      }
      lift.position.copy(run.cabin)
      rigs.forEach(({ ropes, handle }, i) => {
        const a = i ? run.practiceAngle : run.angle
        ropes.rotation.z = a
        handle.rotation.z = -a
      })
      lamps.forEach((lamp, i) => {
        lamp.emissiveIntensity = run.music ? chasing(t, i / lamps.length) : resting()
      })
      for (const guest of guests) {
        const pos = guest.root.position
        guest.update(t, dt, run.waving ? 'wave' : 'idle', pos.distanceTo(camera))
      }
      const k = 1 - Math.exp(-dt * 4)
      const wide = run.stage === 'swing' || run.stage === 'launch' || run.stage === 'flight'
      const landing = run.stage === 'seated' || run.stage === 'down' || run.stage === 'waiting'
      view += ((wide ? 8.4 : run.stage === 'elevator' ? 6.5 : 5) - view) * k
      const aim = run.stage === 'flight' ? -0.36 : wide || run.practicing ? 0.58 : landing ? -0.38 : 0
      angle += (aim - angle) * k
    },
    hint() {
      if (run.stage === 'seated') return '<kbd>F</kbd> Wave <kbd>E</kbd> Get down'
      if (run.stage === 'waiting') return '<kbd>E</kbd> Take ' + elevatorName + ' to practice'
      const title = run.practicing
        ? practice.name
        : run.stage === 'board' || run.stage === 'elevator'
          ? elevatorName
          : flying.name
      return title + ' <kbd>C</kbd> Camera <kbd>Esc</kbd> Exit'
    },
    carry({ position, seat, rotation }: Rider) {
      position.copy(seat)
      run.mount.getWorldQuaternion(rotation)
      return run.pose
    },
    view({ camera: cam, look, seat: anchor, first, yaw, pitch, zoom }: RideView) {
      if (first) {
        const a = run.mount.rotation.y + yaw
        cam.position.set(0, run.stage === 'seated' ? 0.98 : 1.28, 0)
        cam.position.applyQuaternion(run.mount.quaternion).add(anchor)
        look.set(cam.position.x + sin(a), cam.position.y - Math.tan(0.15 + pitch), cam.position.z + cos(a))
      } else {
        const a = angle - yaw,
          d = view * zoom
        look.copy(anchor)
        look.y += 1
        cam.position.set(look.x + d * sin(a), Math.max(0.65, look.y + d * (0.19 + pitch)), look.z - d * cos(a))
      }
      cam.lookAt(look)
    },
  } satisfies Attraction & { run: TrapezeRun }
}
