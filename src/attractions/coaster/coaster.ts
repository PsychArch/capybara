import * as T from 'three'
import { createCoaster, coasterDuration } from './train.ts'
import { coaster, offset } from '../../world/layout.ts'
import { smooth } from '../stations.ts'

// The train always starts at the platform. The seated passenger follows the
// front car's full transform, including pitch on hills and roll through turns.
export function createExpress(scene: T.Scene) {
  const train = createCoaster(scene)
  const entry = offset(coaster, 0, coaster.reach)
  const enter = 1.85,
    depart = enter + coasterDuration,
    finish = depart + 1.65
  let time = -1
  const gatePosition = train.seat.getWorldPosition(new T.Vector3())
  return {
    data: coaster,
    entry,
    gatePosition,
    mount: train.seat,
    get phase() {
      if (time < 0) return 'running'
      if (time < enter) return 'boarding'
      if (time < depart) return 'riding'
      return 'leaving'
    },
    get boarding() {
      return smooth((time - 0.1) / 1.52) * smooth((finish - time) / 1.42)
    },
    get approach() {
      return 1
    },
    get progress() {
      return T.MathUtils.clamp((time - enter) / coasterDuration, 0, 1)
    },
    arrive() {
      time = 0
    },
    reset() {
      time = -1
    },
    update(t: number, dt: number, camera: T.Vector3) {
      if (time >= 0) time += dt
      if (time >= finish) time = -1
      train.update(t, dt, time < 0 ? null : this.progress, camera)
    },
  }
}
export type Express = ReturnType<typeof createExpress>
