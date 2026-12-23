import * as T from 'three'
import type { Flavor } from './popcorn.ts'
import { defaultPlayerLook, type PlayerLook } from './playerLooks.ts'
import {
  Breton,
  Polka,
  GreenDots,
  Cloth,
  dice,
  dollMaterial,
  Fur,
  Gingham,
  Leather,
  type Point,
  Sculpt,
  Shiny,
  Straw,
  Waffle,
} from './character-sculpt.ts'

export type Treat = 'ice cream' | { flavor: Flavor; bucket: T.Group }
export type Pose =
  | 'idle'
  | 'swim'
  | 'splash'
  | 'sleep'
  | 'walk'
  | 'run'
  | 'climb'
  | 'hang'
  | 'jump'
  | 'land'
  | 'sit'
  | 'sitWave'
  | 'sitEat'
  | 'wave'
  | 'eat'
  | 'joy'
  | 'talk'
export const jumpDuration = 0.76
export const landingDuration = 0.17
const thighLength = 0.127,
  shinLength = 0.104
function isSeated(pose: Pose) {
  return pose === 'sleep' || pose === 'sit' || pose === 'joy' || pose === 'sitWave' || pose === 'sitEat'
}
type Role = 'player' | 'guest' | 'vendor'
const Body = 0,
  Head = 1,
  Lids = 2,
  Jaw = 3,
  Ear = 4,
  Arm = 6,
  Elbow = 8,
  Leg = 10,
  Knee = 12,
  Ankle = 14
const Espresso = 0x49241d,
  Ink = 0x2e1919,
  Cream = 0xffefcf,
  Coral = 0xe94831,
  Golden = 0xffad27,
  Teal = 0x068e98
const tones = [
  [0xbd733e, 0x88452b, 0x5c3022],
  [0xd58b4c, 0x9e532e, 0x693829],
  [0xa55b39, 0x783b26, 0x532c24],
  [0xe0a467, 0xae704a, 0x754027],
  [0xcc8342, 0x95532a, 0x6a3625],
  [0x945338, 0x6e3b27, 0x522522],
]
const clothes = [
  [Cream, Teal, Coral],
  [0xff825a, 0x425986, 0xffc241],
  [0x67c9bc, 0x12556f, 0xd03833],
  [0xf5cb47, 0x476687, 0x489875],
  [0xf595a0, 0xb93256, 0xffd452],
  [0x75bbe6, 0x305086, 0xffac34],
  [Cream, 0x4e9770, 0xff7452],
  [0xc197dd, 0x694b93, 0xffb232],
  [0xe75534, 0x8e3143, 0xffdd86],
  [0xfdf1da, 0x3276a4, 0xe33b28],
  [0xffab37, 0x116568, 0xff6544],
]

function wardrobe(seed: number, role: Role, look?: PlayerLook) {
  const random = dice(seed + 93)
  const player = role === 'player',
    vendor = role === 'vendor'
  const profile = player ? (look ?? defaultPlayerLook) : undefined
  const age = role === 'guest' ? seed % 10 : -1
  const child = age === 1 || age === 4,
    teen = age === 3,
    elder = age === 7
  const scale = player ? 1 : child ? 0.64 + random() * 0.12 : teen ? 0.8 + random() * 0.1 : 0.93 + random() * 0.14
  const breadth = player ? 1 : child ? 1.12 : teen ? 0.91 : 0.88 + random() * 0.29
  const [fur, muzzle, paw] = profile
    ? [profile.fur, profile.muzzle, profile.paw]
    : elder
      ? [0xad8469, 0x896047, 0x644437]
      : tones[Math.floor(random() * tones.length)]
  const [shirt, pants, trim] = profile
    ? [profile.shirt, profile.pants, profile.trim]
    : clothes[vendor ? 9 : Math.floor(random() * clothes.length)]
  const outfit = profile ? profile.outfit : vendor ? 0 : Math.floor(random() * 5)
  const hat = profile ? profile.hat : vendor ? 7 : elder ? 0 : Math.floor(random() * 9)
  const glasses = profile ? profile.glasses : elder || (role === 'guest' && random() < 0.09)
  const bag = profile ? profile.bag : !vendor && random() < 0.21
  return {
    player,
    vendor,
    child,
    teen,
    elder,
    scale,
    breadth,
    fur,
    muzzle,
    paw,
    shirt,
    pants,
    trim,
    outfit,
    hat,
    look: profile,
    orange: profile ? profile.orange : hat === 6,
    glasses,
    bag,
    mood: Math.floor(random() * 5),
    phase: random() * Math.PI * 2,
  }
}
type Outfit = ReturnType<typeof wardrobe>
function daisy(s: Sculpt, joint: number, [x, y, z]: Point, r: number) {
  for (let i = 0; i < 6; ++i) {
    const a = (i * Math.PI) / 3
    s.form(
      joint,
      Cream,
      [x + Math.sin(a) * r * 0.52, y + Math.cos(a) * r * 0.52, z],
      [r * 0.25, r * 0.46, r * 0.16],
      { rotation: [0, 0, -a], detail: 0.48 },
    )
  }
  s.form(joint, Golden, [x, y, z], [r * 0.31, r * 0.31, r * 0.24], { detail: 0.5 })
}

