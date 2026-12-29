import * as THREE from 'three'
import { seededRandom } from '@/lib/random'

const NIGHT = new THREE.Color('#0b1015')
const WHITE = new THREE.Color('#f1f2ef')
const WALK = 24 // metres walked while the section scrolls by

const mix = (a, b, t) => a + (b - a) * t
const ramp = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** A slightly crooked trunk that flares out at the root. */
function trunkGeometry(seed) {
  const random = seededRandom(seed)
  const geometry = new THREE.CylinderGeometry(0.62, 1, 26, 20, 80, true)
  const position = geometry.attributes.position
  const [bend, phase, lean] = [0.7 + random() * 0.9, random() * 6, (random() - 0.5) * 3.2]
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) + 13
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
  }
  geometry.computeVertexNormals()
  return geometry
}

const groundHeight = (x, z) =>
  0.16 * Math.sin(x * 0.42 + z * 0.23) +
  0.1 * Math.sin(x * 0.9 - z * 0.61 + 2) +
  0.05 * Math.sin(x * 2.1 + z * 1.7) +
  0.2 * ramp(1.2, 4.5, Math.abs(x))

function drawName(lines) {
  const canvas = document.createElement('canvas')
  const size = 400
  const font = `600 ${size}px 'Schibsted Grotesk Variable', sans-serif`
  const ctx = canvas.getContext('2d')
  ctx.font = font
  ctx.letterSpacing = `${-size * 0.05}px`
  const width = Math.max(...lines.map((line) => ctx.measureText(line).width))
  canvas.width = Math.ceil(width + size * 0.1)
  canvas.height = Math.ceil(size * (0.92 * lines.length + 0.28))
  ctx.font = font
  ctx.letterSpacing = `${-size * 0.05}px`
  ctx.fillStyle = '#fff'
  lines.forEach((line, i) => ctx.fillText(line, 0, size * (0.86 + 0.92 * i)))
  return canvas
}

function createSnow(count) {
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
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      eye: { value: 0 },
      scale: { value: 1 },
      torch: { value: new THREE.Vector3() },
      fade: { value: 1 },
    },
    vertexShader: `
      attribute float seed;
      uniform float time, eye, scale;
      uniform vec3 torch;
      varying float light;
      void main() {
        vec3 p = position;
        p.y = mod(p.y - time * (0.45 + seed * 0.5), 8.0) - 0.4;
        p.x += sin(time * (0.4 + seed * 0.6) + seed * 40.0) * 0.35 + mod(time * 0.12, 18.0);
        p.x = mod(p.x + 9.0, 18.0) - 9.0;
        p.z = eye - mod(eye - p.z, 22.0);
        vec4 view = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = scale * (0.010 + 0.016 * seed) / max(0.6, -view.z);
        float beam = smoothstep(0.86, 0.985, dot(normalize(p - cameraPosition), torch));
        light = (0.16 + 0.95 * beam) * smoothstep(0.7, 2.0, -view.z) * exp(view.z * 0.09);
      }`,
    fragmentShader: `
      uniform float fade;
      varying float light;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(0.93, 0.95, 1.0, smoothstep(0.5, 0.1, d) * light * fade);
      }`,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  return points
}

