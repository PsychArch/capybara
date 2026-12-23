import * as T from 'three'
import { landing, slide, supports } from '../../lagoon/lagoon.ts'
import { clamp, offset } from '../../world/layout.ts'
import { smooth } from '../stations.ts'
import { Art, capy, citrus, cream, teal, pine, gold, leaf, lamp, mint, pi, tau, sin, cos } from '../../art/art.ts'
import { typeLabel } from '../../art/lettering.ts'

const liftTime = 5,
  rideTime = 12,
  flight = 1
const liftHeight = (time: number) => 12.8 * smooth((time - 0.8) / 3.7) * (1 - smooth((time - liftTime) / 4))
export const slideDuration = liftTime + rideTime + flight
const route = new T.CatmullRomCurve3(
  [
    [slide.x, 14, slide.z - 3],
    [69, 13.5, -2],
    [67, 12, -8],
    [61, 11.6, -12],
    [52, 10.6, -11],
    [47, 9.8, -5],
    [51, 8, 0],
    [58, 7.4, -3],
    [64, 6.2, -7],
    [68, 5.3, -2],
    [65, 4.4, 2],
    [60, 3.8, 2],
  ].map((p) => new T.Vector3(...p)),
)
route.arcLengthDivisions = 1200
const up = new T.Vector3(0, 1, 0)
const mouth = route.getPointAt(1)
const finish = new T.Vector3(landing.x, -0.72, landing.z)
function frame(s: number) {
  const center = route.getPointAt(s)
  const forward = route.getTangentAt(s)
  const right = up.clone().cross(forward).normalize()
  const bend = route
    .getTangentAt(clamp(s + 0.028))
    .sub(route.getTangentAt(clamp(s - 0.028)))
    .dot(right)
  right.applyAxisAngle(forward, clamp(-bend * 0.62, -0.55, 0.55) * Math.sin(pi * s))
  const normal = forward.clone().cross(right)
  return { center, right, normal, forward }
}
export function slidePose(time: number) {
  const f = clamp((time - liftTime) / rideTime)
  const s = 0.48 * f + 0.52 * f * f
  const { center, normal, right, forward } = frame(s)
  const position = center.addScaledVector(normal, -1.08)
  const rotation = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right, normal, forward))
  if (time < liftTime) {
    position.set(slide.x, 0.12 + liftHeight(time), slide.z - 3 * smooth((time - 4.16) / 0.84))
  } else if (time >= liftTime + rideTime) {
    const a = clamp((time - liftTime - rideTime) / flight)
    position.lerp(finish, a)
    position.y += 3.1 * a * (1 - a)
  }
  return { position, rotation }
}

