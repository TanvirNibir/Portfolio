import { useEffect, useRef } from 'react'
import { animateInView } from '@/lib/animateInView'

const LINES = 34

/**
 * Backdrop of the OpenSound panel: sound waves that swell towards the cursor. On touch screens the swell wanders by itself,
 * and with reduced motion the waves only drift slowly.
 */
export default function SoundWaves() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasCursor = window.matchMedia('(hover: hover)').matches
    const speed = calm ? 0.3 : 1
    const pointer = { x: 0.62, y: 0.5, tx: 0.62, ty: 0.5 }
    let width = 0
    let height = 0

    const draw = (ms) => {
      const t = (ms / 1000) * speed
      if (!hasCursor && !calm) {
        pointer.tx = 0.5 + 0.4 * Math.sin(t * 0.45)
        pointer.ty = 0.5 + 0.3 * Math.sin(t * 0.7)
      }
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'
      const step = Math.max(8, width / 150)
      const swell = 0.75 + (0.5 - Math.abs(pointer.y - 0.5)) * 0.9

      for (let i = 0; i < LINES; i++) {
        const k = i / (LINES - 1)
        const amp = height * (0.05 + 0.2 * k) * swell
        ctx.beginPath()
        for (let x = -step; x <= width + step; x += step) {
          const u = x / width
          const envelope = Math.exp(-(((u - pointer.x) / 0.34) ** 2)) * 0.85 + 0.15
          const wave =
            Math.sin(u * 7 + t * 0.55 + k * 2.4) * 0.6 +
            Math.sin(u * 13 - t * 0.8 + k * 3.6) * 0.28 +
            Math.sin(u * 23 + t * 1.2 + k * 1.5) * 0.12
          ctx.lineTo(x, height * 0.58 + wave * amp * envelope)
        }
        ctx.strokeStyle = `hsla(${252 + k * 42}, 90%, ${60 + k * 10}%, ${0.05 + 0.2 * Math.sin(k * Math.PI)})`
        ctx.lineWidth = 1.1
        ctx.stroke()
      }
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const move = (e) => {
      const box = canvas.getBoundingClientRect()
      pointer.tx = (e.clientX - box.left) / box.width
      pointer.ty = (e.clientY - box.top) / box.height
    }

    const sizeWatcher = new ResizeObserver(resize)
    sizeWatcher.observe(canvas)
    const stop = animateInView(canvas, draw)
    if (hasCursor && !calm) window.addEventListener('pointermove', move)

    return () => {
      stop()
      sizeWatcher.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return <canvas ref={ref} className="waves" aria-hidden="true" />
}
