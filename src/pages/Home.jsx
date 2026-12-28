import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Award, Code, FileText, FolderKanban, Github, GraduationCap, Linkedin } from 'lucide-react'
import CountUp from '@/components/CountUp'
import GlassCard from '@/components/GlassCard'
import ProjectCard from '@/components/ProjectCard'
import Reveal from '@/components/Reveal'
import RoleTyper from '@/components/RoleTyper'
import SoundWaves from '@/components/SoundWaves'
import { profile, studies } from '@/data/profile'
import { featured, projects, technologyCount } from '@/data/projects'

const orbit = ['Kotlin', 'React', 'Python', 'Java']

const stats = [
  { icon: FolderKanban, value: projects.length, label: 'Projects' },
  { icon: Code, value: technologyCount, label: 'Technologies used in them' },
  { icon: Award, value: studies.gpa, decimals: 1, label: 'GPA' },
  { icon: GraduationCap, value: studies.creditsDone, label: `Credits of ${studies.creditsTotal}` },
]

export default function Home() {
  return (
    <>
      <section className="hero">
        <SoundWaves />
        <div className="wrap heroInner">
          <motion.div
            className="heroText"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h1>
              Hi, I'm <span className="gradientText">Tanvir Nibir</span>
            </h1>
            <RoleTyper />
            <p className="heroIntro">
              Software engineering student at Metropolia, majoring in mobile development. Looking for an
              internship or part-time developer role.
            </p>
            <div className="buttons">
              <Link to="/projects" className="button buttonPrimary">
                View my work <ArrowRight size={18} />
              </Link>
              <a className="button" href={profile.cv} target="_blank" rel="noopener noreferrer">
                <FileText size={18} /> CV
              </a>
              <a className="button" href={profile.github} target="_blank" rel="noopener noreferrer">
                <Github size={18} /> GitHub
              </a>
              <a
                className="button"
                href="https://www.linkedin.com/in/tanvirnibir/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Linkedin size={18} /> LinkedIn
              </a>
            </div>
          </motion.div>
          <motion.div
            className="portrait"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            <span className="portraitRing" />
            <img src="/images/about/portrait.webp" width="800" height="800" alt="Tanvir standing by a lake" />
            <div className="orbit" aria-hidden="true">
              {orbit.map((tech, i) => (
                <span key={tech} style={{ '--i': i }}>
                  <b>{tech}</b>
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="wrap stats" aria-label="In numbers">
        {stats.map(({ icon: Icon, value, decimals, label }, i) => (
          <Reveal key={label} delay={i * 0.08}>
            <GlassCard className="stat">
              <Icon size={24} />
              <p className="statValue gradientText">
                <CountUp value={value} decimals={decimals} />
              </p>
              <p>{label}</p>
            </GlassCard>
          </Reveal>
        ))}
      </section>

      <section className="wrap section" aria-labelledby="featured">
        <Reveal className="sectionHead">
          <h2 id="featured">Featured projects</h2>
          <p>The ones I'm most proud of.</p>
        </Reveal>
        <div className="projectGrid">
          {featured.map((project) => (
            <Reveal key={project.id}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
        <Reveal className="sectionMore">
          <Link to="/projects" className="button buttonPrimary">
            View all {projects.length} projects <ArrowRight size={18} />
          </Link>
        </Reveal>
      </section>
    </>
  )
}
