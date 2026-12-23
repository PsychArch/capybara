import * as T from 'three'
import { cos, sin } from '../core/math.ts'

/** Petals drifting through the park. Returns a function that moves them. */
export function createPetals(scene: T.Scene) {
  const petals = new T.BufferGeometry()
  const positions = new Float32Array(630)
  petals.setAttribute('position', new T.BufferAttribute(positions, 3))
  const dust = new T.Points(
    petals,
    new T.PointsMaterial({ color: 0xffec9b, size: 0.049, transparent: true, opacity: 0.84 }),
  )
  dust.frustumCulled = false
  scene.add(dust)
  return (time: number) => {
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = ((i * 11.6 + time * 0.47) % 60) - 30 + sin(time + i) * 0.44
      positions[i + 1] = 12 - ((i * 7.431 + time * 0.49) % 12)
      positions[i + 2] = ((i * 13.583) % 45) - 12 + cos(time + i) * 0.71
    }
    petals.attributes.position.needsUpdate = true
  }
}
