import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'

/** Starts leaning back like a screen on a desk and straightens up as it scrolls into view. */
export default function Tilt({ children, className }) {
  const ref = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center 0.55'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  const rotateX = useTransform(progress, [0, 1], [24, 0])
  const scale = useTransform(progress, [0, 1], [0.9, 1])

  return (
    <div ref={ref} className={className} style={{ perspective: 1300 }}>
      <motion.div style={still ? undefined : { rotateX, scale, transformOrigin: '50% 100%' }}>
        {children}
      </motion.div>
    </div>
  )
}
