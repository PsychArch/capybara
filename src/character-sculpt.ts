import * as T from 'three'

export type Point = [number, number, number]
export const Fur = 1,
  Cloth = 2,
  Straw = 3,
  Shiny = 4,
  Leather = 5,
  Breton = 6,
  Gingham = 7,
  Waffle = 8,
  Polka = 9,
  WhiteDots = 10,
  GreenDots = 11
const TAU = Math.PI * 2

export function dice(seed: number) {
  let n = seed * 74837 + 36119
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}

// Keep the material variation in a single call per guest. One packed, tileable
// surface map holds combed guard hairs, basket weave, straw rows and fine grain.
function makeSwatch() {
  const n = 256,
    data = new Uint8Array(n * n * 4)
  const random = dice(42)
  for (let y = 0; y < n; ++y)
    for (let x = 0; x < n; ++x) {
      const index = (y * n + x) * 4
      const u = (x * TAU) / 8,
        v = (y * TAU) / 8
      data[index] = 116 + random() * 23
      data[index + 1] = 126 + 58 * Math.sin(u) * Math.sin(v) + 28 * Math.sin(2 * u) + 27 * Math.cos(2 * v)
      data[index + 2] = 127 + 72 * Math.sin(v + Math.cos(u / 2) * 0.35) + 31 * Math.cos(u * 2 + v)
      data[index + 3] = random() * 255
    }
  for (let i = 0; i < 4100; ++i) {
    const x = random() * n,
      y = random() * n,
      count = 8 + random() * 26
    const tilt = (random() - 0.5) * 0.32 + 0.2 * Math.sin((x * TAU) / 64) * Math.cos((y * TAU) / 128)
    const value = 40 + random() * 175
    for (let j = 0; j < count; ++j) {
      const ix = (x + j * tilt) & 255,
        iy = (y + j) & 255
      const index = (iy * n + ix) * 4
      data[index] += (value - data[index]) * Math.sin((j * Math.PI) / count)
    }
  }
  const map = new T.DataTexture(data, n, n)
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.needsUpdate = true
  return map
}

