import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { night, season } from '../art/climate.ts'
import { detail } from '../art/quality.ts'
import { bumpers, pierHalfWidth, trapezeDeck, treasure, wheel } from '../attractions/places.ts'
import { sin, tau } from '../core/math.ts'
import { random } from '../core/random.ts'
import { island } from '../lagoon/geography.ts'

/** Everything that the lake laps against, as [left, right, back, front]. */
export const shores = [
  [-32, 32, -15.5, 27],
  [-32, 8, 26, 35],
  [-8, 8, 34, 49],
  [32, 44, 23, 27],
  [island.left, island.right, -island.halfLength, island.halfLength],
  [wheel.x - 7, wheel.x + 7, wheel.z - 4.8, wheel.z + 4.8],
  [wheel.x - pierHalfWidth, wheel.x + pierHalfWidth, -22, -15],
  [bumpers.x - 10, bumpers.x + 10, bumpers.z - 8, bumpers.z + 8],
  [trapezeDeck.left, trapezeDeck.right, trapezeDeck.front, trapezeDeck.back],
]

/** The slopes of small waves, on a tile that repeats. */
function ripples() {
  const size = 256,
    rnd = random(77)
  const waves = Array.from({ length: 34 }, () => {
    const x = Math.round((rnd() - 0.5) * 26),
      y = Math.round((rnd() - 0.35) * 26)
    return { x, y, phase: rnd() * tau, height: 1 / (2 + Math.hypot(x, y)) }
  })
  const data = new Uint8Array(size * size * 4)
  for (let j = 0, i = 0; j < size; j++)
    for (let k = 0; k < size; k++, i += 4) {
      let dx = 0,
        dy = 0
      for (const { x, y, phase, height } of waves) {
        const slope = sin(((x * k + y * j) / size) * tau + phase) * height
        dx += slope * x
        dy += slope * y
      }
      data[i] = 128 + dx * 11
      data[i + 1] = 128 + dy * 11
      data[i + 3] = 255
    }
  const map = new T.DataTexture(data, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.generateMipmaps = map.needsUpdate = true
  return map
}

const shoreDistance = shores
  .map(([left, right, back, front]) => {
    const numbers = [(left + right) / 2, (back + front) / 2, (right - left) / 2, (front - back) / 2]
    return `d = min(d, box(p, vec4(${numbers.map((n) => n.toFixed(2)).join(',')})));`
  })
  .join('\n      ')

/** The lake around the park. Returns a function that moves the water. */
export function createLake(scene: T.Scene, sun: T.Vector3) {
  const lake = new Reflector(new T.PlaneGeometry(200, 200), {
    textureWidth: 640,
    textureHeight: 384,
    multisample: 0,
    shader: {
      name: 'Lake',
      uniforms: {
        color: { value: null },
        textureMatrix: { value: null },
        tDiffuse: { value: null },
        time: { value: 0 },
        night: { value: 0 },
        ice: { value: 0 },
        mirrored: { value: 0 },
        ripples: { value: null },
        sun: { value: sun.clone().normalize() },
      },
      vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 ref;
    varying vec3 v;
    void main(){
      ref=textureMatrix*vec4(position,1.);
      v=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec4 ref;
    varying vec3 v;
    uniform float time,mirrored,night,ice;
    uniform sampler2D tDiffuse,ripples;
    uniform vec3 sun;
    float box(vec2 p, vec4 b){
      vec2 q=abs(p-b.xy)-b.zw;
      return length(max(q,0.))+min(max(q.x,q.y),0.);
    }
    float shore(vec2 p){
      float d=60.;
      ${shoreDistance}
      return d;
    }
    // Strips of light under the edge of the paving spill onto the water at night.
    vec3 edgeLight(float d){ return vec3(1.,.62,.27)*(night*.8*exp(-1.1*max(0.,d))); }
    // Pale, cloudy ice with cracks, and drifts of snow that the wind has left on it.
    vec3 frozenLake(vec2 p, float away){
      float haze=.5+.5*sin(p.x*.31+sin(p.y*.23)*1.9)*sin(p.y*.27+sin(p.x*.19)*1.6);
      vec3 ice=mix(vec3(.3,.56,.7),vec3(.6,.8,.89),haze);
      float crack=abs(sin(p.x*.21+sin(p.y*.33)*1.3+.35*sin(p.y*1.7))*sin(p.y*.17+sin(p.x*.29)+.3*sin(p.x*1.4)));
      // Far cracks would only flicker.
      ice+=.2*(1.-smoothstep(.0,.012+away*.0006,crack))/(1.+away*.03);
      float drift=sin(p.x*.13+sin(p.y*.17)*2.1)*sin(p.y*.21+sin(p.x*.11)*1.7)+.22*sin(p.x*.9+sin(p.y*.7)*2.)*sin(p.y*.8);
      return mix(ice,vec3(.82,.89,.97),smoothstep(-.05,.42,drift)*.94);
    }
    vec2 slope(vec2 uv){ return texture2D(ripples,uv).rg-.502; }
    void main(){
      vec2 p=v.xz;
      vec3 dim=mix(vec3(1.),mix(vec3(.1,.13,.27),vec3(.17,.2,.36),ice),night);
      // The dive dock circulates water through a small opening in winter.
      if(ice>.5 && distance(p,vec2(${treasure.x},${treasure.z.toFixed(1)})) > 2.25){
        vec3 eye=cameraPosition-v;
        float away=length(eye);
        eye/=away;
        vec3 col=frozenLake(p,away);
        #if RICH == 1
          float d=shore(p);
          col=mix(vec3(.84,.91,.98),col,smoothstep(.1,1.6,d+.35*sin(p.x*1.3)*sin(p.y*1.7)));
        #endif
        vec3 snowy=col;
        // Snow does not shine, but the ice between the drifts does.
        float bright=smoothstep(.62,.8,col.r);
        col*=dim;
        float glancing=(.08+.5*pow(1.-max(0.,eye.y),3.))*(1.-bright);
        if(mirrored>.5) col=mix(col,texture2D(tDiffuse,ref.xy/ref.w).rgb,glancing);
        float glint=max(0.,dot(reflect(-eye,vec3(0.,1.,0.)),sun));
        col+=mix(vec3(1.6,1.35,.95),vec3(.5,.62,.85),night)*pow(glint,60.)*.3*(1.-bright);
        #if RICH == 1
          col+=snowy*edgeLight(d)*.8;
        #endif
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        return;
      }
      #if RICH == 0
        float a=sin(p.x*4.+sin(p.y*14.+time)*.65+time*1.4)*sin(p.y*9.+time*.8);
        float k=sin(p.y*22.-time*2.1+sin(p.x*8.+time)*2.);
        vec3 col=mix(vec3(.02,.51,.54),vec3(.27,.71,.8),.54+.14*a+.09*k)*dim;
        if(mirrored>.5) col=mix(col,texture2D(tDiffuse,ref.xy/ref.w+vec2(a,k)*.007).rgb,.55);
        col+=smoothstep(.85,1.,a*k)*.75*dim;
      #else
        vec3 eye=cameraPosition-v;
        float away=length(eye);
        eye/=away;
        vec2 wave=slope(p*.055+time*vec2(.011,.017))*1.1
          +slope(p.yx*.13+time*vec2(-.021,.013))*.8
          +slope(p*.34+time*vec2(.03,-.045))*.55;
        // Flatten far waves, which would only flicker.
        wave*=1.15/(1.+away*.022);
        vec3 n=normalize(vec3(-wave.x,1.,-wave.y));
        float d=shore(p);
        float swell=.5+.5*dot(wave,vec2(1.4,-1.1));
        vec3 col=mix(vec3(.1,.68,.64),vec3(.012,.33,.45),smoothstep(0.,13.,d+wave.x*3.));
        col=mix(col,vec3(.16,.72,.72),clamp(swell*.42-.06,0.,.4))*dim;
        vec3 bounce=reflect(-eye,n);
        vec3 mirror=mix(vec3(.36,.7,.72),vec3(.2,.6,.85),smoothstep(.0,.6,bounce.y))*dim;
        if(mirrored>.5) mirror=texture2D(tDiffuse,ref.xy/ref.w+wave*.075).rgb;
        float glancing=.1+.72*pow(1.-max(0.,dot(eye,n)),2.6);
        col=mix(col,mirror,glancing);
        float glint=max(0.,dot(bounce,sun));
        col+=mix(vec3(1.6,1.35,.95),vec3(.5,.62,.85),night)*(pow(glint,420.)*2.4+pow(glint,36.)*.1);
        // Two lines of foam wash in and out along the walls.
        float edge=d+wave.x*1.1+wave.y*.8;
        float wash=.34+.12*sin(time*.9+p.x*.35+p.y*.28);
        float foam=1.-smoothstep(.05,.16,edge)+.6*(1.-smoothstep(.02,.1,abs(edge-wash-.2)));
        col+=edgeLight(d)*(.03+.85*pow(swell,4.));
        col=mix(col,vec3(.93,1.,.97)*mix(vec3(1.),vec3(.2,.27,.42),night),clamp(foam,0.,1.)*.62);
      #endif
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    },
  })
  const renderReflection = lake.onBeforeRender
  const material = lake.material as T.ShaderMaterial
  const u = material.uniforms
  lake.onBeforeRender = function (...args) {
    if (u.mirrored.value) renderReflection.apply(lake, args)
  }
  detail.follow((level) => {
    material.defines.RICH = level ? 1 : 0
    material.needsUpdate = true
    if (level) u.ripples.value ??= ripples()
  })
  night.follow((dark) => (u.night.value = dark))
  season.follow((now) => (u.ice.value = now === 'winter' ? 1 : 0))
  lake.rotation.x = -Math.PI / 2
  lake.position.y = -0.62
  scene.add(lake)
  let clear = false
  /** Reflections are 0 when off, 1 when on and 2 for twice the resolution. */
  return (time: number, cam: T.Camera, reflections: number) => {
    const { x, y, z } = cam.position
    const near = z < -6 || Math.abs(x) > 24 || z > 32 || y > 7
    u.mirrored.value = reflections && near ? 1 : 0
    u.time.value = time
    if (clear === reflections > 1) return
    clear = reflections > 1
    lake.getRenderTarget().setSize(clear ? 1280 : 640, clear ? 768 : 384)
  }
}
