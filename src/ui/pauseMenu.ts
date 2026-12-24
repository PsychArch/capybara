import { get } from './dom.ts'

/** The pause screen, which holds the controls and graphics settings or the park map. */
export function createPauseMenu(actions: {
  opened: () => void
  /** Mute or resume everything that is playing. */
  pause: (paused: boolean) => void
  drawMap: () => void
  resumeLabel: () => string
  setQuality: (level: number) => void
}) {
  const menu = get<HTMLDialogElement>('menu')
  const map = get('parkmap'),
    settings = get('settings'),
    resume = get('resume')
  const levels = document.querySelectorAll<HTMLButtonElement>('#quality button')
  let quality = 1

  function open(showMap = false) {
    actions.opened()
    resume.textContent = actions.resumeLabel()
    map.hidden = !showMap
    settings.hidden = showMap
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
  function setQuality(level: number) {
    quality = level
    actions.setQuality(level)
    levels.forEach((button, i) => {
      button.classList.toggle('active', i === level)
      button.setAttribute('aria-pressed', String(i === level))
    })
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
  levels.forEach((button, i) => (button.onclick = () => setQuality(i)))
  return {
    open,
    close,
    setQuality,
    get isOpen() {
      return menu.open
    },
    get showsMap() {
      return menu.open && !map.hidden
    },
    get quality() {
      return quality
    },
  }
}
