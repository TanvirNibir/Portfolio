import { Link, useViewTransitionState } from 'react-router-dom'

/** Link to a project whose picture grows into the picture on that page. */
export default function ProjectLink({ project, children, ...props }) {
  const to = `/projects/${project.id}`
  const opening = useViewTransitionState(to)

  return (
    <Link to={to} viewTransition data-opening={opening || undefined} {...props}>
      {children}
    </Link>
  )
}
