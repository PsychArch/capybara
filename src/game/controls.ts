import { clamp } from '../core/math.ts'
import type { createStick } from '../ui/touch.ts'
import type { Orbit } from './orbit.ts'

/** Turn the held keys, the on-screen stick and drags into movement and camera angles. */
export function createControls(
  canvas: HTMLCanvasElement,
  stick: ReturnType<typeof createStick>,
  options: {
    /** The camera angles to change, or nothing while the view is fixed. */
    orbit: () => Orbit | undefined
    /** Whether a new drag or tap counts. */
    ready: () => boolean
    pressed: () => void
    /** The view was dragged, pinched or scrolled. */
    looked: () => void
    tapped: () => void
  },
) {
  const keys = new Set<string>()
  const pointers = new Map<number, { x: number; y: number }>()
  /** Pixels moved since the press, to tell a tap from a drag. */
  let travel = 0

  function release() {
    keys.clear()
    pointers.clear()
    stick.reset()
  }
  function spread() {
    const [a, b] = pointers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  function drag(e: PointerEvent, from: { x: number; y: number }) {
    const orbit = options.orbit()
    const dx = e.clientX - from.x,
      dy = e.clientY - from.y
    const before = pointers.size > 1 ? spread() : 0
    from.x = e.clientX
    from.y = e.clientY
    if (before) {
      orbit?.pinch(before / spread())
      return
    }
    travel += Math.abs(dx) + Math.abs(dy)
    const speed = e.pointerType === 'mouse' ? 1 : 1.5
    orbit?.drag(dx * speed, dy * speed)
  }

  canvas.onpointerdown = (e) => {
    options.pressed()
    if (!options.ready() || (e.button !== 0 && e.button !== 2)) return
    travel = pointers.size ? Infinity : 0
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    const from = pointers.get(e.pointerId)
    if (!from) return
    options.looked()
    drag(e, from)
  }
  canvas.onpointerup = (e) => {
    const steady = travel <= (e.pointerType === 'mouse' ? 5 : 10)
    if (pointers.delete(e.pointerId) && steady && e.button === 0) options.tapped()
  }
  canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onwheel = (e) => {
    e.preventDefault()
    const orbit = options.orbit()
    if (!orbit) return
    options.looked()
    orbit.scroll(e.deltaY)
  }
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', release)

  const held = (...codes: string[]) => Number(codes.some((code) => keys.has(code)))
  return {
    release,
    releaseStick: () => stick.reset(),
    hold: (code: string) => keys.add(code),
    /** Sideways and backwards movement, from -1 to 1. */
    direction: () => ({
      x: clamp(held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + stick.x, -1, 1),
      z: clamp(held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp') + stick.y, -1, 1),
    }),
    running: () => !!held('ShiftLeft', 'ShiftRight') || stick.run,
  }
}
export type Controls = ReturnType<typeof createControls>
