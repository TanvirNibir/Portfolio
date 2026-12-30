import * as THREE from 'three'
import { createFox } from './fox'
import { createSky, emptyLook, lookAt, sunDirection } from './light'
import { disposeObject, loadModel } from './models'
import { pathEnd, pathX, stops, walkedAt } from './path'
import { createGround, createSnowfall, driftHeight, groundHeight, ramp } from './snow'
import { createTrees, plantTrees } from './trees'

const PAGE = new THREE.Color('#0b1015') // the page below; the walk ends in this darkness
const INK = new THREE.Color('#14181b')
const PAPER = new THREE.Color('#f3f1ea')
const EYE = 1.55
const ASIDE = 0.19 // on wide screens an object stands this far right of the middle, in radians
const videos = { metroeval: 'metroeval-demo.mp4', 'cafeteria-simulator': 'cafeteria-run.mp4' }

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

/** One key per place, hanging on a trunk where the torch can find it. */
function hideKeys(tall) {
  return stops.map((stop, i) => {
    const from = { x: pathX(-stop.stand), z: -stop.stand }
    const toObject = Math.atan2(stop.x - from.x, from.z - stop.z)
    // Wide screens: on the free side, above the title. Phones: at the edge of the picture.
    const angle = toObject - (tall ? stop.side * (0.185 + (i % 2) * 0.02) : ASIDE + 0.3 + (i % 3) * 0.06)
    const distance = tall ? 5.4 : 5.9 + (i % 2) * 0.9
    const trunk = [from.x + Math.sin(angle) * distance, from.z - Math.cos(angle) * distance, 0.13, true]
    return { id: stop.id, from, trunk, height: (tall ? 2.25 : 1.95) + (i % 3) * 0.22, angle }
  })
}

/**
 * The forest of the home page. The visitor holds the torch and walks from project to project.
 * `render(ms, step, pointer)` draws a frame; step 0 is the name, 1 to 6 are the places, 7 is the dark at the end.
 */
