import * as T from 'three'
import type { Limb, Moment } from './poses.ts'
import { Arm, Body, Elbow } from './skeleton.ts'
import { createCone, type Treat } from './treats.ts'

/** A snack in the left paw. */
export class HeldTreat {
  item?: T.Group
  private cone?: T.Group
  private readonly body: T.Object3D
  private readonly palm = new T.Vector3()
  constructor(body: T.Object3D) {
    this.body = body
  }

  set(treat?: Treat | T.Group) {
    this.item?.removeFromParent()
    if (treat === 'ice cream') this.item = this.cone ??= createCone()
    else this.item = treat instanceof T.Group ? treat : treat?.bucket
    if (this.item) this.body.add(this.item)
  }
  /** Cones are held upright by the tip. Everything else rests on the palm. */
  private get isCone() {
    return this.item === this.cone
  }

  raise({ upper, lower }: Limb, { lean, tuck }: Moment, sip: number) {
    const lift = this.isCone ? 0 : 0.34 * (1 - sip)
    upper.rotation.set(-1.06 - lift - sip * 0.156 - lean, -0.18 + sip * 0.584, -0.17 * tuck, 'YXZ')
    lower.rotation.set(-0.32, 0, 0)
  }

  follow(bones: T.Bone[], sip: number) {
    const { item, palm } = this
    if (!item) return
    const arm = bones[Arm],
      elbow = bones[Elbow],
      level = bones[Body].rotation.x
    palm
      .set(-0.024, -0.192, 0.039)
      .applyQuaternion(elbow.quaternion)
      .add(elbow.position)
      .applyQuaternion(arm.quaternion)
      .add(arm.position)
    item.position.copy(palm)
    if (this.isCone) {
      item.position.y -= 0.054
      item.rotation.set(0.37 + sip * 0.55 - level, -0.05, 0.03)
    } else {
      item.position.x -= 0.13 * (1 - sip)
      item.position.z += 0.09
      item.rotation.set(0.08 + sip * 0.56 - level, -0.35, 0.04)
    }
  }
}
