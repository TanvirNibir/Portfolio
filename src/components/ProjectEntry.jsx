import { Link } from 'react-router-dom'
import Cover from './Cover'
import PacketDemo from './PacketDemo'
import Reveal from './Reveal'
import ScreenGallery from './ScreenGallery'
import WeCleanDemo from './WeCleanDemo'

const demos = { packet: PacketDemo, weclean: WeCleanDemo }

export default function ProjectEntry({ project, eager }) {
  const Demo = demos[project.visual]

  return (
    <article id={project.id} className="entry">
      <Cover project={project} eager={eager} />
      <div className="entryText">
        <h2>{project.name}</h2>
        <div>
          <p className="entrySummary">{project.summary}</p>
          <p>{project.detail}</p>
          <ul className="lines">
            {project.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          {project.status && <p>{project.status}</p>}
          <p className="entryTech">
            {project.year}. {project.tech.join(', ')}.
          </p>
          <p className="links">
            {project.caseStudy && <Link to={project.caseStudy}>Read the case study</Link>}
            <a href={project.code} target="_blank" rel="noopener noreferrer">
              View code<span className="srOnly"> for {project.name}</span>
            </a>
            {project.docs && (
              <a href={project.docs} target="_blank" rel="noopener noreferrer">
                Read the docs
              </a>
            )}
          </p>
        </div>
      </div>
      <Reveal className="entryDemo">
        {Demo ? <Demo /> : <ScreenGallery screens={project.screens} name={project.name} />}
      </Reveal>
    </article>
  )
}
