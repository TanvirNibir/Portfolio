import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'

/**
 * Returns `go(to, cover)`, which changes the page with a smooth transition where the browser can.
 * `cover` is the picture that should grow into the big picture of the next page.
 */
export function useGo() {
  const navigate = useNavigate()

  return useCallback(
    (to, cover) => {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!document.startViewTransition || calm || document.hidden) {
        navigate(to)
        return
      }
      if (cover) {
        // Only one element may carry the name.
        for (const big of document.querySelectorAll('.cover.isMain')) big.style.viewTransitionName = 'none'
        cover.style.viewTransitionName = 'cover'
      }
      const change = document.startViewTransition(() => flushSync(() => navigate(to)))
      // A second click during the first transition skips it, which is fine.
      change.ready.catch(() => {})
    },
    [navigate],
  )
}
