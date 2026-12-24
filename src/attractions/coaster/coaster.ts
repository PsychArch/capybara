import * as T from 'three'
import { clamp, cos, heading, pi, sin, smooth } from '../../core/math.ts'
import { type Attraction, type RidePhase, standardPrompts, type Tick } from '../attraction.ts'
import { coaster, entrance } from '../places.ts'
import { coasterDuration } from './track.ts'
import { createTrain } from './train.ts'

const enter = 1.85,
  depart = enter + coasterDuration,
  finish = depart + 1.65

// The train always starts at the platform. The seated passenger follows the
// front car's full transform, including pitch on hills and roll through turns.
export function createCoaster(scene: T.Scene) {
  const train = createTrain(scene)
  const entry = entrance(coaster)
  const forward = new T.Vector3()
  const rotation = new T.Quaternion()
  let time = -1
  function phase(): RidePhase {
    if (time < 0) return 'running'
    if (time < enter) return 'boarding'
    if (time < depart) return 'riding'
    return 'leaving'
  }
  const boarding = () => smooth((time - 0.1) / 1.52) * smooth((finish - time) / 1.42)
  const progress = () => clamp((time - enter) / coasterDuration)
  return {
    place: coaster,
    entry,
    mount: train.seat,
    tilts: true,
    rumbles: true,
    get phase() {
      return phase()
    },
    get boarding() {
      return boarding()
    },
    ...standardPrompts({ place: coaster, entry, phase }),
    arrive() {
      time = 0
    },
    reset() {
      time = -1
    },
    update({ t, dt, camera }: Tick) {
      if (time >= 0) time += dt
      if (time >= finish) time = -1
      train.update(t, dt, time < 0 ? null : progress(), camera)
    },
    carry(rider) {
      const u = boarding()
      rider.position.lerpVectors(rider.start, rider.seat, u)
      rider.position.y += sin(u * pi) * 0.55
      const face = forward.set(0, 0, 1).applyQuaternion(train.seat.getWorldQuaternion(rider.rotation))
      rider.facing = heading(face.x, face.z)
      if (u < 0.84) return 'walk'
      return phase() === 'riding' && rider.seat.y > 6 ? 'joy' : 'sit'
    },
    view({ camera, look, seat, first, yaw, pitch, zoom }) {
      // Use the car's basis (including roll) for a horizon that banks with the train.
      train.seat.getWorldQuaternion(rotation)
      camera.up.set(0, 1, 0).applyQuaternion(rotation)
      if (first) {
        forward.set(0, 0, 1).applyQuaternion(rotation)
        camera.position.copy(seat).addScaledVector(camera.up, 1.07).addScaledVector(forward, 0.22)
        look
          .set(sin(yaw), -Math.tan(0.08 + pitch), cos(yaw))
          .applyQuaternion(rotation)
          .add(camera.position)
      } else {
        const a = yaw - 0.51
        const distance = 4.85 * zoom
        camera.position
          .set(sin(a) * distance, 1.67 + pitch * distance, cos(a) * distance)
          .applyQuaternion(rotation)
          .add(seat)
        look.copy(seat).addScaledVector(camera.up, 0.54)
      }
      camera.lookAt(look)
    },
  } satisfies Attraction
}
