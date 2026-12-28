import { Link } from 'react-router-dom'
import { FlaskConical, Globe, Smartphone } from 'lucide-react'
import GlassCard from '@/components/GlassCard'
import Reveal from '@/components/Reveal'
import ToolBubbles from '@/components/ToolBubbles'
import { projects } from '@/data/projects'
import { skillGroups } from '@/data/skills'

const nameOf = Object.fromEntries(projects.map((p) => [p.id, p.name]))
const icons = [Smartphone, Globe, FlaskConical]

export default function SkillsPage() {
  return (
    <>
      <div className="wrap page">
        <Reveal className="sectionHead">
          <h1>
            Skills and <span className="gradientText">technologies</span>
          </h1>
          <p>Each one links to the projects where I used it.</p>
        </Reveal>
        <div className="skillGrid">
          {skillGroups.map((group, i) => {
            const Icon = icons[i]
            return (
              <Reveal key={group.title} delay={i * 0.1}>
                <GlassCard as="section" className="skillCard">
                  <span className="iconBadge">
                    <Icon size={24} />
                  </span>
                  <h2>{group.title}</h2>
                  <dl>
                    {group.skills.map((skill) => (
                      <div key={skill.name}>
                        <dt>{skill.name}</dt>
                        <dd>
                          {skill.in.map((id) => (
                            <Link key={id} to={`/projects#${id}`}>
                              {nameOf[id]}
                            </Link>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </GlassCard>
              </Reveal>
            )
          })}
        </div>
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
