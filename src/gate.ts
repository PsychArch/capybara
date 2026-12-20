import * as T from 'three'
import { Kit, palette } from './fixtureKit.ts'
import { typeLabel } from './parkLettering.ts'
import { archZ, desks } from './layout.ts'
import { createCapybara } from './characters.ts'

export function createGate(scene: T.Scene) {
  const rails = new Kit()
  for (const side of [-1, 1]) {
    for (const z of [1, 4]) {
      rails.cyl([3.2 * side, 0.5, z], 0.08, 0.11, 1, palette.teal)
      rails.ellipse([3.2 * side, 1, z], [0.14, 0.14, 0.14], palette.orange)
    }
    rails.box([3.2 * side, 0.8, 2.5], [0.08, 0.13, 3], palette.cream)
  }
  for (const z of [1, 4]) rails.box([0, 0.8, z], [6.4, 0.13, 0.08], palette.coral)
  const barrier = rails.group('Queue')
  barrier.position.z = archZ
  scene.add(barrier)
  const staff = desks.map(({ x, z }, i) => {
    const kit = new Kit()
    const paint = i ? palette.teal : palette.coral
    kit.box([0, 0.32, 0.65], [1.9, 0.64, 0.42], paint, 0.05)
    kit.box([0, 0.65, 0.65], [2, 0.09, 0.52], palette.butter, 0.04)
    for (const side of [-1, 1]) kit.cyl([side * 0.91, 1.1, 0], 0.05, 0.06, 2.2, palette.brown)
    kit.box([0, 2.19, 0], [2.3, 0.56, 0.2], paint, 0.08)
    kit.label([0, 2.19, 0.11], 2.15, 0.38, typeLabel(i ? 'Check In' : 'Tickets'))
    const booth = kit.group('Admission desk')
    booth.position.set(x, 0, z)
    const capy = createCapybara(51 + i, 'vendor')
    capy.root.position.set(x, 0.12, z)
    scene.add(booth, capy.root)
    return capy
  })
  return (t: number, dt: number, camera: T.Vector3, admitted: boolean, selling: boolean) => {
    barrier.visible = !admitted
    staff.forEach((capy, i) => {
      const wave = !admitted && selling === (i === 0)
      capy.update(t, dt, wave ? 'wave' : 'talk', capy.root.position.distanceTo(camera))
    })
  }
}
