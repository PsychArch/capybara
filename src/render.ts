import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

export function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, powerPreference: 'high-performance', antialias: true })
  if (!gl)
    throw Error(
      'This park needs WebGL 2. Turn on hardware acceleration in your browser or open it on a desktop with 3D graphics enabled.',
    )
  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false })
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.info.autoReset = false
  const scene = new T.Scene()
  scene.background = new T.Color(0x8cd9f4)
  scene.fog = new T.FogExp2(0xd9f3ff, 0.0073)
  const cam = new T.PerspectiveCamera(64, 1, 0.08, 310)
  const sun = new T.DirectionalLight(0xffe4c4, 2.34)
  sun.position.set(-32, 54, 24)
  sun.target.position.set(0, 0, 3)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { top: 70, bottom: -43, left: -46, right: 70, near: 1, far: 146 })
  sun.shadow.bias = -0.00036
  sun.shadow.normalBias = 0.022
  sun.shadow.radius = 2
  const rim = new T.DirectionalLight(0xffedb4, 1.28)
  rim.position.set(-5, 7, -18)
  const hemi = new T.HemisphereLight(0xe5f6ff, 0xffe1cf, 1.87)
  scene.add(sun, sun.target, hemi, rim)
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const target = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  // One depth-aware pass for short contact shadows, light bleed and edge falloff.
  const uniforms = {
    colorMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    limits: { value: new T.Vector2(cam.near, cam.far) },
  }
  const filter = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position,1.);}`,
      fragmentShader: `
    varying vec2 tex;
    uniform sampler2D colorMap,depthMap;
    uniform vec2 pixel,limits;
    float depth(vec2 uv){
      float z=texture2D(depthMap,uv).r;
      return limits.x*limits.y/(limits.y+z*(limits.x-limits.y));
    }
    void main(){
      vec3 color=texture2D(colorMap,tex).rgb;
      vec3 glow=vec3(0.);
      float occlusion=0.;
      float distanceZ=depth(tex);
      vec2 d=vec2(.866,.5);
      for(int i=0;i<8;i++){
        float r=float(i)+1.;
        vec2 delta=pixel*d*(.9+r)*clamp(9./distanceZ,.55,2.5);
        float z1=distanceZ-depth(tex+delta);
        float z2=distanceZ-depth(tex-delta);
        float curvature=max(0.,z1+z2);
        occlusion+=smoothstep(.008,.08,curvature)*(1.-smoothstep(.13,.78,max(abs(z1),abs(z2))));
        vec3 sampleCol=texture2D(colorMap,tex+pixel*d*r*1.7).rgb;
        glow+=max(sampleCol-vec3(.94),vec3(0.));
        d=mat2(-.737,.676,-.676,-.737)*d;
      }
      color*=1.-.042*occlusion;
      color+=.015*glow;
      color*=1.035-.27*dot(tex-.5,tex-.5);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
      depthTest: false,
      depthWrite: false,
    }),
  )
  let quality = 1
  function resize() {
    const dpr = Math.min([1, 1.45, 2][quality], window.devicePixelRatio)
    const w = innerWidth,
      h = innerHeight
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    target.setSize(Math.floor(w * dpr), Math.floor(h * dpr))
    uniforms.pixel.value.set(1 / target.width, 1 / target.height)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
  }
  function configure(q: number) {
    quality = q
    if (sun.shadow.map) {
      sun.shadow.map.dispose()
      sun.shadow.map = null
    }
    sun.shadow.mapSize.setScalar([1024, 2048, 4096][quality])
    sun.shadow.radius = [1.3, 1.8, 2.85][quality]
    target.samples = quality === 0 ? 0 : quality === 1 ? 2 : 4
    target.dispose()
    resize()
  }
  addEventListener('resize', resize)
  return {
    scene,
    cam,
    configure,
    renderer,
    render() {
      renderer.info.reset()
      renderer.setRenderTarget(quality !== 0 ? target : null)
      renderer.render(scene, cam)
      if (quality !== 0) {
        renderer.setRenderTarget(null)
        filter.render(renderer)
      }
    },
  }
}