// Use the same banked frame as the rider. The longitudinal coordinate is
// measured in meters so the citrus panes stay round even through the bends.
function flume() {
  const count = 300,
    sides = 32
  const geo = new T.PlaneGeometry(1, 1, sides, count)
  const points = geo.attributes.position
  for (let j = 0; j <= count; j++) {
    const { center, right, normal } = frame(j / count)
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides - 0.5) * tau
      const p = center
        .clone()
        .addScaledVector(right, 1.45 * sin(a))
        .addScaledVector(normal, -1.45 * cos(a))
      points.setXYZ(j * (sides + 1) + i, p.x, p.y, p.z)
    }
  }
  geo.computeVertexNormals()
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { clock: { value: 0 }, lengthM: { value: route.getLength() }, cutaway: { value: 0 } },
    vertexShader: `
      varying vec2 st;
      varying vec3 norm,eye;
      void main(){
        st=uv;
        norm=normalMatrix*normal;
        vec4 view=modelViewMatrix*vec4(position,1.);
        eye=-view.xyz;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: `
      varying vec2 st;
      varying vec3 norm,eye;
      uniform float clock,lengthM,cutaway;
      void main(){
        vec3 n=-normalize(norm),v=normalize(eye);
        float s=(1.-st.y)*lengthM, a=st.x-.5;
        bool inside=dot(v,n)<0.;
        if(cutaway>.5 && !inside && length(eye)<9.) discard;
        float panel=floor(s/4.);
        float edge=abs(fract(s/4.)-.5);
        vec3 teal=vec3(.018,.58,.56), orange=vec3(1.,.235,.018), cream=vec3(1.,.92,.62);
        vec3 color=mix(teal,orange,step(2.,mod(panel,5.)));
        float light=.58+.38*n.y;
        if(inside){
          color=mix(vec3(.013,.052,.16),vec3(.015,.27,.38),.5+.5*cos(a*19.));
          light=.85;
        }
        color*=light;
        color+=.18*pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.6,.8,.4)))),12.);
        if(edge>.475) color=cream*light;
        if(edge>.49) color=teal*.38;
        vec2 p=vec2((fract(s/4.)-.5)*4.,(abs(a)-.296)*9.11);
        float r=length(p);
        vec3 citrus=mix(orange,vec3(.53,1.,.03),mod(panel,2.));
        if(r<.91){
          color=citrus;
          if(r<.79 && (r>.7 || r<.12 || abs(sin(atan(p.y,p.x)*5.))*r<.07)) color=cream;
          color*=inside?2.3:1.;
        }
        if(inside){
          color+=citrus*(.16+.08*sin(clock*3.-s*2.))/(.3+r*r);
          // Small illuminated blossoms along the sides of the stream.
          p=vec2(mod(s+.75,2.)-1.,(abs(a)-.155)*9.);
          if(length(p)<.125+.037*cos(5.*atan(p.y,p.x))) color=length(p)<.05?cream:vec3(1.5,.22,.46);
          if(abs(a)<.094+.004*sin(s*4.-clock*9.)){
            float ripple=sin(9.*s-clock*24.+sin(a*90.))+sin(a*142.+s*2.-clock*6.);
            color=mix(vec3(.01,.34,.55),vec3(.32,1.,1.2),smoothstep(.5,2.,ripple));
            color+=citrus*.28*(1.-edge*2.);
            if(abs(a)>.085) color+=.44;
          }
        }
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.castShadow = true
  return mesh
}

