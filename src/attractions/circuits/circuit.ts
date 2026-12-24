import * as T from 'three'
import { occlusion, shadow } from '../../art/materials.ts'
import { createGuest } from '../../characters/capybara.ts'
import { distance } from '../../core/geometry.ts'
import { clamp, cos, heading, pi, sin } from '../../core/math.ts'
import { type Attraction, type Rider, type RideView, standardPrompts, type Tick } from '../attraction.ts'
import { type CircuitPlace, entrance } from '../places.ts'
import type { RideModel } from './model.ts'
import { CircuitSchedule } from './schedule.ts'
import { BoardingVisitor } from './visitor.ts'

/** Run any turning ride: its guests, boarding, a full turn for the player and the exit. */
export function createCircuit(scene: T.Scene, place: CircuitPlace, ride: RideModel) {
  const entry = entrance(place)
  const material = occlusion()
  scene.add(ride.root)
  ride.root.position.set(place.x, 0, place.z)
  ride.root.rotation.y = place.yaw
  scene.add(shadow(material, place.x, place.z, 2.82 * place.radius, place.shade))
  const gatePosition = ride.seats[0].getWorldPosition(new T.Vector3())
  const passengers = ride.seats.flatMap((mount, n) => {
    if (n % 2 === 0 && n < place.seats) return []
    const guest = createGuest(place.guests + n)
    mount.add(guest.root)
    return [{ guest, mount, n }]
  })
  // One odd-numbered seat serves the visible queue. This leaves every
  // even-numbered seat available to the player, including during a stop.
  const boarder = place.queue.boards ? passengers[0].guest : undefined
  const visitor = boarder && new BoardingVisitor(scene, material, boarder, place, entry)
  const schedule = new CircuitSchedule(place)
  const pos = new T.Vector3(),
    temp = new T.Vector3()

  function turn(dt: number) {
    // Finish the transfer before the ride moves. If the player arrives,
    // finish promptly and let the booked passenger take priority.
    visitor?.step(schedule.phase === 'docking' ? dt * 3 : dt)
    const waiting = !!visitor?.crossing
    const running = schedule.phase === 'running' && !waiting
    const before = schedule.time % place.cycle
    schedule.step(dt, waiting)
    if (running && visitor && before < visitor.stop && schedule.time >= visitor.stop) {
      schedule.time = visitor.stop
      visitor.begin()
    }
    ride.gate(schedule.gate, schedule.slot)
    ride.update(schedule.time)
    ride.root.updateMatrixWorld()
  }

  return {
    place,
    entry,
    get phase() {
      return schedule.phase
    },
    get mount() {
      return ride.seats[schedule.slot]
    },
    get boarding() {
      return schedule.boarding
    },
    get progress() {
      return schedule.progress
    },
    ...standardPrompts({ place, entry, phase: () => schedule.phase }),
    arrive: () => schedule.arrive(),
    reset() {
      schedule.reset()
      ride.gate(0, schedule.slot)
      ride.passengerView?.(false)
    },
    update({ t, dt, camera }: Tick) {
      turn(dt)
      for (const { guest, mount, n } of passengers) {
        pos.setFromMatrixPosition(mount.matrixWorld)
        if (visitor && guest === boarder && visitor.move(mount.matrixWorld, pos)) {
          guest.update(t, dt, visitor.crossing ? 'walk' : 'idle', camera.distanceTo(guest.root.position))
          continue
        }
        guest.update(t, dt, Math.sin(t * 0.92 + n) > 0.49 ? 'joy' : 'sit', camera.distanceTo(pos))
      }
    },
    carry(rider: Rider) {
      const { position: p, start, seat } = rider
      if (schedule.phase === 'docking') {
        const f = clamp(1 - distance(p, entry) / 3.2)
        rider.facing = f > 0.96 ? place.yaw + pi : heading(entry.x - p.x, entry.z - p.z)
        const s = schedule.approach
        p.set(start.x * (1 - s) + entry.x * s, 0, start.z * (1 - s) + entry.z * s)
        return f > 0.96 ? 'idle' : 'walk'
      }
      const u = schedule.boarding
      p.set(entry.x, 0, entry.z).lerp(seat, u)
      p.y += sin(u * pi) * 0.55
      const face = temp.set(0, 0, 1).applyQuaternion(ride.seats[schedule.slot].getWorldQuaternion(rider.rotation))
      rider.facing = heading(face.x, face.z) + (schedule.phase === 'boarding' ? (1 - u) * pi : 0)
      if (u < 0.84) return u > 0.01 ? 'walk' : 'idle'
      return schedule.phase === 'riding' && sin(rider.t * 1.7) > 0.15 ? 'joy' : 'sit'
    },
    view({ camera, look, seat, facing, first, yaw, pitch, zoom }: RideView) {
      const { phase } = schedule
      const { distance, height, angle, passenger } = ride.view
      ride.passengerView?.(phase === 'riding' || schedule.boarding > 0.1)
      if (first) {
        const { dip, height, forward, ...eyes } = passenger?.(seat) ?? {
          yaw: facing,
          dip: 0.14,
          height: 1.035,
          forward: 0,
        }
        const theta = eyes.yaw + yaw
        camera.position.copy(seat)
        camera.position.y += height
        camera.position.z += forward
        look.set(
          camera.position.x + sin(theta),
          camera.position.y - Math.tan(dip + pitch),
          camera.position.z + cos(theta),
        )
      } else {
        const outward = phase === 'docking' ? place.yaw : heading(seat.x - place.x, seat.z - place.z)
        const theta = (angle ?? outward) + yaw
        const reach = distance * zoom
        const blend = phase === 'docking' ? schedule.approach : phase === 'leaving' ? schedule.boarding : 1
        const center = phase === 'docking' ? gatePosition : seat
        temp.set(center.x + reach * sin(theta), center.y + height + reach * pitch, center.z + reach * cos(theta))
        camera.position.lerp(temp, blend)
        look.lerp(temp.copy(center).setY(center.y + 0.48), blend)
      }
      camera.lookAt(look)
    },
  } satisfies Attraction & { progress: number }
}
