export type KeyBindings = Record<string, () => void>
/** The keys of one screen, such as a film or the pause menu. */
export type KeyLayer = {
  active: () => boolean
  keys: () => KeyBindings
  /** The browser's own dialog keys work here, such as Tab to the next button. */
  dialog?: boolean
  /** Called for keys with no binding. */
  other?: (code: string) => void
}

/** Keys that would otherwise scroll the page, move the focus or leave fullscreen. */
const browserKeys = new Set(['Tab', 'Escape', 'Space'])

/** Send each key press to the topmost active layer. */
export function listenForKeys(layers: KeyLayer[], ignore: (e: KeyboardEvent) => boolean) {
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const layer = layers.find(({ active }) => active())
    if (!layer || ignore(e)) return
    const action = layer.keys()[e.code]
    if (!layer.dialog && browserKeys.has(e.code) && (!!action || e.repeat)) e.preventDefault()
    if (e.repeat) return
    if (action) action()
    else layer.other?.(e.code)
  })
}

/** Act as if a key was pressed, for the on-screen buttons. */
export function pressKey(code: string) {
  dispatchEvent(new KeyboardEvent('keydown', { code }))
  dispatchEvent(new KeyboardEvent('keyup', { code }))
}
