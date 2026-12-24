/** How rich surfaces are: 0 is flat paint, 1 adds texture and 2 adds relief that catches the light. */
export type Detail = 0 | 1 | 2
/** How much of the garden to draw. */
export type Plants = 0 | 1 | 2

/** A setting that parts of the park follow. Followers hear the current value straight away. */
function setting<Level extends number>(value: Level) {
  const followers: ((level: Level) => void)[] = []
  return {
    get level() {
      return value
    },
    follow(change: (level: Level) => void) {
      followers.push(change)
      change(value)
    },
    set(next: Level) {
      if (next === value) return
      value = next
      for (const change of followers) change(value)
    },
  }
}
export const detail = setting<Detail>(2)
export const plants = setting<Plants>(2)
