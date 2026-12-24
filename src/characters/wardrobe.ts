import type { Cut } from './clothing.ts'
import type { HatName } from './hats.ts'
import { Breton, Cloth, Gingham, Waffle } from './material.ts'

export const Espresso = 0x49241d,
  Ink = 0x2e1919,
  Cream = 0xffefcf,
  Coral = 0xe94831,
  Golden = 0xffad27,
  Teal = 0x068e98

/** The shape of an outfit and the pattern on each half. */
export type Garment = { cut: Cut; top: number; bottom: number }

/** Everything a capybara wears. Any combination works on any capybara. */
export type Outfit = {
  garment: Garment
  shirt: number
  pants: number
  trim: number
  hat?: HatName
  /** Replaces the hat's usual color or pattern. */
  hatColor?: number
  hatFinish?: number
  /** Balance a mandarin on top of the hat. */
  mandarin?: boolean
  backpack?: boolean
  goggles?: number
  stockings?: number
  shoes?: number
  scarf?: number
  mittens?: number
  kneePads?: number
  /** Blades under the shoes. The capybara stands a little taller. */
  skates?: boolean
}

/** How far blades lift the soles off the ground, in meters. */
export const bladeHeight = 0.075

export const garments = {
  bretonOveralls: { cut: 'overalls', top: Breton, bottom: Cloth },
  ginghamOveralls: { cut: 'overalls', top: Gingham, bottom: Cloth },
  ginghamDress: { cut: 'dress', top: Cloth, bottom: Gingham },
  bretonTrousers: { cut: 'trousers', top: Breton, bottom: Cloth },
  plainDress: { cut: 'dress', top: Cloth, bottom: Cloth },
} satisfies Record<string, Garment>

/** The same clothes with something warm on top. */
export const warm = (outfit: Outfit): Outfit => ({
  ...outfit,
  hat: 'beanie',
  hatColor: outfit.hatColor ?? outfit.trim,
  mandarin: false,
  scarf: outfit.trim,
  mittens: outfit.trim,
})

/** Everything for the ice, over a warm coat. */
export const skatingGear = (coat: number, pants: number, trim: number): Outfit => ({
  garment: { cut: 'trousers', top: Waffle, bottom: Cloth },
  shirt: coat,
  pants,
  trim,
  hat: 'beanie',
  scarf: trim,
  mittens: trim,
  kneePads: 0x2c3f5c,
  stockings: 0xf7f2e6,
  shoes: 0xf7f2e6,
  skates: true,
})

export const swimsuit = (pattern: number): Garment => ({ cut: 'trousers', top: pattern, bottom: pattern })

// Guests draw at random from these lists. Changing a list's length or order
// gives every guest in the park a new look.
export const guestGarments: Garment[] = [
  garments.bretonOveralls,
  garments.ginghamOveralls,
  garments.ginghamDress,
  garments.bretonTrousers,
  garments.plainDress,
]
export const guestHats: (HatName | undefined)[] = [
  undefined,
  'boater',
  'cap',
  'bow',
  'beret',
  'daisy',
  'mandarin',
  'sunHat',
  'brim',
]
/** Shirt, pants and trim. */
export const guestColors = [
  [Cream, Teal, Coral],
  [0xff825a, 0x425986, 0xffc241],
  [0x67c9bc, 0x12556f, 0xd03833],
  [0xf5cb47, 0x476687, 0x489875],
  [0xf595a0, 0xb93256, 0xffd452],
  [0x75bbe6, 0x305086, 0xffac34],
  [Cream, 0x4e9770, 0xff7452],
  [0xc197dd, 0x694b93, 0xffb232],
  [0xe75534, 0x8e3143, 0xffdd86],
  [0xfdf1da, 0x3276a4, 0xe33b28],
  [0xffab37, 0x116568, 0xff6544],
]
