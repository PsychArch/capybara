import * as T from 'three'
import type { Capybara } from '../characters/capybara.ts'
import { jumpDuration, type Pose } from '../characters/poses.ts'
import type { Treat } from '../characters/treats.ts'
import { angleDiff, heading, pi, sin, smooth, tau } from '../core/math.ts'
import type { SwimDay } from '../lagoon/swimDay.ts'
import type { Clock } from './clock.ts'
import { Movement, type Seat } from './movement.ts'

type Gesture = 'wave' | 'splash' | 'shake' | 'eat' | 'twirl'

/** The player's capybara: where it is, what it holds and which gestures it is making. */
export class Player {
  readonly body: Capybara
  readonly position: T.Vector3
  readonly motion = new Movement()
  readonly day: SwimDay
  facing = pi
  /** Popcorn or a cone, eaten in one go. */
  treat?: Treat
  /** A tray from the snack window or the creamery, eaten bite by bite. */
  takeaway?: T.Group
  private readonly clock: Clock
  /** When each gesture ends. */
  private readonly until: Record<Gesture, number> = { wave: -1, splash: -1, shake: -1, eat: -1, twirl: -1 }

  constructor(body: Capybara, day: SwimDay, clock: Clock) {
    this.body = body
    this.day = day
    this.clock = clock
    this.position = body.root.position
    body.root.rotation.order = 'YXZ'
    body.root.rotation.y = this.facing
  }

  /** Make a gesture for a number of seconds. */
  start(gesture: Gesture, seconds: number) {
    this.until[gesture] = this.clock.t + seconds
  }
  stop(gesture: Gesture) {
    this.until[gesture] = -1
  }
  is(gesture: Gesture) {
    return this.clock.t < this.until[gesture]
  }

  /** On the ice, in skates. */
  get skating() {
    return this.motion.icy && this.day.outfit === 'skate'
  }
  /** How far around a twirl the player has turned, in radians. */
  private twirled = 0

  get handsFree() {
    return !this.treat && !this.takeaway
  }
  /** Show whatever the player carries, unless they are in the water. */
  showTreat() {
    this.body.setTreat(this.motion.wet ? undefined : (this.takeaway ?? this.treat))
  }
  hideTreat() {
    this.body.setTreat()
  }
  /** Drop the treat once it has been eaten. */
  finishEating() {
    if (this.until.eat < 0 || this.is('eat')) return
    this.treat = undefined
    this.hideTreat()
    this.stop('eat')
  }

  face(target: { x: number; z: number }, turn = 0) {
    this.facing = heading(target.x - this.position.x, target.z - this.position.z) + turn
  }
  sit(seat: Seat) {
    this.motion.sit(this.position, seat)
    this.facing = seat.yaw
  }
  stand() {
    this.motion.stand(this.position)
  }

  /** Turn towards the heading, or tilt with a ride. Then shake off any water. */
  turn(dt: number, tilt?: T.Quaternion, aboard = false) {
    const { root } = this.body
    if (tilt) root.quaternion.copy(tilt)
    else {
      root.rotation.y -= this.twirled
      root.rotation.y += angleDiff(this.facing, root.rotation.y) * (1 - Math.exp(-dt * 16))
      const ahead = this.until.twirl - this.clock.t
      this.twirled = ahead > 0 ? tau * smooth(1 - ahead / jumpDuration) : 0
      root.rotation.y += this.twirled
    }
    const left = this.until.shake - this.clock.t
    if (left > 0) root.rotation.z = 0.19 * sin(36 * left) * left
    else if (!aboard) root.rotation.z = 0
  }
  /** Take up a position at once, with no turning or sliding. */
  place(x: number, z: number, facing: number) {
    this.stand()
    this.motion.stop()
    this.position.set(x, 0, z)
    this.facing = facing
    this.body.root.rotation.y = facing
  }
  /** Seated bites use the same gesture on a bench, at a table and on the go. */
  get eatingPose(): Pose {
    return this.motion.seat ? 'sitEat' : 'eat'
  }
}
