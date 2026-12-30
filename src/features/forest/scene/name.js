import * as THREE from 'three'
import { ramp } from './maths'

const INK = new THREE.Color('#14181b')
const PAPER = new THREE.Color('#f3f1ea')

function draw(lines) {
  const canvas = document.createElement('canvas')
  const size = 400
  const font = `600 ${size}px 'Schibsted Grotesk Variable', sans-serif`
  const ctx = canvas.getContext('2d')
  ctx.font = font
  ctx.letterSpacing = `${-size * 0.05}px`
  const width = Math.max(...lines.map((line) => ctx.measureText(line).width))
  canvas.width = Math.ceil(width + size * 0.1)
  canvas.height = Math.ceil(size * (0.92 * lines.length + 0.28))
  // Changing the size of a canvas resets its text settings.
  ctx.font = font
  ctx.letterSpacing = `${-size * 0.05}px`
  ctx.fillStyle = '#fff'
  lines.forEach((line, i) => ctx.fillText(line, 0, size * (0.86 + 0.92 * i)))
  return canvas
}

/** The name, standing between the first trees. On narrow screens it takes two lines. */
export function createName(eyeHeight) {
  const material = new THREE.MeshBasicMaterial({ transparent: true, fog: false, toneMapped: false })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  let wasNarrow = null
  let shape = 1

  return {
    mesh,
    fit(camera, narrow) {
      if (narrow !== wasNarrow) {
        wasNarrow = narrow
        material.map?.dispose()
        const picture = draw(narrow ? ['Tanvir', 'Nibir'] : ['Tanvir Nibir'])
        const texture = new THREE.CanvasTexture(picture)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 4
        material.map = texture
        material.needsUpdate = true
        shape = picture.width / picture.height
      }
      // On phones it stands closer, in front of the thin birches that would hide a letter.
      const distance = narrow ? 7.4 : 10
      const viewHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const width = viewHeight * (narrow ? camera.aspect * 0.82 : Math.min(camera.aspect, 1.6) * 0.8)
      mesh.scale.set(width, width / shape, 1)
      mesh.position.set(0, eyeHeight + viewHeight * (narrow ? 0.17 : 0.1), -distance)
    },
    update({ step, walked, day, calm }) {
      material.opacity = calm ? Number(step === 0) : ramp(1.2, 4.5, -mesh.position.z - walked)
      material.color.lerpColors(PAPER, INK, ramp(0.35, 0.75, day))
      mesh.visible = material.opacity > 0.01
    },
  }
}
