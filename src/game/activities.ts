import type { Admission } from '../admission/admission.ts'
import { frozen } from '../art/climate.ts'
import type { ParkAudio } from '../audio/parkAudio.ts'
import type { CinemaVisit } from '../cinema/cinemaVisit.ts'
import { cinemaInteraction } from '../cinema/places.ts'
import type { PopcornVisit } from '../cinema/popcornVisit.ts'
import { distance } from '../core/geometry.ts'
import { diningAt } from '../dining/places.ts'
import type { Restaurant } from '../dining/restaurant.ts'
import type { ChangingVisit } from '../lagoon/changingVisit.ts'
import type { Hud } from '../ui/hud.ts'
import { counter } from '../world/places.ts'
import type { Clock } from './clock.ts'
import type { Controls } from './controls.ts'
import { closestSeat } from './movement.ts'
import type { Player } from './player.ts'
import type { RideSession } from './rideSession.ts'
import type { WalkingCamera } from './walkingCamera.ts'

/** Something to do right here. Without an action it is only a message. */
export type Offer = { label: string; act?: () => void; /** More keys to show. */ extra?: string }

const welcomeTime = 3
export const atCounter = (player: Player) => distance(player.position, counter) < 3.4

/**
 * Everything that the interact key can do on foot. Each activity looks at where
 * the player is and makes an offer or passes. The first offer wins, and it gives
 * both the prompt and the action, so the two always agree.
 */
export function createActivities(game: {
  player: Player
  walking: WalkingCamera
  clock: Clock
  controls: Controls
  audio: ParkAudio
  hud: Hud
  admission: Admission
  changing: ChangingVisit
  dining: Restaurant
  rides: RideSession
  popcorn: PopcornVisit
  cinema: CinemaVisit
}) {
  const { player, walking, clock, controls, audio, hud, admission } = game
  const { changing, dining, rides, popcorn, cinema } = game
  const { position: p, motion, day } = player
  let welcomeUntil = -1

  /** What can be eaten now. */
  function snack() {
    if (player.takeaway) return '<kbd>B</kbd> Bite · <kbd>N</kbd> Sip'
    if (!player.treat) return ''
    return '<kbd>Click</kbd> Eat ' + (player.treat === 'ice cream' ? player.treat : player.treat.flavor + ' popcorn')
  }

  function swimming(): Offer | undefined {
    if (!motion.wet) return
    return {
      label: motion.tube ? 'Leave tube' : 'Float in tube',
      extra: '<kbd>Space</kbd> Splash',
      act() {
        motion.toggleTube()
        audio.effect('splash')
      },
    }
  }

  function skating(): Offer | undefined {
    if (!motion.icy) return
    if (player.skating) return { label: '', extra: ['<kbd>Space</kbd> Twirl', snack()].filter(Boolean).join(' · ') }
    return { label: 'Slippery! Borrow skates at the Changing Room', extra: snack() }
  }

  function tickets(): Offer | undefined {
    if (admission.pass === 'stub') return
    const label = admission.prompt(p)
    if (!admission.action(p)) return { label }
    return {
      label,
      act() {
        const checked = admission.interact(p) === 'check'
        hud.showTicket(checked ? 'Ticket stub ✓' : 'Park ticket', checked)
        if (checked) welcomeUntil = clock.t + welcomeTime
        audio.effect('wave')
      },
    }
  }

  function standUp(): Offer | undefined {
    if (motion.seat) return { label: 'Stand up', extra: snack(), act: () => player.stand() }
  }

  function changingRoom(): Offer | undefined {
    const spot = day.interaction(p, frozen())
    if (!spot?.action) return spot
    return {
      label: spot.label,
      act() {
        if (spot.action !== 'change') {
          changing.startWash(spot.action)
          return
        }
        changing.startChange(spot.z, spot.into)
        controls.release()
        walking.orbit.set(Math.PI / 2, 0.1)
      },
    }
  }

  function restaurant(): Offer | undefined {
    const service = diningAt(p)
    if (!service || !player.handsFree) return
    return {
      label: service === 'window' ? dining.windowLabel : `Sit · ${service.name} table`,
      act() {
        controls.release()
        if (service !== 'window') {
          player.sit({ x: service.x, z: service.z - 1, height: 0.54, yaw: 0, kind: 'chair' })
          audio.effect('sit')
        }
        dining.open(service)
      },
    }
  }

  function ride(): Offer | undefined {
    const near = rides.near(p)
    if (near) return { label: near.invitation(p), act: () => rides.enter(near) }
  }

  function movies(): Offer | undefined {
    const spot = cinemaInteraction(p)
    if (spot === 'popcorn' && player.handsFree) return popcorn.offer()
    if (spot !== 'movie') return
    return {
      label: 'Enter 5D Cinema',
      act() {
        controls.release()
        cinema.enter()
      },
    }
  }

  function sitDown(): Offer | undefined {
    const seat = closestSeat(p)
    if (!seat) return
    return {
      label: 'Sit down',
      act() {
        controls.release()
        player.stop('wave')
        player.sit(seat)
        if (seat.kind === 'lounger') walking.orbit.set(0.13, 0.07)
        else walking.orbit.set(seat.yaw + 0.45, 0.038)
        audio.effect('sit')
      },
    }
  }

  function carrying(): Offer | undefined {
    if (!player.handsFree) return { label: '', extra: snack() }
  }

  function creamery(): Offer | undefined {
    if (!atCounter(player)) return
    return {
      label: 'Capy Creamery',
      act() {
        controls.release()
        dining.open('creamery')
      },
    }
  }

  function welcome(): Offer | undefined {
    if (clock.t < welcomeUntil) return { label: 'Ticket checked! Keep your stub · Choose any ride' }
  }

  const activities = [
    swimming,
    tickets,
    standUp,
    changingRoom,
    restaurant,
    ride,
    movies,
    sitDown,
    skating,
    carrying,
    creamery,
    welcome,
  ]
  /** The best thing to do here, if the player is free to do it. */
  function offer() {
    if (player.is('eat') || motion.airborne) return welcome()
    for (const activity of activities) {
      const found = activity()
      if (found) return found
    }
  }
  return {
    get prompt() {
      const { label = '', act, extra } = offer() ?? {}
      return [act ? '<kbd>E</kbd> ' + label : label, extra].filter(Boolean).join(' ')
    },
    interact() {
      if (player.is('eat') || motion.airborne) return
      // Whatever comes next on dry land starts from a standstill.
      if (!motion.wet && !motion.seat && admission.pass === 'stub') motion.stop()
      offer()?.act?.()
    },
  }
}
export type Activities = ReturnType<typeof createActivities>
