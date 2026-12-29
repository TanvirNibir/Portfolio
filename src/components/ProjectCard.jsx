import { ArrowRight, BookOpen, Check, Github } from 'lucide-react'
import { Link } from 'react-router-dom'
import PacketDemo from './PacketDemo'
import ScreenGallery from './ScreenGallery'
import SoundWaves from './SoundWaves'
import Tilt from './Tilt'
import WeCleanDemo from './WeCleanDemo'

const visuals = { packet: PacketDemo, weclean: WeCleanDemo }

/** Panel in the project's own colour. Featured projects get a poster-sized title; the others are compact. */
export default function ProjectCard({ project }) {
  const Visual = visuals[project.visual]

  return (
    <article
      id={project.id}
      className={`project ${project.featured ? 'isLarge' : ''}`}
      style={{ '--accent': project.accent }}
    >
      {project.visual === 'packet' && <SoundWaves />}
      <div className="projectHead">
        <h3>{project.name}</h3>
        <p className="projectSummary">{project.summary}</p>
      </div>
      <Tilt className="projectVisual">
        {Visual ? <Visual /> : <ScreenGallery screens={project.screens} name={project.name} />}
      </Tilt>
      <div className="projectText">
        <p>{project.detail}</p>
        <ul className="points">
          {project.points.map((point) => (
            <li key={point}>
              <Check size={18} aria-hidden="true" /> {point}
            </li>
          ))}
        </ul>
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
    </article>
  )
}
