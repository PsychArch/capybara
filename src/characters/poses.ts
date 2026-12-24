import type * as T from 'three'
import { cos, pi, sin } from '../core/math.ts'

export const jumpDuration = 0.76
export const landingDuration = 0.17

/** Everything about this instant that a pose may use. */
export type Moment = {
  t: number
  /** Seconds since the pose began. */
  age: number
  /** This capybara's own time offset. */
  phase: number
  breath: number
  /** The walk cycle, from -1 to 1, and how far the legs swing. */
  cycle: number
  swing: number
  /** Forward tilt of the body. Arms subtract it to stay level. */
  lean: number
  /** Curled up at the top of a jump, and knees bent on landing. */
  tuck: number
  absorb: number
}
/** One arm or one leg. `f` is -1 on the left and 1 on the right, matching `i` of 0 and 1. */
export type Limb = { i: number; f: number; upper: T.Bone; lower: T.Bone; foot: T.Bone }
type LimbPose = (limb: Limb, m: Moment) => void

export type PoseStyle = {
  /** On a seat, with the hips lowered and the knees bent. */
  seated?: boolean
  gait?: 'walk' | 'run'
  /** Head tilt and body lean, in radians. */
  nod?: number
  lean?: number
  smile?: boolean
  /** A head tilt to go with a wave. */
  tilt?: number
  /** How far the eyes open. Leave out to blink. */
  eyes?: number
  /** Bring whatever is held up to the mouth. */
  eats?: boolean
  /** Nod and move the mouth. */
  talks?: boolean
  arms: LimbPose
  /** Replaces the walking or seated legs. */
  legs?: LimbPose
  /** Both paws are busy, so a held treat doesn't change the arms. */
  bothPaws?: boolean
}

const hangLoose: LimbPose = ({ f, upper, lower }, m) => {
  upper.rotation.set(-f * m.swing * m.cycle * 0.78 - 0.07, 0, f * (0.088 + m.breath * 0.028), 'ZXY')
  lower.rotation.set(-0.07, 0, 0)
}
const pumping: LimbPose = (limb, m) => {
  hangLoose(limb, m)
  limb.lower.rotation.x = -0.85
}
const inLap: LimbPose = ({ f, upper, lower }) => {
  upper.rotation.set(-0.96, 0, f * 0.29, 'ZXY')
  lower.rotation.set(-0.34, 0, 0)
}
const raised: LimbPose = ({ f, upper, lower }, { t, phase }) => {
  upper.rotation.set(-0.31, 0, f * (2.16 + 0.082 * sin(6 * t)), 'ZXY')
  lower.rotation.set(-0.21, 0, f * (0.26 + 0.47 * sin(10 * t + phase)))
}
const explaining: LimbPose = ({ f, upper, lower }, { t, phase, breath }) => {
  const gesture = 0.55 + 0.33 * sin(5 * t + phase + f)
  upper.rotation.set(-0.07 - gesture, 0, f * (0.088 + breath * 0.028), 'ZXY')
  lower.rotation.set(-0.07 - gesture * 0.48, 0, 0)
}
const airborne: LimbPose = ({ f, upper, lower }, { tuck, absorb }) => {
  upper.rotation.set(-0.07 - 0.39 * tuck - 0.71 * absorb, 0, f * (0.09 + 1.65 * tuck + 0.51 * absorb), 'ZXY')
  lower.rotation.set(-0.07 - 0.32 * tuck, 0, f * 0.4 * tuck)
}
/** Wave the right paw and leave the other as it was. */
const waving =
  (other: LimbPose): LimbPose =>
  (limb, m) =>
    (limb.i === 1 ? raised : other)(limb, m)

const stroke = (i: number, m: Moment) => m.t * 6 + m.phase + i * pi
const paddling =
  (spread: (angle: number) => number): LimbPose =>
  ({ i, f, upper, lower }, m) => {
    const angle = stroke(i, m)
    upper.rotation.set(-1.25 + 0.75 * sin(angle), 0, f * spread(angle), 'ZXY')
    lower.rotation.set(-0.45 + 0.36 * cos(angle), 0, 0)
  }
