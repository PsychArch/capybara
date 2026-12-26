import * as T from 'three'
import type { Attraction } from '../attractions/attraction.ts'
import type { ParkAudio } from '../audio/parkAudio.ts'
import type { Pose } from '../characters/poses.ts'
import type { Point } from '../core/geometry.ts'
import { createChoiceMenu } from '../ui/choiceMenu.ts'
import type { Hud } from '../ui/hud.ts'
import type { Clock } from './clock.ts'
import type { Controls } from './controls.ts'
import { Orbit, ridingFeel } from './orbit.ts'
import type { Player } from './player.ts'
import type { WalkingCamera } from './walkingCamera.ts'

/** How far through boarding a rider is settled in the seat. */
const settled = 0.84

/** Takes the player onto any attraction, through the ride and off again. */
export function createRideSession(
  attractions: readonly Attraction[],
  game: {
    player: Player
    camera: T.PerspectiveCamera
    walking: WalkingCamera
    clock: Clock
    audio: ParkAudio
    controls: Controls
    hud: Hud
    /** A ride ended in the water. */
    splashDown: () => void
  },
) {
  const { player, camera, walking, clock, audio, controls, hud } = game
  const orbit = new Orbit(ridingFeel)
  const seat = new T.Vector3(),
    start = new T.Vector3(),
    rotation = new T.Quaternion()
  let active: Attraction | undefined
  /** Whether the player chose the rider's own view. */
  let first = false,
    enclosed = false

  const menus = new Map(
    attractions.flatMap((ride) => {
      if (!ride.menu) return []
      return [[ride, createChoiceMenu(ride.menu, (choice) => board(ride, choice))]]
    }),
  )

  function board(ride: Attraction, choice?: string) {
    ride.arrive(player.position, choice)
    active = ride
    hud.mark('aboard', true)
    hud.mark('narrated', !!ride.narrated)
    hud.mark('driving', !!ride.drivable)
    controls.releaseStick()
    start.copy(player.position)
    orbit.set(0, 0, 1)
    player.stop('wave')
    player.hideTreat()
  }

  function enter(ride: Attraction) {
    const menu = menus.get(ride)
    if (menu) {
      controls.release()
      menu.show()
      return
    }
    audio.effect('board')
    board(ride)
  }

  function exit(completed = false) {
    if (!active) return
    const { place, entry, drivable } = active
    const landing = completed ? active.landing : undefined
    const { x, y = 0, z } = landing ?? { ...entry, y: 0 }
    player.position.set(x, y, z)
    if (active.souvenir) hud.showTicket('Stub ✓ · ' + active.souvenir, true)
    active.reset()
    active = undefined
    first = false
    if (drivable) controls.release()
    hud.announce('')
    hud.mark('aboard', false)
    hud.mark('narrated', false)
    hud.mark('driving', false)
    camera.up.set(0, 1, 0)
    player.body.root.visible = true
    const { yaw, pitch, facing } = landing?.splash ?? { yaw: place.yaw, pitch: 0.045, facing: place.yaw }
    walking.orbit.set(yaw, pitch)
    player.facing = facing
    player.body.root.rotation.set(0, facing, 0)
    if (landing?.splash) {
      player.motion.step(player.position, 0, 0, 0, false)
      game.splashDown()
    }
    player.showTreat()
    audio.train(-1)
    audio.effect('leave')
  }

  return {
    orbit,
    enter,
    exit,
    get active() {
      return active
    },
    get choosing() {
      return [...menus.values()].some((menu) => menu.open)
    },
    /** Whether the rider's own view is inside a tunnel. */
    get sealed() {
      return enclosed && first
    },
    get enclosed() {
      return enclosed
    },
    near: (p: Point) => attractions.find((ride) => ride.near(p)),
    /** The key prompt while aboard. */
    get hint() {
      return active?.hint(first) ?? ''
    },
    toggleView() {
      if (active?.phase !== 'riding' || active.scriptedView) return
      first = !first
      orbit.set(0, 0)
    },

    /** Move every ride, and the player if aboard. Returns the player's pose then. */
    advance(dt: number, steer: number, throttle: number): Pose | undefined {
      for (const ride of attractions) ride.update({ t: clock.t, dt, camera: camera.position, steer, throttle })
      const inside = !!active?.enclosed
      if (inside && !enclosed) first = true
      enclosed = inside
      let speed = 0
      if (active) {
        active.mount.getWorldPosition(seat)
        if (dt > 0) speed = seat.distanceTo(player.position) / dt
        if (active.phase === 'running') exit(true)
      }
      audio.train(active?.rumbles && active.phase === 'riding' ? speed : -1)
      if (!active) return
      hud.announce(active.announcement ?? '')
      const rider = { position: player.position, start, seat, rotation, facing: player.facing, t: clock.t }
      const pose = active.carry(rider)
      player.facing = rider.facing
      return pose
    },
    /** The ride's own orientation, once the player is seated in one that tilts. */
    get tilt() {
      return active?.tilts && active.boarding >= settled ? rotation : undefined
    },
    inspect: () => ({
      rider: first,
      tunnel: enclosed,
      active: active?.place.kind,
      phase: active?.phase,
      ...active?.inspect?.(),
    }),
    view() {
      if (!active) return
      const rider = first && active.phase === 'riding'
      player.body.root.visible = !rider
      const { yaw, pitch, zoom } = orbit
      active.view({ camera, look: walking.look, seat, facing: player.facing, first: rider, yaw, pitch, zoom })
    },
  }
}
export type RideSession = ReturnType<typeof createRideSession>
