import * as T from 'three'
import { night } from '../art/climate.ts'
import { Batch } from '../art/materials.ts'
import { surfaced } from '../art/surface.ts'
import { cos, sin, tau } from '../core/math.ts'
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
  scene.add(spray)
  const pool = createPool()
  pool.position.set(x, 0.575, z)
  scene.add(pool)
  return (time: number) => {
    pool.material.uniforms.time.value = time
    spray.position.y = 0.044 * cos(time * 6)
  }
}

/** Water in the basin, with rings where the jets land. */
function createPool() {
  const pool = new T.Mesh(
    new T.CircleGeometry(3.33, 48),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, night: { value: 0 } },
      vertexShader: `varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
    varying vec2 p;
    uniform float time,night;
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
      // Lamps under the water light it at night.
      color*=mix(vec3(1.),vec3(.4,.62,.72),night);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  )
  night.follow((dark) => (pool.material.uniforms.night.value = dark))
  pool.rotation.x = -Math.PI / 2
  return pool
}
