import type { Portion, Tray } from './dining.ts'
import { displayMeta, menuArt } from './menuArt.ts'
import { richButton } from './menuPage.ts'

type Kind = 'food' | 'drink'

const verbs = { food: 'Bite', drink: 'Sip' }
const art = (name: string) => menuArt(name, { lit: false })

/** A small button for the corner of the screen while walking. */
function pill(kind: Kind, { name, left }: Portion, take: () => void) {
  const button = richButton(
    'pack-pill',
    `<span class="pack-art">${art(name)}</span>` +
      '<span class="pack-label"></span>' +
      `<span class="pack-count">${left}</span>`,
    take,
  )
  button.querySelector('.pack-label')!.textContent = `${verbs[kind]} ${displayMeta(name).title}`
  return button
}

/** A large card for the table. */
function card(kind: Kind, { name, left }: Portion, take: () => void) {
  const pips = [0, 1, 2].map((i) => `<span class="pip${i < left ? ' is-full' : ''}"></span>`).join('')
  const button = richButton(
    'portion-card',
    `<span class="portion-art">${art(name)}</span>` +
      '<span class="portion-info">' +
      `<span class="portion-verb">${verbs[kind]}</span>` +
      '<span class="portion-name"></span>' +
      '</span>' +
      `<span class="portion-meter" aria-label="${left} left">${pips}</span>`,
    take,
  )
  button.querySelector('.portion-name')!.textContent = displayMeta(name).title
  return button
}

/** Add a button for each thing left on the tray. */
export function showPortions(parent: Element, tray: Tray, style: 'pill' | 'card', take: (kind: Kind) => void) {
  for (const kind of ['food', 'drink'] as const) {
    const item = tray[kind]
    if (!item) continue
    const button = (style === 'pill' ? pill : card)(kind, item, () => take(kind))
    button.dataset.kind = kind
    button.style.setProperty('--left', (item.left * 100) / 3 + '%')
    parent.append(button)
  }
}
