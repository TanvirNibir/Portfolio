import * as THREE from 'three'
import { seededRandom } from '@/lib/random'
import { pathX, pathXShader } from './path'

const WIDTH = 13 // metres of snow, centred on the path, that keep tracks
const LENGTH = 132
const NEAR = 4

export const ramp = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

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

export function createSnowfall(count) {
  const random = seededRandom(91)
  const position = new Float32Array(count * 3)
  const seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    position.set([(random() - 0.5) * 18, random() * 8, -random() * 22], i * 3)
    seed[i] = random()
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
  const uniforms = {
    time: { value: 0 },
    eye: { value: new THREE.Vector3() },
    scale: { value: 1 },
    torch: { value: new THREE.Vector3(0, 0, -1) },
    beam: { value: 0 },
    amount: { value: 0.4 },
    wind: { value: 0.12 },
    ambient: { value: 0.16 },
    fade: { value: 1 },
  }
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      attribute float seed;
      uniform float time, scale, beam, amount, wind, ambient;
      uniform vec3 torch, eye;
      varying float light;
      void main() {
        vec3 p = position;
        float pace = 0.45 + seed * 0.5;
        p.y = mod(p.y - time * pace, 8.0) - 0.6;
        p.x += sin(time * (0.4 + seed * 0.6) + seed * 40.0) * 0.35 + time * wind;
        p.x = eye.x + mod(p.x - eye.x + 9.0, 18.0) - 9.0;
        p.z = eye.z - mod(eye.z - p.z, 22.0);
        vec4 view = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        float shown = step(fract(seed * 7.31), amount);
        gl_PointSize = shown * scale * (0.010 + 0.016 * seed) / max(0.6, -view.z);
        float lit = beam * smoothstep(0.86, 0.985, dot(normalize(p - cameraPosition), torch));
        light = shown * (ambient + 0.95 * lit) * smoothstep(0.7, 2.0, -view.z) * exp(view.z * 0.09);
      }`,
    fragmentShader: `
      uniform float fade;
      varying float light;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(1.0, 1.0, 1.0, smoothstep(0.5, 0.1, d) * light * fade);
      }`,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  return points
}
