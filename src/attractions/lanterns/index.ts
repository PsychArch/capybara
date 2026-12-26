import * as T from 'three'
import { frozen, night } from '../../art/climate.ts'
import { brass, bulb, fixture, palette as p } from '../../art/kit.ts'
import { dot } from '../../art/mapBrush.ts'
import { createGuest } from '../../characters/capybara.ts'
import { clamp, cos, pi, sin, smooth, tau } from '../../core/math.ts'
import {
  type Attraction,
  type AttractionContext,
  type AttractionEntry,
  type RidePhase,
  standardPrompts,
} from '../attraction.ts'
import { dock } from '../dock.ts'
import { entrance, lanterns } from '../places.ts'

const silk = new T.MeshStandardMaterial({ color: '#ff800c', emissive: '#ff6300', roughness: 0.68 })
night.follow((dark) => (silk.emissiveIntensity = 0.13 + 0.58 * dark))
const lanternModel = (segments: number) =>
  fixture('Mandarin lantern', (k) => {
    // Open windows between two ribbed halves of a paper mandarin.
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      k.local([0, 0, 0], [0, a, 0], () => {
        k.ellipse([0, 0.39, 0.77], [0.45, 0.57, 0.79], silk, [-0.25, 0, 0], segments)
        k.ellipse([0, 3.38, 0.77], [0.46, 0.7, 0.84], silk, [0.31, 0, 0], segments)
        k.ellipse([0, 2.98, 1.46], [0.063, 0.082, 0.063], bulb, undefined, 6)
        if (i % 3 === 1)
          k.pipe(
            [
              [0, 0.66, 1.42],
              [0, 1.6, 1.69],
              [0, 3.15, 1.43],
            ],
            0.045,
            brass,
          )
      })
    }
    for (const y of [0.76, 3.06]) {
      k.hoop([0, y, 0], 1.49, 0.085, p.cherry, [pi / 2, 0, 0])
      k.hoop([0, y + 0.08, 0], 1.49, 0.036, brass, [pi / 2, 0, 0])
    }
    k.cyl([0, 0.6, 0], 1.29, 1.16, 0.43, p.toast)
    k.cyl([0, 0.87, 0], 1.23, 1.25, 0.18, p.cherry)
    k.cyl([0, 4.09, 0], 0.1, 0.18, 0.5, p.brown)
    k.ellipse([0.48, 4.3, 0], [0.72, 0.13, 0.32], p.leaf, [0, 0, 0.22])
    k.ellipse([-0.32, 4.25, 0], [0.46, 0.11, 0.23], p.green, [0, 0, -0.32])
    k.ellipse([0, 0.08, 0], [0.54, 0.25, 0.54], bulb)
    for (const s of [-1, 1]) {
      k.cyl([s * 1.31, 0.17, 0], 0.034, 0.034, 0.71, p.cherry)
      k.ellipse([s * 1.31, -0.15, 0], [0.1, 0.1, 0.1], brass)
      k.cyl([s * 1.31, -0.37, 0], 0.065, 0.15, 0.34, p.coral)
    }
  })

const lantern = lanternModel(12),
  passingLantern = lanternModel(6)
const { x, z } = lanterns
export const board = 2,
  land = 48,
  finish = 50,
  fleetSize = 12
const bay = { x: 28.9, z: -27.3 }
const heading = (t: number) => 2.34 * smooth((t - 3) / 9) + tau * smooth((t - 12) / 26) - 2.34 * smooth((t - 38) / 9)

// The passenger climbs at the pier, crosses above the procession, then
// drifts down inside its ring. Dispatch never needs to wait for a gap.
export function flight(t: number, out = new T.Vector3()) {
  const lift = smooth((t - board) / 6) * smooth((land - t) / 6)
  const join = smooth((t - 6) / 7) * smooth((44 - t) / 7)
  const a = 2.34 + tau * smooth((t - 12) / 26)
  const crest = smooth((t - 16) / 8) * smooth((36 - t) / 8)
  return out.set(
    x + join * (bay.x - 4.7 * sin(a) - x),
    0.17 + lift * (17.4 + 0.32 * sin(t * 1.1) - 5.7 * crest),
    z + join * (bay.z - 4.3 * cos(a) - z),
  )
}

export function companion(t: number, i: number, out = new T.Vector3()) {
  const a = (i * tau) / fleetSize - t * 0.14
  return out.set(bay.x + 8.8 * sin(a), 9 + 1.9 * sin(3 * a + t * 0.7), bay.z + 8.5 * cos(a))
}

