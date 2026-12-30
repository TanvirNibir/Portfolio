import Cover from '@/components/Cover'
import ProjectLink from '@/components/ProjectLink'
import { projects } from '@/data/projects'

export default function ProjectsPage() {
  return (
    <>
      <header className="pageHead">
        <h1>Projects</h1>
      </header>
      <ul className="work">
        {projects.map((project, i) => (
          <li key={project.id}>
            <ProjectLink project={project}>
              <Cover project={project} eager={i < 2} />
              <h2>{project.name}</h2>
              <p>{project.line}</p>
              <span>{project.year}</span>
            </ProjectLink>
          </li>
        ))}
      </ul>
    </>
  )
}
