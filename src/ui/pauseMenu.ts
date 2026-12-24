import type { Almanac } from '../game/almanac.ts'
import type { Graphics } from '../game/graphics.ts'
import type { Surroundings } from '../game/surroundings.ts'
import { get } from './dom.ts'
import { createGraphicsPanel } from './graphicsPanel.ts'
import { createSurroundingsPanel } from './surroundingsPanel.ts'

/** The pause screen, which holds the controls and graphics settings or the park map. */
export function createPauseMenu(actions: {
  opened: () => void
  /** Mute or resume everything that is playing. */
  pause: (paused: boolean) => void
  drawMap: () => void
  resumeLabel: () => string
  /** Apply new graphics settings, and draw the park with them. */
  setGraphics: (graphics: Graphics) => void
  almanac: Almanac
  /** Change the light and season, and draw the park with them. */
  setSurroundings: (choice: Surroundings) => void
}) {
  const menu = get<HTMLDialogElement>('menu')
  const map = get('parkmap'),
    settings = get('settings'),
    resume = get('resume')
  const graphics = createGraphicsPanel(actions.setGraphics)
  const surroundings = createSurroundingsPanel(actions.almanac, actions.setSurroundings)
  const tabs = document.querySelectorAll<HTMLButtonElement>('#tabs button')
  function showPanel(chosen: HTMLButtonElement) {
    for (const tab of tabs) {
      const active = tab === chosen
      tab.classList.toggle('active', active)
      tab.setAttribute('aria-pressed', String(active))
      get(tab.dataset.panel!).hidden = !active
    }
    preview()
  }
  /** Leave the park clear behind settings that change how it looks. */
  const preview = () => menu.classList.toggle('previewing', !!map.hidden && !!get('help-panel').hidden)
  tabs.forEach((tab) => (tab.onclick = () => showPanel(tab)))
  showPanel(tabs[0])

  function open(showMap = false) {
    actions.opened()
    resume.textContent = actions.resumeLabel()
    map.hidden = !showMap
    settings.hidden = showMap
    preview()
    surroundings.show()
    if (showMap) actions.drawMap()
    menu.showModal()
    actions.pause(true)
  }
  function close() {
    actions.opened()
    menu.close()
    ;(document.activeElement as HTMLElement)?.blur()
    actions.pause(false)
  }

  menu.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  menu.addEventListener('click', (e) => {
    if (e.target === menu && !menu.matches(':hover')) close()
  })
  get('pause').onclick = get('help').onclick = () => open()
  get('map').onclick = () => open(true)
  resume.onclick = menu.querySelector<HTMLButtonElement>('.close')!.onclick = close
  return {
    open,
    close,
    graphics,
    get isOpen() {
      return menu.open
    },
    get showsMap() {
      return menu.open && !map.hidden
    },
  }
}
