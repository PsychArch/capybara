import { choices, type Graphics, presets } from '../game/graphics.ts'
import { get } from './dom.ts'

/** Slower than this for a while, in frames per second, is worth offering help with. */
const slow = 26
const patience = 4

/** The next lighter preset that asks less of the device than these settings, if there is one. */
export function lighterPreset(graphics: Graphics) {
  const cost = (g: Graphics) => choices.reduce((sum, { key }) => sum + g[key], 0)
  const lighter = presets.map((preset) => preset.graphics).filter((preset) => cost(preset) < cost(graphics))
  return lighter.at(-1)
}

/** Counts frames. Shows the rate on request, and offers lighter graphics once if the park runs slowly. */
export function createFrameRate(graphics: { readonly current: Graphics; change(graphics: Graphics): void }) {
  const readout = get('rate'),
    offer = get('slow'),
    toggle = get('show-rate').querySelector('input')!
  let frames = 0,
    seconds = 0,
    slowFor = 0,
    offered = false
  toggle.onchange = () => (readout.hidden = !toggle.checked)
  get('keep').onclick = () => (offer.hidden = true)
  get('lighter').onclick = () => {
    offer.hidden = true
    const lighter = lighterPreset(graphics.current)
    if (lighter) graphics.change({ ...lighter })
  }
  return {
    /** Forget the time that passed while the park was paused or hidden. */
    rest() {
      frames = seconds = slowFor = 0
    },
    count(elapsed: number) {
      frames++
      seconds += elapsed
      if (seconds < 1) return
      const rate = frames / seconds
      frames = seconds = 0
      if (!readout.hidden) readout.textContent = Math.round(rate) + ' fps'
      slowFor = rate < slow ? slowFor + 1 : 0
      if (offered || slowFor < patience || !lighterPreset(graphics.current)) return
      offered = true
      offer.hidden = false
    },
  }
}
