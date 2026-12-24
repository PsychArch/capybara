import { carousel, cups, wheel } from '../attractions/places.ts'
import type { Point } from '../core/geometry.ts'
import { random } from '../core/random.ts'
import { landing, river } from '../lagoon/geography.ts'
import { counter, fountain } from '../world/places.ts'
import { beat, lagoonTune, waltz } from './music.ts'
import { bell, type Clip, noise, note } from './synth.ts'

/** A looping sound that gets louder as the player comes closer. */
export type Ambience = {
  point: Point
  /** Half as loud this far away, in meters. */
  radius: number
  volume: number
  seconds: number
  render: (track: Clip) => void
  /** Silent in winter, when the water is frozen. */
  thaws?: boolean
}

function birds(track: Clip) {
  const rnd = random(12)
  for (const t of [0.05, 4.1, 11.5]) {
    const pitch = 1540 + rnd() * 910
    for (let i = 0; i < 3; i++) {
      const at = t + i * 0.202
      note(track, at, pitch * 0.85, pitch * 1.2, 0.077, 0.24, 0.029, 0.65)
      note(track, at + 0.062, pitch * 1.2, pitch * (0.66 + rnd() * 0.4), 0.105, 0.14, 0.02, 1.5)
    }
  }
}
function chatter(track: Clip, seed: number) {
  const rnd = random(seed)
  for (let i = 0; i < 57; i++) {
    const t = rnd() * 8,
      pitch = 151 + rnd() * 209
    for (let j = 0; j < 3; j++) {
      const at = t + j * 0.163,
        hz = pitch * (0.87 + rnd() * 0.27),
        end = hz * (0.82 + rnd() * 0.35)
      note(track, at, hz, end, 0.19, 0.1, 0.047, 1.43)
      note(track, at, hz * 2, end * 2, 0.183, 0.057, 0.037, 1.66)
      note(track, at, hz * 3, end * 3, 0.14, 0.03, 0.034, 1.66)
    }
  }
  noise(track, seed, 0.185, 0.12)
}

function splashing(buf: Clip) {
  noise(buf, 2, 0.42)
  const rnd = random(9)
  for (let i = 0; i < 97; i++) {
    const hz = 450 + rnd() * 1260
    note(buf, rnd() * 6, hz, hz * 1.42, 0.071, 0.08, 0.006)
  }
}
function creaking(buf: Clip) {
  noise(buf, 24, 0.072)
  bell(buf, 2, 79, 0.46)
  bell(buf, 2.48, 76, 0.56)
  for (let i = 0; i < 21; i++) note(buf, i * 0.75, 115, 55, 0.13, 0.26, 0.006)
}
function bubbling(buf: Clip) {
  noise(buf, 38, 0.11)
  for (let i = 0; i < 6; i++) {
    note(buf, i * 1.24, 93, 82, 1.12, 0.181, 0.36)
    note(buf, 0.3 + i * 1.24, 156, 76, 0.18, 0.12, 0.01)
  }
}

/** Everything heard around the park. Add a line here to give a new place its own sound. */
export const ambience: Ambience[] = [
  { point: carousel, radius: 13, volume: 0.36, seconds: 48 * beat, render: waltz },
  { point: fountain, radius: 9, volume: 0.142, seconds: 6.2, render: splashing, thaws: true },
  { point: { x: 1, z: -16 }, radius: 21, volume: 0.12, seconds: 9.8, render: (b) => noise(b, 5, 0.14), thaws: true },
  { point: { x: -9, z: 18 }, radius: 23, volume: 0.12, seconds: 17, render: birds },
  { point: counter, radius: 17, volume: 0.089, seconds: 9.08, render: (b) => chatter(b, 81) },
  { point: { x: -10, z: 8 }, radius: 18, volume: 0.085, seconds: 9.79, render: (b) => chatter(b, 46) },
  { point: wheel, radius: 17, volume: 0.115, seconds: 16.5, render: creaking },
  { point: cups, radius: 10, volume: 0.13, seconds: 8.3, render: bubbling },
  { point: landing, radius: 9, volume: 0.18, seconds: 5, render: (b) => noise(b, 152, 0.5), thaws: true },
  { point: river, radius: 19, volume: 0.25, seconds: 16, render: lagoonTune },
]
