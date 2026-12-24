import type * as T from 'three'
import type { ParkAudio } from '../audio/parkAudio.ts'
import type { Treat } from '../characters/treats.ts'
import { distance, offset } from '../core/geometry.ts'
import type { Controls } from '../game/controls.ts'
import type { Player } from '../game/player.ts'
import { createChoiceMenu } from '../ui/choiceMenu.ts'
import { popcornStand } from '../world/places.ts'
import { flavors } from './popcorn.ts'
import type { createPopcornStand } from './popcornStand.ts'

/** Lets the player order popcorn, watch it pop and pick it up. */
export function createPopcornVisit(
  stand: ReturnType<typeof createPopcornStand>,
  player: Player,
  audio: ParkAudio,
  controls: Controls,
  serve: (treat: Treat) => void,
) {
  const visit = { menu: createMenu(), watching: false, offer, step, view }
  function createMenu() {
    const question = { id: 'flavors', title: 'Cinema popcorn', question: 'Choose a flavor', confirm: 'POP!' }
    return createChoiceMenu({ ...question, options: flavors }, (flavor) => {
      stand.start(flavor)
      visit.watching = true
    })
  }
  function order() {
    controls.release()
    visit.menu.show()
  }
  function pickUp() {
    const treat = stand.take()
    if (!treat) return
    visit.watching = false
    serve(treat)
  }
  /** What the player can do at the counter right now. */
  function offer() {
    const { phase, flavor } = stand.machine
    if (phase === 'idle') return { label: 'Make popcorn', act: order }
    if (phase === 'popping') return { label: 'Popping ' + flavor + ' popcorn…' }
    return { label: 'Pick up ' + flavor + ' popcorn', act: pickUp }
  }
  function step(dt: number) {
    stand.machine.step(dt, () => {
      if (distance(player.position, popcornStand) < 10) audio.effect('pop')
    })
  }
  /** Look through the front of the machine. */
  function view(camera: T.PerspectiveCamera, look: T.Vector3) {
    const from = offset(popcornStand, 0, Math.max(3.05, 3.2 / camera.aspect))
    camera.position.set(from.x, 2.53, from.z)
    look.set(popcornStand.x, 1.99, popcornStand.z)
    camera.lookAt(look)
  }
  return visit
}
export type PopcornVisit = ReturnType<typeof createPopcornVisit>
