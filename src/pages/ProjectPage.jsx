import { useParams } from 'react-router-dom'
import CafeteriaDemo from '@/features/projects/cafeteria/CafeteriaDemo'
import Cover from '@/components/Cover'
import HeadphonesDemo from '@/features/projects/opensound/HeadphonesDemo'
import MetroEvalStory from '@/features/projects/metroeval/MetroEvalStory'
import PageLink from '@/components/PageLink'
import Reveal from '@/components/Reveal'
import ScreenGallery from '@/features/projects/ScreenGallery'
import Stories from '@/features/projects/Stories'
import WeCleanDemo from '@/features/projects/weclean/WeCleanDemo'
import { projects } from '@/content/projects'
import NotFound from './NotFoundPage'

const demos = { packet: HeadphonesDemo, weclean: WeCleanDemo, cafeteria: CafeteriaDemo }

export default function ProjectPage() {
  const { id } = useParams()
  const index = projects.findIndex((project) => project.id === id)
  if (index < 0) return <NotFound />

  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const Demo = demos[project.visual]

  return (
    <article key={id}>
      <Cover project={project} eager named />
      <header className="projectHead">
        <h1>{project.name}</h1>
        <div>
          <p className="lead">{project.summary}</p>
          <p className="links">
            <a href={project.code} target="_blank" rel="noopener noreferrer">
              View code
            </a>
            {project.docs && (
              <a href={project.docs} target="_blank" rel="noopener noreferrer">
                Read the docs
              </a>
            )}
          </p>
        </div>
      </header>

      {Demo && (
        <div className="projectDemo">
          <Demo />
        </div>
      )}

      <div className="split">
        <h2>What I built</h2>
        <div className="built">
          <p>{project.detail}</p>
          <ul className="lines">
            {project.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          {project.status && <p>{project.status}</p>}
          <p className="builtWith">
            {project.year}. {project.tech.join(', ')}.
          </p>
        </div>
      </div>

      {project.screens && (
        <Reveal className="projectDemo">
          <ScreenGallery screens={project.screens} name={project.name} />
        </Reveal>
      )}

      {project.story && (
        <section className="split" aria-labelledby="story">
          <h2 id="story">How it works</h2>
          <Stories items={project.story} />
        </section>
      )}
      {id === 'metroeval' && <MetroEvalStory />}

      <PageLink to={`/projects/${next.id}`} className="nextProject">
        <p>Next project</p>
        <h2>{next.name}</h2>
        <Cover project={next} />
      </PageLink>
    </article>
  )
}
