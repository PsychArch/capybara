import * as T from 'three'
import type { Pose } from '../../characters/poses.ts'
import { distance, type Point } from '../../core/geometry.ts'
import { cos, pi, sin, smooth } from '../../core/math.ts'
import { entryRadius, flying, practice } from '../places.ts'

export const overhead = 2.08
export const grip = { height: 1.07, reach: 0.23 }
export const high = { x: practice.x + 16, y: 12.6, z: practice.z + 7, length: 9 }
export const low = { x: practice.x, y: 4.6, z: practice.z + 6, length: 2.18 }
export const elevatorName = 'Cloud Elevator'
const liftZ = practice.z + 2.7
const amplitude = 1.2,
  omega = 0.98
export const launchHeight = high.y - overhead - high.length * cos(amplitude)
const launchX = high.x - high.length * sin(amplitude)

// Release on the third pass. The platform sits where the tangent velocity
// and gravity carry the performer, so there's no snap to a landing target.
const release = 0.26
const swingTime = (2 * pi + Math.acos(-release / amplitude)) / omega
const speed = high.length * omega * Math.sqrt(amplitude ** 2 - release ** 2)
const vx = speed * cos(release),
  vy = speed * sin(release)
const x0 = high.x + high.length * sin(release)
const y0 = high.y - high.length * cos(release) - overhead
const gravity = 9.81
const height = 0.68
const flightTime = (vy + Math.sqrt(vy ** 2 + 2 * gravity * (y0 - height))) / gravity
export const podium = { x: x0 + vx * flightTime, y: height, z: high.z }
export const liftX = podium.x + 3.1

const stages = {
  idle: Infinity,
  approach: 1.35,
  climb: 4,
  launch: 1,
  swing: swingTime,
  flight: flightTime,
  seated: Infinity,
  down: 0.74,
  waiting: Infinity,
  board: 1,
  elevator: 6,
  leave: 0.84,
  practice: 5.8,
  dismount: 1.35,
}
type Stage = keyof typeof stages
const next: Partial<Record<Stage, Stage>> = {
  climb: 'launch',
  launch: 'swing',
  swing: 'flight',
  flight: 'seated',
  down: 'waiting',
  board: 'elevator',
  elevator: 'leave',
  leave: 'idle',
  practice: 'dismount',
  dismount: 'idle',
}

export function practiceAt(p: Point) {
  return distance(p, practice) < entryRadius
}

