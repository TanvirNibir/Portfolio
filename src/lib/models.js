import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const textures = new THREE.TextureLoader()

/**
 * Loads an object from public/models. Materials named "screen:file" show that file from
 * public/images/projects, so the screens stay real and the models stay small.
 */
export async function loadModel(name) {
  const { scene, animations } = await loader.loadAsync(`/models/${name}.glb`)
  const screens = []
  const waiting = []
  scene.traverse((item) => {
    if (!item.isMesh) return
    item.castShadow = item.receiveShadow = true
    const [, file] = item.material.name.split('screen:')
    if (!file) {
      // Metal would mirror the room around it, and there is none in the forest.
      item.material.metalness = Math.min(item.material.metalness, 0.25)
      return
    }
    item.castShadow = false
    const material = new THREE.MeshBasicMaterial({ toneMapped: false })
    item.material = material
    screens.push(material)
    waiting.push(
      textures.loadAsync(`/images/projects/${file}`).then((texture) => {
        texture.flipY = false
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 8
        material.map = texture
        material.needsUpdate = true
      }),
    )
  })
  await Promise.all(waiting)
  return { object: scene, animations, screens }
}

/** The fox by PixelMannen, animated by tomkranis (CC BY 4.0). Its faces are smoothed for close-ups. */
export async function loadFox() {
  const fox = await loadModel('fox')
  fox.object.traverse((item) => {
    if (!item.isSkinnedMesh) return
    BufferGeometryUtils.deinterleaveGeometry(item.geometry)
    item.geometry.deleteAttribute('normal')
    item.geometry = BufferGeometryUtils.mergeVertices(item.geometry)
    item.geometry.computeVertexNormals()
    item.material.roughness = 0.95
    item.material.metalness = 0
    item.material.color.setScalar(0.82)
    item.frustumCulled = false
  })
  return fox
}

export function disposeObject(root) {
  root.traverse((item) => {
    item.geometry?.dispose()
    for (const material of [item.material].flat()) {
      material?.map?.dispose()
      material?.dispose()
    }
  })
}