// Small pools of broken golden light on the lake beneath passing lanterns.
// The park's lake shader handles full mirror reflections on higher settings.
const shimmer = fixture('Lantern glints', (k) => {
  for (let i = 0; i < 16; i++) {
    const a = i * 1.73
    k.ellipse([sin(a) * 0.26, 0, i * 0.21 - 1.6], [0.22 + 0.41 * sin((pi * i) / 16), 0.013, 0.047], bulb, undefined, 6)
  }
})
// Batch the moving fleet by finish. Keep the four animated guests, using
// the same seasonal outfits and waving poses as on the shore.
function passing(scene: T.Scene) {
  function instances(template: T.Group) {
    return template.children.map((child) => {
      const part = child as T.Mesh
      const mesh = new T.InstancedMesh(part.geometry, part.material, fleetSize)
      mesh.name = template.name
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.boundingSphere = new T.Sphere(new T.Vector3(bay.x, 6.5, bay.z), 15)
      scene.add(mesh)
      return mesh
    })
  }
  const baskets = instances(passingLantern()),
    glints = instances(shimmer())
  const guests = Array.from({ length: 4 }, (_, i) => {
    const guest = createGuest(189 + i)
    scene.add(guest.root)
    return guest
  })
  const pose = new T.Object3D()
  return (t: number, dt: number, camera: T.Vector3) => {
    const shine = night.level > 0.25
    for (let i = 0; i < fleetSize; i++) {
      companion(t, i, pose.position)
      const a = (i * tau) / fleetSize - t * 0.14
      pose.rotation.y = a + pi + 0.4 * sin(t * 0.5 + i)
      pose.scale.setScalar(1)
      pose.updateMatrix()
      for (const mesh of baskets) mesh.setMatrixAt(i, pose.matrix)
      if (i % 3 === 0) {
        const guest = guests[i / 3]
        guest.root.position.copy(pose.position).y += 0.96
        guest.root.rotation.y = pose.rotation.y
        guest.update(t, dt, sin(a) > 0.8 ? 'sitWave' : 'sit', camera.distanceTo(pose.position))
      }
      if (shine) {
        pose.position.y = -0.595
        pose.rotation.y = 0
        pose.scale.setScalar(night.level * (frozen() ? 0.48 : 0.84 + 0.12 * sin(t * 4 + i)))
        pose.updateMatrix()
        for (const mesh of glints) mesh.setMatrixAt(i, pose.matrix)
      }
    }
    for (const mesh of baskets) mesh.instanceMatrix.needsUpdate = true
    for (const mesh of glints) {
      mesh.visible = shine
      if (shine) mesh.instanceMatrix.needsUpdate = true
    }
  }
}
function create({ scene, audio }: AttractionContext): Attraction {
  const entry = entrance(lanterns)
  dock(scene, lanterns, '#a13b24')
  const basket = lantern(),
    mount = new T.Group(),
    others = passing(scene)
  // One short-range light moves with the player so hats and waving paws
  // stay visible above the static park lighting at night.
  const glow = new T.PointLight(0xffc279, 0, 3)
  glow.position.set(0, 2.7, 1)
  basket.add(glow)
  night.follow((dark) => (glow.intensity = 3.4 * dark))
  scene.add(basket)
  mount.position.set(0, 0.96, 0)
  basket.add(mount)
  let time = -1,
    wave = 0
  const phase = (): RidePhase => (time < 0 ? 'running' : time < board ? 'boarding' : time < land ? 'riding' : 'leaving')
  const prompts = standardPrompts({ place: lanterns, entry, phase })
  function place() {
    flight(time, basket.position)
    basket.rotation.y = heading(time)
  }
  function reset() {
    time = -1
    wave = 0
    place()
  }
  reset()
  const target = new T.Vector3()
  return {
    ...prompts,
    place: lanterns,
    entry,
    mount,
    get phase() {
      return phase()
    },
    get boarding() {
      return smooth(time / board) * smooth((finish - time) / (finish - land))
    },
    arrive() {
      time = 0
    },
    reset,
    wave() {
      if (phase() !== 'riding') return false
      wave = 1.7
      return true
    },
    hint(first) {
      return phase() === 'riding'
        ? 'Flying Orange Lanterns <kbd>F</kbd> Wave <kbd>C</kbd> ' +
            (first ? 'Outside' : 'Rider view') +
            ' <kbd>Esc</kbd> Exit'
        : prompts.hint(first)
    },
    update({ t, dt, camera }) {
      others(t, dt, camera)
      if (time < 0) return
      if (time < board && time + dt >= board) audio.effect('bell')
      time += dt
      wave = Math.max(0, wave - dt)
      if (time >= finish) reset()
      else place()
    },
    carry(rider) {
      const u = this.boarding
      rider.position.lerpVectors(time >= land ? target.set(entry.x, 0, entry.z) : rider.start, rider.seat, u)
      rider.position.y += sin(pi * u) * 1.18
      rider.facing = basket.rotation.y
      return u < 0.86 ? 'walk' : wave ? 'sitWave' : 'sit'
    },
    view({ camera, look, seat, first, yaw, pitch, zoom }) {
      const high = smooth((seat.y - 1.13) / 12)
      if (first) {
        const a = basket.rotation.y + yaw
        camera.position.copy(seat).y += 1.12
        camera.position.x += 0.52 * sin(a)
        camera.position.z += 0.52 * cos(a)
        look.set(sin(a), -Math.tan(clamp(0.43 * high + pitch, -0.3, 1)), cos(a)).add(camera.position)
      } else {
        // Pass beside the sign and look across the moving ring to the opposite shore.
        const arc = smooth((time - 1.6) / 1.4) * smooth((48.4 - time) / 1.4)
        const inward = smooth((time - 4) / 6) * smooth((46 - time) / 6)
        const a = yaw + arc * 1.33 + (2.34 - pi - 1.33) * inward + tau * smooth((time - 12) / 26)
        const d = (5.9 + 2 * high) * zoom * clamp(1 / camera.aspect, 1, 1.6)
        camera.position.set(seat.x + d * sin(a), seat.y + 1.24 + d * (0.51 * high + pitch), seat.z + d * cos(a))
        look.copy(seat).y += 0.72
      }
      camera.lookAt(look)
    },
    inspect: () => ({ flightTime: time, waving: wave > 0 }),
  }
}

export const flyingLanterns: AttractionEntry = {
  place: lanterns,
  create,
  map: {
    label: { x: 18.8, z: -22.2 },
    icon(c) {
      dot(c, 0, 0, 3.7, '#ff8a1c', 'white')
      dot(c, 0, 0, 2.5, '#ffcf4f')
      dot(c, 0, 0, 1.35, '#fff6d0')
      dot(c, 0.9, -3.3, 0.8, '#528637')
    },
  },
}
