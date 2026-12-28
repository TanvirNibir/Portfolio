import { motion } from 'framer-motion'
import { FileText, Mail } from 'lucide-react'
import CountUp from '@/components/CountUp'
import GlassCard from '@/components/GlassCard'
import Reveal from '@/components/Reveal'
import { profile, studies } from '@/data/profile'

const progress = studies.creditsDone / studies.creditsTotal

export default function AboutPage() {
  return (
    <div className="wrap page">
      <div className="about">
        <Reveal className="aboutText">
          <h1>
            About <span className="gradientText">me</span>
          </h1>
          <p className="aboutLead">
            I got into software because I wanted to know how the things I use every day work.
          </p>
          <p>
            I study Software Engineering at Metropolia, majoring in Mobile Development. My first projects were
            full-stack web apps in React, Flask and Node.js. Now most of my time goes into Kotlin and Android.
          </p>
          <p>
            I'm looking for an internship or part-time role where I can work on a real product as part of a
            strong team.
          </p>
          <ul className="socials">
            <li>
              <a className="button buttonPrimary" href={profile.cv} target="_blank" rel="noopener noreferrer">
                <FileText size={18} /> View my CV
              </a>
            </li>
            {profile.links.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <a className="button" href={href} target="_blank" rel="noopener noreferrer">
                  <Icon size={18} /> {label}
                </a>
              </li>
            ))}
            <li>
              <a className="button" href={`mailto:${profile.email}`}>
                <Mail size={18} /> Email
              </a>
            </li>
          </ul>
        </Reveal>
        <Reveal delay={0.15} className="aboutPhoto">
          <img
            src="/images/about/winter.webp"
            width="840"
            height="1007"
            alt="Tanvir on a snowy square under street lights"
          />
        </Reveal>
      </div>

      <Reveal className="section">
        <GlassCard as="section" className="education" aria-labelledby="education">
          <div className="ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <linearGradient id="ringColour" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#7c3aed" />
                  <stop offset="1" stopColor="#e879f9" />
                </linearGradient>
              </defs>
              <circle cx="60" cy="60" r="52" className="ringTrack" />
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                className="ringValue"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: progress }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
              />
            </svg>
            <p>
              <strong>
                <CountUp value={studies.creditsDone} />
              </strong>
              of {studies.creditsTotal} credits
            </p>
          </div>
          <div className="educationText">
            <h2 id="education">Education</h2>
            <p className="educationSchool">{studies.school}</p>
            <p>{studies.programme}</p>
          </div>
          <p className="gpa">
            <strong className="gradientText">{studies.gpa.toFixed(1)}</strong>
            GPA
          </p>
          <div className="courses">
            {studies.courses.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul className="tags">
                  {group.items.map((course) => (
                    <li key={course}>{course}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </GlassCard>
      </Reveal>
    </div>
  )
}
