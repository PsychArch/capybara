import * as T from 'three'
import { Art } from '../art/art.ts'
import { painting } from '../art/kit.ts'
import { cream, gold, lamp, mint, pine, teal } from '../art/palette.ts'
import { cos, sin } from '../core/math.ts'
import { dinosaurHead, reefFish, snackBack } from './filmModels.ts'
import { type FilmId, films, type Snack, snacks } from './screenings.ts'

function seat(id: FilmId, kind: number) {
  const a = new Art(),
    group = new T.Group()
  group.name = id === 'candy' ? snacks[kind] : films[id].room + ' ' + kind
  const color = [teal, 0x7948a9, 0xc84f57, 0x924125][kind]
  a.block(pine, 0, -0.67, 0, 0.24, 0.64, 0.22)
  a.ell(color, 0, -0.52, -0.18, 0.64, 0.15, 0.63)
  for (const d of [-1, 1]) a.block(gold, 0.58 * d, -0.32, -0.12, 0.106, 0.106, 0.8)
  if (id === 'air') {
    a.block(pine, 0, 0, 0, 1.08, 1.12, 0.29)
    a.ell(0x295fa8, 0, 0.4, 0, 0.559, 0.33, 0.17, 20)
    a.block(cream, 0, 0.494, 0.157, 0.87, 0.34, 0.08)
    a.block(0x5588b6, 0, -0.14, 0.158, 0.83, 0.58, 0.073)
    a.block(pine, 0, 0.12, 0.205, 0.23, 0.09, 0.04)
    for (const d of [-1, 1]) a.ell(gold, d * 0.12, 0.49, 0.204, 0.18, 0.042, 0.02, 10, d * 0.32)
  }
  if (id === 'sea') {
    const fish = reefFish([0xf78236, 0xf36b97, 0x3ec3ca][kind])
    fish.scale.set(1, 1.58, 1)
    fish.position.x = 0.11
    group.add(fish)
  }
  if (id === 'candy') snackBack(a, kind)
  if (id === 'dino') dinosaurHead(a, kind)
  a.build(group, false)
  return group
}

