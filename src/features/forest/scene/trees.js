import * as THREE from 'three'
import { seededRandom } from '@/lib/random'
import { pathEnd, pathX, stops } from './path'
import { groundHeight } from './ground'

/** A slightly crooked trunk that flares out at the root. */
function trunkGeometry(seed, small, straight) {
  const random = seededRandom(seed)
  const geometry = new THREE.CylinderGeometry(0.62, 1, 26, small ? 12 : 16, small ? 34 : 46, true)
  const position = geometry.attributes.position
  const [bend, phase, lean] = [
    straight ? 0 : 0.7 + random() * 0.9,
    random() * 6,
    straight ? 0 : (random() - 0.5) * 3.2,
  ]
  for (let i = 0; i < position.count; i++) {
    // Rings sit closer together near the ground, where they are seen.
    const y = 26 * ((position.getY(i) + 13) / 26) ** 1.6
    const angle = Math.atan2(position.getZ(i), position.getX(i))
    const flare = 1 + 0.55 * Math.exp(-y * 2.6) * (1 + 0.35 * Math.sin(angle * 4 + phase))
    const lump = 1 + 0.035 * Math.sin(angle * 3 + y * 1.7 + phase)
    position.setXYZ(
      i,
      position.getX(i) * flare * lump +
        bend * (Math.sin(y * 0.55 + phase) - Math.sin(phase)) +
        lean * y * 0.12,
      y,
      position.getZ(i) * flare * lump + bend * (Math.cos(y * 0.42 + phase) - Math.cos(phase)),
    )
    geometry.attributes.uv.setY(i, y / 26)
  }
  geometry.computeVertexNormals()
  return geometry
}

const distanceToLine = (x, z, ax, az, bx, bz) => {
  const t = Math.min(
    1,
    Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)),
  )
  return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az))
}

/** Where the trunks stand, as `[x, z, radius]`. Trunks that carry a key stay in view. */
export function plantTrees(count, keys) {
  const random = seededRandom(17)
  const spots = [
    // Placed by hand: these frame the name, and two of them stand in front of it.
    [-2.55, -4.6, 0.17], [2.95, -5.6, 0.2], [-0.62, -8.2, 0.12], [4.6, -3.9, 0.21], [-4.9, -6.5, 0.2],
    [1.55, -8.6, 0.1], [-3.4, -11.5, 0.19], [3.6, -12.4, 0.17],
    ...keys.map(({ trunk }) => trunk),
  ] // prettier-ignore
  let tries = 0
  while (spots.length < count && tries++ < 20000) {
    const z = -12.5 - random() * (pathEnd + 22)
    const x = pathX(z) + (random() - 0.5) * (random() < 0.6 ? 17 : 38)
    if (Math.abs(x - pathX(z)) < 1.35 && z > -pathEnd - 8) continue
    const inTheWay =
      stops.some(
        (stop) =>
          Math.hypot(x - stop.x, z - stop.z) < 2.9 ||
          distanceToLine(x, z, pathX(-stop.stand), -stop.stand, stop.x, stop.z) < 1.5,
      ) || keys.some(({ trunk, from }) => distanceToLine(x, z, from.x, from.z, trunk[0], trunk[1]) < 0.6)
    if (inTheWay || spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 1.15)) continue
    spots.push([x, z, 0.09 + random() * 0.13])
  }
  return spots
}

export function createTrees(spots, bark, small) {
  const random = seededRandom(5)
  const material = new THREE.MeshStandardMaterial({
    map: bark,
    bumpMap: bark,
    bumpScale: 2.2,
    roughness: 0.82,
  })
  const group = new THREE.Group()
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const crooked = spots.filter(([, , , straight]) => !straight)
  const variants = [3, 8, 21, 34]
  const groups = variants.map((seed, v) => ({
    geometry: trunkGeometry(seed, small),
    mine: crooked.filter((_, i) => i % variants.length === v),
  }))
  // Trunks that carry a key are straight, so the key hangs in front of them.
  groups.push({ geometry: trunkGeometry(5, small, true), mine: spots.filter(([, , , straight]) => straight) })
  groups.forEach(({ geometry, mine }) => {
    const mesh = new THREE.InstancedMesh(geometry, material, mine.length)
    mine.forEach(([x, z, radius], i) => {
      turn.setFromAxisAngle(up, random() * Math.PI * 2)
      matrix.compose(
        new THREE.Vector3(x, groundHeight(x, z) - 0.25, z),
        turn,
        new THREE.Vector3(radius, 1, radius),
      )
      mesh.setMatrixAt(i, matrix)
    })
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    group.add(mesh)
  })
  return group
}
