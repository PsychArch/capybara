import * as T from 'three'
import { createCapybara } from '../characters/capybara.ts'
import { character } from '../characters/look.ts'
import { playerLooks, type PlayerLook } from '../characters/playerLooks.ts'
import { get } from './dom.ts'

export async function pickPlayer(renderer: T.WebGLRenderer) {
  const picker = get<HTMLDialogElement>('players')
  const studio = new T.Scene()
  const light = new T.DirectionalLight(0xffedd2, 2.2)
  light.position.set(-3, 5, 4)
  studio.add(light, new T.HemisphereLight(0xffffff, 0xffdfbf, 2))
  const portrait = new T.OrthographicCamera(-1.02, 1.02, 1.28, -1.02, 0.1, 10)
  portrait.position.set(0, 1.42, 4)
  portrait.lookAt(0, 1.02, 0)
  const players = playerLooks.map((look) => createCapybara(character(look).look, false))
  renderer.setSize(320, 380, false)
  const cards = picker.querySelector<HTMLElement>('#player-cards')!
  const profile = picker.querySelector<HTMLElement>('#player-profile')!
  const pictures = new Map<string, string>()
  let viewing: PlayerLook | undefined
  cards.replaceChildren()
  playerLooks.forEach((look, i) => {
    const card = document.createElement('button')
    card.type = 'button'
    card.value = look.id
    card.className = 'player-card'
    card.style.setProperty('--card', '#' + look.card.toString(16).padStart(6, '0'))
    card.setAttribute('aria-label', `${look.givenName} ${look.title}. Open profile.`)
    const preview = document.createElement('canvas')
    preview.width = 320
    preview.height = 380
    preview.setAttribute('aria-hidden', 'true')
    const name = document.createElement('span')
    name.className = 'player-name'
    name.textContent = look.givenName
    const role = document.createElement('span')
    role.className = 'player-role'
    role.textContent = look.title
    card.append(preview, name, role)
    cards.append(card)
    const model = players[i].root
    studio.background = new T.Color(look.card)
    model.rotation.y = i % 2 ? -0.32 : 0.32
    studio.add(model)
    renderer.render(studio, portrait)
    preview.getContext('2d')!.drawImage(renderer.domElement, 0, 0, preview.width, preview.height)
    studio.remove(model)
    pictures.set(look.id, preview.toDataURL('image/png'))
    card.onclick = () => {
      viewing = look
      cards.hidden = true
      profile.hidden = false
      picker.classList.add('profiling')
      picker.scrollTop = 0
      get<HTMLImageElement>('profile-picture').src = pictures.get(look.id)!
      get<HTMLImageElement>('profile-picture').alt = 'Portrait of ' + look.givenName
      get('profile-english').textContent = look.name
      get('profile-name').textContent = look.givenName
      get('profile-gender').textContent = look.gender
      get('profile-age').textContent = `Age ${look.age}`
      get('profile-introduction').textContent = look.introduction
      get('profile-hobbies').textContent = look.hobbies
      get('profile-dream').textContent = look.dream
      get('profile-quote').textContent = look.quote ?? ''
      get('profile-secret').textContent = look.secret ?? ''
      get('profile-quote-fact').hidden = !look.quote
      get('profile-secret-fact').hidden = !look.secret
      get('player-confirm').textContent = `Pick ${look.givenName}!`
      profile.focus({ preventScroll: true })
    }
  })
  get('player-back').onclick = () => {
    profile.hidden = true
    cards.hidden = false
    picker.classList.remove('profiling')
    if (viewing) cards.querySelector<HTMLButtonElement>(`button[value="${viewing.id}"]`)?.focus({ preventScroll: true })
  }
  get('player-confirm').onclick = () => {
    if (viewing) picker.close(viewing.id)
  }
  picker.oncancel = (e) => e.preventDefault()
  await new Promise<void>((resolve) => {
    picker.onclose = () => resolve()
    picker.showModal()
  })
  const chosen = playerLooks.findIndex((look) => look.id === picker.returnValue)
  const index = Math.max(0, chosen)
  // The previews leave the scene now; release their skinned geometry.
  players.forEach((player) => {

    player.root.traverse((object) => {
      if (object instanceof T.SkinnedMesh) {
        object.geometry.dispose()
        object.skeleton.dispose()
      }
    })
  })
  const player = character(playerLooks[index])
  picker.replaceChildren()
  picker.onclose = null
  return { body: createCapybara(player.look), player }
}
