import { distance, type Point } from '../core/geometry.ts'
import { cinemaDoor, popcornCounter } from '../world/places.ts'

export function cinemaInteraction(p: Point) {
  if (distance(p, cinemaDoor) < 3) return 'movie'
  if (distance(p, popcornCounter) < 2.1) return 'popcorn'
}
