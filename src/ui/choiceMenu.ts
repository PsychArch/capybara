import { append } from './dom.ts'

/** A question with a few answers, one of which must be picked before going on. */
export type Choice<Option extends string = string> = {
  /** Id of the list of options, for styling. */
  id: string
  title: string
  question: string
  options: readonly Option[]
  confirm: string
  /** Show each option as a drop of paint in its own color. */
  colors?: Record<Option, string>
}

export function createChoiceMenu<Option extends string>(choice: Choice<Option>, choose: (option: Option) => void) {
  const dialog = append(document.body, 'dialog', choice.colors ? 'choice-menu painted' : 'choice-menu')
  const close = append(dialog, 'button', 'close', '×')
  close.setAttribute('aria-label', 'Close')
  close.onclick = () => dialog.close()
  const title = append(dialog, 'h1', '', choice.title)
  title.id = choice.id + '-title'
  dialog.setAttribute('aria-labelledby', title.id)
  append(dialog, 'p', '', choice.question)
  const list = append(dialog, 'div', 'choices')
  list.id = choice.id
  const submit = append(dialog, 'button', 'confirm', choice.confirm)

  let selected: Option | undefined
  function select(option?: Option) {
    selected = option
    submit.disabled = !option
    choice.options.forEach((name, i) => buttons[i].setAttribute('aria-pressed', String(name === option)))
  }
  const buttons = choice.options.map((option) => {
    const button = append(list, 'button', option)
    append(button, 'span', '', option)
    if (choice.colors) button.style.setProperty('--paint', choice.colors[option])
    button.onclick = () => select(option)
    return button
  })
  submit.onclick = () => {
    if (!dialog.open || !selected) return
    dialog.close()
    choose(selected)
  }
  return {
    get open() {
      return dialog.open
    },
    show() {
      select()
      dialog.showModal()
    },
  }
}
