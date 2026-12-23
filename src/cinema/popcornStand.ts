import * as T from 'three'
import { brass, bulb, fixture, Kit, palette as p, windowGlass } from '../art/kit.ts'
import { typeLabel } from '../art/lettering.ts'
import type { Triple } from '../core/geometry.ts'
import { clamp } from '../core/math.ts'
import { random } from '../core/random.ts'
import { type Flavor, flight, launches, Popper } from './popcorn.ts'

const coatings: Record<Flavor, [string, string]> = {
  Chocolate: ['#673225', '#b76236'],
  Strawberry: ['#ed4670', '#ffa4b6'],
  Plain: [p.butter, p.paper],
}
const front: Triple = [Math.PI / 2, 0, 0]

function bucket(flavor: Flavor) {
  return fixture(flavor + ' popcorn', (k) => {
    const stripe = Math.PI / 8
    for (let i = 0; i < 16; i++) k.wedge([0, 0.19, 0], 0.236, 0.17, 0.38, i % 2 ? p.coral : p.paper, i * stripe, stripe)
    k.cyl([0, 0.012, 0], 0.175, 0.175, 0.024, p.cherry)
    k.hoop([0, 0.38, 0], 0.235, 0.016, p.paper, front)
    k.cyl([0, 0.2, 0.205], 0.112, 0.112, 0.033, p.gold, [1.4, 0, 0])
    k.ellipse([0, 0.2, 0.225], [0.093, 0.081, 0.019], p.butter)
    for (const side of [-1, 1]) k.ellipse([side * 0.036, 0.21, 0.244], [0.009, 0.014, 0.006], p.cocoa)
    k.ellipse([0, 0.184, 0.245], [0.014, 0.009, 0.006], p.cocoa)
    const colors = coatings[flavor]
    k.ellipse([0, 0.38, 0], [0.23, 0.106, 0.23], colors[0])
    const rnd = random(57)
    for (let i = 0; i < 36; i++) {
      const color = colors[rnd() < 0.5 ? 0 : 1]
      const r = Math.sqrt(i / 36) * 0.213
      const x = r * Math.cos(i * 2.4),
        z = r * Math.sin(i * 2.4),
        y = 0.494 - r * r * 2.1
      k.ellipse([x, y, z], [0.05, 0.048, 0.047], color, undefined, 8)
      k.ellipse([x + 0.023, y + 0.025, z], [0.032, 0.034, 0.034], color, undefined, 8)
    }
  })
}
const buckets = { Chocolate: bucket('Chocolate'), Strawberry: bucket('Strawberry'), Plain: bucket('Plain') }

export function createPopcornStand() {
  const k = new Kit()
  k.box([0, 0.59, 0], [3.14, 1.04, 1.25], p.cherry, 0.12)
  for (let i = -6; i <= 6; i++) k.box([i * 0.23, 0.63, 0.62], [0.23, 0.78, 0.04], i % 2 ? p.paper : p.coral)
  for (const y of [0.2, 1.02]) k.box([0, y, 0], [3.21, 0.085, 1.34], brass, 0.03)
  k.box([0, 1.12, 0], [3.48, 0.14, 1.63], p.cream, 0.06)
  k.box([0, 1.96, -0.55], [3.05, 1.56, 0.15], p.dark, 0.06)
  for (const x of [-1.45, 0.44, 1.45]) {
    k.cyl([x, 1.95, 0.46], 0.061, 0.061, 1.56, brass)
    for (const y of [1.28, 2.59]) k.cyl([x, y, 0.46], 0.091, 0.091, 0.18, p.coral)
  }
  k.box([-0.51, 1.92, 0.46], [1.86, 1.45, 0.012], windowGlass)
  k.cyl([-0.51, 1.32, 0], 0.46, 0.32, 0.26, p.coral)
  k.hoop([-0.51, 1.45, 0], 0.46, 0.035, brass, front)
  k.ellipse([-0.51, 1.45, 0], [0.436, 0.057, 0.436], p.gold)
  k.cyl([0.95, 1.214, 0.33], 0.368, 0.39, 0.048, p.teal)
  k.cyl([0.95, 2.23, -0.35], 0.3, 0.3, 0.26, brass, front)
  k.box([0, 2.93, 0], [3.48, 0.69, 1.48], p.cherry, 0.12)
  for (const y of [2.63, 3.23]) k.box([0, y, 0], [3.5, 0.07, 1.52], brass, 0.035)
  k.label([0, 2.93, 0.75], 2.74, 0.49, typeLabel('POPCORN'))
  for (const side of [-1, 1])
    for (const y of [2.76, 2.93, 3.1]) k.ellipse([side * 1.47, y, 0.75], [0.06, 0.06, 0.05], bulb)
  const root = k.group('Cinema popcorn stand')
  const light = new T.Mesh(new T.SphereGeometry(0.235, 20, 12), new T.MeshBasicMaterial())
  light.position.set(0.95, 2.23, -0.22)
  root.add(light)

  const rnd = random(87)
  const kernels = new T.InstancedMesh(new T.DodecahedronGeometry(0.085), new T.MeshStandardMaterial(), launches.length)
  kernels.frustumCulled = false
  root.add(kernels)
  const grain = new T.Object3D()
  const paths = launches.map((start) => ({
    start,
    x: rnd() * 0.58 - 0.29,
    z: rnd() * 0.59 - 0.295,
    end: rnd() * 1.56 - 0.78,
    height: 0.58 + rnd() * 0.55,
  }))
  const machine = new Popper()
  let serving: T.Group | undefined
  function draw() {
    const ready = machine.phase === 'ready'
    light.material.color.set(ready ? '#30ff70' : machine.flavor ? '#ffae16' : '#753839')
    if (serving) serving.visible = ready
    kernels.visible = machine.phase === 'popping'
    if (!kernels.visible) return
    paths.forEach(({ start, x, z, end, height }, i) => {
      const u = clamp((machine.elapsed - start) / flight)
      grain.position.set(-0.51 + x + u * (end - x), 1.5 + 4 * height * u * (1 - u) - 0.23 * u, z)
      grain.rotation.set(u * 7, i, u * 4)
      grain.scale.setScalar(0.48 + 0.68 * clamp(u * 12))
      grain.updateMatrix()
      kernels.setMatrixAt(i, grain.matrix)
    })
    kernels.instanceMatrix.needsUpdate = true
  }
  return {
    root,
    machine,
    draw,
    start(flavor: Flavor) {
      if (!machine.start(flavor)) return
      serving = buckets[flavor]()
      serving.visible = false
      serving.position.set(0.95, 1.238, 0.33)
      serving.scale.setScalar(1.48)
      root.add(serving)
      const colors = coatings[flavor]
      paths.forEach((_, i) => kernels.setColorAt(i, new T.Color(colors[i % 2])))
      kernels.instanceColor!.needsUpdate = true
    },
    take() {
      const flavor = machine.take()
      if (!flavor || !serving) return
      const bucket = serving
      bucket.removeFromParent()
      serving = undefined
      bucket.scale.setScalar(1)
      bucket.visible = true
      return { flavor, bucket }
    },
  }
}
