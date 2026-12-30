import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { animateInView } from '@/lib/animateInView'
import { sound } from '@/lib/sound'
import PacketDemo from './PacketDemo'

// How much of the outside sound reaches the ears in each mode.
const heard = { anc: 0.04, ambient: 1, off: 0.5 }

/** Headphones to turn around, in a stream of sound that changes with the noise control mode. */
export default function HeadphonesDemo() {
  const box = useRef(null)
  const waves = useRef(null)
  const model = useRef(null)
  const mode = useRef('anc')
  const [failed, setFailed] = useState(false)
  const audible = useSyncExternalStore(sound.subscribe, () => sound.on)

  useEffect(() => {
    const stage = box.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = waves.current.getContext('2d')
    const spin = { x: 0.06, y: -0.55, speed: calm ? 0 : 0.25 }
    let headphones
    let held = null
    let level = heard.anc
    let last = 0
    let gone = false

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      waves.current.width = stage.clientWidth * ratio
      waves.current.height = stage.clientHeight * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      headphones?.resize()
    }
    const sizeWatcher = new ResizeObserver(resize)
    sizeWatcher.observe(stage)

    const down = (e) => {
      held = { x: e.clientX, y: e.clientY }
      stage.setPointerCapture(e.pointerId)
    }
    const move = (e) => {
      if (!held) return
      spin.speed = (e.clientX - held.x) * 0.5
      spin.y += (e.clientX - held.x) * 0.009
      spin.x = Math.min(0.9, Math.max(-0.6, spin.x + (e.clientY - held.y) * 0.006))
      held = { x: e.clientX, y: e.clientY }
    }
    const up = () => (held = null)
    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerup', up)
    stage.addEventListener('pointercancel', up)

    const stop = animateInView(stage, (ms) => {
      const elapsed = Math.min(0.1, (ms - last) / 1000)
      last = ms
      const t = (ms / 1000) * (calm ? 0.2 : 1)
      level += (heard[mode.current] - level) * (1 - Math.exp(-elapsed * 3.5))
      if (!held) {
        spin.y += spin.speed * elapsed
        spin.speed += ((calm ? 0 : 0.25) - spin.speed) * (1 - Math.exp(-elapsed * 2))
      }

      const { clientWidth: width, clientHeight: height } = stage
      ctx.clearRect(0, 0, width, height)
      const step = Math.max(5, width / 220)
      for (let i = 0; i < 26; i++) {
        const k = i / 25
        ctx.beginPath()
        for (let x = 0; x <= width + step; x += step) {
          const u = x / width
          // Inside the headphones only the share that gets through is left.
          const quiet = Math.exp(-(((u - 0.5) / 0.23) ** 4))
          const swell = (1 - quiet * (1 - level)) * (0.35 + 0.65 * Math.sin(k * Math.PI))
          const wave =
            Math.sin(u * 16 - t * 2.4 + k * 2.2) * 0.6 +
            Math.sin(u * 37 - t * 3.6 + k * 4) * 0.28 +
            Math.sin(u * 71 - t * 5) * 0.12
          ctx.lineTo(x, height * (0.24 + 0.52 * k) + wave * height * 0.07 * swell)
        }
        ctx.strokeStyle = `rgba(255, 106, 69, ${0.12 + 0.3 * Math.sin(k * Math.PI)})`
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
      headphones?.render(spin)
    })

    import('@/scene/headphones')
      .then(({ createHeadphones }) => createHeadphones(model.current))
      .then((created) => {
        if (gone) return created.dispose()
        headphones = created
        headphones.resize()
        stage.dataset.ready = ''
      })
      .catch((error) => {
        console.warn('The headphones need WebGL:', error.message)
        if (!gone) setFailed(true)
      })

    return () => {
      gone = true
      stop()
      sizeWatcher.disconnect()
      headphones?.dispose()
      sound.reset()
    }
  }, [])

  const change = (next) => {
    mode.current = next
    sound.setCancelling(next)
  }

  return (
    <div className="headphones">
      <div className="headphonesStage" ref={box}>
        <canvas ref={waves} aria-hidden="true" />
        {!failed && <canvas ref={model} role="img" aria-label="Headphones, drag to turn them" />}
        <p>Drag to turn</p>
        <button
          type="button"
          className="button"
          onClick={() => {
            sound.toggle()
            sound.setCancelling(mode.current)
          }}
        >
          {audible ? 'Sound off' : 'Listen'} {audible ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>
      <PacketDemo onMode={change} />
    </div>
  )
}
