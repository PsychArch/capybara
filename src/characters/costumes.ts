import * as T from 'three'
import { Cloth, Shiny } from './material.ts'
import { Body, Head } from './skeleton.ts'
import type { Sculpt } from './sculpt.ts'
import type { PlayerLook } from './playerLooks.ts'

export function costume(s: Sculpt, look: PlayerLook) {
  const { trim } = look
  const { q } = s
  if (look?.theme === 'pirate') {
    const red = look.hatColor ?? trim,
      fold = look.accent ?? trim
    s.form(Head, red, [0, 1.575, 0.018], [0.433, 0.186, 0.395], {
      exponent: 0.76,
      taper: -0.08,
      finish: Cloth,
      detail: 1.55,
    })
    if (q) {
      s.cord(
        Head,
        fold,
        [
          [-0.31, 1.47, 0.28],
          [-0.12, 1.435, 0.385],
          [0.1, 1.438, 0.385],
          [0.29, 1.482, 0.275],
        ],
        0.018,
        true,
        Cloth,
      )
      s.form(Head, red, [0.39, 1.49, 0.105], [0.088, 0.077, 0.08], { finish: Cloth, detail: 1.2 })
      s.form(Head, red, [0.475, 1.43, 0.095], [0.055, 0.135, 0.06], {
        rotation: [0.12, 0.15, 0.61],
        finish: Cloth,
        exponent: 0.72,
      })
      s.form(Head, red, [0.45, 1.435, 0.19], [0.052, 0.12, 0.055], {
        rotation: [-0.15, -0.22, 0.3],
        finish: Cloth,
        exponent: 0.72,
      })
    }
  } else if (look?.theme === 'magician') {
    const purple = look.hatColor ?? 0x5b2fa3,
      gold = look.accent ?? trim
    s.form(Head, purple, [0, 1.55, 0.01], [0.535, 0.063, 0.47], {
      rotation: [-0.045, 0, 0.02],
      exponent: 0.86,
      finish: Cloth,
      detail: 1.7,
    })
    s.form(Head, purple, [0, 1.635, -0.01], [0.335, 0.145, 0.305], {
      exponent: 0.72,
      taper: -0.14,
      finish: Cloth,
      detail: 1.45,
    })
    s.form(Head, purple, [0.022, 1.77, -0.065], [0.257, 0.155, 0.24], {
      rotation: [0, 0, -0.11],
      exponent: 0.77,
      taper: -0.32,
      finish: Cloth,
      detail: 1.35,
    })
    s.form(Head, purple, [0.068, 1.906, -0.125], [0.168, 0.15, 0.16], {
      rotation: [0, 0, -0.23],
      exponent: 0.82,
      taper: -0.52,
      finish: Cloth,
      detail: 1.25,
    })
    s.form(Head, purple, [0.135, 2.027, -0.185], [0.085, 0.125, 0.085], {
      rotation: [0, 0, -0.34],
      exponent: 0.9,
      taper: -0.52,
      finish: Cloth,
      detail: 1.1,
    })
    s.form(Head, gold, [0.176, 2.146, -0.222], [0.068, 0.068, 0.068], {
      finish: Shiny,
      detail: 1.1,
      exponent: 0.82,
    })
    s.form(Head, gold, [0, 1.608, -0.02], [0.347, 0.035, 0.317], {
      exponent: 0.7,
      finish: Cloth,
      detail: 1.3,
    })
    if (q) {
      for (const [x, y, z, r] of [
        [0.02, 1.74, 0.17, 0.029],
        [0.13, 1.825, 0.115, 0.025],
        [-0.12, 1.66, 0.19, 0.024],
        [0.38, 1.6, 0.3, 0.026],
      ])
        s.form(Head, gold, [x, y, z], [r, r * 1.2, 0.014], { finish: Shiny, exponent: 0.78, detail: 0.8 })
    }
  }
  if (look?.theme === 'dino') {
    const plate = look.accent ?? trim
    for (const [y, z, ry, rz, tilt] of [
      [1.731, 0.06, 0.079, 0.082, 0.08],
      [1.711, -0.085, 0.085, 0.09, -0.15],
      [1.642, -0.222, 0.095, 0.094, -0.42],
      [1.585, -0.322, 0.082, 0.08, -0.68],
    ])
      s.form(Head, plate, [0, y, z], [0.052, ry, rz], {
        rotation: [tilt, 0, 0],
        exponent: 0.8,
        taper: -0.22,
        finish: Cloth,
        detail: 0.95,
      })
    for (const side of [-1, 1]) {
      s.form(Head, plate, [side * 0.22, 1.692, -0.025], [0.045, 0.064, 0.066], {
        rotation: [0, 0, -side * 0.48],
        exponent: 0.82,
        taper: -0.2,
        finish: Cloth,
        detail: 0.9,
      })
      s.form(Head, plate, [side * 0.292, 1.634, -0.17], [0.042, 0.066, 0.066], {
        rotation: [-0.28, 0, -side * 0.66],
        exponent: 0.82,
        taper: -0.2,
        finish: Cloth,
        detail: 0.9,
      })
    }
  }
  costumeDetails(s, look)
  if (look.theme === 'dino') dinoTail(s, look)
}

