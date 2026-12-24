import * as T from 'three'
import { lampLit } from '../art/climate.ts'
import { tau } from '../core/math.ts'
import { dice } from '../core/random.ts'

// Surface patterns. The shader below draws each one from a single packed texture.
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

// Keep the material variation in a single call per guest. One packed, tileable
// surface map holds combed guard hairs, basket weave, straw rows and fine grain.
function makeSwatch() {
  const n = 256,
    data = new Uint8Array(n * n * 4)
  const random = dice(42)
  for (let y = 0; y < n; ++y)
    for (let x = 0; x < n; ++x) {
      const index = (y * n + x) * 4
      const u = (x * tau) / 8,
        v = (y * tau) / 8
      data[index] = 116 + random() * 23
      data[index + 1] = 126 + 58 * Math.sin(u) * Math.sin(v) + 28 * Math.sin(2 * u) + 27 * Math.cos(2 * v)
      data[index + 2] = 127 + 72 * Math.sin(v + Math.cos(u / 2) * 0.35) + 31 * Math.cos(u * 2 + v)
      data[index + 3] = random() * 255
    }
  for (let i = 0; i < 4100; ++i) {
    const x = random() * n,
      y = random() * n,
      count = 8 + random() * 26
    const tilt = (random() - 0.5) * 0.32 + 0.2 * Math.sin((x * tau) / 64) * Math.cos((y * tau) / 128)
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
  lampLit(shader)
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
