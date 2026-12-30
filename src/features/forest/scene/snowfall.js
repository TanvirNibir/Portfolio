import * as THREE from 'three'
import { seededRandom } from '@/lib/random'

/** Falling snow in a box that moves along with the visitor. The torch lights up the flakes in its beam. */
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

  return {
    points,
    /** `height` is the height of the picture in pixels. */
    setSize(height) {
      uniforms.scale.value = height * 1.35
    },
    update({ seconds, camera, torch, sky, end, calm }) {
      uniforms.time.value = seconds * (calm ? 0.3 : 1)
      uniforms.eye.value.copy(camera.position)
      uniforms.torch.value.copy(torch.aim)
      uniforms.beam.value = torch.on * sky.look.torch
      uniforms.ambient.value = 0.16 + 0.7 * sky.look.day
      uniforms.amount.value = sky.snowing
      uniforms.wind.value = 0.05 + sky.wind * 0.018
      uniforms.fade.value = 1 - end
    },
  }
}
