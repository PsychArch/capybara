import { birthdaySong } from './music.ts'
import { bell, type Clip, noise, note } from './synth.ts'

type Sound = { seconds: number; render: (track: Clip) => void }

/** Short sounds, played by name. */
const sounds = {
  knock: {
    seconds: 0.5,
    render: (b) => {
      for (const start of [0, 0.18]) note(b, start, 410, 156, 0.16, 0.33, 0.002)
    },
  },
  bell: {
    seconds: 1.8,
    render: (b) => {
      bell(b, 0, 88, 0.48)
      bell(b, 0.34, 91, 0.39)
    },
  },
  tick: { seconds: 0.18, render: (b) => note(b, 0, 610, 610, 0.17, 0.22) },
  bump: {
    seconds: 0.36,
    render: (b) => {
      note(b, 0, 172, 51, 0.17, 0.36, 0.004)
      note(b, 0.043, 246, 650, 0.29, 0.18, 0.01)
    },
  },
  pop: {
    seconds: 0.076,
    render: (b) => {
      note(b, 0, 360, 1060, 0.062, 0.24, 0.001, 5)
      note(b, 0, 1760, 580, 0.024, 0.11, 0.001, 6)
    },
  },
  splash: {
    seconds: 0.69,
    render: (b) => {
      noise(b, 913, 0.62, 0.48)
      for (let i = 0; i < 9; i++) note(b, i * 0.051, 180 + 40 * i, 620 + 40 * i, 0.112, 0.105)
    },
  },
  jump: {
    seconds: 0.39,
    render: (b) => {
      note(b, 0.01, 220, 586, 0.26, 0.162, 0.04, 1.97)
      note(b, 0.03, 440, 1172, 0.28, 0.061, 0.03, 3.7)
    },
  },
  land: {
    seconds: 0.23,
    render: (b) => {
      noise(b, 63, 0.3, 0.34)
      note(b, 0, 114, 30, 0.2, 0.24, 0.005, 4)
    },
  },
  sit: { seconds: 0.32, render: (b) => note(b, 0, 211, 96, 0.245, 0.116, 0.026, 4) },
  step: {
    seconds: 0.15,
    render: (b) => {
      note(b, 0, 140, 51, 0.12, 0.23, 0.003, 5)
      noise(b, 61, 0.32, 0.31)
    },
  },
  skate: {
    seconds: 0.42,
    render: (b) => {
      noise(b, 271, 0.4, 0.17)
      note(b, 0, 1900, 2700, 0.3, 0.02, 0.08, 1.4)
    },
  },
  eat: {
    seconds: 0.61,
    render: (b) => {
      for (let i = 0; i < 3; i++) note(b, 0.13 * i, 520 + i * 61, 160, 0.09, 0.21, 0.004)
      noise(b, 88, 0.67, 0.063)
    },
  },
  wave: {
    seconds: 0.61,
    render: (b) => {
      note(b, 0.01, 431, 689, 0.18, 0.168, 0.035, 1.52)
      note(b, 0.183, 668, 542, 0.24, 0.174, 0.028, 2)
    },
  },
  treat: { seconds: 1.6, render: (b) => [76, 79, 84].forEach((key, i) => bell(b, 0.118 * i, key, 0.225)) },
  board: {
    seconds: 1.51,
    render: (b) => {
      note(b, 0, 143, 77, 0.13, 0.28, 0.005)
      bell(b, 0.14, 79, 0.229)
    },
  },
  leave: { seconds: 1.44, render: (b) => bell(b, 0, 72, 0.217) },
  birthday: { seconds: 7.3, render: birthdaySong },
} satisfies Record<string, Sound>
export type Effect = keyof typeof sounds
export const effects: Record<Effect, Sound> = sounds

/** Wheels on track joints, looped at the speed of the ride. */
export function rolling(buf: Clip) {
  noise(buf, 789, 0.17, 0.47)
  for (let i = 0; i < 18; i++) {
    note(buf, i / 9, 112, 51, 0.078, 0.18, 0.003, 4)
    note(buf, i / 9 + 0.031, 180, 62, 0.051, 0.096, 0.003, 4)
  }
}
