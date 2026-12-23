import * as T from 'three'
import { createCapybara, type Pose } from '../characters/capybara.ts'
import { benches, seatedVisitors, constrain, distance, offset, random, rides, shop, type Point } from '../world/layout.ts'
import { occlusion, shadow } from '../art/materials.ts'

type Stop = Point & { yaw: number; wait: number; action: Pose }
function stop(x: number, z: number, yaw = 0, wait = 0, action: Pose = 'idle'): Stop {
  return { x, z, yaw, wait, action }
}
function local(
  origin: Point & { yaw: number },
  x: number,
  z: number,
  turn: number,
  wait: number,
  action: Pose = 'idle',
) {
  const p = offset(origin, x, z)
  return stop(p.x, p.z, origin.yaw + turn, wait, action)
}

type Guest = {
  body: ReturnType<typeof createCapybara>
  position: T.Vector3
  tour: Stop[]
  next: number
  wait: number
  heading: number
  speed: number
  phase: number
  greeting: number
  seated: boolean
  action: Pose
}

export function createCrowd(scene: T.Scene) {
  const guests: Guest[] = []
  const rng = random(76),
    shade = occlusion(),
    pi = Math.PI
  function visit(seed: number, tour: Stop[], cone = false, speed = 0.85 + rng() * 0.48) {
    const body = createCapybara(seed, 'guest')
    const start = tour[0],
      seated = start.action === 'sit'
    const position = body.root.position
    position.set(start.x, seated ? 0.513 : 0, start.z)
    body.root.rotation.y = start.yaw
    if (!seated) {
      constrain(position)
      const w = body.height * 0.83
      body.root.add(shadow(shade, 0, 0, w, w * 0.86))
    }
    if (cone) body.setTreat('ice cream')
    scene.add(body.root)
    guests.push({
      body,
      position,
      tour,
      next: 1 % tour.length,
      wait: start.wait,
      heading: start.yaw,
      speed,
      phase: rng() * 7,
      greeting: 0,
      seated,
      action: start.action,
    })
  }

  // The entrance promenade. The family and the children with cones amble
  // towards the camera on either side, keeping the centre of the path clear.
  visit(
    64,
    [
      stop(-2.4, 20, 0.63, 4.6, 'eat'),
      stop(-1.69, 21.2, 0.48, 5, 'eat'),
      stop(-3.44, 21.5, -0.61, 4),
      stop(-3.31, 19.04, 1.04, 2, 'eat'),
    ],
    true,
    0.67,
  )
  visit(
    45,
    [
      stop(-3.56, 19.27, 0.92, 5, 'talk'),
      stop(-2.91, 20.66, 1.04, 5, 'talk'),
      stop(-3.86, 20.1, 0.42, 4),
      stop(-3.21, 17.82, 0.08, 4, 'wave'),
    ],
    false,
    0.74,
  )
  visit(
    56,
    [
      stop(2.64, 18.12, -0.16, 3.2, 'talk'),
      stop(2.45, 21.01, 0.88, 6, 'talk'),
      stop(4, 19.78, -0.64, 5),
      stop(3.45, 16.9, -0.83, 2),
    ],
    false,
    0.74,
  )
  visit(
    24,
    [
      stop(1.55, 18.55, 0.16, 3.4, 'eat'),
      stop(1.46, 21.28, 1.23, 5, 'eat'),
      stop(2.92, 19.37, 0.3, 4),
      stop(2.47, 16.75, 0.32, 3, 'eat'),
    ],
    true,
    0.77,
  )
  visit(
    43,
    [
      stop(3.82, 18.48, -0.66, 4.2, 'wave'),
      stop(3.72, 21.33, -1.8, 5, 'talk'),
      stop(4.6, 18.57, -1.22, 6),
      stop(4.34, 15.94, -0.7, 3),
    ],
    false,
    0.86,
  )

  // Friends sit together by the fountain. Two more watch the passing parade.
  for (const [index, seed, x, turn] of seatedVisitors) {
    const [bx, bz, yaw] = benches[index]
    visit(seed, [local({ x: bx, z: bz, yaw }, x, 0.112, turn, Infinity, 'sit')])
  }

  // Waiting groups leave each loading lane open. The children lean in to
  // watch passing riders and occasionally turn to wave to their parents.
  rides.forEach((ride, i) => {
    const front = ride.kind === 'wheel' ? ride.reach + 7.09 : ride.reach + 0.65
    const side = ride.kind === 'cups' ? 1 : -1
    visit([76, 54, 53][i], [
      local(ride, 1.74 * side, front, pi + 0.43 * side, 7, 'wave'),
      local(ride, 2.11 * side, front + 0.54, 0.26 * side, 4, 'talk'),
    ])
    visit([86, 25, 60][i], [
      local(ride, 2.42 * side, front + 1.36, pi + 0.55 * side, 5, 'talk'),
      local(ride, 2.8 * side, front + 1.86, pi + 0.27 * side, 8),
    ])
  })

  // Customers alternate between the counter and tasting their orders.
  for (let i = 0; i < 3; i++) {
    const line = [
      local(shop, -1.6, 3.61, pi, 4, 'talk'),
      local(shop, -2.93, 4.42, -0.96, 5, 'eat'),
      local(shop, -2.68, 5.69, -1.94, 3, 'eat'),
      local(shop, -1.37, 5.76, 2.94, 3),
      local(shop, -1.34, 4.72, pi, 3),
    ]
    const first = [0, 2, 4][i]
    visit([22, 61, 32][i], [...line.slice(first), ...line.slice(0, first)], first === 2, 0.96)
  }

  // Friends pause to chat and share a snack in the plaza.
  visit(42, [stop(-2.77, 13.85, 0.58, 5, 'talk'), stop(-3.41, 13.14, 0.97, 5, 'wave')])
  visit(33, [stop(-1.49, 14.42, -1.27, 6, 'eat'), stop(-1.87, 15.06, -2.27, 4, 'talk')], true)
  visit(70, [stop(10.02, -4.92, -0.21, 7, 'talk'), stop(9.81, -4.43, -0.6, 5)])
  visit(51, [stop(9.15, -3.74, 1.78, 5, 'eat'), stop(9.42, -3.09, 2.68, 4, 'eat')], true)

  // The remaining walkers take longer circuits through the gardens.
  visit(40, [
    stop(0.81, 11.87, -0.32),
    stop(-0.84, 15.71, -0.6, 4, 'wave'),
    stop(-1.11, 8.28),
    stop(0.26, 3.11, 1.5, 3),
  ])
  visit(20, [
    stop(2.31, 12.61, 0.27),
    stop(3.43, 14.47, -0.54, 4, 'talk'),
    stop(4.21, 7.12),
    stop(1.87, 6.13, -1.11, 3),
  ])
  visit(
    74,
    [
      stop(-1.92, 9.73, 0.2, 2, 'eat'),
      stop(-0.72, 12.51, 0.74, 5, 'eat'),
      stop(-2.36, 7.02, -1.1, 3),
      stop(-4.41, 8.5),
    ],
    true,
  )
  visit(49, [
    stop(-3.46, 6.78, -0.36),
    stop(-4.68, 11.51, -0.9, 4),
    stop(-7.96, 9.93),
    stop(-6.13, 6.02, -1.94, 2, 'wave'),
  ])
  visit(28, [stop(3.36, 5.95, 0.62), stop(5.32, 8.89, 0.84, 2), stop(6.16, 4.99), stop(3.36, -1.17, -0.41, 3)])
  visit(57, [
    stop(0.55, 2.87, 0.5, 2),
    stop(1.54, 6.45, 1.62, 3, 'wave'),
    stop(1.79, -4.74),
    stop(-0.89, -6.79, -0.65, 2),
  ])
  visit(
    23,
    [stop(-4.32, 1.62, 0.26), stop(-3.19, 4.97, 0.57, 5, 'eat'), stop(-5.77, 3.03), stop(-5.1, -1.8, -1.9, 2)],
    true,
  )
  visit(92, [
    stop(-1.12, -6.18, 2.87),
    stop(0.5, -11.38, 2.93, 4),
    stop(3.24, -10.27, -2.6, 4),
    stop(0.52, -3, 0.19, 2),
  ])
  visit(36, [stop(6.47, -6.5, -1.35), stop(2.72, -5.01, -0.2, 4), stop(5.29, -2.18), stop(7.52, -3.51, 1.14, 4)])
  visit(
    58,
    [
      stop(-14.88, 15.11, -0.74),
      stop(-15.27, 20.45, -1.62, 4, 'eat'),
      stop(-13.84, 23.66),
      stop(-14.26, 10.91, 2.81, 4),
    ],
    true,
  )
  visit(78, [
    stop(-19.41, 12.33, 1.64),
    stop(-15.28, 11.86, 2.28, 3),
    stop(-19.48, 9.82),
    stop(-22.24, 12.72, 0, 4, 'wave'),
  ])
  visit(29, [stop(18.44, 20.16, 0.61), stop(19.4, 22.16, -1.16, 4), stop(18.63, 17.36), stop(18.24, 17.14, -0.9, 3)])

  visit(171, [stop(-25.6, 6.1, -1.28, 6, 'wave'), stop(-25.5, 7.7, 0.61, 4, 'talk')])
  visit(172, [stop(-24.9, 7.6, 0.7, 4, 'talk'), stop(-24.1, 5.7, -0.64, 4)])
  visit(174, [stop(21.8, 12.65, -1.75, 4, 'talk'), stop(22.06, 11.77, 0.38, 4, 'wave')])
  visit(175, [stop(21.5, 17.2, 1.72, 4), stop(20.8, 18, 1.24, 6, 'talk')])
  // Local avoidance only affects the guests. The player's movement is independent.
  function step(g: Guest, dt: number, player: T.Vector3) {
    const p = g.position,
      target = g.tour[g.next]
    let dx = 0,
      dz = 0
    const greeting = g.greeting > 0
    if (greeting) {
      g.greeting -= dt
      if (!g.seated) g.heading = Math.atan2(player.x - p.x, player.z - p.z)
    } else if (g.wait > 0) {
      g.wait -= dt
      g.heading = g.tour[(g.next + g.tour.length - 1) % g.tour.length].yaw
    } else {
      const d = distance(p, target)
      if (d < 0.16) {
        g.wait = target.wait
        g.heading = target.yaw
        g.action = target.action
        g.next = (g.next + 1) % g.tour.length
        if (target.action === 'eat') g.body.setTreat('ice cream')
        if (target.action === 'idle') g.body.setTreat()
      } else {
        dx = ((target.x - p.x) * g.speed) / d
        dz = ((target.z - p.z) * g.speed) / d
        g.heading = Math.atan2(dx, dz)
      }
    }
    if (!g.seated) {
      for (let i = 0; i <= guests.length; i++) {
        const other = guests[i]
        if (other === g) continue
        const o = other ? other.position : player
        const x = p.x - o.x,
          z = p.z - o.z
        const min = other?.seated ? 1.14 : other ? 0.9 : 1.34
        if (x * x + z * z >= min * min) continue
        const d = Math.max(0.001, Math.hypot(x, z))
        const push = ((min - d) / d) * (other ? 3.3 : 4.5)
        dx += push * x
        dz += push * z
      }
      const step = Math.min(1, 1.7 / Math.hypot(dx, dz)) * dt
      p.x += dx * step
      p.z += dz * step
      constrain(p)
    }
    const turn = g.heading - g.body.root.rotation.y
    g.body.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-6 * dt))
    if (greeting) return g.seated ? 'joy' : 'wave'
    if (Math.hypot(dx, dz) > 0.22) return 'walk'
    return g.action
  }

  function update(t: number, dt: number, camera: T.Vector3, player: T.Vector3) {
    for (const guest of guests) {
      const pose = step(guest, dt, player)
      guest.body.update(t + guest.phase, dt, pose, camera.distanceTo(guest.position))
    }
  }
  function wave(player: T.Vector3) {
    let closest: T.Vector3 | null = null,
      best = 5.4
    for (const g of guests) {
      const d = distance(g.position, player)
      if (d > 5.4) continue
      g.greeting = 1.7 + rng() * 0.72
      if (d < best) {
        closest = g.position
        best = d
      }
    }
    return closest?.clone() ?? null
  }
  return { update, wave }
}
