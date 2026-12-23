import { bell, type Clip, frequency, note } from './synth.ts'

/** Seconds per beat of the carousel's waltz. */
export const beat = 60 / 118
/** The carousel's waltz, 48 beats long. */
export function waltz(track: Clip) {
  // One row per bar. Bass, inner voices, then six eighth-note slots.
  const music = [
    [48, 64, 67, 76, 0, 79, 0, 81, 79],
    [43, 62, 65, 74, 0, 0, 0, 76, 77],
    [45, 60, 64, 76, 0, 72, 0, 69, 72],
    [40, 59, 62, 71, 0, 0, 0, 0, 0],
    [41, 60, 64, 69, 0, 72, 0, 76, 72],
    [48, 64, 67, 67, 0, 0, 0, 67, 69],
    [38, 60, 65, 72, 0, 74, 0, 76, 77],
    [43, 59, 62, 74, 0, 0, 0, 0, 0],
    [48, 64, 67, 76, 0, 79, 0, 81, 79],
    [43, 62, 65, 74, 0, 77, 0, 79, 77],
    [45, 60, 64, 76, 0, 72, 0, 69, 72],
    [40, 59, 62, 71, 0, 0, 0, 0, 0],
    [41, 60, 64, 69, 0, 72, 0, 76, 72],
    [43, 59, 65, 74, 0, 71, 0, 67, 71],
    [48, 64, 67, 72, 0, 0, 0, 0, 0],
    [48, 64, 67, 0, 0, 0, 0, 0, 0],
  ]
  music.forEach(([bass, chord1, chord2, ...melody], bar) => {
    const t = bar * beat * 3
    note(track, t, frequency(bass), frequency(bass), 0.64, 0.28, 0.02)
    for (const pitch of [chord1, chord2])
      for (const offset of [1, 2]) {
        const f = frequency(pitch)
        note(track, t + beat * offset, f, f, 0.4, 0.106, 0.027)
        note(track, t + beat * offset, f * 2.003, f * 2.003, 0.3, 0.026)
      }
    melody.forEach((key, j) => {
      if (!key) return
      const at = t + (j * beat) / 2,
        f = frequency(key)
      const length = melody[j + 1] ? 0.31 : 0.58
      note(track, at, f, f, length, 0.22, 0.025, 2.3)
      note(track, at, f * 0.995, f * 1.002, length, 0.072, 0.017)
      note(track, at, f * 2, f * 2, length * 0.86, 0.042, 0.017)
      note(track, at + 0.17, f, f, length, 0.031, 0.02)
      if (j === 0) bell(track, at, key + 12, 0.078)
    })
  })
}

/**
 * A quick march for the flying trapeze. Alternating bass and offbeat
 * chords sit underneath a climbing glockenspiel melody.
 */
export function march(b: Clip) {
  const melody = [
    72, 76, 79, 84, 81, 79, 76, 79, 74, 77, 81, 86, 84, 81, 77, 74, 76, 79, 83, 88, 86, 83, 79, 76, 77, 81, 79, 74, 72,
    79, 76, 67,
  ]
  melody.forEach((key, i) => {
    const t = i * 0.2
    const bass = frequency(i >= 26 ? 43 : [48, 50, 52, 53][Math.floor(i / 8)])
    bell(b, t, key, i % 4 ? 0.13 : 0.2)
    if (i % 2) {
      for (const ratio of [3, 4]) note(b, t, bass * ratio, bass * ratio, 0.17, 0.095)
    } else {
      note(b, t, bass, bass, 0.35, 0.25)
      note(b, t, 145, 46, 0.13, 0.15, 0.003)
    }
  })
}

/** The lagoon's tune, over a slow walking bass. */
export function lagoonTune(b: Clip) {
  const melody = [76, 79, 81, 84, 83, 79, 76, 72, 74, 76, 79, 81, 79, 76, 74, 67]
  for (let i = 0; i < 32; i++) {
    const t = i * 0.5
    const base = frequency([48, 45, 50, 43][Math.floor(i / 4) % 4])
    note(b, t, base, base, 0.42, 0.28)
    if (i % 4 !== 3) bell(b, t + (i % 2 ? 0.16 : 0), melody[i % 16], 0.28)
    note(b, t + 0.25, base * 3, base * 3, 0.16, 0.136)
  }
}

/**
 * Sing through the same master gain as the park. Approximate the vowels
 * of "Happy birthday to you" with two resonances per syllable.
 */
export function birthdaySong(b: Clip) {
  const vowels = [
    [760, 1680],
    [310, 2320],
    [490, 1360],
    [520, 1980],
    [350, 910],
    [320, 860],
  ]
  let at = 0
  for (const line of [
    [60, 60, 62, 60, 65, 64],
    [60, 60, 62, 60, 67, 65],
    [60, 60, 72, 69, 65, 64, 62],
    [70, 70, 69, 65, 67, 65],
  ]) {
    line.forEach((key, i) => {
      const length = i < 2 ? 0.15 : i === 5 && line.length === 6 ? 0.6 : 0.3
      const [low, high] = line.length === 7 && i >= 4 ? [[410, 2120], vowels[0], vowels[1]][i - 4] : vowels[i]
      for (let h = 1; h <= 10; h++) {
        const f = frequency(key) * h
        const resonance = (center: number) => Math.exp(-(((f - center) / 210) ** 2))
        const amp = 0.15 / h + 0.16 * resonance(low) + 0.066 * resonance(high)
        note(b, at, f * 0.98, f, length, amp, 0.027, 0.68)
      }
      at += length
    })
  }
}
