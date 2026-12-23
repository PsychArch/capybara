import * as T from 'three'
import { type RideName, rides, offset, clamp, cycleDuration } from '../world/layout.ts'
import { createRide } from './rides.ts'
import { createCapybara } from '../characters/capybara.ts'
import { occlusion, shadow } from '../art/materials.ts'

const counts = { wheel: 16, carousel: 8, cups: 6 }
export const smooth = (a: number) => clamp(a) ** 2 * (3 - 2 * clamp(a))

// Guests occupy odd-numbered outer seats. Bring the next vacant one to the gate.
export function nextSeat(name: RideName, time: number) {
  const count = counts[name],
    interval = cycleDuration[name] / count
  const step = Math.ceil(time / (2 * interval)) * 2
  return { index: (count - (step % count)) % count, stop: step * interval }
}

export function createStations(scene: T.Scene) {
  const material = occlusion()
  return rides.map((r, i) => {
    const ride = createRide(r.kind)
    const entry = offset(r, 0, r.reach)
    scene.add(ride.root)
    ride.root.position.set(r.x, 0, r.z)
    ride.root.rotation.y = r.yaw
    scene.add(shadow(material, r.x, r.z, 2.82 * r.radius, r.kind === 'wheel' ? 14 : r.radius * 2.7))
    const gatePosition = ride.seats[0].getWorldPosition(new T.Vector3())
    const passengers = ride.seats.flatMap((mount, n) => {
      if (n % 2 === 0 && n < counts[r.kind]) return []
      const guest = createCapybara(62 + i * 18 + n)
      mount.add(guest.root)
      return [{ guest, mount, n }]
    })
    // One odd-numbered seat serves the visible queue. This leaves every
    // even-numbered seat available to the player, including during a stop.
    const visitor = r.kind === 'wheel' ? null : passengers[0]
    const side = r.kind === 'cups' ? -1 : 1
    const queue = offset(r, side * 1.47, r.reach + 0.29)
    const guestShadow = shadow(material, queue.x, queue.z, 1.19, 1.05)
    if (visitor) {
      scene.add(visitor.guest.root, guestShadow)
      visitor.guest.root.position.set(queue.x, 0, queue.z)
    }
    const boardingTime = 2.76
    let onRide = false,
      transfer = 0
    const facing = new T.Quaternion()
    const pos = new T.Vector3()
    let time = i * 3.22 + 1.5,
      elapsed = 0,
      since = 0,
      slot = 0,
      stop = 0
    let phase: 'running' | 'docking' | 'boarding' | 'riding' | 'leaving' = 'running'
    const duration = cycleDuration[r.kind]
    const visitorStop = duration - duration / counts[r.kind]
    const gate = (v: number) => ride.gate(v, slot)
    return {
      data: r,
      entry,
      ride,
      gatePosition,
      get phase() {
        return phase
      },
      get mount() {
        return ride.seats[slot]
      },
      get approach() {
        return phase === 'docking' ? smooth(elapsed / 1.6) : 1
      },
      get progress() {
        return phase === 'riding' ? elapsed / duration : 0
      },
      get boarding() {
        return phase === 'boarding'
          ? smooth((elapsed - 0.36) / 1.15)
          : phase === 'riding'
            ? 1
            : phase === 'leaving'
              ? 1 - smooth((elapsed - 0.32) / 1.12)
              : 0
      },
      arrive() {
        const choice = nextSeat(r.kind, time)
        since = time
        slot = choice.index
        stop = choice.stop
        elapsed = 0
        phase = 'docking'
      },
      reset() {
        gate(0)
        phase = 'running'
      },
      update(t: number, dt: number, cam: T.Vector3) {
        // Finish the transfer before the ride moves. If the player arrives,
        // finish promptly and let the booked passenger take priority.
        if (transfer > 0) {
          transfer -= phase === 'docking' ? dt * 3 : dt
          if (transfer <= 0) {
            onRide = !onRide
            transfer = 0
          } else if (phase === 'docking') elapsed -= dt
        }
        elapsed += dt
        switch (phase) {
          case 'running': {
            if (transfer > 0) break
            const prev = time % duration
            time = (prev + dt) % duration
            if (visitor && prev < visitorStop && time >= visitorStop) {
              time = visitorStop
              transfer = boardingTime
            }
            break
          }
          case 'docking':
            time = since + (stop - since) * smooth(elapsed / 1.85)
            if (elapsed >= 1.85) {
              phase = 'boarding'
              elapsed = 0
            }
            break
          case 'boarding':
            gate(smooth(elapsed / 0.44) - smooth((elapsed - 1.49) / 0.49))
            if (elapsed >= 2.04) {
              phase = 'riding'
              elapsed = 0
              gate(0)
            }
            break
          case 'riding': {
            // Integrate a gentle acceleration and braking curve over a full circuit.
            const f = clamp(elapsed / duration)
            time = stop + duration * (f - (Math.sin(f * Math.PI * 2) * 0.58) / (Math.PI * 2))
            if (elapsed >= duration) {
              phase = 'leaving'
              elapsed = 0
            }
            break
          }
          case 'leaving':
            gate(smooth(elapsed / 0.35) - smooth((elapsed - 1.26) / 0.45))
            if (elapsed >= 1.75) this.reset()
        }
        ride.update(time)
        ride.root.updateMatrixWorld()
        for (const { guest, mount, n } of passengers) {
          pos.setFromMatrixPosition(mount.matrixWorld)
          if (guest === visitor?.guest) {
            const f = onRide ? 1 : 0
            const p = transfer > 0 ? (onRide ? transfer / boardingTime : 1 - transfer / boardingTime) : f
            const approach = smooth(p / 0.42),
              steps = smooth((p - 0.35) / 0.36),
              hop = smooth((p - 0.69) / 0.31)
            const x = queue.x + (entry.x - queue.x) * approach
            const z = queue.z + (entry.z - queue.z) * approach
            const cross = smooth((p - 0.31) / 0.69)
            guest.root.position.set(
              x + (pos.x - x) * cross,
              0.44 * steps + (pos.y - 0.44) * hop + 0.41 * Math.sin(hop * Math.PI),
              z + (pos.z - z) * cross,
            )
            guest.root.rotation.set(0, r.yaw + (onRide ? 0 : Math.PI) + side * 0.78 * (1 - approach), 0)
            guest.root.quaternion.slerp(facing.setFromRotationMatrix(mount.matrixWorld), hop)
            guestShadow.visible = p < 0.68
            if (guestShadow.visible)
              guestShadow.position.set(guest.root.position.x, 0.025 + 0.44 * steps, guest.root.position.z)
            if (p < 0.94) {
              guest.update(t, dt, transfer > 0 ? 'walk' : 'idle', cam.distanceTo(guest.root.position))
              continue
            }
          }
          guest.update(t, dt, Math.sin(t * 0.92 + n) > 0.49 ? 'joy' : 'sit', cam.distanceTo(pos))
        }
      },
    }
  })
}
export type Station = ReturnType<typeof createStations>[number]
