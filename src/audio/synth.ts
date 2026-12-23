import { random } from '../core/random.ts'

export type Clip = ReturnType<AudioBuffer['getChannelData']>
/** Samples per second. */
export const sr = 16000
const wave = Float32Array.from({ length: 8192 }, (_, i) => Math.sin((i * 2 * Math.PI) / 8192))
export const frequency = (key: number) => 440 * Math.pow(2, (key - 69) / 12)

export function note(
  track: Clip,
  t: number,
  hz: number,
  end: number,
  duration: number,
  amp: number,
  attack = 0.015,
  decay = 3,
) {
  const start = Math.round(t * sr),
    count = Math.round(duration * sr),
    onset = attack * sr
  const envelope = Math.exp(-decay / count)
  let a = amp,
    phase = 0
  for (let i = 0; i < count && i + start < track.length; ++i) {
    const k = i / count
    phase += (wave.length / sr) * (hz + (end - hz) * k)
    track[i + start] += wave[phase & 8191] * a * Math.min(1, i / onset, (1 - k) * 8)
    a *= envelope
  }
}

export function bell(track: Clip, t: number, key: number, amp: number) {
  const hz = frequency(key)
  note(track, t, hz, hz, 1.25, amp, 0.004, 5)
  note(track, t, hz * 2.012, hz * 2.012, 0.66, amp * 0.33, 0.004, 6)
  note(track, t, hz * 3.82, hz * 3.82, 0.32, amp * 0.09, 0.002, 5)
}

export function noise(track: Clip, seed: number, speed: number, level = 1) {
  const rnd = random(seed)
  let n = 0,
    low = 0
  for (let i = 0; i < track.length; i++) {
    n += speed * (rnd() * 2 - 1 - n)
    low += (n - low) * 0.024
    track[i] +=
      (n - low) * (0.75 + 0.21 * wave[(i * 0.25) & 8191]) * level * Math.min(1, i / 1800, (track.length - i) / 1800)
  }
}