export async function createForest(canvas, { small, calm, found, onFootstep, onKey }) {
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
  snowBump.repeat.set(17, 43)

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2('#0b1015', 0.05)
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
  const tall = canvas.clientWidth < canvas.clientHeight * 0.9

  const keys = hideKeys(tall)
  const spots = plantTrees(small ? 210 : 360, keys)
  const drift = driftHeight(spots)
  scene.add(createTrees(spots, bark, small))
  const ground = createGround({ bump: snowBump, drift, small })
  scene.add(ground.mesh)
  const sky = createSky()
  const snowfall = createSnowfall(small ? 1100 : 2400)
  scene.add(sky, snowfall)

  const air = new THREE.HemisphereLight('#fff', '#fff', 0.4)
  const sun = new THREE.DirectionalLight('#fff', 0)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.camera.left = sun.shadow.camera.bottom = -20
  sun.shadow.camera.right = sun.shadow.camera.top = 20
  sun.shadow.camera.far = 90
  sun.shadow.bias = -0.0012
  sun.shadow.normalBias = 0.05
  const torch = new THREE.SpotLight('#ffe9cf', 0, 34, 0.36, 0.75, 1.35)
  torch.castShadow = true
  torch.shadow.mapSize.setScalar(small ? 512 : 1024)
  torch.shadow.camera.near = 0.8
  torch.shadow.bias = -0.0008
  torch.shadow.normalBias = 0.03
  torch.shadow.radius = 5
  // The screens throw some light on the snow in front of them.
  const glow = new THREE.PointLight('#dfe9ff', 0, 9, 1.6)
  scene.add(air, sun, sun.target, torch, torch.target, glow)

  const nameMaterial = new THREE.MeshBasicMaterial({ transparent: true, fog: false, toneMapped: false })
  const name = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), nameMaterial)
  scene.add(name)

  // Objects, keys and the fox arrive after the first frame.
  const places = stops.map((stop) => ({ ...stop, object: null, screens: [], video: null }))
  let fox
  let gone = false
  const keep = (thing) => {
    if (gone) disposeObject(thing)
    else scene.add(thing)
  }
  const loadFoxNow = async () => {
    fox = await createFox(ground, tall)
    keep(fox.group)
  }
  const loadKeys = async () => {
    const { object } = await loadModel('key')
    for (const key of keys) {
      const back = new THREE.Vector2(key.from.x - key.trunk[0], key.from.z - key.trunk[1]).normalize()
      key.object = object.clone()
      key.object.traverse((item) => {
        if (!item.isMesh) return
        item.material = item.material.clone()
        item.material.emissive.set('#ffb648')
        item.material.emissiveIntensity = 0
      })
      key.object.scale.setScalar(0.72)
      key.object.position.set(
        key.trunk[0] + back.x * 0.24,
        groundHeight(key.trunk[0], key.trunk[1]) + key.height,
        key.trunk[1] + back.y * 0.24,
      )
      key.object.rotation.y = Math.atan2(back.x, back.y)
      key.object.visible = !found.has(key.id)
      keep(key.object)
    }
  }
  const loadPlace = async (place) => {
    const { object, screens } = await loadModel(place.id)
    place.object = object
    place.screens = screens
    object.scale.setScalar(tall ? 0.7 : 1)
    object.position.set(place.x, groundHeight(place.x, place.z) - 0.03, place.z)
    // Objects are modelled facing +z, towards the visitor.
    object.rotation.y = Math.atan2(pathX(-place.stand) - place.x, 7.2) * 0.75 + place.turn * 0.35
    keep(object)
  }
  const load = (what) => what.catch((error) => console.warn('Part of the forest is missing:', error.message))
  // One after the other, in the order they are met.
  load(loadFoxNow())
    .then(() => load(loadKeys()))
    .then(async () => {
      for (const place of places) if (!gone) await load(loadPlace(place))
    })

  const showVideo = (place, near) => {
    if (!videos[place.id] || !place.screens.length || calm) return
    if (near && !place.video) {
      const video = document.createElement('video')
      Object.assign(video, {
        src: `/images/projects/${videos[place.id]}`,
        muted: true,
        loop: true,
        playsInline: true,
      })
      place.video = video
      place.still = place.screens[0].map
      const texture = new THREE.VideoTexture(video)
      texture.flipY = false
      texture.colorSpace = THREE.SRGBColorSpace
      video.addEventListener('playing', () => {
        place.screens[0].map = texture
      })
    }
    if (near) place.video?.play().catch(() => {})
    else place.video?.pause()
  }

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
    const narrow = camera.aspect < 0.9
    if (narrow !== stacked) {
      stacked = narrow
      nameMaterial.map?.dispose()
      const picture = drawName(narrow ? ['Tanvir', 'Nibir'] : ['Tanvir Nibir'])
      const texture = new THREE.CanvasTexture(picture)
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 4
      nameMaterial.map = texture
      nameMaterial.needsUpdate = true
      name.userData.shape = picture.width / picture.height
    }
    // On phones the name stands closer, in front of the thin birches that would hide a letter.
    const nameDistance = narrow ? 7.4 : 10
    const viewHeight = 2 * nameDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const nameWidth = viewHeight * (narrow ? camera.aspect * 0.82 : Math.min(camera.aspect, 1.6) * 0.8)
    name.scale.set(nameWidth, nameWidth / name.userData.shape, 1)
    name.position.set(0, EYE + viewHeight * (narrow ? 0.17 : 0.1), -nameDistance)
    snowfall.material.uniforms.scale.value = height * ratio * 1.35
  }
  resize()

  // Sky. `sky` can be changed at any time and is blended in.
  const wanted = { height: -30, azimuth: 180, clouds: 0, snowing: false, wind: 8, aurora: 0 }
  const current = { ...wanted, amount: 0.35 }
  const look = emptyLook()
  let skyKnown = false

  const aim = new THREE.Vector3(0, 0, -1)
  const wish = new THREE.Vector3()
  const pan = { x: 0, y: 0 }
  const scratch = new THREE.Vector3()
  const towardsSun = new THREE.Vector3()
  let walked = 0
  let furthest = 0.6
  let foot = 1
  let switchedOn = 0
  let last = 0
  let slow = 0
  let pressed = null
  let seconds = 0

  const angleTo = (point) => aim.angleTo(scratch.copy(point).sub(camera.position))

  const render = (ms, scrolled, pointer) => {
    const elapsed = last ? Math.min(100, ms - last) : 16
    last = ms
    seconds += elapsed / 1000
    const ease = 1 - Math.exp(-elapsed / 220)
    const step = calm ? Math.round(scrolled) : scrolled

    // Lower the resolution if the device can't keep up.
    slow = elapsed > 30 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 40 && ratio > 0.8) {
      ratio *= 0.8
      slow = 0
      resize()
    }

    const goal = walkedAt(step)
    walked = calm || Math.abs(goal - walked) > 34 ? goal : walked + (goal - walked) * ease * 1.2
    pan.x += (pointer.x - pan.x) * ease
    pan.y += (pointer.y - pan.y) * ease

    // Look towards the object of the nearest place.
    const nearest = Math.min(places.length, Math.max(1, Math.round(step)))
    const place = places[nearest - 1]
    const eyeX = pathX(-walked)
    const close = 1 - ramp(3, 8.5, Math.abs(walked - place.stand))
    const past = ramp(3.5, 7.5, walked - place.stand)
    const toPlace = Math.atan2(place.x - eyeX, walked + place.z < -0.5 ? -place.z - walked : 0.5)
    const along = Math.atan2(pathX(-walked - 6) - eyeX, 6)
    const yaw = along + (toPlace - (stacked ? 0 : ASIDE) - along) * close * (1 - past)
    const swing = stacked ? (pointer.tilt ? 0.3 : 0.03) : 0.06
    const sway = calm ? 0 : Math.sin(walked * 4.4) * 0.018
    camera.position.set(
      eyeX + pan.x * (stacked ? 0.05 : 0.18),
      EYE + groundHeight(eyeX, -walked) * 0.6 + sway,
      -walked,
    )
    camera.rotation.set(0.03 + pan.y * 0.03 - close * (stacked ? 0.13 : 0.02), -yaw - pan.x * swing, 0, 'YXZ')
    camera.updateMatrixWorld()

    const reach = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    wish
      .set(pan.x * reach * camera.aspect, pan.y * reach, -1)
      .normalize()
      .applyQuaternion(camera.quaternion)
    aim.lerp(wish, calm ? 1 : ease).normalize()
    if (step < 0.5 && walked < 1) switchedOn += elapsed / 1000
    else switchedOn = 9
    const on = calm ? 1 : ramp(0.35, 0.5, switchedOn) * (switchedOn > 0.62 && switchedOn < 0.7 ? 0.25 : 1)

    // Footprints, left and right.
    if (!calm && walked > furthest + 0.62) {
      furthest = walked
      foot = -foot
      ground.press(eyeX + foot * 0.15, -walked - 0.1, 0.15, 0.36, 0, 1)
      onFootstep?.()
    }

    // Sky and weather
    const settle = skyKnown ? 1 - Math.exp(-elapsed / 700) : 1
    for (const key of ['height', 'azimuth', 'clouds', 'wind', 'aurora'])
      current[key] += (wanted[key] - current[key]) * settle
    current.amount += ((wanted.snowing ? 1 : 0.3) - current.amount) * settle
    lookAt(current.height, current.clouds, look)
    const end = ramp(6.2, 6.9, step)
    sunDirection(current.height, current.azimuth, towardsSun)
    scene.fog.color.copy(look.fog).lerp(PAGE, end)
    scene.fog.density = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(0.05, 0.036, look.day),
      0.62,
      ramp(6.3, 6.98, step),
    )
    air.color.copy(look.air)
    air.groundColor.copy(look.snow)
    air.intensity = look.fill
    sun.color.copy(look.beam)
    sun.intensity = look.shine * (1 - end)
    sun.target.position.set(eyeX, 0, -walked - 13)
    sun.position.copy(sun.target.position).addScaledVector(towardsSun, 45)
    sun.shadow.autoUpdate = sun.intensity > 0.02
    const u = sky.material.uniforms
    u.fogColour.value.copy(scene.fog.color)
    u.glow.value.copy(look.glow)
    u.zenith.value.copy(look.zenith)
    u.beam.value.copy(look.beam)
    u.sun.value.copy(towardsSun)
    u.shine.value = look.shine / 3.6
    u.stars.value = look.stars
    u.day.value = look.day
    u.aurora.value = current.aurora
    u.fade.value = 1 - end
    u.time.value = seconds * (calm ? 0.3 : 1)
    sky.position.copy(camera.position)

    torch.position.copy(camera.position).add(scratch.set(0.55, -0.5, 0.1).applyQuaternion(camera.quaternion))
    torch.target.position.copy(camera.position).addScaledVector(aim, 12)
    torch.intensity = 260 * on * look.torch * (1 - end)
    torch.shadow.autoUpdate = torch.intensity > 1

    const s = snowfall.material.uniforms
    s.time.value = seconds * (calm ? 0.3 : 1)
    s.eye.value.copy(camera.position)
    s.torch.value.copy(aim)
    s.beam.value = on * look.torch
    s.ambient.value = 0.16 + 0.7 * look.day
    s.amount.value = current.amount
    s.wind.value = 0.05 + current.wind * 0.018
    s.fade.value = 1 - end

    nameMaterial.opacity = calm ? (step === 0 ? 1 : 0) : ramp(1.2, 4.5, -name.position.z - walked)
    nameMaterial.color.lerpColors(PAPER, INK, ramp(0.35, 0.75, look.day))
    name.visible = nameMaterial.opacity > 0.01

    // Places
    places.forEach((item, i) => {
      if (!item.object) return
      const away = Math.abs(walked - item.stand)
      item.object.visible = away < 45
      showVideo(item, away < 11)
    })
    if (place.object && place.id !== 'opensound') {
      const front = scratch.set(0, 1.1, 1.9).applyAxisAngle(camera.up, place.object.rotation.y)
      glow.position.copy(place.object.position).add(front)
      glow.intensity = 5 * close * (1 - look.day) * (tall ? 0.6 : 1)
    } else glow.intensity = 0

    for (const item of places) for (const screen of item.screens) screen.color.setScalar(0.74 + 0.26 * look.day)

    // Keys glint when the torch passes over them.
    for (const key of keys) {
      if (!key.object?.visible) continue
      const near = key.object.position.distanceTo(camera.position) < 13
      const lit = near ? 1 - ramp(0.02, 0.3, angleTo(key.object.position)) : 0
      const shine = lit * (0.35 + 0.65 * Math.max(0, Math.sin(seconds * 5)) ** 6)
      key.object.rotation.z = calm ? 0 : Math.sin(seconds * 1.6 + key.trunk[0]) * 0.07
      if (key.taken) {
        key.taken += elapsed / 1000
        key.object.position.lerp(scratch.copy(camera.position).addScaledVector(aim, 1.1), ease)
        key.object.rotation.y += elapsed * 0.012
        key.object.scale.setScalar(0.72 * (1 - ramp(0.5, 0.9, key.taken)))
        if (key.taken > 0.9) key.object.visible = false
      }
      key.object.traverse((item) => {
        if (item.isMesh) item.material.emissiveIntensity = shine * 0.9
      })
    }

    fox?.update(elapsed / 1000, step, camera, (at) => (1 - ramp(0.1, 0.34, angleTo(at))) * look.torch * on)
    ground.update(renderer)
    renderer.render(scene, camera)
    return look.day * (1 - end)
  }

  const ray = new THREE.Vector3()
  const pointAt = (x, y) => {
    ray.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize()
    return ray
  }
  const boxOf = new THREE.Box3()
  const hit = new THREE.Vector3()
  /** What is under a point of the screen (-1 to 1): a key, an object, or nothing. */
  const whatIsAt = (x, y) => {
    pointAt(x, y)
    for (const key of keys) {
      if (!key.object?.visible || key.taken) continue
      scratch.copy(key.object.position).sub(camera.position)
      scratch.y -= 0.2
      if (scratch.length() < 12 && ray.angleTo(scratch) < (small ? 0.1 : 0.075)) return { key }
    }
    const line = new THREE.Ray(camera.position, ray)
    for (const place of places) {
      if (!place.object || Math.abs(walked - place.stand) > 6) continue
      if (line.intersectBox(boxOf.setFromObject(place.object), hit)) return { place }
    }
    return null
  }

  return {
    render,
    resize,
    setSky(next) {
      Object.assign(wanted, next)
      if (!skyKnown) Object.assign(current, wanted)
      skyKnown = true
    },
    whatIsAt,
    takeKey(key) {
      key.taken = 0.001
      onKey?.(key.id)
    },
    /** Draws in the snow under a point of the screen, connected to the last point while the button is held. */
    drawAt(x, y) {
      pointAt(x, y)
      if (ray.y > -0.02) return (pressed = null)
      let distance = -camera.position.y / ray.y
      for (let i = 0; i < 3; i++) {
        hit.copy(camera.position).addScaledVector(ray, distance)
        distance = (groundHeight(hit.x, hit.z) + drift(hit.x, hit.z) - camera.position.y) / ray.y
      }
      if (distance > 16) return (pressed = null)
      const from = pressed ?? hit
      const parts = Math.min(30, Math.ceil(Math.hypot(hit.x - from.x, hit.z - from.z) / 0.05))
      for (let i = 1; i <= Math.max(1, parts); i++) {
        const t = i / Math.max(1, parts)
        ground.press(from.x + (hit.x - from.x) * t, from.z + (hit.z - from.z) * t, 0.17, 0.2, 0, 0.9)
      }
      pressed = hit.clone()
      return undefined
    },
    liftPen() {
      pressed = null
    },
    dispose() {
      gone = true
      for (const place of places) {
        place.video?.pause()
        place.video?.removeAttribute('src')
      }
      disposeObject(scene)
      ground.dispose()
      for (const texture of [bark, snowBump]) texture.dispose()
      renderer.dispose()
    },
  }
}
