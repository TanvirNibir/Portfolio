import * as THREE from 'three'

/** Draws in the snow along a line of sight, connected to the last point until the pen is lifted. */
export function createPen(ground, heightAt) {
  const point = new THREE.Vector3()
  let last = null

  return {
    draw(origin, direction) {
      if (direction.y > -0.02) {
        last = null // pointing at the sky
        return
      }
      // The ground is not flat, so the spot is found in a few steps.
      let distance = -origin.y / direction.y
      for (let i = 0; i < 3; i++) {
        point.copy(origin).addScaledVector(direction, distance)
        distance = (heightAt(point.x, point.z) - origin.y) / direction.y
      }
      if (distance > 16) {
        last = null
        return
      }
      const from = last ?? point
      const length = Math.hypot(point.x - from.x, point.z - from.z)
      const parts = Math.min(30, Math.max(1, Math.ceil(length / 0.05)))
      for (let i = 1; i <= parts; i++) {
        const t = i / parts
        ground.press(from.x + (point.x - from.x) * t, from.z + (point.z - from.z) * t, 0.17, 0.2, 0, 0.9)
      }
      last = point.clone()
    },
    lift() {
      last = null
    },
  }
}
