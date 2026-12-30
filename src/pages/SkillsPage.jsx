import { Link } from 'react-router-dom'
import SkillPeek from '@/components/SkillPeek'
import { projects } from '@/data/projects'
import { skillGroups } from '@/data/skills'

const nameOf = Object.fromEntries(projects.map((p) => [p.id, p.name]))

export default function SkillsPage() {
  return (
    <>
      <header className="pageHead">
        <h1>Skills</h1>
        <p className="statement">Everything here comes with a project you can open.</p>
      </header>
      <SkillPeek />
      {skillGroups.map((group) => (
        <section key={group.title} className="split">
          <h2>{group.title}</h2>
          <ul className="skills">
            {group.skills.map((skill) => (
              <li key={skill.name} data-peek={skill.in[0]}>
                <h3>{skill.name}</h3>
                <p>
                  {skill.in.map((id) => (
                    <Link key={id} data-peek={id} viewTransition to={`/projects/${id}`}>
                      {nameOf[id]}
                    </Link>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
