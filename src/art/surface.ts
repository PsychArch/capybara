import * as T from 'three'
import { lampLit, seasonalLeaf, snowColor, uniforms } from './climate.ts'
import { type Finish, finishes, grainTexture } from './grain.ts'
import { detail } from './quality.ts'

/** How each finish looks, in the order of `finishes`. */
const recipes: Record<Finish, { meters: number; tint: number; relief: number; rough: number }> = {
  paint: { meters: 1.7, tint: 0.3, relief: 0.5, rough: 0.5 },
  wood: { meters: 1.5, tint: 0.62, relief: 0.75, rough: 0.6 },
  bark: { meters: 1.3, tint: 1.15, relief: 1.5, rough: 0.95 },
  stone: { meters: 1.8, tint: 0.4, relief: 0.6, rough: 0.86 },
  leaf: { meters: 1.9, tint: 1.25, relief: 1.35, rough: 0.8 },
  sand: { meters: 2.6, tint: 0.26, relief: 0.5, rough: 0.95 },
  cloth: { meters: 0.62, tint: 0.34, relief: 0.6, rough: 0.86 },
}
const list = (key: 'meters' | 'tint' | 'relief' | 'rough') =>
  `float[${finishes.length}](${finishes.map((name) => recipes[name][key].toFixed(3)).join(',')})`

export type Axis = 0 | 1 | 2
/** The number that parts store per vertex. Wood grain runs along one axis of the model. */
export function finishCode(finish: Finish, axis: Axis = 0) {
  return finishes.indexOf(finish) + axis * 10
}
/** Added to the code, this moves the pattern along so that two planks never match. */
export const plankShift = (n: number) => 0.05 + ((n * 0.618) % 1) * 0.9

const vertexHead = `
  varying vec3 surfacePoint;
  varying vec3 surfaceNormal;
  // The point in the park, and how far the surface faces up.
  varying vec4 surfacePlace;
  #ifdef FINISH_PER_PART
    attribute float finish;
    flat varying float surfaceFinish;
  #endif
  #ifdef USE_INSTANCING
    flat varying float surfaceShift;
  #endif
`
const vertexBody = `
  #include <begin_vertex>
  surfacePoint = position;
  surfaceNormal = objectNormal;
  #ifdef USE_INSTANCING
    mat3 part = mat3(instanceMatrix);
    surfacePoint = (instanceMatrix * vec4(position, 1.)).xyz;
    surfaceShift = fract(dot(instanceMatrix[3].xyz, vec3(3.17, 1.73, 2.41)));
    surfaceNormal = part * (objectNormal / vec3(dot(part[0], part[0]), dot(part[1], part[1]), dot(part[2], part[2])));
  #endif
  #ifdef FINISH_PER_PART
    surfaceFinish = finish;
  #endif
  surfacePlace.xyz = (modelMatrix * vec4(surfacePoint, 1.)).xyz;
  surfacePlace.w = normalize(mat3(modelMatrix) * surfaceNormal).y;
`

