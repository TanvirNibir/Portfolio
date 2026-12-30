import * as THREE from 'three'
import { groundHeight } from './ground'
import { approach, ramp } from './maths'
import { ASIDE, pathX, walkedAt } from './path'

export const EYE_HEIGHT = 1.55
const STRIDE = 0.62

/** Moves the camera along the path like someone on foot, and turns it to the object of the nearest place. */
export function createWalker({ camera, places, calm, onStride }) {
  let furthest = 0.6
  let foot = 1

  const walker = {
    walked: 0, // metres along the path
    x: 0,
    close: 0, // how near the visitor is to the nearest place, from 0 to 1
    nearest: places[0],
    pan: { x: 0, y: 0 },
    narrow: false,
    update({ elapsed, step, pointer }) {
      const ease = approach(elapsed, 220)
      const { pan, narrow } = walker
      const goal = walkedAt(step)
      const far = Math.abs(goal - walker.walked) > 34
      walker.walked = calm || far ? goal : walker.walked + (goal - walker.walked) * ease * 1.2
      pan.x += (pointer.x - pan.x) * ease
      pan.y += (pointer.y - pan.y) * ease

      const { walked } = walker
      const x = pathX(-walked)
      const place = places[Math.min(places.length, Math.max(1, Math.round(step))) - 1]
      const close = 1 - ramp(3, 8.5, Math.abs(walked - place.stand))
      const past = ramp(3.5, 7.5, walked - place.stand)
      const toPlace = Math.atan2(place.x - x, Math.max(0.5, -place.z - walked))
      const along = Math.atan2(pathX(-walked - 6) - x, 6)
      const yaw = along + (toPlace - (narrow ? 0 : ASIDE) - along) * close * (1 - past)
      // The pointer turns the head a little. Tilting a phone turns it further, to look for keys.
      const swing = narrow ? (pointer.tilt ? 0.3 : 0.03) : 0.06
      const sway = calm ? 0 : Math.sin(walked * 4.4) * 0.018

      camera.position.set(
        x + pan.x * (narrow ? 0.05 : 0.18),
        EYE_HEIGHT + groundHeight(x, -walked) * 0.6 + sway,
        -walked,
      )
      camera.rotation.set(
        0.03 + pan.y * 0.03 - close * (narrow ? 0.13 : 0.02),
        -yaw - pan.x * swing,
        0,
        'YXZ',
      )
      camera.updateMatrixWorld()
      Object.assign(walker, { x, close, nearest: place })

      if (!calm && walked > furthest + STRIDE) {
        furthest = walked
        foot = -foot
        onStride(new THREE.Vector2(x + foot * 0.15, -walked - 0.1))
      }
    },
  }
  return walker
}
