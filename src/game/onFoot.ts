import type { Admission } from '../admission/admission.ts'
import type { ParkAudio } from '../audio/parkAudio.ts'
import type { Pose } from '../characters/poses.ts'
import { cos, heading, sin } from '../core/math.ts'
import type { waterPlay } from '../lagoon/waterPlay.ts'
import type { Clock } from './clock.ts'
import type { Controls } from './controls.ts'
import type { Player } from './player.ts'
import type { WalkingCamera } from './walkingCamera.ts'

/** Swimmers are deep enough to float from here. */
const swimDepth = 0.58

/** Walks, jumps and swims the player around, and picks a pose to match. */
export function createOnFoot(game: {
  player: Player
  walking: WalkingCamera
  clock: Clock
  controls: Controls
  audio: ParkAudio
  admission: Admission
  water: ReturnType<typeof waterPlay>
  /** The player set off, which ends anything they were watching. */
  moved: () => void
}) {
  const { player, walking, clock, controls, audio, admission, water, moved } = game
  const { position: p, motion } = player

  function swimmingPose(moving: boolean): Pose {
    if (motion.tube) return player.is('wave') ? 'sitWave' : player.is('splash') ? 'joy' : 'sit'
    if (player.is('splash')) return 'splash'
    if (player.is('wave')) return 'wave'
    if (motion.depth >= swimDepth) return 'swim'
    return moving ? 'walk' : 'idle'
  }
  function icePose(moving: boolean): Pose {
    if (motion.airborne) return player.skating ? 'twirl' : 'jump'
    if (motion.landing) return 'land'
    if (player.is('wave')) return 'wave'
    if (!player.skating) return moving ? 'wobble' : 'idle'
    if (moving) return 'skate'
    return motion.speed > 0.5 ? 'glide' : 'idle'
  }
  let nextStride = 0
  /** The scrape of a blade on each push. */
  function scrape(pose: Pose) {
    if (pose !== 'skate') nextStride = clock.t + 0.15
    else if (clock.t >= nextStride) {
      audio.effect('skate')
      nextStride = clock.t + 0.6
    }
  }
  function walkingPose(moving: boolean, running: boolean): Pose {
    if (motion.airborne) return 'jump'
    if (motion.landing) return 'land'
    if (moving) return running ? 'run' : 'walk'
    return player.is('wave') ? 'wave' : 'idle'
  }

  return {
    step(dt: number, direction: { x: number; z: number }): Pose {
      player.finishEating()
      if (player.is('eat')) return player.eatingPose
      const { yaw } = walking.orbit
      const running = controls.running()
      const moving = !!(direction.x || direction.z)
      const x = direction.x * cos(yaw) + direction.z * sin(yaw),
        z = direction.z * cos(yaw) - direction.x * sin(yaw)
      const { airborne, wet } = motion
      motion.step(p, dt, x, z, running, player.day.outfit === 'skate')
      admission.constrain(p)
      // Keep the suit's shoulders above the opaque waterline even at the bottom of a stroke.
      if (player.day.swimsuit && motion.wet && !motion.tube) p.y += 0.24 * motion.depth
      if (wet !== motion.wet) {
        player.showTreat()
        if (motion.wet) water.splash(p, clock.t, airborne ? 1.43 : 0.58)
      }
      if (motion.wet) {
        if (moving) player.facing = heading(x, z)
        else if (!player.is('wave') && motion.driftHeading !== undefined) player.facing = motion.driftHeading
        return swimmingPose(moving)
      }
      if (motion.seat) return player.is('wave') ? 'sitWave' : 'sit'
      if (airborne && !motion.airborne) audio.effect('land')
      if (moving) {
        moved()
        player.facing = heading(x, z)
        if (!motion.icy) player.stop('wave')
      }
      if (motion.icy) {
        const pose = icePose(moving)
        scrape(pose)
        return pose
      }
      return walkingPose(moving, running)
    },
  }
}
