import type * as T from 'three'
import { indoors } from '../art/climate.ts'
import type { ParkAudio } from '../audio/parkAudio.ts'
import type { Player } from '../game/player.ts'
import { get } from '../ui/dom.ts'
import { createFilm } from './film.ts'
import { createLobby } from './lobby.ts'
import { caption, type FilmId, type Snack } from './screenings.ts'

type Film = ReturnType<typeof createFilm>
const promptTime = 4

/** Takes the player through the lobby, a film and back again. The park waits meanwhile. */
export function createCinemaVisit(
  renderer: T.WebGLRenderer,
  camera: T.PerspectiveCamera,
  player: Player,
  audio: ParkAudio,
  /** Called whenever a film starts or ends. */
  changed: (watching: boolean) => void,
) {
  const subtitles = get('subtitles')
  const films = new Map<FilmId, Film>()
  let film: Film | undefined,
    seat: Snack | undefined,
    time = -1,
    promptUntil = promptTime

  function load(id: FilmId) {
    if (!films.has(id)) films.set(id, createFilm(id))
    return films.get(id)!
  }
  function previewSeats() {
    const candy = load('candy')
    candy.update(-1, camera.aspect)
    indoors(() => candy.render(renderer))
  }
  const lobby = createLobby(play, previewSeats)

  function play(id: FilmId, chosen?: Snack) {
    film = load(id)
    seat = chosen
    const { treat } = player
    if (treat && treat !== 'ice cream') {
      player.hideTreat()
      treat.bucket.position.set(0, 0, 0)
      treat.bucket.rotation.set(0, 0, 0)
      film.armrest.add(treat.bucket)
    }
    time = 0
    promptUntil = promptTime
    audio.film(0, id)
    changed(true)
  }
  function finish() {
    if (player.treat && player.treat !== 'ice cream') player.body.setTreat(player.treat)
    time = -1
    audio.film(-1)
    film = undefined
    seat = undefined
    subtitles.hidden = true
    subtitles.textContent = ''
    lobby.show()
    changed(false)
  }

  return {
    enter: lobby.show,
    finish,
    get choosing() {
      return lobby.choosing()
    },
    get watching() {
      return !!film
    },
    get prompt() {
      return time < promptUntil ? '<kbd>Space</kbd> Pause <kbd>Esc</kbd> Back to lobby' : ''
    },
    showPrompt() {
      if (film) promptUntil = time + promptTime
    },
    /** Redraw the seats behind the dialog after a resize. Returns whether they were showing. */
    refreshPreview() {
      if (!lobby.previewing()) return false
      previewSeats()
      return true
    },
    advance(dt: number) {
      if (!film) return
      time += dt
      if (time >= film.duration) finish()
      else audio.film(time, film.id)
    },
    draw() {
      if (!film) return
      film.update(time, camera.aspect, seat)
      const line = caption(film.id, time)
      if (subtitles.textContent !== line) {
        subtitles.textContent = line
        subtitles.hidden = !line
      }
      const { render } = film
      indoors(() => render(renderer))
    },
    inspect: () => ({
      movieTime: time,
      film: film?.id,
      snackSeat: seat,
      atSeat: !!film?.armrest.children.length,
    }),
  }
}
export type CinemaVisit = ReturnType<typeof createCinemaVisit>
