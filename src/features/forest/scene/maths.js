/** 0 before `from`, 1 after `to`, and a smooth curve in between. */
export const ramp = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** How far to move towards a goal in this frame, so that motion looks the same at any frame rate. */
export const approach = (elapsed, slowness) => 1 - Math.exp(-elapsed / slowness)
