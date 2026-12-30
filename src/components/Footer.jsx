import { useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import LocalTime from './LocalTime'
import { profile } from '@/content/profile'
import PageLink from '@/components/PageLink'

/** Every page ends in the forest again, at sunrise. */
export default function Footer() {
  const ref = useRef(null)
  const still = useReducedMotion()
  const { pathname } = useLocation()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-16%', '0%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1.16, 1])

  return (
    <footer className="footer" ref={ref}>
      <motion.img
        className="sunrise"
        src="/images/sunrise.webp"
        srcSet="/images/sunrise-small.webp 1000w, /images/sunrise.webp 2200w"
        sizes="(max-width: 48rem) 200vw, 100vw"
        width="2200"
        height="1100"
        alt="A fox in a snowy birch forest at sunrise"
        loading="lazy"
        style={still ? undefined : { y, scale }}
      />
      {!pathname.startsWith('/contact') && (
        <div className="closing">
          <h2>I’m looking for an internship. If your team builds apps, I’d like to hear from you.</h2>
          <PageLink to="/contact" className="button">
            Write to me <ArrowRight size={20} />
          </PageLink>
        </div>
      )}
      <div className="footerEnd">
        <ul>
          {profile.links.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href={profile.cv} target="_blank" rel="noopener noreferrer">
              CV
            </a>
          </li>
          <li>
            <a href={`mailto:${profile.email}`}>Email</a>
          </li>
        </ul>
        <p>
          It’s <LocalTime /> in Finland
        </p>
        <p className="credits">
          Weather by <a href="https://open-meteo.com/">Open-Meteo</a>, northern lights by{' '}
          <a href="https://www.swpc.noaa.gov/">NOAA</a>, fox by{' '}
          <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox">
            PixelMannen and tomkranis
          </a>
        </p>
      </div>
    </footer>
  )
}
