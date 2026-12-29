import { useEffect, useRef } from 'react'
import { toolKinds } from '@/data/skills'
import { animateInView } from '@/lib/animateInView'

// Mix the kinds, so neighbouring bubbles differ in colour.
const bubbles = toolKinds
  .flatMap(({ id, tools }) => tools.map((name, i) => ({ name, kind: id, order: (i + 0.5) / tools.length })))
  .sort((a, b) => a.order - b.order)

/** Bubbles that drift, bump into each other and move out of the way of the cursor or finger. */
export default function ToolBubbles() {
  const boxRef = useRef(null)

  useEffect(() => {
    const box = boxRef.current
    const nodes = [...box.children]
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: -999, y: -999 }
    let width = 0
    let height = 0
    let balls = []

    const place = () => {
      width = box.clientWidth
      height = box.clientHeight
      const cols = Math.max(3, Math.round(Math.sqrt((nodes.length * width) / height)))
      const rows = Math.ceil(nodes.length / cols)
      balls = nodes.map((node, i) => {
        const angle = i * 2.4
        return {
          node,
          r: node.offsetWidth / 2,
          x: ((i % cols) + 0.5) * (width / cols),
          y: (Math.floor(i / cols) + 0.5) * (height / rows),
          vx: Math.cos(angle) * 0.35,
          vy: Math.sin(angle) * 0.35,
        }
      })
      for (let i = 0; i < 60; i++) step()
      paint()
    }

    const step = () => {
      for (const b of balls) {
        const dx = b.x - pointer.x
        const dy = b.y - pointer.y
        const d = Math.hypot(dx, dy) || 1
        const reach = b.r + 90
        if (d < reach) {
          const push = ((reach - d) / reach) * 0.9
          b.vx += (dx / d) * push
          b.vy += (dy / d) * push
        }
        const speed = Math.hypot(b.vx, b.vy) || 0.01
        const wanted = speed > 0.35 ? speed * 0.965 : 0.35
        b.vx *= wanted / speed
        b.vy *= wanted / speed
        b.x += b.vx
        b.y += b.vy
      }
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i]
          const b = balls[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const d = Math.hypot(dx, dy) || 1
          const overlap = a.r + b.r + 6 - d
          if (overlap <= 0) continue
          const nx = dx / d
          const ny = dy / d
          a.x -= (nx * overlap) / 2
          a.y -= (ny * overlap) / 2
          b.x += (nx * overlap) / 2
          b.y += (ny * overlap) / 2
          const impact = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
          if (impact > 0) {
            a.vx -= impact * nx
            a.vy -= impact * ny
            b.vx += impact * nx
            b.vy += impact * ny
          }
        }
      }
      for (const b of balls) {
        if (b.x < b.r || b.x > width - b.r) b.vx = Math.abs(b.vx) * (b.x < b.r ? 1 : -1)
        if (b.y < b.r || b.y > height - b.r) b.vy = Math.abs(b.vy) * (b.y < b.r ? 1 : -1)
        b.x = Math.min(Math.max(b.x, b.r), width - b.r)
        b.y = Math.min(Math.max(b.y, b.r), height - b.r)
      }
    }

    const paint = () => {
      for (const b of balls) b.node.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px)`
    }

    const move = (e) => {
      const rect = box.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
    }
    const leave = () => {
      pointer.x = -999
      pointer.y = -999
    }

    const sizeWatcher = new ResizeObserver(place)
    sizeWatcher.observe(box)
    const stop = still
      ? undefined
      : animateInView(box, () => {
          step()
          paint()
        })
    box.addEventListener('pointerdown', move)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerleave', leave)
    box.addEventListener('pointercancel', leave)

    return () => {
      stop?.()
      sizeWatcher.disconnect()
      box.removeEventListener('pointerdown', move)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
      box.removeEventListener('pointercancel', leave)
    }
  }, [])

  return (
    <>
      <ul className="bubbleKey">
        {toolKinds.map(({ id, label }) => (
          <li key={id} data-kind={id}>
            {label}
          </li>
        ))}
      </ul>
      <ul className="bubbles" ref={boxRef}>
        {bubbles.map(({ name, kind }) => (
          <li key={name} data-kind={kind}>
            {name}
          </li>
        ))}
      </ul>
    </>
  )
}
