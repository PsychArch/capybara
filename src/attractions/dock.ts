import type * as T from 'three'
import { bulb, Kit, palette as p } from '../art/kit.ts'
import { typeLabel } from '../art/lettering.ts'
import type { AttractionPlace } from './places.ts'

/** Short boarding bridges on the north bank. The walking boundary stays on shore. */
export function dock(scene: T.Scene, place: AttractionPlace, color: string) {
  const k = new Kit()
  for (let i = 0; i < 5; i++)
    k.box([0, 0, 1.65 + i * 0.32], [4, 0.18, 0.31], i % 2 ? p.toast : p.biscuit, 0.025, undefined, 'wood')
  for (const s of [-1, 1]) {
    k.cyl([s * 1.93, 1.22, 2.28], 0.12, 0.14, 4.52, p.dark)
    k.ellipse([s * 1.93, 3.63, 2.28], [0.18, 0.21, 0.18], bulb)
    k.box([s * 2.34, -0.04, 0], [0.72, 0.22, 4.6], color, 0.08)
    for (const z of [-2, 0, 2]) {
      k.cyl([s * 2.36, -0.46, z], 0.16, 0.19, 2.2, p.brown)
      k.ellipse([s * 2.36, 0.67, z], [0.16, 0.14, 0.16], bulb)
    }
  }
  k.box([0, 3.28, 2.28], [3.8, 0.85, 0.22], p.cream, 0.08)
  k.box([0, 3.28, 2.32], [3.65, 0.74, 0.24], color, 0.07)
  k.label([0, 3.28, 2.46], 3.44, 0.7, typeLabel(place.name))
  const pier = k.group(place.name + ' dock')
  pier.position.set(place.x, 0, place.z)
  scene.add(pier)
}
