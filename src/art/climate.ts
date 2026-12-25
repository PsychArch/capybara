import * as T from 'three'
import { setting } from './quality.ts'

export const seasons = ['spring', 'summer', 'autumn', 'winter'] as const
export type Season = (typeof seasons)[number]

/** How dark it is, from 0 by day to 1 at night. It passes through dusk and dawn in between. */
export const night = setting<number>(0)
/** Models are painted for summer. The other seasons recolor them while they are drawn. */
export const season = setting<Season>('summer')

/** In winter the lake, the lagoon, the fountain and every stream freeze. Nobody can swim, but they can skate. */
export const frozen = () => season.level === 'winter'

/** Shared by every material that changes with the seasons: how much spring, autumn and winter. */
const seasonal = { value: new T.Vector3() }
const lampPower = { value: 0 }
const lampMap = { value: null as T.Texture | null }
/** Light that shines up from the ground, onto trees and walls. */
const washMap = { value: null as T.Texture | null }
const lampHeights = { value: null as T.Texture | null }
/** The corner of the lamp map in the park, then its width and depth, in meters. */
const lampArea = { value: new T.Vector4(0, 0, 1, 1) }
export const uniforms = { season: seasonal }

const amounts: Record<Season, [number, number, number]> = {
  spring: [1, 0, 0],
  summer: [0, 0, 0],
  autumn: [0, 1, 0],
  winter: [0, 0, 1],
}
season.follow((now) => seasonal.value.set(...amounts[now]))
night.follow((dark) => (lampPower.value = dark))

/** The highest that a lamp or a spotlight can reach, in meters. */
export const tallest = 32
/**
 * Light everything outdoors from pictures, seen from above: the lamps, and the spotlights that shine up.
 * The last one holds heights as shares of `tallest`: where the lamps hang in red, and how far up the
 * spotlights carry in green.
 */
export function useLamps(
  down: T.Texture,
  up: T.Texture,
  heights: T.Texture,
  { left, back, width, depth }: { left: number; back: number; width: number; depth: number },
) {
  lampMap.value = down
  washMap.value = up
  lampHeights.value = heights
  lampArea.value.set(left, back, width, depth)
}

/** Water drops are drawn without lights, so darken them by hand. */
export function dimAtNight(material: T.MeshBasicMaterial) {
  const day = material.color.clone(),
    dark = day.clone().multiply(new T.Color().setRGB(0.3, 0.38, 0.52))
  night.follow((level) => material.color.lerpColors(day, dark, level))
}

/** Draw something that has no weather, such as a film. */
export function indoors(draw: () => void) {
  const { x, y, z } = seasonal.value,
    power = lampPower.value
  seasonal.value.set(0, 0, 0)
  lampPower.value = 0
  draw()
  seasonal.value.set(x, y, z)
  lampPower.value = power
}

/** GLSL that turns a summer leaf at a place in the park into this season's color. */
export const seasonalLeaf = `
  uniform vec3 season;
  // Neighbors share a value from 0 to 1, so that most of a tree turns the same color.
  float leafPatch(vec3 at) { return .5 + .5*sin(at.x*.43 + sin(at.z*.31)*1.7)*cos(at.z*.37 + at.x*.11); }
  // Alpha is how much of the leaf has changed. Petals, fruit and wood are not green, so they keep their paint.
  vec4 seasonalLeaf(vec3 c, vec3 at, float turf) {
    if (season.x + season.y + season.z == 0.) return vec4(c, 0.);
    float green = smoothstep(0., .1, c.g - max(c.r, c.b));
    float evergreen = smoothstep(.37, .41, c.b/max(c.g, .001));
    float light = dot(c, vec3(.3, .6, .1));
    float patchy = leafPatch(at);
    vec3 warm = patchy < .5 ? mix(vec3(1.95, 1.12, .1), vec3(2., .62, .05), patchy*2.)
      : mix(vec3(2., .62, .05), vec3(1.75, .25, .07), patchy*2. - 1.);
    float turning = season.y*green*(1. - evergreen*.85)*mix(1., .42, turf);
    c = mix(c, mix(warm, vec3(1.5, .95, .2), turf)*light, turning);
    float blossom = season.x*green*(1. - evergreen)*(1. - turf)*smoothstep(1.4, 1.9, at.y)*smoothstep(.42, .5, patchy);
    c = mix(c, vec3(.95, .42, .55)*(.4 + light), blossom);
    // Winter leaves only frosted twigs, and straw on the lawns. Evergreens turn a little grayer.
    float bare = season.z*green*(1. - evergreen);
    vec3 frost = mix(mix(vec3(.46, .42, .43), vec3(.68, .74, .82), patchy), vec3(.72, .66, .5), turf);
    c = mix(c, frost*(.5 + 1.1*light), bare);
    c = mix(c, vec3(.8, 1., .88)*light*.8, season.z*green*evergreen*.75);
    return vec4(c, max(max(turning, blossom), bare));
  }
`
export const snowColor = 'vec3(.8, .87, .96)'

const lampHead = `
  uniform sampler2D lampMap, washMap, lampHeights;
  uniform float lampPower;
  uniform vec4 lampArea;
`
const lampLight = `
  #include <lights_fragment_end>
  if (lampPower > 0.) {
    vec3 lampAt = (vec4(-vViewPosition - viewMatrix[3].xyz, 0.)*viewMatrix).xyz;
    vec2 lampSpot = (lampAt.xz - lampArea.xy)/lampArea.zw;
    float skyward = dot(normal, viewMatrix[1].xyz);
    vec2 lampRise = texture2D(lampHeights, lampSpot).rg*TALLEST;
    vec3 pool = texture2D(lampMap, lampSpot).rgb
      *((.68 + .32*skyward)*exp(-.42*max(0., lampAt.y - lampRise.x)));
    // Spotlights in the ground catch walls and the undersides of leaves, and fade on the way up.
    vec3 wash = texture2D(washMap, lampSpot).rgb
      *((.66 - .34*skyward)*smoothstep(.05, .7, lampAt.y)*exp(-max(0., lampAt.y)/(lampRise.y + .01)));
    vec3 lamps = pool*2.1 + wash*2.7;
    // Ease off where lights add up, so that nothing glares and nothing nearby looks dark.
    lamps /= 1. + .24*max(lamps.r, max(lamps.g, lamps.b));
    reflectedLight.indirectDiffuse += diffuseColor.rgb*lamps*lampPower;
  }
`
/**
 * Let the park's lamps light a material at night. A few pictures stand in for every lamp, so any
 * number of them costs the same.
 */
export function lampLit(shader: T.WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, { lampMap, washMap, lampHeights, lampPower, lampArea })
  shader.fragmentShader =
    lampHead +
    shader.fragmentShader.replace('#include <lights_fragment_end>', lampLight.replaceAll('TALLEST', tallest.toFixed(1)))
}
