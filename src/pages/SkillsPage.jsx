import SkillPeek from '@/features/skills/SkillPeek'
import { projects } from '@/content/projects'
import { skillGroups } from '@/content/skills'
import PageLink from '@/components/PageLink'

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
                    <PageLink key={id} data-peek={id} to={`/projects/${id}`}>
                      {nameOf[id]}
                    </PageLink>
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
