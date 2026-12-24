import * as T from 'three'
import { cos, pi, sin } from '../core/math.ts'
import type { HeldTreat } from './held.ts'
import type { Look } from './look.ts'
import { jumpDuration, landingDuration, type Limb, type Moment, type Pose, poses, type PoseStyle } from './poses.ts'
import {
  Ankle,
  Arm,
  Body,
  Ear,
  Elbow,
  Head,
  hipHeight,
  Jaw,
  Knee,
  Leg,
  Lids,
  shinLength,
  thighLength,
} from './skeleton.ts'

/** Longer than this without an update, and the last pose is too old to blend from. */
const staleAfter = 0.18

/** Turns poses into joint rotations, with breathing, blinking and blends in between. */
export class Animator {
  private readonly bones: T.Bone[]
  private readonly look: Look
  private readonly held: HeldTreat
  private readonly limbs: { arm: Limb; leg: Limb }[]
  private last = -Infinity
  private step: number
  private pose: Pose = 'idle'
  private began = 0
  private carried = false
  private readonly blend = {
    start: -Infinity,
    rotations: [] as T.Quaternion[],
    y: 0,
    z: 0,
    standingUp: false,
  }

  constructor(bones: T.Bone[], look: Look, held: HeldTreat) {
    this.bones = bones
    this.look = look
    this.held = held
    this.step = look.phase
    this.blend.rotations = bones.map(() => new T.Quaternion())
    this.limbs = [0, 1].map((i) => {
      const f = i * 2 - 1
      const foot = bones[Ankle + i]
      return {
        arm: { i, f, upper: bones[Arm + i], lower: bones[Elbow + i], foot },
        leg: { i, f, upper: bones[Leg + i], lower: bones[Knee + i], foot },
      }
    })
  }

  /** Forget the timing, so that the next update always runs and starts afresh. */
  restart() {
    this.last = -Infinity
  }

  /** Move to time t. Returns false if a distant capybara can wait for a later frame. */
  update(t: number, dt: number, pose: Pose, distance: number) {
    const holding = !!this.held.item
    const fresh = pose !== this.pose || holding !== this.carried
    const interval = distance > 23 ? 0.12 : 0.055
    if (!fresh && t >= this.last && distance > 10 && t - this.last < interval) return false
    if (fresh) this.change(t, pose, holding, distance)
    else if (Number.isFinite(this.last)) dt = Math.max(0, t - this.last)
    this.last = t

    const style = poses[pose]
    const m = this.moment(t, dt, pose, style)
    // Raise the treat to the mouth and lower it again once a second.
    const sip = style.eats ? 0.5 - 0.5 * cos(m.age * pi * 2) : 0
    const bend = 0.83 * m.absorb
    const shin = m.absorb ? Math.asin((thighLength / shinLength) * sin(bend)) : 0
    this.moveBody(m, style, bend, shin)
    this.moveHead(m, style, sip)
    for (const { arm, leg } of this.limbs) {
      this.bones[Ear + arm.i].rotation.z = this.earFlick(m, arm)
      if (style.seated) this.sit(m, leg)
      else this.stand(m, leg, bend, shin)
      style.legs?.(leg, m)
      if (arm.i === 0 && holding && !style.bothPaws) this.held.raise(arm, m, sip)
      else style.arms(arm, m)
    }
    this.blendIn(t, pose)
    this.held.follow(this.bones, sip)
    return true
  }

  private change(t: number, pose: Pose, holding: boolean, distance: number) {
    const { bones, blend } = this
    if (pose !== this.pose) this.began = t
    if (t - this.last < staleAfter && distance < 14) {
      blend.start = t
      blend.standingUp = !!poses[this.pose].seated && !poses[pose].seated
      blend.y = bones[Body].position.y
      blend.z = bones[Body].position.z
      bones.forEach((bone, i) => blend.rotations[i].copy(bone.quaternion))
    }
    this.pose = pose
    this.carried = holding
  }

  private moment(t: number, dt: number, pose: Pose, { gait, lean = 0 }: PoseStyle): Moment {
    const { phase, scale } = this.look
    const running = gait === 'run'
    if (gait) this.step += (dt * (running ? 14.5 : this.look.gait.pace)) / scale
    const age = t - this.began
    // Root motion supplies the ballistic arc. Tuck at the apex, then extend
    // both feet before contact and compress the knees on the ground.
    const tuck = pose === 'jump' ? sin(pi * Math.min(1, age / jumpDuration)) : 0
    const contact = pose === 'land' ? Math.min(1, age / landingDuration) : 0
    const absorb = sin(pi * (contact < 0.4 ? contact / 0.8 : 0.5 + (contact - 0.4) / 1.2))
    return {
      t,
      age,
      phase,
      breath: sin(t * 2.45 + phase),
      cycle: sin(this.step),
      swing: gait ? (running ? 0.91 : this.look.gait.swing) : 0,
      lean: lean + 0.15 * tuck + 0.23 * absorb,
      tuck,
      absorb,
    }
  }

