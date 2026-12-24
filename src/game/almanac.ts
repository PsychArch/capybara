import { night, type Season, season } from '../art/climate.ts'
import { clamp } from '../core/math.ts'
import { type Light, resolve, type Surroundings } from './surroundings.ts'

/** Dusk and dawn take this many seconds when they come while someone is playing. */
const twilight = 12

/** The page's own colors, for menus and for the browser's toolbar. */
function dressPage(light: Light, now: Season) {
  Object.assign(document.documentElement.dataset, { light, season: now })
  document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = light === 'night' ? '#141c44' : '#7bd5ee'
}

/** Keeps the light and the season in step with the clock, or with what the player picked. */
export function createAlmanac(choice: Surroundings, clock = () => new Date()) {
  let shown = resolve(choice, clock()),
    wait = 0
  dressPage(shown.light, shown.season)
  season.set(shown.season)
  const settle = () => night.set(shown.light === 'night' ? 1 : 0)
  function look() {
    const next = resolve(choice, clock())
    if (next.light === shown.light && next.season === shown.season) return
    shown = next
    dressPage(shown.light, shown.season)
    season.set(shown.season)
  }
  settle()
  return {
    get choice() {
      return choice
    },
    /** What the park looks like now. */
    get shown() {
      return shown
    },
    /** Change the park straight away. */
    pick(next: Surroundings) {
      choice = next
      look()
      settle()
    },
    /** Follow the clock while the park is open. */
    tick(dt: number) {
      wait -= dt
      if (wait <= 0) {
        wait = 1
        look()
      }
      night.set(clamp(night.level + ((shown.light === 'night' ? 1 : -1) * dt) / twilight))
    },
  }
}
export type Almanac = ReturnType<typeof createAlmanac>
