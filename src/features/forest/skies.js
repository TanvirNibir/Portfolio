import { useEffect, useRef, useState } from 'react'
import { fetchAurora, fetchWeather, sunAt } from './finland'

// `height` and `azimuth` place the sun, in degrees; `clouds` and `aurora` run from 0 to 1.
const skies = {
  Night: { height: -20, azimuth: 0, clouds: 0, snowing: false, wind: 8, aurora: 0.75 },
  Live: null,
  Sunrise: { height: 2.2, azimuth: 158, clouds: 0.1, snowing: false, wind: 8, aurora: 0 },
  Day: { height: 14, azimuth: 208, clouds: 0.15, snowing: true, wind: 8, aurora: 0 },
}

export const skyNames = Object.keys(skies)

/** Keeps the sky of the scene up to date. Returns the picked sky, a way to pick another, and the live weather. */
export function useSky(scene, ready) {
  // Starts at night, which is kind to the eyes.
  const [picked, pick] = useState('Night')
  const [weather, setWeather] = useState(null)
  const live = useRef({ clouds: 0, snowing: false, wind: 8, aurora: 0 })

  useEffect(() => {
    if (!ready) return undefined
    const update = () => scene.current?.setSky(skies[picked] ?? { ...sunAt(new Date()), ...live.current })
    update()
    const timer = setInterval(update, 60000)
    return () => clearInterval(timer)
  }, [scene, ready, picked])

  useEffect(() => {
    if (!ready) return
    // Both are extras: without them, the live sky is simply calm and clear.
    fetchWeather()
      .then((now) => {
        const { clouds, snowing, wind } = now
        Object.assign(live.current, { clouds, snowing, wind })
        setWeather(now)
      })
      .catch((error) => console.warn('No live weather:', error.message))
    fetchAurora()
      .then((aurora) => Object.assign(live.current, { aurora }))
      .catch((error) => console.warn('No northern lights forecast:', error.message))
  }, [ready])

  return { picked, pick, weather }
}
