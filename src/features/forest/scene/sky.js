import * as THREE from 'three'
import { emptyLook, lookAt, sunDirection } from './looks'
import { approach } from './maths'

const color = (value) => new THREE.Color(value)

/** Sky dome: gradient, sun, stars and northern lights. */
function createDome(fogColour) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      fogColour: { value: fogColour }, // shared with the fog, so far trees blend into the sky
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

/**
 * The sky and everything that depends on it. `set` takes a new sky at any time, and `update` blends towards it.
 * Other parts read `look` (colours and strengths), `snowing`, `wind` and `towardsSun`.
 */
export function createSky(fogColour) {
  const dome = createDome(fogColour)
  const uniforms = dome.material.uniforms
  const wanted = { height: -30, azimuth: 180, clouds: 0, snowing: false, wind: 8, aurora: 0 }
  const current = { ...wanted }
  let known = false

  const sky = {
    dome,
    look: emptyLook(),
    towardsSun: new THREE.Vector3(),
    snowing: 0.35,
    wind: wanted.wind,
    set(next) {
      Object.assign(wanted, next)
      if (!known) Object.assign(current, wanted)
      known = true
    },
    update({ elapsed, seconds, camera, end, calm }) {
      const settle = known ? approach(elapsed, 700) : 1
      for (const key of ['height', 'azimuth', 'clouds', 'wind', 'aurora']) {
        current[key] += (wanted[key] - current[key]) * settle
      }
      sky.snowing += ((wanted.snowing ? 1 : 0.3) - sky.snowing) * settle
      sky.wind = current.wind
      lookAt(current.height, current.clouds, sky.look)
      sunDirection(current.height, current.azimuth, sky.towardsSun)

      const { look } = sky
      uniforms.glow.value.copy(look.glow)
      uniforms.zenith.value.copy(look.zenith)
      uniforms.beam.value.copy(look.beam)
      uniforms.sun.value.copy(sky.towardsSun)
      uniforms.shine.value = look.shine / 3.6
      uniforms.stars.value = look.stars
      uniforms.day.value = look.day
      uniforms.aurora.value = current.aurora
      uniforms.fade.value = 1 - end
      uniforms.time.value = seconds * (calm ? 0.3 : 1)
      dome.position.copy(camera.position)
    },
  }
  return sky
}
