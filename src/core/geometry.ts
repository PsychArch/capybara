/** A position, size or rotation as [x, y, z]. */
export type Triple = [number, number, number]
/** A spot on the ground, in meters. */
export type Point = { x: number; z: number }
/** A spot on the ground with a front. Yaw 0 faces +Z. */
export type Placement = Point & { yaw: number }

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)

/** Convert from local coordinates, x to the side and z in front, to the park's. */
export function offset(c: Placement, x: number, z: number) {
  return { x: c.x + x * Math.cos(c.yaw) + z * Math.sin(c.yaw), z: c.z + z * Math.cos(c.yaw) - x * Math.sin(c.yaw) }
}
