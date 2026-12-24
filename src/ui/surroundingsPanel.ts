import type { Almanac } from '../game/almanac.ts'
import { lights, seasonChoices, type Surroundings } from '../game/surroundings.ts'
import { append, get } from './dom.ts'

/** Line drawings on a 24 by 24 grid. */
const icons: Record<(typeof lights)[number] | (typeof seasonChoices)[number], string> = {
  auto: '<circle cx="12" cy="12" r="9"/><path d="M12 7V12L15.5 14"/>',
  day: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.4 6.4M17.6 17.6L19 19M5 19L6.4 17.6M17.6 6.4L19 5"/>',
  night: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z"/>',
  spring:
    '<circle cx="12" cy="12" r="2"/>' +
    [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 12 12)" d="M12 10C8.5 7 9.5 3 12 2.5C14.5 3 15.5 7 12 10"/>`).join(''),
  summer: '<circle cx="12" cy="14" r="7.5"/><path d="M12 6.5C12 3.5 15 2 18.5 2.5C18 5.5 15 7 12 6.5M12 6.5V9"/>',
  autumn: '<path d="M5 19C3 10 9 4 20 4C20 15 14 21 5 19ZM3 21L14 10"/>',
  winter:
    [0, 60, 120].map((a) => `<path transform="rotate(${a} 12 12)" d="M12 2V22M9.5 4L12 6.5L14.5 4M9.5 20L12 17.5L14.5 20"/>`).join(''),
}
const title = (name: string) => name[0].toUpperCase() + name.slice(1)

/** The time of day and the season, which follow the clock until a player picks their own. */
export function createSurroundingsPanel(almanac: Almanac, apply: (choice: Surroundings) => void) {
  function row<Option extends keyof typeof icons>(id: string, options: readonly Option[], pick: (option: Option) => void) {
    return options.map((option) => {
      const button = append(get(id), 'button')
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[option]}</svg>`
      append(button, 'span', '', title(option))
      button.onclick = () => {
        pick(option)
        show()
      }
      return { option, button }
    })
  }
  const lightRow = row('light-choices', lights, (light) => apply({ ...almanac.choice, light })),
    seasonRow = row('season-choices', seasonChoices, (season) => apply({ ...almanac.choice, season }))

  function show() {
    const { choice, shown } = almanac
    for (const [buttons, chosen] of [
      [lightRow, choice.light],
      [seasonRow, choice.season],
    ] as const)
      for (const { option, button } of buttons) {
        button.classList.toggle('active', option === chosen)
        button.setAttribute('aria-pressed', String(option === chosen))
      }
    const auto = [choice.light === 'auto' && 'your clock', choice.season === 'auto' && 'the northern calendar'].filter(Boolean)
    get('surroundings-hint').textContent =
      `It is ${shown.season === 'autumn' ? 'an' : 'a'} ${shown.season} ${shown.light} in the park.` + (auto.length ? ` Auto follows ${auto.join(' and ')}.` : '')
  }
  return { show }
}
