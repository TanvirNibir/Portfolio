import { Mail } from 'lucide-react'
import { profile } from '@/data/profile'

export default function Footer() {
  return (
    <footer className="footer">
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
    </footer>
  )
}
