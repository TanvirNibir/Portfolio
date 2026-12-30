import * as THREE from 'three'
import { loadModel } from '@/lib/models'
import { groundHeight } from './ground'
import { pathX, stops } from './path'

// These screens play a recording while the visitor is close.
const videos = { metroeval: 'metroeval-demo.mp4', 'cafeteria-simulator': 'cafeteria-run.mp4' }

/** The giant objects along the path, one for each project. */
export function createPlaces({ tall, calm }) {
  const places = stops.map((stop) => ({ ...stop, object: null, screens: [], video: null }))
  // The screens throw some light on the snow in front of them.
  const glow = new THREE.PointLight('#dfe9ff', 0, 9, 1.6)
  const front = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)
  const box = new THREE.Box3()
  const hit = new THREE.Vector3()

  const playVideo = (place, near) => {
    if (calm || !videos[place.id] || !place.screens.length) return
    if (near && !place.video) {
      place.video = Object.assign(document.createElement('video'), {
        src: `/images/projects/${videos[place.id]}`,
        muted: true,
        loop: true,
        playsInline: true,
      })
      const texture = new THREE.VideoTexture(place.video)
      texture.flipY = false
      texture.colorSpace = THREE.SRGBColorSpace
      // The still picture stays until the first frame is there.
      place.video.addEventListener('playing', () => {
        place.screens[0].map = texture
      })
    }
    // Playing can be refused, by battery savers for example. The still picture then simply stays.
    if (near) place.video.play().catch(() => {})
    else place.video?.pause()
  }

  return {
    places,
    glow,
    async load(place) {
      const { object, screens } = await loadModel(place.id)
      object.scale.setScalar(tall ? 0.7 : 1)
      object.position.set(place.x, groundHeight(place.x, place.z) - 0.03, place.z)
      // Objects are modelled facing +z. They are turned towards the visitor, but not all the way.
      object.rotation.y = Math.atan2(pathX(-place.stand) - place.x, 7.2) * 0.75 + place.turn * 0.35
      Object.assign(place, { object, screens })
      return object
    },
    update({ walked, close, nearest, day }) {
      for (const place of places) {
        if (!place.object) continue
        const away = Math.abs(walked - place.stand)
        place.object.visible = away < 45
        for (const screen of place.screens) screen.color.setScalar(0.74 + 0.26 * day)
        playVideo(place, away < 11)
      }
      const lit = nearest.object && nearest.screens.length > 0
      glow.intensity = lit ? 5 * close * (1 - day) * (tall ? 0.6 : 1) : 0
      if (!lit) return
      front.set(0, 1.1, 1.9).applyAxisAngle(up, nearest.object.rotation.y)
      glow.position.copy(nearest.object.position).add(front)
    },
    /** The place whose object is hit by a ray, if the visitor stands near it. */
    at: (ray, walked) =>
      places.find(
        ({ object, stand }) =>
          object && Math.abs(walked - stand) < 6 && ray.intersectBox(box.setFromObject(object), hit),
      ),
    dispose() {
      for (const { video } of places) {
        video?.pause()
        video?.removeAttribute('src')
      }
    },
  }
}
