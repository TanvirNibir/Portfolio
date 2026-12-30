import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Cover from '@/components/Cover'
import Facts from '@/components/Facts'
import Forest from '@/components/Forest'
import ProjectLink from '@/components/ProjectLink'
import Statement from '@/components/Statement'
import { profile, studies } from '@/data/profile'
import { featured, projects } from '@/data/projects'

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
      <section className="intro" id="hello">
        <Statement>
          I’m a third-year software engineering student at Metropolia in Finland. I build phone apps in Kotlin
          and web apps in React and Python. Right now I’m looking for an internship.
        </Statement>
      </section>

      <section aria-label="Featured projects">
        <ul className="work">
          {featured.map((project, i) => (
            <li key={project.id}>
              <ProjectLink project={project}>
                <Cover project={project} eager={i === 0} />
                <h2>{project.name}</h2>
                <p>{project.line}</p>
                <span>{project.year}</span>
              </ProjectLink>
            </li>
          ))}
        </ul>
        <p className="workMore">
          <Link to="/projects" className="button" viewTransition>
            See all {projects.length} projects <ArrowRight size={20} />
          </Link>
        </p>
      </section>

      <section className="halfway">
        <h2 className="statement">Halfway through the degree.</h2>
        <Facts rows={facts} />
      </section>
    </>
  )
}
