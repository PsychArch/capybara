import type * as T from 'three'
import type { ParkAudio } from '../audio/parkAudio.ts'
import { jumpDuration } from '../characters/poses.ts'
import { heading } from '../core/math.ts'
import type { createCrowd } from '../crowd/crowd.ts'
import type { Restaurant } from '../dining/restaurant.ts'
import type { waterPlay } from '../lagoon/waterPlay.ts'
import type { Clock } from './clock.ts'
import type { Player } from './player.ts'
import type { RideSession } from './rideSession.ts'
import type { WalkingCamera } from './walkingCamera.ts'

/** What the player can do anywhere: wave, jump, splash and eat. */
export function createActions(game: {
  player: Player
  camera: T.Camera
  walking: WalkingCamera
  clock: Clock
  audio: ParkAudio
  rides: RideSession
  dining: Restaurant
  water: ReturnType<typeof waterPlay>
  crowd: ReturnType<typeof createCrowd>
}) {
  const { player, camera, walking, clock, audio, rides, dining, water, crowd } = game
  const { position: p, motion } = player

  function splash() {
    if (player.is('splash')) return
    player.start('splash', 0.52)
    water.splash(p, clock.t)
    water.greet(p, clock.t, true)
  }
  /** Bite or sip from the takeaway tray. */
  function takeFrom(kind: 'food' | 'drink') {
    if (!player.takeaway || motion.wet || motion.airborne || rides.active) return
    dining.take(kind)
  }

  return {
    takeFrom,
    jump() {
      if (rides.active || player.is('eat')) return
      if (motion.wet) {
        splash()
        return
      }
      player.stand()
      if (!motion.jump()) return
      if (player.skating) player.start('twirl', jumpDuration)
      player.stop('wave')
      audio.effect('jump')
    },
    wave() {
      if (rides.active) {
        if (rides.active.wave?.()) audio.effect('wave')
        return
      }
      if (player.is('eat') || motion.airborne) return
      const friend = water.greet(p, clock.t) ?? crowd.wave(p)
      player.start('wave', 1.68)
      audio.effect('wave')
      if (motion.seat) return
      if (friend) player.face(friend)
      else player.facing = walking.orbit.yaw
    },
    eat() {
      if (player.takeaway) {
        takeFrom(dining.first)
        return
      }
      if (!player.treat || player.is('eat') || motion.wet || motion.airborne || rides.active) return
      player.start('eat', 2.16)
      // Turn a little away from the camera, so that the treat shows.
      if (!motion.seat) player.facing = heading(camera.position.x - p.x, camera.position.z - p.z) + 0.58
      player.stop('wave')
      audio.effect('eat')
    },
  }
}
export type Actions = ReturnType<typeof createActions>
