import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

/** Project picture that drifts a little inside its frame while the page scrolls. `named` marks the big one on its page. */
export default function Cover({ project, eager = false, named = false }) {
  const ref = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%'])

  return (
    <div className={named ? 'cover isMain' : 'cover'} ref={ref}>
      <motion.img
        src={`/images/covers/${project.cover}`}
        srcSet={`/images/covers/small/${project.cover} 900w, /images/covers/${project.cover} 1800w`}
        sizes="(max-width: 48rem) 100vw, 95vw"
        width="1800"
        height="1125"
        alt={project.coverAlt}
        loading={eager ? undefined : 'lazy'}
        style={still ? undefined : { y, scale: 1.11 }}
      />
    </div>
  )
}