export class TrapezeRun {
  stage: Stage = 'idle'
  private elapsed = 0
  practicing = false
  readonly mount = new T.Object3D()
  readonly cabin = new T.Vector3(liftX, 0, liftZ)
  private start = new T.Vector3()
  private swingClock = 0
  private returnTime = 0
  private waveTime = 0
  pose: Pose = 'idle'
  get waving() {
    return this.stage === 'seated' && this.waveTime > 0
  }
  get angle() {
    return -amplitude * cos(omega * this.swingClock)
  }
  get practiceAngle() {
    if (this.stage !== 'practice') return 0
    const u = this.elapsed / stages.practice
    return 0.78 * sin(4 * pi * u) * smooth(6 * u) * smooth(6 * (1 - u))
  }
  get music() {
    return this.stage === 'swing' || this.stage === 'flight'
  }
  private get progress() {
    return this.elapsed / stages[this.stage]
  }
  arrive(p: T.Vector3) {
    if (this.stage !== 'idle') return
    this.practicing = practiceAt(p)
    this.start.copy(p)
    this.mount.position.copy(p)
    this.stage = 'approach'
    this.elapsed = 0
    this.swingClock = 0
  }
  wave() {
    if (this.stage === 'seated') this.waveTime = 1.68
  }
  interact() {
    if (this.stage === 'seated') this.stage = 'down'
    else if (this.stage === 'waiting') this.stage = 'board'
    else return
    this.elapsed = 0
  }
  reset() {
    if (this.stage === 'elevator' || this.stage === 'leave') this.moveCabin(0)
    this.stage = 'idle'
    this.elapsed = this.swingClock = this.waveTime = 0
    this.practicing = false
  }
  step(dt: number) {
    this.waveTime = Math.max(0, this.waveTime - dt)
    if (this.returnTime > 0) {
      this.returnTime = Math.max(0, this.returnTime - dt)
      this.moveCabin(this.returnTime / 4)
    }
    if (this.stage === 'idle') return
    this.elapsed += dt
    while (this.elapsed >= stages[this.stage]) {
      this.elapsed -= stages[this.stage]
      this.stage = this.stage === 'approach' ? (this.practicing ? 'practice' : 'climb') : next[this.stage]!
      if (this.stage === 'idle') {
        if (!this.practicing) this.returnTime = 4
        this.mount.position.set(practice.x, 0, practice.z)
        return
      }
    }
    if (this.stage === 'swing') this.swingClock = this.elapsed
    else if (this.stage === 'flight') this.swingClock = swingTime + this.elapsed
    else if (this.swingClock > 0) this.swingClock = Math.min((4 * pi) / omega, this.swingClock + dt)
    this.pose = this.position()
  }
  private moveCabin(u: number) {
    this.cabin.set(
      liftX + (practice.x - liftX) * smooth((u - 0.18) / 0.64),
      5.2 * smooth(u * 4) * smooth((1 - u) * 4),
      liftZ,
    )
  }
  private position(): Pose {
    const p = this.mount.position
    const u = this.progress,
      s = smooth(u)
    const yaw = (a: number) => this.mount.rotation.set(0, a, 0)
    const ladderZ = high.z - 2.05
    const downX = podium.x + 1.4,
      downZ = podium.z - 2.5
    yaw(pi)
    switch (this.stage) {
      case 'approach':
      case 'dismount': {
        const back = this.stage === 'dismount'
        const target = this.practicing ? low : { x: flying.x, z: ladderZ }
        const from = back ? practice : this.start
        const f = back ? 1 - s : s
        p.set(
          from.x + (target.x - from.x) * f,
          this.practicing ? (low.y - low.length - overhead) * smooth((f - 0.71) / 0.29) : 0,
          from.z + (target.z - from.z) * f,
        )
        const heading = Math.atan2(target.x - from.x, target.z - from.z)
        yaw(back ? (pi / 2) * (1 + smooth(u * 4)) : heading + ((this.practicing ? pi / 2 : 0) - heading) * s)
        return this.practicing && f > 0.91 ? 'hang' : 'walk'
      }
      case 'practice':
      case 'swing': {
        const rig = this.practicing ? low : high
        const a = this.practicing ? this.practiceAngle : this.angle
        // Pivot the body around the paws. Straighten at launch and before
        // release so the tangent of the swing matches the free flight.
        const tilt = -0.56 * a * smooth(this.elapsed) * smooth((stages[this.stage] - this.elapsed) * 2)
        this.mount.rotation.set(tilt, pi / 2, 0, 'YXZ')
        p.set(rig.x + rig.length * sin(a) + grip.reach, rig.y - rig.length * cos(a) - overhead + grip.height, rig.z)
        this.mount.translateY(-grip.height)
        this.mount.translateZ(-grip.reach)
        return 'hang'
      }
      case 'climb':
        p.set(flying.x, launchHeight * u, ladderZ)
        yaw(0)
        return 'climb'
      case 'launch':
        p.set(flying.x + (launchX - flying.x) * s, launchHeight + 0.32 * sin(pi * u), ladderZ + 2.05 * s)
        yaw((pi / 2) * s)
        return u > 0.68 ? 'hang' : 'walk'
      case 'flight': {
        const t = this.elapsed
        p.set(x0 + vx * t, y0 + vy * t - (gravity * t * t) / 2, high.z)
        yaw((pi / 2) * (1 + s))
        return 'jump'
      }
      case 'seated':
        p.set(podium.x, height, podium.z)
        return this.waving ? 'sitWave' : 'sit'
      case 'down':
        p.set(
          podium.x + (downX - podium.x) * s,
          height * (1 - s) + 0.45 * sin(u * pi),
          podium.z + (downZ - podium.z) * s,
        )
        return 'jump'
      case 'waiting':
        p.set(downX, 0, downZ)
        return 'idle'
      case 'board':
        p.set(downX + (liftX - downX) * s, 0.21 * s, downZ + (liftZ - downZ) * s)
        return 'walk'
      case 'elevator':
        this.moveCabin(u)
        p.copy(this.cabin)
        p.y += 0.21
        return 'idle'
      case 'leave':
        this.moveCabin(1)
        p.set(practice.x, 0.21 * (1 - s), liftZ + (practice.z - liftZ) * s)
        return 'walk'
      case 'idle':
        return 'idle'
    }
  }
}
