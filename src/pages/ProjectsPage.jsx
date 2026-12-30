import Cover from '@/components/Cover'
import PageLink from '@/components/PageLink'
import { projects } from '@/content/projects'

export default function ProjectsPage() {
  return (
    <>
      <header className="pageHead">
        <h1>Projects</h1>
      </header>
      <ul className="work">
        {projects.map((project, i) => (
          <li key={project.id}>
            <PageLink to={`/projects/${project.id}`}>
              <Cover project={project} eager={i < 2} />
              <h2>{project.name}</h2>
              <p>{project.line}</p>
              <span>{project.year}</span>
            </PageLink>
          </li>
        ))}
      </ul>
    </>
  )
}
