import { type FilmId, films } from '../cinema/screenings.ts'
import { random } from '../core/random.ts'
import { bell, type Clip, frequency, noise, note } from './synth.ts'

// Music and room effects share the film clock, including after pauses.
export function filmScore(b: Clip, id: FilmId) {
  const duration = films[id].duration
  const transpose = { air: 0, sea: -5, dino: -2, candy: 5 }[id]
  if (id === 'air') {
    noise(b, 339, 0.105, 0.42)
    note(b, 4, 57, 140, 5, 0.14, 1, 0.6)
  } else if (id === 'sea') {
    const rnd = random(928)
    for (let i = 0; i < 165; i++) {
      const hz = 260 + rnd() * 640
      note(b, 3 + rnd() * 32, hz, hz * 1.97, 0.113, 0.079, 0.038, 2.53)
    }
    for (const [i, hz] of [196, 294, 247, 392].entries()) {
      const t = 17 + i * 1.12
      note(b, t, hz * 0.68, hz, 1.24, 0.34, 0.29, 0.91)
      note(b, t, hz * 1.36, hz * 2, 1.24, 0.13, 0.28, 1.1)
    }
  } else if (id === 'dino') {
    note(b, 4, 120, 1130, 3.6, 0.19, 0.54)
    for (let t = 13; t < 17; t += 0.42) note(b, t, 139, 32, 0.54, 0.39, 0.039, 4)
  } else {
    for (const t of [8, 26, 36]) for (let j = 0; j < 9; j++) bell(b, t + j * 0.14, 72 + j * 2, 0.11)
  }
  for (const t of [0.14, 3.75, duration - 2.5])
    for (const [j, n] of [0, 7, 12, 16, 19].entries()) bell(b, t + j * 0.105, 62 + transpose + n, 0.145)
  const chords = [
    [50, 57, 62, 66, 69],
    [47, 54, 59, 62, 66],
    [43, 50, 55, 59, 62],
    [45, 52, 57, 61, 64],
  ]
  for (let i = 0; i < (duration - 6) / 2; i++) {
    const t = 3.68 + i * 2
    const chord = chords[t >= duration - 5 ? 0 : i % 4].map((n) => n + transpose)
    for (const [j, n] of chord.entries()) {
      const f = frequency(n)
      note(b, t, f, f * 1.001, 2.4, 0.077, 0.26, 1.48)
      note(b, t, f * 0.997, f, 2.1, 0.036, 0.35, 1.72)
      if (j > 0) bell(b, t + j * 0.31, n + 12, 0.061)
    }
    for (let n = 0; n < 4; n++) {
      const f = frequency(chord[[2, 3, 4, 3][n]] + (id === 'sea' ? 0 : 12))
      note(b, t + n * 0.5, f * 0.987, f, 0.54, 0.092, 0.067, 1.92)
    }
  }
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i])
}
