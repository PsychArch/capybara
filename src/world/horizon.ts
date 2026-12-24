import * as T from 'three'
import { night, season } from '../art/climate.ts'
import { Batch, paint } from '../art/materials.ts'
import { detail } from '../art/quality.ts'
import { surfaced } from '../art/surface.ts'
import { createLake } from './lake.ts'
import { mountains } from './mountains.ts'

/** Where the sun stands in the sky. */
const sun = new T.Vector3(-0.72, 0.57, -0.42)

export function horizon(renderer: T.WebGLRenderer, scene: T.Scene) {
  mountains(scene)
  const wind = { value: 0 },
    dark = { value: 0 },
    overcast = { value: 0 }
  night.follow((now) => (dark.value = now))
  season.follow((now) => (overcast.value = now === 'winter' ? 1 : 0))
  const sky = new T.Mesh(
    new T.SphereGeometry(214, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { time: wind, night: dark, overcast },
      vertexShader: `
    varying vec3 v;
    void main(){
      v=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec3 v;
    uniform float time,night,overcast;
    float hash(vec2 p){
      vec3 x=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      x+=dot(x,x.yzx+33.33);
      return fract((x.x+x.y)*x.z);
    }
    float noise(vec2 p){
      vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
    }
    float clouds(vec2 p){
      float d=0.; float k=.57;
      for(int i=0;i<5;i++){
        d+=noise(p)*k;p=mat2(1.5,-1.4,1.4,1.5)*p;k*=.49;
      }
      return d;
    }
    // One star in some of the cells of a grid around the sky.
    float stars(vec3 n){
      vec3 p=n*46.,cell=floor(p);
      float pick=hash(cell.xy+cell.z*17.3);
      vec3 at=cell+.3+.4*vec3(hash(cell.yz+3.),hash(cell.zx+7.),hash(cell.xy+11.));
      float twinkle=.75+.25*sin(time*(1.+pick*2.)+pick*90.);
      return step(.8,pick)*smoothstep(.16,.02,length(p-at))*(.35+pick*.5)*twinkle;
    }
    void main(){
      vec3 n=normalize(v);
      float y=max(.0,n.y);
      vec3 color=mix(vec3(.93,.92,.77),vec3(.21,.68,.96),smoothstep(-.075,.24,y));
      color=mix(color,vec3(.032,.31,.77),smoothstep(.12,.85,y));
      if(overcast>0.) color=mix(color,vec3(.72,.83,.93),.5*overcast);
      if(night>0.){
        vec3 dusk=mix(vec3(.13,.14,.33),vec3(.022,.035,.13),smoothstep(-.05,.5,y));
        color=mix(color,dusk+stars(n)*smoothstep(.02,.2,y),night);
      }
      vec2 uv=n.xz*1.65/(.045+y)+vec2(time*.007,3.28);
      float cloud=clouds(uv);
      float fog=smoothstep(.03,.2,y);
      // Compare with a sample nearer the sun, so that clouds have bright rims and soft undersides.
      float edge=clamp((clouds(uv+vec2(.21,.12))-cloud)*2.6+smoothstep(.6,.86,cloud)*.62,0.,1.);
      vec3 cloudColor=mix(vec3(1.3,1.2,1.08),vec3(.7,.83,.96),edge*.9)*mix(vec3(1.),vec3(.075,.09,.2),night);
      color=mix(color,cloudColor,smoothstep(.545-.09*overcast,.7-.06*overcast,cloud)*mix(.95,.72,night)*fog);
      // High, thin streaks behind them.
      float streak=noise(uv*vec2(.7,3.1)+7.)*noise(uv*vec2(2.3,9.)+3.);
      color=mix(color,vec3(1.05),smoothstep(.3,.75,streak)*.28*fog*(1.-night));
      float sun=max(0.,dot(n,normalize(vec3(${sun.toArray()}))));
      vec3 daylight=vec3(1.4,1.,.65)*(.18*pow(sun,5.)+.36*pow(sun,65.)+3.*pow(sun,1450.));
      if(night>0.){
        // The moon takes the sun's place, so that the lake glints below it.
        float disc=smoothstep(.99885,.99905,sun);
        float seas=noise(n.xy*62.+4.)*.6+noise(n.zy*120.)*.4;
        vec3 moon=vec3(.12,.17,.36)*(.3*pow(sun,8.)+.8*pow(sun,240.));
        color=mix(color,vec3(1.5,1.44,1.22)*(.72+.4*seas),disc*night);
        daylight=mix(daylight,moon,night);
      }
      color+=daylight;
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = 4
  scene.add(sky)
  const b = new Batch()
  const balloons: T.Group[] = []
  for (const [x, y, z, r] of [
    [-33, 23, -46, 4.2],
    [38, 19, -41, 3.4],
    [54, 23, 24, 4],
    [-34, 28, 57, 5],
  ]) {
    const balloon = new T.Group()
    const t = paint(512, (c) => {
      for (let i = 0; i < 16; i++) {
        c.fillStyle = i % 2 ? '#fff2c3' : x < 0 ? '#ff6647' : '#28b8bc'
        c.fillRect(i * 32, 0, 32, 512)
      }
      for (const k of [112, 350]) {
        c.fillStyle = '#ffc645'
        c.fillRect(0, k, 512, 22)
      }
    })
    const envelope = new T.Mesh(new T.SphereGeometry(1, 40, 32), surfaced(new T.MeshStandardMaterial({ map: t, roughness: 0.8 }), 'cloth', 0.35))
    const p = envelope.geometry.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        a = 1 + Math.min(y, 0) * 0.42
      p.setXYZ(i, p.getX(i) * a, y * 1.26, p.getZ(i) * a)
    }
    envelope.geometry.computeVertexNormals()
    balloon.add(envelope)
    b.add('cube', 0x985531, 0, -1.58, 0, 0.44, 0.32, 0.44)
    for (let k = 0; k < 4; k++)
      b.rod(
        0x5b3628,
        0.014,
        [((k % 2) - 0.5) * 0.4, -1.5, (Math.floor(k / 2) - 0.5) * 0.4],
        [((k % 2) - 0.5) * 0.81, -0.9, (Math.floor(k / 2) - 0.5) * 0.81],
      )
    b.build(balloon, false)
    balloon.position.set(x, y, z)
    balloon.scale.setScalar(r)
    scene.add(balloon)
    balloons.push(balloon)
    balloon.userData.y = y
  }
  const moveWater = createLake(scene, sun)
  lightFrom(renderer, scene, sky)
  return (t: number, cam: T.Camera, reflections: number) => {
    sky.position.copy(cam.position)
    wind.value = t
    moveWater(t, cam, reflections)
    balloons.forEach((balloon, i) => {
      balloon.position.y = balloon.userData.y + Math.sin(t * 0.27 + i) * 0.56
      balloon.rotation.z = 0.06 * Math.cos(t * 0.18 + i)
    })
  }
}

/** Light everything with the colors of the sky, so that brass and enamel shine. */
function lightFrom(renderer: T.WebGLRenderer, scene: T.Scene, sky: T.Mesh) {
  const lights: (T.Texture | undefined)[] = []
  function capture() {
    const surroundings = new T.Scene()
    const ground = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshBasicMaterial({ color: 0xc9b08c }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -6
    surroundings.add(sky.clone(), ground)
    const generator = new T.PMREMGenerator(renderer)
    const { texture } = generator.fromScene(surroundings, 0.03, 0.1, 300)
    generator.dispose()
    return texture
  }
  scene.environmentIntensity = 0.27
  let shown = -1
  /** Capture the sky once by day and once at night, when each is first needed. */
  function update() {
    const now = !detail.level ? -1 : night.level > 0.5 ? 1 : 0
    if (now === shown) return
    shown = now
    scene.environment = now < 0 ? null : (lights[now] ??= capture())
  }
  detail.follow(update)
  night.follow(update)
}
