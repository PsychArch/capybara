import { createRestaurant } from './restaurant.ts'
import { diningAt } from './layout.ts'
import { Admission } from './admission.ts'
import { createGate } from './gate.ts'
import './style.css'
import * as T from 'three'
import { setup } from './render.ts'
import { createCapybara, type Pose, type Treat } from './characters.ts'
import { playerLooks, type PlayerLook } from './playerLooks.ts'
import { createStations, type Station } from './stations.ts'
import { createExpress, type Express } from './express.ts'
import { createFilm } from './film.ts'
import { createLobby } from './lobby.ts'
import { caption, type FilmId, type Snack } from './screenings.ts'
import { Movement, closestSeat } from './motion.ts'
import { createCrowd } from './crowd.ts'
import { park } from './park.ts'
import { horizon } from './horizon.ts'
import { occlusion, shadow } from './materials.ts'
import { clamp, spawn, obstacles, distance, entryRadius, shop, counter, cinemaInteraction, popcornStand, offset } from './layout.ts'
import { flavors } from './popcorn.ts'
import { paints, type Paint } from './bumpers.ts'
import { createBumpers, type Bumpers } from './bumperRide.ts'
import { createTrapeze, type Trapeze } from './trapezeRide.ts'
import { practiceAt } from './trapeze.ts'
import { createMaps } from './map.ts'
import { createGlowGrove, type GlowGrove } from './glowGrove.ts'
import { changingRoom } from './changingRoom.ts'
import { landing, island, room, cubbyAt, SwimDay, shower, type Wash } from './lagoon.ts'
import { waterPlay } from './waterPlay.ts'
import { ParkAudio } from './audio.ts'
import { createStick, pressOnTouch, touchPrompt, trackTouch } from './touch.ts'

const get = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E
const canvas = get<HTMLCanvasElement>('game'),
  menu = get<HTMLDialogElement>('menu')
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
const { sin, cos, PI } = Math
const atan = (x: number, z: number) => Math.atan2(x, z)
const angleDiff = (a: number, b: number) => atan(sin(a - b), cos(a - b))
const manual = import.meta.env.DEV && new URLSearchParams(location.search).has('qa')
async function loading(n: number, detail: string) {
  get('stage').textContent = detail
  document.querySelector('progress')!.value = n
  await frame()
}
async function choosePlayer(renderer: T.WebGLRenderer) {
  const picker = get<HTMLDialogElement>('players')
  const studio = new T.Scene()
  const light = new T.DirectionalLight(0xffedd2, 2.2)
  light.position.set(-3, 5, 4)
  studio.add(light, new T.HemisphereLight(0xffffff, 0xffdfbf, 2))
  const portrait = new T.OrthographicCamera(-1.02, 1.02, 1.28, -1.02, 0.1, 10)
  portrait.position.set(0, 1.42, 4)
  portrait.lookAt(0, 1.02, 0)
  const players = playerLooks.map((look) => createCapybara(0, 'player', look))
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
  // The other five previews leave the scene now; release their skinned geometry.
  players.forEach((player, i) => {
    if (i === index) return
    player.root.traverse((object) => {
      if (object instanceof T.SkinnedMesh) object.geometry.dispose()
    })
  })
  return { hero: players[index], day: new SwimDay() }
}

const stick = createStick(get('stick'))
const touching = trackTouch(() => stick.reset())
pressOnTouch(get('hud'))

