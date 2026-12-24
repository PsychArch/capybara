import { append, get } from './dom.ts'
import { touchPrompt } from './touch.ts'

/** The line at the bottom of the screen. Its keys become buttons on touch screens. */
export function createPrompt(press: (code: string) => void) {
  const element = get('prompt')
  let text = '',
    touch = false
  return {
    get text() {
      return text
    },
    /** Returns whether anything changed. */
    show(next: string, touching: boolean) {
      if (next === text && touching === touch) return false
      text = next
      touch = touching
      element.hidden = !text
      if (!touch) {
        element.innerHTML = text
        return true
      }
      const prompt = touchPrompt(text)
      element.replaceChildren()
      // A twirl alone needs no line, since it has its own button.
      element.hidden = !prompt.text && !prompt.actions.length
      if (prompt.text) append(element, 'span', '', prompt.text)
      for (const { code, label } of prompt.actions) append(element, 'button', '', label).onclick = () => press(code)
      return true
    },
  }
}
