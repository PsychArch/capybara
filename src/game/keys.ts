import type { CinemaVisit } from '../cinema/cinemaVisit.ts'
import type { Restaurant } from '../dining/restaurant.ts'
import type { ChangingVisit } from '../lagoon/changingVisit.ts'
import type { Hud } from '../ui/hud.ts'
import type { createPauseMenu } from '../ui/pauseMenu.ts'
import type { createMuteButton } from '../ui/tools.ts'
import type { Actions } from './actions.ts'
import type { Activities } from './activities.ts'
import type { Controls } from './controls.ts'
import { type KeyBindings, listenForKeys, pressKey } from './keyboard.ts'
import type { Player } from './player.ts'
import type { RideSession } from './rideSession.ts'

/** Decide what every key does on every screen. Returns a function that presses one. */
export function bindKeys(game: {
  player: Player
  controls: Controls
  hud: Hud
  menu: ReturnType<typeof createPauseMenu>
  mute: ReturnType<typeof createMuteButton>
  actions: Actions
  activities: Activities
  rides: RideSession
  cinema: CinemaVisit
  changing: ChangingVisit
  dining: Restaurant
  choosing: () => boolean
  stopWatchingPopper: () => void
  endParty: () => void
}) {
  const { player, controls, hud, menu, mute, actions, activities, rides, cinema, changing, dining } = game
  /** Both paws are busy while changing or washing. */
  const unlessChanging = (action: () => void) => () => {
    if (!changing.busy) action()
  }
  const pause = () => menu.open()

  const parkKeys: KeyBindings = {
    KeyE: unlessChanging(() => (rides.active ? rides.active.interact?.() : activities.interact())),
    KeyF: unlessChanging(() => {
      game.stopWatchingPopper()
      actions.wave()
    }),
    Space: unlessChanging(() => {
      game.stopWatchingPopper()
      actions.jump()
    }),
    /** A tap on the park, which has no key of its own. */
    Tap: unlessChanging(actions.eat),
    KeyB: unlessChanging(() => actions.takeFrom('food')),
    KeyN: unlessChanging(() => actions.takeFrom('drink')),
    KeyT: game.endParty,
    KeyC: rides.toggleView,
    Tab: () => menu.open(true),
    Escape() {
      if (rides.active) rides.exit()
      else if (player.motion.seat) player.stand()
      else menu.open()
    },
    KeyH: pause,
    KeyP: hud.toggle,
    KeyM: mute.toggle,
  }
  const filmKeys: KeyBindings = {
    Escape: cinema.finish,
    Space: pause,
    KeyH: pause,
    KeyP: hud.toggle,
    KeyM: mute.toggle,
    Tab() {},
  }

  listenForKeys(
    [
      { active: () => dining.isOpen, dialog: true, keys: () => ({ KeyM: mute.toggle }) },
      { active: game.choosing, dialog: true, keys: () => ({}) },
      {
        active: () => menu.isOpen,
        keys: () => ({
          KeyH: menu.close,
          ...(menu.showsMap && { Tab: menu.close }),
          ...(cinema.watching && { Space: menu.close }),
        }),
      },
      { active: () => cinema.watching, keys: () => filmKeys },
      { active: () => true, keys: () => parkKeys, other: controls.hold },
    ],
    // Space presses a focused button on the takeaway tray.
    (e) => e.code === 'Space' && e.target instanceof HTMLButtonElement && dining.pack.contains(e.target),
  )
  for (const button of document.querySelectorAll<HTMLButtonElement>('#touch button'))
    button.onpointerdown = () => pressKey(button.dataset.key!)
  return pressKey
}