async function start() {
  await Promise.all([document.fonts.load('700 36px Fredoka'), document.fonts.load('900 22px Nunito')])
  const { scene, cam, configure, render, renderer } = setup(canvas)
  const { hero, day } = await choosePlayer(renderer)
  const audio = new ParkAudio()
  const map = createMaps()
  let quality = 1
  function setQuality(q: number) {
    quality = q
    configure(q)
    document.querySelectorAll('#quality button').forEach((b, i) => {
      b.classList.toggle('active', i === q)
      b.setAttribute('aria-pressed', String(i === q))
    })
  }
  setQuality(manual && location.search.includes('low') ? 0 : 1)
  await loading(17, 'Planting the mandarin trees…')
  const sky = horizon(scene)
  const world = park(scene)
  const admission = new Admission()
  const updateGate = createGate(scene)
  let welcomeUntil = -1
  const { popcorn } = world
  await loading(41, 'Polishing the carousel…')
  const slide = createGlowGrove(scene)
  const cabins = new T.Group()
  scene.add(cabins)
  const { curtain, wash } = changingRoom(cabins)
  let washing: Wash | '' = ''
  let washUntil = 0
  // The bank is too narrow for the usual camera collision distance.
  const cabinBounds = new T.Box3().setFromObject(cabins)
  // The shower and its overhead sign are separate from the opaque cubbies.
  cabinBounds.min.z = room.z - 3 * room.bay
  const sight = new T.Ray()
  let changing: { z: number; start: number; from: T.Vector3; suit: boolean } | undefined
  const water = waterPlay(scene, audio)
  const bumpers = createBumpers(scene, audio)
  const trapeze = createTrapeze(scene, audio)
  const stations = [...createStations(scene), createExpress(scene), slide, bumpers, trapeze]
  const motion = new Movement()
  const screenings = new Map<FilmId, ReturnType<typeof createFilm>>()
  const subtitles = get('subtitles')
  let film: ReturnType<typeof createFilm> | undefined,
    snackSeat: Snack | undefined,
    movieTime = -1
  type Attraction = Station | Express | GlowGrove | Bumpers | Trapeze
  await loading(67, 'Welcoming the guests…')
  const crowd = createCrowd(scene)
  const vendor = createCapybara(40, 'vendor')
  const p = hero.root.position
  const employee = offset(shop, 0, 1.68)
  vendor.root.position.set(employee.x, 0.12, employee.z)
  vendor.root.rotation.y = shop.yaw
  p.set(spawn.x, 0, spawn.z)
  hero.root.rotation.set(0, PI, 0, 'YXZ')
  const foot = shadow(occlusion(), 0, 0, 1.37, 1.25)
  scene.add(hero.root, vendor.root, foot)
  const keys = new Set<string>()
  const pointers = new Map<number, { x: number; y: number }>()
  function releaseControls() {
    keys.clear()
    pointers.clear()
    stick.reset()
  }
  let t = 0,
    yaw = 0,
    pitch = -0.078,
    zoom = 4.98,
    facing = PI,
    muted = false,
    watchingPopper = false
  let treat: Treat | undefined
  let takeaway: T.Group | undefined
  const dining = createRestaurant(scene, audio, item => {
    takeaway = item
    hero.setTreat(item)
    if (distance(p, counter) < 3.4) serveUntil = t + 1.75
  }, () => {
    cam.clearViewOffset()
    motion.stand(p)
    // Step into the aisle beside the table.
    p.x = 36
    yaw = PI
    pitch = 0.14
  }, () => water.tag.start())
  let active: Attraction | undefined,
    waveUntil = -1,
    splashUntil = -1,
    shakeUntil = -1,
    eatingUntil = -1,
    serveUntil = -1
  let rideYaw = 0,
    ridePitch = 0,
    rideZoom = 1,
    onboard = false
  let prevPrompt = '',
    promptMode = false,
    filmPromptUntil = 4,
    travel = 0
  const anchor = new T.Vector3(),
    startPos = new T.Vector3(),
    look = new T.Vector3()
  const temp = new T.Vector3(),
    rotation = new T.Quaternion()
  const bearing = () => Math.atan2(cam.position.x - look.x, cam.position.z - look.z)
  function nearby() {
    if (practiceAt(p)) return trapeze
    return stations.find((r) => distance(r.entry, p) < entryRadius)
  }
  function choiceDialog<T extends string>(id: string, options: readonly T[], confirm: (value: T) => void) {
    const dialog = get<HTMLDialogElement>(id)
    const submit = dialog.querySelector<HTMLButtonElement>('.confirm')!
    const list = dialog.querySelector('.choices')!
    let selected: T | undefined
    const choices = options.map((option) => {
      const button = document.createElement('button')
      button.className = option
      button.appendChild(document.createElement('span')).textContent = option
      button.onclick = () => {
        selected = option
        choices.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
        submit.disabled = false
      }
      list.append(button)
      return button
    })
    dialog.querySelector<HTMLButtonElement>('.close')!.onclick = () => dialog.close()
    submit.onclick = () => {
      if (!dialog.open || !selected) return
      dialog.close()
      confirm(selected)
    }
    return {
      dialog,
      show() {
        releaseControls()
        selected = undefined
        submit.disabled = true
        choices.forEach((b) => b.setAttribute('aria-pressed', 'false'))
        dialog.showModal()
      },
    }
  }
  const flavorMenu = choiceDialog('popcorn', flavors, (flavor) => {
    popcorn.start(flavor)
    watchingPopper = true
  })
  const carMenu = choiceDialog('bumper-menu', Object.keys(paints) as Paint[], (color) => {
    bumpers.arrive(color)
    board(bumpers)
  })
  for (const [name, color] of Object.entries(paints))
    get('paints').querySelector<HTMLElement>('.' + name)!.style.setProperty('--paint', color)
  function screening(id: FilmId) {
    if (!screenings.has(id)) screenings.set(id, createFilm(id))
    return screenings.get(id)!
  }
  function previewSeats() {
    const candy = screening('candy')
    candy.update(-1, cam.aspect)
    candy.render(renderer)
  }
  const lobby = createLobby(playFilm, previewSeats)
  addEventListener('resize', () => {
    if (lobby.previewing()) previewSeats()
    // Resizing clears the canvas. Rotating a phone must not blank a paused park.
    else if (menu.open || choosing()) draw()
  })
  const choosing = () => flavorMenu.dialog.open || carMenu.dialog.open || lobby.choosing()
  function board(station: Attraction) {
    active = station
    get('hud').classList.add('aboard')
    get('hud').classList.toggle('driving', station === bumpers)
    stick.reset()
    startPos.copy(p)
    rideYaw = ridePitch = 0
    rideZoom = 1
    waveUntil = -1
    hero.setTreat()
  }
  function serve(snack: Treat) {
    audio.effect('treat')
    treat = snack
    hero.setTreat(treat)
    facing = yaw + 0.48
  }
  function playFilm(id: FilmId, seat?: Snack) {
    film = screening(id)
    snackSeat = seat
    if (treat && treat !== 'ice cream') {
      hero.setTreat()
      treat.bucket.position.set(0, 0, 0)
      treat.bucket.rotation.set(0, 0, 0)
      film.armrest.add(treat.bucket)
    }
    movieTime = 0
    filmPromptUntil = 4
    get('hud').classList.add('watching')
    releaseControls()
    audio.film(0, id)
  }
  function finishFilm() {
    if (treat && treat !== 'ice cream') hero.setTreat(treat)
    movieTime = -1
    audio.film(-1)
    film = undefined
    snackSeat = undefined
    subtitles.hidden = true
    subtitles.textContent = ''
    lobby.show()
    get('hud').classList.remove('watching')
    releaseControls()
  }
  function interact() {
    if (active === trapeze) {
      trapeze.run.interact()
      return
    }
    if (active || eatingUntil > t || motion.airborne || movieTime >= 0) return
    if (admission.pass !== 'stub') {
      const action = admission.interact(p)
      if (!action) return
      const paper = get('ticket')
      paper.hidden = false
      paper.textContent = action === 'buy' ? 'Park ticket' : 'Ticket stub ✓'
      if (action === 'check') {
        paper.classList.add('stub')
        welcomeUntil = t + 3
      }
      audio.effect('wave')
      return
    }
    if (motion.seat) {
      motion.stand(p)
      return
    }
    if (motion.wet) {
      motion.toggleTube()
      audio.effect('splash')
      return
    }
    motion.stop()
    const spot = day.interaction(p)
    if (spot) {
      if (!spot.action) return
      if (spot.action !== 'change') {
        washing = spot.action
        washUntil = t + 1.45
        if (washing === 'shower') {
          p.set(shower.x, 0, shower.z)
          audio.effect('splash')
        } else shakeUntil = t + 0.8
        return
      }
      const z = spot.z
      changing = { z, start: t, from: p.clone(), suit: !day.swimsuit }
      waveUntil = -1
      releaseControls()
      yaw = PI / 2
      pitch = 0.1
      facing = -PI / 2
      return
    }
    const service = diningAt(p)
    if (service && !treat && !takeaway) {
      releaseControls()
      if (service !== 'window') {
        motion.sit(p, { x: service.x, z: service.z - 1, height: 0.54, yaw: 0, kind: 'chair' })
        facing = 0
        audio.effect('sit')
      }
      dining.open(service)
      return
    }
    const station = nearby()
    const seat = closestSeat(p)
    const cinema = cinemaInteraction(p)
    if (station) {
      if ('round' in station) carMenu.show()
      else {
        station.arrive(p)
        audio.effect('board')
        board(station)
      }
    } else if (cinema === 'popcorn' && !treat && !takeaway) {
      const serving = popcorn.take()
      if (serving) {
        watchingPopper = false
        serve(serving)
      } else if (popcorn.machine.phase === 'idle') {
        flavorMenu.show()
      }
    } else if (cinema === 'movie') {
      releaseControls()
      lobby.show()
    } else if (seat) {
      waveUntil = -1
      releaseControls()
      motion.sit(p, seat)
      facing = seat.yaw
      yaw = seat.kind === 'lounger' ? 0.13 : seat.yaw + 0.45
      pitch = seat.kind === 'lounger' ? 0.07 : 0.038
      audio.effect('sit')
    } else if (distance(p, counter) < 3.4 && !treat && !takeaway) {
      releaseControls()
      dining.open('creamery')
    }
  }
  function eat() {
    if (takeaway && !motion.wet && !active && !motion.airborne && movieTime < 0 && !washing && !changing) {
      dining.take(dining.first)
      return
    }
    if (motion.wet || active || !treat || eatingUntil > t || motion.airborne || movieTime >= 0) return
    eatingUntil = t + 2.16
    if (!motion.seat) facing = atan(cam.position.x - p.x, cam.position.z - p.z) + 0.58
    waveUntil = -1
    audio.effect('eat')
  }
  function exit(completed = false) {
    if (!active) return
    const station = active
    if (station === trapeze && completed) p.copy(trapeze.mount.position)
    else p.set(station.entry.x, 0, station.entry.z)
    station.reset()
    if (station === bumpers) {
      releaseControls()
      get('countdown').textContent = ''
    }
    if ('ride' in station) station.ride.passengerView?.(false)
    cam.up.set(0, 1, 0)
    hero.root.rotation.set(0, 0, 0)
    get('hud').classList.remove('aboard', 'driving')
    hero.root.visible = true
    onboard = false
    facing = station.data.yaw
    yaw = station.data.yaw
    pitch = 0.045
    active = undefined
    if (station === slide && completed) {
      p.set(landing.x, -0.72, landing.z)
      motion.step(p, 0, 0, 0, false)
      yaw = Math.PI / 2 + 0.65
      facing = -Math.PI / 2
      pitch = 0.19
      shakeUntil = t + 0.76
      water.splash(p, t, 1.92)
    }
    hero.root.rotation.y = facing
    hero.setTreat(motion.wet ? undefined : takeaway ?? treat)
    audio.train(-1)
    audio.effect('leave')
  }
  const userInput = () => audio.unlock()
  // Safari only accepts the end of a touch, and suspends sound when the app is left.
  for (const event of ['pointerdown', 'pointerup', 'keydown']) document.addEventListener(event, userInput)
  function mute() {
    muted = !muted
    audio.setMuted(muted)
    get('audio').classList.toggle('muted', muted)
    const label = muted ? 'Enable sound' : 'Mute sound'
    get('audio').setAttribute('aria-label', label)
    get('audio').title = label + ' (M)'
  }
  function setMenu(open: boolean, isMap = false) {
    releaseControls()
    if (open) {
      get('resume').textContent = movieTime >= 0 ? 'Resume film' : active ? 'Resume ride' : 'Back to the park'
      get('parkmap').hidden = !isMap
      get('settings').hidden = isMap
      if (isMap) map.large(p, bearing())
      menu.showModal()
    } else {
      menu.close()
      ;(document.activeElement as HTMLElement)?.blur()
    }
    audio.setPaused(open)
  }
  menu.oncancel = (e) => {
    e.preventDefault()
    setMenu(false)
  }
  menu.addEventListener('click', (e) => {
    if (e.target === menu && !menu.matches(':hover')) setMenu(false)
  })
  get('pause').onclick = get('help').onclick = () => setMenu(true)
  get('map').onclick = () => setMenu(true, true)
  get('resume').onclick = menu.querySelector<HTMLButtonElement>('.close')!.onclick = () => setMenu(false)
  get('audio').onclick = mute
  get('full').onclick = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen()
  }
  if (!document.fullscreenEnabled) get('full').hidden = true
  document
    .querySelectorAll<HTMLButtonElement>('#quality button')
    .forEach((el, i) => (el.onclick = () => setQuality(i)))
  addEventListener('keydown', (e) => {
    if (dining.dialog.open) {
      if (e.code === 'KeyM' && !e.repeat) mute()
      return
    }
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement && dining.pack.contains(e.target)) return
    if (e.altKey || e.ctrlKey || e.metaKey || choosing()) return
    if (e.repeat) {
      if (e.code === 'Tab' || e.code === 'Escape' || e.code === 'Space') e.preventDefault()
      return
    }
    if (menu.open) {
      if (movieTime >= 0 && e.code === 'Space') {
        e.preventDefault()
        setMenu(false)
        return
      }
      if (e.code === 'KeyH' || (e.code === 'Tab' && !get('parkmap').hidden)) {
        e.preventDefault()
        setMenu(false)
      }
      return
    }
    if (movieTime >= 0) {
      if (e.code === 'Tab') e.preventDefault()
      if (e.code === 'Escape') {
        e.preventDefault()
        finishFilm()
      }
      if (e.code === 'KeyM') mute()
      if (e.code === 'KeyP') get('hud').hidden = !get('hud').hidden
      if (e.code === 'KeyH' || e.code === 'Space') {
        e.preventDefault()
        setMenu(true)
      }
      return
    }
    if ((changing || washing) && ['KeyE', 'KeyF', 'Space'].includes(e.code)) return
    if (e.code === 'Space') {
      watchingPopper = false
      e.preventDefault()
      if (!active && eatingUntil < t) {
        if (motion.wet) {
          if (t >= splashUntil) {
            splashUntil = t + 0.52
            water.splash(p, t)
            water.greet(p, t, true)
          }
          return
        }
        if (motion.seat) motion.stand(p)
        if (motion.jump()) {
          waveUntil = -1
          audio.effect('jump')
        }
      }
      return
    }
    if (e.code === 'KeyB' || e.code === 'KeyN') {
      if (takeaway && !motion.wet && !active && !motion.airborne && !changing && !washing)
        dining.take(e.code === 'KeyB' ? 'food' : 'drink')
      return
    }
    if (e.code === 'KeyT') water.tag.active = false
    keys.add(e.code)
    if (e.code === 'Tab') {
      e.preventDefault()
      setMenu(true, true)
    }
    if (e.code === 'Escape') {
      e.preventDefault()
      if (active) exit()
      else if (motion.seat) motion.stand(p)
      else setMenu(true)
    }
    if (e.code === 'KeyH') setMenu(true)
    if (e.code === 'KeyP') get('hud').hidden = !get('hud').hidden
    if (e.code === 'KeyM') mute()
    if (e.code === 'KeyE') interact()
    if (e.code === 'KeyC' && active?.phase === 'riding') {
      onboard = !onboard
      rideYaw = ridePitch = 0
    }
    if (e.code === 'KeyF' && active === trapeze && trapeze.run.stage === 'seated') {
      trapeze.run.wave()
      audio.effect('wave')
    }
    if (e.code === 'KeyF' && !active && eatingUntil < t && !motion.airborne) {
      watchingPopper = false
      const target = water.greet(p, t) ?? crowd.wave(p)
      waveUntil = t + 1.68
      audio.effect('wave')
      if (!motion.seat) facing = target ? atan(target.x - p.x, target.z - p.z) : yaw
    }
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => {
    releaseControls()
  })
  function press(code: string) {
    if (code === 'Tap') eat()
    else {
      window.dispatchEvent(new KeyboardEvent('keydown', { code }))
      window.dispatchEvent(new KeyboardEvent('keyup', { code }))
    }
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('#touch button'))
    button.onpointerdown = () => press(button.dataset.key!)
  canvas.onpointerdown = (e) => {
    if (movieTime >= 0) filmPromptUntil = movieTime + 4
    if (changing || movieTime >= 0 || (e.button !== 0 && e.button !== 2)) return
    travel = pointers.size ? Infinity : 0
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.oncontextmenu = (e) => e.preventDefault()
  const spread = () => {
    const [a, b] = pointers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.onpointermove = (e) => {
    const from = pointers.get(e.pointerId)
    if (!from) return
    watchingPopper = false
    const dx = e.clientX - from.x,
      dy = e.clientY - from.y
    const before = pointers.size > 1 ? spread() : 0
    from.x = e.clientX
    from.y = e.clientY
    if (before) {
      const pinch = before / spread()
      if (active) rideZoom = clamp(rideZoom * pinch, 0.69, 1.8)
      else zoom = clamp(zoom * pinch, 2.35, 10.2)
      return
    }
    travel += Math.abs(dx) + Math.abs(dy)
    const turn = e.pointerType === 'mouse' ? 1 : 1.5
    if (active) {
      rideYaw -= dx * 0.006 * turn
      ridePitch = clamp(ridePitch + dy * 0.004 * turn, -0.3, 0.55)
    } else {
      yaw -= dx * 0.005 * turn
      pitch = clamp(pitch + dy * 0.004 * turn, -0.166, 0.94)
    }
  }
  canvas.onpointerup = (e) => {
    if (pointers.delete(e.pointerId) && travel <= (e.pointerType === 'mouse' ? 5 : 10) && e.button === 0) eat()
  }
  canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
  canvas.onwheel = (e) => {
    e.preventDefault()
    if (movieTime >= 0) return
    watchingPopper = false
    if (active) rideZoom = clamp(rideZoom + e.deltaY * 0.001, 0.69, 1.8)
    else zoom = clamp(zoom + e.deltaY * 0.004, 2.35, 10.2)
  }
  const key = (...binding: string[]) => Number(binding.some((k) => keys.has(k)))
  function ground(dt: number, u: number, v: number): Pose {
    if (washing) {
      if (t >= washUntil) {
        day.finishWash(washing)
        washing = ''
      }
      wash(washing, p, t)
      return 'idle'
    }
    if (changing) {
      const { z, start, from, suit } = changing
      const elapsed = t - start
      // Mirror the entry on exit. Only switch geometry behind a closed curtain.
      const phase = Math.min(elapsed, 2.2 - elapsed)
      const inside = clamp((phase - 0.2) / 0.48, 0, 1)
      curtain(z, clamp(Math.min(phase, 0.9 - phase) / 0.2, 0, 1))
      if (elapsed >= 1.1 && day.swimsuit !== suit) {
        day.change(suit)
        hero.setSwimsuit(suit)
        facing = PI / 2
      }
      p.set(room.front - 0.65, 0, z).lerp(from, 1 - inside)
      if (elapsed >= 2.2) changing = undefined
      return inside > 0 && inside < 1 ? 'walk' : 'idle'
    }
    const run = key('ShiftLeft', 'ShiftRight') || stick.run
    if (eatingUntil > 0 && t >= eatingUntil) {
      treat = undefined
      hero.setTreat()
      eatingUntil = -1
    }
    if (t < eatingUntil) return motion.seat ? 'sitEat' : 'eat'
    const x = u * cos(yaw) + v * sin(yaw),
      z = v * cos(yaw) - u * sin(yaw)
    const jumping = motion.airborne
    const wet = motion.wet
    motion.step(p, dt, x, z, !!run)
    admission.constrain(p)
    // Keep the suit's shoulders above the opaque waterline even at the bottom of a stroke.
    if (day.swimsuit && motion.wet && !motion.tube) p.y += 0.24 * motion.depth
    if (wet !== motion.wet) {
      hero.setTreat(motion.wet ? undefined : takeaway ?? treat)
      if (motion.wet) water.splash(p, t, jumping ? 1.43 : 0.58)
    }
    if (motion.wet) {
      if (u || v) facing = atan(x, z)
      else if (waveUntil < t && motion.driftHeading !== undefined) facing = motion.driftHeading
      if (motion.tube) return waveUntil > t ? 'sitWave' : splashUntil > t ? 'joy' : 'sit'
      if (splashUntil > t) return 'splash'
      if (waveUntil > t) return 'wave'
      return motion.depth < 0.58 ? (u || v ? 'walk' : 'idle') : 'swim'
    }
    if (motion.seat) return waveUntil > t ? 'sitWave' : 'sit'
    if (jumping && !motion.airborne) audio.effect('land')
    if (u || v) {
      watchingPopper = false
      facing = atan(x, z)
      waveUntil = -1
    }
    if (motion.airborne) return 'jump'
    if (motion.landing) return 'land'
    if (u || v) return run ? 'run' : 'walk'
    return waveUntil > t ? 'wave' : 'idle'
  }
  function aboard(r: Attraction): Pose {
    if ('round' in r || 'run' in r) {
      p.copy(anchor)
      r.mount.getWorldQuaternion(rotation)
      if ('run' in r) return r.run.pose
      return r.round.cars[0].spin > 0.45 ? 'joy' : 'sit'
    }
    if ('tunnel' in r) {
      p.lerpVectors(startPos, anchor, r.boarding)
      facing = slide.data.yaw + PI
      rotation.copy(slide.mount.quaternion)
      return r.phase === 'boarding' ? 'walk' : r.progress < 0.25 ? 'idle' : r.progress > 0.92 ? 'joy' : 'sit'
    }
    const { entry, data } = r
    const u = r.boarding
    if (r.phase === 'docking') {
      const f = clamp(1 - distance(p, entry) / 3.2)
      facing = atan(entry.x - p.x, entry.z - p.z)
      if (f > 0.96) facing = data.yaw + PI
      const s = r.approach
      p.set(startPos.x * (1 - s) + entry.x * s, 0, startPos.z * (1 - s) + entry.z * s)
      return f > 0.96 ? 'idle' : 'walk'
    }
    p.set(entry.x, 0, entry.z)
    if (data.kind === 'coaster') p.lerpVectors(startPos, anchor, u)
    else p.lerp(anchor, u)
    p.y += sin(u * PI) * 0.55
    const a = r.mount.getWorldQuaternion(rotation)
    const face = temp.set(0, 0, 1).applyQuaternion(a)
    if (data.kind === 'coaster') {
      facing = atan(face.x, face.z)
      if (u < 0.84) return 'walk'
      return r.phase === 'riding' && anchor.y > 6 ? 'joy' : 'sit'
    }
    facing = atan(face.x, face.z) + (r.phase === 'boarding' ? (1 - u) * PI : 0)
    if (u < 0.84) return u > 0.01 ? 'walk' : 'idle'
    return r.phase === 'riding' && sin(t * 1.7) > 0.15 ? 'joy' : 'sit'
  }
  function camera() {
    if (dining.seated) {
      const side = p.x < 36 ? 1 : -1
      // Short screens keep the menu beside the table. Narrow ones put it underneath.
      const short = innerHeight <= 500 && innerWidth > innerHeight
      const compact = !short && (innerWidth <= 760 || cam.aspect <= 1)
      const portrait = cam.aspect < 0.8
      cam.setViewOffset(innerWidth, innerHeight, compact ? 0 : short ? innerWidth * 0.25 : 215, compact ? innerHeight * 0.19 : 0, innerWidth, innerHeight)
      cam.position.set(p.x - side * 1.38, 2.68, p.z + (portrait ? 5.5 : 3.75))
      look.set(p.x + side * 0.42, 0.85, p.z + 0.56)
      cam.lookAt(look)
      return
    }
    if (changing) {
      cam.position.set(room.front + 5, 2, changing.z)
      cam.lookAt(room.front, 1.55, changing.z)
      return
    }
    hero.root.visible = !watchingPopper
    if (watchingPopper) {
      const from = offset(popcornStand, 0, Math.max(3.05, 3.2 / cam.aspect))
      cam.position.set(from.x, 2.53, from.z)
      look.set(popcornStand.x, 1.99, popcornStand.z)
      cam.lookAt(look)
      return
    }
    if (active && ('round' in active || 'run' in active)) {
      hero.root.visible = !onboard
      active.camera(cam, look, anchor, onboard, rideYaw, ridePitch, rideZoom)
      return
    }
    const seatedHeight = motion.seat?.kind === 'lounger' ? 1.58 : 1.32
    const h = motion.wet ? (motion.tube ? 1.28 : 1.12) : motion.seat ? seatedHeight : 1.9 + (active ? 0 : p.y * 0.41)
    let d = motion.seat ? Math.min(zoom, 4.05) : zoom
    // Sweep the view back from the character so buildings and trees cannot hide them.
    for (const o of obstacles) {
      const x = o.x - p.x,
        z = o.z - p.z,
        r = o.r + 0.18
      const forward = x * sin(yaw) + z * cos(yaw),
        side = x * cos(yaw) - z * sin(yaw)
      if (forward <= 0 || Math.abs(side) > r) continue
      const hit = forward - Math.sqrt(r * r - side * side)
      if (hit > 0 && hit < d && h + hit * Math.tan(pitch) < o.h + 0.16) d = hit
    }
    if (!active && p.x > island.left) d = slide.clearance(p, h, yaw, pitch, d)
    const distance = Math.max(1.02, d) * cos(pitch)
    const aim = Math.min(h, 0.78 + d * 0.38)
    cam.position.set(
      p.x + distance * sin(yaw),
      Math.max(0.55, aim + d * (sin(pitch) + 0.059) + Math.max(0, 3 - d) * 0.44),
      p.z + distance * cos(yaw),
    )
    look.set(p.x, aim, p.z)
    // Keep the room intact. Raise an obstructed view over the bank without
    // changing the heading used by the movement controls.
    if (!active && p.x > 30) {
      sight.set(cam.position, temp.subVectors(look, cam.position).normalize())
      const hit = sight.intersectBox(cabinBounds, temp)
      if (cabinBounds.containsPoint(cam.position) || (hit && hit.distanceTo(cam.position) < distance)) {
        const reach = sin(yaw) < 0 ? clamp((p.x - room.front - 0.3) * 0.8, 0.15, 1.8) : 1.8
        cam.position.set(p.x + reach * sin(yaw) + 0.75 * cos(yaw) ** 2, 6, p.z + reach * cos(yaw))
      }
    }
    if (active) {
      const r = active
      const first = onboard && r.phase === 'riding'
      hero.root.visible = !first
      if ('tunnel' in r) {
        r.camera(cam, first, rideYaw, ridePitch, rideZoom)
        return
      }
      if (!('ride' in r)) {
        // Use the car's basis (including roll) for a horizon that banks with the train.
        r.mount.getWorldQuaternion(rotation)
        const forward = temp.set(0, 0, 1).applyQuaternion(rotation)
        cam.up.set(0, 1, 0).applyQuaternion(rotation)
        if (first) {
          cam.position.copy(anchor).addScaledVector(cam.up, 1.07).addScaledVector(forward, 0.22)
          look
            .set(Math.sin(rideYaw), -Math.tan(0.08 + ridePitch), Math.cos(rideYaw))
            .applyQuaternion(rotation)
            .add(cam.position)
        } else {
          const a = rideYaw - 0.51
          const distance = 4.85 * rideZoom
          cam.position
            .set(sin(a) * distance, 1.67 + ridePitch * distance, cos(a) * distance)
            .applyQuaternion(rotation)
            .add(anchor)
          look.copy(anchor).addScaledVector(cam.up, 0.54)
        }
        cam.lookAt(look)
        return
      }
      r.ride.passengerView?.(r.phase === 'riding' || r.boarding > 0.1)
      const wheel = r.data.kind === 'wheel',
        cup = r.data.kind === 'cups'
      const a = wheel ? 0.2 : r.phase === 'docking' ? r.data.yaw : atan(anchor.x - r.data.x, anchor.z - r.data.z)
      if (first) {
        const theta = (wheel ? Math.atan2(1 - anchor.x, 31) : facing) + rideYaw
        const dip = (wheel ? Math.atan2(anchor.y, 32) : 0.14) + ridePitch
        cam.position.copy(anchor)
        cam.position.y += wheel ? 1.15 : 1.035
        if (wheel) cam.position.z += 0.94
        look.set(cam.position.x + sin(theta), cam.position.y - Math.tan(dip), cam.position.z + cos(theta))
        cam.lookAt(look)
        return
      }
      const theta = a + rideYaw
      const view = (wheel ? 5.8 : cup ? 4.65 : 4.25) * rideZoom
      const y = wheel ? 0.93 : cup ? 2.34 : 1.61
      const blend = r.phase === 'docking' ? r.approach : r.phase === 'leaving' ? r.boarding : 1
      const centre = r.phase === 'docking' ? r.gatePosition : anchor
      const onRide = temp.set(
        centre.x + view * sin(theta),
        centre.y + y + view * ridePitch,
        centre.z + view * cos(theta),
      )
      cam.position.lerp(onRide, blend)
      look.lerp(temp.copy(centre).setY(centre.y + 0.48), blend)
    }
    cam.lookAt(look)
  }
  function showPrompt() {
    const prompt = get('prompt')
    prompt.hidden = !prevPrompt
    if (!promptMode) {
      prompt.innerHTML = prevPrompt
      return
    }
    const { text, actions } = touchPrompt(prevPrompt)
    prompt.replaceChildren()
    if (text) prompt.appendChild(document.createElement('span')).textContent = text
    for (const { code, label } of actions) {
      const button = document.createElement('button')
      button.textContent = label
      button.onclick = () => press(code)
      prompt.append(button)
    }
  }
  function hints() {
    const spot = day.interaction(p)
    const station = nearby()
    const cinema = cinemaInteraction(p)
    const service = diningAt(p)
    const eatPrompt = takeaway ? '<kbd>B</kbd> Bite · <kbd>N</kbd> Sip' : treat ? '<kbd>Click</kbd> Eat ' + (treat === 'ice cream' ? treat : treat.flavor + ' popcorn') : ''
    let label = ''
    if (movieTime >= 0) {
      label = movieTime < filmPromptUntil ? '<kbd>Space</kbd> Pause <kbd>Esc</kbd> Back to lobby' : ''
    } else if (active === trapeze) {
      label = trapeze.hint()
    } else if (active && 'round' in active) {
      const countdown = get('countdown')
      if (countdown.textContent !== active.round.countdown) countdown.textContent = active.round.countdown
      label = '<kbd>W S</kbd> Drive <kbd>A D</kbd> Steer <kbd>C</kbd> Camera <kbd>Esc</kbd> Exit'
    } else if (active) {
      const waiting = active.phase === 'boarding' || active.phase === 'docking'
      const toggle = '<kbd>C</kbd> ' + (onboard ? 'Outside' : 'Rider view')
      label = waiting
        ? 'Boarding ' + active.data.name + '…'
        : active.phase === 'riding'
          ? active.data.name + ' ' + toggle + ' <kbd>Esc</kbd> Exit'
          : 'Arriving at ' + active.data.name
    } else if (washing) label = washing === 'dry' ? 'Drying off…' : 'Showering…'
    else if (changing) label = 'Changing…'
    else if (motion.wet)
      label = '<kbd>E</kbd> ' + (motion.tube ? 'Leave tube' : 'Float in tube') + ' <kbd>Space</kbd> Splash'
    else if (t < eatingUntil || motion.airborne) label = ''
    else if (admission.pass !== 'stub') label = admission.prompt(p)
    else if (motion.seat) label = '<kbd>E</kbd> Stand up' + (eatPrompt ? ' ' + eatPrompt : '')
    else if (spot) label = (spot.action ? '<kbd>E</kbd> ' : '') + spot.label
    else if (service && !treat && !takeaway)
      label = '<kbd>E</kbd> ' + (service === 'window' ? dining.pickup : 'Sit · ' + service.name + ' table')
    else if (station === trapeze)
      label = practiceAt(p) ? '<kbd>E</kbd> Try the practice swing' : '<kbd>E</kbd> Climb · ' + station.data.name
    else if (station) label = '<kbd>E</kbd> Ride ' + station.data.name
    else if (cinema === 'popcorn' && !treat && !takeaway) {
      const { phase, flavor } = popcorn.machine
      label =
        phase === 'idle'
          ? '<kbd>E</kbd> Make popcorn'
          : phase === 'popping'
            ? 'Popping ' + flavor + ' popcorn…'
            : '<kbd>E</kbd> Pick up ' + flavor + ' popcorn'
    } else if (cinema === 'movie') label = '<kbd>E</kbd> Enter 5D Cinema'
    else if (closestSeat(p)) label = '<kbd>E</kbd> Sit down'
    else if (treat || takeaway) label = eatPrompt
    else if (distance(counter, p) < 3.4) label = '<kbd>E</kbd> Capy Creamery'
    if (!label && t < welcomeUntil) label = 'Ticket checked! Keep your stub · Choose any ride'
    dining.pack.hidden = !takeaway || !!active || motion.wet || movieTime >= 0 || !!washing || !!changing || motion.airborne
    const jump = get('jump')
    const action = motion.wet ? 'Splash' : 'Jump'
    if (jump.textContent !== action) jump.textContent = action
    const party = get('party')
    party.hidden = !water.tag.active || !!active || movieTime >= 0
    const message = motion.wet ? 'Splash with friends' : 'Tag on the deck · ' + water.tag.score
    if (!party.hidden && party.textContent !== message) party.textContent = message
    if (dining.dialog.open) label = ''
    if (label !== prevPrompt || promptMode !== touching()) {
      get('hud').classList.toggle('swimming', motion.wet)
      get('hud').classList.toggle('at-cubby', !!changing || cubbyAt(p) !== undefined)
      promptMode = touching()
      prevPrompt = label
      showPrompt()
    }
  }
  get('party').onclick = () => { water.tag.active = false }
  function kernelPop() {
    if (distance(p, popcornStand) < 10) audio.effect('pop')
  }
  let wasInside = false
  function advance(dt: number) {
    if (menu.open || choosing()) return
    if (film) {
      movieTime += dt
      if (movieTime >= film.duration) finishFilm()
      else audio.film(movieTime, film.id)
      return
    }
    t += dt
    dining.tick(t, dt, cam.position)
    popcorn.machine.step(dt, kernelPop)
    const u = clamp(key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft') + stick.x, -1, 1),
      v = clamp(key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp') + stick.y, -1, 1)
    for (const r of stations) r.update(t, dt, cam.position, -u, -v)
    let speed = 0
    if (active === slide && slide.tunnel && !wasInside) onboard = true
    wasInside = active === slide && slide.tunnel
    if (active) {
      const seat = active.mount
      seat.getWorldPosition(anchor)
      if (dt > 0) speed = anchor.distanceTo(p) / dt
      if (active.phase === 'running') exit(true)
    }
    const pose = active ? aboard(active) : ground(dt, u, v)
    if ((active?.data.kind === 'coaster' || active === slide || active === bumpers || active === trapeze) && active.boarding >= 0.84)
      hero.root.quaternion.copy(rotation)
    else hero.root.rotation.y += angleDiff(facing, hero.root.rotation.y) * (1 - Math.exp(-dt * 16))
    audio.train(active?.data.kind === 'coaster' && active.phase === 'riding' ? speed : -1)
    if (t < shakeUntil) hero.root.rotation.z = 0.19 * sin(36 * (shakeUntil - t)) * (shakeUntil - t)
    else if (!active) hero.root.rotation.z = 0
    camera()
    water.tick(t, dt, cam.position, p, motion.wet, motion.tube)
    if (motion.depth >= 0.58) day.swim()
    hero.setWet(washing === 'shower' || day.stage === 'rinsed' ? 1 : motion.depth)
    hero.update(t, dt, dining.biting ? (motion.seat ? 'sitEat' : 'eat') : pose, 0)
    foot.visible = !changing && !watchingPopper && !motion.wet && ((!active && !motion.seat) || p.y < 0.2)
    const size = motion.airborne ? 1 - 0.34 * p.y : 1
    foot.scale.set(1.37 * size, 1.25 * size, 1)
    foot.position.set(p.x, 0.032, p.z)
    crowd.update(t, dt, cam.position, p)
    updateGate(t, dt, cam.position, admission.pass === 'stub', admission.pass === 'none', admission.open)
    vendor.update(
      t,
      dt,
      t < serveUntil || sin(t * 0.64) > 0.76 ? 'wave' : 'talk',
      vendor.root.position.distanceTo(cam.position),
    )
    audio.update(
      t,
      p.x,
      p.z,
      bearing(),
      wasInside ? 'tunnel' : active ? 'ride' : motion.wet ? 'idle' : pose === 'walk' || pose === 'run' ? pose : 'idle',
    )
  }
  function draw() {
    if (lobby.choosing()) return
    if (film) {
      film.update(movieTime, cam.aspect, snackSeat)
      const line = caption(film.id, movieTime)
      if (subtitles.textContent !== line) {
        subtitles.textContent = line
        subtitles.hidden = !line
      }
      hints()
      film.render(renderer)
      return
    }
    water.render(t, quality, p, motion.wet)
    world.draw(t)
    sky(t, cam, quality > 0 && !(wasInside && onboard))
    map.small(p, bearing())
    hints()
    render()
  }
  await loading(92, 'Lighting up the park…')
  advance(1 / 60)
  draw()
  await frame()
  get('cover').hidden = true
  let last = performance.now()
  function animate(now: number) {
    const elapsed = clamp((now - last) * 0.001, 0, 0.15)
    last = now
    if (!menu.open && !choosing()) {
      const n = Math.ceil(elapsed * 45)
      for (let i = 0; i < n; i++) advance(elapsed / n)
      draw()
    }
    requestAnimationFrame(animate)
  }
  if (manual) {
    Object.assign(window, {
      parkTest: {
        go(x: number, z: number, heading = 0, tilt = 0.043, dist = 5.15) {
          watchingPopper = false
          motion.stand(p)
          motion.stop()
          p.set(x, 0, z)
          yaw = heading
          pitch = tilt
          zoom = dist
          facing = heading + PI
          hero.root.rotation.y = facing
        },
        step(seconds = 0, paint = true) {
          for (let i = 0; i < Math.ceil(seconds * 60); i++) advance(1 / 60)
          if (!seconds) advance(0)
          if (paint) draw()
          return {
            position: p.toArray(),
            time: t,
            movieTime,
            film: film?.id,
            snackSeat,
            tags: water.tag.score,
            seated: motion.seat?.kind,
            airborne: motion.airborne,
            depth: motion.depth,
            floating: motion.tube,
            swimsuit: day.swimsuit,
            stage: day.stage,
            rider: onboard,
            tunnel: wasInside,
            active: active?.data.kind,
            cars: active === bumpers ? bumpers.round.cars : undefined,
            phase: active?.phase,
            trapeze: active === trapeze ? trapeze.run.stage : undefined,
            pose: active === trapeze ? trapeze.run.pose : undefined,
            quality,
            treat: treat === 'ice cream' ? treat : treat?.flavor,
            popcorn: popcorn.machine.phase,
            atSeat: !!film?.armrest.children.length,
            muted,
            prompt: prevPrompt,
            calls: renderer.info.render.calls,
            tris: renderer.info.render.triangles,
          }
        },
      },
    })
  } else requestAnimationFrame(animate)
}
start().catch((e) => {
  console.error(e)
  get('stage').textContent = e.message
  document.querySelector('progress')!.hidden = true
})
