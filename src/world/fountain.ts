import * as T from 'three'
import { frozen, night, season } from '../art/climate.ts'
import { Batch } from '../art/materials.ts'
import { surfaced } from '../art/surface.ts'
import { cos, pi, sin, tau } from '../core/math.ts'
import { fountain } from './places.ts'

/** The golden capybara in the Lake Gardens. Returns a function that moves the spray. */
export function createFountain(scene: T.Scene, rng: () => number) {
  const water = new Batch(),
    statue = new Batch()
  const { x, z } = fountain
  statue.add('disk', 0x198f98, x, 0.22, z, 3.55, 0.44, 3.55)
  statue.add('disk', 0xffe3a7, x, 0.49, z, 3.6, 0.13, 3.6)
  statue.add('disk', 0x229f96, x, 0.93, z, 0.87, 0.84, 0.87)
  statue.add('disk', 0xffd47b, x, 1.34, z, 1.1, 0.14, 1.1)
  const gold = 0xf69930
  statue.add('ball', gold, x, 1.9, z, 0.83, 0.79, 0.71)
  statue.add('ball', gold, x + 0.27, 2.68, z, 0.9, 0.78, 0.79)
  statue.add('ball', 0xbd5f27, x + 1, 2.46, z, 0.47, 0.47, 0.68)
  for (const a of [-1, 1]) {
    statue.add('ball', gold, x - 0.08, 3.28, z + a * 0.48, 0.22, 0.29, 0.23)
    statue.add('ball', 0x542022, x + 0.86, 2.9, z + a * 0.5, 0.086)
    statue.add('ball', 0x542022, x + 1.42, 2.64, z + a * 0.14, 0.06)
    statue.add('ball', gold, x + 0.52, 1.84, z + a * 0.55, 0.44, 0.26, 0.21)
  }
  statue.add('ball', 0xff7f13, x + 0.28, 3.59, z, 0.26)
  statue.add('ball', 0x42a435, x + 0.1, 3.84, z, 0.23, 0.07, 0.14, 0, 0, -0.54)
  statue.build(scene, true, surfaced(new T.MeshStandardMaterial({ metalness: 0.3, roughness: 0.37 }), 'paint'))
  for (let n = 0; n < 10; n++) {
    const a = (tau * n) / 10
    for (let i = 0; i < 16; i++) {
      const point = (f: number) => [
        x + sin(a) * (1.07 + f * 2),
        1.28 + 4 * f * (1 - f) - 0.7 * f,
        z + cos(a) * (1.07 + f * 2),
      ]
      water.rod(0x89e5ed, 0.049, point(i / 16), point((i + 1) / 16))
      const [px, py, pz] = point(i / 16)
      water.add('bud', 0xfffee1, px + 0.08 * rng(), py + 0.1 * rng(), pz, 0.033)
    }
  }
  const spray = new T.Group()
  water.build(spray, false)
  const icicles = new T.Group()
  freeze(icicles)
  scene.add(spray, icicles)
  season.follow((now) => {
    icicles.visible = now === 'winter'
    spray.visible = !icicles.visible
  })
  const pool = createPool()
  pool.position.set(x, 0.575, z)
  scene.add(pool)
  return (time: number) => {
    if (frozen()) return
    pool.material.uniforms.time.value = time
    spray.position.y = 0.044 * cos(time * 6)
  }
}

/** The jets in winter: ropes of ice hung with icicles, and snow on the statue. */
function freeze(parent: T.Group) {
  const ice = new Batch(),
    snow = new Batch()
  const { x, z } = fountain
  const white = 0xf4f9ff
  for (let n = 0; n < 10; n++) {
    const a = (tau * n) / 10
    const point = (f: number) => [
      x + sin(a) * (1.07 + f * 2),
      1.28 + 4 * f * (1 - f) - 0.7 * f,
      z + cos(a) * (1.07 + f * 2),
    ]
    for (let i = 0; i < 12; i++) {
      const from = point(i / 12)
      ice.rod(0xcdebf7, 0.066, from, point((i + 1) / 12))
      ice.add('ball', 0xcdebf7, from[0], from[1], from[2], 0.066)
      if (i === 0) continue
      const long = 0.2 + 0.13 * ((i * 7 + n * 3) % 4)
      ice.add('cone', 0xcfecf8, from[0], from[1] - long / 2, from[2], 0.045, long, 0.045, pi)
    }
    snow.add('ball', white, x + sin(a) * 3.02, 0.6, z + cos(a) * 3.02, 0.3, 0.1, 0.3)
  }
  for (let i = 0; i < 110; i++) {
    const a = (tau * i) / 110
    snow.add('ball', white, x + sin(a) * 3.46, 0.56, z + cos(a) * 3.46, 0.3, 0.1 + 0.02 * sin(i * 0.9), 0.19 + 0.04 * sin(i * 0.53), 0, a)
  }
  snow.add('ball', white, x + 0.2, 3.3, z, 0.62, 0.19, 0.55)
  snow.add('ball', white, x - 0.36, 2.5, z, 0.42, 0.16, 0.5)
  snow.add('ball', white, x + 0.28, 3.84, z, 0.18, 0.07, 0.18)
  ice.build(parent, false, surfaced(new T.MeshStandardMaterial({ roughness: 0.18 }), 'paint'))
  snow.build(parent, false)
}

/** Water in the basin, with rings where the jets land. */
function createPool() {
  const pool = new T.Mesh(
    new T.CircleGeometry(3.33, 48),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, night: { value: 0 }, ice: { value: 0 } },
      vertexShader: `varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
    varying vec2 p;
    uniform float time,night,ice;
    void main(){
      float r=length(p);
      // The ten jets come down on a circle three meters out.
      float angle=mod(atan(p.x,-p.y)+.314,.6283)-.314;
      float landing=length(vec2(r*cos(angle)-3.02,r*sin(angle)));
      float ring=sin(landing*24.-time*9.)*exp(-landing*2.6);
      vec2 uv=p*2.6+.5*sin(p.yx*2.1+time*.9)+.1*ring;
      float caustic=abs(sin(uv.x)+sin(uv.y)+.4*sin(uv.x+uv.y-time));
      vec3 color=mix(vec3(.03,.5,.6),vec3(.16,.78,.82),smoothstep(3.4,.8,r));
      color+=vec3(.2,.26,.22)*(1.-smoothstep(0.,.3,caustic));
      color+=.3*max(0.,ring)+.7*smoothstep(.22,.05,landing);
      color=mix(color,vec3(.02,.36,.42),smoothstep(3.1,3.33,r)*.5);
      if(ice>.5){
        float haze=.5+.5*sin(p.x*1.9+sin(p.y*2.3)*1.4)*sin(p.y*1.7);
        float crack=abs(sin(p.x*1.3+sin(p.y*1.9))*sin(p.y*1.1+sin(p.x*1.6)));
        color=mix(vec3(.36,.64,.79),vec3(.7,.88,.95),haze)+.2*(1.-smoothstep(0.,.03,crack));
        color=mix(color,vec3(.84,.91,.98),smoothstep(2.3,3.1,r+.2*sin(p.x*4.)*sin(p.y*3.)));
      }
      // Lamps under the water light it at night.
      float spots=.6+.75*smoothstep(1.5,0.,landing)+.5*smoothstep(1.9,.8,r);
      color*=mix(vec3(1.),vec3(.52,.88,.98)*spots,night);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  )
  night.follow((dark) => (pool.material.uniforms.night.value = dark))
  season.follow((now) => (pool.material.uniforms.ice.value = now === 'winter' ? 1 : 0))
  pool.rotation.x = -Math.PI / 2
  return pool
}
