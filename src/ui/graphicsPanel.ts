import { choices, type Graphics, presetOf, presets } from '../game/graphics.ts'
import { append, get } from './dom.ts'

function select(buttons: HTMLElement[], chosen: number) {
  buttons.forEach((button, i) => {
    button.classList.toggle('active', i === chosen)
    button.setAttribute('aria-pressed', String(i === chosen))
  })
}

/** Presets, and a row for each setting that a player can tune by hand. */
export function createGraphicsPanel(apply: (graphics: Graphics) => void) {
  let current = presets[2].graphics
  const change = (next: Graphics) => {
    show(next)
    apply(next)
  }
  const cards = presets.map(({ name, graphics }) => {
    const card = append(get('quality'), 'button', '', name)
    card.onclick = () => change({ ...graphics })
    return card
  })
  const rows = choices.map(({ key, label, levels }) => {
    const row = append(get('tuning'), 'div')
    append(row, 'span', '', label)
    const group = append(row, 'div', 'segments')
    group.setAttribute('role', 'group')
    group.setAttribute('aria-label', label)
    const buttons = levels.map((level, i) => {
      const button = append(group, 'button', '', level)
      button.onclick = () => change({ ...current, [key]: i })
      return button
    })
    return { key, buttons }
  })
  function show(graphics: Graphics) {
    current = graphics
    const preset = presetOf(graphics)
    select(cards, preset)
    get('quality-hint').textContent = presets[preset]?.hint ?? 'Your own mix'
    for (const { key, buttons } of rows) select(buttons, graphics[key])
  }
  return {
    show,
    change,
    get current() {
      return current
    },
  }
}
