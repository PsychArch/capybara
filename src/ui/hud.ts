import { get } from './dom.ts'

const write = (element: HTMLElement, text: string) => {
  if (element.textContent !== text) element.textContent = text
}

/** The labels and buttons drawn over the park. */
export function createHud(endParty: () => void) {
  const hud = get('hud'),
    ticket = get('ticket'),
    jump = get('jump'),
    party = get('party'),
    countdown = get('countdown')
  party.onclick = endParty
  return {
    /** Style the overlay for what the player is doing, such as 'aboard' or 'swimming'. */
    mark(state: 'aboard' | 'narrated' | 'driving' | 'watching' | 'swimming' | 'at-cubby', on: boolean) {
      hud.classList.toggle(state, on)
    },
    toggle() {
      hud.hidden = !hud.hidden
    },
    showTicket(label: string, stub: boolean) {
      ticket.hidden = false
      ticket.textContent = label
      ticket.classList.toggle('stub', stub)
    },
    announce: (text: string) => write(countdown, text),
    nameJump: (label: string) => write(jump, label),
    showParty(message = '') {
      party.hidden = !message
      if (message) write(party, message)
    },
  }
}
export type Hud = ReturnType<typeof createHud>
