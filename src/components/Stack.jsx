import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

function Sheet({ project, index, count, progress }) {
  const still = useReducedMotion()
  // Each picture shrinks back a little while the next one slides over it.
  const scale = useTransform(progress, [index / count, 1], [1, 1 - (count - 1 - index) * 0.06])

  return (
    <li>
      <motion.div style={still ? undefined : { scale }}>
        <Link to={`/projects#${project.id}`}>
          <img
            src={`/images/covers/${project.cover}`}
            srcSet={`/images/covers/small/${project.cover} 900w, /images/covers/${project.cover} 1800w`}
            sizes="(max-width: 48rem) 100vw, 70vw"
            width="1800"
            height="1125"
            alt={project.coverAlt}
            loading="lazy"
          />
          <span className="sheetName">
            {project.name} <small>{project.line}</small>
          </span>
        </Link>
      </motion.div>
    </li>
  )
}

/** Pictures that pile up on top of each other while scrolling. */
export default function Stack({ projects }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <ul className="stack" ref={ref}>
      {projects.map((project, i) => (
        <Sheet
          key={project.id}
          project={project}
          index={i}
          count={projects.length}
          progress={scrollYProgress}
        />
      ))}
    </ul>
  )
}
