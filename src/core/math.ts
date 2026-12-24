export const { sin, cos } = Math
export const pi = Math.PI
export const tau = pi * 2

export const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n))
/** Ease from 0 to 1 with no velocity at either end. */
export const smooth = (a: number) => clamp(a) ** 2 * (3 - 2 * clamp(a))
/** The yaw that faces along (x, z), measured from +Z. */
export const heading = (x: number, z: number) => Math.atan2(x, z)
/** The shortest signed turn from b to a. */
export const angleDiff = (a: number, b: number) => heading(sin(a - b), cos(a - b))
