import * as T from 'three'
import { dimAtNight } from '../art/climate.ts'
import type { Point } from '../core/geometry.ts'
import { heading } from '../core/math.ts'

/** Marks last this many seconds. */
const lasting = 7
const most = 180

/** The lines that a skater's blades leave on the ice. Returns a function that draws them. */
export function createSkateMarks(scene: T.Scene) {
  const material = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false })
  dimAtNight(material)
  const lines = new T.InstancedMesh(new T.BoxGeometry(), material, most * 2)
  lines.frustumCulled = false
  scene.add(lines)
  const dummy = new T.Object3D()
  const marks: { x: number; z: number; yaw: number; length: number; time: number }[] = []
  let last: Point | undefined
  return (t: number, p: Point, skating: boolean) => {
    if (!skating) last = undefined
    else if (!last) last = { x: p.x, z: p.z }
    else {
      const dx = p.x - last.x,
        dz = p.z - last.z,
        length = Math.hypot(dx, dz)
      if (length > 0.16) {
        // A jump to another place leaves no line.
        if (length < 1.5) marks.push({ x: p.x - dx / 2, z: p.z - dz / 2, yaw: heading(dx, dz), length, time: t })
        last = { x: p.x, z: p.z }
      }
    }
    while (marks.length > most || marks[0]?.time < t - lasting) marks.shift()
    let count = 0
    for (const { x, z, yaw, length, time } of marks) {
      const fade = 1 - (t - time) / lasting
      for (const side of [-0.12, 0.12]) {
        dummy.position.set(x + side * Math.cos(yaw), 0.012, z - side * Math.sin(yaw))
        dummy.rotation.y = yaw
        dummy.scale.set(0.028 * fade, 0.004, length)
        dummy.updateMatrix()
        lines.setMatrixAt(count++, dummy.matrix)
      }
    }
    lines.count = count
    lines.instanceMatrix.needsUpdate = true
  }
}
