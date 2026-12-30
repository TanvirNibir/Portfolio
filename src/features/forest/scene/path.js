// The walk: a winding path away from the visitor (towards -z), with six places along it.
/** Sideways position of the path at a given z. The first metres are straight, so the name stays in view. */
export const pathX = (z) => {
  const t = Math.min(1, Math.max(0, (-z - 9) / 15))
  return t * t * (3 - 2 * t) * (1.5 * Math.sin(z * 0.085) + 0.9 * Math.sin(z * 0.041 + 1))
}
// The same function for shaders. Keep the two in step.
export const pathXShader =
  'float pathX(float z) { return smoothstep(9.0, 24.0, -z) * (1.5 * sin(z * 0.085) + 0.9 * sin(z * 0.041 + 1.0)); }'

// `at` is how far along the path the object stands, `side` on which side of it.
const places = [
  { id: 'weclean', at: 23, side: 1, turn: -0.2, aside: 2.3 },
  { id: 'metroeval', at: 39.5, side: -1, turn: 0.42, aside: 2.7 },
  { id: 'opensound', at: 56, side: 1, turn: -0.15, aside: 2.3 },
  { id: 'cafeteria-simulator', at: 72.5, side: -1, turn: 0.35, aside: 2.6 },
  { id: 'bookish', at: 89, side: 1, turn: -0.25, aside: 2.4 },
  { id: 'coffee-machine', at: 105.5, side: -1, turn: 0.3, aside: 2.4 },
]

export const stops = places.map(({ at, side, aside, turn, id }) => {
  const stand = at - 7.2
  return {
    id,
    side,
    turn,
    stand,
    x: pathX(-at) + side * aside,
    z: -at,
  }
})

export const pathEnd = 124

/** On wide screens an object stands this far to the right of the middle, in radians. The title is on the left. */
export const ASIDE = 0.19

/** Distance walked at a scroll position counted in stops: 0 is the title, 1 to 6 are the places, 7 is the end. */
const marks = [0, ...stops.map((stop) => stop.stand), pathEnd]
export function walkedAt(step) {
  const k = Math.min(marks.length - 2, Math.floor(step))
  const t = Math.min(1, Math.max(0, (step - k - 0.14) / 0.72))
  return marks[k] + (marks[k + 1] - marks[k]) * t * t * (3 - 2 * t)
}
