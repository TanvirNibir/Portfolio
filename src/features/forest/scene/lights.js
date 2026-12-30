import * as THREE from 'three'
import { approach, ramp } from './maths'

/** Light from the sky, the sun with its shadows, and the glow of the screens. */
export function createDaylight(small) {
  const air = new THREE.HemisphereLight('#fff', '#fff', 0.4)
  const sun = new THREE.DirectionalLight('#fff', 0)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.camera.left = sun.shadow.camera.bottom = -20
  sun.shadow.camera.right = sun.shadow.camera.top = 20
  sun.shadow.camera.far = 90
  sun.shadow.bias = -0.0012
  sun.shadow.normalBias = 0.05

  return {
    lights: [air, sun, sun.target],
    update({ look, towardsSun }, { x, walked, end }) {
      air.color.copy(look.air)
      air.groundColor.copy(look.snow)
      air.intensity = look.fill
      sun.color.copy(look.beam)
      sun.intensity = look.shine * (1 - end)
      // The shadows are only worked out for the area ahead, which moves along.
      sun.target.position.set(x, 0, -walked - 13)
      sun.position.copy(sun.target.position).addScaledVector(towardsSun, 45)
      sun.shadow.autoUpdate = sun.intensity > 0.02
    },
  }
}

/** The torch in the visitor's hand. It follows the pointer a little behind, and flickers when switched on. */
export function createTorch(small) {
  const light = new THREE.SpotLight('#ffe9cf', 0, 34, 0.36, 0.75, 1.35)
  light.castShadow = true
  light.shadow.mapSize.setScalar(small ? 512 : 1024)
  light.shadow.camera.near = 0.8
  light.shadow.bias = -0.0008
  light.shadow.normalBias = 0.03
  light.shadow.radius = 5
  const hand = new THREE.Vector3()
  const wish = new THREE.Vector3()
  let burning = 0

  const torch = {
    lights: [light, light.target],
    aim: new THREE.Vector3(0, 0, -1),
    on: 0,
    point({ elapsed, camera, pan, step, walked, calm }) {
      const reach = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      wish
        .set(pan.x * reach * camera.aspect, pan.y * reach, -1)
        .normalize()
        .applyQuaternion(camera.quaternion)
      torch.aim.lerp(wish, calm ? 1 : approach(elapsed, 220)).normalize()
      const justArrived = step < 0.5 && walked < 1
      burning = justArrived ? burning + elapsed / 1000 : 9
      const flicker = burning > 0.62 && burning < 0.7 ? 0.25 : 1
      torch.on = calm ? 1 : ramp(0.35, 0.5, burning) * flicker
    },
    update({ camera, strength, end }) {
      light.position.copy(camera.position).add(hand.set(0.55, -0.5, 0.1).applyQuaternion(camera.quaternion))
      light.target.position.copy(camera.position).addScaledVector(torch.aim, 12)
      light.intensity = 260 * torch.on * strength * (1 - end)
      light.shadow.autoUpdate = light.intensity > 1
    },
    /** Angle between the beam and a point, in radians. */
    angleTo: (point, camera) => torch.aim.angleTo(hand.copy(point).sub(camera.position)),
  }
  return torch
}
