import * as T from 'three'

/** Where the camera sits while the player is on a turning ride. */
export type RideViewpoint = {
  /** How far behind and above the seat the outside camera follows. */
  distance: number
  height: number
  /** The side to watch from. Defaults to facing the ride's center. */
  angle?: number
  /** The rider's own view. Defaults to eye level, looking the way the seat faces. */
  passenger?: (seat: T.Vector3) => { yaw: number; dip: number; height: number; forward: number }
}

/** The moving parts of a ride that turns without stopping. */
export interface RideModel {
  root: T.Group
  seats: T.Object3D[]
  view: RideViewpoint
  update: (t: number) => void
  gate: (open: number, index?: number) => void
  passengerView?: (enabled: boolean) => void
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0, yaw = 0) {
  const obj = new T.Group()
  parent.add(obj)
  obj.position.set(x, y, z)
  obj.rotation.y = yaw
  return obj
}
