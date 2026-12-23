import * as T from 'three'
import { createVendor } from '../characters/capybara.ts'
import { offset } from '../core/geometry.ts'
import { sin } from '../core/math.ts'
import { shop } from '../world/places.ts'

/** The creamery's vendor, who chats, waves now and then and serves. */
export function createIceCreamVendor(scene: T.Scene) {
  const vendor = createVendor(40)
  const { root } = vendor
  const spot = offset(shop, 0, 1.68)
  root.position.set(spot.x, 0.12, spot.z)
  root.rotation.y = shop.yaw
  scene.add(root)
  let serveUntil = -1
  return {
    serve(t: number) {
      serveUntil = t + 1.75
    },
    update(t: number, dt: number, camera: T.Vector3) {
      const pose = t < serveUntil || sin(t * 0.64) > 0.76 ? 'wave' : 'talk'
      vendor.update(t, dt, pose, root.position.distanceTo(camera))
    },
  }
}
