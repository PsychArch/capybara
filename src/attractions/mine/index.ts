import * as T from 'three'
import { dot } from '../../art/mapBrush.ts'
import { createGuest, createVendor } from '../../characters/capybara.ts'
import { clamp, pi, sin, smooth } from '../../core/math.ts'
import {
  type Attraction,
  type AttractionContext,
  type AttractionEntry,
  type RidePhase,
  standardPrompts,
} from '../attraction.ts'
import { entrance, mine } from '../places.ts'
import { buildMine } from './model.ts'
import { board, delivery, ding, finish, height, leave, reverse, slope, story } from './story.ts'

const chuteView = 12.25,
  greeting = 15.5

function create({ scene, audio }: AttractionContext): Attraction {
  const { root, car, fruit, door, aroma } = buildMine(scene)
  const mount = new T.Group()
  mount.position.set(0.52, 0.84, -0.14)
  car.add(mount)
  const friend = createGuest(173),
    keeper = createVendor(42)
  root.add(friend.root, keeper.root)
  keeper.root.position.set(2, 0.34, -1.48)
  keeper.root.rotation.y = pi
  const entry = entrance(mine)
  let time = -1
  let state = story(time)
  const phase = (): RidePhase =>
    time < 0 ? 'running' : time < board ? 'boarding' : time < greeting ? 'riding' : 'leaving'
  const prompts = standardPrompts({ place: mine, entry, phase })
  const target = new T.Vector3()
  function move() {
    const { car: z, fruit: f, roll, window, boarding: u } = state
    car.position.set(0, height(z), z)
    car.rotation.x = -slope(z)
    fruit.position.set(f.x, f.y, f.z)
    fruit.rotation.x = roll
    door.position.y = -1.65 * window
    aroma.visible = window > 0
    aroma.position.set(6, 1.6 + 0.32 * sin(time * 4), 3.52)
    aroma.scale.setScalar(window)
    friend.root.position.set(-0.52, 0.84, -0.14).applyQuaternion(car.quaternion).add(car.position)
    friend.root.position.lerp(target.set(-1.84, 0.33, -1.48), 1 - u)
    friend.root.position.y += sin(pi * u) * 0.85
    friend.root.rotation.x = car.rotation.x
  }
  move()
  return {
    ...prompts,
    place: mine,
    entry,
    mount,
    tilts: true,
    rumbles: true,
    narrated: true,
    get phase() {
      return phase()
    },
    get boarding() {
      return state.boarding
    },
    arrive() {
      time = 0
      state = story(time)
      move()
    },
    reset() {
      // A completed trip leaves the workshop open until the next dispatch.
      if (time < 0) return
      time = -1
      state = story(time)
      move()
    },
    update({ t, dt, camera }) {
      if (time >= 0) {
        if (time < ding && time + dt >= ding) audio.effect('bell')
        time += dt
        state = story(time)
        if (time >= finish) time = -1
        move()
      }
      const distance = camera.distanceTo(root.position)
      friend.update(
        t,
        dt,
        state.boarding < 1 ? (time < 0 ? 'idle' : 'walk') : time >= reverse ? 'joy' : 'sit',
        distance,
      )
      keeper.update(t, dt, time >= greeting ? 'wave' : 'idle', distance)
    },
    carry(rider) {
      const u = state.boarding
      rider.position.lerpVectors(time >= leave ? target.set(entry.x, 0, entry.z) : rider.start, rider.seat, u)
      rider.position.y += sin(pi * u) * 1.12
      mount.getWorldQuaternion(rider.rotation)
      rider.facing = time >= leave ? pi : 0
      return u < 0.84 ? 'walk' : time >= reverse ? 'joy' : 'sit'
    },
    hint(first) {
      if (time >= greeting && time < leave) return 'Keeper: “The orange arrived safely!” <kbd>Esc</kbd> Exit'
      if (time >= delivery && time < greeting) return 'Mmm… sweet oranges! <kbd>Esc</kbd> Exit'
      if (time >= chuteView && time < delivery) return 'To the juice workshop! <kbd>Esc</kbd> Exit'
      if (phase() !== 'riding') return prompts.hint(first)
      const line =
        time < 5 ? 'Up the hill…' : time < ding ? 'A giant orange!' : time < reverse ? 'Ding!' : 'Backwards we go!'
      return prompts.hint(first).replace(mine.name, line)
    },
    view({ camera, look, seat, first, yaw, pitch, zoom }) {
      const narrow = clamp(1 / camera.aspect, 1, 2.4)
      // Cut to the receiving chute, then the front window. Both cameras
      // see the delivery, even when the car is already under the roof.
      if (time >= greeting) {
        camera.position.set(mine.x + 1, 2.5, mine.z - 6.8 * Math.min(1.83, narrow))
        look.set(mine.x + 0.8 / narrow, 2, mine.z)
      } else if (time >= delivery) {
        camera.position.set(mine.x + 6, 2.65, mine.z + 4 - 4.5 * Math.min(2, narrow))
        look.set(mine.x + 6, 2.55, mine.z + 4)
      } else if (time >= chuteView) {
        camera.position.set(mine.x + 6, 5.6, mine.z + 14 + narrow)
        look.set(mine.x + 5.6, 3.1, mine.z + 7)
      } else if (first) {
        camera.position.copy(seat)
        camera.position.y += 1.13
        camera.position.z += 0.26
        const { x, y, z } = state.fruit
        look.set(mine.x + x, y, mine.z + z)
        const free = 1 - smooth((time - 3) / 2)
        look.sub(camera.position).applyAxisAngle(camera.up, yaw * free)
        look.y -= pitch * look.length() * free
        look.add(camera.position)
      } else {
        // Stay below the cabin lintel on departure. Swing broadside on
        // the way back so the wheels and the forward-facing pair are in view.
        const side = smooth((time - reverse) / 1.95)
        const free = 1 - smooth((time - 3) / 2)
        const distance = 4.2 + side * (2.5 + (narrow - 1) * 2.8) + (1 - state.boarding) * 4 * narrow + (zoom - 1) * free
        const angle = side * 1.55 + clamp(yaw, -0.35, 0.35) * free
        const rise = smooth((state.car - 3) / 4)
        camera.position.set(
          mine.x - distance * sin(angle),
          3.04 + rise * (seat.y - 0.65) + side * 2.4,
          seat.z - distance * Math.cos(angle),
        )
        look.set(mine.x + side * 1.65, seat.y + 1.1 + rise * 0.42, seat.z + 1.4 + side * 0.7)
      }
      camera.lookAt(look)
    },
    inspect: () => ({ mineTime: time, fruit: state.fruit, window: state.window }),
  }
}

export const orangeMine: AttractionEntry = {
  place: mine,
  create,
  map: {
    label: { x: mine.x, z: 39 },
    icon(c) {
      dot(c, 0, 0, 4, '#fff7db', 'white')
      dot(c, 0, -0.8, 2.1, '#ff8811')
      dot(c, 0.8, -2.6, 0.62, '#348954')
      c.fillStyle = '#874626'
      c.fillRect(-2.3, 0, 4.6, 1.6)
      for (const x of [-1.4, 1.4]) dot(c, x, 1.8, 0.6, '#11505b')
    },
  },
}
