/** Calls `draw(time)` on every frame while `element` is on screen. Returns a function that stops it. */
export function animateInView(element, draw) {
  let frame = 0

  const loop = (time) => {
    draw(time)
    frame = requestAnimationFrame(loop)
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
  }

  const watcher = new IntersectionObserver((entries) => {
    // A quick scroll can report leaving and returning together: only the newest entry counts.
    const visible = entries[entries.length - 1].isIntersecting
    if (visible && !frame) frame = requestAnimationFrame(loop)
    if (!visible) stop()
  })
  watcher.observe(element)

  return () => {
    watcher.disconnect()
    stop()
  }
}
