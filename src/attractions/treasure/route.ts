import { pi, smooth } from '../../core/math.ts'

export const castOff = 1.8,
  mapTime = 5,
  crabTime = 8,
  knockTime = 19,
  surface = 31,
  finish = 33
export const crabZ = -15,
  shellZ = -26
export function voyage(t: number) {
  const ease = (start: number, end: number) => smooth((t - start) / (end - start))
  const dive = ease(castOff, 5) * (1 - ease(28, surface))
  const dodge = ease(10, 14)
  const turn = ease(22, 25)
  const home = ease(24, 28)
  const x = 6 * dodge + 4 * turn - 10 * ease(26, 28)
  const z = -5 * ease(crabTime, 11) - 12.7 * ease(11, knockTime) + 17.7 * home
  const yaw = -0.92 * Math.sin(pi * dodge) - pi * turn + pi * ease(28, 30)
  return {
    x,
    y: -0.32 - 10.3 * dive,
    z,
    yaw,
    open: ease(knockTime, knockTime + 1.6),
    boarding: ease(0, castOff) * (1 - ease(surface, finish)),
  }
}