function walls(id: FilmId) {
  const a = new Art(),
    wall = new T.Group()
  const color = { air: 0x41638d, sea: 0x006089, dino: 0x295545, candy: 0x8d2960 }[id]
  a.block(color, 0, 0, 0, 0.36, 2, 0.09)
  for (let i = -1; i <= 1; i++) {
    if (id === 'air') {
      a.ell(cream, 0, i * 0.64, 0.05, 0.14, 0.24, 0.05, 20)
      a.ell(0x8dddf8, 0, i * 0.64, 0.071, 0.118, 0.212, 0.05, 20)
      a.ell(0xffffff, 0, i * 0.64 - 0.103, 0.12, 0.082, 0.038, 0.015)
    } else if (id !== 'sea') {
      for (const d of [-1, 1])
        a.ell(id === 'candy' ? 0xff87ab : mint, d * 0.066, i * 0.64, 0.058, 0.056, 0.233, 0.032, 14, -d * 0.39)
    }
    for (const d of [-1, 1]) a.ell(lamp, 0, i * 0.64 + d * 0.28, 0.07, 0.032, 0.016, 0.017)
  }
  a.build(wall, false)
  const time = { value: 0 }
  if (id === 'sea') {
    const ripples = new T.Mesh(
      new T.PlaneGeometry(0.36, 2),
      new T.ShaderMaterial({
        uniforms: { time },
        vertexShader:
          'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 p;uniform float time;
      void main(){
        float x=p.x*4.+time;
        float y=p.y*45.+time*1.7;
        float wave=sin(y+2.*sin(x+y*.2))+cos(x-1.5*sin(y*.66-time));
        gl_FragColor=vec4(mix(vec3(.025,.22,.45),vec3(.41,1.,.96),exp(-3.*abs(wave))),1.);
      }`,
      }),
    )
    ripples.position.z = 0.059
    wall.add(ripples)
  }
  return { sides: [wall, wall.clone()], time }
}

function particles(id: FilmId) {
  const sea = id === 'sea',
    air = id === 'air'
  const material = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    opacity: sea ? 0.53 : air ? 0.46 : 0.92,
  })
  const mesh = new T.InstancedMesh(
    sea ? new T.TorusGeometry(1, 0.085, 4, 16) : new T.OctahedronGeometry(1),
    material,
    88,
  )
  mesh.frustumCulled = false
  for (let i = 0; i < mesh.count; i++)
    mesh.setColorAt(i, new T.Color(air ? 0xffffff : sea ? 0xbcffff : [0xffea78, 0xfb508c, 0x76ffbf][i % 3]))
  const p = new T.Object3D()
  return {
    mesh,
    update(t: number, aspect: number) {
      mesh.visible = air || sea || (id === 'candy' ? t > 35 : t > 28 && t < 35)
      if (!mesh.visible) return
      for (let i = 0; i < mesh.count; i++) {
        const v = (i * 0.6123 + t * (air ? 1.15 : 0.12 + 0.023 * (i % 6))) % 1
        const x = ((i * 0.3467) % 1) * 2 - 1
        if (air) {
          const angle = i * 2.4
          p.position.set(aspect * cos(angle) * (0.55 + v * 0.83), sin(angle) * (0.55 + v * 0.83), 3)
          p.rotation.z = Math.atan2(sin(angle), aspect * cos(angle))
          p.scale.set(0.092 * v, 0.004, 0.003)
        } else {
          const r = sea ? 0.012 + 0.006 * (i % 6) : 0.024
          p.position.set(aspect * x + 0.047 * sin(t + i), (sea ? 1 : -1) * (v * 2.2 - 1.1), 3)
          p.rotation.z = t * 3 + i
          p.scale.set(r, sea ? r : r * 0.41, 0.005)
        }
        p.updateMatrix()
        mesh.setMatrixAt(i, p.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}

// An independent camera keeps the cabin steady through cuts and tracking shots.
export function auditorium(id: FilmId) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  camera.position.z = 10
  const key = new T.DirectionalLight(0xffecde, 2.25)
  key.position.set(-3, 6, 4)
  const wall = walls(id),
    fx = particles(id),
    armrest = new T.Group()
  scene.add(key, new T.HemisphereLight(0xfff9e6, 0xffcbea, 1.72), ...wall.sides, armrest, fx.mesh)
  const drapes = [-1, 1].map((d) => {
    const a = new Art(),
      cloth = new T.Group()
    for (let i = 0; i < 19; i++) a.ell(i % 2 ? 0xa91442 : 0x831433, (d * (i + 0.5)) / 19, 0, 0, 0.048, 1.76, 0.055, 14)
    a.block(gold, d * 0.006, 0, 0.065, 0.012, 2, 0.025)
    a.build(cloth, false)
    scene.add(cloth)
    return cloth
  })
  const titles = [films[id].title, 'The End'].map((text) => {
    const map = painting(1280, 256, (c) => {
      c.textAlign = 'center'
      c.font = '700 125px Fredoka'
      c.fillStyle = '#601533'
      c.fillText(text, 640, 173, 1220)
      c.fillStyle = '#ffbe50'
      c.fillText(text, 640, 164, 1220)
      c.fillStyle = '#fff3cb'
      c.fillText(text, 640, 154, 1220)
    })
    const mesh = new T.Mesh(new T.PlaneGeometry(2.43, 0.486), new T.MeshBasicMaterial({ transparent: true, map }))
    mesh.position.set(0, 0.39, 0.3)
    scene.add(mesh)
    return mesh
  })
  // A carpeted central aisle and brass stair lights separate the moving rows.
  const floor = new T.Group()
  const trim = new Art()
  trim.block(0x211831, 0, -0.54, 0, 2, 1.08, 0.03)
  trim.block(0x97283e, 0, -0.54, 0.02, 0.15, 1.06, 0.02)
  for (const d of [-1, 1]) {
    trim.block(gold, d * 0.075, -0.54, 0.03, 0.006, 1.08, 0.02)
    for (let i = 0; i < 9; i++) trim.ell(lamp, d * 0.092, -0.07 - 0.12 * i, 0.04, 0.007, 0.008, 0.01)
  }
  trim.build(floor, false)
  scene.add(floor)
  const designs = Array.from({ length: id === 'candy' ? snacks.length : id === 'air' ? 1 : 3 }, (_, i) => seat(id, i))
  const rows = Array.from({ length: 3 }, (_, row) =>
    Array.from({ length: 8 }, (_, i) => {
      const chair = designs[(row + i) % designs.length].clone()
      scene.add(chair)
      return chair
    }),
  )
  scene.add(...designs)
  function update(t: number, aspect: number, opening: number, selected?: Snack) {
    camera.left = -aspect
    camera.right = aspect
    camera.updateProjectionMatrix()
    const preview = t < 0
    floor.visible = !preview
    floor.scale.x = aspect
    floor.position.set(0, -0.97 * opening, 0.42)
    const tilt = id === 'air' ? 0.09 * sin(t * 1.49) : id === 'sea' ? 0.115 * sin(t * 1.16) : 0
    const size = Math.min(0.25, 0.15 * aspect)
    drapes.forEach((cloth, i) => {
      cloth.scale.x = aspect
      cloth.visible = opening < 1
      cloth.position.x = (i ? 1 : -1) * aspect * opening
      const side = wall.sides[i]
      side.scale.x = Math.min(1, 0.46 * aspect) * (1 - 0.54 * opening)
      side.position.set((i ? 1 : -1) * (aspect - 0.18 * side.scale.x), 0, 0.6)
      titles[i].visible = !preview && opening < 0.24 && i === Number(t > films[id].duration / 2)
      titles[i].scale.setScalar(Math.min(1, aspect * 0.67))
      titles[i].material.opacity = 1 - opening * 4
    })
    wall.time.value = t
    rows.forEach((row, j) =>
      row.forEach((chair, i) => {
        const s = size * (0.76 + j * 0.12)
        chair.visible = !preview && (opening < 1 || j === 2)
        chair.scale.setScalar(s)
        chair.position.set(
          (i - 3.5 + Math.sign(i - 3.5) * 0.22) * aspect * (0.198 + j * 0.015),
          T.MathUtils.lerp(-0.135 - j * 0.32, j === 2 ? -1.002 : -1.25, opening),
          1 + j * 0.59,
        )
        chair.rotation.set(0.16 + tilt, 0.0, tilt)
      }),
    )
    designs.forEach((chair, i) => {
      chair.visible = preview || chair.name === selected
      if (!chair.visible) return
      chair.scale.setScalar(preview ? Math.min(0.4, aspect * 0.26) : size * 1.48)
      chair.position.set(preview ? (i - 1.5) * 0.42 * aspect : aspect * 0.71, preview ? 0 : -0.916, 3.8)
      chair.rotation.x = 0.19
    })
    armrest.scale.setScalar(Math.min(0.78, aspect * 0.55))
    armrest.position.set(-0.73 * aspect, -1.085, 4)
    armrest.rotation.set(0.34, 0.26, 0.08 + tilt)
    fx.update(t, aspect)
  }
  function render(renderer: T.WebGLRenderer) {
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(scene, camera)
    renderer.autoClear = true
  }
  return { scene, camera, armrest, rows, designs, update, render }
}