export const dollMaterial = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })
const swatch = makeSwatch()
dollMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.swatch = { value: swatch }
  shader.vertexShader =
    `
    attribute float finish;
    varying vec3 swatchCoord;
  ` +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    swatchCoord = vec3(uv, finish);
  `,
    )
  shader.fragmentShader =
    `
    varying vec3 swatchCoord;
    uniform sampler2D swatch;
  ` +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec2 st = swatchCoord.xy;
    float k = swatchCoord.z;
    vec4 grain = texture2D(swatch, st) - 0.5;
    float relief = 0.;
    if (k > 8.5) {
      vec2 tile = st * vec2(4., 2.7);
      tile.x += .5 * mod(floor(tile.y), 2.);
      float radius = length(fract(tile) - .5);
      vec3 dots = k > 10.5 ? vec3(.005, .45, .09) : k > 9.5 ? vec3(1.) : vec3(1., .79, .025);
      diffuseColor.rgb = mix(dots, diffuseColor.rgb, smoothstep(.21, .28, radius));
      relief = grain.g*.2;
    } else if (k > 7.5) {
      vec2 grooves = abs(fract(vec2(st.x+st.y, st.x-st.y)*4.0)-.5);
      relief = .33 - smoothstep(.31,.48, max(grooves.x,grooves.y))*.62 + grain.a*.2;
    } else if (k > 5.5) {
      vec2 stripe = smoothstep(vec2(-.2),vec2(.2),sin(st*25.1327));
      float amount = k > 6.5 ? (stripe.x + stripe.y)*.5 : stripe.y;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.89,.77,.54), amount*.58);
      relief = grain.g*.29 + grain.a*.08;
    } else if (k > 4.5) relief = grain.a*.14;
    else if (k > 3.5) relief = 0.;
    else if (k > 2.5) relief = grain.b*.88 + grain.a*.17;
    else if (k > 1.5) relief = grain.g*.38 + grain.a*.11;
    else if (k > .5) relief = grain.r*.93 + grain.a*.12;
    diffuseColor.rgb *= 1. + relief;
  `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    roughnessFactor = abs(k-4.) < .1 ? .18 : (abs(k-5.) < .1 ? .59 : .87 - .14*relief);
  `,
      )
}

type Form = {
  finish?: number
  rotation?: Point
  // The exponent controls the progression from a round sphere to a squircle.
  exponent?: number
  taper?: number
  detail?: number
  hairs?: number
  shadow?: number
}
const power = (v: number, n: number) => (n === 1 ? v : Math.sign(v) * Math.pow(Math.abs(v), n))
const palette = new Map<number, T.Color>()
function shade(color: number) {
  let c = palette.get(color)
  if (!c) {
    c = new T.Color(color)
    palette.set(color, c)
  }
  return c
}

export class Sculpt {
  q: number
  private random = dice(23)
  private points: number[] = []
  private normals: number[] = []
  private rgb: number[] = []
  private joint: number[] = []
  private uvs: number[] = []
  private finishes: number[] = []
  private tris: number[] = []

  constructor(quality: number) {
    this.q = quality
  }

  private vertex(
    j: number,
    p: T.Vector3,
    n: T.Vector3,
    tint: T.Color,
    light: number,
    u: number,
    v: number,
    finish: number,
  ) {
    this.points.push(p.x, p.y, p.z)
    this.normals.push(n.x, n.y, n.z)
    this.rgb.push(Math.min(255, tint.r * light), Math.min(255, tint.g * light), Math.min(255, tint.b * light))
    this.joint.push(j, 0, 0, 0)
    this.uvs.push(u, v)
    this.finishes.push(finish)
  }

  form(j: number, color: number, center: Point, radii: Point, spec: Form = {}) {
    const [rx, ry, rz] = radii
    const { detail = 1, exponent = 1, taper = 0, finish = 0, hairs = 0, shadow = 0 } = spec
    const width = Math.max(6, 2 * Math.round([3.5, 5.5, 8][this.q] * detail))
    const rows = Math.max(4, Math.round(width * 0.67))
    const repeat = Math.max(1, Math.round((rx + rz) * 5.5))
    const base = this.points.length / 3
    const tint = shade(color),
      ctr = new T.Vector3(...center)
    const quat = spec.rotation && new T.Quaternion().setFromEuler(new T.Euler(...spec.rotation))
    const p = new T.Vector3(),
      n = new T.Vector3()
    function evalPoint(a: number, b: number) {
      const h = power(Math.sin(b), exponent),
        r = power(Math.cos(b), exponent)
      const x = power(Math.sin(a), exponent) * r,
        z = power(Math.cos(a), exponent) * r
      p.set(rx * x * (1 + taper * h), ry * h, rz * z * (1 + taper * h))
      const inv = 2 / exponent
      n.set(power(x, inv - 1) / rx, power(h, inv - 1) / ry, power(z, inv - 1) / rz)
      n.y -= (taper * (n.x * x * rx + n.z * z * rz)) / ry
      n.normalize()
      if (quat) {
        p.applyQuaternion(quat)
        n.applyQuaternion(quat)
      }
      p.add(ctr)
    }
    for (let b = 0; b <= rows; ++b)
      for (let a = 0; a <= width; ++a) {
        evalPoint((a / width) * TAU, (b / rows - 0.5) * Math.PI)
        const light = 255 * (1 - 0.22 * Math.max(0, -n.y) - shadow * Math.max(0, n.y))
        this.vertex(j, p, n, tint, light, (repeat * a) / width, (b / rows) * ry * 5.8, finish)
        if (b === rows || a === width) continue
        const ix = base + a + b * (width + 1)
        if (b !== 0) this.tris.push(ix, ix + 1, ix + width + 1)
        if (b !== rows - 1) this.tris.push(ix + width + 1, ix + 1, ix + width + 2)
      }
    if (hairs && this.q === 2) {
      // Fine silhouette-breaking guard hairs, directed down and back.
      const side = new T.Vector3(),
        end = new T.Vector3(),
        dir = new T.Vector3()
      for (let k = 0; k < hairs; ++k) {
        const a = this.random() * TAU,
          b = Math.asin(this.random() * 2 - 1)
        evalPoint(a, b)
        dir.set((this.random() - 0.5) * 0.53, -0.89, -0.58)
        dir.addScaledVector(n, -dir.dot(n)).normalize()
        side.crossVectors(n, dir).multiplyScalar(0.0013 + this.random() * 0.0015)
        const len = 0.009 + this.random() * 0.016,
          i = this.points.length / 3
        end
          .copy(p)
          .addScaledVector(n, len * 0.51)
          .addScaledVector(dir, len)
        const l = (192 + this.random() * 92) * (1 - 0.19 * Math.max(0, -n.y))
        this.vertex(j, p.sub(side), n, tint, l, 0, 0, 0)
        this.vertex(j, p.addScaledVector(side, 2), n, tint, l, 0, 0, 0)
        this.vertex(j, end, n, tint, l * 1.15, 0, 0, 0)
        this.tris.push(i, i + 2, i + 1)
      }
    }
  }

  cord(j: number, color: number, path: Point[], radius: number, smooth = false, finish = 0) {
    const ctrl = path.map((p) => new T.Vector3(...p))
    const line = smooth && this.q ? new T.CatmullRomCurve3(ctrl).getPoints((path.length - 1) * this.q * 2) : ctrl
    const sides = this.q === 2 ? 6 : 4
    const dn = new T.Vector3(),
      b = new T.Vector3(),
      a = new T.Vector3()
    const p = new T.Vector3(),
      n = new T.Vector3()
    for (let l = 0; l < line.length; ++l) {
      dn.subVectors(line[Math.min(l + 1, line.length - 1)], line[Math.max(0, l - 1)]).normalize()
      if (!l) a.set(Math.abs(dn.y) > 0.9 ? 1 : 0, Math.abs(dn.y) > 0.9 ? 0 : 1, 0)
      b.crossVectors(dn, a).normalize()
      a.crossVectors(b, dn)
      const base = this.points.length / 3
      for (let i = 0; i < sides; ++i) {
        n.copy(a)
          .multiplyScalar(Math.cos((i * TAU) / sides))
          .addScaledVector(b, Math.sin((i * TAU) / sides))
        p.copy(line[l]).addScaledVector(n, radius)
        this.vertex(j, p, n, shade(color), 255, i / sides, l * 0.1, finish)
        if (l) {
          const f = base + i,
            g = base + ((i + 1) % sides)
          this.tris.push(f - sides, g - sides, f, f, g - sides, g)
        }
      }
    }
  }

  mesh() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geo.setAttribute('color', new T.Uint8BufferAttribute(this.rgb, 3, true))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2))
    geo.setAttribute('finish', new T.Uint8BufferAttribute(this.finishes, 1))
    geo.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.joint, 4))
    const weights = new Uint8Array(this.joint.length)
    for (let i = 0; i < weights.length; i += 4) weights[i] = 255
    geo.setAttribute('skinWeight', new T.Uint8BufferAttribute(weights, 4, true))
    geo.setIndex(this.tris)
    return geo
  }
}
