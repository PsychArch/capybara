import type { garments, Outfit } from './wardrobe.ts'
import { GreenDots, Polka, WhiteDots } from './material.ts'

export type PlayerTheme = 'explorer' | 'dino' | 'astronaut' | 'pirate' | 'painter' | 'magician'

export type PlayerLook = {
  id: PlayerTheme
  name: string
  givenName: string
  title: string
  gender: 'Boy' | 'Girl'
  age: number
  introduction: string
  hobbies: string
  dream: string
  quote?: string
  secret?: string
  blurb: string
  card: number
  theme: PlayerTheme
  fur: number
  muzzle: number
  paw: number
  shirt: number
  pants: number
  trim: number
  outfit: keyof typeof garments
  hat?: Outfit['hat']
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
    givenName: 'Sunny',
    title: 'Explorer',
    gender: 'Boy',
    age: 10,
    introduction:
      'A cheerful explorer who lives on Orange Hill. There is always a map, a bandage and a spare orange in Sunny’s backpack. Sunny believes every path not yet taken hides a new discovery.',
    hobbies: 'Hiking, drawing treasure maps and collecting leaves of different shapes.',
    dream: 'To find the legendary Golden Orange Falls and take all of his friends there for a picnic.',
    secret: 'Sunny sometimes gets a little lost, but always finds a fun new path.',
    blurb: 'Always ready to find a new trail.',
    card: 0xbfe9de,
    theme: 'explorer',
    fur: 0xd58b4c,
    muzzle: 0x9e532e,
    paw: 0x693829,
    shirt: 0xffefcf,
    pants: 0x068e98,
    trim: 0xe94831,
    outfit: 'bretonOveralls',
    hat: 'boater',
    glasses: false,
    bag: true,
    orange: true,
    swim: { suit: 0x0665ea, trim: 0xffda33, cap: 0xffdc19, goggles: 0x00b454, dots: Polka, capDots: GreenDots },
  },
  {
    id: 'dino',
    name: 'Dino Captain',
    givenName: 'Dino',
    title: 'Dino Expert',
    gender: 'Boy',
    age: 11,
    introduction:
      'The park’s dinosaur expert, who can tell you the name and appetite of every dinosaur. Dino wears a green dinosaur cap, and that little tail swings from side to side with every step.',
    hobbies: 'Building dinosaur models, watching dinosaur films and hunting for little stones shaped like fossils.',
    dream: 'To build a mini dinosaur museum in the park and invite every child to be curator for a day.',
    quote: 'I know this dinosaur!',
    blurb: 'Knows every dinosaur in the park.',
    card: 0xd9efce,
    theme: 'dino',
    fur: 0xc67a45,
    muzzle: 0xe9b484,
    paw: 0x75412a,
    shirt: 0x69b65c,
    pants: 0x2f7c59,
    trim: 0xffc24a,
    outfit: 'ginghamOveralls',
    hat: 'cap',
    accent: 0xff9c32,
    glasses: false,
    bag: false,
    orange: false,
    swim: { suit: 0x2b9b83, trim: 0xffd447, cap: 0xffd447, goggles: 0xff8c42, dots: Polka, capDots: WhiteDots },
  },
  {
    id: 'astronaut',
    name: 'Star Astronaut',
    givenName: 'Luna',
    title: 'Astronaut',
    gender: 'Girl',
    age: 9,
    introduction:
      'A little astronaut who loves looking up at the stars, with a helmet always polished bright. Luna keeps a notebook of every star and cloud shape discovered each day.',
    hobbies: 'Stargazing, folding paper rockets and baking star-shaped cookies.',
    dream: 'To invite all her friends to a picnic on the moon, with everyone bringing their favorite snack.',
    secret: 'A favorite golden star sticker is stuck inside the helmet.',
    blurb: 'Dreams of a picnic on the moon.',
    card: 0xdce5fa,
    theme: 'astronaut',
    fur: 0xb88b67,
    muzzle: 0xe6c6a4,
    paw: 0x6f4d3a,
    shirt: 0xf4f2e7,
    pants: 0x3d5b86,
    trim: 0xffb545,
    outfit: 'bretonTrousers',
    glasses: false,
    bag: false,
    orange: false,
    swim: { suit: 0x4a8bd0, trim: 0xfff1c2, cap: 0xfff1c2, goggles: 0x4a8bd0, dots: Polka, capDots: WhiteDots },
  },
  {
    id: 'pirate',
    name: 'Coral Pirate',
    givenName: 'Coral',
    title: 'Pirate',
    gender: 'Girl',
    age: 10,
    introduction:
      'A little pirate who loves telling stories about the sea. With a red bandana tied on, Coral feels ready to sail to the edge of the sky. Most places on that treasure map actually mark something tasty.',
    hobbies: 'Folding paper boats, telling pirate stories, collecting shiny stones and going treasure hunting with friends.',
    dream: 'To become a captain who sails around the world and share every treasure found with friends.',
    quote: 'The treasure must be around here somewhere!',
    blurb: 'Sailing toward Yuzu Lagoon treasure.',
    card: 0xf7d7c3,
    theme: 'pirate',
    fur: 0xb66f46,
    muzzle: 0xe1aa7c,
    paw: 0x693a25,
    shirt: 0xc63a45,
    pants: 0x263653,
    trim: 0xf4c34f,
    outfit: 'ginghamOveralls',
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
    givenName: 'Rainbow',
    title: 'Painter',
    gender: 'Girl',
    age: 9,
    introduction:
      'A little painter who wants to draw everything, everywhere. A pink beret and round glasses are Rainbow’s signature. There are always paint spots on the apron that will not wash out; Rainbow calls them footprints left by a rainbow.',
    hobbies: 'Painting, mixing new colors, drawing funny portraits of friends and making hand-drawn postcards.',
    dream: 'To paint a huge rainbow across the sky above the park and hold a little exhibition of her own.',
    secret: 'Rainbow sticks out her tongue without noticing when painting very carefully.',
    blurb: 'Paints the park in every color.',
    card: 0xf8dde8,
    theme: 'painter',
    fur: 0xc8875b,
    muzzle: 0xf2c79e,
    paw: 0x7c4730,
    shirt: 0xfff1d0,
    pants: 0x2f7e9f,
    trim: 0xee5c78,
    outfit: 'bretonTrousers',
    hat: 'beret',
    hatColor: 0xdd4d77,
    glasses: true,
    bag: false,
    orange: false,
    swim: { suit: 0xf25379, trim: 0xfff1d0, cap: 0x2aa8b5, goggles: 0xffbd2e, dots: WhiteDots, capDots: Polka },
  },
  {
    id: 'magician',
    name: 'Sparkle Magician',
    givenName: 'Sparkle',
    title: 'Magician',
    gender: 'Boy',
    age: 10,
    introduction:
      'A slightly shy little magician who becomes very serious as soon as the pointed magic hat goes on. Sparkle loves inventing little tricks and often surprises everyone with confetti.',
    hobbies: 'Doing magic tricks, solving puzzles, folding paper and collecting sparkly stickers.',
    dream: 'To put on a big magic show at the heart of the park and make every child in the audience laugh.',
    quote: 'Don’t blink — it’s magic time!',
    blurb: 'Turns every ride into a magic trick.',
    card: 0xe6d9f5,
    theme: 'magician',
    fur: 0x9b684b,
    muzzle: 0xd5a882,
    paw: 0x5c392b,
    shirt: 0x5b3ca6,
    pants: 0x30255f,
    trim: 0xffd45c,
    outfit: 'plainDress',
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
