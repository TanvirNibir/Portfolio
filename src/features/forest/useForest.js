import { useEffect, useRef, useState } from 'react'
import { animateInView } from '@/lib/animateInView'
import { followTilt, tiltNeedsPermission } from './tilt'

const wants = (query) => window.matchMedia(query).matches

/** Position of a pointer event from -1 to 1, with y pointing up. */
const onScreen = (e) => [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2]

/**
 * Runs the forest in a canvas and connects it to scrolling, the pointer and the tilt of a phone.
 *
 * `events` are called for `onFootstep()`, `onKey(id)` and `onOpen(projectId)`. The result holds a ref to the scene and
 * everything the page needs to know about it.
 */
export function useForest({ section, canvas, steps, found, events }) {
  const scene = useRef(null)
  const latest = useRef(events)
  const startTilt = useRef(null)
  const [state, setState] = useState('loading') // loading, ready or failed
  const [stop, setStop] = useState(0) // 0 is the name, then the places, and null in between
  const [light, setLight] = useState(false) // daylight, which needs dark text
  const [leaving, setLeaving] = useState(false)
  const [canTilt, setCanTilt] = useState(false)

  useEffect(() => {
    latest.current = events
  })

  useEffect(() => {
    const view = section.current
    const calm = wants('(prefers-reduced-motion: reduce)')
    const hasCursor = wants('(hover: hover)')
    const pointer = { x: 0.25, y: 0.1, tilt: false }
    const cleanups = []
    let steeredAt = -Infinity
    let lookedAt = 0
    let press = null
    let gone = false

    const steer = (x, y, tilt) => {
      Object.assign(pointer, { x, y, tilt })
      steeredAt = performance.now()
    }
    /** Without a cursor the torch looks around by itself, until a finger or a tilt shows it where to go. */
    const wander = (ms) => {
      if (hasCursor || ms - steeredAt < 1800) return
      const t = ms / 1000
      pointer.tilt = false
      pointer.x = calm ? 0.1 : 0.6 * Math.sin(t * 0.5)
      pointer.y = calm ? 0 : 0.2 + 0.2 * Math.sin(t * 0.37)
    }

    const connect = (forest) => {
      const isControl = (e) => e.target.closest?.('a, button')
      const listen = (target, type, handler) => {
        target.addEventListener(type, handler)
        cleanups.push(() => target.removeEventListener(type, handler))
      }
      listen(window, 'pointermove', (e) => {
        steer(...onScreen(e), false)
        if (e.pointerType !== 'mouse') return
        if (press) {
          press.moved ||= Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6
          if (press.moved) forest.drawAt(pointer.x, pointer.y)
        } else if (steeredAt - lookedAt > 90) {
          lookedAt = steeredAt
          view.dataset.over = forest.whatIsAt(pointer.x, pointer.y) ? 'thing' : ''
        }
      })
      listen(view, 'pointerdown', (e) => {
        if (isControl(e)) return
        press = { x: e.clientX, y: e.clientY, moved: false }
        steer(...onScreen(e), false)
      })
      listen(window, 'pointerup', () => {
        forest.liftPen()
        // Kept until the click that follows, which must not open anything after drawing.
        setTimeout(() => (press = null))
      })
      listen(view, 'click', (e) => {
        if (isControl(e) || press?.moved) return
        const thing = forest.whatIsAt(...onScreen(e))
        if (thing?.key) forest.takeKey(thing.key)
        else if (thing?.place) latest.current.onOpen(thing.place.id)
      })
    }

    const run = (forest) => {
      const sizes = new ResizeObserver(forest.resize)
      sizes.observe(canvas.current)
      cleanups.push(() => sizes.disconnect())
      cleanups.push(
        animateInView(view, (ms) => {
          wander(ms)
          const { top, height } = view.getBoundingClientRect()
          const progress = Math.min(1, Math.max(0, -top / (height - window.innerHeight)))
          const step = progress * steps
          const nearest = Math.round(step)
          setStop(Math.abs(step - nearest) < 0.33 && nearest < steps ? nearest : null)
          setLeaving(step > steps - 0.64)
          setLight(forest.render(ms, step, pointer) > 0.55)
        }),
      )
    }

    startTilt.current = () => cleanups.push(followTilt((x, y) => steer(x, y, true)))

    // Loaded on demand: three.js is by far the largest part of the site.
    import('./scene')
      .then(({ createForest }) =>
        createForest(canvas.current, {
          small: window.innerWidth < 800,
          calm,
          found,
          onFootstep: () => latest.current.onFootstep(),
          onKey: (id) => latest.current.onKey(id),
        }),
      )
      .then((forest) => {
        if (gone) {
          forest.dispose()
          return
        }
        scene.current = forest
        cleanups.push(forest.dispose)
        connect(forest)
        run(forest)
        if (!hasCursor) {
          if (tiltNeedsPermission()) setCanTilt(true)
          else startTilt.current()
        }
        setState('ready')
      })
      .catch((error) => {
        console.warn('The forest needs WebGL:', error.message)
        if (!gone) setState('failed')
      })

    return () => {
      gone = true
      scene.current = null
      // Backwards, so the scene itself goes after everything that uses it.
      for (const cleanup of cleanups.splice(0).reverse()) cleanup()
    }
    // The scene is built once. What changes later reaches it through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const allowTilt = async () => {
    setCanTilt(false)
    try {
      if ((await DeviceOrientationEvent.requestPermission()) === 'granted') startTilt.current()
    } catch (error) {
      console.warn('No tilting:', error.message)
    }
  }

  return { scene, state, stop, light, leaving, canTilt, allowTilt }
}
