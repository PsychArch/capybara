import { flyingLanterns } from './lanterns/index.ts'
import { lakeTreasure } from './treasure/index.ts'
import { orangeMine } from './mine/index.ts'
import type { AttractionEntry } from './attraction.ts'
import { capyBumpers } from './bumpers/index.ts'
import { hotSpringTeacups, lilyPondCarousel, skyWheel } from './circuits/index.ts'
import { citrusRush } from './coaster/index.ts'
import { glowGrove } from './glowGrove/index.ts'
import { flyingCapybara } from './trapeze/index.ts'

/**
 * Every attraction in the park. The game, prompts, park map and test hooks all
 * read this list, so a new ride needs its own folder and one line here.
 */
export const attractionCatalog: readonly AttractionEntry[] = [
  skyWheel,
  lilyPondCarousel,
  hotSpringTeacups,
  citrusRush,
  orangeMine,
  lakeTreasure,
  flyingLanterns,
  glowGrove,
  capyBumpers,
  flyingCapybara,
]