// Patterns are projected along the three axes of the model, so nothing needs its own
// texture coordinates and the scale stays the same on a teacup and on a wall.
const fragmentHead = `
  ${seasonalLeaf}
  float snowCover = 0.;
  varying vec4 surfacePlace;
  varying vec3 surfacePoint;
  varying vec3 surfaceNormal;
  #ifdef FINISH_PER_PART
    flat varying float surfaceFinish;
    float surfaceCode() { return floor(surfaceFinish); }
    float surfaceOffset() { return fract(surfaceFinish); }
  #else
    float surfaceCode() { return float(FINISH); }
    #ifdef USE_INSTANCING
      flat varying float surfaceShift;
      float surfaceOffset() { return surfaceShift; }
    #else
      float surfaceOffset() { return 0.; }
    #endif
  #endif
  #if SURFACE > 0
    uniform highp sampler2DArray grainMap;
    const float surfaceMeters[${finishes.length}] = ${list('meters')};
    const float surfaceTint[${finishes.length}] = ${list('tint')};
  #endif
  #if SURFACE > 1
    uniform mat3 normalMatrix;
    const float surfaceRelief[${finishes.length}] = ${list('relief')};
  #endif
  const float surfaceRough[${finishes.length}] = ${list('rough')};
  vec3 alongGrain(vec3 v, int axis) { return axis == 0 ? v : axis == 1 ? v.yzx : v.zxy; }
  vec3 fromGrain(vec3 v, int axis) { return axis == 0 ? v : axis == 1 ? v.zxy : v.yzx; }
`
const fragmentColor = `
  #include <color_fragment>
  int finishId = int(surfaceCode() + .5);
  int grainAxis = finishId / 10;
  finishId -= grainAxis * 10;
  #ifdef TURF
    const float turf = 1.;
  #else
    const float turf = 0.;
  #endif
  if (finishId == LEAF) diffuseColor.rgb = seasonalLeaf(diffuseColor.rgb, surfacePlace.xyz, turf).rgb;
  #if SURFACE > 0
    vec3 surfaceN = normalize(surfaceNormal);
    vec3 grainN = alongGrain(surfaceN, grainAxis);
    vec3 grainP = alongGrain(surfacePoint, grainAxis) / (surfaceMeters[finishId] * FINISH_SCALE);
    grainP += surfaceOffset() * vec3(7.3, 3.1, 5.7);
    float layer = float(finishId);
    vec4 grain;
    vec3 slope = vec3(0.);
    #if SURFACE > 1
      vec3 facing = pow(abs(grainN), vec3(5.));
      facing /= facing.x + facing.y + facing.z;
      vec4 gx = texture(grainMap, vec3(grainP.zy, layer));
      vec4 gy = texture(grainMap, vec3(grainP.xz, layer));
      vec4 gz = texture(grainMap, vec3(grainP.xy + .37, layer));
      grain = gx * facing.x + gy * facing.y + gz * facing.z;
      slope.zy += (gx.yz - .5) * facing.x;
      slope.xz += (gy.yz - .5) * facing.y;
      slope.xy += (gz.yz - .5) * facing.z;
      slope = fromGrain(slope, grainAxis) * surfaceRelief[finishId] * 2.;
      // Broad patches keep the repeat from showing on large areas.
      grain.r += (texture(grainMap, vec3(surfacePoint.xz * .061 + surfacePoint.y * .043, 0.)).r - .5) * .55;
    #else
      vec3 dx = dFdx(grainP), dy = dFdy(grainP), size = abs(grainN);
      if (size.y > size.x && size.y > size.z) grain = textureGrad(grainMap, vec3(grainP.xz, layer), dx.xz, dy.xz);
      else if (size.x > size.z) grain = textureGrad(grainMap, vec3(grainP.zy, layer), dx.zy, dy.zy);
      else grain = textureGrad(grainMap, vec3(grainP.xy, layer), dx.xy, dy.xy);
    #endif
    diffuseColor.rgb *= max(.1, 1. + (grain.r - .5) * surfaceTint[finishId]);
  #endif
  if (season.z > 0.) {
    vec3 at = surfacePlace.xyz;
    float drift = sin(at.x*.9 + sin(at.z*.7)*1.6)*sin(at.z*.8 + sin(at.x*.6)*1.4);
    float up = surfacePlace.w;
    #if SURFACE > 0
      drift += (grain.r - .5)*1.4;
    #endif
    if (finishId == LEAF) snowCover = smoothstep(.28, .72, up + drift*.14);
    #ifdef FINISH_PER_PART
      // Roofs and rails keep their snow. Seats, floors and anything indoors stay clear.
      else snowCover = smoothstep(.5, .8, up + drift*.12)*smoothstep(2.9, 3.4, at.y);
    #else
      else if (finishId == PAINT) snowCover = smoothstep(.5, .8, up + drift*.12)*smoothstep(2.9, 3.4, at.y);
      else if (finishId == BARK) snowCover = smoothstep(.35, .8, up + drift*.2)*.8;
      // Nobody sweeps the beach.
      else if (finishId == SAND) snowCover = smoothstep(-1.1, -.1, drift)*.93;
      // Paths are swept, which leaves thin patches.
      else if (finishId != CLOTH) snowCover = smoothstep(0., .9, drift)*smoothstep(.6, .9, up)*.85;
    #endif
    snowCover *= season.z;
    diffuseColor.rgb = mix(diffuseColor.rgb, ${snowColor}, snowCover);
  }
`
const fragmentNormal = `
  #include <normal_fragment_maps>
  #if SURFACE > 1
    normal = normalize(normal - normalMatrix * (slope - dot(slope, surfaceN) * surfaceN));
  #endif
`
const fragmentRough = `
  #include <roughnessmap_fragment>
  #ifdef FINISH_PER_PART
    roughnessFactor = surfaceRough[finishId];
  #endif
  #if SURFACE > 1
    roughnessFactor = clamp(roughnessFactor + (.4 - grain.a) * .4, .08, 1.);
  #endif
  roughnessFactor = mix(roughnessFactor, .92, snowCover);
`

/**
 * Give a material one of the park's finishes. With 'per part' it reads the finish from the
 * geometry, so a whole model with wood, paint and cloth still takes one draw call.
 */
export function surfaced<M extends T.MeshStandardMaterial | T.MeshLambertMaterial>(
  material: M,
  finish: Finish | 'per part',
  scale = 1,
  extend?: (shader: T.WebGLProgramParametersWithUniforms) => void,
) {
  material.defines = {
    ...material.defines,
    FINISH_SCALE: scale.toFixed(3),
    PAINT: finishCode('paint'),
    BARK: finishCode('bark'),
    LEAF: finishCode('leaf'),
    CLOTH: finishCode('cloth'),
    SAND: finishCode('sand'),
    ...(finish === 'per part' ? { FINISH_PER_PART: '' } : { FINISH: finishCode(finish) }),
  }
  material.onBeforeCompile = (shader) => {
    if (detail.level) shader.uniforms.grainMap = { value: grainTexture() }
    shader.uniforms.season = uniforms.season
    shader.vertexShader = vertexHead + shader.vertexShader.replace('#include <begin_vertex>', vertexBody)
    shader.fragmentShader =
      fragmentHead +
      shader.fragmentShader
        .replace('#include <color_fragment>', fragmentColor)
        .replace('#include <normal_fragment_maps>', fragmentNormal)
        .replace('#include <roughnessmap_fragment>', fragmentRough)
    lampLit(shader)
    extend?.(shader)
  }
  // Materials share compiled shaders only when they are extended in the same way.
  const key = 'surface' + (extend?.toString() ?? '')
  material.customProgramCacheKey = () => key
  detail.follow((level) => {
    material.defines!.SURFACE = level
    material.needsUpdate = true
  })
  return material
}

/** Painted, wooden and woven parts of rides, buildings and furniture. */
export const partsMaterial = surfaced(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.08 }), 'per part')
