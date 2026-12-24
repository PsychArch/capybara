import './styles/index.css'
import { clamp } from './core/math.ts'
import { createGame, type Game } from './game/game.ts'
import { loadGraphics, presets } from './game/graphics.ts'
import { exposeParkTest } from './game/parkTest.ts'
import { get } from './ui/dom.ts'
import { createFrameRate } from './ui/frameRate.ts'

/** Simulation steps are at most this long, so that nobody passes through a wall. */
const longestStep = 1 / 45

const query = new URLSearchParams(location.search)
const testing = import.meta.env.DEV && query.has('qa')

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
async function loading(percent: number, detail: string) {
  get('stage').textContent = detail
  document.querySelector('progress')!.value = percent
  await nextFrame()
}

function play(game: Game) {
  let last = performance.now()
  const rate = createFrameRate(game.graphics)
  document.addEventListener('visibilitychange', rate.rest)
  function animate(now: number) {
    const seconds = (now - last) * 0.001
    const elapsed = clamp(seconds, 0, 0.15)
    if (game.paused()) rate.rest()
    else rate.count(seconds)
    last = now
    if (!game.paused()) {
      const steps = Math.ceil(elapsed / longestStep)
      for (let i = 0; i < steps; i++) game.advance(elapsed / steps)
      game.draw()
    }
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
}

async function start() {
  await Promise.all([document.fonts.load('700 36px Fredoka'), document.fonts.load('900 22px Nunito')])
  const graphics = testing ? presets[location.search.includes('low') ? 0 : 2].graphics : loadGraphics()
  const game = await createGame(graphics, loading)
  await loading(92, 'Lighting up the park…')
  game.advance(1 / 60)
  game.draw()
  await nextFrame()
  get('cover').hidden = true
  if (testing) exposeParkTest(game)
  else play(game)
}

start().catch((e) => {
  console.error(e)
  get('stage').textContent = e.message
  document.querySelector('progress')!.hidden = true
})
