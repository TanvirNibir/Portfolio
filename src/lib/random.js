/** Repeatable random numbers from 0 to 1, so drawings look the same on every visit. */
export function seededRandom(seed) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}
