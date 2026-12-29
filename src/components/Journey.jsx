import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import Reveal from './Reveal'
import { journey } from '@/data/journey'
import { projects } from '@/data/projects'

const accentOf = Object.fromEntries(projects.map((p) => [p.id, p.accent]))

/** Timeline whose line grows as you scroll. */
export default function Journey() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  return (
    <div className="journey" ref={ref}>
      <span className="journeyTrack" />
      <motion.span className="journeyLine" style={{ scaleY }} />
      <ol>
        {journey.map(({ date, title, text, project, link }) => (
          <li key={title} style={{ '--accent': accentOf[project] }}>
            <Reveal>
              <p className="journeyDate">{date}</p>
              <h3>{project || link ? <Link to={link ?? `/projects#${project}`}>{title}</Link> : title}</h3>
              <p>{text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  )
}
