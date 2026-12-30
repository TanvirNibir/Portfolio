import * as THREE from 'three'
import { loadFox } from '@/lib/models'
import { pathEnd, pathX, stops } from './path'
import { groundHeight } from './ground'
import { ramp } from './maths'

// Where the fox waits: under the name, next to every object, and far ahead at the end.
const spotsFor = (tall) => [
  { z: -8.7, aside: 0.55 },
  ...stops.map(({ x, z, side }) => {
    const at = z + (tall ? 1.3 : 1.9)
    return { z: at, aside: x - side * (tall ? 1.45 : 2) - pathX(at) }
  }),
  { z: -pathEnd - 22, aside: 0 },
]
const asideAt = (spots, z) => {
  let k = 0
  while (k < spots.length - 2 && z < spots[k + 1].z) k++
  const [a, b] = [spots[k], spots[k + 1]]
  const t = (z - a.z) / (b.z - a.z)
  // Leaves the resting spot, runs along the middle of the path, and turns in at the next one.
  return t < 0.5 ? a.aside * (1 - ramp(0.02, 0.3, t)) : b.aside * ramp(0.7, 0.98, t)
}

const glint = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const ctx = canvas.getContext('2d')
  const light = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  light.addColorStop(0, '#fff')
  light.addColorStop(0.3, 'rgba(190,255,200,.8)')
  light.addColorStop(1, 'rgba(120,255,160,0)')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 32, 32)
  return new THREE.CanvasTexture(canvas)
}

/** The fox runs ahead to the next place and waits there, looking around. */
export async function createFox(ground, tall) {
  const { object, animations } = await loadFox()
  object.scale.setScalar(0.0105)
  const mixer = new THREE.AnimationMixer(object)
  const actions = Object.fromEntries(animations.map((clip) => [clip.name, mixer.clipAction(clip)]))
  for (const action of Object.values(actions)) action.play().setEffectiveWeight(0)
  const head = object.getObjectByName('b_Head_05')
  const eyeMaterial = new THREE.SpriteMaterial({
    map: glint(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const eyes = [-1, 1].map((side) => {
    const eye = new THREE.Sprite(eyeMaterial)
    eye.scale.setScalar(0.07)
    eye.userData.side = side
    return eye
  })
  const group = new THREE.Group().add(object, ...eyes)

  const spots = spotsFor(tall)
  let z = spots[0].z
  let facing = 0
  let sincePrint = 0
  let foot = 1
  const headAt = new THREE.Vector3()

  return {
    group,
    animations: actions,
    update(seconds, step, camera, eyeshine) {
      const goal = spots[Math.min(spots.length - 1, Math.floor(step + 0.62))]
      if (Math.abs(goal.z - z) > 26) z = goal.z + Math.sign(z - goal.z) * 14 // the visitor skipped ahead
      const gap = goal.z - z
      const speed = Math.min(6.2, Math.abs(gap) * 1.6)
      const move = Math.abs(gap) < 0.02 ? 0 : Math.sign(gap) * speed * seconds
      z += move
      const x = pathX(z) + asideAt(spots, z)
      object.position.set(x, groundHeight(x, z) - 0.01, z)

      const running = speed > 0.25
      const towards = running
        ? Math.atan2(x - pathX(z - move) - asideAt(spots, z - move), move)
        : Math.atan2(camera.position.x - x, camera.position.z - z) - 0.7
      const turn = Math.atan2(Math.sin(towards - facing), Math.cos(towards - facing))
      facing += turn * (1 - Math.exp(-seconds * (running ? 9 : 2.5)))
      object.rotation.y = facing

      const run = ramp(1.8, 3.6, speed)
      const walk = ramp(0.15, 0.8, speed) * (1 - run)
      actions.Run?.setEffectiveWeight(run)
      actions.Walk?.setEffectiveWeight(walk)
      actions.Survey?.setEffectiveWeight(1 - run - walk)
      mixer.update(seconds)

      sincePrint += Math.abs(move)
      if (sincePrint > 0.3) {
        sincePrint = 0
        foot = -foot
        const [ahead, across] = [Math.sin(facing), Math.cos(facing)]
        ground.press(x + across * foot * 0.07, z - ahead * foot * 0.07, 0.15, 0.17, 0, 0.85)
        ground.press(
          x + across * foot * 0.05 - ahead * 0.16,
          z - ahead * foot * 0.05 - across * 0.16,
          0.13,
          0.15,
          0,
          0.7,
        )
      }

      // Eyes shine back when the torch points at them.
      head?.getWorldPosition(headAt)
      const seen = Math.cos(facing - Math.atan2(camera.position.x - x, camera.position.z - z))
      eyeMaterial.opacity = eyeshine(headAt) * ramp(0.35, 0.8, seen)
      for (const eye of eyes) {
        const side = eye.userData.side * 0.045
        eye.position.set(
          headAt.x + Math.sin(facing) * 0.16 + Math.cos(facing) * side,
          headAt.y + 0.05,
          headAt.z + Math.cos(facing) * 0.16 - Math.sin(facing) * side,
        )
      }
    },
  }
}
