import { GreenDots, Polka, WhiteDots } from './character-sculpt.ts'

export type PlayerTheme = 'explorer' | 'dino' | 'astronaut' | 'pirate' | 'painter' | 'magician'

export type PlayerLook = {
  id: PlayerTheme
  name: string
  blurb: string
  card: number
  theme: PlayerTheme
  fur: number
  muzzle: number
  paw: number
  shirt: number
  pants: number
  trim: number
  outfit: number
  hat: number
  hatColor?: number
  accent?: number
  glasses: boolean
  bag: boolean
  orange: boolean
  tights?: boolean
  swim: {
    suit: number
    trim: number
    cap: number
    goggles: number
    dots: number
    capDots: number
  }
}

// These are purely cosmetic choices: every capybara walks, swims and rides alike.
export const playerLooks: readonly PlayerLook[] = [
  {
    id: 'explorer',
    name: 'Sunny Explorer',
    blurb: 'Always ready to find a new trail.',
    card: 0xbfe9de,
    theme: 'explorer',
    fur: 0xd58b4c,
    muzzle: 0x9e532e,
    paw: 0x693829,
    shirt: 0xffefcf,
    pants: 0x068e98,
    trim: 0xe94831,
    outfit: 0,
    hat: 1,
    glasses: false,
    bag: true,
    orange: true,
    swim: { suit: 0x0665ea, trim: 0xffda33, cap: 0xffdc19, goggles: 0x00b454, dots: Polka, capDots: GreenDots },
  },
  {
    id: 'dino',
    name: 'Dino Captain',
    blurb: 'Knows every dinosaur in the park.',
    card: 0xd9efce,
    theme: 'dino',
    fur: 0xc67a45,
    muzzle: 0xe9b484,
    paw: 0x75412a,
    shirt: 0x69b65c,
    pants: 0x2f7c59,
    trim: 0xffc24a,
    outfit: 1,
    hat: 2,
    accent: 0xff9c32,
    glasses: false,
    bag: false,
    orange: false,
    swim: { suit: 0x2b9b83, trim: 0xffd447, cap: 0xffd447, goggles: 0xff8c42, dots: Polka, capDots: WhiteDots },
  },
  {
    id: 'astronaut',
    name: 'Star Astronaut',
    blurb: 'Dreams of a picnic on the moon.',
    card: 0xdce5fa,
    theme: 'astronaut',
    fur: 0xb88b67,
    muzzle: 0xe6c6a4,
    paw: 0x6f4d3a,
    shirt: 0xf4f2e7,
    pants: 0x3d5b86,
    trim: 0xffb545,
    outfit: 3,
    hat: 0,
    glasses: false,
    bag: false,
    orange: false,
    swim: { suit: 0x4a8bd0, trim: 0xfff1c2, cap: 0xfff1c2, goggles: 0x4a8bd0, dots: Polka, capDots: WhiteDots },
  },
  {
    id: 'pirate',
    name: 'Coral Pirate',
    blurb: 'Sailing toward Yuzu Lagoon treasure.',
    card: 0xf7d7c3,
    theme: 'pirate',
    fur: 0xb66f46,
    muzzle: 0xe1aa7c,
    paw: 0x693a25,
    shirt: 0xc63a45,
    pants: 0x263653,
    trim: 0xf4c34f,
    outfit: 1,
    hat: 0,
    hatColor: 0xd93446,
    accent: 0xfff1c5,
    glasses: false,
    bag: false,
    orange: false,
    swim: { suit: 0x244f8a, trim: 0xf4c34f, cap: 0xc63a45, goggles: 0xf4c34f, dots: WhiteDots, capDots: WhiteDots },
  },
  {
    id: 'painter',
    name: 'Rainbow Painter',
    blurb: 'Paints the park in every color.',
    card: 0xf8dde8,
    theme: 'painter',
    fur: 0xc8875b,
    muzzle: 0xf2c79e,
    paw: 0x7c4730,
    shirt: 0xfff1d0,
    pants: 0x2f7e9f,
    trim: 0xee5c78,
    outfit: 3,
    hat: 4,
    hatColor: 0xdd4d77,
    glasses: true,
    bag: false,
    orange: false,
    swim: { suit: 0xf25379, trim: 0xfff1d0, cap: 0x2aa8b5, goggles: 0xffbd2e, dots: WhiteDots, capDots: Polka },
  },
  {
    id: 'magician',
    name: 'Sparkle Magician',
    blurb: 'Turns every ride into a magic trick.',
    card: 0xe6d9f5,
    theme: 'magician',
    fur: 0x9b684b,
    muzzle: 0xd5a882,
    paw: 0x5c392b,
    shirt: 0x5b3ca6,
    pants: 0x30255f,
    trim: 0xffd45c,
    outfit: 4,
    hat: 0,
    hatColor: 0x5b2fa3,
    accent: 0xffd45c,
    glasses: false,
    bag: false,
    orange: false,
    tights: true,
    swim: { suit: 0x6a43bf, trim: 0xffd45c, cap: 0xffd45c, goggles: 0x6a43bf, dots: WhiteDots, capDots: WhiteDots },
  },
]

export const defaultPlayerLook = playerLooks[0]
