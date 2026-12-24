import * as T from 'three'
import { createPlayer } from '../characters/capybara.ts'
import { type PlayerName, players } from '../characters/look.ts'
import { append, get } from './dom.ts'

const portrait = { width: 320, height: 380 }

function createStudio() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xbdeee8)
  const light = new T.DirectionalLight(0xffedd2, 2.2)
  light.position.set(-3, 5, 4)
  scene.add(light, new T.HemisphereLight(0xffffff, 0xffdfbf, 2))
  const camera = new T.OrthographicCamera(-0.9, 0.9, 1.069, -1.069, 0.1, 10)
  camera.position.set(0, 1.4, 4)
  camera.lookAt(0, 0.94, 0)
  return { scene, camera }
}

/** Show a portrait of every player character and wait for a choice. */
export async function pickPlayer(renderer: T.WebGLRenderer) {
  const picker = get<HTMLDialogElement>('players')
  const form = picker.querySelector('form')!
  const { scene, camera } = createStudio()
  const cast = Object.entries(players).map(([key, { label }], i) => {
    const name = key as PlayerName
    const body = createPlayer(name)
    const card = append(form, 'button')
    card.value = name
    const canvas = append(card, 'canvas')
    Object.assign(canvas, portrait)
    card.append(label)
    return { name, body, canvas, turn: i % 2 ? -0.32 : 0.32 }
  })
  renderer.setSize(portrait.width, portrait.height, false)
  for (const { body, canvas, turn } of cast) {
    body.root.rotation.y = turn
    scene.add(body.root)
    renderer.render(scene, camera)
    canvas.getContext('2d')!.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height)
    scene.remove(body.root)
  }
  picker.oncancel = (e) => e.preventDefault()
  await new Promise<void>((resolve) => {
    picker.onclose = () => resolve()
    picker.showModal()
  })
  const { name, body } = cast.find((member) => member.name === picker.returnValue) ?? cast[0]
  return { body, player: players[name] }
}
