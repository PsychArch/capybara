import * as T from 'three'
import { Art } from '../art/art.ts'
import { coral, cream, gold, lamp, mint, orange, pine } from '../art/palette.ts'
import { cos, pi, sin, tau } from '../core/math.ts'
import { random } from '../core/random.ts'
import { auditorium } from './auditorium.ts'
import { castle, jelly, reefFish, skipper, submarine, treasure, whale } from './filmModels.ts'
import { landStory } from './landStory.ts'
import { type FilmId, films, type Snack } from './screenings.ts'

const progress = (time: number, start: number, end: number) => T.MathUtils.smoothstep(time, start, end)

function panorama(underwater: boolean) {
  const time = { value: 0 },
    sea = { value: Number(underwater) }
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { time, sea },
    vertexShader: `
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 direction;
      uniform float time,sea;
      void main(){
        vec3 d=normalize(direction);
        vec3 sky=mix(vec3(1.,.73,.49),vec3(.08,.54,.96),smoothstep(-.42,.47,d.y));
        float sun=max(0.,dot(d,normalize(vec3(-.68,.35,-.95))));
        sky+=vec3(1.,.81,.62)*(.35*pow(sun,9.)+2.*pow(sun,540.));
        float a=atan(d.x,d.z);
        float shaft=sin(a*32.+d.y*3.+time*.5)*cos(15.*a-time*.2);
        vec3 ocean=mix(vec3(.006,.042,.16),vec3(.058,.74,.79),smoothstep(-.67,.64,d.y));
        ocean+=vec3(.21,.66,.66)*pow(.5+.5*shaft,3.)*smoothstep(-1.,.96,d.y)*.39;
        gl_FragColor=vec4(mix(sky,ocean,sea),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(115, 40, 20), material)
  dome.renderOrder = 1
  return { dome, time }
}

function airCourse() {
  const group = new T.Group(),
    a = new Art(),
    rnd = random(458)
  // The track moves in camera-relative space. At nine metres per second
  // the pilot flies through the three hoops at 10, 13 and 16 seconds.
  for (const t of [10, 13, 16]) {
    const z = -9 * t
    a.frame(0, 6, 0, 0, () => {
      a.hoop(orange, z, 3.66, 0.205)
      a.hoop(cream, z + 0.14, 3.56, 0.07)
      for (let i = 0; i < 32; i++) {
        const u = (i * tau) / 32
        a.ell(lamp, sin(u) * 3.66, cos(u) * 3.66, z + 0.2, 0.066, 0.066, 0.066, 7)
      }
      for (const side of [-1, 1]) {
        a.ell(coral, side * 4.17, 0, z, 0.839, 0.267, 0.165, 14, 0.17 * side)
        a.ell(gold, side * 3.99, -0.36, z, 0.651, 0.224, 0.154, 14, 0.09 * side)
      }
    })
  }
  const clouds = new Art()
  for (let i = 0; i < 75; i++) {
    const x = (i % 2 ? 1 : -1) * (10 + rnd() * 37),
      y = rnd() * 23 - 13,
      z = -rnd() * 214
    const radius = 1.03 + rnd() * 2.65
    for (let j = 0; j < 6; j++) {
      const u = (tau * j) / 6
      clouds.ell(
        j % 2 ? 0xfff5f9 : 0xfff5df,
        x + radius * 1.16 * cos(u),
        y + radius * rnd() * 0.6,
        z + radius * sin(u),
        1.15 * radius,
        radius,
        radius,
        10,
      )
    }
  }
  clouds.build(group, false)
  const islands = new Art()
  for (let i = 0; i < 31; i++) {
    const x = (i % 2 ? 1 : -1) * (12 + rnd() * 29),
      y = rnd() * 11 - 11,
      z = -rnd() * 184
    const radius = 2 + rnd() * 2.6
    islands.frame(
      x,
      y,
      z,
      0,
      () => {
        islands.lathe(
          0xad6451,
          [
            [0.1, -1.65],
            [0.51, -1.12],
            [0.93, -0.22],
            [0.88, 0.02],
          ],
          12,
        )
        islands.ell(0x7fbd4a, 0, 0.08, 0, 1, 0.23, 1)
        for (let j = 0; j < 7; j++) {
          const u = (tau * j) / 7
          const x = 0.62 * cos(u),
            z = 0.62 * sin(u),
            h = 0.49 + 0.4 * rnd()
          islands.rod(pine, [x, 0.18, z], [x, h, z], 0.044)
          islands.ell(j % 2 ? 0xec7c8b : 0xfdae93, x, h, z, 0.25, 0.25, 0.25, 8)
        }
        islands.ell(cream, 0, 0.62, 0, 0.23, 0.5, 0.23, 14)
        islands.ell(orange, 0, 1.19, 0, 0.32, 0.24, 0.32, 14)
        islands.ell(mint, 0.075, 1.44, 0, 0.15, 0.042, 0.092)
      },
      radius,
    )
  }
  islands.build(group, false)
  a.build(group, false)
  return group
}

function coralSea() {
  const group = new T.Group(),
    rnd = random(27)
  const shoal = new T.Group()
  group.add(shoal)
  const fish = [coral, 0xfbce3a, 0x46e4b5].map(reefFish)
  const school = Array.from({ length: 55 }, (_, i) => {
    const child = fish[i % 3].clone()
    const d = i % 2 ? 1 : -1
    child.scale.setScalar(0.72 + rnd() * 0.97)
    child.rotation.y = d === 1 ? 0 : pi
    shoal.add(child)
    return { child, d, x: rnd() * 55, y: rnd() * 8.5 - 3.8, z: -8 - rnd() * 19 }
  })
  const jellies = Array.from({ length: 9 }, (_, i) => {
    const model = jelly([0xee70d6, 0x9c8eff, 0x47eac3][i % 3])
    model.scale.setScalar(0.76 + rnd() * 0.6)
    group.add(model)
    return model
  })
  const garden = new T.Group(),
    a = new Art()
  group.add(garden)
  // Branching corals, tubular sponges and fans on the seabed.
  for (let i = 0; i < 83; i++) {
    const x = (i % 2 ? 1 : -1) * (6 + rnd() * 26),
      z = -rnd() * 161
    const r = 0.68 + rnd() * 2.9
    const tint = [0xf4747d, 0xf78dd1, 0xea64b6, 0xfc9358, 0xb7e864][i % 5]
    a.frame(
      x,
      -7,
      z,
      0,
      () => {
        a.ell(i % 2 ? 0x344b89 : 0x34516b, 0, -0.18, 0, 1.7, 0.83, 1.5, 9)
        if (i % 3) {
          for (let j = 0; j < 5; j++) {
            const x = j * 0.33 - 0.66,
              y = 0.7 + rnd() * 0.89,
              z = 0.4 * sin(j * 4)
            a.rod(tint, [x, 0.24, z], [x, y, z], 0.145)
            a.ell(0xffc884, x, y + 0.022, z, 0.147, 0.038, 0.147, 9)
            a.ell(0x70376d, x, y + 0.052, z, 0.106, 0.024, 0.106, 9)
          }
        } else {
          for (let k = -2; k <= 2; k++) {
            const z = sin(k) * 0.2
            const y = 1.77 + rnd() * 0.58
            a.pipe(
              tint,
              [
                [0, 0.3, 0],
                [k * 0.28, 1, z],
                [k * 0.4, y, z],
              ],
              0.1,
              7,
            )
            a.rod(tint, [k * 0.34, y - 0.5, z], [k * 0.4 + 0.21, y - 0.22, z], 0.073)
            a.ell(tint, k * 0.4, y, z, 0.121, 0.153, 0.115, 8)
          }
        }
      },
      r,
    )
  }
  a.block(0x23579b, 0, -8, 0, 109, 1, 415)
  a.build(garden, false)
  return {
    group,
    update(t: number) {
      garden.position.z = Math.min(t, 12) * 6
      for (const [i, b] of school.entries()) {
        b.child.position.set(
          b.d * (((b.x + t * 2.54) % 55) - 27.5),
          b.y + sin(t * 3 + i) * 0.26,
          b.z + sin(i + 0.69 * t) * 1.58,
        )
        b.child.rotation.z = 0.077 * cos(t * 3 + i)
        b.child.children[0].rotation.y = 0.67 * sin(t * 11 + i)
      }
      jellies.forEach((j, i) => {
        const h = t * 2.67 + i
        j.visible = t < 15
        j.position.set(
          (i % 2 ? 1 : -1) * (4.82 + sin(0.94 * t + 3 * i)),
          sin(0.88 * t + i) * 2.5 + 1.61,
          (t - 9) * 4 - i * 6.17,
        )
        j.rotation.y = sin(h * 0.27) * 0.45
        j.scale.y = 1 + 0.17 * cos(h)
      })
    },
  }
}

function flight(scene: T.Scene, camera: T.PerspectiveCamera) {
  const air = airCourse(),
    craft = skipper(),
    island = new T.Group(),
    a = new Art()
  // Runway at the lake and a lighthouse on the far side of the cloud bank.
  a.block(0x44caca, 0, -1.17, -36, 85, 0.24, 120)
  a.block(pine, 0, -0.94, -36, 7, 0.16, 95)
  for (let i = 0; i < 22; i++) for (const d of [-1, 1]) a.block(cream, d * 2.8, -0.85, -4 * i, 0.19, 0.03, 1.9)
  a.build(air, false)
  for (let i = 0; i < 20; i++) {
    const u = i * 2.4
    a.ell(cream, cos(u) * 7, -1, sin(u) * 6, 3.4, 1.54, 3.3, 16)
    a.ell(0xfffbfa, cos(u) * 6, -1.3, sin(u) * 4.8, 2.63, 2.27, 2.35, 16)
  }
  a.ell(0x86cd59, 0, 0.13, 0, 8.4, 1.19, 7.6, 28)
  for (let i = 0; i < 6; i++) a.disc(i % 2 ? coral : cream, 1.7 + i * 1.13, 1.52 - i * 0.105, 1.13, 1.415 - i * 0.105)
  a.disc(pine, 8, 1.49, 0.32)
  a.disc(lamp, 8.83, 0.84, 1.41)
  a.disc(coral, 10, 1.62, 1.14, 0.08)
  a.ell(gold, 0, 10.61, 0, 0.24, 0.33, 0.24)
  for (const d of [-1, 1]) {
    a.ell(pine, d * 3.7, 2, 1, 1.2, 2.39, 1.2, 14)
    a.ell(mint, d * 5.5, 1.83, 0, 1, 1.45, 1)
  }
  a.build(island, false)
  scene.add(air, craft.group, island)
  const mist = scene.fog as T.FogExp2
  return (t: number) => {
    const climb = progress(t, 5, 9),
      approach = progress(t, 17, 24)
    const cloud = sin(pi * progress(t, 16, 20))
    mist.density = 0.014 + cloud * 0.151
    mist.color.setHex(0xfffbf1)
    const distance = 9 * Math.min(t, 20) + Math.max(0, t - 20) * 2
    air.position.set(0, -climb * 6, distance)
    // Rings are centered on the flight path after takeoff.
    island.position.set(1, -5.1, -218 + distance)
    const bank = sin(t * 1.49) * climb
    craft.group.position.set(0.67 * bank, 0.26 * cos(t * 1.9) * climb, 0)
    craft.group.rotation.set(-0.34 * sin(pi * progress(t, 5, 9)) + 0.084 * bank, pi - 0.12 * bank, -0.32 * bank, 'YXZ')
    craft.prop.rotation.z = t * 35
    craft.pilot.update(t, 0, t > 22 ? 'joy' : 'sit', 2)
    const angle = pi * (1 - progress(t, 4.2, 9)) + 0.22 * sin(t * 0.68)
    camera.position.set(sin(angle) * 7, 1.04 + 1.4 * climb, cos(angle) * 7)
    camera.lookAt(0, 0.63 + approach * 0.52, 0)
    camera.rotateZ(0.055 * bank)
  }
}

function dive(scene: T.Scene, camera: T.PerspectiveCamera) {
  const sea = coralSea(),
    sub = submarine(),
    palace = castle(false),
    singer = whale(),
    chest = treasure()
  const glow = new T.PointLight(0xff85df, 85, 11)
  palace.add(glow)
  glow.position.set(0, 2, 2.8)
  const notes = Array.from({ length: 3 }, () => {
    const a = new Art(),
      note = new T.Group()
    a.ell(lamp, 0, 0, 0, 0.155, 0.113, 0.05, 12, 0.39)
    a.block(lamp, 0.117, 0.23, 0, 0.047, 0.48, 0.04)
    a.block(lamp, 0.23, 0.427, 0, 0.253, 0.076, 0.041, -0.34)
    a.build(note, false)
    scene.add(note)
    return note
  })
  scene.add(sea.group, sub.group, palace, singer.group, chest.group)
  return (t: number) => {
    sea.update(t)
    const arrive = progress(t, 10, 16),
      song = progress(t, 15, 18),
      inside = t >= 22
    const drift = sin(t * 1.35)
    palace.position.set(1.22, -3.14, inside ? -3 : -46 + 40 * arrive)
    palace.scale.setScalar(inside ? 2.36 : 1.4)
    glow.intensity = inside ? 15 : 118 + 39 * sin(t * 2)
    sub.group.position.set(
      inside ? -2.58 : -0.23 - 2.24 * arrive + 0.48 * drift,
      0.24 * drift - (inside ? 0.28 : 0.08),
      0,
    )
    sub.group.rotation.set(0.05 * drift, 0.28 + 0.105 * drift, 0.095 * cos(t * 1.2))
    sub.rotor.rotation.x = t * 14
    singer.group.visible = !inside && t > 14
    singer.group.position.set(8.3 - 6.87 * song, 0.71 + 0.26 * sin(t * 2), 0.22)
    singer.tail.rotation.z = 0.39 * sin(t * 2.8)
    notes.forEach((note, i) => {
      const u = (t * 0.63 + i / 3) % 1
      note.visible = t > 17 && !inside
      note.position.set(-0.08 - u, 0.72 + u * 1.86, 0.62)
      note.rotation.z = 0.32 * sin(t * 4 + i)
    })
    chest.group.visible = inside
    chest.group.position.set(0.79, -1.14, 1.23)
    chest.group.rotation.z = 0.04 * sin(19 * t) * (1 - progress(t, 24, 25))
    chest.lid.rotation.x = -1.94 * progress(t, 24, 25.3)
    const lift = progress(t, 25, 26.6) - 0.68 * progress(t, 30, 32)
    chest.hat.position.set(0, 0.61 + lift * 1.18, 0.23)
    chest.hat.scale.setScalar(progress(t, 24.88, 25.64))
    chest.hat.rotation.y = 0.41 * sin(t * 2)
    const leave = progress(t, 31, 35)
    if (inside) sub.group.position.x -= leave * 4
    const close = progress(t, 22, 26) - progress(t, 30, 34)
    camera.position.set(0.32 * sin(0.67 * t) + 0.76 * close, 0.68 + 0.72 * close, 6.46 - 1.26 * close + 2.5 * leave)
    camera.lookAt(inside ? 0.73 * close : 0, inside ? 0.21 + 0.46 * close : 0.34, inside ? 1.26 : 0)
    camera.rotateZ(0.024 * drift)
  }
}

export function createFilm(id: FilmId) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(51, 1, 0.08, 310)
  const room = auditorium(id)
  const environment = panorama(id === 'sea')
  const key = new T.DirectionalLight(0xffeacf, 2.4),
    rim = new T.DirectionalLight(id === 'sea' ? 0x4dfaff : 0xffce9e, 1.9)
  key.position.set(-4, 8, 6)
  rim.position.set(4, 5, -5)
  scene.add(key, rim, new T.HemisphereLight(0xfffaf1, 0xd8caee, 1.67), environment.dome)
  scene.fog = new T.FogExp2(id === 'sea' ? 0x218cc9 : 0xffe4bb, id === 'sea' ? 0.034 : 0.017)
  const story = id === 'air' ? flight(scene, camera) : id === 'sea' ? dive(scene, camera) : landStory(scene, camera, id)
  const duration = films[id].duration
  function update(t: number, aspect: number, seat?: Snack) {
    const opening = progress(t, 2.1, 4) - progress(t, duration - 3, duration - 1.2)
    room.update(t, aspect, opening, seat)
    if (t < 0) return
    environment.time.value = t
    camera.aspect = aspect
    camera.fov = Math.max(51, (Math.atan(0.762 / aspect) * 360) / pi)
    camera.updateProjectionMatrix()
    story(t)
  }
  function render(renderer: T.WebGLRenderer) {
    renderer.info.reset()
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
    room.render(renderer)
  }
  return { id, duration, room, armrest: room.armrest, update, render }
}
