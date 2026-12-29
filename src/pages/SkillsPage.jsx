import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHead from '@/components/PageHead'
import Reveal from '@/components/Reveal'
import ToolBubbles from '@/components/ToolBubbles'
import { projects } from '@/data/projects'
import { skillGroups } from '@/data/skills'

const projectOf = Object.fromEntries(projects.map((p) => [p.id, p]))

export default function SkillsPage() {
  const [picked, setPicked] = useState(null)

  return (
    <>
      <PageHead title="Skills">
        <p>Pick a project to see what I used in it.</p>
      </PageHead>
      <div className="wrap" style={{ '--accent': projectOf[picked]?.accent }}>
        <div className="skillFilter" role="group" aria-label="Show the skills used in">
          {projects.map(({ id, name, accent }) => (
            <button
              key={id}
              type="button"
              className="chip"
              style={{ '--accent': accent }}
              aria-pressed={picked === id}
              onClick={() => setPicked(picked === id ? null : id)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="skillGroups" data-filtered={picked ? '' : undefined}>
          {skillGroups.map((group) => (
            <Reveal key={group.title}>
              <section className="skillGroup">
                <h2>{group.title}</h2>
                <ul>
                  {group.skills.map((skill) => (
                    <li key={skill.name} data-lit={skill.in.includes(picked) || undefined}>
                      {skill.name}
                      <span className="skillDots" aria-hidden="true">
                        {skill.in.map((id) => (
                          <i key={id} style={{ '--accent': projectOf[id].accent }} />
                        ))}
                      </span>
                      <span className="srOnly">
                        , used in {skill.in.map((id) => projectOf[id].name).join(', ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          ))}
        </div>
        <p className="skillMore">
          {picked && (
            <Link to={`/projects#${picked}`}>
              See {projectOf[picked].name} <ArrowRight size={20} />
            </Link>
          )}
        </p>
      </div>
      <section className="wrap section" aria-labelledby="tools">
        <Reveal className="sectionHead">
          <h2 id="tools">Tools I love and work with</h2>
          <p>Go on, push them around.</p>
        </Reveal>
        <ToolBubbles />
      </section>
    </>
  )
}
