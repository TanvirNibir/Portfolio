import * as THREE from 'three'
import { ramp } from './maths'
import { pathX, pathXShader } from './path'

const WIDTH = 13 // metres of snow, centred on the path, that keep tracks
const LENGTH = 132
const NEAR = 4

export const groundHeight = (x, z) =>
  0.16 * Math.sin(x * 0.42 + z * 0.23) +
  0.1 * Math.sin(x * 0.9 - z * 0.61 + 2) +
  0.05 * Math.sin(x * 2.1 + z * 1.7) +
  0.2 * ramp(1.2, 4.5, Math.abs(x - pathX(z)))

/** Snow drifted up against the trunks, which are `[x, z, radius]`. */
export function driftHeight(trunks) {
  const cells = new Map()
  const key = (x, z) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`
  for (const trunk of trunks) {
    const id = key(trunk[0], trunk[1])
    if (!cells.has(id)) cells.set(id, [])
    cells.get(id).push(trunk)
  }
  return (x, z) => {
    let y = 0
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        for (const [tx, tz, radius] of cells.get(key(x + i * 2, z + j * 2)) ?? []) {
          const distance = ((x - tx) ** 2 + (z - tz) ** 2) / (0.12 + radius * 2.2) ** 2
          if (distance < 6) y += (0.1 + radius * 0.7) * Math.exp(-distance)
        }
      }
    }
    return y
  }
}

/**
 * The ground. Tracks are stamped into a texture that covers the path, and the material reads it
 * to shade footprints and drawn lines as dents.
 */
export function createGround({ bump, drift, small }) {
  const detail = small ? 0.45 : 0.3
  const depth = LENGTH + 34
  const geometry = new THREE.PlaneGeometry(46, depth, Math.round(46 / detail), Math.round(depth / detail))
    .rotateX(-Math.PI / 2)
    .translate(0, 0, -depth / 2 + 6)
  const vertices = geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const z = vertices.getZ(i)
    const x = vertices.getX(i) + pathX(z)
    vertices.setXYZ(i, x, groundHeight(x, z) + drift(x, z), z)
  }
  geometry.computeVertexNormals()

  const [columns, rows] = small ? [512, 2048] : [768, 4096]
  const target = new THREE.WebGLRenderTarget(columns, rows, { depthBuffer: false, generateMipmaps: false })
  const tracks = { value: target.texture }

  const material = new THREE.MeshStandardMaterial({
    color: '#e6ebf0',
    roughness: 0.95,
    bumpMap: bump,
    bumpScale: 0.55,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tracks = tracks
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec2 atTrack;\n${pathXShader}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        atTrack = vec2((position.x - pathX(position.z)) / ${WIDTH.toFixed(1)} + 0.5, (${NEAR.toFixed(1)} - position.z) / ${LENGTH.toFixed(1)});`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec2 atTrack;
        uniform sampler2D tracks;
        float dent(vec2 at) { return all(greaterThan(at, vec2(0.002))) && all(lessThan(at, vec2(0.998))) ? texture2D(tracks, at).r : 0.0; }`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec2 texel = vec2(1.6 / ${columns}.0, 1.6 / ${rows}.0);
        float here = dent(atTrack);
        float across = dent(atTrack + vec2(texel.x, 0.0)) - dent(atTrack - vec2(texel.x, 0.0));
        float along = dent(atTrack + vec2(0.0, texel.y)) - dent(atTrack - vec2(0.0, texel.y));
        normal = normalize(normal + (viewMatrix * vec4(across, 0.0, -along, 0.0)).xyz * 1.5);
        diffuseColor.rgb *= 1.0 - 0.42 * here;`,
      )
  }
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true

  const brush = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.MaxEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      uniforms: { depth: { value: 1 } },
      vertexShader:
        'varying vec2 at; void main() { at = uv - 0.5; gl_Position = projectionMatrix * modelMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'uniform float depth; varying vec2 at; void main() { gl_FragColor = vec4(vec3(depth * smoothstep(0.5, 0.3, length(at))), 1.0); }',
    }),
  )
  brush.frustumCulled = false
  const stage = new THREE.Scene()
  stage.add(brush)
  const eye = new THREE.OrthographicCamera(-WIDTH / 2, WIDTH / 2, LENGTH, 0, -1, 1)
  const waiting = []

  return {
    mesh,
    /** Presses an oval into the snow. `angle` turns it; sizes are in metres. */
    press: (x, z, width, length, angle = 0, pressure = 1) =>
      waiting.push([x, z, width, length, angle, pressure]),
    /** Draws the waiting tracks into the texture. */
    update(renderer) {
      if (!waiting.length) return
      const clear = renderer.autoClear
      renderer.autoClear = false
      renderer.setRenderTarget(target)
      for (const [x, z, width, length, angle, pressure] of waiting.splice(0, 40)) {
        brush.position.set(x - pathX(z), NEAR - z, 0)
        brush.rotation.z = angle
        brush.scale.set(width, length, 1)
        brush.material.uniforms.depth.value = pressure
        brush.updateMatrixWorld()
        renderer.render(stage, eye)
      }
      renderer.setRenderTarget(null)
      renderer.autoClear = clear
    },
    dispose() {
      target.dispose()
      brush.geometry.dispose()
      brush.material.dispose()
    },
  }
}