function face(s: Sculpt, d: Outfit, goggles?: number) {
  const { fur, muzzle, paw, mood, elder, glasses } = d
  const { q } = s
  // Broad forehead, low cheeks, a long squared-off bridge and barrel muzzle.
  s.form(Head, fur, [0, 1.223, 0.036], [0.429, 0.346, 0.385], {
    finish: Fur,
    detail: 1.85,
    taper: -0.085,
    exponent: 0.84,
    hairs: 1780,
  })
  s.form(Head, muzzle, [0, 1.143, 0.364], [0.293, 0.187, 0.222], {
    finish: Fur,
    detail: 1.45,
    exponent: 0.71,
    taper: -0.05,
    hairs: 250,
  })
  s.form(Head, paw, [0, 1.218, 0.564], [0.122, 0.057, 0.037], { detail: 1.08, exponent: 0.8 })
  for (let i = 0; i < 2; ++i) {
    const f = i * 2 - 1,
      ear = Ear + i
    const tucked =
      [1, 2, 4, 7, 8].includes(d.hat) || d.look?.theme === 'pirate' || d.look?.theme === 'magician'
    const earX = tucked ? 0.362 : 0.282,
      earY = tucked ? 1.393 : 1.497
    s.form(ear, paw, [earX * f, earY, 0.037], [0.095, 0.114, 0.068], {
      rotation: [0, 0, -f * 0.47],
      finish: Fur,
      hairs: 110,
    })
    if (q) {
      s.form(ear, 0x723c2c, [earX * f, earY + 0.009, 0.084], [0.069, 0.087, 0.029], {
        rotation: [0, 0, -f * 0.47],
        detail: 0.88,
      })
      s.form(ear, 0xd48268, [(earX - 0.008) * f, earY - 0.005, 0.103], [0.043, 0.06, 0.023], {
        rotation: [0, 0, -f * 0.47],
        detail: 0.82,
      })
    }

    const x = 0.246 * f,
      y = 1.294,
      z = 0.362
    if (q) {
      s.form(Head, 0xe98a5b, [0.32 * f, 1.192, 0.308], [0.075, 0.043, 0.022], {
        rotation: [0, 0.72 * f, 0],
        detail: 0.82,
      })
      s.form(Head, paw, [x, y + 0.004, z - 0.01], [0.059, 0.05, 0.019], { rotation: [0, 0.58 * f, 0], detail: 0.87 })
      const tilt = (mood === 3 ? -0.019 : 0.004) * f
      s.cord(
        Head,
        elder ? 0xffe7bc : paw,
        [
          [x - 0.04, y + 0.077 - tilt, z - 0.004 + 0.021 * f],
          [x, y + 0.088, z - 0.012],
          [x + 0.04, y + 0.077 + tilt, z - 0.004 - 0.021 * f],
        ],
        elder ? 0.013 : 0.008,
        true,
      )
    }
    s.form(Lids, Ink, [x, y, z + 0.003], [0.052, 0.055, 0.035], { rotation: [0, f * 0.55, 0], finish: Shiny })
    s.form(Lids, 0xffffff, [x - 0.009 + f * 0.013, y + 0.018, z + 0.036], [0.014, 0.014, 0.009], { detail: 0.57 })
    if (q)
      s.form(Lids, 0xffd7b0, [x + 0.012 + f * 0.016, y - 0.017, z + 0.031], [0.006, 0.006, 0.006], { detail: 0.41 })
    s.form(Head, Ink, [0.061 * f, 1.221, 0.595], [0.032, 0.021, 0.012], {
      rotation: [0, f * 0.15, -f * 0.39],
      detail: 0.83,
    })
    if (q) {
      for (let k = 0; k < 3; ++k) {
        const y = 1.157 - 0.021 * k
        const start: Point = [f * (0.155 + 0.028 * (k % 2)), y, 0.565]
        s.form(Head, paw, start, [0.009, 0.009, 0.01], { detail: 0.41 })
        if (q === 2)
          s.cord(
            Head,
            0x753e26,
            [start, [0.306 * f, y + 0.012, 0.546], [f * (0.407 + 0.014 * (k % 2)), y + 0.022 - 0.023 * k, 0.47]],
            0.0018,
            true,
          )
      }
      if (glasses || goggles) {
        const path: Point[] = []
        for (let a = 0; a <= 24; ++a) {
          const ang = (a * Math.PI) / 12
          path.push([x + 0.114 * Math.cos(ang), y + 0.099 * Math.sin(ang), 0.443 - f * 0.068 * Math.cos(ang)])
        }
        s.cord(Head, goggles ?? Espresso, path, goggles ? 0.026 : 0.011)
        s.cord(
          Head,
          goggles ?? Espresso,
          [
            [0.363 * f, y, 0.375],
            [0.43 * f, y, 0.215],
            [0.41 * f, y - 0.026, -0.035],
          ],
          goggles ? 0.021 : 0.009,
          true,
        )
      }
    }
  }
  if (q && (glasses || goggles))
    s.cord(
      Head,
      goggles ?? Espresso,
      [
        [-0.132, 1.29, 0.51],
        [0, 1.345, 0.541],
        [0.132, 1.29, 0.51],
      ],
      goggles ? 0.021 : 0.009,
      true,
    )
  if (q) {
    s.cord(
      Head,
      Espresso,
      [
        [0, 1.187, 0.591],
        [0, 1.116, 0.59],
      ],
      0.007,
    )
    s.cord(
      Head,
      Ink,
      [
        [-0.082, 1.123, 0.586],
        [0, 1.11, 0.59],
        [0.082, 1.123, 0.586],
      ],
      0.008,
      true,
    )
    s.form(Jaw, Espresso, [0, 1.081, 0.587], [0.064, 0.038, 0.009], { detail: 0.8 })
    s.form(Jaw, 0xf4827c, [0, 1.065, 0.595], [0.042, 0.019, 0.008], { detail: 0.72 })
  }
}

