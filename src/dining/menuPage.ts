import { append, get } from '../ui/dom.ts'
import { type ArtOptions, displayMeta, menuArt } from './menuArt.ts'

type Theme = 'bistro' | 'window' | 'creamery' | 'dessert' | 'party' | 'table'
type PageOptions = {
  subtitle?: string
  eyebrow?: string
  /** Label of the button that leaves. */
  close?: string
  theme?: Theme
  size?: 'menu' | 'compact'
}
/** One item in the summary beside the order button. */
export type Chip = { label: string; art?: string; empty?: boolean }

const shell =
  '<div class="menu-shell">' +
  '<header class="menu-head">' +
  '<div class="menu-awning" aria-hidden="true"></div>' +
  '<div class="menu-title-wrap">' +
  '<span class="menu-eyebrow"></span>' +
  '<h2></h2>' +
  '<p class="menu-sub"></p>' +
  '</div>' +
  '</header>' +
  '<div class="courses"></div>' +
  '<footer class="menu-foot"><div class="foot-summary" hidden></div><div class="foot-actions"></div></footer>' +
  '</div>'

/** A button that holds more than plain text. */
export function richButton(className: string, html: string, click: () => void) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = className
  button.innerHTML = html
  button.onclick = click
  return button
}

type CardOptions = ArtOptions & { className?: string }
function foodCard(name: string, click: () => void, options: CardOptions) {
  const { title, badge, tone } = displayMeta(name)
  const card = richButton(
    'menu-card' + (options.className ? ' ' + options.className : ''),
    '<span class="card-check" aria-hidden="true">✓</span>' +
      (badge ? `<span class="temp-tag is-${tone}">${badge}</span>` : '') +
      `<span class="card-art">${menuArt(name, options)}</span>` +
      '<span class="card-name"></span>',
    click,
  )
  card.setAttribute('aria-pressed', 'false')
  card.querySelector('.card-name')!.textContent = title
  return card
}

/** A group of cards of which one can be chosen. */
export type CardGroup = { name: string; card: HTMLButtonElement }[]
export function press(cards: CardGroup, chosen: string) {
  for (const { name, card } of cards) card.setAttribute('aria-pressed', String(name === chosen))
}
export function repaint(card: HTMLButtonElement, name: string, options: ArtOptions) {
  card.querySelector('.card-art')!.innerHTML = menuArt(name, options)
}

/** The restaurant's dialog. Each page replaces the one before it. */
export class MenuPage {
  readonly dialog = get<HTMLDialogElement>('dining')
  private readonly leave: () => void
  constructor(leave: () => void) {
    this.leave = leave
    this.dialog.oncancel = (e) => {
      e.preventDefault()
      leave()
    }
  }

  private find<E extends HTMLElement = HTMLElement>(selector: string) {
    return this.dialog.querySelector<E>(selector)!
  }
  get body() {
    return this.find('.courses')
  }

  open(title: string, options: PageOptions = {}) {
    const { subtitle = '', eyebrow = '', close = 'Leave', theme = 'bistro', size = 'compact' } = options
    this.dialog.dataset.theme = theme
    this.dialog.dataset.size = size
    this.dialog.innerHTML = shell
    this.find('h2').textContent = title
    for (const [selector, text] of [
      ['.menu-eyebrow', eyebrow],
      ['.menu-sub', subtitle],
    ]) {
      const element = this.find(selector)
      element.textContent = text
      element.hidden = !text
    }
    const button = append(this.find('.foot-actions'), 'button', 'btn-ghost', close)
    button.type = 'button'
    button.dataset.role = 'leave'
    button.onclick = this.leave
    if (!this.dialog.open) this.dialog.showModal()
    this.body.scrollTop = 0
  }

  /** The main button, before the one that leaves. */
  action(label: string, click: () => void) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'btn-primary'
    button.textContent = label
    button.onclick = click
    this.find('.foot-actions').prepend(button)
    return button
  }

  section(heading: string) {
    const wrap = append(this.body, 'section', 'menu-section')
    const top = append(wrap, 'div', 'section-head')
    append(top, 'h3', '', heading)
    const status = append(top, 'span', 'section-pill')
    const grid = append(wrap, 'div', 'card-grid')
    /** Say what is chosen, or what to choose. */
    function say(text: string, picked = true) {
      status.textContent = text
      status.classList.toggle('is-picked', picked)
    }
    function cards(names: readonly string[], choose: (name: string) => void, options: (name: string) => CardOptions) {
      return names.map((name) => {
        const card = foodCard(name, () => choose(name), options(name))
        grid.append(card)
        return { name, card }
      })
    }
    return { wrap, grid, status, say, cards }
  }

  summary(chips: Chip[]) {
    const summary = this.find('.foot-summary')
    summary.replaceChildren()
    summary.hidden = chips.length === 0
    for (const { label, art, empty } of chips) {
      const chip = append(summary, 'div', 'tray-chip' + (empty ? ' is-empty' : ''))
      if (art) append(chip, 'span', 'chip-art').innerHTML = art
      append(chip, 'span', 'chip-text', label)
    }
  }

  /** One large picture. */
  hero(art: string, className = '') {
    const stage = append(this.body, 'div', 'hero-stage' + (className ? ' ' + className : ''))
    stage.innerHTML = `<div class="hero-art">${art}</div>`
    return stage
  }
}
