import { Link } from 'react-router-dom'
import Facts from '@/components/Facts'
import Reveal from '@/components/Reveal'
import { profile, studies } from '@/data/profile'
import { journey } from '@/data/journey'

const education = [
  ...studies.courses.map(({ title, items }) => ({ label: title, items })),
  {
    label: 'So far',
    items: [
      `${studies.creditsDone} of ${studies.creditsTotal} credits`,
      `GPA ${studies.gpa.toFixed(1)} out of 5`,
    ],
  },
  { label: 'Languages', items: profile.languages.map(({ name, level }) => `${name}, ${level}`) },
]

export default function AboutPage() {
  return (
    <>
      <header className="pageHead">
        <h1>About</h1>
        <p className="statement">
          I got into software because I wanted to know how the things I use every day work.
        </p>
      </header>

      <figure className="widePhoto">
        <img
          src="/images/about/winter-street.webp"
          width="1284"
          height="1540"
          alt="Tanvir from behind in a black coat, on a snowy crossing under street lights"
        />
      </figure>

      <div className="split">
        <h2>Now</h2>
        <div className="prose">
          <p>
            I study Software Engineering at Metropolia, majoring in Mobile Development. My first projects were
            full-stack web apps in React, Flask and Node.js. Now most of my time goes into Kotlin and Android.
          </p>
          <p>
            I’m looking for an internship or part-time role where I can work on a real product as part of a
            strong team.
          </p>
          <p className="links">
            <a href={profile.cv} target="_blank" rel="noopener noreferrer">
              Read my CV
            </a>
            <Link to="/contact">Write to me</Link>
          </p>
          <Reveal>
            <img
              src="/images/about/lake.webp"
              width="1600"
              height="1009"
              alt="Tanvir by a lake in Finland"
              loading="lazy"
            />
          </Reveal>
        </div>
      </div>

      <section className="split" aria-labelledby="journey">
        <h2 id="journey">So far</h2>
        <ol className="journey">
          {journey.map(({ date, title, text, project, link }) => (
            <li key={title}>
              <span>{date}</span>
              <div>
                <h3>
                  {project || link ? (
                    <Link viewTransition to={link ?? `/projects/${project}`}>
                      {title}
                    </Link>
                  ) : (
                    title
                  )}
                </h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="split" aria-labelledby="education">
        <h2 id="education">Studies</h2>
        <Facts rows={education} />
      </section>
    </>
  )
}
