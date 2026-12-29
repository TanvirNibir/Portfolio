import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Mail } from 'lucide-react'
import Stars from './Stars'
import Treeline from './Treeline'
import { profile } from '@/data/profile'

export default function Footer() {
  const { pathname } = useLocation()

  return (
    <footer className="footer">
      <Stars />
      {!pathname.startsWith('/contact') && (
        <div className="wrap closing">
          <p>Have a role or a project in mind?</p>
          <Link to="/contact">
            Let’s talk <ArrowUpRight strokeWidth={1.8} />
          </Link>
        </div>
      )}
      <Treeline />
      <div className="footerGround">
        <div className="wrap footerInner">
          <p>© {new Date().getFullYear()} Tanvir Nibir</p>
          <ul>
            {profile.links.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Icon size={20} />
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${profile.email}`} aria-label="Email">
                <Mail size={20} />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
