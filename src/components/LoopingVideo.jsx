import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Muted looping clip that plays while it is on screen.
 * Phones can block this (battery saver, for example), and then it shows normal play controls.
 */
export default function LoopingVideo({ controls = false, ...props }) {
  const ref = useRef(null)
  const still = useReducedMotion()
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    const video = ref.current
    // React sets `muted` too late for iOS, which only lets muted videos start by themselves.
    video.muted = true
    video.setAttribute('muted', '')
    if (still) return undefined

    const watcher = new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1].isIntersecting) {
        video.pause()
        return
      }
      video.play().catch((error) => {
        // AbortError only means it was paused again before it started.
        if (error.name !== 'AbortError') setBlocked(true)
      })
    })
    watcher.observe(video)
    return () => watcher.disconnect()
  }, [still])

  return <video ref={ref} loop muted playsInline controls={controls || still || blocked} {...props} />
}
