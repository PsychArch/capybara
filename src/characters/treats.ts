import * as T from 'three'
import type { Flavor } from '../cinema/popcorn.ts'
import { dollMaterial, Shiny, Waffle } from './material.ts'
import { Sculpt } from './sculpt.ts'
import { Espresso } from './wardrobe.ts'

export type Treat = 'ice cream' | { flavor: Flavor; bucket: T.Group }

let coneGeo: T.BufferGeometry | undefined
export function createCone(): T.Group {
  if (!coneGeo) {
    const s = new Sculpt(2)
    s.form(0, 0xe5a44e, [0, 0.144, 0], [0.068, 0.144, 0.068], {
      taper: 0.84,
      finish: Waffle,
      exponent: 0.29,
      detail: 1.26,
    })
    s.form(0, 0xd8893f, [0, 0.269, 0], [0.129, 0.017, 0.129], { finish: Waffle, detail: 1.23 })
    s.form(0, 0xffcb81, [0, 0.39, 0], [0.153, 0.145, 0.14], { exponent: 0.81, detail: 1.58 })
    s.form(0, 0xb06030, [0, 0.362, 0.122], [0.095, 0.057, 0.049], { exponent: 0.64 })
    for (const f of [-1, 1]) {
      s.form(0, 0xce7a40, [f * 0.106, 0.5, 0], [0.04, 0.055, 0.038], { finish: Waffle, rotation: [0, 0, -0.38 * f] })
      s.form(0, Espresso, [f * 0.083, 0.414, 0.12], [0.015, 0.019, 0.011], { finish: Shiny })
      s.form(0, Espresso, [f * 0.027, 0.376, 0.17], [0.013, 0.009, 0.005], { finish: Shiny })
      s.form(0, 0xf5805c, [f * 0.099, 0.379, 0.112], [0.03, 0.012, 0.01], { rotation: [0, 0.65 * f, 0] })
    }
    for (let i = 0; i < 10; ++i) {
      const a = (i * Math.PI) / 5
      s.form(0, 0xffcb81, [0.112 * Math.sin(a), 0.29, 0.112 * Math.cos(a)], [0.046, 0.042, 0.047], { detail: 0.76 })
    }
    coneGeo = s.mesh()
  }
  const cone = new T.Group(),
    dessert = new T.Mesh(coneGeo, dollMaterial)
  dessert.castShadow = true
  cone.add(dessert)
  return cone
}
