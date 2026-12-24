import * as T from 'three'
import { season } from '../art/climate.ts'
import type { ParkAudio } from '../audio/parkAudio.ts'
import type { OutfitName } from '../characters/look.ts'
import type { Pose } from '../characters/poses.ts'
import { clamp, pi } from '../core/math.ts'
import type { Clock } from '../game/clock.ts'
import type { Player } from '../game/player.ts'
import { changingRoom } from './changingRoom.ts'
import { room, shower, type Wash } from './swimDay.ts'

const changeTime = 2.2
const washTime = 1.45

/** Takes the player through changing clothes, showering and drying off. */
export function createChangingVisit(scene: T.Scene, player: Player, clock: Clock, audio: ParkAudio) {
  const cabins = new T.Group()
  scene.add(cabins)
  const { curtain, wash: showWash, skates } = changingRoom(cabins)
  season.follow((now) => (skates.visible = now === 'winter'))
  let change: { z: number; start: number; from: T.Vector3; into: OutfitName } | undefined
  let washing: { action: Wash; until: number } | undefined

  function washStep(): Pose {
    if (washing && clock.t >= washing.until) {
      player.day.finishWash(washing.action)
      washing = undefined
    }
    showWash(washing?.action ?? '', player.position, clock.t)
    return 'idle'
  }
  function changeStep({ z, start, from, into }: NonNullable<typeof change>): Pose {
    const elapsed = clock.t - start
    // Mirror the entry on exit. Only switch geometry behind a closed curtain.
    const phase = Math.min(elapsed, changeTime - elapsed)
    const inside = clamp((phase - 0.2) / 0.48)
    curtain(z, clamp(Math.min(phase, 0.9 - phase) / 0.2))
    if (elapsed >= changeTime / 2 && player.day.outfit !== into) {
      player.day.change(into)
      player.body.wear(into)
      player.facing = pi / 2
    }
    player.position.set(room.front - 0.65, 0, z).lerp(from, 1 - inside)
    if (elapsed >= changeTime) change = undefined
    return inside > 0 && inside < 1 ? 'walk' : 'idle'
  }

  return {
    cabins,
    get changing() {
      return !!change
    },
    get busy() {
      return !!change || !!washing
    },
    get showering() {
      return washing?.action === 'shower'
    },
    get status() {
      if (change) return 'Changing…'
      return washing?.action === 'dry' ? 'Drying off…' : 'Showering…'
    },
    startChange(z: number, into: OutfitName) {
      change = { z, start: clock.t, from: player.position.clone(), into }
      player.stop('wave')
      player.facing = -pi / 2
    },
    startWash(action: Wash) {
      washing = { action, until: clock.t + washTime }
      if (action === 'shower') {
        player.position.set(shower.x, 0, shower.z)
        audio.effect('splash')
      } else player.start('shake', 0.8)
    },
    step: () => (change ? changeStep(change) : washStep()),
    view(camera: T.Camera) {
      if (!change) return
      camera.position.set(room.front + 5, 2, change.z)
      camera.lookAt(room.front, 1.55, change.z)
    },
  }
}
export type ChangingVisit = ReturnType<typeof createChangingVisit>
