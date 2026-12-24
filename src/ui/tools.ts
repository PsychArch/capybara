import { get } from './dom.ts'

/** The mute button. Returns a function that toggles the sound. */
export function createMuteButton(setMuted: (muted: boolean) => void) {
  const button = get('audio')
  const state = { muted: false, toggle }
  function toggle() {
    state.muted = !state.muted
    setMuted(state.muted)
    button.classList.toggle('muted', state.muted)
    const label = state.muted ? 'Enable sound' : 'Mute sound'
    button.setAttribute('aria-label', label)
    button.title = label + ' (M)'
  }
  button.onclick = toggle
  return state
}

export function createFullscreenButton() {
  const button = get('full')
  button.hidden = !document.fullscreenEnabled
  button.onclick = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen()
  }
}
