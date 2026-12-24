import { Admission } from '../admission/admission.ts'
import { createGate } from '../admission/gate.ts'
import { occlusion, shadow } from '../art/materials.ts'
import { detail } from '../art/quality.ts'
import { attractionCatalog } from '../attractions/catalog.ts'
import { ParkAudio } from '../audio/parkAudio.ts'
import { createCinemaVisit } from '../cinema/cinemaVisit.ts'
import { createPopcornVisit } from '../cinema/popcornVisit.ts'
import { heading, pi } from '../core/math.ts'
import { createCrowd } from '../crowd/crowd.ts'
import { createRestaurant } from '../dining/restaurant.ts'
import { viewTable } from '../dining/tableCamera.ts'
import { createIceCreamVendor } from '../dining/vendor.ts'
import { createChangingVisit } from '../lagoon/changingVisit.ts'
import { cubbyAt, SwimDay } from '../lagoon/swimDay.ts'
import { waterPlay } from '../lagoon/waterPlay.ts'
import { get } from '../ui/dom.ts'
import { createHud } from '../ui/hud.ts'
import { createMaps } from '../ui/map.ts'
import { createPauseMenu } from '../ui/pauseMenu.ts'
import { pickPlayer } from '../ui/playerPicker.ts'
import { createPrompt } from '../ui/prompt.ts'
import { createFullscreenButton, createMuteButton } from '../ui/tools.ts'
import { createStick, pressOnTouch, trackTouch } from '../ui/touch.ts'
import { horizon } from '../world/horizon.ts'
import { park } from '../world/park.ts'
import { spawn } from '../world/places.ts'
import type { Almanac } from './almanac.ts'
import { createActions } from './actions.ts'
import { atCounter, createActivities } from './activities.ts'
import { createControls } from './controls.ts'
import { type Graphics, saveGraphics } from './graphics.ts'
import { bindKeys } from './keys.ts'
import { createOnFoot } from './onFoot.ts'
import { Player } from './player.ts'
import { setup } from './renderer.ts'
import { createRideSession } from './rideSession.ts'
import { saveSurroundings } from './surroundings.ts'
import { WalkingCamera } from './walkingCamera.ts'

