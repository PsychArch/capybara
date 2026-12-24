import type { Detail, Plants } from '../art/quality.ts'

/** Everything a player can trade between looks and speed. Zero is always the lightest choice. */
export type Graphics = {
  detail: Detail
  plants: Plants
  shadows: 0 | 1 | 2 | 3
  reflections: 0 | 1 | 2
  glow: 0 | 1
  sharpness: 0 | 1 | 2 | 3
}

/** The rows under "Fine-tune", with a name for every level. */
export const choices: { key: keyof Graphics; label: string; levels: string[] }[] = [
  { key: 'detail', label: 'Textures', levels: ['Plain', 'Detailed', 'Rich'] },
  { key: 'plants', label: 'Garden', levels: ['Tidy', 'Leafy', 'Lush'] },
  { key: 'shadows', label: 'Shadows', levels: ['Off', 'Low', 'Medium', 'High'] },
  { key: 'reflections', label: 'Lake reflections', levels: ['Off', 'On', 'Clear'] },
  { key: 'glow', label: 'Glow and depth', levels: ['Off', 'On'] },
  { key: 'sharpness', label: 'Sharpness', levels: ['Low', 'Medium', 'High', 'Full'] },
]

export const presets: { name: string; hint: string; graphics: Graphics }[] = [
  {
    name: 'Light',
    hint: 'For older phones and tablets',
    graphics: { detail: 0, plants: 0, shadows: 0, reflections: 0, glow: 0, sharpness: 0 },
  },
  {
    name: 'Balanced',
    hint: 'Textures and shadows that save battery',
    graphics: { detail: 1, plants: 1, shadows: 1, reflections: 0, glow: 0, sharpness: 1 },
  },
  {
    name: 'High',
    hint: 'Raised textures, reflections and glowing lights',
    graphics: { detail: 2, plants: 1, shadows: 2, reflections: 1, glow: 1, sharpness: 2 },
  },
  {
    name: 'Ultra',
    hint: 'Everything, for a strong graphics card',
    graphics: { detail: 2, plants: 2, shadows: 3, reflections: 2, glow: 1, sharpness: 3 },
  },
]
const standard = presets[2].graphics

/** The preset that matches these settings, or -1 once a player has fine-tuned them. */
export const presetOf = (graphics: Graphics) =>
  presets.findIndex((preset) => choices.every(({ key }) => preset.graphics[key] === graphics[key]))

/** Read saved settings. Anything missing or damaged falls back to High. */
export function parseGraphics(saved: string | null): Graphics {
  const graphics = { ...standard }
  try {
    const found = JSON.parse(saved ?? '{}')
    for (const { key, levels } of choices)
      if (Number.isInteger(found?.[key]) && found[key] >= 0 && found[key] < levels.length)
        Object.assign(graphics, { [key]: found[key] })
  } catch {
    // Keep the standard settings.
  }
  return graphics
}

const storageKey = 'capybara-graphics'
// Private windows and files opened from disk may refuse storage.
export function loadGraphics() {
  try {
    return parseGraphics(localStorage.getItem(storageKey))
  } catch {
    return { ...standard }
  }
}
export function saveGraphics(graphics: Graphics) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(graphics))
  } catch {
    // The choice still lasts for this visit.
  }
}
