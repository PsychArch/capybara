import * as T from 'three'
import { clamp, random } from './layout.ts'
import { Art, gold, cream, coral, lamp, orange, pine, mint, pi, tau, cos, sin } from './rideArt.ts'
import { auditorium, jelly, nova, reefFish, skipper } from './filmModels.ts'

export const filmDuration = 42
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
const progress = (t: number, start: number, end: number) => ease((t - start) / (end - start))
const { abs } = Math

function panorama() {
  const time = { value: 0 },
    sea = { value: 0 },
    space = { value: 0 }
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { time, sea, space },
    vertexShader: `
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 direction;
      uniform float time,sea,space;
      void main(){
        vec3 d=normalize(direction);
        vec3 sky=mix(vec3(1.,.73,.49),vec3(.08,.54,.96),smoothstep(-.42,.47,d.y));
        float sun=max(0.,dot(d,normalize(vec3(-.68,.35,-.95))));
        sky+=vec3(1.,.81,.62)*(.35*pow(sun,9.)+2.*pow(sun,540.));
        float a=atan(d.x,d.z);
        float shaft=sin(a*32.+d.y*3.+time*.5)*cos(15.*a-time*.2);
        vec3 ocean=mix(vec3(.006,.042,.16),vec3(.058,.74,.79),smoothstep(-.67,.64,d.y));
        ocean+=vec3(.21,.66,.66)*pow(.5+.5*shaft,3.)*smoothstep(-1.,.96,d.y)*.39;
        vec3 night=mix(vec3(.25,.032,.21),vec3(.007,.011,.075),smoothstep(-.93,.3,d.y));
        float bands=sin(d.x*5.+abs(d.z)*3.+time*.14)*.27+sin(14.*d.x+d.y)*.036;
        night+=vec3(.012,.195,.29)*exp(-abs(d.y-.18-bands)*6.);
        night+=vec3(.285,.058,.255)*exp(-abs(d.y+.28-bands)*13.);
        gl_FragColor=vec4(mix(mix(sky,ocean,sea),night,space),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(115, 40, 20), material)
  dome.renderOrder = 1
  return { dome, time, sea, space }
}

function airCourse() {
  const group = new T.Group(),
    a = new Art(),
    rnd = random(458)
  // The track moves in camera-relative space. At nine metres per second
  // the pilot flies through the three hoops at 8, 10.5 and 13 seconds.
  for (const t of [8, 10.5, 13]) {
    const z = -9 * t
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
  for (let i = 0; i < 136; i++) {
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
      garden.position.z = (t - 14) * 7.7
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
        j.position.set(
          (i % 2 ? 1 : -1) * (4.82 + sin(0.94 * t + 3 * i)),
          sin(0.88 * t + i) * 2.5 + 1.61,
          (t - 17) * 4 - i * 6.17,
        )
        j.rotation.y = sin(h * 0.27) * 0.45
        j.scale.y = 1 + 0.17 * cos(h)
      })
    },
  }
}

function nightSky() {
  const group = new T.Group(),
    a = new Art(),
    rnd = random(9453)
  const starPoints = []
  for (let i = 0; i < 2100; i++) {
    const u = tau * rnd(),
      v = rnd() * 2 - 1
    const r = Math.sqrt(1 - v * v)
    starPoints.push(71 * sin(u) * r, 71 * v, 71 * cos(u) * r)
  }
  const field = new T.BufferGeometry()
  field.setAttribute('position', new T.Float32BufferAttribute(starPoints, 3))
  group.add(new T.Points(field, new T.PointsMaterial({ color: 0xfff7c9, size: 0.147, fog: false })))
  const planets = new T.Group()
  group.add(planets)
  for (const [x, y, z, r, tint] of [
    [-12, 4, -23, 4.8, 0xbe85f7],
    [14, 1, -34, 6, 0xff7345],
    [9, 5, 24, 4, 0x23b7cf],
    [-18, -3, 18, 5, 0xfa7893],
  ]) {
    a.frame(
      x,
      y,
      z,
      0,
      () => {
        a.ell(tint, 0, 0, 0, 1, 1, 1, 32)
        for (const [radius, tone] of [
          [1.34, gold],
          [1.49, cream],
          [1.61, mint],
        ]) {
          a.add(
            new T.TorusGeometry(radius, 0.042, 6, 48),
            tone,
            0,
            0,
            0,
            1,
            1,
            1,
            new T.Quaternion().setFromEuler(new T.Euler(1.31, 0.41, -0.1)),
          )
        }
      },
      r,
    )
  }
  a.build(planets, false)
  return { group, planets }
}

function effects(camera: T.Camera) {
  const droplets = new T.InstancedMesh(
    new T.SphereGeometry(1, 9, 7),
    new T.MeshBasicMaterial({ color: 0xb1ffff, opacity: 0.29, transparent: true, depthWrite: false }),
    144,
  )
  const wind = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({
      color: 0xffeacf,
      opacity: 0.53,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    93,
  )
  const m = new T.Object3D()
  const flash = new T.Mesh(
    new T.PlaneGeometry(5, 5),
    new T.MeshBasicMaterial({
      color: 0xbff6ff,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      opacity: 0,
    }),
  )
  flash.position.z = -0.24
  flash.renderOrder = 30
  camera.add(droplets, wind, flash)
  droplets.frustumCulled = wind.frustumCulled = false
  return (t: number, water: number, night: number, hit: number) => {
    flash.material.opacity = 0.9 * hit
    flash.visible = hit > 0.005
    droplets.visible = water > 0.01 || hit > 0.01
    if (droplets.visible) {
      for (let i = 0; i < droplets.count; i++) {
        const cycle = ((t + 3) * (0.17 + (i % 7) * 0.015) + i * 0.78851) % 1
        const x = sin(i * 9.44 + 0.82 * t) * (2.1 + (i % 5)) * 0.86
        const y = cycle * 11 - 5.5
        m.position.set(x, y, -2 - ((i * 3.714) % 6))
        const r = (0.016 + (0.064 * (i % 7)) / 6) * (1 + hit * 3.5)
        m.scale.set(r, r * 1.12, r)
        m.updateMatrix()
        droplets.setMatrixAt(i, m.matrix)
      }
      droplets.instanceMatrix.needsUpdate = true
    }
    wind.visible = water < 0.91
    if (wind.visible) {
      wind.material.opacity = 0.47 + hit * 0.23
      wind.material.color.setHex(night > 0.5 ? 0xffcb78 : 0xf5ffff)
      for (let i = 0; i < wind.count; i++) {
        const a = i * 2.4 + t * 0.12
        const f = (i * 0.67315 + t * (night > 0.5 ? 1.5 : 0.92)) % 1
        const r = 2.6 + (4 * (i % 13)) / 13
        m.position.set(cos(a) * r, sin(a) * r * 0.66, -9 + f * 8)
        m.scale.set(0.013, 0.013, night > 0.5 ? 0.38 : 0.208)
        m.updateMatrix()
        wind.setMatrixAt(i, m.matrix)
      }
      wind.instanceMatrix.needsUpdate = true
    }
  }
}

export function createFilm() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 0.08, 310)
  scene.add(camera)
  const auditoriumUpdate = auditorium(camera)
  // Keep the player's bucket in the foreground as the view moves through the curtains.
  const armrest = new T.Group()
  camera.add(armrest)
  const environment = panorama()
  const air = airCourse(),
    sea = coralSea(),
    space = nightSky()
  const key = new T.DirectionalLight(0xffeacf, 2.6),
    rim = new T.DirectionalLight(0xffd498, 1.88)
  const hemi = new T.HemisphereLight(0xfffaf3, 0xd8caee, 1.73)
  key.position.set(6, 9, -5)
  rim.position.set(-4, 4, 8)
  scene.add(key, hemi, rim, environment.dome, air, sea.group, space.group)
  const haze = (scene.fog = new T.FogExp2(0xbce6ff, 0.018))
  const craft = skipper()
  scene.add(craft.group)
  const stars = [nova(0xffbc23), nova(0xff7398), nova(0xffbd3b)]
  scene.add(...stars)
  const sparkle = new T.PointLight(0xffbb38, 2, 4.2)
  scene.add(sparkle)
  const fx = effects(camera)
  // A radial, gravity-curved confetti shower marks the reunion.
  const shower = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ fog: false }), 240)
  shower.frustumCulled = false
  const spark = new T.Object3D(),
    rng = random(76)
  const bursts = Array.from({ length: shower.count }, (_, i) => {
    shower.setColorAt(i, new T.Color([0xffb123, 0x72fff5, 0xffeef8, 0xff668e][i % 4]))
    const a = tau * rng(),
      speed = 1.2 + 3.6 * rng()
    return {
      start: 34.37 + rng() * 0.78,
      life: 1.8 + 2.1 * rng(),
      dx: cos(a) * speed,
      dy: sin(a) * speed + 0.71,
      dz: (rng() - 0.5) * 3,
    }
  })
  scene.add(shower)
  let lastTime = 0
  function update(seconds: number, aspect: number) {
    const t = clamp(seconds, 0, filmDuration)
    const dive = progress(t, 14.68, 15.32),
      night = progress(t, 28.68, 29.32)
    const water = dive - night
    const hit = Math.max(0, 1 - Math.min(abs(t - 15), abs(t - 29)) / 0.62)
    const intro = progress(t, 1.63, 4),
      outro = progress(t, 38.78, 40.76)
    const release = progress(t, 23, 25.25),
      home = progress(t, 33, 35.15)
    const ambience = water > 0.5 ? 0x219dde : night > 0.5 ? 0x241854 : 0xffe4b9
    haze.color.setHex(ambience)
    haze.density = 0.016 + 0.032 * water - 0.008 * night
    hemi.color.setHex(water > 0.5 ? 0x79efff : night > 0.5 ? 0xc1a9ff : 0xfffaf1)
    rim.color.setHex(water > 0.5 ? 0x35edff : night > 0.5 ? 0xff66ce : 0xffc869)
    environment.time.value = t
    environment.sea.value = water
    environment.space.value = night
    air.visible = t <= 15
    air.position.z = 9 * t
    sea.group.visible = t > 15 && t < 29
    if (sea.group.visible) sea.update(t)
    space.group.visible = t >= 29
    space.planets.rotation.y = (t - 29) * 0.11
    const motion = sin(t * 1.49)
    const diveDown = sin(pi * progress(t, 12.75, 16.15)),
      rise = sin(pi * progress(t, 26.68, 30.03))
    const sway = motion * (0.73 + 0.38 * water)
    const bob = 0.39 * cos(0.77 * t) + 0.25 * sin(1.76 * t) + hit * 0.088 * cos(t * 47)
    craft.group.position.set(sway, bob, 0)
    craft.group.rotation.set(
      0.14 * cos(t * 1.37) + 0.48 * (diveDown - rise),
      pi - 0.096 * cos(t * 1.49),
      -0.32 * motion,
      'YXZ',
    )
    craft.prop.rotation.z = t * (water > 0.5 ? 15 : 35)
    craft.pilot.update(t, Math.max(0, t - lastTime), hit > 0.35 || (t > 24 && t < 26) || t > 35 ? 'joy' : 'sit', 2.7)
    lastTime = t
    const swing = progress(t, 3.21, 6.88) - progress(t, 17, 20.7) + progress(t, 25.8, 28.5) - progress(t, 31, 34.35)
    const theta = pi * (1 - swing) + 0.31 * sin(t * 0.71)
    const distance = 6.44 + 0.43 * sin(t * 0.92) + 0.86 * swing
    const xOffset = 0.36 * sway
    camera.position.set(
      xOffset + sin(theta) * distance,
      1.26 + 1.2 * swing + 1.96 * diveDown - 1.42 * rise + 0.25 * bob,
      cos(theta) * distance,
    )
    camera.lookAt(xOffset, 0.45 + 0.51 * swing + 0.18 * bob, 0)
    camera.rotateZ(0.076 * motion + 0.016 * hit * sin(t * 38))
    camera.aspect = aspect
    camera.fov = Math.max(50, (Math.atan(0.71 / Math.max(0.16, aspect)) * 360) / pi) + 5 * swing + 7 * hit
    camera.updateProjectionMatrix()
    const [lost, pink, sun] = stars
    const current = progress(t, 7.2, 12)
    lost.position.set(
      2.75 * cos(t * 0.84) + 0.76,
      1.65 + 1.08 * current + 0.39 * sin(t * 2) - 3.05 * progress(t, 12.6, 15),
      -8 * current,
    )
    if (t >= 15) lost.position.set(2.47 + 0.28 * sin(t * 2), -0.24 + 0.17 * sin(t * 3), -1.72)
    const orbitLift = 1.1 * (sin(pi * progress(t, 26.7, 28.32)) + sin(pi * progress(t, 31.8, 33.74)))
    lost.position.lerp(new T.Vector3(sway + 1.74, bob + 1.49 + 0.19 * sin(t * 3) + orbitLift, 0.21), release)
    lost.position.lerp(new T.Vector3(0.14, bob + 2.23, 0.08), home)
    lost.scale.setScalar(
      0.6 * (progress(t, 6.3, 7.3) - progress(t, 14.7, 15.1) + progress(t, 20.8, 22.33)) + 0.15 * release,
    )
    lost.visible = lost.scale.x > 0.002
    pink.position.set(-1.63, 1.82 + 0.16 * sin(t * 3), -0.18)
    sun.position.set(1.63, 1.82 + 0.16 * cos(t * 3), -0.18)
    for (const [i, star] of stars.entries()) {
      if (i) {
        star.visible = home > 0.001
        star.scale.setScalar(0.69 * home)
      }
      star.lookAt(camera.position)
      star.rotateZ(0.18 * sin(t * 2 + i))
    }
    sparkle.position.copy(lost.position)
    sparkle.intensity = lost.visible ? 2 + 1.5 * sin(t * 3) : 0
    shower.visible = t > 34.37 && t < 39.1
    if (shower.visible) {
      bursts.forEach(({ start, life, dx, dy, dz }, i) => {
        const age = Math.max(t - start, 0)
        spark.position.set(dx * age, 2.3 + dy * age - 0.73 * age * age, dz * age)
        spark.rotation.set(age * 3 + i, age * 7, 0.9 * i + age)
        const size = 0.075 * progress(age, 0, 0.11) * (1 - progress(age, life - 0.47, life))
        spark.scale.set(size, 0.46 * size, size * 1.67)
        spark.updateMatrix()
        shower.setMatrixAt(i, spark.matrix)
      })
      shower.instanceMatrix.needsUpdate = true
    }
    fx(t, water, night, hit)
    const halfHeight = Math.tan((camera.fov * pi) / 360)
    auditoriumUpdate(intro - outro, t > 25, aspect, 3 * halfHeight)
    const scale = halfHeight * Math.min(0.86, aspect * 0.7)
    armrest.scale.setScalar(scale)
    armrest.position.set(-0.68 * aspect * halfHeight, -halfHeight + scale * (0.045 - 0.21 * (intro - outro)), -1)
    armrest.rotation.set(0.31, 0.24, 0.07 + 0.02 * motion)
  }
  update(0, 1.6)
  return { scene, camera, armrest, update }
}
