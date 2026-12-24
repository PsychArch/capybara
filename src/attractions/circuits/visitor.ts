import * as T from 'three'
import { shadow } from '../../art/materials.ts'
import type { createCapybara } from '../../characters/capybara.ts'
import { offset, type Point } from '../../core/geometry.ts'
import { smooth } from '../../core/math.ts'
import type { CircuitPlace } from '../places.ts'

const crossing = 2.76

/** A guest who waits by the steps, and hops on or off whenever their seat comes around. */
export class BoardingVisitor {
  private onRide = false
  private transfer = 0
  private readonly facing = new T.Quaternion()
  private readonly queue: Point
  private readonly shade: T.Object3D
  private readonly guest: ReturnType<typeof createCapybara>
  private readonly place: CircuitPlace
  private readonly entry: Point

  constructor(
    scene: T.Scene,
    material: T.Material,
    guest: ReturnType<typeof createCapybara>,
    place: CircuitPlace,
    entry: Point,
  ) {
    this.guest = guest
    this.place = place
    this.entry = entry
    this.queue = offset(place, place.queue.side * 1.47, place.reach + 0.29)
    this.shade = shadow(material, this.queue.x, this.queue.z, 1.19, 1.05)
    scene.add(guest.root, this.shade)
    guest.root.position.set(this.queue.x, 0, this.queue.z)
  }

  get crossing() {
    return this.transfer > 0
  }
  /** The moment in each turn when the visitor's seat reaches the steps. */
  get stop() {
    return this.place.cycle - this.place.cycle / this.place.seats
  }
  begin() {
    this.transfer = crossing
  }
  step(dt: number) {
    if (!this.crossing) return
    this.transfer -= dt
    if (this.transfer > 0) return
    this.onRide = !this.onRide
    this.transfer = 0
  }

  /** Walk, climb and hop between the queue and the seat. Returns whether they are still on their feet. */
  move(seat: T.Matrix4, pos: T.Vector3) {
    const { guest, queue, entry, place, onRide, transfer } = this
    const settled = onRide ? 1 : 0
    const p = this.crossing ? (onRide ? transfer / crossing : 1 - transfer / crossing) : settled
    const approach = smooth(p / 0.42),
      steps = smooth((p - 0.35) / 0.36),
      hop = smooth((p - 0.69) / 0.31),
      cross = smooth((p - 0.31) / 0.69)
    const x = queue.x + (entry.x - queue.x) * approach
    const z = queue.z + (entry.z - queue.z) * approach
    guest.root.position.set(
      x + (pos.x - x) * cross,
      0.44 * steps + (pos.y - 0.44) * hop + 0.41 * Math.sin(hop * Math.PI),
      z + (pos.z - z) * cross,
    )
    guest.root.rotation.set(0, place.yaw + (onRide ? 0 : Math.PI) + place.queue.side * 0.78 * (1 - approach), 0)
    guest.root.quaternion.slerp(this.facing.setFromRotationMatrix(seat), hop)
    this.shade.visible = p < 0.68
    if (this.shade.visible) this.shade.position.set(guest.root.position.x, 0.025 + 0.44 * steps, guest.root.position.z)
    return p < 0.94
  }
}
