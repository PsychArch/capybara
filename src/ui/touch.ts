const codes: Record<string, string> = {
  E: 'KeyE',
  F: 'KeyF',
  C: 'KeyC',
  Space: 'Space',
  Esc: 'Escape',
  Click: 'Tap',
}
export type TouchAction = { code: string; label: string }

// Keyboard prompts are written as '<kbd>E</kbd> Sit down'. Turn each key into a button.
// Driving uses the stick, while bites, sips, splashes and twirls already have their own buttons.
export function touchPrompt(prompt: string) {
  const [text, ...parts] = prompt.split(/<kbd>(.*?)<\/kbd>/)
  const actions: TouchAction[] = []
  for (let i = 0; i < parts.length; i += 2) {
    const code = codes[parts[i]]
    const label = parts[i + 1].replace(/ ·\s*$/, '').trim()
    if (code && label !== 'Splash' && label !== 'Twirl') actions.push({ code, label })
  }
  return { text: text.trim(), actions }
}

const deadZone = 0.18
export function stickInput(dx: number, dy: number, radius: number) {
  const length = Math.hypot(dx, dy)
  const reach = Math.min(1, length / radius)
  if (reach < deadZone) return { x: 0, y: 0, run: false }
  return { x: (dx / length) * reach, y: (dy / length) * reach, run: reach > 0.94 }
}

export function createStick(pad: HTMLElement) {
  const knob = pad.firstElementChild as HTMLElement
  let pointer: number | undefined
  const stick = {
    ...stickInput(0, 0, 1),
    reset() {
      pointer = undefined
      set(0, 0)
    },
  }
  function set(dx: number, dy: number) {
    const radius = pad.clientWidth * 0.34 || 1
    Object.assign(stick, stickInput(dx, dy, radius))
    const scale = Math.min(1, radius / (Math.hypot(dx, dy) || 1))
    knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`
    pad.classList.toggle('running', stick.run)
  }
  function follow(e: PointerEvent) {
    if (e.pointerId !== pointer) return
    const box = pad.getBoundingClientRect()
    set(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2)
  }
  pad.onpointerdown = (e) => {
    if (pointer !== undefined) return
    pointer = e.pointerId
    pad.setPointerCapture(pointer)
    follow(e)
  }
  pad.onpointermove = follow
  pad.onlostpointercapture = (e) => {
    if (e.pointerId === pointer) stick.reset()
  }
  return stick
}

// Browsers only synthesize clicks for a lone finger. Let the other thumb press
// buttons while the stick is held, and cancel the native click to avoid doubles.
export function pressOnTouch(hud: HTMLElement) {
  hud.addEventListener(
    'touchend',
    (e) => {
      const button = (e.target as Element).closest('button')
      if (!button || button.dataset.key) return
      e.preventDefault()
      const { clientX, clientY } = e.changedTouches[0]
      if (button.contains(document.elementFromPoint(clientX, clientY))) button.click()
    },
    { passive: false },
  )
}

// Follow whichever input was used last, so an iPad with a keyboard gets both.
export function trackTouch(change: () => void) {
  const root = document.documentElement
  function use(touch: boolean) {
    if (root.classList.contains('touch') === touch) return
    root.classList.toggle('touch', touch)
    change()
  }
  root.classList.toggle('touch', matchMedia('(pointer: coarse)').matches)
  addEventListener('pointerdown', (e) => e.pointerType !== 'mouse' && use(true), true)
  addEventListener(
    'keydown',
    (e) => {
      // Ignore on-screen buttons and hardware volume keys.
      if (e.isTrusted && /^(Key|Arrow|Shift|Space|Tab|Escape)/.test(e.code)) use(false)
    },
    true,
  )
  return () => root.classList.contains('touch')
}
