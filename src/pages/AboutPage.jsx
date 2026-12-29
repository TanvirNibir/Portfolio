import { FileText, Mail } from 'lucide-react'
import CreditRing from '@/components/CreditRing'
import GlassCard from '@/components/GlassCard'
import Journey from '@/components/Journey'
import PageHead from '@/components/PageHead'
import Reveal from '@/components/Reveal'
import { profile, studies } from '@/data/profile'

export default function AboutPage() {
  return (
    <>
      <PageHead title="About me" />
      <div className="wrap about">
        <Reveal className="aboutPhoto">
          <img
            src="/images/about/winter.webp"
            width="840"
            height="1007"
            alt="Tanvir on a snowy square under street lights"
          />
        </Reveal>
        <Reveal className="aboutText" delay={0.1}>
          <p className="aboutLead">
            I got into software because I wanted to know how the things I use every day work.
          </p>
          <p>
            I study Software Engineering at Metropolia, majoring in Mobile Development. My first projects were
            full-stack web apps in React, Flask and Node.js. Now most of my time goes into Kotlin and Android.
          </p>
          <p>
            I’m looking for an internship or part-time role where I can work on a real product as part of a
            strong team.
          </p>
          <dl className="languages">
            {profile.languages.map(({ name, level }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{level}</dd>
              </div>
            ))}
          </dl>
          <ul className="buttons">
            <li>
              <a className="button buttonPrimary" href={profile.cv} target="_blank" rel="noopener noreferrer">
                <FileText size={18} /> View my CV
              </a>
            </li>
            {profile.links.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <a
                  className="button buttonIcon"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                >
                  <Icon size={20} />
                </a>
              </li>
            ))}
            <li>
              <a className="button buttonIcon" href={`mailto:${profile.email}`} aria-label="Email">
                <Mail size={20} />
              </a>
            </li>
          </ul>
        </Reveal>
      </div>

      <section className="wrap section journeySection" aria-labelledby="journey">
        <h2 id="journey">How I got here</h2>
        <Journey />
      </section>

      <Reveal className="wrap section">
        <GlassCard as="section" className="education" aria-labelledby="education">
          <CreditRing />
          <div className="educationText">
            <h2 id="education">Education</h2>
            <p className="educationSchool">{studies.school}</p>
            <p>{studies.programme}</p>
          </div>
          <p className="gpa">
            <strong>{studies.gpa.toFixed(1)}</strong>
            GPA out of 5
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
    </>
  )
}
