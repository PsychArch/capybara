import * as T from 'three'
import { dot } from '../../art/mapBrush.ts'
import { createGuest } from '../../characters/capybara.ts'
import { clamp, pi, sin, smooth } from '../../core/math.ts'
import {
  type Attraction,
  type AttractionContext,
  type AttractionEntry,
  type RidePhase,
  standardPrompts,
} from '../attraction.ts'
import { dock } from '../dock.ts'
import { entrance, treasure } from '../places.ts'
import { grotto, submarine } from './model.ts'
import { castOff, crabTime, crabZ, finish, knockTime, mapTime, shellZ, surface, voyage } from './route.ts'

function create({ scene, audio }: AttractionContext): Attraction {
  const entry = entrance(treasure)
  dock(scene, treasure, '#116778')
  const boat = submarine(),
    seat = new T.Group(),
    buddy = createGuest(207)
  scene.add(boat)
  seat.position.set(-0.52, 0.92, 0.18)
  buddy.root.position.set(0.52, 0.92, 0.18)
  buddy.root.rotation.y = pi
  boat.add(seat, buddy.root)
  const { root, lid, treasure: gem, greeter, map, foam } = grotto()
  root.position.set(treasure.x, -12, treasure.z)
  scene.add(root)
  let time = -1,
    knocked = false,
    state = voyage(-1)
  const phase = (): RidePhase =>
    time < 0 ? 'running' : time < castOff ? 'boarding' : time < surface ? 'riding' : 'leaving'
  const prompts = standardPrompts({ place: treasure, entry, phase })
  const waiting = () => time === knockTime && !knocked
  const target = new T.Vector3()
  function place() {
    state = voyage(time)
    boat.position.set(treasure.x + state.x, state.y, treasure.z + state.z)
    boat.rotation.y = state.yaw
    root.visible = state.y < -1.1
    map.visible = time >= mapTime && time < crabTime
    greeter.visible = time >= crabTime
    greeter.position.set(0, -1.6 + 3.56 * smooth((time - crabTime) / 1.65), crabZ)
    lid.rotation.x = -state.open * 1.18
    gem.visible = state.open > 0.3
    gem.scale.setScalar(smooth((state.open - 0.3) / 0.7))
  }
  function reset() {
    time = -1
    knocked = false
    place()
  }
  reset()
  return {
    ...prompts,
    place: treasure,
    entry,
    mount: seat,
    narrated: true,
    get phase() {
      return phase()
    },
    get boarding() {
      return state.boarding
    },
    arrive() {
      time = 0
      place()
    },
    reset,
    interact() {
      if (waiting()) {
        knocked = true
        audio.effect('knock')
      }
    },
    update({ t, dt, camera }) {
      if (time >= 0) {
        const before = time
        time = knocked ? time + dt : Math.min(knockTime, time + dt)
        if (before < 3 && time >= 3) audio.effect('splash')
        if (before < knockTime + 1 && time >= knockTime + 1) audio.effect('treat')
        if (time >= finish) reset()
        else place()
        greeter.rotation.z = 0.12 * sin(t * 2.6)
        greeter.position.y += 0.15 * sin(t * 2)
        gem.position.y = 1.9 + 0.17 * sin(3 * t)
        foam.position.y = 1.1 * sin(t * 0.9)
      }
      buddy.update(t, dt, state.open ? 'sitWave' : 'sit', camera.distanceTo(boat.position))
    },
    carry(rider) {
      const u = state.boarding
      rider.position.lerpVectors(time >= surface ? target.set(entry.x, 0, entry.z) : rider.start, rider.seat, u)
      rider.position.y += sin(pi * u) * 1.45
      rider.facing = time >= surface ? 0 : pi + state.yaw
      return u < 0.84 ? 'walk' : state.open ? 'joy' : 'sit'
    },
    hint() {
      if (waiting()) return '<kbd>E</kbd> Knock on the shell <kbd>Esc</kbd> Exit'
      if (time < castOff) return 'Boarding Lake Treasure Boat…'
      if (time < mapTime) return 'Diving to the lake floor… <kbd>Esc</kbd> Exit'
      if (time < crabTime) return 'Around the crab to the pearl! <kbd>Esc</kbd> Exit'
      if (time < 13) return 'Hello, crab! Turning right… <kbd>Esc</kbd> Exit'
      if (time < knockTime) return 'Follow the blue lights… <kbd>Esc</kbd> Exit'
      if (time < knockTime + 1) return 'Knock, knock!'
      if (time < 22) return 'You found the moon pearl! <kbd>Esc</kbd> Exit'
      return time < surface ? 'Treasure found! Going up… <kbd>Esc</kbd> Exit' : 'Welcome back, pearl explorer!'
    },
    view({ camera, look }) {
      const { position: b } = boat
      const narrow = clamp(1 / camera.aspect, 1, 2.4)
      map.scale.setScalar(Math.min(1, 1.08 / narrow))
      if (time < 3 || time > 30) {
        camera.position.set(b.x, 2.36, b.z + 5.7 * narrow)
        look.copy(b).y += 1.2
      } else {
        // Look through the middle of the bubble canopy, ahead of both hats.
        camera.position.set(0, 1.83, -0.91).applyQuaternion(boat.quaternion).add(b)
        look.set(0, 1.12, -6).applyQuaternion(boat.quaternion).add(b)
        if (time < crabTime) look.set(treasure.x, -9.37, treasure.z - 4.45)
        else if (time < 14) {
          const pass = smooth((time - 10.8) / 3.2)
          look.set(treasure.x, -10, treasure.z + crabZ).lerp(target.set(treasure.x + 6, -10, treasure.z + shellZ), pass)
        } else if (time < 22) look.set(treasure.x + 6, -10.28, treasure.z + shellZ + 0.3)
      }
      camera.lookAt(look)
    },
    inspect: () => ({ diveTime: time, waiting: waiting(), shellOpen: state.open }),
  }
}
export const lakeTreasure: AttractionEntry = {
  place: treasure,
  create,
  map: {
    label: { x: -22, z: -21.6 },
    icon(c) {
      dot(c, 0, 0, 3.45, '#186388', 'white')
      for (let i = -2; i <= 2; i++) dot(c, i * 0.82, 0.27 * i * i - 0.88, 1, '#ff9bb7')
      dot(c, 0, 0.58, 1.13, '#fffbeb')
    },
  },
}
