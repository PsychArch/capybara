import * as T from 'three'
import { night, season } from '../art/climate.ts'
import { cos, pi, sin } from '../core/math.ts'
import { riverPoint } from './geography.ts'

const count = 64

function puff() {
  const size = 64,
    canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')!
  const cloud = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  cloud.addColorStop(0, '#ffffffff')
  cloud.addColorStop(0.5, '#ffffff66')
  cloud.addColorStop(1, '#ffffff00')
  c.fillStyle = cloud
  c.fillRect(0, 0, size, size)
  return new T.CanvasTexture(canvas)
}

/** In winter the lagoon is a warm yuzu bath. Returns a function that moves its steam. */
export function createSteam(scene: T.Scene) {
  const geometry = new T.BufferGeometry()
  const position = new T.BufferAttribute(new Float32Array(count * 3), 3),
    color = new T.BufferAttribute(new Float32Array(count * 4).fill(1), 4)
  geometry.setAttribute('position', position)
  geometry.setAttribute('color', color)
  const material = new T.PointsMaterial({
    map: puff(),
    size: 3.1,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
  })
  const steam = new T.Points(geometry, material)
  steam.frustumCulled = false
  scene.add(steam)
  season.follow((now) => (steam.visible = now === 'winter'))
  night.follow((dark) => material.color.set(0xf4fbff).lerp(new T.Color(0x7f9bc4), dark))
  return (time: number) => {
    if (!steam.visible) return
    for (let i = 0; i < count; i++) {
      const age = (time * (0.1 + 0.03 * sin(i * 7)) + i * 0.618) % 1
      const { x, z } = riverPoint(i * 2.4, 0.35 + 0.75 * ((i * 0.37) % 1))
      position.setXYZ(i, x + sin(time * 0.3 + i) * 0.7 + age * 0.9, 0.35 + age * 2.7, z + cos(time * 0.23 + i) * 0.6)
      color.setW(i, 0.42 * sin(pi * age))
    }
    position.needsUpdate = color.needsUpdate = true
  }
}
