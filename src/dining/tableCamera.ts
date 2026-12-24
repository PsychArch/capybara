import type * as T from 'three'

/** Frame the player at a table, leaving room on the screen for the menu. */
export function viewTable(camera: T.PerspectiveCamera, look: T.Vector3, p: T.Vector3) {
  const side = p.x < 36 ? 1 : -1
  // Short screens keep the menu beside the table. Narrow ones put it underneath.
  const short = innerHeight <= 500 && innerWidth > innerHeight
  const compact = !short && (innerWidth <= 760 || camera.aspect <= 1)
  const portrait = camera.aspect < 0.8
  const beside = compact ? 0 : short ? innerWidth * 0.25 : 215,
    below = compact ? innerHeight * 0.19 : 0
  camera.setViewOffset(innerWidth, innerHeight, beside, below, innerWidth, innerHeight)
  camera.position.set(p.x - side * 1.38, 2.68, p.z + (portrait ? 5.5 : 3.75))
  look.set(p.x + side * 0.42, 0.85, p.z + 0.56)
  camera.lookAt(look)
}
