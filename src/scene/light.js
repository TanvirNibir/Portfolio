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

/** Sky dome: gradient, sun, stars and northern lights. It moves along with the camera. */
export function createSky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      fogColour: { value: color(0) },
      glow: { value: color(0) },
      zenith: { value: color(0) },
      beam: { value: color(0) },
      sun: { value: new THREE.Vector3(0, 0, -1) },
      shine: { value: 0 },
      stars: { value: 0 },
      aurora: { value: 0 },
      day: { value: 0 },
      fade: { value: 1 },
      time: { value: 0 },
    },
    vertexShader: `
      varying vec3 dir;
      void main() {
        dir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 fogColour, glow, zenith, beam, sun;
      uniform float shine, stars, aurora, day, fade, time;
      varying vec3 dir;

      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
      }

      // One curtain of light, hanging over the trees.
      vec3 curtain(vec3 d, float id, float height) {
        float x = atan(d.x, -d.z) * 2.6 + id * 3.1;
        float y = d.y - height - 0.05 * sin(x * 1.7 + time * 0.08 + id) - 0.03 * sin(x * 4.1 - time * 0.11);
        float rays = 0.35 + 0.65 * noise(vec2(x * 11.0 + time * 0.16, id * 9.0 + time * 0.05));
        float body = smoothstep(-0.015, 0.03, y) * exp(-max(y, 0.0) * (5.0 + 4.0 * noise(vec2(x * 3.0, time * 0.06))));
        float breathe = smoothstep(0.25, 0.8, noise(vec2(x * 0.8 - time * 0.05, id * 4.0 + time * 0.04)));
        vec3 tint = mix(vec3(0.14, 0.95, 0.42), vec3(0.42, 0.22, 0.9), smoothstep(0.08, 0.34, y));
        return tint * body * rays * breathe;
      }

      void main() {
        vec3 d = normalize(dir);
        float up = max(d.y, 0.0);
        vec3 c = mix(fogColour, zenith, smoothstep(0.16, 0.85, up));
        // Pale light at the end of the path; it turns the far trunks into silhouettes.
        float ahead = max(0.0, -d.z);
        vec2 g = vec2(d.x * 2.5, (d.y - 0.06) * mix(4.6, 2.6, day));
        c = mix(c, glow, exp(-dot(g, g)) * step(0.0, -d.z) * mix(0.62, 0.9, day));
        float toSun = max(0.0, dot(d, sun));
        c += beam * shine * (0.16 * pow(toSun, 24.0) + 0.05 * pow(toSun, 5.0));
        c = mix(c, vec3(1.0, 0.97, 0.9), clamp(shine, 0.0, 1.0) * smoothstep(0.9992, 0.9996, toSun));
        vec2 cell = vec2(atan(d.x, -d.z) * 90.0, d.y * 95.0);
        vec2 at = fract(cell) - 0.5;
        float seed = hash(floor(cell));
        float star = smoothstep(0.12, 0.0, length(at)) * step(0.965, seed) * (0.5 + 0.5 * sin(time * 1.5 + seed * 400.0));
        c += star * stars * smoothstep(0.08, 0.4, up) * 0.9;
        if (aurora > 0.01) {
          vec3 lights = curtain(d, 1.0, 0.30) + curtain(d, 2.0, 0.44) * 0.8 + curtain(d, 3.0, 0.20) * 0.6;
          c += lights * aurora * (1.0 - day);
        }
        c = mix(fogColour, c, fade);
        c += (hash(gl_FragCoord.xy) - 0.5) / 140.0;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(95, 48, 32), material)
  dome.renderOrder = -1
  dome.frustumCulled = false
  return dome
}
