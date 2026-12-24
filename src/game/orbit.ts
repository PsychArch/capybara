import { clamp } from '../core/math.ts'

type Range = [least: number, most: number]
type Feel = { turn: number; pitch: Range; zoom: Range; scroll: number }

/** Camera angles that the player changes by dragging, pinching and scrolling. */
export class Orbit {
  yaw = 0
  pitch = 0
  zoom = 1
  private readonly feel: Feel
  constructor(feel: Feel) {
    this.feel = feel
  }

  set(yaw: number, pitch: number, zoom = this.zoom) {
    this.yaw = yaw
    this.pitch = pitch
    this.zoom = zoom
  }
  drag(dx: number, dy: number) {
    this.yaw -= dx * this.feel.turn
    this.pitch = clamp(this.pitch + dy * 0.004, ...this.feel.pitch)
  }
  pinch(ratio: number) {
    this.zoom = clamp(this.zoom * ratio, ...this.feel.zoom)
  }
  scroll(delta: number) {
    this.zoom = clamp(this.zoom + delta * this.feel.scroll, ...this.feel.zoom)
  }
}
export const walkingFeel: Feel = { turn: 0.005, pitch: [-0.166, 0.94], zoom: [2.35, 10.2], scroll: 0.004 }
export const ridingFeel: Feel = { turn: 0.006, pitch: [-0.3, 0.55], zoom: [0.69, 1.8], scroll: 0.001 }
