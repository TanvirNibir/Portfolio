import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, KeyRound } from 'lucide-react'
import PageLink from '@/components/PageLink'
import { projects } from '@/content/projects'
import { sound } from '@/lib/sound'
import { useGo } from '@/lib/useGo'
import { readKeys, saveKeys } from './foundKeys'
import { stops } from './scene/path'
import { skyNames, useSky } from './skies'
import { useForest } from './useForest'

const places = stops.map(({ id }) => projects.find((project) => project.id === id))
// The name, one step for each place, and the way out.
const STEPS = places.length + 1

/** Opening of the home page: scrolling walks through a birch forest, past every project, and out into the dark. */
export default function Forest() {
  const section = useRef(null)
  const canvas = useRef(null)
  const go = useGo()
  const [keys, setKeys] = useState(readKeys)
  const [news, setNews] = useState(null)
  const foundAll = keys.size === places.length

  const { scene, state, stop, light, leaving, canTilt, allowTilt } = useForest({
    section,
    canvas,
    steps: STEPS,
    found: keys,
    events: {
      onFootstep: sound.step,
      onOpen: (id) => go(`/projects/${id}`),
      onKey: (id) => {
        const all = new Set(keys).add(id)
        saveKeys(all)
        setKeys(all)
        setNews({ count: all.size })
        sound.chime(all.size)
        // The northern lights are the reward.
        if (all.size === places.length) sky.pick('Night')
      },
    },
  })
  const sky = useSky(scene, state === 'ready')

  useEffect(() => {
    if (!news) return undefined
    const timer = setTimeout(() => setNews(null), foundAll ? 14000 : 3500)
    return () => clearTimeout(timer)
  }, [news, foundAll])

  // The header reads `data-light` when the page scrolls. The sky can also change while it stands still.
  useEffect(() => {
    window.dispatchEvent(new Event('scroll'))
  }, [light])

  const walkIn = () => {
    const { offsetTop, offsetHeight } = section.current
    window.scrollTo({ top: offsetTop + (offsetHeight - window.innerHeight) / STEPS, behavior: 'smooth' })
  }

  return (
    <section
      className="forest"
      ref={section}
      data-state={state}
      data-light={light || undefined}
      data-stop={stop ?? 'between'}
      data-out={leaving || undefined}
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
              <button type="button" className="button" onClick={walkIn}>
                Walk in <ArrowDown size={20} aria-hidden="true" />
              </button>
              <a href="#hello">Skip the walk</a>
            </p>
          </div>

          <ol className="stops" aria-label="Projects along the path">
            {places.map((project, i) => (
              <li key={project.id} data-on={stop === i + 1 || undefined}>
                <h2>{project.name}</h2>
                <p>{project.line}</p>
                <PageLink to={`/projects/${project.id}`} className="button">
                  Open <ArrowRight size={20} aria-hidden="true" />
                </PageLink>
              </li>
            ))}
          </ol>

          <div className="forestTools">
            <p className="keyCount" title="Six keys hang in the trees. Click the ones you find.">
              <KeyRound size={18} aria-hidden="true" /> {keys.size} of {places.length} keys
            </p>
            {canTilt && (
              <button type="button" onClick={allowTilt}>
                Aim by tilting
              </button>
            )}
            <div className="skies" role="group" aria-label="Sky">
              {skyNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={sky.picked === name}
                  onClick={() => sky.pick(name)}
                >
                  {name === 'Live' && sky.weather
                    ? `Helsinki now, ${sky.weather.temperature} °C, ${sky.weather.words}`
                    : name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="forestNews" role="status">
          {news && !foundAll && `Key found. ${places.length - news.count} to go.`}
          {news && foundAll && (
            <>
              All six keys. The northern lights are yours.{' '}
              <PageLink to="/contact">Tell me you found them</PageLink>
            </>
          )}
        </p>
      </div>
    </section>
  )
}
