import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const roles = ['Android apps', 'cross-platform Kotlin apps', 'full-stack web apps', 'AI-powered tools']

export default function RoleTyper() {
  const still = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [length, setLength] = useState(roles[0].length)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (still) return undefined
    const role = roles[index]
    let delay = deleting ? 35 : 75
    if (!deleting && length === role.length) delay = 1900
    const timer = setTimeout(() => {
      if (!deleting && length === role.length) setDeleting(true)
      else if (deleting && length === 0) {
        setDeleting(false)
        setIndex((index + 1) % roles.length)
      } else setLength(length + (deleting ? -1 : 1))
    }, delay)
    return () => clearTimeout(timer)
  }, [still, index, length, deleting])

  return (
    <p className="role">
      <span className="srOnly">I build Android apps, full-stack web apps and AI-powered tools.</span>
      <span aria-hidden="true">
        I build <span className="roleText">{roles[index].slice(0, length)}</span>
        <span className="caret" />
      </span>
    </p>
  )
}
