import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Cover from '@/components/Cover'
import Facts from '@/components/Facts'
import Forest from '@/components/Forest'
import Stack from '@/components/Stack'
import Statement from '@/components/Statement'
import { profile, studies } from '@/data/profile'
import { featured, projects } from '@/data/projects'

const others = projects.filter((project) => !project.featured)

const facts = [
  {
    label: 'Studies',
    items: [studies.school, studies.programme, `${studies.creditsDone} of ${studies.creditsTotal} credits`],
  },
  { label: 'GPA', items: [`${studies.gpa.toFixed(1)} out of 5`] },
  { label: 'On phones', items: ['Kotlin Multiplatform, Compose, Ktor, NFC'] },
  { label: 'On the web', items: ['React, Node.js, Flask, Go, MongoDB, PostgreSQL'] },
  { label: 'Languages', items: profile.languages.map(({ name, level }) => `${name}, ${level}`) },
]

export default function Home() {
  return (
    <>
      <Forest />
      <section className="intro">
        <Statement>
          I’m a third-year software engineering student at Metropolia in Finland. I build phone apps in Kotlin
          and web apps in React and Python. Right now I’m looking for an internship.
        </Statement>
      </section>

      <section className="work" aria-label="Featured projects">
        {featured.map((project, i) => (
          <article key={project.id}>
            <Link to={project.caseStudy ?? `/projects#${project.id}`}>
              <Cover project={project} eager={i === 0} />
              <h2>{project.name}</h2>
              <p>{project.line}</p>
              <span>{project.year}</span>
            </Link>
          </article>
        ))}
      </section>

      <section className="dark" data-dark="1">
        <h2 className="statement">Three more, made along the way.</h2>
        <Stack projects={others} />
        <Link to="/projects" className="button">
          See all {projects.length} projects <ArrowRight size={20} />
        </Link>
      </section>

      <section className="halfway">
        <h2 className="statement">Halfway through the degree.</h2>
        <Facts rows={facts} />
      </section>
    </>
  )
}
