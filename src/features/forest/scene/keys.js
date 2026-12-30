import * as THREE from 'three'
import { loadModel } from '@/lib/models'
import { groundHeight } from './ground'
import { approach, ramp } from './maths'
import { ASIDE, pathX, stops } from './path'

const SIZE = 0.72

/** One key for each place, on a trunk that can be seen from there. */
function hide(tall) {
  return stops.map((stop, i) => {
    const from = { x: pathX(-stop.stand), z: -stop.stand }
    const toObject = Math.atan2(stop.x - from.x, from.z - stop.z)
    // Wide screens: on the free side, above the title. Phones: at the edge of the picture.
    const angle = toObject - (tall ? stop.side * (0.185 + (i % 2) * 0.02) : ASIDE + 0.3 + (i % 3) * 0.06)
    const distance = tall ? 5.4 : 5.9 + (i % 2) * 0.9
    const trunk = [from.x + Math.sin(angle) * distance, from.z - Math.cos(angle) * distance, 0.13, true]
    return { id: stop.id, from, trunk, height: (tall ? 2.25 : 1.95) + (i % 3) * 0.22, object: null, taken: 0 }
  })
}

/** Six keys to find with the torch. `found` holds the ids that were taken on an earlier visit. */
export function createKeys({ tall, small, calm, found }) {
  const keys = hide(tall)
  const target = new THREE.Vector3()

  return {
    keys,
    async load() {
      const { object } = await loadModel('key')
      for (const key of keys) {
        const [x, z] = key.trunk
        const towards = new THREE.Vector2(key.from.x - x, key.from.z - z).normalize()
        key.object = object.clone()
        key.object.traverse((item) => {
          if (!item.isMesh) return
          item.material = item.material.clone()
          item.material.emissive.set('#ffb648')
          item.material.emissiveIntensity = 0
        })
        key.object.scale.setScalar(SIZE)
        key.object.position.set(x + towards.x * 0.24, groundHeight(x, z) + key.height, z + towards.y * 0.24)
        key.object.rotation.y = Math.atan2(towards.x, towards.y)
        key.object.visible = !found.has(key.id)
      }
      return keys.map((key) => key.object)
    },
    update({ elapsed, seconds, camera, torch }) {
      for (const key of keys) {
        if (!key.object?.visible) continue
        // They glint when the torch passes over them.
        const near = key.object.position.distanceTo(camera.position) < 13
        const lit = near ? 1 - ramp(0.02, 0.3, torch.angleTo(key.object.position, camera)) : 0
        const shine = lit * (0.35 + 0.65 * Math.max(0, Math.sin(seconds * 5)) ** 6)
        key.object.traverse((item) => {
          if (item.isMesh) item.material.emissiveIntensity = shine * 0.9
        })
        key.object.rotation.z = calm ? 0 : Math.sin(seconds * 1.6 + key.trunk[0]) * 0.07
        if (!key.taken) continue
        // A taken key flies to the visitor, spins and shrinks away.
        key.taken += elapsed / 1000
        target.copy(camera.position).addScaledVector(torch.aim, 1.1)
        key.object.position.lerp(target, approach(elapsed, 220))
        key.object.rotation.y += elapsed * 0.012
        key.object.scale.setScalar(SIZE * (1 - ramp(0.5, 0.9, key.taken)))
        if (key.taken > 0.9) key.object.visible = false
      }
    },
    /** The key close to a line of sight, with some room for error, more on small screens. */
    at: (direction, camera) =>
      keys.find((key) => {
        if (!key.object?.visible || key.taken) return false
        target.copy(key.object.position).sub(camera.position)
        target.y -= 0.2
        return target.length() < 12 && direction.angleTo(target) < (small ? 0.1 : 0.075)
      }),
  }
}
