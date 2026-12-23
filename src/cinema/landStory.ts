import * as T from 'three'
import { Art } from '../art/art.ts'
import { brass, coral, cream, gold, lamp, mint, pine, teal } from '../art/palette.ts'
import { createCapybara, createPlayer } from '../characters/capybara.ts'
import type { Triple } from '../core/geometry.ts'
import { cos, pi, sin } from '../core/math.ts'
import { random } from '../core/random.ts'
import { castle, dinosaur, picnic, rabbit } from './filmModels.ts'

const step = (time: number, start: number, end: number) => T.MathUtils.smoothstep(time, start, end)
// Flat contact shadows follow the actors on the level stage during jumps.
function shadow(scene: T.Scene, actor: T.Group, size: number) {
  const blob = new T.Mesh(
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({
      color: 0x402237,
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
    }),
  )
  blob.rotation.x = -pi / 2
  scene.add(blob)
  return () => {
    blob.visible = actor.visible && actor.position.y >= 0
    blob.position.set(actor.position.x, 0, actor.position.z)
    const width = size / (1 + Math.max(0, actor.position.y) * 0.32)
    blob.scale.set(width, width * 0.74, 1)
  }
}

function woods(sweet: boolean) {
  const a = new Art(),
    group = new T.Group(),
    rng = random(147)
  a.block(sweet ? 0xffd9a2 : 0x93ca64, 0, -0.22, -6, 94, 0.4, 68)
  for (let i = 0; i < 86; i++) {
    const x = rng() * 48 - 24,
      z = -3 - rng() * 18
    if (Math.abs(x) < 5 && z > -9) continue
    const h = 2.7 + rng() * 3.9
    const color = (sweet ? [0xff6297, 0xb17ada, mint, 0xffac45] : [0x418e49, 0x207964, 0x73b33a])[i % (sweet ? 4 : 3)]
    a.frame(x, 0, z, 0, () => {
      a.disc(sweet ? cream : brass, h / 2, 0.19, h, 0.128, 9)
      if (sweet) {
        a.ell(color, 0, h, 0, 1.25, 1.25, 0.62, 18)
        const spiral: Triple[] = []
        for (let j = 0; j <= 30; j++)
          spiral.push([0.035 * j * cos(j * 0.46), h + 0.035 * j * sin(j * 0.46), 0.649 - 0.00028 * j * j])
        a.pipe(cream, spiral, 0.082, 36)
      } else {
        for (let j = -1; j <= 1; j++) a.ell(color, j * 0.74, h - Math.abs(j) * 0.69, 0, 1.26, 1.44, 1.46, 12)
      }
      a.ell(color, 0, 0.28, 0, 1.18, 0.62, 1, 10)
    })
  }
  for (let i = 0; i < 180; i++) {
    const x = rng() * 43 - 21,
      z = -rng() * 8 - 1
    a.ell(sweet ? 0xff659d : gold, x, 0.12, z, 0.123, 0.18, 0.122, 7)
  }
  a.build(group, false)
  return group
}

function timeMachine() {
  const a = new Art(),
    group = new T.Group(),
    dial = new T.Group()
  a.disc(pine, 0.27, 1.23, 0.51, 1.14)
  a.disc(gold, 0.48, 1.18, 0.083)
  a.rim(lamp, 0.21, 1.22, 0.033)
  a.frame(0, 1.48, -0.58, 0, () => {
    a.hoop(teal, 0, 1.22, 0.189)
    a.hoop(gold, 0.136, 1.23, 0.081)
    for (let i = 0; i < 12; i++)
      a.ell(lamp, 1.22 * sin((i * pi) / 6), 1.22 * cos((i * pi) / 6), 0.205, 0.061, 0.11, 0.04, 10, (-i * pi) / 6)
  })
  a.build(group, false)
  a.block(coral, 0, 0.51, 0, 0.093, 1.14, 0.084)
  a.block(gold, 0.39, 0, 0, 0.81, 0.098, 0.082)
  a.build(dial, false)
  dial.position.set(0, 1.48, -0.36)
  group.add(dial)
  return { group, dial }
}