const kicking: LimbPose = ({ i, upper, lower }, m) => {
  const angle = stroke(i, m)
  upper.rotation.x = 0.32 + 0.38 * sin(angle)
  lower.rotation.x = 0.39 + 0.3 * cos(angle)
}
/** One long stride after the other, pushing out to the side. */
const stride = (i: number, m: Moment) => sin(m.t * 5.2 + m.phase + i * pi)
const outstretched: LimbPose = ({ f, upper, lower }, { t, phase }) => {
  upper.rotation.set(-0.12, 0, f * (1.08 + 0.06 * sin(2 * t + phase)), 'ZXY')
  lower.rotation.set(-0.2, 0, f * 0.14)
}
/** Knees softly bent, with the blades flat on the ice. */
const onEdge: LimbPose = ({ f, upper, lower, foot }, { lean }) => {
  const thigh = -0.34 + f * 0.13
  upper.rotation.x = thigh - lean
  lower.rotation.x = 0.4
  foot.rotation.x = -thigh - 0.4
}
const reach = (f: number, m: Moment) => f * sin(m.age * 12.57)

/** Every pose. A new one needs an entry here, and nothing else in the animation. */
const styles = {
  idle: { arms: hangLoose },
  walk: { gait: 'walk', arms: hangLoose },
  run: { gait: 'run', lean: 0.17, nod: -0.055, arms: pumping },
  jump: { arms: airborne },
  land: { arms: airborne },
  wave: { smile: true, tilt: 0.084, arms: waving(hangLoose) },
  eat: { eats: true, arms: hangLoose },
  talk: { talks: true, arms: explaining },
  sit: { seated: true, arms: inLap },
  sitWave: { seated: true, smile: true, tilt: 0.084, arms: waving(inLap) },
  sitEat: { seated: true, eats: true, arms: inLap },
  sleep: { seated: true, nod: 0.21, eyes: 0.035, arms: inLap },
  joy: { seated: true, smile: true, nod: -0.23, eyes: 0.18, arms: raised },
  swim: {
    lean: 0.51,
    nod: -0.48,
    bothPaws: true,
    legs: kicking,
    arms: paddling((angle) => 0.64 + 0.45 * cos(angle)),
  },
  splash: { lean: 0.51, nod: -0.48, bothPaws: true, legs: kicking, arms: paddling(() => 1.72) },
  skate: {
    lean: 0.2,
    nod: -0.15,
    legs({ i, f, upper, lower, foot }, m) {
      const push = Math.max(0, stride(i, m))
      const thigh = -0.3 + 0.62 * push
      upper.rotation.x = thigh - m.lean
      upper.rotation.z = f * 0.42 * push
      lower.rotation.x = 0.38 - 0.1 * push
      foot.rotation.x = -thigh - lower.rotation.x + 0.2 * push
    },
    arms({ i, f, upper, lower }, m) {
      upper.rotation.set(-0.2 - 0.62 * stride(i, m), 0, f * (0.3 + 0.12 * m.breath), 'ZXY')
      lower.rotation.set(-0.5, 0, 0)
    },
  },
  glide: { lean: 0.11, nod: -0.08, smile: true, legs: onEdge, arms: outstretched },
  // A turn in the air, with the arms high.
  twirl: { smile: true, nod: -0.12, arms: raised },
  // In ordinary shoes on the ice.
  wobble: { gait: 'walk', lean: 0.05, tilt: 0.05, arms: outstretched },
  climb: {
    bothPaws: true,
    legs({ f, upper, lower, foot }, m) {
      upper.rotation.x = -0.81 + 0.69 * reach(f, m)
      lower.rotation.x = 0.9 - 0.62 * reach(f, m)
      foot.rotation.x = 0.12
    },
    arms({ f, upper, lower }, m) {
      upper.rotation.set(-1.84 - 0.63 * reach(f, m), 0, f * 0.18)
      lower.rotation.set(-0.45, 0, 0)
    },
  },
  hang: {
    smile: true,
    bothPaws: true,
    legs({ f, upper, lower, foot }, { t }) {
      upper.rotation.x = -0.31 + f * 0.18 * sin(4 * t)
      lower.rotation.x = 0.67
      foot.rotation.x = 0.12
    },
    arms({ f, upper, lower }) {
      // Reach around the wide cheeks to grasp the two sides of the bar.
      upper.rotation.set(-0.51, 0, f * 2.11, 'ZXY')
      lower.rotation.set(-0.14, 0, f * 0.06)
    },
  },
} satisfies Record<string, PoseStyle>

export type Pose = keyof typeof styles
export const poses: Record<Pose, PoseStyle> = styles
