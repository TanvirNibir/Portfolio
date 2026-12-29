import { seededRandom } from '@/lib/random'

const random = seededRandom(7)
const stars = Array.from({ length: 90 }, (_, i) => ({
  cx: (random() * 100).toFixed(2),
  cy: (random() ** 1.3 * 100).toFixed(2),
  r: (0.4 + random() ** 3 * 1.1).toFixed(2),
  opacity: (0.25 + random() * 0.65).toFixed(2),
  twinkle: i % 6 === 0 ? (random() * -6).toFixed(1) : null,
}))

export default function Stars() {
  return (
    <svg className="stars" aria-hidden="true">
      {stars.map(({ cx, cy, r, opacity, twinkle }, i) => (
        <circle
          key={i}
          cx={`${cx}%`}
          cy={`${cy}%`}
          r={r}
          opacity={opacity}
          className={twinkle ? 'twinkle' : undefined}
          style={twinkle ? { animationDelay: `${twinkle}s` } : undefined}
        />
      ))}
    </svg>
  )
}
