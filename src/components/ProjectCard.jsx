import { ArrowRight, BookOpen, Check, Github } from 'lucide-react'
import { Link } from 'react-router-dom'
import GlassCard from './GlassCard'
import PacketDemo from './PacketDemo'
import ScreenGallery from './ScreenGallery'
import WeCleanDemo from './WeCleanDemo'

const visuals = { packet: PacketDemo, weclean: WeCleanDemo }

export default function ProjectCard({ project }) {
  const Visual = visuals[project.visual]

  return (
    <GlassCard as="article" id={project.id} className="project">
      <div className="projectVisual">
        {Visual ? <Visual /> : <ScreenGallery screens={project.screens} name={project.name} />}
      </div>
      <div className="projectText">
        <h3>{project.name}</h3>
        <p className="projectSummary">{project.summary}</p>
        <p>{project.detail}</p>
        {project.points && (
          <ul className="points">
            {project.points.map((point) => (
              <li key={point}>
                <Check size={18} aria-hidden="true" /> {point}
              </li>
            ))}
          </ul>
        )}
        {project.status && <p className="projectStatus">{project.status}</p>}
        <ul className="tags">
          {project.tech.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <p className="projectLinks">
          {project.caseStudy && (
            <Link to={project.caseStudy}>
              Read the case study <ArrowRight size={18} />
            </Link>
          )}
          <a href={project.code} target="_blank" rel="noopener noreferrer">
            <Github size={18} /> View code<span className="srOnly"> for {project.name}</span>
          </a>
          {project.docs && (
            <a href={project.docs} target="_blank" rel="noopener noreferrer">
              <BookOpen size={18} /> Read the docs
            </a>
          )}
        </p>
      </div>
    </GlassCard>
  )
}
