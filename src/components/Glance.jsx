import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import CountUp from './CountUp'
import CreditRing from './CreditRing'
import GlassCard from './GlassCard'
import LocalTime from './LocalTime'
import Reveal from './Reveal'
import { studies } from '@/data/profile'
import { projects, technologies } from '@/data/projects'

const half = Math.ceil(technologies.length / 2)
const rows = [technologies.slice(0, half), technologies.slice(half)]

export default function Glance() {
  return (
    <section className="wrap glance" aria-label="At a glance">
      <Reveal className="tileTech">
        <GlassCard className="tile">
          <p className="tileLead">
            <strong>
              <CountUp value={technologies.length} />
            </strong>
            <span>technologies across {projects.length} projects</span>
          </p>
          <div className="marquee">
            {rows.map((row, i) => (
              <div key={i} className="marqueeRow">
                {[0, 1].map((copy) => (
                  <ul key={copy} aria-hidden={copy === 1 || undefined}>
                    {row.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                ))}
              </div>
            ))}
          </div>
        </GlassCard>
      </Reveal>

      <Reveal className="tileCredits" delay={0.08}>
        <GlassCard className="tile">
          <CreditRing />
          <p>
            Halfway through a Bachelor of Engineering at <b>Metropolia</b>
          </p>
        </GlassCard>
      </Reveal>

      <Reveal className="tileGrade">
        <GlassCard className="tile">
          <p className="tileNumber">
            <CountUp value={studies.gpa} decimals={1} />
          </p>
          <div className="gradeBar" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((step) => (
              <i key={step} data-on={step <= Math.round(studies.gpa) || undefined} />
            ))}
          </div>
          <p>GPA out of 5</p>
        </GlassCard>
      </Reveal>

      <Reveal className="tileTime" delay={0.08}>
        <GlassCard className="tile">
          <p className="tileNumber">
            <LocalTime />
          </p>
          <p>My time, in Finland</p>
        </GlassCard>
      </Reveal>

      <Reveal className="tileHire" delay={0.16}>
        <Link to="/contact" className="tile">
          <span>
            Looking for an intern?
            <small>Tell me what you’re building.</small>
          </span>
          <ArrowUpRight size={40} strokeWidth={1.6} />
        </Link>
      </Reveal>
    </section>
  )
}
