import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Skills', path: '/skills' },
  { name: 'Projects', path: '/projects' },
  { name: 'Contact', path: '/contact' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="header">
      <div className="headerBar">
        <Link to="/" className="logo gradientText">
          Tanvir Nibir
        </Link>
        <nav className="nav" aria-label="Main">
          {navItems.map(({ name, path }) => (
            <NavLink key={path} to={path} end={path === '/'} className="navLink">
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="navPill"
                      className="navPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span>{name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="menuButton"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobileNav"
            aria-label="Main"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {navItems.map(({ name, path }) => (
              <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>
                {name}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
