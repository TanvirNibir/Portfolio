import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const pages = [
  { name: 'Home', path: '/' },
  { name: 'Projects', path: '/projects' },
  { name: 'About', path: '/about' },
  { name: 'Skills', path: '/skills' },
  { name: 'Contact', path: '/contact' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return undefined
    const close = (e) => e.key === 'Escape' && setOpen(false)
    document.documentElement.dataset.menu = 'open'
    window.addEventListener('keydown', close)
    return () => {
      delete document.documentElement.dataset.menu
      window.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <>
      <header className="header">
        <Link to="/" className="headerName">
          Tanvir Nibir
        </Link>
        <nav aria-label="Main">
          {pages.map(({ name, path }) => (
            <NavLink key={path} to={path} end={path === '/'}>
              {name}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="menuButton" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </header>
      {open && (
        <nav className="menu" aria-label="Main">
          {pages.map(({ name, path }) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>
              {name}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  )
}
