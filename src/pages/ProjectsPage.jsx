import ProjectEntry from '@/components/ProjectEntry'
import { projects } from '@/data/projects'

export default function ProjectsPage() {
  return (
    <>
      <header className="pageHead">
        <h1>Projects</h1>
        <ul className="index">
          {projects.map(({ id, name, line, year }) => (
            <li key={id}>
              <a href={`#${id}`}>
                <b>{name}</b> <span>{line}</span> <span>{year}</span>
              </a>
            </li>
          ))}
        </ul>
      </header>
      {projects.map((project, i) => (
        <ProjectEntry key={project.id} project={project} eager={i === 0} />
      ))}
    </>
  )
}