function costumeDetails(s: Sculpt, look: PlayerLook) {
  if (look.theme === 'explorer') {
    // A little brass compass on the front of the explorer's bib.
    s.form(Body, 0x9a5b2a, [0, 0.735, 0.29], [0.052, 0.052, 0.014], { finish: Shiny, exponent: 0.85, detail: 0.8 })
    s.form(Body, 0xffd05a, [0, 0.735, 0.299], [0.041, 0.041, 0.012], { finish: Shiny, exponent: 0.82, detail: 0.8 })
    s.form(Body, 0xfff6da, [0, 0.735, 0.309], [0.03, 0.03, 0.009], { finish: Cloth, detail: 0.72 })
    s.form(Body, 0xe94831, [0.006, 0.743, 0.319], [0.008, 0.026, 0.006], {
      rotation: [0, 0, -0.6],
      detail: 0.55,
      finish: Shiny,
    })
  } else if (look.theme === 'astronaut') {
    // A small control box and three lights turn the striped suit into a space suit.
    s.form(Body, 0x304b70, [-0.105, 0.72, 0.232], [0.086, 0.057, 0.025], { finish: Shiny, detail: 0.8 })
    s.form(Body, 0xffb545, [-0.148, 0.72, 0.256], [0.017, 0.017, 0.012], { finish: Shiny, detail: 0.65 })
    s.form(Body, 0x48bbd4, [-0.105, 0.722, 0.256], [0.017, 0.017, 0.012], { finish: Shiny, detail: 0.65 })
    s.form(Body, 0xef6043, [-0.062, 0.72, 0.25], [0.017, 0.017, 0.012], { finish: Shiny, detail: 0.65 })
  } else if (look.theme === 'painter') {
    const paint: [number, number, number, number, number][] = [
      [-0.14, 0.72, 0.226, 0.029, 0x3a86ff],
      [0.11, 0.75, 0.233, 0.025, 0xffb703],
      [0.02, 0.65, 0.252, 0.031, 0x2a9d8f],
      [0.17, 0.63, 0.21, 0.023, 0xef476f],
      [-0.09, 0.61, 0.237, 0.026, 0xff7f11],
    ]
    for (const [x, y, z, r, color] of paint)
      s.form(Body, color, [x, y, z], [r, r * 0.88, 0.011], { finish: Cloth, detail: 0.7, exponent: 0.84 })
  }
}

function dinoTail(s: Sculpt, look: PlayerLook) {
  const green = look.shirt,
    tip = look.pants,
    plate = look.accent ?? look.trim
  s.form(Body, green, [0, 0.485, -0.272], [0.135, 0.115, 0.145], {
    finish: Cloth,
    exponent: 0.72,
    taper: -0.36,
    detail: 1.1,
  })
  s.form(Body, green, [0, 0.442, -0.415], [0.1, 0.085, 0.14], {
    finish: Cloth,
    exponent: 0.77,
    taper: -0.5,
    detail: 1.0,
  })
  s.form(Body, tip, [0, 0.409, -0.538], [0.066, 0.061, 0.105], {
    finish: Cloth,
    exponent: 0.84,
    taper: -0.5,
    detail: 0.92,
  })
  for (let i = 0; i < 3; i++)
    s.form(Body, plate, [0, 0.57 - i * 0.052, -0.19 - i * 0.13], [0.047 - i * 0.005, 0.067 - i * 0.007, 0.065 - i * 0.007], {
      rotation: [-0.32 - i * 0.14, 0, 0],
      exponent: 0.8,
      finish: Cloth,
      detail: 0.9,
    })
}

let bubbleGeo: T.SphereGeometry | undefined
let collarGeo: T.TorusGeometry | undefined
const bubbleMaterial = new T.MeshStandardMaterial({
  color: 0xc7f5ff,
  transparent: true,
  opacity: 0.2,
  roughness: 0.08,
  metalness: 0.08,
  side: T.DoubleSide,
  depthWrite: false,
})
const collarMaterial = new T.MeshStandardMaterial({ color: 0xf3f1e8, roughness: 0.34, metalness: 0.48 })
export function astronautHelmet(head: T.Bone) {
  bubbleGeo ??= new T.SphereGeometry(0.56, 28, 16, 0, Math.PI * 2, 0, 2.1)
  collarGeo ??= new T.TorusGeometry(0.483, 0.058, 8, 32)
  const helmet = new T.Group()
  const dome = new T.Mesh(bubbleGeo, bubbleMaterial)
  dome.position.set(0, 0.353, 0.08)
  dome.renderOrder = 2
  const collar = new T.Mesh(collarGeo, collarMaterial)
  collar.rotation.x = Math.PI / 2
  collar.position.set(0, 0.07, 0.08)
  helmet.add(dome, collar)
  helmet.name = 'astronaut helmet'
  head.add(helmet)
  return helmet
}
