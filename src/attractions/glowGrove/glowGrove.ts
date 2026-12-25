import * as T from 'three'
import { Art } from '../../art/art.ts'
import { frozen, night, season } from '../../art/climate.ts'
import { typeLabel } from '../../art/lettering.ts'
import { capy, citrus } from '../../art/motifs.ts'
import { cream, gold, lamp, leaf, mint, pine, strip, teal } from '../../art/palette.ts'
import { clamp, cos, pi, sin, smooth, tau } from '../../core/math.ts'
import { island, landing, supports } from '../../lagoon/geography.ts'
import {
  type Attraction,
  type RidePhase,
  type Rider,
  type RideView,
  standardPrompts,
  type Tick,
} from '../attraction.ts'
import { entrance, slide } from '../places.ts'
import { clearance, finish, flight, frame, liftHeight, liftTime, route, slideDuration, slidePose, up } from './route.ts'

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
    uniforms: {
      clock: { value: 0 },
      lengthM: { value: route.getLength() },
      cutaway: { value: 0 },
      ice: { value: 0 },
      night: { value: 0 },
    },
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
      uniform float clock,lengthM,cutaway,ice,night;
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
          // The windows glow less at night, when eyes are used to the dark.
          color*=inside?mix(2.3,1.35,night):1.;
        }
        if(inside){
          color+=citrus*(.16+.08*sin(clock*3.-s*2.))/(.3+r*r);
          // Small illuminated blossoms along the sides of the stream.
          p=vec2(mod(s+.75,2.)-1.,(abs(a)-.155)*9.);
          if(length(p)<.125+.037*cos(5.*atan(p.y,p.x))) color=length(p)<.05?cream:vec3(1.5,.22,.46);
          if(ice>.5){
            // The stream has frozen into a smooth run, with snow along both sides.
            if(abs(a)<.094+.006*sin(s*2.3)){
              float cloudy=.5+.5*sin(s*1.7+sin(a*40.+s*.6)*2.);
              color=mix(vec3(.3,.62,.82),vec3(.72,.92,1.05),cloudy);
              color+=.3*(1.-smoothstep(.0,.05,abs(sin(a*46.+sin(s*.9)*1.4))));
              color+=citrus*.16*(1.-edge*2.);
              if(abs(a)>.08) color=vec3(.95,1.,1.08);
            }
          } else if(abs(a)<.094+.004*sin(s*4.-clock*9.)){
            float ripple=sin(9.*s-clock*24.+sin(a*90.))+sin(a*142.+s*2.-clock*6.);
            color=mix(vec3(.01,.34,.55),vec3(.32,1.,1.2),smoothstep(.5,2.,ripple));
            color+=citrus*.28*(1.-edge*2.);
            if(abs(a)>.085) color+=.44;
          }
        }
        // Snow rests along the top of the tunnel.
        if(ice>.5 && !inside){
          float cap=abs(a)+.012*sin(s*1.9)+.008*sin(s*5.3+a*30.);
          color=mix(color,vec3(.8,.87,.96)*(.62+.4*n.y),smoothstep(.365,.385,cap));
        }
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.castShadow = true
  night.follow((dark) => (material.uniforms.night.value = dark))
  season.follow((now) => (material.uniforms.ice.value = now === 'winter' ? 1 : 0))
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
  b.rim(strip, 0.125, 1.36, 0.022)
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
        b.rod(strip, [x * 1.13, 0.4, z * 1.13], [x * 1.13, 15.6, z * 1.13], 0.022, 5)
        for (let i = 0; i <= 10; i++) b.rod(i % 2 ? mint : gold, [x, i * 1.5, z], [x, i * 1.5 + 0.32, z], 0.21)
      }
    b.block(teal, 0, 12.65, -2.55, 3.4, 0.32, 2)
    b.disc(teal, 15.9, 2.88, 0.44)
    b.rim(gold, 15.9, 2.86, 0.1)
    b.rim(strip, 15.68, 2.8, 0.035)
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
  let time = -1
  const entry = entrance(slide)
  const phase = (): RidePhase => (time < 0 ? 'running' : time < 0.8 ? 'boarding' : 'riding')
  const boarding = () => smooth(time / 0.8)
  const inTunnel = () => time >= liftTime && time < slideDuration - flight
  return {
    place: slide,
    entry,
    mount,
    tilts: true,
    landing: {
      ...landing,
      y: finish.y,
      splash: { yaw: pi / 2 + 0.65, pitch: 0.19, facing: -pi / 2 },
    },
    get phase() {
      return phase()
    },
    get boarding() {
      return boarding()
    },
    get enclosed() {
      return inTunnel()
    },
    ...standardPrompts({ place: slide, entry, phase }),
    clearView: (p: T.Vector3, height: number, yaw: number, pitch: number, d: number) =>
      p.x > island.left ? clearance(p, height, yaw, pitch, d) : d,
    arrive() {
      time = 0
      mount.position.set(slide.x, 0.12, slide.z)
    },
    reset() {
      time = -1
      tube.material.uniforms.cutaway.value = 0
    },
    update({ t, dt }: Tick) {
      tube.material.uniforms.clock.value = t
      if (time >= 0) {
        time += dt
        const pose = slidePose(time)
        mount.position.copy(pose.position)
        // The ride ends on top of the ice in winter.
        if (frozen()) mount.position.y = Math.max(0, mount.position.y)
        mount.quaternion.copy(pose.rotation)
        if (time >= slideDuration) time = -1
      }
      lift.position.y = liftHeight(time)
    },
    carry(rider: Rider) {
      rider.position.lerpVectors(rider.start, rider.seat, boarding())
      rider.facing = slide.yaw + pi
      rider.rotation.copy(mount.quaternion)
      if (phase() === 'boarding') return 'walk'
      const progress = clamp(time / slideDuration)
      return progress < 0.25 ? 'idle' : progress > 0.92 ? 'joy' : 'sit'
    },
    view({ camera: cam, first, yaw, pitch, zoom }: RideView) {
      const p = mount.position
      const target = p.clone()
      tube.material.uniforms.cutaway.value = +(!first && inTunnel())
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
  } satisfies Attraction
}