  private moveBody(m: Moment, { seated, gait }: PoseStyle, bend: number, shin: number) {
    const body = this.bones[Body]
    // Lower the hips with the planted leg's arc. At running speed the
    // character bounds briefly between alternating footfalls.
    const stride = gait
      ? (thighLength + shinLength) * (cos(m.swing * m.cycle) - 1) + (gait === 'run' ? 0.045 * m.cycle ** 4 : 0)
      : 0.004 * m.breath
    const lift = stride + thighLength * (cos(bend) - 1) + shinLength * (cos(shin) - 1)
    // Lean about the hip joint so that pitching the torso doesn't slide the shoes.
    body.position.y = seated ? -0.311 : lift + hipHeight * (1 - cos(m.lean))
    body.position.z = -hipHeight * sin(m.lean)
    body.rotation.x = m.lean
    body.rotation.z = gait ? m.cycle * 0.043 : 0.017 * sin(m.t * 1.65 + m.phase) + 0.062 * m.tuck
    body.rotation.y = m.swing * m.cycle * 0.134
  }

  private moveHead(m: Moment, style: PoseStyle, sip: number) {
    const { t, phase, tuck } = m
    const { mood } = this.look
    const head = this.bones[Head]
    const flight = Math.min(1, m.age / jumpDuration)
    head.rotation.y =
      (style.gait ? 0.036 : 0.16) * sin(t * 0.98 + phase) * (1 - sip) - this.bones[Body].rotation.y * 0.86 - sip * 0.18
    head.rotation.x =
      (style.nod ?? 0) +
      m.breath * 0.031 +
      (style.talks ? 0.078 * sin(t * 8) : 0) +
      sip * 0.085 -
      0.31 * tuck * (1 - flight)
    head.rotation.z = 0.036 * sin(t * 1.21 + phase) + (style.tilt ?? 0)
    // Blink at varied intervals, keep tiny curved black eyelids visible.
    const blink = ((t + phase) * (0.31 + mood * 0.024)) % 1
    this.bones[Lids].scale.y = style.eyes ?? Math.min(1 - 0.83 * m.absorb, 0.099 + Math.abs(blink - 0.5) * 38)
    const mouth = this.mouth(t, style)
    this.bones[Jaw].scale.y = mouth + tuck * (1 - mouth)
  }

  private mouth(t: number, { talks, smile, eats }: PoseStyle) {
    if (talks) return 0.48 + 0.4 * sin(t * 16)
    if (smile) return 0.9
    if (eats) return 0.46 + 0.42 * sin(t * 19)
    return this.look.mood === 4 ? 0.34 : 0.05
  }

  private earFlick({ t, phase, breath, cycle }: Moment, { i, f }: Limb) {
    const flick = sin(1.78 * t + phase + i * 0.49)
    return f * (0.069 * breath + 0.29 * Math.pow(Math.max(0, flick), 32)) + 0.023 * cycle
  }

  private sit(m: Moment, { f, upper, lower, foot }: Limb) {
    upper.rotation.z = 0
    upper.rotation.x = -1.42 + f * 0.079 * sin(m.t * 4 + m.phase) - m.lean
    lower.rotation.x = 0.22
    foot.rotation.x = 0.09
  }

  private stand(m: Moment, { f, upper, lower, foot }: Limb, bend: number, shin: number) {
    const { tuck } = m
    const passing = Math.max(0, -f * cos(this.step)) * m.swing
    const thigh = f * m.swing * m.cycle - 0.7 * passing - (0.61 + 0.54 * f) * tuck - bend
    const knee = 1.52 * passing + 1.39 * tuck + bend + shin
    upper.rotation.z = 0
    upper.rotation.x = thigh - m.lean
    lower.rotation.x = knee
    foot.rotation.x = -thigh - knee + 0.13 * passing + (0.51 - f * 0.24) * tuck
  }

  private blendIn(t: number, pose: Pose) {
    const { bones, blend } = this
    const elapsed = t - blend.start
    const duration = pose === 'land' ? 0.035 : pose === 'jump' ? 0.085 : 0.19
    if (elapsed < 0 || elapsed >= duration) return
    const amount = 0.5 + 0.5 * cos((pi * elapsed) / duration)
    // The anchor switches immediately from seat to ground when standing.
    // Keep the planted lower body and blend only the upper body gestures.
    const count = blend.standingUp ? Leg : bones.length
    for (let i = 0; i < count; i++) bones[i].quaternion.slerp(blend.rotations[i], amount)
    if (blend.standingUp) return
    const { position } = bones[Body]
    position.y += (blend.y - position.y) * amount
    position.z += (blend.z - position.z) * amount
  }
}