function throughTime(scene: T.Scene, camera: T.PerspectiveCamera, pip: ReturnType<typeof createCapybara>) {
  const machine = timeMachine(),
    herd = [0, 1, 2].map(dinosaur)
  const [rex, frill, long] = herd
  const glow = new T.PointLight(0x6eeeff, 0, 7)
  glow.position.set(-1, 2, 1.75)
  frill.group.scale.setScalar(0.86)
  long.group.scale.setScalar(0.87)
  rex.group.scale.setScalar(1.32)
  scene.add(machine.group, ...herd.map((d) => d.group), glow)
  const shadows = herd.map((d) => shadow(scene, d.group, 1.02))
  shadows.push(shadow(scene, machine.group, 1.27))
  return (t: number) => {
    const warp = sin(pi * step(t, 4, 8))
    const emerge = step(t, 25.6, 28)
    const game = step(t, 34, 35)
    const startle = sin(pi * step(t, 8, 9.1))
    const friendly = step(t, 21.5, 24)
    const rush = step(t, 13, 17)
    const turn = step(t, 42.75, 43.3)
    const leader = sin((t - 35) * 3.6)
    const chase = t >= 39
    const run = step(t, 39, 43)
    const back = step(t, 43, 47)
    // Rex closes the gap from the left, tags Pip and leads the return leg.
    const pipX = chase ? -1.62 + 4.66 * run - 4.35 * back : -1.56 + 0.63 * emerge + game * (-0.74 + 0.36 * leader)
    const gap = 2.23 - 1.06 * run + 1.03 * back
    const rexX = chase ? pipX - gap : 1.83 + startle * 0.56 - 0.57 * friendly
    machine.group.position.set(-1.56, warp * 0.64 - 3 * emerge, 0)
    machine.group.rotation.y = 0.2 + pi * 6 * step(t, 4, 8)
    machine.dial.rotation.z = -t * 0.38 - 18 * step(t, 4, 8)
    glow.intensity = 100 * warp
    pip.root.position.set(
      pipX,
      (warp * 0.64 + 0.59) * (1 - emerge) + sin(pi * emerge) * 0.81,
      chase ? 0.58 : emerge * 0.09,
    )
    pip.root.rotation.y = chase ? 1.44 - 2.85 * turn : 0.65
    pip.update(t, 0, t < 25.6 ? 'sit' : t < 28 ? 'wave' : chase ? 'run' : t > 34 ? 'wave' : 'talk', 3)
    const stamp = t > 13 && t < 17
    const jump = game && !chase ? Math.max(0, leader) * 0.41 : 0
    if (game && !chase) pip.root.position.y += 0.32 * Math.max(0, sin((t - 35.45) * 3.6))
    rex.group.position.set(rexX, startle * 0.91 + jump, 0)
    rex.group.rotation.y = chase ? 1.3 - 2.6 * turn : -0.84 + 0.42 * Number(stamp)
    rex.head.rotation.x = -0.32 * startle + (stamp ? 0.18 * sin(t * 10) : 0.12) + 0.35 * sin(pi * step(t, 22, 25))
    frill.group.position.set(-7 + 3.05 * rush, 0, -1.37)
    long.group.position.set(7 - 3.18 * rush, 0, -1.64)
    frill.group.rotation.y = 0.5
    long.group.rotation.y = -0.66
    herd.forEach(({ group, head, feet }, i) => {
      group.visible = i === 0 ? t >= 7.7 : t >= 13
      if (i !== 0) head.rotation.z = 0.13 * sin(t * 3 + i)
      if (i) group.position.y = t > 28 ? 0.36 * Math.max(0, sin(t * 5 + i)) : 0
      feet.forEach((leg, k) => (leg.rotation.x = (k ? 1 : -1) * sin(t * 9) * ((i && stamp) || chase ? 0.72 : 0)))
    })
    shadows.forEach((update) => update())
    const feast = step(t, 29, 31) - step(t, 33, 35)
    camera.position.set(
      0.36 * sin(t * 0.57),
      2.12 + feast * 1.76,
      6.6 + 0.74 * rush - 3.28 * feast - 1.9 * (1 - step(t, 6, 9)),
    )
    camera.lookAt(-1.56 * (1 - step(t, 6, 9)), 1.32 - 0.57 * feast, 0.74 * feast)
  }
}

