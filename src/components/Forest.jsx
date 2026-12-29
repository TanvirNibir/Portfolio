import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { animateInView } from '@/lib/animateInView'

/** Opening scene: scrolling walks through a birch forest at night and out into the snow. */
export default function Forest() {
  const section = useRef(null)
  const canvas = useRef(null)
  const foot = useRef(null)
  const [state, setState] = useState('loading') // loading, ready or failed

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasCursor = window.matchMedia('(hover: hover)').matches
    const pointer = { x: 0.25, y: 0.1 }
    let touchedAt = -9999
    let forest
    let stop
    let sizeWatcher
    let gone = false

    const point = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = 1 - (e.clientY / window.innerHeight) * 2
      touchedAt = performance.now()
    }

    import('@/scene/forest')
      .then(({ createForest }) => createForest(canvas.current, { small: window.innerWidth < 800, calm }))
      .then((created) => {
        if (gone) return created.dispose()
        forest = created
        sizeWatcher = new ResizeObserver(forest.resize)
        sizeWatcher.observe(canvas.current)
        window.addEventListener('pointermove', point)
        window.addEventListener('pointerdown', point)
        stop = animateInView(section.current, (ms) => {
          // Without a cursor the torch looks around by itself, until a finger shows it where to go.
          if (!hasCursor && ms - touchedAt > 1800) {
            const t = ms / 1000
            pointer.x = calm ? 0.1 : 0.55 * Math.sin(t * 0.5)
            pointer.y = calm ? 0 : 0.2 + 0.2 * Math.sin(t * 0.37)
          }
          const box = section.current.getBoundingClientRect()
          const progress = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)))
          foot.current.style.opacity = Math.max(0, 1 - progress * 3)
          forest.render(ms, progress, pointer)
        })
        setState('ready')
      })
      .catch((error) => {
        console.warn('The forest needs WebGL:', error.message)
        if (!gone) setState('failed')
      })

    return () => {
      gone = true
      stop?.()
      sizeWatcher?.disconnect()
      window.removeEventListener('pointermove', point)
      window.removeEventListener('pointerdown', point)
      forest?.dispose()
    }
  }, [])

  return (
    <section className="forest" ref={section} data-state={state} data-dark="0.4">
      <div className="forestView">
        <canvas ref={canvas} aria-hidden="true" />
        <h1>Tanvir Nibir</h1>
        <div className="forestFoot" ref={foot}>
          <p>I build apps for phones and the web.</p>
          <p className="forestHint">
            Walk in <ArrowDown size={20} aria-hidden="true" />
          </p>
        </div>
      </div>
    </section>
  )
}