function headwear(s: Sculpt, d: Outfit) {
  const { hat, shirt, pants, trim, player } = d,
    { q } = s
  const look = d.look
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
  } else if (hat === 1 || hat === 7 || hat === 8) {
    const straw = hat === 1
    const crown =
      player && d.outfit === 4 ? 0x923ee4 : straw ? 0xf7bd58 : hat === 7 ? Cream : look?.hatColor ?? pants
    const finish = straw ? Straw : Cloth
    s.form(Head, crown, [0, 1.607, -0.032], [0.353, 0.104, 0.31], {
      exponent: 0.49,
      taper: -0.11,
      detail: 1.55,
      finish,
    })
    s.form(Head, crown, [0, 1.515, -0.023], [0.52, 0.032, 0.46], {
      rotation: [-0.034, 0, 0.026],
      exponent: 1,
      detail: 1.56,
      finish,
    })
    s.form(Head, trim, [0, 1.569, -0.032], [0.369, 0.037, 0.328], {
      exponent: 0.31,
      detail: 1.45,
      finish: Cloth,
      taper: -0.018,
    })
    if (q) {
      const rim: Point[] = []
      for (let k = 0; k <= 48; k++) {
        const a = (k * Math.PI) / 24,
          x = Math.sin(a) * 0.516,
          z = Math.cos(a) * 0.46
        rim.push([x, 1.516 + x * 0.026 + z * 0.034, z - 0.023])
      }
      s.cord(Head, straw ? 0xc78338 : trim, rim, 0.009)
      daisy(s, Head, [0.268, 1.593, -0.303], 0.072)
      daisy(s, Head, [-0.243, 1.59, 0.265], 0.067)
    }
  } else if (hat === 2) {
    s.form(Head, pants, [0, 1.522, 0.029], [0.38, 0.189, 0.37], {
      finish: Cloth,
      exponent: 0.82,
      taper: -0.27,
      detail: 1.42,
    })
    s.form(Head, trim, [0, 1.481, 0.342], [0.355, 0.035, 0.241], { rotation: [-0.09, 0, 0], finish: Cloth })
    s.form(Head, trim, [0, 1.712, 0.027], [0.035, 0.022, 0.035])
    if (q) daisy(s, Head, [0, 1.58, 0.365], 0.065)
  } else if (hat === 3) {
    s.form(Head, trim, [0.177, 1.547, 0.202], [0.048, 0.063, 0.04], { finish: Cloth })
    for (const f of [-1, 1])
      s.form(Head, trim, [0.177 + f * 0.082, 1.54, 0.184], [0.08, 0.098, 0.042], {
        rotation: [0, 0, -f * 0.21],
        taper: 0.14,
        exponent: 0.72,
        finish: Cloth,
      })
  } else if (hat === 4) {
    s.form(Head, look?.hatColor ?? shirt, [0, 1.56, 0.016], [0.371, 0.135, 0.349], {
      rotation: [0, 0, -0.26],
      taper: 0.12,
      finish: Cloth,
    })
    s.form(Head, pants, [0.038, 1.694, 0.016], [0.019, 0.035, 0.019])
  } else if (hat === 5 && q) daisy(s, Head, [-0.247, 1.472, 0.251], 0.096)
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
  if (d.orange) {
    const y = player ? 1.773 : 1.644
    s.form(Head, 0xff7a0e, [0, y, 0], [0.121, 0.093, 0.118], { exponent: 0.85, detail: 1.33, finish: Leather })
    s.form(Head, 0x67381d, [0, y + 0.098, 0], [0.011, 0.022, 0.011], { detail: 0.52 })
    s.form(Head, 0x59a443, [-0.063, y + 0.117, 0], [0.08, 0.026, 0.041], { rotation: [0.2, 0, -0.24], detail: 0.85 })
  }
}

