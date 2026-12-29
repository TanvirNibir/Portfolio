import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Github, Linkedin } from 'lucide-react'
import Aurora from './Aurora'
import RoleTyper from './RoleTyper'
import Stars from './Stars'
import Treeline from './Treeline'
import { profile } from '@/data/profile'

export default function Hero() {
  const ref = useRef(null)

  // Layers shift by different amounts, which gives the scene depth.
  const look = (e) => {
    if (e.pointerType !== 'mouse') return
    ref.current.style.setProperty('--look-x', (e.clientX / window.innerWidth - 0.5).toFixed(3))
    ref.current.style.setProperty('--look-y', (e.clientY / window.innerHeight - 0.5).toFixed(3))
  }

  return (
    <section className="hero" ref={ref} onPointerMove={look}>
      <Aurora horizon={0.3} />
      <Stars />
      <h1 className="heroName">
        <span>Tanvir</span> <span>Nibir</span>
      </h1>
      <Treeline mirrored />
      <div className="heroPerson">
        <img
          src="/images/about/tanvir.webp"
          width="622"
          height="959"
          alt="Tanvir, wearing glasses and a dark long-sleeved shirt"
          fetchpriority="high"
        />
      </div>
      <div className="wrap heroFoot">
        <div className="heroIntro">
          <RoleTyper />
          <p>Software engineering student at Metropolia in Finland, majoring in mobile development.</p>
        </div>
        <div className="heroActions">
          <p>Open to internships and part-time roles.</p>
          <div className="buttons">
            <Link to="/projects" className="button buttonPrimary">
              View my work <ArrowRight size={18} />
            </Link>
            <a className="button" href={profile.cv} target="_blank" rel="noopener noreferrer">
              <FileText size={18} /> CV
            </a>
            <a
              className="button buttonIcon"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>
            <a
              className="button buttonIcon"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
