import * as T from 'three'
import { Art } from '../art/art.ts'
import { dimAtNight, season } from '../art/climate.ts'
import { cream, leaf, orange } from '../art/palette.ts'
import type { ParkAudio } from '../audio/parkAudio.ts'
import { createGuest } from '../characters/capybara.ts'
import type { Pose } from '../characters/poses.ts'
import { distance, type Point } from '../core/geometry.ts'
import { cos, pi, sin, tau } from '../core/math.ts'
import { BirthdayTag } from '../dining/dining.ts'
import { island, loungerSeat, orangeBucket, restingGuest, river, riverPoint, waterAt } from './geography.ts'
import { frozen } from './ice.ts'
import { createSkateMarks } from './skateMarks.ts'
import { floatRing, lagoonArt } from './lagoonArt.ts'

/** Seconds for a guest to skate around the lagoon. */
const skatingLap = 24

export function waterPlay(scene: T.Scene, audio: ParkAudio) {
  const tag = new BirthdayTag()
  const draw = lagoonArt(scene)
  const tube = floatRing()
  tube.visible = false
  scene.add(tube)
  const guests = Array.from({ length: 12 }, (_, i) => {
    const body = createGuest([211, 224, 232, 235, 247, 252, 268, 279, 282, 291, 304, 317][i])
    const ring = [2, 4, 6, 8].includes(i) ? tube.clone() : undefined
    if (ring) scene.add(ring)
    scene.add(body.root)
    return { body, ring, position: body.root.position, greeting: 0, response: 0, beach: i === 11 }
  })
  const b = new Art(),
    slices = new T.Group()
  for (let i = 0; i < 7; i++) {
    const { x, z } = riverPoint((i * tau) / 7, 0.89)
    b.frame(x - river.x, 0, ((z - river.z) * river.rx) / river.rz, 0, () => {
      b.disc(orange, 0, 0.4, 0.115, 0.4, 24)
      b.disc(cream, 0.06, 0.35, 0.014, 0.35, 24)
      b.disc(i % 2 ? leaf : orange, 0.071, 0.3, 0.014, 0.3, 24)
      for (let j = 0; j < 9; j++)
        b.frame(0, 0.08, 0, (j * tau) / 9, () => b.block(cream, 0, 0, 0.15, 0.023, 0.01, 0.31))
    })
  }
  b.build(slices, false)
  const orbit = new T.Group()
  orbit.position.set(river.x, 0, river.z)
  orbit.scale.z = river.rz / river.rx
  orbit.add(slices)
  scene.add(orbit)
  const wings = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshBasicMaterial({ color: 0xffb836 }), 16)
  wings.frustumCulled = false
  scene.add(wings)
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshBasicMaterial({ color: 0xd5fffe }), 176)
  const wakes = new T.InstancedMesh(
    new T.TorusGeometry(1, 0.019, 4, 24),
    new T.MeshBasicMaterial({ color: 0xe1ffff, transparent: true, opacity: 0.64, depthWrite: false }),
    42,
  )
  for (const { material } of [drops, wakes]) dimAtNight(material)
  drops.frustumCulled = wakes.frustumCulled = false
  scene.add(wakes, drops)
  const dummy = new T.Object3D()
  const scratch = createSkateMarks(scene)
  // The butterflies and the floating fruit come back when the ice melts.
  season.follow((now) => {
    const winter = now === 'winter'
    for (const { body, ring } of guests) {
      body.wear(winter ? 'skate' : 'park')
      if (ring) ring.visible = !winter
    }
    slices.visible = wings.visible = wakes.visible = drops.visible = !winter
  })
  const bursts: { x: number; z: number; start: number; size: number }[] = []
  function splash(p: Point, t: number, size = 1) {
    bursts.push({ x: p.x, z: p.z, start: t, size })
    if (bursts.length > 4) bursts.shift()
    audio.effect('splash')
  }
  function greet(p: Point, t: number, play = false) {
    let best = 5.4,
      friend
    for (const g of guests) {
      const d = distance(g.position, p)
      if (d >= best || (play && (g.ring || g.beach))) continue
      best = d
      friend = g
    }
    if (!friend) return null
    if (play) {
      if (!friend.response && (tag.active || sin(7 * t) > -0.38)) friend.response = t + 0.52
    } else friend.greeting = t + 1.82
    return friend.position.clone()
  }
  let prevBucket = 0
  /** `inside` is whether the player is in the water or on the ice. */
  function tick(t: number, dt: number, cam: T.Vector3, p: T.Vector3, inside: boolean, floating: boolean) {
    const ice = frozen()
    const cycle = t % orangeBucket.period
    if (!ice && distance(orangeBucket, p) < 21) {
      if (prevBucket < 19 && cycle >= 19) audio.effect('bell')
      if (prevBucket < 21.9 && cycle >= 21.9) splash({ x: orangeBucket.x, z: orangeBucket.z - 3 }, t, 2)
    }
    prevBucket = cycle
    tube.visible = floating
    tube.position.set(p.x, p.y - 0.035, p.z)
    tube.rotation.y = t * 0.4
    const angle = (t * tau) / (ice ? skatingLap : river.period)
    slices.rotation.y = -angle
    slices.position.y = 0.024 * sin(2 * t)
    for (const [i, g] of guests.entries()) {
      const { body, position, ring, beach } = g
      const a = angle + (i * tau) / 9
      let yaw = Math.atan2(-river.rx * sin(a), river.rz * cos(a))
      let target = riverPoint(a, 1 + 0.058 * sin(3 * a + i))
      const chasing = i < 2 && tag.active && !inside
      if (chasing) {
        target = tag.friend(i, t)
        yaw = cos(t * 0.81 + i * pi) > 0 ? pi / 2 : -pi / 2
        if (tag.touch(t, i, p)) {
          audio.effect('bell')
          g.greeting = t + 0.85
        }
      } else if (i < 2 && tag.active) {
        const near = { x: p.x + (i ? 1.45 : -1.45), z: p.z + (i ? 0.6 : -0.6) }
        target = waterAt(near).depth > 0.6 ? near : { x: p.x, z: p.z }
        yaw = Math.atan2(p.x - target.x, p.z - target.z)
      } else if (i < 2 && ice) {
        // A pair circles in the middle.
        const b = t * 1.15 + i * pi
        target = { x: river.x + 1.7 * cos(b), z: river.z + 1.7 * sin(b) }
        yaw = Math.atan2(-sin(b), cos(b))
      } else if (i < 2) {
        target = { x: 50 + i * 2.22 + 0.73 * sin(t + i), z: 1.6 + 0.84 * cos(t + i * 4) }
        yaw = i ? -pi / 2 : pi / 2
      } else if (!ice && (i === 9 || i === 10)) {
        target = { x: 52 + (i - 9) * 4, z: 14.9 + 0.28 * cos(t + i) }
        yaw = pi
      } else if (beach) {
        target = loungerSeat(restingGuest)
        yaw = pi
      }
      const wave = g.greeting > t
      const d = distance(p, target)
      const channel = i >= 2 && i <= (ice ? 10 : 8)
      const separation = (ring && !ice ? 1.04 : 0.51) + (floating ? 1.04 : 0.51)
      if (d < separation && !beach && inside) {
        const k = (separation - d) / (d || 1)
        target.x += (target.x - p.x) * k
        target.z += (target.z - p.z) * k
        if (channel) {
          const x = (target.x - river.x) / river.rx,
            z = (target.z - river.z) / river.rz
          const radius = Math.max(0.91, Math.min(1.09, Math.hypot(x, z)))
          let angle = Math.atan2(z, x)
          target = riverPoint(angle, radius)
          // Where the banks prevent a sideways move, leave space along the current.
          const sign = Math.sign((target.x - p.x) * sin(yaw) + (target.z - p.z) * cos(yaw)) || 1
          for (let i = 0; i < 13 && distance(p, target) < separation - 0.01; i++) {
            angle += 0.02 * sign
            target = riverPoint(angle, radius)
          }
        }
      }
      const bob = 0.038 * sin(t * 3.1 + i)
      const depth = waterAt(target).depth
      const swimHeight = -(i < 2 ? 0.46 : 0.7) * depth + bob
      const y = beach ? loungerSeat(restingGuest).height : ice ? 0 : ring ? 0.18 + bob : swimHeight
      position.set(target.x, y, target.z)
      if (ring && !ice) {
        ring.position.copy(position).y -= 0.035
        ring.rotation.y = 0.3 * t + i
      }
      body.root.rotation.y = wave ? Math.atan2(p.x - position.x, p.z - position.z) : yaw
      if (g.response && t >= g.response && t - dt < g.response) splash(position, t, 0.87)
      if (g.response && t >= g.response + 0.46) g.response = 0
      let pose: Pose = chasing ? 'run' : depth < 0.6 ? 'walk' : 'swim'
      if (beach || (ring && !ice)) pose = wave ? 'sitWave' : i % 4 === 0 || (beach && !ice) ? 'sleep' : 'sit'
      else if (wave) pose = 'wave'
      else if (ice && !chasing) pose = sin(t * 0.9 + i * 2) > 0.35 ? 'glide' : 'skate'
      else if (g.response && t >= g.response) pose = 'splash'
      body.update(t + i, dt, pose, cam.distanceTo(position))
    }
  }
  function render(t: number, q: number, p: T.Vector3, wet: boolean, skating: boolean) {
    draw(t, q)
    scratch(t, p, skating)
    if (frozen()) return
    let count = 0,
      wakeCount = 0
    function ripple(x: number, z: number, r: number) {
      dummy.rotation.set(pi / 2, 0, 0)
      dummy.position.set(x, 0.019, z)
      dummy.scale.set(r, r, 0.53)
      dummy.updateMatrix()
      wakes.setMatrixAt(wakeCount++, dummy.matrix)
    }
    if (wet) {
      const speed = t * 1.45
      for (let i = 0; i < 4; i++) {
        const age = (speed + i / 4) % 1
        const old = trail.find((s) => s.time >= t - age * 0.67)
        if (old) ripple(old.x, old.z, (tube.visible ? 1 : 0.42) + age * 0.57)
      }
      trail.push({ x: p.x, z: p.z, time: t })
    }
    while (trail.length && trail[0].time < t - 0.76) trail.shift()
    for (const [i, g] of guests.entries())
      if (!g.beach && waterAt(g.position).depth > 0)
        ripple(g.position.x, g.position.z, (g.ring ? 1.1 : 0.5) + 0.11 * sin(t * 3 + i))
    while (bursts[0]?.start < t - 1) bursts.shift()
    for (const burst of bursts) {
      const age = t - burst.start
      ripple(burst.x, burst.z, (0.4 + age * 1.6) * burst.size)
      for (let i = 0; i < (q === 0 ? 18 : 44); i++) {
        const f = age * (1.21 + 0.32 * sin(i * 6.14))
        if (f > 1) continue
        const a = 2.4 * i
        const r = (0.4 + f * (1.1 + sin(i) * 0.48)) * burst.size
        dummy.position.set(
          burst.x + r * sin(a),
          burst.size * 4 * f * (1 - f) * (0.92 + 0.55 * cos(7 * i)),
          burst.z + r * cos(a),
        )
        dummy.scale.set(0.055, 0.096, 0.055).multiplyScalar(burst.size * (0.75 + 0.29 * sin(i)))
        dummy.rotation.set(f * 4, a, a)
        dummy.updateMatrix()
        drops.setMatrixAt(count++, dummy.matrix)
      }
    }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++) {
        const s = j * 2 - 1
        dummy.position.set(
          54 + 4 * sin(i * 3 + t * 0.47) + s * 0.08,
          1.72 + 0.42 * sin(i + 2 * t),
          7.4 * (i % 2 ? 1 : -1) + 3.8 * cos(i * 5 + t * 0.39),
        )
        dummy.rotation.set(0, 0, s * (0.33 + 0.87 * cos(t * 21 + i)))
        dummy.scale.set(0.092, 0.016, 0.13)
        dummy.updateMatrix()
        wings.setMatrixAt(i * 2 + j, dummy.matrix)
      }
    wings.count = p.x > island.left - 16 ? 16 : 0
    drops.count = count
    wakes.count = wakeCount
    wings.instanceMatrix.needsUpdate = drops.instanceMatrix.needsUpdate = wakes.instanceMatrix.needsUpdate = true
  }
  const trail: (Point & { time: number })[] = []
  return { tick, render, greet, splash, tag }
}