function candyWalk(scene: T.Scene, camera: T.PerspectiveCamera, pip: ReturnType<typeof createCapybara>) {
  const sweets = woods(true),
    palace = castle(true),
    child = rabbit(),
    mom = rabbit(true)
  const candy = new T.Group(),
    a = new Art()
  a.ell(coral, 0, 0, 0, 0.39, 0.39, 0.122, 16)
  for (let i = 0; i < 6; i++) a.ell(cream, 0, 0, 0, 0.393, 0.054, 0.134, 14, (i * pi) / 6)
  for (const d of [-1, 1]) a.ell(0xff6ca0, d * 0.525, 0, 0, 0.219, 0.236, 0.076)
  a.build(candy, false)
  candy.position.set(0.65, 0.67, 0.25)
  mom.scale.setScalar(1.25)
  child.scale.setScalar(0.68)
  const balloons = new T.Group()
  for (const d of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = d * (2.46 + i * 0.4),
        y = 2.42 + 0.62 * sin(i * 2.3)
      a.rod(cream, [d * 2.6, 0, 0], [x, y, 0], 0.012)
      a.ell([coral, mint, gold][i], x, y, 0, 0.33, 0.45, 0.3, 18)
      a.ell(cream, x - 0.11, y + 0.16, 0.255, 0.047, 0.085, 0.025)
    }
  a.build(balloons, false)
  scene.add(sweets, palace, child, mom, candy, balloons)
  const shadows = [shadow(scene, child, 0.41), shadow(scene, mom, 0.73)]
  return (t: number) => {
    const reveal = step(t, 7, 10),
      walk = step(t, 18, 20) - step(t, 25, 27)
    const home = step(t, 20, 27),
      hug = step(t, 28, 30)
    const bounce = Math.max(0, sin(t * 5.6))
    const party = t >= 35.5
    balloons.position.set(0.07 * sin(3 * t), -4 + 4 * step(t, 35, 36.4), -0.74)
    sweets.position.set(11 - 11 * step(t, 16, 27), -9 * (1 - reveal), 0)
    candy.visible = t < 11
    candy.rotation.z = t * 0.83
    palace.position.set(10 - 9.6 * home, 0, -6.2)
    palace.visible = t > 19
    child.visible = t > 10
    child.position.set(
      3.82 - 3.12 * step(t, 10, 13) + hug * 0.46 - 0.97 * step(t, 30, 33),
      bounce * (party || t < 13 || (t > 28 && t < 30) ? 0.36 : 0.44 * walk),
      0.31,
    )
    child.rotation.y = -0.64 + walk * 1.64 + 1.4 * hug - 1.38 * step(t, 30, 33)
    child.rotation.z = 0.087 * sin(t * 4)
    mom.visible = t > 26
    mom.position.set(1.91, 0.31 * (party ? bounce : sin(pi * step(t, 29, 31))), -2 + 2 * step(t, 26, 29))
    mom.rotation.y = -0.7
    mom.rotation.x = 0.31 * sin(pi * step(t, 32, 34))
    pip.root.position.set(-3.42 + 2.3 * step(t, 2, 6) - 0.38 * home, party ? 0.25 * bounce : 0, 0)
    pip.root.rotation.y = 0.8 + 0.48 * walk - 0.65 * hug
    pip.update(t, 0, t < 6 || walk > 0.1 ? 'walk' : t > 28 ? 'wave' : t > 16 ? 'talk' : 'idle', 3)
    shadows.forEach((update) => update())
    const wide = step(t, 21, 25) - step(t, 27, 30)
    camera.position.set(0.38 * sin(t * 0.62), 1.68 + wide * 0.78, 4.52 + wide * 3.6 + 1.6 * hug)
    camera.lookAt(-1.3 * (1 - step(t, 3, 6)), 0.83 + wide * 0.94 + 0.27 * hug, 0)
  }
}

export function landStory(scene: T.Scene, camera: T.PerspectiveCamera, id: 'dino' | 'candy') {
  const pip = createPlayer(),
    forest = woods(false),
    table = id === 'dino' ? picnic() : undefined
  const follow = shadow(scene, pip.root, 0.57)
  scene.add(pip.root, forest)
  if (table) scene.add(table)
  const story = id === 'dino' ? throughTime(scene, camera, pip) : candyWalk(scene, camera, pip)
  return (t: number) => {
    forest.visible = id === 'dino' || t < 9
    forest.position.x = id === 'dino' ? 0 : 5 - 5 * step(t, 2, 7)
    if (table) {
      const feast = step(t, 27, 29) - step(t, 34, 35)
      table.visible = feast > 0
      table.position.set(0, -1.7 * (1 - feast), 1.29)
    }
    story(t)
    follow()
  }
}
