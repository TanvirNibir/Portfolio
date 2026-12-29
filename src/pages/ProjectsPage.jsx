import PageHead from '@/components/PageHead'
import ProjectCard from '@/components/ProjectCard'
import { projects } from '@/data/projects'

export default function ProjectsPage() {
  return (
    <>
      <PageHead title="Projects">
        <p>Real screens from the apps themselves. Click one to enlarge it.</p>
        <ul className="jumpLinks">
          {projects.map(({ id, name, accent }) => (
            <li key={id}>
              <a className="chip" href={`#${id}`} style={{ '--accent': accent }}>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </PageHead>
      <div className="projectList">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </>
  )
}
