import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import LocalTime from './LocalTime'
import { profile } from '@/data/profile'

export default function Footer() {
  const { pathname } = useLocation()

  return (
    <footer className="footer">
      {!pathname.startsWith('/contact') && (
        <div className="closing">
          <h2>I’m looking for an internship. If your team builds apps, I’d like to hear from you.</h2>
          <Link to="/contact" className="button">
            Write to me <ArrowRight size={20} />
          </Link>
        </div>
      )}
      <ul className="footerLinks">
        {profile.links.map(({ label, href }) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </li>
        ))}
        <li>
          <a href={profile.cv} target="_blank" rel="noopener noreferrer">
            CV
          </a>
        </li>
        <li>
          <a href={`mailto:${profile.email}`}>Email</a>
        </li>
      </ul>
      <div className="footerEnd">
        <p>© {new Date().getFullYear()} Tanvir Nibir</p>
        <p>
          It’s <LocalTime /> in Finland
        </p>
      </div>
    </footer>
  )
}
