import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { Batch, paint } from '../art/materials.ts'
import { mountains } from './mountains.ts'

export function horizon(scene: T.Scene) {
  mountains(scene)
  const wind = { value: 0 }
  const sky = new T.Mesh(
    new T.SphereGeometry(214, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { time: wind },
      vertexShader: `
    varying vec3 v;
    void main(){
      v=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec3 v;
    uniform float time;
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
    void main(){
      vec3 n=normalize(v);
      float y=max(.0,n.y);
      vec3 color=mix(vec3(.93,.92,.77),vec3(.21,.68,.96),smoothstep(-.075,.24,y));
      color=mix(color,vec3(.032,.31,.77),smoothstep(.12,.85,y));
      vec2 uv=n.xz*1.65/(.045+y)+vec2(time*.007,3.28);
      float cloud=clouds(uv);
      float fog=smoothstep(.03,.2,y);
      float edge=smoothstep(.55,.77,clouds(uv+vec2(.15,-.04)));
      vec3 cloudColor=mix(vec3(1.36,1.20,1.04),vec3(.72,.84,.95),edge*.88);
      color=mix(color,cloudColor,smoothstep(.567,.671,cloud)*fog);
      float sun=max(0.,dot(n,normalize(vec3(-.72,.57,-.42))));
      color+=vec3(1.4,1.,.65)*(.18*pow(sun,5.)+.36*pow(sun,65.)+3.*pow(sun,1450.));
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
    const envelope = new T.Mesh(new T.SphereGeometry(1, 40, 32), new T.MeshStandardMaterial({ map: t }))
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
        time: wind,
        reflect: { value: 0 },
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
    uniform float time,reflect;
    uniform sampler2D tDiffuse;
    void main(){
      vec2 uv=v.xz;
      float a=sin(uv.x*4.+sin(uv.y*14.+time)*.65+time*1.4)*sin(uv.y*9.+time*.8);
      float k=sin(uv.y*22.-time*2.1+sin(uv.x*8.+time)*2.);
      vec3 col=mix(vec3(.02,.51,.54),vec3(.27,.71,.8),.54+.14*a+.09*k);
      if(reflect>.5) {
        vec3 r=texture2D(tDiffuse,ref.xy/ref.w+vec2(a,k)*.007).rgb;
        col=mix(col,r,.55);
      }
      col+=smoothstep(.85,1.,a*k)*.75;
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    },
  })
  const renderReflection = lake.onBeforeRender
  const u = (lake.material as T.ShaderMaterial).uniforms
  lake.onBeforeRender = function (...args) {
    if (u.reflect.value) renderReflection.apply(lake, args)
  }
  lake.rotation.x = -Math.PI / 2
  lake.position.y = -0.62
  scene.add(lake)
  return (t: number, cam: T.Camera, reflect: boolean) => {
    sky.position.copy(cam.position)
    u.reflect.value =
      reflect && (cam.position.z < -6 || Math.abs(cam.position.x) > 24 || cam.position.z > 32 || cam.position.y > 7)
        ? 1
        : 0
    wind.value = t
    u.time.value = t
    balloons.forEach((balloon, i) => {
      balloon.position.y = balloon.userData.y + Math.sin(t * 0.27 + i) * 0.56
      balloon.rotation.z = 0.06 * Math.cos(t * 0.18 + i)
    })
  }
}
