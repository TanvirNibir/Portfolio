import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Glance from '@/components/Glance'
import Hero from '@/components/Hero'
import ProjectCard from '@/components/ProjectCard'
import Reveal from '@/components/Reveal'
import { featured, projects } from '@/data/projects'

export default function Home() {
  return (
    <>
      <Hero />
      <Glance />
      <section className="section" aria-labelledby="featured">
        <Reveal className="wrap sectionHead">
          <h2 id="featured">Featured projects</h2>
          <p>The ones I’m most proud of. Everything on the screens below is real, so click around.</p>
        </Reveal>
        <div className="projectList">
          {featured.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
        <div className="wrap sectionMore">
          <Link to="/projects" className="button buttonPrimary buttonLarge">
            View all {projects.length} projects <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </>
  )
}