/** Build the park and connect its parts. Reports progress while it loads. */
export async function createGame(
  graphics: Graphics,
  almanac: Almanac,
  loading: (percent: number, detail: string) => Promise<void>,
) {
  const canvas = get<HTMLCanvasElement>('game')
  const stick = createStick(get('stick'))
  const touching = trackTouch(stick.reset)
  pressOnTouch(get('hud'))
  const { scene, cam: camera, configure, render, renderer } = setup(canvas)
  const picked = await pickPlayer(renderer)

  // Build the park with these settings, so that nothing is made twice.
  configure(graphics)
  const clock = { t: 0 }
  const audio = new ParkAudio()
  const map = createMaps()
  const player = new Player(picked.body, new SwimDay(picked.player.girl), clock)
  const { position: p, motion } = player
  p.set(spawn.x, 0, spawn.z)

  await loading(17, 'Planting the mandarin trees…')
  const sky = horizon(renderer, scene)
  const world = park(scene)
  const admission = new Admission()
  const updateGate = createGate(scene)

  await loading(41, 'Polishing the carousel…')
  const attractions = attractionCatalog.map((entry) => entry.create({ scene, audio }))
  const changing = createChangingVisit(scene, player, clock, audio)
  const water = waterPlay(scene, audio)

  await loading(67, 'Welcoming the guests…')
  const crowd = createCrowd(scene)
  const vendor = createIceCreamVendor(scene)
  const footShadow = shadow(occlusion(), 0, 0, 1.37, 1.25)
  scene.add(player.body.root, footShadow)

  const walking = new WalkingCamera(camera, attractions, changing.cabins)
  const { look } = walking
  /** The way the camera faces, for the maps and the sound. */
  const bearing = () => heading(camera.position.x - look.x, camera.position.z - look.z)

  const hud = createHud(() => (water.tag.active = false))
  const mute = createMuteButton((muted) => audio.setMuted(muted))
  createFullscreenButton()
  const controls = createControls(canvas, stick, {
    orbit: () => (cinema.watching ? undefined : rides.active ? rides.orbit : walking.orbit),
    ready: () => !changing.changing && !cinema.watching,
    pressed: () => cinema.showPrompt(),
    looked: stopWatchingPopper,
    tapped: () => press('Tap'),
  })

  const rides = createRideSession(attractions, {
    player,
    camera,
    walking,
    clock,
    audio,
    controls,
    hud,
    splashDown() {
      if (motion.icy) {
        // Slide on across the ice.
        motion.push(-6.5, 0)
        audio.effect('skate')
        return
      }
      player.start('shake', 0.76)
      water.splash(p, clock.t, 1.92)
    },
  })
  const cinema = createCinemaVisit(renderer, camera, player, audio, (watching) => {
    hud.mark('watching', watching)
    controls.release()
  })
  const popcorn = createPopcornVisit(world.popcorn, player, audio, controls, (treat) => {
    audio.effect('treat')
    player.treat = treat
    player.showTreat()
    player.facing = walking.orbit.yaw + 0.48
  })
  function stopWatchingPopper() {
    popcorn.watching = false
  }
  const dining = createRestaurant(scene, audio, {
    carry(tray) {
      player.takeaway = tray
      player.body.setTreat(tray)
      if (atCounter(player)) vendor.serve(clock.t)
    },
    leave() {
      camera.clearViewOffset()
      player.stand()
      // Step into the aisle beside the table.
      p.x = 36
      walking.orbit.set(pi, 0.14)
    },
    party: () => water.tag.start(),
  })
  const onFoot = createOnFoot({
    player,
    walking,
    clock,
    controls,
    audio,
    admission,
    water,
    moved: stopWatchingPopper,
  })
  const activities = createActivities({
    player,
    walking,
    clock,
    controls,
    audio,
    hud,
    admission,
    changing,
    dining,
    rides,
    popcorn,
    cinema,
  })
  const actions = createActions({ player, camera, walking, clock, audio, rides, dining, water, crowd })
  const menu = createPauseMenu({
    opened: controls.release,
    pause: (paused) => audio.setPaused(paused),
    drawMap: () => map.large(p, bearing()),
    resumeLabel: () => (cinema.watching ? 'Resume film' : rides.active ? 'Resume ride' : 'Back to the park'),
    setGraphics(next) {
      configure(next)
      saveGraphics(next)
      // Resizing clears the canvas, and the park behind the menu is a preview.
      draw()
    },
    almanac,
    setSurroundings(next) {
      almanac.pick(next)
      saveSurroundings(next)
      draw()
    },
  })
  menu.graphics.show(graphics)
  const choosing = () => popcorn.menu.open || rides.choosing || cinema.choosing
  const press = bindKeys({
    player,
    controls,
    hud,
    menu,
    mute,
    actions,
    activities,
    rides,
    cinema,
    changing,
    dining,
    choosing,
    stopWatchingPopper,
    endParty: () => (water.tag.active = false),
  })
  const prompt = createPrompt(press)

  // Safari only accepts the end of a touch, and suspends sound when the app is left.
  for (const event of ['pointerdown', 'pointerup', 'keydown']) document.addEventListener(event, () => audio.unlock())
  addEventListener('resize', () => {
    if (cinema.refreshPreview()) return
    // Resizing clears the canvas. Rotating a phone must not blank a paused park.
    if (paused()) draw()
  })

  const paused = () => menu.isOpen || choosing()

  function view() {
    if (dining.seated) viewTable(camera, look, p)
    else if (changing.changing) changing.view(camera)
    else if (popcorn.watching) {
      player.body.root.visible = false
      popcorn.view(camera, look)
    } else {
      player.body.root.visible = true
      walking.follow(player, !!rides.active)
      if (rides.active) rides.view()
      else walking.aim()
    }
  }
  function drawFootShadow() {
    const standing = (!rides.active && !motion.seat) || p.y < 0.2
    const size = motion.airborne ? 1 - 0.34 * p.y : 1
    footShadow.visible = !changing.changing && !popcorn.watching && !motion.wet && standing
    footShadow.scale.set(1.37 * size, 1.25 * size, 1)
    footShadow.position.set(p.x, 0.032, p.z)
  }
  /** What the player sounds like. */
  function locomotion(pose: string) {
    if (rides.enclosed) return 'tunnel'
    if (rides.active) return 'ride'
    return !motion.wet && !motion.icy && (pose === 'walk' || pose === 'run') ? pose : 'idle'
  }

  /** Move the park forward. Everything waits while a menu or a film is showing. */
  function advance(dt: number) {
    if (paused()) return
    if (cinema.watching) {
      cinema.advance(dt)
      return
    }
    clock.t += dt
    almanac.tick(dt)
    const { t } = clock
    dining.tick(t, dt, camera.position)
    popcorn.step(dt)
    const direction = controls.direction()
    const riding = rides.advance(dt, -direction.x, -direction.z)
    const pose = riding ?? (changing.busy ? changing.step() : onFoot.step(dt, direction))
    player.turn(dt, rides.tilt, !!rides.active)
    view()
    water.tick(t, dt, camera.position, p, motion.wet || motion.icy, motion.tube)
    if (motion.depth >= 0.58) player.day.swim()
    player.body.setWet(changing.showering || player.day.stage === 'rinsed' ? 1 : motion.depth)
    player.body.update(t, dt, dining.biting ? player.eatingPose : pose, 0)
    drawFootShadow()
    crowd.update(t, dt, camera.position, p)
    updateGate(t, dt, camera.position, admission.pass === 'stub', admission.pass === 'none', admission.open)
    vendor.update(t, dt, camera.position)
    audio.update(t, p.x, p.z, bearing(), locomotion(pose))
  }

  function promptText() {
    if (dining.isOpen) return ''
    if (cinema.watching) return cinema.prompt
    if (rides.active) return rides.hint
    if (changing.busy) return changing.status
    return activities.prompt
  }
  function drawHud() {
    const ashore = !motion.wet && !motion.airborne
    const watching = cinema.watching
    dining.pack.hidden = !player.takeaway || !!rides.active || watching || changing.busy || !ashore
    hud.nameJump(motion.wet ? 'Splash' : player.skating ? 'Twirl' : 'Jump')
    const { active, score } = water.tag
    const party = motion.wet ? 'Splash with friends' : motion.icy ? 'Skate with friends' : 'Tag on the deck · ' + score
    hud.showParty(active && !rides.active && !watching ? party : '')
    if (!prompt.show(promptText(), touching())) return
    hud.mark('swimming', motion.wet)
    hud.mark('at-cubby', changing.changing || cubbyAt(p) !== undefined)
  }
  function draw() {
    if (cinema.choosing) return
    drawHud()
    if (cinema.watching) {
      cinema.draw()
      return
    }
    const { t } = clock
    water.render(t, detail.level, p, motion.wet, player.skating && !motion.airborne && !rides.active)
    world.draw(t, camera.position)
    sky(t, camera, rides.sealed ? 0 : menu.graphics.current.reflections)
    map.small(p, bearing())
    render()
  }

  return {
    advance,
    draw,
    paused,
    graphics: menu.graphics,
    /** Put the player anywhere, for the development test hooks. */
    teleport(x: number, z: number, yaw: number, pitch: number, zoom: number) {
      stopWatchingPopper()
      player.place(x, z, yaw + pi)
      walking.orbit.set(yaw, pitch, zoom)
    },
    /** The state of the game, for the development test hooks. */
    inspect: () => ({
      position: p.toArray(),
      time: clock.t,
      ...cinema.inspect(),
      tags: water.tag.score,
      seated: motion.seat?.kind,
      airborne: motion.airborne,
      depth: motion.depth,
      floating: motion.tube,
      outfit: player.day.outfit,
      icy: motion.icy,
      stage: player.day.stage,
      ...rides.inspect(),
      graphics: menu.graphics.current,
      surroundings: almanac.shown,
      treat: player.treat === 'ice cream' ? player.treat : player.treat?.flavor,
      popcorn: world.popcorn.machine.phase,
      muted: mute.muted,
      prompt: prompt.text,
      calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles,
    }),
  }
}
export type Game = Awaited<ReturnType<typeof createGame>>