export function createGlowGrove(scene: T.Scene) {
  const b = new Art(),
    mount = new T.Object3D(),
    lift = new T.Group(),
    tube = flume()
  scene.add(mount, lift, tube)
  lift.position.set(slide.x, 0, slide.z)
  b.disc(teal, -0.02, 1.52, 0.28)
  b.rim(gold, 0.11, 1.47, 0.05)
  for (const side of [-1, 1]) {
    b.rod(cream, [side * 1.32, 0, -0.85], [side * 1.32, 1.1, -0.85], 0.06)
    b.rod(cream, [side * 1.32, 0, 0.85], [side * 1.32, 1.1, 0.85], 0.06)
    b.rod(gold, [side * 1.32, 1.1, -0.85], [side * 1.32, 1.1, 0.85], 0.08)
  }
  b.build(lift)
  b.frame(slide.x, 0, slide.z, 0, () => {
    for (const x of [-1.65, 1.65])
      for (const z of [-1.55, 1.55]) {
        b.rod(pine, [x, 0, z], [x, 15.8, z], 0.18, 12)
        for (let i = 0; i <= 10; i++) b.rod(i % 2 ? mint : gold, [x, i * 1.5, z], [x, i * 1.5 + 0.32, z], 0.21)
      }
    b.block(teal, 0, 12.65, -2.55, 3.4, 0.32, 2)
    b.disc(teal, 15.9, 2.88, 0.44)
    b.rim(gold, 15.9, 2.86, 0.1)
    for (let i = 0; i < 24; i++)
      b.frame(0, 16, 0, (i * tau) / 24, () => {
        b.ell(i % 2 ? leaf : 0x239663, 0, 0.28, 1.56, 0.46, 0.24, 1.68)
        b.ell(lamp, 0, -0.37, 2.69, 0.09, 0.09, 0.09)
      })
    b.frame(0, 17.4, 0, -pi * 0.58, () => capy(b, 0xd68a49, true), 2.65)
    b.frame(0, 18.73, 0, 0, () => citrus(b), 1.4)
    b.block(pine, 0, 3.54, -1.72, 4.66, 1.04, 0.23)
    b.block(gold, 0, 3.54, -1.72, 4.76, 1.14, 0.16)
  })
  const sign = new T.Mesh(new T.PlaneGeometry(4.52, 0.74), typeLabel(slide.name))
  sign.position.set(slide.x, 3.54, slide.z - 1.85)
  sign.rotation.y = pi
  scene.add(sign)
  for (const s of [0, 0.14, 0.29, 0.44, 0.59, 0.73, 0.87, 1]) {
    const { center, forward } = frame(s)
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), forward)
    b.add(new T.TorusGeometry(1.48, 0.092, 8, 36), gold, center.x, center.y, center.z, 1, 1, 1, q)
  }
  for (const { x, z, spans } of supports) {
    const top = frame(spans[0]).center.y - 1.8
    b.rod(pine, [x, 0, z], [x, top, z], 0.22, 12)
    for (const s of spans) {
      const c = frame(s).center
      b.rod(teal, [x, c.y - 2.7, z], [c.x, c.y - 1.52, c.z], 0.19, 10)
    }
    b.rod(gold, [x, 0.14, z], [x, 0.42, z], 0.31)
  }
  b.build(scene)
  const spans = route.getSpacedPoints(110)
  let time = -1
  const entry = offset(slide, 0, slide.reach)
  return {
    data: slide,
    entry,
    mount,
    get phase(): 'running' | 'boarding' | 'riding' {
      return time < 0 ? 'running' : time < 0.8 ? 'boarding' : 'riding'
    },
    get boarding() {
      return smooth(time / 0.8)
    },
    get progress() {
      return clamp(time / slideDuration)
    },
    get tunnel() {
      return time >= liftTime && time < slideDuration - flight
    },
    arrive() {
      time = 0
      mount.position.set(slide.x, 0.12, slide.z)
    },
    reset() {
      time = -1
      tube.material.uniforms.cutaway.value = 0
    },
    update(t: number, dt: number) {
      tube.material.uniforms.clock.value = t
      if (time >= 0) {
        time += dt
        const pose = slidePose(time)
        mount.position.copy(pose.position)
        mount.quaternion.copy(pose.rotation)
        if (time >= slideDuration) time = -1
      }
      lift.position.y = liftHeight(time)
    },
    // Sweep the third-person camera below the low end of the flume.
    clearance(p: T.Vector3, h: number, yaw: number, pitch: number, d: number) {
      const x = sin(yaw) * cos(pitch),
        z = cos(yaw) * cos(pitch),
        y = sin(pitch) + 0.059
      for (const c of spans) {
        const dx = c.x - p.x,
          dy = c.y - h,
          dz = c.z - p.z
        const along = dx * x + dy * y + dz * z
        const det = along * along - (x * x + y * y + z * z) * (dx * dx + dy * dy + dz * dz - 1.74 ** 2)
        if (along > 0 && det > 0) d = Math.min(d, (along - Math.sqrt(det)) / (x * x + y * y + z * z))
      }
      return d
    },
    camera(cam: T.PerspectiveCamera, first: boolean, yaw: number, pitch: number, zoom: number) {
      const p = mount.position
      const target = p.clone()
      tube.material.uniforms.cutaway.value = +(!first && this.tunnel)
      if (first) {
        cam.up.copy(up).applyQuaternion(mount.quaternion)
        cam.position.copy(p).addScaledVector(cam.up, time < 4.6 ? 1.29 : 0.96)
        target
          .set(sin(yaw), -Math.tan(pitch + 0.08), cos(yaw))
          .applyQuaternion(mount.quaternion)
          .add(cam.position)
      } else {
        cam.up.copy(up)
        const a = yaw + 1.71 + smooth((time - 4) / 1.7) * (tau - 3.66)
        cam.position
          .set(sin(a) * 5, 2.2 + pitch * 5, cos(a) * 5)
          .multiplyScalar(zoom)
          .add(p)
        target.y += 0.66
      }
      cam.lookAt(target)
    },
  }
}
export const waterfall = { x: mouth.x, z: mouth.z, height: mouth.y }
export type GlowGrove = ReturnType<typeof createGlowGrove>
