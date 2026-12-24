import { paintPoster, posterHeight, posterWidth } from './posters.ts'
import { type FilmId, filmIds, films, type Snack, snacks } from './screenings.ts'

export function createLobby(play: (id: FilmId, seat?: Snack) => void, preview: () => void) {
  const lobby = document.querySelector<HTMLDialogElement>('#lobby')!
  const seats = document.querySelector<HTMLDialogElement>('#snack-seats')!
  const bill = lobby.querySelector('#bill')!
  function show() {
    seats.close()
    for (const poster of bill.querySelectorAll('.poster')) poster.setAttribute('aria-pressed', 'false')
    lobby.showModal()
  }
  function button(parent: Element, label: string, action: () => void) {
    const b = document.createElement('button')
    b.textContent = label
    b.onclick = action
    parent.append(b)
    return b
  }
  filmIds.forEach((id, index) => {
    const film = films[id]
    const column = document.createElement('div')
    bill.append(column)
    const poster = button(column, '', () => {
      for (const other of bill.querySelectorAll('.poster')) other.setAttribute('aria-pressed', String(other === poster))
      sign.focus()
    })
    poster.className = 'poster'
    poster.setAttribute('aria-label', film.title)
    const canvas = document.createElement('canvas')
    canvas.width = posterWidth
    canvas.height = posterHeight
    paintPoster(canvas.getContext('2d')!, id)
    poster.append(canvas)
    const sign = button(column, film.room + ' →', () => {
      lobby.close()
      if (id === 'candy') {
        seats.showModal()
        preview()
      } else play(id)
    })
    sign.className = 'room-sign'
    sign.style.backgroundColor = film.color
    const number = document.createElement('small')
    number.textContent = 'Room ' + (index + 1)
    sign.prepend(number)
  })
  for (const snack of snacks) {
    button(seats.querySelector('#snack-row')!, snack, () => {
      seats.close()
      play('candy', snack)
    })
  }
  seats.oncancel = (event) => {
    event.preventDefault()
    show()
  }
  lobby.querySelector<HTMLButtonElement>('#leave-cinema')!.onclick = () => lobby.close()
  seats.querySelector<HTMLButtonElement>('#back-lobby')!.onclick = show
  return { show, choosing: () => lobby.open || seats.open, previewing: () => seats.open }
}