function apparel(s: Sculpt, d: Outfit, swimming: boolean, dots: number, tights: boolean) {
  const { fur, paw, shirt, pants, trim, bag, outfit } = d
  const { q } = s
  const fabric = swimming ? dots : outfit === 1 ? Gingham : outfit === 0 || outfit === 3 ? Breton : Cloth
  s.form(Body, shirt, [0, 0.685, 0], [0.317, 0.354, 0.25], {
    finish: fabric,
    taper: -0.14,
    exponent: 0.88,
    detail: 1.54,
    shadow: 0.32,
  })
  const dress = outfit === 2 || outfit === 4
  if (dress) {
    s.form(Body, pants, [0, 0.507, 0], [0.36, 0.198, 0.296], {
      finish: outfit === 2 ? Gingham : Cloth,
      taper: -0.33,
      exponent: 0.58,
      detail: 1.54,
    })
    s.form(Body, trim, [0, 0.658, 0], [0.339, 0.053, 0.269], {
      taper: -0.027,
      exponent: 0.55,
      finish: Cloth,
      detail: 1.47,
    })
    if (q) daisy(s, Body, [0.124, 0.67, 0.244], 0.065)
  } else {
    s.form(Body, pants, [0, 0.494, 0], [0.333, 0.204, 0.277], { finish: swimming ? dots : Cloth, exponent: 0.64, detail: 1.38 })
    if (outfit === 0 || outfit === 1) {
      s.form(Body, pants, [0, 0.707, 0.176], [0.217, 0.169, 0.103], { exponent: 0.53, finish: Cloth, shadow: 0.17 })
      if (q) {
        s.form(Body, pants, [0, 0.699, 0.257], [0.121, 0.061, 0.033], { exponent: 0.42, finish: Cloth })
        s.cord(
          Body,
          Cream,
          [
            [-0.111, 0.736, 0.285],
            [0, 0.736, 0.291],
            [0.111, 0.736, 0.285],
          ],
          0.003,
          true,
        )
        if (q === 2) daisy(s, Body, [0, 0.687, 0.291], 0.037)
      }
    }
  }
  for (let i = 0; i < 2; i++) {
    const f = i * 2 - 1
    if (outfit <= 1 || bag) {
      const strap = bag ? trim : pants
      s.cord(
        Body,
        strap,
        [
          [f * 0.15, 0.595, -0.231],
          [f * 0.188, 0.881, -0.148],
          [f * 0.195, 0.945, 0],
          [f * 0.181, 0.883, 0.153],
          [f * 0.155, 0.779, 0.242],
        ],
        0.033,
        true,
        Leather,
      )
      if (q) s.form(Body, Golden, [f * 0.155, 0.792, 0.262], [0.025, 0.025, 0.014], { finish: Shiny, detail: 0.67 })
    }
    // Sleeves, articulated forearms, three little claws, and separate shoes.
    s.form(Arm + i, shirt, [f * 0.336, 0.783, 0], [0.117, 0.147, 0.134], {
      rotation: [0, 0, f * 0.17],
      exponent: 0.8,
      finish: fabric,
    })
    s.form(Arm + i, trim, [f * 0.351, 0.697, 0], [0.114, 0.034, 0.134], { rotation: [0, 0, f * 0.17], finish: Cloth })
    s.form(Elbow + i, fur, [f * 0.369, 0.586, 0.015], [0.089, 0.146, 0.097], { finish: Fur, hairs: 130 })
    s.form(Elbow + i, paw, [f * 0.375, 0.489, 0.04], [0.089, 0.085, 0.101], { finish: Fur, exponent: 0.79 })
    if (q)
      for (let k = -1; k <= 1; k++) {
        s.form(Elbow + i, Espresso, [f * 0.377 + k * 0.041, 0.426, 0.079], [0.018, 0.026, 0.027], { detail: 0.51 })
      }
    if (tights && dress) s.form(Knee + i, 0xffffff, [f * 0.148, 0.265, 0], [0.126, 0.17, 0.134], { finish: Cloth })
    else s.form(Knee + i, fur, [f * 0.148, 0.206, 0], [0.113, 0.142, 0.117], { finish: Fur })
    if (!dress)
      s.form(Leg + i, pants, [f * 0.148, 0.329, 0], [0.134, 0.124, 0.149], { finish: Cloth, exponent: 0.65 })
    s.form(Ankle + i, tights && dress ? 0x181624 : trim, [f * 0.148, 0.092, 0.046], [0.125, 0.087, 0.182], { exponent: 0.72, finish: Leather })
    s.form(Ankle + i, Cream, [f * 0.148, 0.038, 0.046], [0.129, 0.035, 0.184], { exponent: 0.59 })
    if (q) {
      s.form(Ankle + i, Cream, [f * 0.148, 0.184, 0], [0.117, 0.054, 0.123], { finish: Cloth, exponent: 0.7 })
      for (let z = 0.1; z <= 0.14; z += 0.04)
        s.cord(
          Ankle + i,
          Cream,
          [
            [f * 0.148 - 0.062, 0.15, z],
            [f * 0.148, 0.176, z],
            [f * 0.148 + 0.062, 0.15, z],
          ],
          0.007,
          true,
        )
    }
  }
  if (bag) backpack(s, d)
  if (!swimming && d.look) costumeDetails(s, d.look)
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

function backpack(s: Sculpt, d: Outfit) {
  const { q } = s
  s.form(Body, d.trim, [0, 0.68, -0.247], [0.245, 0.262, 0.141], { exponent: 0.51, finish: Leather, detail: 1.44 })
  s.form(Body, 0x8b3b29, [0, 0.815, -0.299], [0.242, 0.115, 0.102], { exponent: 0.47, finish: Leather, detail: 1.29 })
  s.form(Body, d.trim, [0, 0.833, -0.303], [0.246, 0.111, 0.11], { exponent: 0.44, finish: Leather, detail: 1.31 })
  s.form(Body, 0xf29634, [0, 0.579, -0.351], [0.19, 0.098, 0.054], { exponent: 0.46, finish: Cloth, detail: 1.3 })
  if (!q) return
  s.cord(
    Body,
    0x934229,
    [
      [-0.09, 0.911, -0.25],
      [-0.067, 0.982, -0.27],
      [0.067, 0.982, -0.27],
      [0.09, 0.911, -0.25],
    ],
    0.019,
    true,
    Leather,
  )
  for (const f of [-1, 1]) {
    s.form(Body, Espresso, [f * 0.152, 0.778, -0.395], [0.029, 0.122, 0.02], { exponent: 0.48, finish: Leather })
    s.form(Body, Golden, [f * 0.152, 0.719, -0.414], [0.036, 0.034, 0.012], { exponent: 0.46, finish: Shiny })
    s.form(Body, Espresso, [f * 0.152, 0.719, -0.427], [0.023, 0.019, 0.007], { exponent: 0.46 })
  }
  // Sun patch and contrasting saddle-stitching on the flap.
  s.form(Body, Golden, [0, 0.812, -0.415], [0.054, 0.054, 0.012], { finish: Cloth })
  for (let k = 0; k < 10; ++k) {
    const a = k * 0.2 * Math.PI
    s.cord(
      Body,
      Cream,
      [
        [Math.sin(a) * 0.064, 0.812 + Math.cos(a) * 0.064, -0.415],
        [Math.sin(a) * 0.083, 0.812 + Math.cos(a) * 0.083, -0.414],
      ],
      0.005,
    )
  }
  if (q === 2) {
    for (let i = -7; i <= 7; ++i) {
      const x = i * 0.02
      s.cord(
        Body,
        Cream,
        [
          [x - 0.006, 0.64, -0.404 + 0.24 * x * x],
          [x + 0.006, 0.64, -0.404 + 0.24 * x * x],
        ],
        0.0025,
      )
    }
  }
}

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
function astronautHelmet(head: T.Bone) {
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

export function createCapybara(seed: number, role: Role = 'guest', look?: PlayerLook) {
  const d = wardrobe(seed, role, look),
    phase = d.phase
  const root = new T.Group()
  root.name = role + ' ' + seed
  const size = new T.Group()
  size.scale.set(d.scale * d.breadth, d.scale, d.scale)
  root.add(size)
  const bones = Array.from({ length: 16 }, () => new T.Bone())
  const body = bones[Body],
    head = bones[Head],
    eyes = bones[Lids],
    mouth = bones[Jaw]
  body.add(head)
  head.add(eyes, mouth)
  head.position.y = 0.977
  eyes.position.y = 1.294 - head.position.y
  mouth.position.y = 1.115 - head.position.y
  for (let i = 0; i < 2; ++i) {
    const f = i * 2 - 1
    head.add(bones[Ear + i])
    bones[Ear + i].position.set(f * 0.242, 0.461, 0.025)
    body.add(bones[Arm + i], bones[Leg + i])
    bones[Arm + i].position.set(f * 0.301, 0.857, 0)
    bones[Arm + i].add(bones[Elbow + i])
    bones[Elbow + i].position.set(f * 0.05, -0.175, 0)
    bones[Leg + i].position.set(f * 0.148, 0.366, 0)
    bones[Leg + i].add(bones[Knee + i])
    bones[Knee + i].position.y = -thighLength
    bones[Knee + i].add(bones[Ankle + i])
    bones[Ankle + i].position.y = -shinLength
  }
  const helmet = d.look?.theme === 'astronaut' ? astronautHelmet(head) : undefined
  const levels: T.BufferGeometry[] = []
  function model(level: number, swimming = false) {
    const slot = swimming ? 3 : level
    if (helmet) helmet.visible = !swimming
    if (levels[slot]) return levels[slot]
    const s = new Sculpt(level)
    const style = d.look,
      suit = style?.swim.suit ?? 0x0665ea
    const outfit = swimming
      ? { ...d, bag: false, outfit: 3, shirt: suit, pants: suit, trim: style?.swim.trim ?? 0xffda33 }
      : d
    face(s, d, swimming && style ? style.swim.goggles : undefined)
    if (swimming)
      s.form(Head, style?.swim.cap ?? 0xffdc19, [0, 1.448, 0.025], [0.435, 0.222, 0.393], {
        exponent: 0.84, taper: -0.21, detail: 1.9, finish: style?.swim.capDots ?? GreenDots,
      })
    else headwear(s, outfit)
    apparel(s, outfit, swimming, style?.swim.dots ?? Polka, style?.tights ?? false)
    if (style?.theme === 'dino') dinoTail(s, style)
    return (levels[slot] = s.mesh())
  }
  let level = d.player ? 2 : 0
  const skinned = new T.SkinnedMesh(model(level), dollMaterial)
  skinned.add(body)
  skinned.bind(new T.Skeleton(bones))
  skinned.castShadow = true
  skinned.receiveShadow = true
  skinned.boundingSphere = new T.Sphere(new T.Vector3(0, 0.805, 0), 1.31)
  size.add(skinned)
  const height = d.scale * (d.player ? 1.908 : [1, 2, 7, 8].includes(d.hat) ? 1.716 : d.hat === 6 ? 1.8 : 1.622)
  const wetMaterial = d.player ? dollMaterial.clone() : undefined
  if (wetMaterial) wetMaterial.onBeforeCompile = dollMaterial.onBeforeCompile
  function setWet(depth: number) {
    if (!wetMaterial) return
    wetMaterial.color.setRGB(1 - 0.25 * depth, 1 - 0.25 * depth, 1 - 0.19 * depth)
    skinned.material = depth > 0 ? wetMaterial : dollMaterial
  }
  let cone: T.Group | undefined, held: T.Group | undefined
  let last = -Infinity,
    step = phase,
    prev: Pose = 'idle',
    gesture = 0
  const from = bones.map(() => new T.Quaternion())
  const palm = new T.Vector3()
  let transition = -Infinity,
    previousY = 0,
    previousZ = 0,
    standingUp = false,
    carried = false
  function setTreat(treat?: Treat | T.Group) {
    held?.removeFromParent()
    held = treat instanceof T.Group ? treat : treat === 'ice cream' ? (cone ??= createCone()) : treat?.bucket
    if (held) body.add(held)
  }
  function update(t: number, dt: number, pose: Pose, distance: number) {
    const fresh = pose !== prev || !!held !== carried
    if (!fresh && t >= last && distance > 10 && t - last < (distance > 23 ? 0.12 : 0.055)) return
    if (fresh) {
      if (pose !== prev) gesture = t
      carried = !!held
      if (t - last < 0.18 && distance < 14) {
        transition = t
        standingUp = isSeated(prev) && !isSeated(pose)
        previousY = body.position.y
        previousZ = body.position.z
        for (let i = 0; i < bones.length; i++) from[i].copy(bones[i].quaternion)
      }
    }
    if (Number.isFinite(last) && !fresh) dt = Math.max(0, t - last)
    last = t
    prev = pose
    const next = d.player || distance < (level === 2 ? 5.4 : 4.55) ? 2 : distance < (level ? 13.5 : 12) ? 1 : 0
    if (level !== next) {
      level = next
      skinned.geometry = model(level)
    }
    skinned.castShadow = distance < 26
    const { sin, cos } = Math
    const sitting = isSeated(pose),
      running = pose === 'run',
      walking = pose === 'walk' || running
    const wave = pose === 'wave' || pose === 'sitWave',
      cheer = pose === 'joy',
      eat = pose === 'eat' || pose === 'sitEat',
      talk = pose === 'talk'
    const swing = walking ? (running ? 0.91 : d.player ? 0.68 : 0.49) : 0
    if (walking) step += (dt * (running ? 14.5 : d.player ? 9.8 : 8.3)) / d.scale
    const cycle = sin(step),
      breath = sin(t * 2.45 + phase)
    // Root motion supplies the ballistic arc. Tuck at the apex, then extend
    // both feet before contact and compress the knees on the ground.
    const flight = pose === 'jump' ? Math.min(1, (t - gesture) / jumpDuration) : 0
    const tuck = sin(Math.PI * flight)
    const contact = pose === 'land' ? Math.min(1, (t - gesture) / landingDuration) : 0
    const absorb = sin(Math.PI * (contact < 0.4 ? contact / 0.8 : 0.5 + (contact - 0.4) / 1.2))
    const swimming = pose === 'swim' || pose === 'splash'
    const paddle = t * 6 + phase
    const lean = (swimming ? 0.51 : 0) + (running ? 0.17 : 0) + 0.15 * tuck + 0.23 * absorb
    const hipBend = 0.83 * absorb
    const shin = absorb ? Math.asin((thighLength / shinLength) * sin(hipBend)) : 0
    // Lower the hips with the planted leg's arc. At running speed the
    // character bounds briefly between alternating footfalls.
    const stride = walking
      ? (thighLength + shinLength) * (cos(swing * cycle) - 1) + (running ? 0.045 * cycle ** 4 : 0)
      : 0
    const lift =
      stride + thighLength * (cos(hipBend) - 1) + shinLength * (cos(shin) - 1) + (walking ? 0 : 0.004 * breath)
    const sip = eat ? 0.5 - 0.5 * cos((t - gesture) * Math.PI * 2) : 0
    // Lean about the hip joint so that pitching the torso doesn't slide the shoes.
    body.position.y = sitting ? -0.311 : lift + 0.366 * (1 - cos(lean))
    body.position.z = -0.366 * sin(lean)
    body.rotation.x = lean
    body.rotation.z = walking ? cycle * 0.043 : 0.017 * sin(t * 1.65 + phase) + 0.062 * tuck
    body.rotation.y = swing * cycle * 0.134
    head.rotation.y =
      (walking ? 0.036 : 0.16) * sin(t * 0.98 + phase) * (1 - sip) - body.rotation.y * 0.86 - sip * 0.18
    head.rotation.x =
      (swimming ? -0.48 : pose === 'sleep' ? 0.21 : running ? -0.055 : 0) +
      breath * 0.031 +
      (talk ? 0.078 * sin(t * 8) : 0) +
      sip * 0.085 -
      (cheer ? 0.23 : 0) -
      0.31 * tuck * (1 - flight)
    head.rotation.z = 0.036 * sin(t * 1.21 + phase) + (wave ? 0.084 : 0)
    // Blink at varied intervals, keep tiny curved black eyelids visible.
    const blink = ((t + phase) * (0.31 + d.mood * 0.024)) % 1
    eyes.scale.y =
      pose === 'sleep' ? 0.035 : cheer ? 0.18 : Math.min(1 - 0.83 * absorb, 0.099 + Math.abs(blink - 0.5) * 38)
    mouth.scale.y = talk
      ? 0.48 + 0.4 * sin(t * 16)
      : cheer || wave || pose === 'hang'
        ? 0.9
        : eat
          ? 0.46 + 0.42 * sin(t * 19)
          : d.mood === 4
            ? 0.34
            : 0.05
    mouth.scale.y += tuck * (1 - mouth.scale.y)
    for (let i = 0; i < 2; ++i) {
      const f = i * 2 - 1,
        arm = bones[Arm + i],
        elbow = bones[Elbow + i]
      const flick = sin(1.78 * t + phase + i * 0.49)
      bones[Ear + i].rotation.z = f * (0.069 * breath + 0.29 * Math.pow(Math.max(0, flick), 32)) + 0.023 * cycle
      const passing = Math.max(0, -f * cos(step)) * swing
      const thigh = sitting
        ? -1.42 + f * 0.079 * sin(t * 4 + phase)
        : f * swing * cycle - 0.7 * passing - (0.61 + 0.54 * f) * tuck - hipBend
      const knee = sitting ? 0.22 : 1.52 * passing + 1.39 * tuck + hipBend + shin
      bones[Leg + i].rotation.x = thigh - lean
      bones[Knee + i].rotation.x = knee
      bones[Ankle + i].rotation.x = sitting ? 0.09 : -thigh - knee + 0.13 * passing + (0.51 - f * 0.24) * tuck
      const holding = i === 0 && held
      if (pose === 'climb' || pose === 'hang') {
        const climbing = pose === 'climb'
        const reach = f * sin((t - gesture) * 12.57)
        bones[Leg + i].rotation.x = climbing ? -0.81 + 0.69 * reach : -0.31 + f * 0.18 * sin(4 * t)
        bones[Knee + i].rotation.x = climbing ? 0.9 - 0.62 * reach : 0.67
        bones[Ankle + i].rotation.x = 0.12
        if (climbing) {
          arm.rotation.set(-1.84 - 0.63 * reach, 0, f * 0.18)
          elbow.rotation.set(-0.45, 0, 0)
        } else {
          // Reach around the wide cheeks to grasp the two sides of the bar.
          arm.rotation.set(-0.51, 0, f * 2.11, 'ZXY')
          elbow.rotation.set(-0.14, 0, f * 0.06)
        }
      } else if (swimming) {
        const stroke = paddle + i * Math.PI
        bones[Leg + i].rotation.x = 0.32 + 0.38 * sin(stroke)
        bones[Knee + i].rotation.x = 0.39 + 0.3 * cos(stroke)
        arm.rotation.set(
          -1.25 + 0.75 * sin(stroke),
          0,
          f * (pose === 'splash' ? 1.72 : 0.64 + 0.45 * cos(stroke)),
          'ZXY',
        )
        elbow.rotation.set(-0.45 + 0.36 * cos(stroke), 0, 0)
      } else if (holding) {
        const bucketLift = held !== cone ? 0.34 * (1 - sip) : 0
        arm.rotation.set(-1.06 - bucketLift - sip * 0.156 - lean, -0.18 + sip * 0.584, -0.17 * tuck, 'YXZ')
        elbow.rotation.set(-0.32, 0, 0)
      } else if (pose === 'jump' || pose === 'land') {
        arm.rotation.set(-0.07 - 0.39 * tuck - 0.71 * absorb, 0, f * (0.09 + 1.65 * tuck + 0.51 * absorb), 'ZXY')
        elbow.rotation.set(-0.07 - 0.32 * tuck, 0, f * 0.4 * tuck)
      } else if (cheer || (wave && i === 1)) {
        arm.rotation.set(-0.31, 0, f * (2.16 + 0.082 * sin(6 * t)), 'ZXY')
        elbow.rotation.set(-0.21, 0, f * (0.26 + 0.47 * sin(10 * t + phase)))
      } else {
        const gesturing = talk ? 0.55 + 0.33 * sin(5 * t + phase + f) : 0
        arm.rotation.set(
          sitting ? -0.96 : -f * swing * cycle * 0.78 - 0.07 - gesturing,
          0,
          f * (sitting ? 0.29 : 0.088 + breath * 0.028),
          'ZXY',
        )
        elbow.rotation.set(sitting ? -0.34 : running ? -0.85 : -0.07 - gesturing * 0.48, 0, 0)
      }
    }
    const elapsed = t - transition
    const transitionDuration = pose === 'land' ? 0.035 : pose === 'jump' ? 0.085 : 0.19
    if (elapsed >= 0 && elapsed < transitionDuration) {
      const blend = 0.5 + 0.5 * cos((Math.PI * elapsed) / transitionDuration)
      // The anchor switches immediately from seat to ground when standing.
      // Keep the planted lower body and blend only the upper body gestures.
      const blendCount = standingUp ? Leg : bones.length
      for (let i = 0; i < blendCount; i++) bones[i].quaternion.slerp(from[i], blend)
      if (!standingUp) {
        body.position.y += (previousY - body.position.y) * blend
        body.position.z += (previousZ - body.position.z) * blend
      }
    }
    if (held) {
      const arm = bones[Arm],
        elbow = bones[Elbow]
      palm
        .set(-0.024, -0.192, 0.039)
        .applyQuaternion(elbow.quaternion)
        .add(elbow.position)
        .applyQuaternion(arm.quaternion)
        .add(arm.position)
      held.position.copy(palm)
      if (held === cone) {
        held.position.y -= 0.054
        held.rotation.set(0.37 + sip * 0.55 - body.rotation.x, -0.05, 0.03)
      } else {
        held.position.x -= 0.13 * (1 - sip)
        held.position.z += 0.09
        held.rotation.set(0.08 + sip * 0.56 - body.rotation.x, -0.35, 0.04)
      }
    }
  }
  update(0, 0, 'idle', d.player ? 0 : 35)
  last = -Infinity
  function setSwimsuit(enabled: boolean) {
    if (d.player) skinned.geometry = model(level, enabled)
  }
  return { root, height, update, setTreat, setWet, setSwimsuit }
}
