import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { disposeObject, loadModel } from '@/lib/models'

/** The OpenSound headphones on their own. `spin` is changed by dragging. */
export async function createHeadphones(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25
  const scene = new THREE.Scene()
  const generator = new THREE.PMREMGenerator(renderer)
  const room = generator.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = room
  scene.environmentIntensity = 1.5
  const key = new THREE.DirectionalLight('#ffe6cc', 2.6)
  key.position.set(3, 4, 4)
  const rim = new THREE.DirectionalLight('#9fc2ff', 5)
  rim.position.set(-4, 2, -3)
  scene.add(key, rim)
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)

  const { object } = await loadModel('opensound')
  const box = new THREE.Box3().setFromObject(object)
  object.position.sub(box.getCenter(new THREE.Vector3()))
  const turntable = new THREE.Group().add(object)
  scene.add(turntable)
  const size = box.getSize(new THREE.Vector3()).length()

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.set(0, 0.25, (size * 1.75) / Math.min(1, camera.aspect * 1.05))
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }
  resize()

  return {
    resize,
    render(spin) {
      turntable.rotation.set(spin.x, spin.y, 0)
      renderer.render(scene, camera)
    },
    dispose() {
      disposeObject(scene)
      room.dispose()
      generator.dispose()
      renderer.dispose()
    },
  }
}
