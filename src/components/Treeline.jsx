import { seededRandom } from '@/lib/random'

const WIDTH = 2400

/** Outline of a spruce forest standing on y = 0. */
function forest(seed, count, minHeight, maxHeight) {
  const random = seededRandom(seed)
  const trees = []
  for (let i = 0; i < count; i++) {
    const x = ((i + random() * 0.9) / count) * WIDTH
    // Heights rise and fall slowly along the shore, with some variation from tree to tree.
    const swell = 0.5 + 0.5 * Math.sin(x / 210 + seed) * Math.cos(x / 530 + seed * 2)
    const height = minHeight + (maxHeight - minHeight) * (swell * 0.6 + random() * 0.4)
    const half = height * (0.15 + random() * 0.05)
    const layers = 5 + Math.floor(random() * 3)
    const left = []
    const right = []
    for (let k = 1; k <= layers; k++) {
      const down = k / layers
      const reach = half * down ** 0.85
      const y = -height * (1 - down * 0.94)
      left.push([x - reach * (0.85 + random() * 0.3), y], [x - reach * 0.42, y - height * 0.02])
      right.push([x + reach * (0.85 + random() * 0.3), y], [x + reach * 0.42, y - height * 0.02])
    }
    const points = [[x, -height], ...right, [x + half * 0.3, 2], [x - half * 0.3, 2], ...left.reverse()]
    trees.push(`M${points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`)
  }
  return `${trees.join('')}M0 -${minHeight * 0.35}H${WIDTH}V3H0Z`
}

const FAR = forest(11, 210, 22, 62)
const NEAR = forest(29, 120, 26, 112)

/** Two rows of spruces. With `mirrored`, they are reflected in the water below. */
export default function Treeline({ mirrored = false }) {
  return (
    <div className={`treeline ${mirrored ? 'isMirrored' : ''}`} aria-hidden="true">
      <svg viewBox={`0 -130 ${WIDTH} 132`} preserveAspectRatio="xMidYMax slice">
        <path className="treesFar" d={FAR} />
        <path className="treesNear" d={NEAR} />
      </svg>
      {mirrored && (
        <svg className="reflection" viewBox={`0 -130 ${WIDTH} 132`} preserveAspectRatio="xMidYMax slice">
          <path className="treesNear" d={NEAR} />
        </svg>
      )}
    </div>
  )
}
