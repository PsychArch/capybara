import * as T from 'three'
import type { Attraction } from '../attractions/attraction.ts'
import { clamp, cos, sin } from '../core/math.ts'
import { room } from '../lagoon/swimDay.ts'
import { obstacles } from '../world/obstacles.ts'
import { Orbit, walkingFeel } from './orbit.ts'
import type { Player } from './player.ts'

/** How high the camera looks at the player, in meters. */
function eyeLevel({ motion, position }: Player, aboard: boolean) {
  if (motion.wet) return motion.tube ? 1.28 : 1.12
  if (motion.seat) return motion.seat.kind === 'lounger' ? 1.58 : 1.32
  return 1.9 + (aboard ? 0 : position.y * 0.41)
}

/** Follows the player around the park and keeps the view clear. */
export class WalkingCamera {
  readonly orbit = new Orbit(walkingFeel)
  readonly look = new T.Vector3()
  private readonly camera: T.PerspectiveCamera
  private readonly attractions: readonly Attraction[]
  private readonly cabins: T.Box3
  private readonly sight = new T.Ray()
  private readonly hit = new T.Vector3()

  constructor(camera: T.PerspectiveCamera, attractions: readonly Attraction[], cabins: T.Object3D) {
    this.camera = camera
    this.attractions = attractions
    this.orbit.set(0, -0.078, 4.98)
    this.cabins = new T.Box3().setFromObject(cabins)
    // The shower and its overhead sign are separate from the opaque cubbies.
    this.cabins.min.z = room.z - 3 * room.bay
  }

  follow(player: Player, aboard: boolean) {
    const { camera, look } = this
    const { yaw, pitch, zoom } = this.orbit
    const { position: p, motion } = player
    const h = eyeLevel(player, aboard)
    let d = this.sweep(p, h, motion.seat ? Math.min(zoom, 4.05) : zoom)
    if (!aboard) for (const ride of this.attractions) d = ride.clearView?.(p, h, yaw, pitch, d) ?? d
    const distance = Math.max(1.02, d) * cos(pitch)
    const aim = Math.min(h, 0.78 + d * 0.38)
    camera.position.set(
      p.x + distance * sin(yaw),
      Math.max(0.55, aim + d * (sin(pitch) + 0.059) + Math.max(0, 3 - d) * 0.44),
      p.z + distance * cos(yaw),
    )
    look.set(p.x, aim, p.z)
    if (!aboard && p.x > 30) this.clearCabins(p, distance)
  }
  aim() {
    this.camera.lookAt(this.look)
  }

  /** Sweep the view back from the character so buildings and trees cannot hide them. */
  private sweep(p: T.Vector3, h: number, d: number) {
    const { yaw, pitch } = this.orbit
    for (const o of obstacles) {
      const x = o.x - p.x,
        z = o.z - p.z,
        r = o.r + 0.18
      const forward = x * sin(yaw) + z * cos(yaw),
        side = x * cos(yaw) - z * sin(yaw)
      if (forward <= 0 || Math.abs(side) > r) continue
      const hit = forward - Math.sqrt(r * r - side * side)
      if (hit > 0 && hit < d && h + hit * Math.tan(pitch) < o.h + 0.16) d = hit
    }
    return d
  }

  /**
   * The bank by the changing room is too narrow for the usual collision distance.
   * Keep the room intact and raise an obstructed view over it, without changing
   * the heading used by the movement controls.
   */
  private clearCabins(p: T.Vector3, distance: number) {
    const { camera, look, sight, cabins } = this
    const { yaw } = this.orbit
    sight.set(camera.position, this.hit.subVectors(look, camera.position).normalize())
    const hit = sight.intersectBox(cabins, this.hit)
    if (!cabins.containsPoint(camera.position) && !(hit && hit.distanceTo(camera.position) < distance)) return
    const reach = sin(yaw) < 0 ? clamp((p.x - room.front - 0.3) * 0.8, 0.15, 1.8) : 1.8
    camera.position.set(p.x + reach * sin(yaw) + 0.75 * cos(yaw) ** 2, 6, p.z + reach * cos(yaw))
  }
}
