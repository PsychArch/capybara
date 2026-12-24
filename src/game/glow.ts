import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

const vertexShader = `varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position,1.);}`

/** The light that spills from bulbs and the sun, blurred at a fraction of the screen's size. */
export function createGlow(renderer: T.WebGLRenderer) {
  const buffer = () => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false })
  const near = buffer(),
    nearDraft = buffer(),
    wide = buffer(),
    wideDraft = buffer()
  const source = { value: null as T.Texture | null },
    step = { value: new T.Vector2() }
  const pass = (fragmentShader: string) =>
    new FullScreenQuad(
      new T.ShaderMaterial({ uniforms: { source, step }, vertexShader, fragmentShader, depthTest: false, depthWrite: false }),
    )
  // Keep only what is brighter than white paper in the sun.
  const pick = pass(`varying vec2 tex; uniform sampler2D source; uniform vec2 step;
    vec3 bright(vec2 uv){
      vec3 c=min(texture2D(source,uv).rgb,vec3(5.));
      float top=max(c.r,max(c.g,c.b));
      return c*smoothstep(1.25,2.2,top);
    }
    void main(){
      gl_FragColor=vec4(.25*(bright(tex+step)+bright(tex-step)+bright(tex+vec2(step.x,-step.y))+bright(tex+vec2(-step.x,step.y))),1.);
    }`)
  const blur = pass(`varying vec2 tex; uniform sampler2D source; uniform vec2 step;
    void main(){
      vec3 c=texture2D(source,tex).rgb*.227;
      c+=(texture2D(source,tex+step*1.385).rgb+texture2D(source,tex-step*1.385).rgb)*.3162;
      c+=(texture2D(source,tex+step*3.231).rgb+texture2D(source,tex-step*3.231).rgb)*.0703;
      gl_FragColor=vec4(c,1.);
    }`)
  function draw(quad: FullScreenQuad, from: T.Texture, to: T.WebGLRenderTarget, x: number, y: number) {
    source.value = from
    step.value.set(x, y)
    renderer.setRenderTarget(to)
    quad.render(renderer)
  }
  return {
    near,
    wide,
    setSize(width: number, height: number) {
      for (const [target, share] of [
        [near, 4],
        [nearDraft, 4],
        [wide, 12],
        [wideDraft, 12],
      ] as const)
        target.setSize(Math.ceil(width / share), Math.ceil(height / share))
    },
    render(scene: T.Texture) {
      const x = 1 / near.width,
        y = 1 / near.height
      draw(pick, scene, near, x / 4, y / 4)
      draw(blur, near.texture, nearDraft, x, 0)
      draw(blur, nearDraft.texture, near, 0, y)
      draw(blur, near.texture, wideDraft, 1 / wide.width, 0)
      draw(blur, wideDraft.texture, wide, 0, 1 / wide.height)
    },
  }
}
