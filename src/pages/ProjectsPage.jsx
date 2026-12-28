import ProjectCard from '@/components/ProjectCard'
import Reveal from '@/components/Reveal'
import { projects } from '@/data/projects'

export default function ProjectsPage() {
  return (
    <div className="wrap page">
      <Reveal className="sectionHead">
        <h1>
          My <span className="gradientText">projects</span>
        </h1>
        <p>Real screens from the apps themselves. Click one to enlarge it.</p>
      </Reveal>
      <div className="projectGrid">
        {projects.map((project) => (
          <Reveal key={project.id}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </div>
  )
}
