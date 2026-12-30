import { useEffect, useRef, useState } from 'react'
import { animateInView } from '@/lib/animateInView'
import { createCafeteria, defaults, stationNames } from '@/lib/cafeteria'

const colours = { grill: '#ff6a45', vegan: '#5fc088', normal: '#6d9df0' }
// Positions as shares of the drawing, for wide and for narrow screens.
const wide = {
  door: [0.02, 0.5],
  grill: [0.34, 0.18],
  vegan: [0.34, 0.5],
  normal: [0.34, 0.82],
  self: [0.64, 0.18],
  cashier1: [0.64, 0.5],
  cashier2: [0.64, 0.82],
  coffee: [0.9, 0.34],
  exit: [1.06, 0.66],
}
const narrow = {
  door: [0.5, 0],
  grill: [0.3, 0.13],
  vegan: [0.62, 0.13],
  normal: [0.94, 0.13],
  self: [0.3, 0.45],
  cashier1: [0.62, 0.45],
  cashier2: [0.94, 0.45],
  coffee: [0.5, 0.78],
  exit: [0.5, 1.1],
}

const sliders = [
  { key: 'arrivals', label: 'Students per hour', min: 40, max: 480, step: 10 },
  { key: 'grill', label: 'Seconds at the grill', min: 10, max: 120, step: 5 },
  { key: 'cashier', label: 'Seconds at a cashier', min: 5, max: 60, step: 1 },
  { key: 'capacity', label: 'Longest queue allowed', min: 3, max: 30, step: 1 },
]

const clock = (seconds) =>
  `${11 + Math.floor(seconds / 3600)}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')}`

function verdict(cafeteria) {
  const worst = Object.values(cafeteria.stations).sort((a, b) => b.queue.length - a.queue.length)[0]
  if (cafeteria.time < 240) return 'Lunch has just started.'
  if (worst.queue.length < 5) return 'Lunch is running smoothly.'
  return `${stationNames[worst.id]} is holding everyone up, with ${worst.queue.length} in line.`
}

