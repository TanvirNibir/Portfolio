import { useEffect, useRef, useState } from 'react'
import { projects } from '@/content/projects'

const coverOf = Object.fromEntries(projects.map((project) => [project.id, project.cover]))

/** Shows the picture of a project next to the cursor while it is over a skill. */
export default function SkillPeek() {
  const frame = useRef(null)
  const [shown, setShown] = useState(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const at = { x: 0, y: 0, toX: 0, toY: 0 }
    let running = 0

    const follow = () => {
      at.x += (at.toX - at.x) * (calm ? 1 : 0.14)
      at.y += (at.toY - at.y) * (calm ? 1 : 0.14)
      frame.current.style.translate = `${at.x}px ${at.y}px`
      frame.current.style.rotate = `${Math.max(-7, Math.min(7, (at.toX - at.x) * 0.05))}deg`
      running = Math.abs(at.toX - at.x) + Math.abs(at.toY - at.y) > 0.3 ? requestAnimationFrame(follow) : 0
    }
    const move = (e) => {
      at.toX = Math.min(e.clientX + 28, window.innerWidth - 380)
      at.toY = Math.min(e.clientY - 60, window.innerHeight - 250)
      setShown(e.target.closest?.('[data-peek]')?.dataset.peek ?? null)
      if (!running) running = requestAnimationFrame(follow)
    }
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(running)
    }
  }, [])

  return (
    <div className="peek" ref={frame} data-on={shown || undefined} aria-hidden="true">
      {projects.map(({ id }) => (
        <img
          key={id}
          src={`/images/covers/small/${coverOf[id]}`}
          alt=""
          loading="lazy"
          data-on={shown === id || undefined}
        />
      ))}
    </div>
  )
}
