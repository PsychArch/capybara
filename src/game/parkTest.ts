import type { Game } from './game.ts'

/** Lets a script play the park one step at a time, with ?qa in development builds. */
export function exposeParkTest(game: Game) {
  const frame = 1 / 60
  Object.assign(window, {
    parkTest: {
      go: (x: number, z: number, heading = 0, tilt = 0.043, zoom = 5.15) => game.teleport(x, z, heading, tilt, zoom),
      step(seconds = 0, paint = true) {
        for (let i = 0; i < Math.ceil(seconds * 60); i++) game.advance(frame)
        if (!seconds) game.advance(0)
        if (paint) game.draw()
        return game.inspect()
      },
    },
  })
}
