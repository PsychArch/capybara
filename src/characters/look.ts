import type { PlayerLook } from './playerLooks.ts'
import { tau } from '../core/math.ts'
import { dice } from '../core/random.ts'
import { GreenDots, Polka, WhiteDots } from './material.ts'
import {
  Coral,
  Cream,
  garments,
  guestColors,
  guestGarments,
  guestHats,
  type Outfit,
  skatingGear,
  swimsuit,
  Teal,
  warm,
} from './wardrobe.ts'

export type Coat = { fur: number; muzzle: number; paw: number }
/** How far the legs swing, in radians, and how fast they step. */
export type Gait = { swing: number; pace: number }

/** A complete description of one capybara. Nothing here depends on its 3D model. */
export type Look = {
  profile?: PlayerLook
  name: string
  scale: number
  breadth: number
  coat: Coat
  /** Pale brows. */
  elder: boolean
  glasses: boolean
  /** One of five resting expressions, and a time offset so that no two move in step. */
  mood: number
  phase: number
  gait: Gait
  /** Always use the most detailed model, because the camera follows this one. */
  closeUp: boolean
  /** 'park' is worn first. Outdoors, 'winter' takes its place when it snows. */
  outfits: { park: Outfit } & Partial<Record<OutfitName | 'winter', Outfit>>
}
export type OutfitName = 'park' | 'swim' | 'skate'

const coats: Coat[] = [
  { fur: 0xbd733e, muzzle: 0x88452b, paw: 0x5c3022 },
  { fur: 0xd58b4c, muzzle: 0x9e532e, paw: 0x693829 },
  { fur: 0xa55b39, muzzle: 0x783b26, paw: 0x532c24 },
  { fur: 0xe0a467, muzzle: 0xae704a, paw: 0x754027 },
  { fur: 0xcc8342, muzzle: 0x95532a, paw: 0x6a3625 },
  { fur: 0x945338, muzzle: 0x6e3b27, paw: 0x522522 },
]
const silver: Coat = { fur: 0xad8469, muzzle: 0x896047, paw: 0x644437 }
const strolling: Gait = { swing: 0.49, pace: 8.3 }

const pick = <V>(random: () => number, list: readonly V[]) => list[Math.floor(random() * list.length)]
const spirit = (random: () => number) => ({ mood: Math.floor(random() * 5), phase: random() * tau })

type Age = { scale: [number, number]; breadth: [number, number] }
const child: Age = { scale: [0.64, 0.12], breadth: [1.12, 0] },
  teen: Age = { scale: [0.8, 0.1], breadth: [0.91, 0] },
  adult: Age = { scale: [0.93, 0.14], breadth: [0.88, 0.29] }
/** The last digit of a guest's number decides their age. Guests ending in 7 are elders. */
const ages: Record<number, Age> = { 1: child, 3: teen, 4: child }

function build(random: () => number, { scale, breadth }: Age) {
  const vary = ([least, range]: [number, number]) => (range ? least + random() * range : least)
  return { scale: vary(scale), breadth: vary(breadth) }
}

/** A visitor. The same number always gives the same capybara. */
export function guestLook(seed: number): Look {
  const random = dice(seed + 93)
  const elder = seed % 10 === 7
  const size = build(random, ages[seed % 10] ?? adult)
  const coat = elder ? silver : pick(random, coats)
  const [shirt, pants, trim] = pick(random, guestColors)
  const garment = pick(random, guestGarments)
  const hat = elder ? undefined : pick(random, guestHats)
  const glasses = elder || random() < 0.09
  const backpack = random() < 0.21
  const park: Outfit = { garment, shirt, pants, trim, hat, backpack }
  return {
    name: 'guest ' + seed,
    ...size,
    coat,
    elder,
    glasses,
    ...spirit(random),
    gait: strolling,
    closeUp: false,
    outfits: { park, winter: warm(park), skate: skatingGear(shirt, pants, trim) },
  }
}

/** A member of staff, in the park's uniform. */
export function vendorLook(seed: number): Look {
  const random = dice(seed + 93)
  const [shirt, pants, trim] = guestColors[9]
  const park: Outfit = { garment: garments.bretonOveralls, shirt, pants, trim, hat: 'sunHat' }
  return {
    name: 'vendor ' + seed,
    ...build(random, adult),
    coat: pick(random, coats),
    elder: false,
    glasses: false,
    ...spirit(random),
    gait: strolling,
    closeUp: false,
    outfits: { park, winter: warm(park) },
  }
}

function playerLook(name: string, outfits: Look['outfits']): Look {
  return {
    name: 'player ' + name,
    scale: 1,
    breadth: 1,
    coat: coats[1],
    elder: false,
    glasses: false,
    ...spirit(dice(93)),
    gait: { swing: 0.68, pace: 9.8 },
    closeUp: true,
    outfits: { winter: warm(outfits.park), ...outfits },
  }
}

/** Classic looks for the film and default models. */
export const players = {
  boy: {
    label: 'Boy',
    girl: false,
    look: playerLook('boy', {
      park: {
        garment: garments.bretonOveralls,
        shirt: Cream,
        pants: Teal,
        trim: Coral,
        hat: 'boater',
        mandarin: true,
        backpack: true,
      },
      swim: {
        garment: swimsuit(Polka),
        shirt: 0x0665ea,
        pants: 0x0665ea,
        trim: 0xffda33,
        hat: 'swimCap',
        hatColor: 0xffdc19,
        hatFinish: GreenDots,
        goggles: 0x00b454,
      },
      skate: skatingGear(0x1f8f8d, 0x24406b, 0xf0512f),
    }),
  },
  girl: {
    label: 'Girl',
    girl: true,
    look: playerLook('girl', {
      park: {
        garment: garments.plainDress,
        shirt: 0x2983ec,
        pants: 0x2983ec,
        trim: 0xffffff,
        hat: 'boater',
        hatColor: 0x923ee4,
        mandarin: true,
        stockings: 0xffffff,
        shoes: 0x181624,
      },
      swim: {
        garment: swimsuit(WhiteDots),
        shirt: 0xff519c,
        pants: 0xff519c,
        trim: 0xffffff,
        hat: 'swimCap',
        hatColor: 0x1674ff,
        hatFinish: WhiteDots,
        goggles: 0xffb800,
      },
      skate: skatingGear(0xf27ba6, 0x5a3f8f, 0xffd257),
    }),
  },
} satisfies Record<string, { label: string; girl: boolean; look: Look }>
export type PlayerName = keyof typeof players

export function character(profile: PlayerLook) {
  const { fur, muzzle, paw, shirt, pants, trim, swim, gender, glasses } = profile
  const girl = gender === 'Girl'
  const look: Look = {
    ...playerLook(profile.id, {
      park: {
        garment: garments[profile.outfit],
        shirt, pants, trim,
        hat: profile.hat,
        hatColor: profile.hatColor,
        mandarin: profile.orange,
        backpack: profile.bag,
        stockings: profile.tights ? 0xffffff : undefined,
        shoes: profile.tights ? 0x181624 : undefined,
      },
      swim: {
        garment: swimsuit(swim.dots), shirt: swim.suit, pants: swim.suit, trim: swim.trim,
        hat: 'swimCap', hatColor: swim.cap, hatFinish: swim.capDots, goggles: swim.goggles,
      },
      skate: skatingGear(shirt, pants, trim),
    }),
    coat: { fur, muzzle, paw }, glasses, profile,
  }
  return { girl, look }
}