/** The Cafeteria Simulator, playable: every dot is a student. */
export default function CafeteriaDemo() {
  const canvas = useRef(null)
  const settings = useRef({ ...defaults })
  const cafeteria = useRef(null)
  const running = useRef(true)
  const [values, setValues] = useState(defaults)
  const [paused, setPaused] = useState(false)
  const [report, setReport] = useState(null)
  cafeteria.current ??= createCafeteria(settings.current)

  const change = (key, value) => {
    settings.current[key] = value
    setValues({ ...settings.current })
  }
  const restart = () => {
    cafeteria.current = createCafeteria(settings.current)
    running.current = true
    setPaused(false)
  }

  useEffect(() => {
    const element = canvas.current
    const ctx = element.getContext('2d')
    const places = new Map() // where each dot is on screen
    let width = 0
    let height = 0
    let last = 0
    let told = 0
    let known = cafeteria.current

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = element.clientWidth
      height = element.clientHeight
      element.width = width * ratio
      element.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const sizeWatcher = new ResizeObserver(resize)
    sizeWatcher.observe(element)

    const stop = animateInView(element, (ms) => {
      const elapsed = Math.min(0.1, (ms - last) / 1000)
      last = ms
      const now = cafeteria.current
      if (now !== known) {
        places.clear()
        known = now
      }
      if (running.current) now.advance(elapsed * 45)

      const slim = width < 560
      const layout = slim ? narrow : wide
      const at = (id) => [layout[id][0] * width, layout[id][1] * height]
      const dot = slim ? 4 : 5.5
      ctx.clearRect(0, 0, width, height)
      ctx.font = `600 ${slim ? 13 : 16}px 'Schibsted Grotesk Variable', sans-serif`
      ctx.textAlign = slim ? 'right' : 'left'

      for (const station of Object.values(now.stations)) {
        const [x, y] = at(station.id)
        const off =
          (station.id === 'self' && !settings.current.selfService) ||
          (station.id === 'coffee' && !settings.current.coffeeBar)
        ctx.globalAlpha = off ? 0.25 : 1
        ctx.fillStyle = station.queue.length > 8 ? '#ff6a45' : '#e4e3dd'
        const size = slim ? 14 : 20
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
        ctx.fillStyle = '#e4e3dd'
        ctx.fillText(stationNames[station.id], x + (slim ? size / 2 : -size / 2), y - size)
        ctx.globalAlpha = 1
      }

      const seen = new Set()
      const place = (student, x, y) => {
        seen.add(student.id)
        const [startX, startY] = at('door')
        const spot = places.get(student.id) ?? { x: startX, y: startY }
        const pull = 1 - Math.exp(-elapsed * 5)
        spot.x += (x - spot.x) * pull
        spot.y += (y - spot.y) * pull
        places.set(student.id, spot)
        ctx.fillStyle = colours[student.meal]
        ctx.beginPath()
        ctx.arc(spot.x, spot.y, dot, 0, 7)
        ctx.fill()
      }
      for (const station of Object.values(now.stations)) {
        const [x, y] = at(station.id)
        // Queues fold into rows, away from the counter.
        const perRow = slim ? 6 : Math.max(6, Math.floor((width * 0.22) / (dot * 2.7)))
        station.queue.forEach((student, i) => {
          const column = i % perRow
          const row = Math.floor(i / perRow)
          if (slim) place(student, x - column * dot * 2.7, y + 18 + row * dot * 2.7)
          else place(student, x - 24 - column * dot * 2.7, y + row * dot * 2.7)
        })
      }
      for (const student of now.students.values())
        if (student.station === 'exit') place(student, ...at('exit'))
      for (const id of places.keys()) if (!seen.has(id)) places.delete(id)

      if (ms - told > 400) {
        told = ms
        const { stats, time } = now
        setReport({
          verdict: verdict(now),
          clock: clock(time),
          perHour: time > 60 ? Math.round(stats.served / (time / 3600)) : 0,
          inside: stats.served ? Math.max(1, Math.round(stats.timeInside / stats.served / 60)) : 0,
          longest: stats.longest,
          turnedAway: stats.turnedAway,
        })
      }
    })

    return () => {
      stop()
      sizeWatcher.disconnect()
    }
  }, [])

  return (
    <div className="cafeteria">
      <div className="cafeteriaTop">
        <p className="cafeteriaVerdict">{report?.verdict}</p>
        <p>{report?.clock}</p>
      </div>
      <canvas ref={canvas} role="img" aria-label="Students moving between the stations of a cafeteria" />
      <div className="cafeteriaControls">
        {sliders.map(({ key, label, ...range }) => (
          <label key={key}>
            <span>
              {label} <b>{values[key]}</b>
            </span>
            <input
              type="range"
              {...range}
              value={values[key]}
              onChange={(e) => change(key, Number(e.target.value))}
            />
          </label>
        ))}
        <div className="modes">
          <button
            type="button"
            aria-pressed={values.selfService}
            onClick={() => change('selfService', !values.selfService)}
          >
            Self-service
          </button>
          <button
            type="button"
            aria-pressed={values.coffeeBar}
            onClick={() => change('coffeeBar', !values.coffeeBar)}
          >
            Coffee
          </button>
          <button
            type="button"
            onClick={() => {
              running.current = paused
              setPaused(!paused)
            }}
          >
            {paused ? 'Continue' : 'Pause'}
          </button>
          <button type="button" onClick={restart}>
            Start over
          </button>
        </div>
      </div>
      <dl className="cafeteriaNumbers">
        <div>
          <dd>{report?.perHour ?? 0}</dd>
          <dt>served per hour</dt>
        </div>
        <div>
          <dd>{report?.inside ?? 0} min</dd>
          <dt>average visit</dt>
        </div>
        <div>
          <dd>{report?.longest ?? 0}</dd>
          <dt>longest queue</dt>
        </div>
        <div>
          <dd>{report?.turnedAway ?? 0}</dd>
          <dt>turned away</dt>
        </div>
      </dl>
    </div>
  )
}
