import { NavLink } from 'react-router-dom'
import { useGo } from '@/lib/useGo'

/** Link with a smooth page change. New tabs and other special clicks keep working. */
export default function PageLink({ to, onClick, ...props }) {
  const go = useGo()

  const click = (e) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to, e.currentTarget.querySelector('.cover'))
  }

  return <NavLink to={to} onClick={click} {...props} />
}
