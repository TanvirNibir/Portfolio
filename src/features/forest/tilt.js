/** On iPhones the visitor has to allow motion sensors first. */
export const tiltNeedsPermission = () =>
  typeof DeviceOrientationEvent !== 'undefined' &&
  typeof DeviceOrientationEvent.requestPermission === 'function'

/** Calls `onTilt(x, y)` with values from -1 to 1 while the phone is tilted from how it was first held. */
export function followTilt(onTilt) {
  let rest = null
  const limit = (value) => Math.min(1, Math.max(-1, value))
  const move = ({ beta, gamma }) => {
    if (beta === null || gamma === null) return
    rest ??= { beta, gamma }
    // The resting position slowly follows, so any way of holding the phone works.
    rest.beta += (beta - rest.beta) * 0.004
    rest.gamma += (gamma - rest.gamma) * 0.004
    onTilt(limit((gamma - rest.gamma) / 24), limit((rest.beta - beta) / -24))
  }
  window.addEventListener('deviceorientation', move)
  return () => window.removeEventListener('deviceorientation', move)
}
