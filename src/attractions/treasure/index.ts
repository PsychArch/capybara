import * as T from 'three'
import { night } from '../../art/climate.ts'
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
import { grotto, keepsake, submarine } from './model.ts'
import {
  ashore,
  bubbles,
  cabin,
  castOff,
  crabTime,
  crabZ,
  eddy,
  eddyZ,
  finish,
  forest,
  home,
  knockTime,
  mapTime,
  mapZ,
  photo,
  rise,
  shellZ,
  surface,
  voyage,
  wreck,
} from './route.ts'

const captions: [number, string][] = [
  [forest, 'Diving to the lake floor…'],
  [wreck, 'Follow the glowfish through the kelp!'],
  [cabin, 'A sunken ship! Let’s look inside…'],
  [mapTime, 'Search the captain’s cabin…'],
  [crabTime, 'Past the crab, through the bubbles…'],
  [29.5, 'Who’s hiding behind those rocks?'],
  [bubbles - 1.5, 'Hello, crab! Swing right!'],
  [eddy - 1.5, 'Through the bubble curtains!'],
  [47, 'Round the little whirlpool!'],
  [knockTime, 'Where do the blue lights lead?'],
  [knockTime + 1, 'Knock, knock!'],
  [54.5, 'You found the moon pearl!'],
  [photo + 1, 'Smile for the photo!'],
  [home, 'The pearl stays here to light the way.'],
  [rise, 'Follow the pearl lights home!'],
  [surface, 'Going up…'],
]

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
  const { root, lid, treasure: gem, greeter, map, foam, animate } = grotto()
  root.position.set(treasure.x, -12, treasure.z)
  // Soft reflected light inside the submerged set keeps the chart, faces and
  // shell readable at night. The surface scene retains its normal moonlight.
  const fill = new T.AmbientLight(0xfff1db, 0)
  night.follow((dark) => (fill.intensity = dark * 2.1))
  root.add(fill)
  const gift = keepsake()
  scene.add(root, gift)
  let time = -1,
    charted = false,
    knocked = false,
    pearls = 0,
    state = voyage(-1)
  const phase = (): RidePhase =>
    time < 0 ? 'running' : time < castOff ? 'boarding' : time < surface ? 'riding' : 'leaving'
  const prompts = standardPrompts({ place: treasure, entry, phase })
  const reading = () => time === mapTime && !charted
  const waiting = () => time === knockTime && !knocked
  const target = new T.Vector3()
  function place() {
    state = voyage(time)
    boat.position.set(treasure.x + state.x, state.y, treasure.z + state.z)
    boat.rotation.y = state.yaw
    root.visible = time >= 3 && time <= surface - 1
    map.visible = time >= mapTime - 2 && time < mapTime + 1.5
    const pickup = smooth((time - ashore) / 1.8)
    gift.visible = time >= ashore
    gift.position.set(entry.x + 1.65 * (1 - pickup), 1.15 + 1.28 * sin(pi * pickup), entry.z + 0.52)
    gift.scale.setScalar(1 - smooth((time - ashore - 1.35) / 0.58))
    greeter.visible = time >= crabTime
    greeter.position.set(0, -1.6 + 3.56 * smooth((time - crabTime) / 1.65), crabZ)
    lid.rotation.x = -state.open * 1.18
    gem.visible = state.open > 0.3
    gem.scale.setScalar(smooth((state.open - 0.3) / 0.7))
  }
  function reset() {
    time = -1
    charted = knocked = false
    place()
  }
  reset()
  return {
    ...prompts,
    place: treasure,
    entry,
    mount: seat,
    narrated: true,
    scriptedView: true,
    get souvenir() {
      return pearls ? 'Pearl × ' + pearls : undefined
    },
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
      if (reading()) {
        charted = true
        audio.effect('bell')
      } else if (waiting()) {
        knocked = true
        audio.effect('knock')
      }
    },
    update({ t, dt, camera }) {
      if (time >= 0) {
        const before = time
        time = Math.min(time + dt, !charted ? mapTime : !knocked ? knockTime : finish)
        if (before < bubbles && time >= bubbles) audio.effect('splash')
        if (before < eddy && time >= eddy) audio.effect('pop')
        if (before < photo + 1 && time >= photo + 1) audio.effect('tick')
        if (before < ashore + 1.8 && time >= ashore + 1.8) {
          pearls++
          audio.effect('treat')
        }
        if (before < 3 && time >= 3) audio.effect('splash')
        if (before < knockTime + 1 && time >= knockTime + 1) audio.effect('treat')
        if (time >= finish) reset()
        else place()
        greeter.rotation.z = 0.12 * sin(t * 2.6)
        greeter.position.y += 0.15 * sin(t * 2)
        gem.position.y = 1.9 + 0.17 * sin(3 * t)
        animate(time, t)
        foam.position.y = 1.1 * sin(t * 0.9)
      }
      buddy.update(t, dt, state.open ? 'sitWave' : 'sit', camera.distanceTo(boat.position))
    },
    carry(rider) {
      const u = state.boarding
      rider.position.lerpVectors(time >= surface ? target.set(entry.x, 0, entry.z) : rider.start, rider.seat, u)
      rider.position.y += sin(pi * u) * 1.45
      rider.facing = time >= surface ? 0 : pi + state.yaw
      return time >= ashore ? 'wave' : u < 0.84 ? 'walk' : state.open ? 'joy' : 'sit'
    },
    hint() {
      if (reading()) return '<kbd>E</kbd> Take the map <kbd>Esc</kbd> Exit'
      if (waiting()) return '<kbd>E</kbd> Knock on the shell <kbd>Esc</kbd> Exit'
      if (time < castOff) return 'Boarding Lake Treasure Boat…'
      if (time >= ashore) return 'A little pearl for you! Rest by the lake.'
      const line = captions.find(([until]) => time < until)?.[1] ?? 'Back at the dock!'
      return line + ' <kbd>Esc</kbd> Exit'
    },
    view({ camera, look }) {
      const b = boat.position
      const narrow = clamp(1 / camera.aspect, 1, 2.4)
      if (map.visible)
        map.scale.setScalar(
          Math.min(1, 1.04 / narrow) * smooth((time - mapTime + 2) / 1.6) * (1 - smooth((time - mapTime) / 1.5)),
        )
      if (time < 3 || time > surface - 1) {
        const land = smooth((time - surface) / 2)
        camera.position.set(b.x, 2.36 + 0.86 * sin(pi * land), b.z + 5.7 * narrow + 3.7 * land)
        look.copy(b).y += 1.2 + 1.02 * sin(pi * land)
        look.z += land * 4.8
      } else if (time >= 54.5 && time < home) {
        // A fixed keepsake portrait. Turn both faces to camera, with the
        // open shell above their shoulders and room for hats in portrait.
        camera.position.set(b.x, b.y + 6.05 + narrow * 0.6, b.z + 4.7 + narrow * 1.25)
        look.copy(b).y += 2.45
      } else {
        camera.position.set(0, 1.83, -0.91).applyQuaternion(boat.quaternion).add(b)
        look.set(0, 1.12, -7).applyQuaternion(boat.quaternion).add(b)
        function watch(x: number, y: number, z: number, amount: number) {
          look.lerp(target.set(treasure.x + x, -12 + y, treasure.z + z), amount)
        }
        if (time < cabin) {
          watch(0, 4.5, -18, smooth((time - 8) / 3) * smooth((16 - time) / 2))
          watch(0, 4.1, -22, smooth((time - 14) / 2) * smooth((18 - time) / 1.6))
        } else if (time < crabTime) watch(0, 2.8, mapZ, 1 - smooth((time - mapTime) / 2))
        else if (time < bubbles) watch(0, 2.1, crabZ, 1 - smooth((time - 31) / 3))
        else if (time < 47) watch(6, 1.9, eddyZ, smooth((time - 38) / 2) * (1 - smooth((time - 42) / 2.5)))
        else if (time < home) watch(6, 1.72, shellZ + 0.3, 1)
        else if (time < rise - 1) {
          const ahead = voyage(time + 1.25)
          watch(ahead.x, 2.42, ahead.z, smooth((time - home) / 2) * smooth((rise - 1 - time) / 2))
        }
      }
      camera.lookAt(look)
    },
    inspect: () => ({ diveTime: time, reading: reading(), charted, waiting: waiting(), shellOpen: state.open, pearls }),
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
