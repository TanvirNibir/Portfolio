import * as THREE from 'three'

const color = (value) => new THREE.Color(value)

// The look of the forest by the height of the sun, in degrees.
const looks = [
  {
    sun: -12,
    fog: '#0b1015',
    glow: '#5b6f85',
    zenith: '#05080d',
    air: '#8296aa',
    snow: '#20262d',
    fill: 0.36,
    beam: '#ffb070',
    shine: 0,
    torch: 1,
    stars: 1,
  },
  {
    sun: -6,
    fog: '#1b2940',
    glow: '#7f93b8',
    zenith: '#0b1428',
    air: '#7d9bd0',
    snow: '#2c3a55',
    fill: 0.85,
    beam: '#ffb070',
    shine: 0,
    torch: 0.85,
    stars: 0.35,
  },
  {
    sun: -1,
    fog: '#8b7f95',
    glow: '#f3b196',
    zenith: '#33456f',
    air: '#a9b6dc',
    snow: '#8d88a3',
    fill: 1.5,
    beam: '#ff9a62',
    shine: 0.5,
    torch: 0.3,
    stars: 0,
  },
  {
    sun: 4,
    fog: '#dbb9a9',
    glow: '#ffdca6',
    zenith: '#6f8cbc',
    air: '#c3d0ee',
    snow: '#b9b0bd',
    fill: 1.75,
    beam: '#ffb273',
    shine: 3.4,
    torch: 0,
    stars: 0,
  },
  {
    sun: 12,
    fog: '#cddae6',
    glow: '#fdfbf4',
    zenith: '#7ea4d0',
    air: '#cfe0f5',
    snow: '#b3bdc9',
    fill: 2.5,
    beam: '#ffe6c4',
    shine: 3.6,
    torch: 0,
    stars: 0,
  },
].map((look) => ({
  ...look,
  ...Object.fromEntries(
    ['fog', 'glow', 'zenith', 'air', 'snow', 'beam'].map((key) => [key, color(look[key])]),
  ),
}))

const grey = color('#b9c2cb')

/** Blends the looks above for a sun height and cloud cover (0 to 1), into `out`. */
export function lookAt(height, clouds, out) {
  let i = 0
  while (i < looks.length - 2 && height > looks[i + 1].sun) i++
  const [a, b] = [looks[i], looks[i + 1]]
  const t = Math.min(1, Math.max(0, (height - a.sun) / (b.sun - a.sun)))
  for (const key of ['fog', 'glow', 'zenith', 'air', 'snow', 'beam']) out[key].lerpColors(a[key], b[key], t)
  for (const key of ['fill', 'shine', 'torch', 'stars']) out[key] = a[key] + (b[key] - a[key]) * t
  // Clouds hide the sun and the stars, and take the colour out of the sky.
  const day = Math.min(1, Math.max(0, (height + 4) / 8))
  const cover = clouds * clouds
  out.shine *= 1 - 0.86 * cover
  out.stars *= 1 - cover
  out.fog.lerp(grey, cover * day * 0.6)
  out.glow.lerp(grey, cover * day * 0.55)
  out.zenith.lerp(grey, cover * day * 0.7)
  out.day = day
  return out
}

export const emptyLook = () => ({
  fog: color(0),
  glow: color(0),
  zenith: color(0),
  air: color(0),
  snow: color(0),
  beam: color(0),
  fill: 0,
  shine: 0,
  torch: 0,
  stars: 0,
  day: 0,
})

/** Direction towards the sun. The path leads south, so mornings light it from the left. */
export function sunDirection(height, azimuth, out) {
  const up = (Math.max(height, 3) * Math.PI) / 180
  const side = ((azimuth - 180) * Math.PI) / 180
  return out.set(Math.sin(side) * Math.cos(up), Math.sin(up), -Math.cos(side) * Math.cos(up))
}
