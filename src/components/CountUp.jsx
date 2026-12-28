import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

export default function CountUp({ value, decimals = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const still = useReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView) return undefined
    if (still) {
      setShown(value)
      return undefined
    }
    const run = animate(0, value, { duration: 1.4, ease: 'easeOut', onUpdate: setShown })
    return () => run.stop()
  }, [inView, still, value])

  return <span ref={ref}>{shown.toFixed(decimals)}</span>
}
