import { smooth } from '../../core/math.ts'

// Distances along the trestle, measured from the cabin over the lake.
export const height = (z: number) => 0.55 + (z < 2 ? Math.max(0, z) ** 2 / 16 : (z - 1) / 4)
export const slope = (z: number) => Math.atan(Math.min(z, 2) / 8)
export const radius = 1.45
export const board = 1.8,
  ding = 9,
  reverse = 10,
  delivery = 13.6,
  leave = 17,
  finish = 18.8

// The chute forks away from the rails. The orange enters the open back of the mill.
export function chute(u: number) {
  const z = 15 - 9 * u
  return { x: 6 * smooth(u), y: height(z) + radius, z }
}

export function story(t: number) {
  const back = smooth((t - reverse) / 4.4)
  const fork = smooth((t - reverse) / (delivery - reverse))
  const car = 10.2 * smooth((t - board) / (ding - board)) * (1 - back)
  const approach = 8 * smooth((t - 5) / (ding - 5))
  const fruit = chute(fork)
  if (t < reverse) {
    fruit.z = 23 - approach
    fruit.y = height(fruit.z) + radius
  }
  return {
    car,
    fruit,
    roll: -(approach + 11 * fork) / radius,
    window: smooth((t - delivery) / 0.8),
    boarding: smooth(t / board) * smooth((finish - t) / (finish - leave)),
  }
}