/** Pale light at the end of the path, which turns the far trunks into silhouettes. */
function createGlow() {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms: { fade: { value: 1 } },
    vertexShader:
      'varying vec2 at; void main() { at = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float fade;
      varying vec2 at;
      void main() {
        float glow = exp(-dot(at * vec2(3.4, 5.6), at * vec2(3.4, 5.6)));
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor = vec4(0.60, 0.70, 0.80, glow * 0.62 * fade + grain / 120.0);
      }`,
  })
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(110, 60), material)
  glow.renderOrder = -1
  return glow
}

/**
 * Birch forest at night. The visitor's cursor holds the torch.
 * `render(ms, progress, pointer)` draws one frame; progress runs from 0 (outside) to 1 (whiteout).
 */
export async function createForest(canvas, { small, calm }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const loader = new THREE.TextureLoader()
  const [bark, snowBump] = await Promise.all([
    loader.loadAsync('/images/bark.webp'),
    loader.loadAsync('/images/snow-bump.webp'),
    document.fonts.load("600 40px 'Schibsted Grotesk Variable'"),
  ])
  bark.colorSpace = THREE.SRGBColorSpace
  for (const texture of [bark, snowBump]) texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  bark.repeat.set(1, 12)
  bark.anisotropy = 4
  snowBump.repeat.set(17, 21)

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(NIGHT.clone(), 0.05)
  scene.background = NIGHT.clone()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120)

  const barkMaterial = new THREE.MeshStandardMaterial({
    map: bark,
    bumpMap: bark,
    bumpScale: 2.2,
    roughness: 0.82,
  })
  const random = seededRandom(17)
  const spots = [
    // Placed by hand: these frame the name, and two of them stand in front of it.
    [-2.55, -4.6, 0.17],
    [2.95, -5.6, 0.2],
    [-0.62, -8.2, 0.12],
    [4.6, -3.9, 0.21],
    [-4.9, -6.5, 0.2],
    [1.55, -8.6, 0.1],
    [-3.4, -11.5, 0.19],
    [3.6, -12.4, 0.17],
  ]
  const wanted = small ? 110 : 190
  while (spots.length < wanted) {
    const z = -13 - random() * 50
    const x = (random() - 0.5) * (16 + -z * 0.62)
    if (Math.abs(x) < 1.35 && z > -46) continue
    if (spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 1.15)) continue
    spots.push([x, z, 0.09 + random() * 0.13])
  }
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const variants = [3, 8, 21, 34]
  variants.forEach((seed, v) => {
    const group = spots.filter((_, i) => i % variants.length === v)
    const mesh = new THREE.InstancedMesh(trunkGeometry(seed), barkMaterial, group.length)
    group.forEach(([x, z, radius], i) => {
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
    scene.add(mesh)
  })

  const snowMaterial = new THREE.MeshStandardMaterial({
    color: '#e6ebf0',
    roughness: 0.95,
    bumpMap: snowBump,
    bumpScale: 0.55,
  })
  const detail = small ? 0.4 : 0.25
  const groundGeometry = new THREE.PlaneGeometry(46, 72, 46 / detail, 72 / detail)
    .rotateX(-Math.PI / 2)
    .translate(0, 0, -32)
  const vertices = groundGeometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const [x, z] = [vertices.getX(i), vertices.getZ(i)]
    let y = groundHeight(x, z)
    // Snow drifts up against the trunks.
    for (const [sx, sz, radius] of spots) {
      const distance = ((x - sx) ** 2 + (z - sz) ** 2) / (0.12 + radius * 2.2) ** 2
      if (distance < 6) y += (0.1 + radius * 0.7) * Math.exp(-distance)
    }
    vertices.setY(i, y)
  }
  groundGeometry.computeVertexNormals()
  const ground = new THREE.Mesh(groundGeometry, snowMaterial)
  ground.receiveShadow = true
  scene.add(ground)

  scene.add(new THREE.HemisphereLight('#8296aa', '#20262d', 0.36))
  const torch = new THREE.SpotLight('#ffe9cf', 0, 34, 0.36, 0.75, 1.35)
  torch.castShadow = true
  torch.shadow.mapSize.setScalar(small ? 512 : 1024)
  torch.shadow.camera.near = 0.8
  torch.shadow.bias = -0.0008
  torch.shadow.normalBias = 0.03
  torch.shadow.radius = 5
  scene.add(torch, torch.target)

  const glow = createGlow()
  const snow = createSnow(small ? 700 : 1500)
  scene.add(glow, snow)

  const nameMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    fog: false,
    toneMapped: false,
    color: '#f3f1ea',
  })
  const name = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), nameMaterial)
  scene.add(name)

  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.6)
  let stacked = null
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = camera.aspect < 0.8 ? 52 : 40
    camera.updateProjectionMatrix()
    const tall = camera.aspect < 0.9
    if (tall !== stacked) {
      stacked = tall
      nameMaterial.map?.dispose()
      const picture = drawName(tall ? ['Tanvir', 'Nibir'] : ['Tanvir Nibir'])
      const texture = new THREE.CanvasTexture(picture)
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 4
      nameMaterial.map = texture
      nameMaterial.needsUpdate = true
      name.userData.shape = picture.width / picture.height
    }
    // On phones the name stands closer, in front of the thin birches that would hide a letter.
    const nameDistance = tall ? 7.4 : 10
    const viewHeight = 2 * nameDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const nameWidth = viewHeight * (tall ? camera.aspect * 0.82 : Math.min(camera.aspect, 1.6) * 0.8)
    name.scale.set(nameWidth, nameWidth / name.userData.shape, 1)
    name.position.set(0, 1.55 + viewHeight * (tall ? 0.17 : 0.1), -nameDistance)
    snow.material.uniforms.scale.value = height * ratio * 1.35
  }
  resize()

  const aim = new THREE.Vector3(0, 0, -1)
  const wish = new THREE.Vector3()
  const look = { x: 0, y: 0 }
  let walked = 0
  let switchedOn = 0
  let last = 0
  let slow = 0

  const render = (ms, progress, pointer) => {
    const elapsed = last ? Math.min(100, ms - last) : 16
    last = ms
    const ease = 1 - Math.exp(-elapsed / 220)
    const t = ms / 1000

    // Lower the resolution if the device can't keep up.
    slow = elapsed > 30 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 40 && ratio > 0.8) {
      ratio *= 0.8
      slow = 0
      resize()
    }

    walked += (progress - walked) * (calm ? 1 : ease * 1.3)
    look.x += (pointer.x - look.x) * ease
    look.y += (pointer.y - look.y) * ease
    const eye = -(calm ? 0 : WALK * walked ** 1.25)
    const sway = calm ? 0 : Math.sin(t * 0.6) * 0.012
    camera.position.set(look.x * (stacked ? 0.06 : 0.2), 1.55 + sway, eye)
    camera.rotation.set(look.y * 0.02 + 0.03, -look.x * (stacked ? 0.015 : 0.045), 0)
    camera.updateMatrixWorld()

    const reach = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    wish
      .set(look.x * reach * camera.aspect, look.y * reach, -1)
      .normalize()
      .applyQuaternion(camera.quaternion)
    aim.lerp(wish, calm ? 1 : ease).normalize()
    switchedOn += elapsed / 1000
    const on = calm ? 1 : ramp(0.35, 0.5, switchedOn) * (switchedOn > 0.62 && switchedOn < 0.7 ? 0.25 : 1)
    const day = ramp(0.5, 0.94, walked)
    torch.position.copy(camera.position).add(new THREE.Vector3(0.55, -0.5, 0.1))
    torch.target.position.copy(camera.position).addScaledVector(aim, 12)
    torch.intensity = 260 * on * (1 - day)

    scene.fog.color.lerpColors(NIGHT, WHITE, 1 - (1 - day) ** 2.2)
    scene.background.copy(scene.fog.color)
    scene.fog.density = mix(0.05, 0.62, ramp(0.55, 0.98, walked))
    glow.position.set(0, 4.5, eye - 58)
    glow.material.uniforms.fade.value = (1 - day) ** 2
    snow.material.uniforms.time.value = t * (calm ? 0.35 : 1)
    snow.material.uniforms.eye.value = eye
    snow.material.uniforms.torch.value.copy(aim)
    snow.material.uniforms.fade.value = (0.3 + 0.7 * on) * (1 - day)
    nameMaterial.opacity = calm ? 1 - day : ramp(1.2, 4.5, name.position.z * -1 + eye)
    name.visible = nameMaterial.opacity > 0.01
    renderer.render(scene, camera)
  }

  const dispose = () => {
    scene.traverse((item) => {
      item.geometry?.dispose()
      item.material?.dispose()
      item.dispose?.()
    })
    for (const texture of [bark, snowBump, nameMaterial.map]) texture?.dispose()
    renderer.dispose()
  }

  return { render, resize, dispose }
}
