/** A repeatable random stream, so that the park looks the same on every visit. */
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/** Spread neighbouring small seeds, such as guest numbers, far apart. */
export const dice = (seed: number) => random(seed * 74837 + 36119)
