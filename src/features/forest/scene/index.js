import * as THREE from 'three'
import { disposeObject } from '@/lib/models'
import { createFox } from './fox'
import { createGround, driftHeight, groundHeight } from './ground'
import { createKeys } from './keys'
import { createDaylight, createTorch } from './lights'
import { ramp } from './maths'
import { createName } from './name'
import { createPen } from './pen'
import { createPlaces } from './places'
import { createSky } from './sky'
import { createSnowfall } from './snowfall'
import { createTrees, plantTrees } from './trees'
import { createWalker, EYE_HEIGHT } from './walker'

const PAGE = new THREE.Color('#0b1015') // colour of the page below, where the walk ends

function createRenderer(canvas, small) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  return renderer
}

async function loadTextures() {
  const loader = new THREE.TextureLoader()
  const [bark, snow] = await Promise.all([
    loader.loadAsync('/images/bark.webp'),
    loader.loadAsync('/images/snow-bump.webp'),
    // The name is drawn with this font, so it has to be there first.
    document.fonts.load("600 40px 'Schibsted Grotesk Variable'"),
  ])
  bark.colorSpace = THREE.SRGBColorSpace
  for (const texture of [bark, snow]) texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  bark.repeat.set(1, 12)
  bark.anisotropy = 4
  snow.repeat.set(17, 43)
  return { bark, snow }
}

/**
 * The forest of the home page. The visitor holds the torch and walks from project to project.
 *
 * `render(ms, step, pointer)` draws one frame and returns how light it is, from 0 to 1. Step 0 is the name,
 * 1 to 6 are the places and 7 is the dark at the end. `pointer` runs from -1 to 1 in both directions.
 *
 * Options: `small` for phones, `calm` for reduced motion, `found` with the ids of keys taken before.
 */
export async function createForest(canvas, { small, calm, found, onFootstep, onKey }) {
  const renderer = createRenderer(canvas, small)
  const textures = await loadTextures()
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(PAGE, 0.05)
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
  const tall = canvas.clientWidth < canvas.clientHeight * 0.9

  const keys = createKeys({ tall, small, calm, found })
  const trunks = plantTrees(small ? 210 : 360, keys.keys)
  const drift = driftHeight(trunks)
  const ground = createGround({ bump: textures.snow, drift, small })
  const pen = createPen(ground, (x, z) => groundHeight(x, z) + drift(x, z))
  const sky = createSky(scene.fog.color)
  const snowfall = createSnowfall(small ? 1100 : 2400)
  const daylight = createDaylight(small)
  const torch = createTorch(small)
  const name = createName(EYE_HEIGHT)
  const places = createPlaces({ tall, calm })
  const walker = createWalker({
    camera,
    places: places.places,
    calm,
    onStride(at) {
      ground.press(at.x, at.y, 0.15, 0.36)
      onFootstep()
    },
  })
  scene.add(
    createTrees(trunks, textures.bark, small),
    ground.mesh,
    sky.dome,
    snowfall.points,
    ...daylight.lights,
    ...torch.lights,
    places.glow,
    name.mesh,
  )

  // The fox, the keys and the objects arrive after the first frame, in the order they are met.
  let fox
  let gone = false
  const add = (thing) => (gone ? disposeObject(thing) : scene.add(thing))
  const arrivals = [
    async () => {
      fox = await createFox(ground, tall)
      add(fox.group)
    },
    async () => (await keys.load()).forEach(add),
    ...places.places.map((place) => async () => add(await places.load(place))),
  ]
  const loadArrivals = async () => {
    for (const arrive of arrivals) {
      if (gone) return
      try {
        await arrive()
      } catch (error) {
        console.warn('Part of the forest is missing:', error.message)
      }
    }
  }
  loadArrivals()

  let sharpness = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.6)
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setPixelRatio(sharpness)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = camera.aspect < 0.8 ? 52 : 40
    camera.updateProjectionMatrix()
    walker.narrow = camera.aspect < 0.9
    name.fit(camera, walker.narrow)
    snowfall.setSize(height * sharpness)
  }
  resize()

  let slowFrames = 0
  /** Lowers the resolution when a device can't keep up. */
  const keepUp = (elapsed) => {
    slowFrames = elapsed > 30 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
    if (slowFrames <= 40 || sharpness <= 0.8) return
    sharpness *= 0.8
    slowFrames = 0
    resize()
  }

  let last = 0
  let seconds = 0
  const render = (ms, scrolled, pointer) => {
    const elapsed = last ? Math.min(100, ms - last) : 16
    last = ms
    seconds += elapsed / 1000
    keepUp(elapsed)

    const step = calm ? Math.round(scrolled) : scrolled
    const end = ramp(6.2, 6.9, step)
    const time = { elapsed, seconds, calm }

    walker.update({ ...time, step, pointer })
    const { walked, x, close, nearest, pan } = walker
    torch.point({ ...time, camera, pan, step, walked })

    sky.update({ ...time, camera, end })
    const { day } = sky.look
    scene.fog.color.copy(sky.look.fog).lerp(PAGE, end)
    const thickness = THREE.MathUtils.lerp(0.05, 0.036, day)
    scene.fog.density = THREE.MathUtils.lerp(thickness, 0.62, ramp(6.3, 6.98, step))
    daylight.update(sky, { x, walked, end })
    torch.update({ camera, strength: sky.look.torch, end })

    snowfall.update({ ...time, camera, torch, sky, end })
    name.update({ step, walked, day, calm })
    places.update({ walked, close, nearest, day })
    keys.update({ ...time, camera, torch })
    const eyeshine = (at) => (1 - ramp(0.1, 0.34, torch.angleTo(at, camera))) * sky.look.torch * torch.on
    fox?.update(elapsed / 1000, step, camera, eyeshine)

    ground.update(renderer)
    renderer.render(scene, camera)
    return day * (1 - end)
  }

  const sight = new THREE.Ray()
  const lookThrough = (x, y) => {
    sight.origin.copy(camera.position)
    sight.direction.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize()
    return sight
  }

  return {
    render,
    resize,
    setSky: sky.set,
    /** What is under a point of the screen: `{ key }`, `{ place }` or null. */
    whatIsAt(x, y) {
      const { direction } = lookThrough(x, y)
      const key = keys.at(direction, camera)
      if (key) return { key }
      const place = places.at(sight, walker.walked)
      return place ? { place } : null
    },
    takeKey(key) {
      key.taken = 0.001
      onKey(key.id)
    },
    drawAt(x, y) {
      const { origin, direction } = lookThrough(x, y)
      pen.draw(origin, direction)
    },
    liftPen: pen.lift,
    dispose() {
      gone = true
      places.dispose()
      disposeObject(scene)
      ground.dispose()
      for (const texture of Object.values(textures)) texture.dispose()
      renderer.dispose()
    },
  }
}
