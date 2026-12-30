import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import SoundToggle from './SoundToggle'

const pages = [
  { name: 'Home', path: '/' },
  { name: 'Projects', path: '/projects' },
  { name: 'About', path: '/about' },
  { name: 'Skills', path: '/skills' },
  { name: 'Contact', path: '/contact' },
]

export default function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(pathname === '/')
  const [clear, setClear] = useState(pathname === '/')
  const [hidden, setHidden] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  // Hides on the way down, comes back on the way up, and takes the colour of the section below it.
  useEffect(() => {
    let last = window.scrollY
    const update = () => {
      const y = window.scrollY
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120)
        last = y
      }
      const forest = document.querySelector('.forest')
      setClear(Boolean(forest) && forest.getBoundingClientRect().bottom > window.innerHeight * 0.6)
      setDark(
        [...document.querySelectorAll('[data-dark]')].some((section) => {
          const { top, height } = section.getBoundingClientRect()
          return top <= 30 && top + height * Number(section.dataset.dark) > 30
        }),
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [pathname])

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
      <header
        className="header"
        data-tone={dark || open ? 'dark' : 'light'}
        data-clear={clear || open || undefined}
        data-hidden={(hidden && !open) || undefined}
      >
        <Link to="/" className="headerName" viewTransition>
          Tanvir Nibir
        </Link>
        <nav aria-label="Main">
          {pages.map(({ name, path }) => (
            <NavLink key={path} to={path} end={path === '/'} viewTransition>
              {name}
            </NavLink>
          ))}
        </nav>
        <SoundToggle />
        <button type="button" className="menuButton" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </header>
      {open && (
        <nav className="menu" aria-label="Main">
          {pages.map(({ name, path }) => (
            <NavLink key={path} to={path} end={path === '/'} viewTransition onClick={() => setOpen(false)}>
              {name}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  )
}
