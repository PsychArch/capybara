import * as T from 'three'
import type { Triple } from '../core/geometry.ts'
import { Kit, palette as p } from './kit.ts'

const flat: Triple = [0, 0, 0]
const sides = [-1, 1]

export function mandarin(k: Kit, at: Triple, r: number, detail = 10) {
  k.local(
    at,
    flat,
    () => {
      k.ellipse(flat, [1, 0.87, 1], p.orange, undefined, detail)
      k.ellipse([0.38, 0.99, 0], [0.62, 0.15, 0.31], p.leaf, [0, -0.2, 0.45], detail)
      k.cyl([0, 0.88, 0], 0.074, 0.098, 0.34, p.brown, undefined, 6)
    },
    r,
  )
}

export function scallop(k: Kit, at: Triple, width: number, drop: number, color: string) {
  const half = width * 0.5
  const hem = new T.Shape()
    .moveTo(-half, 0)
    .lineTo(half, 0)
    .lineTo(half, -drop * 0.48)
    .bezierCurveTo(half * 0.95, -drop * 1.19, -half * 0.95, -drop * 1.19, -half, -drop * 0.48)
    .closePath()
  k.shape(hem, at, 0.047, color, 0.004, 'cloth')
}

// The same round-faced emblem appears in porcelain, painted timber and gelato.
export function mascot(k: Kit, at: Triple, scale: number, color = p.biscuit, detail = 20) {
  const detailPart = Math.max(8, Math.round(detail * 0.56))
  k.local(
    at,
    flat,
    () => {
      k.ellipse(flat, [0.99, 0.78, 0.83], color, undefined, detail)
      k.ellipse([0, -0.12, 0.72], [0.53, 0.37, 0.27], p.toast, undefined, detail)
      k.ellipse([0, 0.017, 0.99], [0.159, 0.083, 0.065], p.cocoa, undefined, detailPart)
      k.pipe(
        [
          [0, -0.02, 1],
          [0, -0.135, 0.994],
        ],
        0.015,
        p.brown,
        2,
      )
      for (const s of sides) {
        k.ellipse([s * 0.66, 0.55, 0.03], [0.222, 0.242, 0.16], color, [0, 0, s * -0.5], detailPart)
        k.ellipse([s * 0.685, 0.594, 0.142], [0.127, 0.136, 0.055], p.brown, undefined, detailPart)
        k.ellipse([s * 0.519, 0.125, 0.7], [0.067, 0.083, 0.052], p.cocoa, undefined, detailPart)
        k.ellipse([s * 0.532, 0.164, 0.735], [0.019, 0.021, 0.017], p.paper, undefined, 6)
        k.ellipse([s * 0.65, -0.047, 0.62], [0.105, 0.062, 0.037], '#ea8362', [0, s * 0.59, 0], detailPart)
        k.pipe(
          [
            [0, -0.124, 0.994],
            [s * 0.079, -0.172, 0.99],
            [s * 0.148, -0.129, 0.98],
          ],
          0.018,
          p.brown,
          5,
        )
      }
      mandarin(k, [-0.08, 0.92, 0.04], 0.248, detailPart)
    },
    scale,
  )
}
