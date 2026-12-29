import { useEffect, useRef, useState } from 'react'
import { animateInView } from '@/lib/animateInView'

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform vec2 pointer;
uniform float horizon;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

// One hanging curtain of light: a sharp lower edge, rays above it, slow breathing along its length.
vec3 curtain(vec2 p, float id, float height) {
  float edge = height
    + 0.11 * sin(p.x * 1.5 + time * 0.10 + id * 2.1)
    + 0.05 * sin(p.x * 3.9 - time * 0.14 + id * 4.7)
    + 0.10 * (noise(vec2(p.x * 1.9 + time * 0.05, id * 9.0)) - 0.5)
    + 0.05 * pointer.y * exp(-pow((p.x - pointer.x) * 1.6, 2.0));
  float d = p.y - edge;
  float rays = 0.45 + 0.55 * noise(vec2(p.x * 17.0 + sin(d * 5.0 + id) * 0.5 + time * 0.22, id * 13.0 + time * 0.06));
  rays *= 0.65 + 0.35 * noise(vec2(p.x * 52.0 - time * 0.3, id * 5.0));
  float length = 2.7 + 2.6 * noise(vec2(p.x * 5.0 + id * 3.0, time * 0.08));
  float body = smoothstep(-0.02, 0.035, d) * exp(-max(d, 0.0) * length);
  float breathe = smoothstep(0.18, 0.85, noise(vec2(p.x * 1.1 - time * 0.07, id * 3.7 + time * 0.05)));
  float touch = 1.0 + 0.7 * exp(-pow((p.x - pointer.x) * 2.0, 2.0));
  vec3 colour = mix(vec3(1.0, 0.42, 0.98), vec3(0.48, 0.22, 1.0), smoothstep(0.0, 0.16, d));
  colour = mix(colour, vec3(0.16, 0.14, 0.72), smoothstep(0.2, 0.75, d));
  return colour * body * rays * breathe * touch;
}

vec3 sky(vec2 p) {
  vec3 c = mix(vec3(0.105, 0.045, 0.21), vec3(0.031, 0.022, 0.056), smoothstep(0.0, 0.75, p.y));
  c += curtain(p, 1.0, 0.36) * 1.75;
  c += curtain(p * vec2(1.15, 1.0) + vec2(3.0, 0.0), 2.0, 0.22) * 1.25;
  c += curtain(p * vec2(0.8, 1.0) + vec2(7.0, 0.0), 3.0, 0.56) * 0.9;
  return c;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float aspect = size.x / size.y;
  vec3 c;
  if (uv.y >= horizon) {
    c = sky(vec2(uv.x * aspect, (uv.y - horizon) / (1.0 - horizon)));
  } else {
    // The lake mirrors the sky, broken up by ripples that widen towards the shore.
    float depth = (horizon - uv.y) / horizon;
    float ripple = noise(vec2(uv.x * aspect * 5.0, depth * 34.0 / (0.35 + depth) + time * 0.55)) - 0.5;
    vec2 p = vec2(uv.x * aspect + ripple * 0.07 * (0.3 + depth), depth * 0.85 + ripple * 0.05);
    c = sky(p) * (0.8 - 0.45 * depth);
    c += vec3(0.55, 0.38, 0.95) * 0.10 * smoothstep(0.30, 0.5, ripple) * (1.0 - depth);
    c += vec3(0.35, 0.18, 0.62) * 0.35 * exp(-depth * 26.0);
  }
  c += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 160.0;
  gl_FragColor = vec4(c, 1.0);
}`

function createProgram(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/**
 * Northern lights that lean towards the cursor. `horizon` is the share of the height taken by the lake,
 * measured from the bottom; 0 shows only sky. Without WebGL, the CSS gradient behind it stays visible.
 */
export default function Aurora({ horizon = 0 }) {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
    const program = gl && createProgram(gl)
    if (!program) return undefined

    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const uniform = (name) => gl.getUniformLocation(program, name)
    const [size, time, pointer] = [uniform('size'), uniform('time'), uniform('pointer')]
    gl.uniform1f(uniform('horizon'), horizon)

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasCursor = window.matchMedia('(hover: hover)').matches
    const light = { x: 0.7, y: 0, tx: 0.7, ty: 0 }

    // The lights are soft, so a small canvas scaled up looks the same and saves battery.
    const resize = () => {
      const scale = Math.min(1, 900 / Math.max(canvas.clientWidth, canvas.clientHeight, 1))
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, canvas.width, canvas.height)
    }
    const sizeWatcher = new ResizeObserver(resize)
    sizeWatcher.observe(canvas)

    const move = (e) => {
      const box = canvas.getBoundingClientRect()
      light.tx = (e.clientX - box.left) / box.width
      light.ty = 1 - (2 * (e.clientY - box.top)) / box.height
    }
    if (hasCursor && !calm) window.addEventListener('pointermove', move)

    let last = 0
    const stop = animateInView(canvas, (ms) => {
      if (ms - last < 30) return
      last = ms
      const t = (ms / 1000) * (calm ? 0.25 : 1) + 40
      if (!hasCursor && !calm) light.tx = 0.5 + 0.45 * Math.sin(t * 0.3)
      light.x += (light.tx - light.x) * 0.06
      light.y += (light.ty - light.y) * 0.06
      gl.uniform1f(time, t)
      gl.uniform2f(pointer, (light.x * canvas.width) / canvas.height, light.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      setReady(true)
    })

    return () => {
      stop()
      sizeWatcher.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [horizon])

  return <canvas ref={ref} className="aurora" data-ready={ready || undefined} aria-hidden="true" />
}
