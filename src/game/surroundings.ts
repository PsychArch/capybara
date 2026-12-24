import { type Season, seasons } from '../art/climate.ts'

export type Light = 'day' | 'night'
/** What the player picked. Auto follows the clock and the calendar. */
export type Surroundings = { light: 'auto' | Light; season: 'auto' | Season }
export const lights = ['auto', 'day', 'night'] as const
export const seasonChoices = ['auto', ...seasons] as const

/** The season at this date in the northern hemisphere. Each one starts with a month, such as spring in March. */
export const seasonOn = (date: Date): Season => seasons[Math.floor(((date.getMonth() + 10) % 12) / 3)]

/** When the sun is up in each season, in hours on the player's own clock. */
export const sunlit: Record<Season, [number, number]> = {
  spring: [6.5, 19.5],
  summer: [5.5, 20.5],
  autumn: [6.5, 18.5],
  winter: [7.5, 17],
}
export function lightAt(date: Date): Light {
  const hour = date.getHours() + date.getMinutes() / 60
  const [sunrise, sunset] = sunlit[seasonOn(date)]
  return hour >= sunrise && hour < sunset ? 'day' : 'night'
}

/** What the park should look like at this moment. */
export const resolve = ({ light, season }: Surroundings, now: Date) => ({
  light: light === 'auto' ? lightAt(now) : light,
  season: season === 'auto' ? seasonOn(now) : season,
})

/** Read a saved choice. Anything missing or damaged falls back to auto. */
export function parseSurroundings(saved: string | null): Surroundings {
  const choice: Surroundings = { light: 'auto', season: 'auto' }
  try {
    const found = JSON.parse(saved ?? '{}')
    if (lights.includes(found?.light)) choice.light = found.light
    if (seasonChoices.includes(found?.season)) choice.season = found.season
  } catch {
    // Keep following the clock.
  }
  return choice
}

const storageKey = 'capybara-surroundings'
// Private windows and files opened from disk may refuse storage.
export function loadSurroundings() {
  try {
    return parseSurroundings(localStorage.getItem(storageKey))
  } catch {
    return parseSurroundings(null)
  }
}
export function saveSurroundings(choice: Surroundings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(choice))
  } catch {
    // The choice still lasts for this visit.
  }
}
