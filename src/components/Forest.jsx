import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowRight, KeyRound } from 'lucide-react'
import { projects } from '@/data/projects'
import { animateInView } from '@/lib/animateInView'
import { fetchAurora, fetchWeather, sunAt } from '@/lib/finland'
import { sound } from '@/lib/sound'
import { followTilt, tiltNeedsPermission } from '@/lib/tilt'

// The order of the walk; the places are set out in scene/path.js.
const stops = ['weclean', 'metroeval', 'opensound', 'cafeteria-simulator', 'bookish', 'coffee-machine'].map(
  (id) => projects.find((project) => project.id === id),
)
const STEPS = stops.length + 1

const skies = {
  Live: null,
  Night: { height: -20, azimuth: 0, clouds: 0, snowing: false, aurora: 0.75 },
  Sunrise: { height: 2.2, azimuth: 158, clouds: 0.1, snowing: false, aurora: 0 },
  Day: { height: 14, azimuth: 208, clouds: 0.15, snowing: true, aurora: 0 },
}

function readKeys() {
  try {
    return new Set(JSON.parse(localStorage.getItem('keys') ?? '[]'))
  } catch {
    return new Set()
  }
}

/** Opening scene: scrolling walks through a birch forest, past every project, and out into the snow. */
export default function Forest() {
  const section = useRef(null)
  const canvas = useRef(null)
  const scene = useRef(null)
  const pointer = useRef({ x: 0.25, y: 0.1, tilt: false })
  const live = useRef({ clouds: 0, snowing: false, wind: 8, aurora: 0 })
  const navigate = useNavigate()
  const [state, setState] = useState('loading') // loading, ready or failed
  const [stop, setStop] = useState(0) // 0 is the name, 1 to 6 the places, null in between
  const [light, setLight] = useState(false)
  const [out, setOut] = useState(false)
  const [sky, setSky] = useState('Live')
  const [weather, setWeather] = useState(null)
  const [keys, setKeys] = useState(readKeys)
  const [news, setNews] = useState(null)
  const [canTilt, setCanTilt] = useState(false)

  // Sky: live, or picked by the visitor.
  useEffect(() => {
    if (state !== 'ready') return undefined
    const update = () => {
      const { height, azimuth } = sunAt(new Date())
      scene.current.setSky(skies[sky] ?? { height, azimuth, ...live.current })
    }
    update()
    const timer = setInterval(update, 60000)
    Promise.allSettled([fetchWeather(), fetchAurora()]).then(([now, lights]) => {
      if (now.status === 'fulfilled') {
        live.current = {
          ...live.current,
          clouds: now.value.clouds,
          snowing: now.value.snowing,
          wind: now.value.wind,
        }
        setWeather(now.value)
      }
      if (lights.status === 'fulfilled') live.current.aurora = lights.value
      if (scene.current) update()
    })
    return () => clearInterval(timer)
  }, [state, sky])

  useEffect(() => {
    const view = section.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasCursor = window.matchMedia('(hover: hover)').matches
    const aim = pointer.current
    let steered = -9999
    let forest
    let stopLoop
    let stopTilt
    let sizeWatcher
    let gone = false
    let pen = null
    let looked = 0

    const onScreen = (e) => [
      (e.clientX / window.innerWidth) * 2 - 1,
      1 - (e.clientY / window.innerHeight) * 2,
    ]
    const inControl = (e) => e.target.closest?.('a, button')

    const move = (e) => {
      ;[aim.x, aim.y] = onScreen(e)
      steered = performance.now()
      if (!forest || e.pointerType !== 'mouse') return
      if (pen) {
        pen.moved ||= Math.hypot(e.clientX - pen.x, e.clientY - pen.y) > 6
        if (pen.moved) forest.drawAt(aim.x, aim.y)
      } else if (steered - looked > 90) {
        looked = steered
        view.dataset.over = forest.whatIsAt(aim.x, aim.y) ? 'thing' : ''
      }
    }
    const down = (e) => {
      if (!view.contains(e.target) || inControl(e)) return
      pen = { x: e.clientX, y: e.clientY, moved: false }
      move(e)
    }
    const up = () => {
      forest?.liftPen()
      // Kept until the click that follows, which must not open anything after drawing.
      setTimeout(() => (pen = null))
    }
    const click = (e) => {
      if (!forest || inControl(e) || pen?.moved) return
      const found = forest.whatIsAt(...onScreen(e))
      if (found?.key) forest.takeKey(found.key)
      else if (found?.place) navigate(`/projects/${found.place.id}`, { viewTransition: true })
    }

    const tilt = (x, y) => {
      aim.tilt = true
      aim.x = x
      aim.y = y
      steered = performance.now()
    }

    import('@/scene/forest')
      .then(({ createForest }) =>
        createForest(canvas.current, {
          small: window.innerWidth < 800,
          calm,
          found: readKeys(),
          onFootstep: () => sound.step(),
          onKey: (id) => {
            const all = readKeys().add(id)
            try {
              localStorage.setItem('keys', JSON.stringify([...all]))
            } catch {
              // Private browsing: the count then lasts until the page closes.
            }
            sound.chime(all.size)
            setKeys(all)
            setNews(all.size === STEPS - 1 ? 'all' : 'one')
            if (all.size === STEPS - 1) setSky('Night')
          },
        }),
      )
      .then((created) => {
        if (gone) return created.dispose()
        forest = created
        scene.current = created
        sizeWatcher = new ResizeObserver(forest.resize)
        sizeWatcher.observe(canvas.current)
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerdown', down)
        window.addEventListener('pointerup', up)
        view.addEventListener('click', click)
        if (!hasCursor) {
          if (tiltNeedsPermission()) setCanTilt(true)
          else stopTilt = followTilt(tilt)
        }
        stopLoop = animateInView(view, (ms) => {
          // Without a cursor the torch looks around by itself, until a finger or a tilt shows it where to go.
          if (!hasCursor && ms - steered > 1800) {
            const t = ms / 1000
            aim.tilt = false
            aim.x = calm ? 0.1 : 0.6 * Math.sin(t * 0.5)
            aim.y = calm ? 0 : 0.2 + 0.2 * Math.sin(t * 0.37)
          }
          const box = view.getBoundingClientRect()
          const step = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight))) * STEPS
          const near = Math.round(step)
          setStop(Math.abs(step - near) < 0.33 && near < STEPS ? near : null)
          setOut(step > 6.36)
          const bright = forest.render(ms, step, aim) > 0.55
          setLight(bright)
          // The header reads this to pick its colour.
          view.dataset.dark = bright ? '0' : '1'
        })
        setState('ready')
      })
      .catch((error) => {
        console.warn('The forest needs WebGL:', error.message)
        if (!gone) setState('failed')
      })

    view.tiltWith = () => {
      stopTilt?.()
      stopTilt = followTilt(tilt)
    }
    return () => {
      gone = true
      scene.current = null
      stopLoop?.()
      stopTilt?.()
      sizeWatcher?.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      view.removeEventListener('click', click)
      forest?.dispose()
    }
  }, [navigate])

  // The header picks its colour again when the sky changes.
  useEffect(() => {
    window.dispatchEvent(new Event('scroll'))
  }, [light])

  useEffect(() => {
    if (!news) return undefined
    const timer = setTimeout(() => setNews(null), news === 'all' ? 14000 : 3500)
    return () => clearTimeout(timer)
  }, [news, keys])

  const allowTilt = async () => {
    try {
      if ((await DeviceOrientationEvent.requestPermission()) === 'granted') section.current.tiltWith()
    } catch (error) {
      console.warn('Tilt:', error.message)
    }
    setCanTilt(false)
  }

  const goTo = (step) => {
    const { offsetTop, offsetHeight } = section.current
    window.scrollTo({
      top: offsetTop + ((offsetHeight - window.innerHeight) * step) / STEPS,
      behavior: 'smooth',
    })
  }

  return (
    <section
      className="forest"
      ref={section}
      data-state={state}
      data-dark="1"
      data-light={light || undefined}
      data-stop={stop ?? 'between'}
      data-out={out || undefined}
      style={{ '--steps': STEPS }}
    >
      <div className="forestView">
        <canvas ref={canvas} aria-hidden="true" />
        <h1>
          Tanvir <span>Nibir</span>
        </h1>

        <div className="forestFoot">
          <div className="forestIntro" data-on={stop === 0 || undefined}>
            <p>I build apps for phones and the web.</p>
            <p className="forestActions">
              <button type="button" className="button" onClick={() => goTo(1)}>
                Walk in <ArrowDown size={20} aria-hidden="true" />
              </button>
              <a href="#hello">Skip the walk</a>
            </p>
          </div>

          <ol className="stops" aria-label="Projects along the path">
            {stops.map((project, i) => (
              <li key={project.id} data-on={stop === i + 1 || undefined}>
                <h2>{project.name}</h2>
                <p>{project.line}</p>
                <Link to={`/projects/${project.id}`} className="button" viewTransition>
                  Open <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>

          <div className="forestTools">
            <p className="keyCount" title="Six keys hang in the trees. Click the ones you find.">
              <KeyRound size={18} aria-hidden="true" /> {keys.size} of {stops.length} keys
            </p>
            {canTilt && (
              <button type="button" onClick={allowTilt}>
                Aim by tilting
              </button>
            )}
            <div className="skies" role="group" aria-label="Sky">
              {Object.keys(skies).map((name) => (
                <button key={name} type="button" aria-pressed={sky === name} onClick={() => setSky(name)}>
                  {name === 'Live' && weather
                    ? `Helsinki now, ${weather.temperature} °C, ${weather.words}`
                    : name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="forestNews" role="status">
          {news === 'one' && `Key found. ${stops.length - keys.size} to go.`}
          {news === 'all' && (
            <>
              All six keys. The northern lights are yours. <Link to="/contact">Tell me you found them</Link>
            </>
          )}
        </p>
      </div>
    </section>
  )
}
