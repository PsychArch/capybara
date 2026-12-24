import * as T from 'three'
import { Art } from '../art/art.ts'
import { dimAtNight, frozen, night, type Season, season } from '../art/climate.ts'
import { surfaced } from '../art/surface.ts'
import { typeLabel } from '../art/lettering.ts'
import { capy, citrus } from '../art/motifs.ts'
import { brass, coral, cream, gold, lamp, leaf, orange, pine, porcelain, teal } from '../art/palette.ts'
import { waterfall } from '../attractions/glowGrove/route.ts'
import type { Triple } from '../core/geometry.ts'
import { cos, pi, sin, tau } from '../core/math.ts'
import { random } from '../core/random.ts'
import { arches, bucketCycle, groveRadius, groves, island, loungers, orangeBucket, palms, river } from './geography.ts'

function shore(scene: T.Scene) {
  const time = { value: 0 },
    detail = { value: 1 }
  // One shadow-receiving surface covers the beach and pool. The pool is
  // opaque below the waterline so submerged feet never show through the deck.
  const material = surfaced(new T.MeshStandardMaterial({ roughness: 0.65 }), 'sand', 1, (shader) => {
    shader.uniforms.time = time
    shader.uniforms.detail = detail
    shader.vertexShader =
      'varying vec2 point;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      point=(modelMatrix*vec4(position,1.)).xz;
    `,
      )
    shader.fragmentShader =
      'varying vec2 point; uniform float time,detail;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      vec2 p=point-vec2(${river.x}.,${river.z}.);
      vec2 d=p/vec2(${river.rx}.,${river.rz}.);
      float r=length(d);
      float shore=min((${1 + river.width}-r)*10.,length(vec2(p.x,abs(p.y)-${groves[1]}))-${groveRadius});
      vec2 uv=p*2.;
      float speck=fract(sin(dot(floor(uv*24.),vec2(63.2,179.57)))*14474.);
      vec3 sand=mix(vec3(.93,.6,.3),vec3(1.,.79,.49),.6+.12*sin(uv.y+sin(uv.x))+speck*.27);
      vec3 water=mix(vec3(.22,.93,.77),vec3(.015,.53,.69),smoothstep(.2,2.4,shore));
      float drift=atan(d.y,d.x)-time*${tau / river.period};
      float band=smoothstep(.78,.94,r)*(1.-smoothstep(1.07,1.17,r));
      water=mix(water,vec3(.01,.68,.66),band*.59);
      uv+=.5*sin(uv.yx*1.3+time*.93)+.27*sin(uv.yx*3.-time);
      float caustic=abs(sin(uv.x)+sin(uv.y)+.38*sin(uv.x+uv.y-time));
      water+=vec3(.14,.21,.18)*(1.-smoothstep(.0,.22,caustic));
      float wave=shore+.072*sin(3.*p.x+time)+.055*cos(5.*p.y-time*2.);
      water+=.48*(1.-smoothstep(.035,.13,abs(wave-.22)));
      float sparkle=sin(uv.x*4.+time*2.)*sin(uv.y*5.+time);
      water+=smoothstep(.93,1.,sparkle)*(.28+.57*detail);
      water+=band*.38*smoothstep(.86,1.,cos(35.*drift+sin(r*70.)))*smoothstep(.82,1.,sin(r*92.+sin(drift*10.)));
      if(season.z>0.){
        // Clouded ice, with old skate marks, a few cracks and snow along the edge.
        float haze=.5+.5*sin(p.x*.9+sin(p.y*1.1)*1.7)*sin(p.y*.7+sin(p.x*.8));
        water=mix(vec3(.44,.74,.88),vec3(.19,.5,.7),smoothstep(.3,3.2,shore));
        water=mix(water,vec3(.76,.9,.97),haze*.42+speck*.05);
        float marks=0.;
        for(int i=0;i<9;i++){
          float k=float(i);
          vec2 c=p-vec2(6.*sin(k*2.4),9.*cos(k*1.7));
          float ring=abs(length(c)-1.4-mod(k*1.37,3.2));
          marks=max(marks,(1.-smoothstep(.01,.04,ring))*smoothstep(-.1,.5,sin(atan(c.y,c.x)+k*3.)));
        }
        float crack=abs(sin(p.x*.55+sin(p.y*.9)*1.3+.35*sin(p.y*4.1))*sin(p.y*.42+sin(p.x*.7)+.3*sin(p.x*3.7)));
        water+=marks*.2+.16*(1.-smoothstep(.0,.014,crack));
        water=mix(water,vec3(.84,.91,.98),1.-smoothstep(.05,.7,shore+.25*sin(p.x*2.)*sin(p.y*2.3)));
      }
      float wet=smoothstep(-.04,.06,shore);
      // Sand near the water is damp.
      diffuseColor.rgb=sand*(1.-.22*smoothstep(-1.1,0.,shore));
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      diffuseColor.rgb=mix(diffuseColor.rgb,water,wet);
      #if SURFACE > 1
        slope*=1.-wet;
      #endif
      #include <normal_fragment_maps>
    `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
      #include <roughnessmap_fragment>
      roughnessFactor=shore>0.? mix(.29,.24,season.z) : .95;
      snowCover*=1.-wet;
    `,
        )
  })
  const floor = new T.Mesh(new T.PlaneGeometry(island.right - island.left, island.halfLength * 2), material)
  floor.rotation.x = -pi / 2
  floor.position.set((island.left + island.right) / 2, 0, 0)
  floor.receiveShadow = true
  scene.add(floor)
  return (t: number, q: number) => {
    time.value = t
    detail.value = q
  }
}

function flower(b: Art, c: number) {
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    b.ell(c, 0.164 * sin(a), 0.164 * cos(a), 0, 0.101, 0.15, 0.058, 7, -a)
  }
  b.ell(gold, 0, 0, 0.052, 0.106, 0.106, 0.078)
}

/** Parts that only some of the seasons have. */
type Growth = { flowers: Art; fruit: Art; crowns: Art; twigs: Art; fronds: Art; frostedFronds: Art }

const greenFronds = [0x329f5c, 0x7bc345, 0x239565, 0x92c82d],
  snowyFronds = [0xa9c6c6, 0xdbe9ee, 0x93b4b8, 0xeef6fa]

/** Bare branches around the top of a trunk. */
function branches(b: Art) {
  const rnd = random(377)
  const snow = (at: Triple, r: number) => b.ell(porcelain, at[0], at[1] + r * 0.4, at[2], r, r * 0.55, r, 7)
  b.made('bark', 1, () => {
    for (let i = 0; i < 9; i++) {
      const a = (tau * i) / 9 + rnd() * 0.4,
        out = 0.75 + rnd() * 0.5
      const fork: Triple = [out * cos(a), 3.9 + rnd() * 0.9, out * sin(a)]
      b.rod(brass, [0, 2.7 + rnd() * 0.8, 0], fork, 0.085)
      snow(fork, 0.15)
      for (const side of [-0.7, 0, 0.7]) {
        const turn = a + side,
          long = 0.55 + rnd() * 0.5
        const tip: Triple = [fork[0] + long * cos(turn), fork[1] + 0.25 + rnd() * 0.7, fork[2] + long * sin(turn)]
        b.rod(brass, fork, tip, 0.042, 6)
      }
    }
    snow([0, 3.6, 0], 0.3)
  })
}

function landscaping(b: Art, { flowers, fruit, crowns, twigs, fronds, frostedFronds }: Growth) {
  /** Draw one part of a plant at a place on the lagoon. */
  const on = (art: Art, x: number, y: number, z: number, yaw: number, draw: () => void, s = 1) => {
    art.base = b.base
    art.frame(x, y, z, yaw, draw, s)
  }
  const rng = random(851)
  function foliage(x: number, z: number, r: number) {
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4,
        d = Math.sqrt(rng()) * r
      b.frame(x + sin(a) * d, 0, z + cos(a) * d, a, () => {
        const tall = 0.31 + rng() * 0.28
        b.made('leaf', 0, () =>
          b.ell([0x208951, 0x7ebb40, 0xb6cf35, 0x409849][i % 4], 0, 0.26, 0, 0.41, tall, 0.45, 8),
        )
        if (i % 2 === 0) on(flowers, 0, 0.56, 0.26, 0, () => flower(flowers, [coral, cream, 0xff7492][i % 3]), 0.68)
      })
    }
  }
  for (const [x, z] of palms) {
    const height = 4.2 + rng() * 2.2
    const bend = rng() * 1.2 - 0.6
    for (let j = 0; j < 10; j++) {
      const at = (u: number): Triple => [x + bend * u * u, height * u, z]
      b.made('bark', 1, () => b.rod(j % 2 ? 0xb87540 : 0xc78a4c, at(j / 10), at((j + 1) / 10), 0.225 - j * 0.008, 9))
    }
    for (let j = 0; j < 10; j++)
      b.frame(x + bend, height, z, (j * tau) / 10, () => {
        const h = j % 2 ? 0.6 : 1.24
        const curve = (u: number, v: number): Triple => [
          (u - 0.5) * Math.pow(sin(pi * v), 0.65) * 1.25,
          h * sin(pi * v) - v * 0.64 - Math.abs(u - 0.5) * 0.32,
          v * 3.03,
        ]
        for (const inside of [false, true])
          for (const [art, colors] of [
            [fronds, greenFronds],
            [frostedFronds, snowyFronds],
          ] as const) {
            art.base = b.base
            art.surface(colors[j % 4], 2, 8, curve, inside)
          }
        if (j % 3 === 0) b.ell(brass, 0.26, -0.1, 0.28, 0.22, 0.29, 0.22)
      })
    foliage(x, z, 0.85)
  }
  for (const z of groves) {
    b.made('leaf', 0, () => b.ell(0x78bd46, 54, 0, z, 3.17, 0.55, 3.17, 24))
    foliage(54, z, 2.74)
    for (const sign of [-1, 1]) {
      b.frame(54 + sign * 1.62, 0, z + 1, sign, () => {
        b.rod(brass, [0, 0, 0], [0, 3.6, 0], 0.24, 10)
        for (let i = 0; i < 7; i++) {
          const a = (tau * i) / 7
          const y = 3.59 + rng() * 0.86
          crowns.base = b.base
          crowns.made('leaf', 0, () =>
            crowns.ell([leaf, 0x248c55, 0x96c943][i % 3], 0.91 * cos(a), y, 0.91 * sin(a), 1.08, 1.33, 1.13),
          )
          on(fruit, 1.69 * cos(a), 3 + rng() * 0.53, 1.69 * sin(a), -a, () => citrus(fruit), 0.65)
        }
        crowns.made('leaf', 0, () => crowns.ell(leaf, 0, 4.96, 0, 1.57, 1.25, 1.58))
        on(twigs, 0, 0, 0, 0, () => branches(twigs))
      })
    }
  }
  // Two garland arches across the current.
  for (const { x, z, yaw } of arches)
    b.frame(x, 0, z, yaw, () => {
      for (const side of [-1, 1]) b.rod(teal, [side * 2.54, 0, 0], [side * 2.54, 1.95, 0], 0.11)
      for (let i = 0; i < 22; i++) {
        const f = (i: number): Triple => [2.54 * cos((pi * i) / 22), 1.95 + 2.54 * sin((pi * i) / 22), 0]
        b.rod(i % 2 ? cream : teal, f(i), f(i + 1), 0.115)
        const [x, y] = f(i)
        if (i % 2 === 0)
          for (const a of [0, pi]) b.frame(x, y, 0.13 * cos(a), a, () => flower(b, [cream, coral, orange][i % 3]), 1.16)
      }
    })
}

function beach(b: Art) {
  for (const x of [50.5, 57.5]) {
    b.frame(x, 0, 18, 0, () => {
      b.disc(brass, 1.53, 0.062, 3.06, 0.062, 10)
      b.disc(cream, 0.12, 0.36, 0.22, 0.21)
      for (let j = 0; j < 14; j++) {
        const c = j % 2 ? cream : x < 54 ? coral : teal
        const roof = (u: number, v: number): Triple => {
          const a = ((u + j) * tau) / 14
          return [sin(a) * 2.27 * v, 3.5 - 0.82 * v ** 1.6 - 0.16 * sin(pi * u) * v ** 6, cos(a) * 2.27 * v]
        }
        for (const back of [true, false]) b.surface(c, 6, 6, roof, back)
      }
      b.frame(0, 3.42, 0, 0, () => citrus(b), 0.51)
      b.disc(brass, 0.62, 0.48, 0.09)
      b.disc(brass, 0.36, 0.056, 0.52)
      b.ell(0x895536, 0, 0.827, 0, 0.216, 0.212, 0.216, 14)
      b.disc(cream, 0.97, 0.167, 0.039)
      b.rod(coral, [0, 0.97, 0], [0.14, 1.32, 0], 0.021)
    })
  }
  for (const x of loungers)
    b.frame(x, 0, 17.5, pi, () => {
      for (const k of [-1, 1]) {
        b.rod(brass, [k * 0.52, 0.08, -1], [k * 0.52, 0.58, 1.09], 0.064)
        b.rod(brass, [k * 0.52, 0.08, 1], [k * 0.52, 0.56, -1.09], 0.064)
        b.rod(brass, [k * 0.52, 0.53, -0.48], [k * 0.52, 1.24, -1.14], 0.064)
      }
      for (let i = -4; i <= 4; i++) {
        const c = i % 2 ? (x < 54 ? coral : teal) : porcelain
        b.block(c, i * 0.116, 0.54, 0.31, 0.116, 0.065, 1.58)
        b.rod(c, [i * 0.116, 0.54, -0.48], [i * 0.116, 1.26, -1.12], 0.075)
      }
      b.rod(brass, [-0.56, 1.26, -1.12], [0.56, 1.26, -1.12], 0.079, 10)
      for (const side of [-1, 1]) b.ell(gold, side * 0.56, 1.26, -1.12, 0.085, 0.085, 0.085)
      b.block(gold, 0, 0.599, 0.67, 1.11, 0.06, 0.55)
      b.block(cream, 0, 0.633, 0.54, 1.12, 0.01, 0.045)
    })
}

function bridge(scene: T.Scene, b: Art) {
  b.block(0xcc8752, 56, -0.59, 0, 32, 1.15, 40)
  for (let i = 0; i < 24; i++)
    b.block(i % 3 ? 0xf3c080 : 0xe3a262, 32 + (i + 0.5) / 3, -0.066, 0, 0.324, 0.134, island.bridgeWidth)
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) b.rod(brass, [32 + i * 2, -0.86, s * 1.85], [32 + i * 2, 0, s * 1.85], 0.136)
  b.frame(37, 0, 0, -pi / 2, () => {
    for (const s of [-1, 1]) {
      b.rod(teal, [s * 2.02, 0, 0], [s * 2.02, 3.94, 0], 0.146)
      for (let i = 0; i < 7; i++) b.rod(cream, [s * 2.02, 0.53 * i, 0], [s * 2.02, 0.53 * i + 0.21, 0], 0.159)
      b.frame(s * 2.02, 4.08, 0, 0, () => citrus(b), 0.78)
    }
    b.block(gold, 0, 3.62, 0, 5.39, 1.18, 0.29)
    b.block(pine, 0, 3.62, 0, 5.21, 1.04, 0.34)
    b.frame(0, 4.63, 0, 0, () => capy(b, 0xdba067, true), 1.36)
    b.frame(0, 5.26, 0, 0, () => citrus(b), 0.59)
    for (let i = -8; i <= 8; i++) b.ell(lamp, i * 0.3, 3.084, 0.18, 0.044, 0.044, 0.044)
  })
  const sign = new T.Mesh(new T.PlaneGeometry(4.9, 0.84), typeLabel(island.name))
  sign.rotation.y = -pi / 2
  sign.position.set(36.81, 3.65, 0)
  scene.add(sign)
  const back = new T.Mesh(sign.geometry, typeLabel('Main Park'))
  back.rotation.y = pi / 2
  back.position.set(37.19, 3.65, 0)
  scene.add(back)
}

function bucket(scene: T.Scene, b: Art) {
  const { x, z } = orangeBucket
  for (const side of [-1, 1]) {
    b.rod(pine, [x + side * 2.08, 0, z], [x + side * 2.08, 5, z], 0.16)
    b.ell(gold, x + side * 2.08, 5, z, 0.27, 0.27, 0.27)
  }
  for (const side of [-1, 1]) b.rod(gold, [x + side * 2.12, 4.48, z], [x + side * 1.63, 4.48, z], 0.13)
  const bowl = new T.Group(),
    water = new T.Group()
  bowl.position.set(x, 4.48, z)
  scene.add(bowl)
  bowl.add(water)
  const a = new Art()
  a.lathe(
    orange,
    [
      [0, -1.44],
      [0.69, -1.38],
      [1.32, -1.04],
      [1.64, -0.42],
      [1.71, 0.1],
      [1.62, 0.58],
      [1.46, 0.94],
      [1.38, 0.94],
      [1.52, 0.44],
      [1.52, -0.36],
      [1.21, -0.91],
      [0, -1.25],
    ],
    36,
  )
  a.rim(cream, 0.93, 1.43, 0.079)
  a.ell(leaf, -1.39, 0.92, 0, 0.88, 0.19, 0.41, 12, -0.63)
  for (const yaw of [0, pi])
    a.frame(0, 0, 0, yaw, () => {
      for (const side of [-1, 1]) {
        a.ell(pine, 0.56 * side, 0.21, 1.605, 0.1, 0.151, 0.067)
        a.ell(cream, 0.56 * side - 0.02, 0.265, 1.662, 0.029, 0.039, 0.018)
        a.ell(coral, 0.84 * side, -0.06, 1.47, 0.185, 0.074, 0.063)
      }
      a.pipe(
        pine,
        [
          [-0.21, 0.04, 1.706],
          [0, -0.082, 1.71],
          [0.21, 0.04, 1.706],
        ],
        0.034,
      )
    })
  a.build(bowl)
  a.disc(0x50e2ef, 0, 1.41, 0.073)
  a.build(water, false)
  return (t: number) => {
    const state = bucketCycle(t)
    bowl.rotation.x = state.angle
    water.position.y = -0.78 + 1.64 * state.fill
    water.scale.setScalar(0.8 + 0.2 * state.fill)
    water.visible = state.fill > 0.035
    return state.pour
  }
}

export function floatRing() {
  const g = new T.Group(),
    b = new Art()
  b.rim(cream, 0, 0.746, 0.274, 48)
  b.rim(orange, 0, 0.955, 0.088, 48)
  for (let i = 0; i < 12; i++) {
    b.surface(i % 2 ? 0xffb02b : orange, 6, 8, (u, v) => {
      const a = ((i + 0.04 + 0.92 * u) * tau) / 12
      const phi = (v * 0.94 + 0.03) * pi
      const r = 0.747 + cos(phi) * 0.287
      return [r * sin(a), 0.287 * sin(phi), r * cos(a)]
    })
  }
  b.ell(leaf, 0.33, 0.19, -0.88, 0.32, 0.086, 0.19, 10, 0.27)
  b.ell(0x49a85a, -0.04, 0.19, -0.88, 0.24, 0.074, 0.14, 10, -0.25)
  b.build(g)
  return g
}

export function lagoonArt(scene: T.Scene) {
  const b = new Art()
  const paint = shore(scene)
  bridge(scene, b)
  const growth: Growth = {
    flowers: new Art(),
    fruit: new Art(),
    crowns: new Art(),
    twigs: new Art(),
    fronds: new Art(),
    frostedFronds: new Art(),
  }
  landscaping(b, growth)
  const show = (art: Art, when: (now: Season) => boolean) => {
    const group = new T.Group()
    art.build(group)
    scene.add(group)
    season.follow((now) => (group.visible = when(now)))
  }
  const winter = (now: Season) => now === 'winter',
    growing = (now: Season) => now !== 'winter'
  for (const art of [growth.flowers, growth.crowns, growth.fronds]) show(art, growing)
  for (const art of [growth.twigs, growth.frostedFronds]) show(art, winter)
  show(growth.fruit, (now) => now === 'summer' || now === 'autumn')
  beach(b)
  const tip = bucket(scene, b)
  // A translucent, flowing curtain below the slide mouth, with individual
  // breaking droplets and foam along the bottom.
  const curtain = new T.Mesh(
    new T.PlaneGeometry(2.58, waterfall.height + 1.42),
    new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      uniforms: { clock: { value: 0 }, night: { value: 0 }, ice: { value: 0 } },
      vertexShader: `varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;uniform float clock,night,ice;
      void main(){
        float v=st.y+clock*.8;
        float x=st.x+.014*sin(14.*v+st.x*8.);
        float edge=smoothstep(0.,.12,min(x,1.-x));
        float foam=pow(.5+.5*sin(x*70.+sin(12.*v)),5.);
        float streak=sin(x*36.+3.*v)*.5+.5;
        vec3 color=mix(vec3(.04,.67,.85),vec3(.86,1.,1.),foam+.29*streak);
        color=mix(color,vec3(.62,.84,.96)+.3*foam,ice*.75);
        color*=mix(vec3(1.),vec3(.34,.42,.55),night);
        gl_FragColor=vec4(color,edge*(.25+.24*streak+.24*foam+.3*ice));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  curtain.rotation.y = -pi / 2
  curtain.position.set(waterfall.x - 0.16, (waterfall.height + 1.42) / 2, waterfall.z)
  scene.add(curtain)
  night.follow((dark) => (curtain.material.uniforms.night.value = dark))
  b.build(scene)
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: 0xacfbff, transparent: true, opacity: 0.68, depthWrite: false }),
    384,
  )
  dimAtNight(drops.material)
  drops.frustumCulled = false
  scene.add(drops)
  const dummy = new T.Object3D()
  return (t: number, quality: number) => {
    paint(t, quality)
    // Cold stops the waterfall in place, and leaves the orange bucket empty.
    const ice = frozen()
    if (!ice) curtain.material.uniforms.clock.value = t
    curtain.material.uniforms.ice.value = ice ? 1 : 0
    const pour = tip(ice ? 0 : t)
    drops.visible = !ice
    if (ice) return
    let count = 0
    const sheet = (x: number, z: number, h: number, w: number, amount: number, axis: number) => {
      if (!amount) return
      const n = quality === 0 ? 24 : quality === 1 ? 48 : 64
      for (let i = 0; i < n; i++) {
        const f = (i * 0.618 + t * (0.98 + 0.23 * cos(i))) % 1
        const side = w * sin(i * 4.78) * amount
        const out = f * (axis === 2 ? 1.92 : 0.33)
        const width = amount * (0.03 + 0.06 * (1 + sin(i * 231)))
        if (axis === 1)
          dummy.position.set(x + side * cos(arches[0].yaw), h * (1 - f * f), z - side * sin(arches[0].yaw))
        else dummy.position.set(x + (axis === 2 ? side : -out), h * (1 - f * f), z + (axis === 2 ? -out : side))
        dummy.scale.set(width, 0.12 + f * 0.49, width)
        dummy.updateMatrix()
        drops.setMatrixAt(count++, dummy.matrix)
        dummy.position.y = 0.04 + 0.28 * Math.abs(sin(t * 5 + i * 11.7))
        dummy.position.x += 0.29 * cos(i)
        dummy.position.z += 0.29 * sin(i)
        dummy.scale.setScalar(width * 1.21)
        dummy.updateMatrix()
        drops.setMatrixAt(count++, dummy.matrix)
      }
    }
    sheet(waterfall.x, waterfall.z, waterfall.height + 1.35, 1.41, 1, 0)
    sheet(orangeBucket.x, orangeBucket.z - 1.1, 4.53, 1.18, pour, 2)
    sheet(arches[0].x, arches[0].z, 4.24, 2.35, 0.61, 1)
    drops.count = count
    drops.instanceMatrix.needsUpdate = true
  }
}
