import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { notFound, pages } from '@/content/pages'

/** On every navigation: sets the page title and scrolls to the top, or to the #section in the address. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    document.title = (pages[pathname.replace(/(.)\/$/, '$1')] ?? notFound).title
  }, [pathname])

  // Before the browser paints, so page transitions show the new page from the top.
  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
