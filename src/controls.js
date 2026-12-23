import { MathUtils } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export function createControls(camera, canvas, target) {
  const controls = new OrbitControls(camera, canvas)
  controls.target.copy(target)
  controls.update()

  // Keep both walls facing the viewer, even at the ends of a drag.
  const start = controls.getAzimuthalAngle()
  const swing = MathUtils.degToRad(30)
  controls.minAzimuthAngle = start - swing
  controls.maxAzimuthAngle = start + swing
  // OrbitControls measures tilt from straight above.
  controls.minPolarAngle = MathUtils.degToRad(52)
  controls.maxPolarAngle = MathUtils.degToRad(72)
  controls.minDistance = 18
  controls.maxDistance = 36
  controls.enablePan = false
  controls.rotateSpeed = 0.4

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function updateMotion() {
    controls.enableDamping = !reducedMotion.matches
  }
  controls.dampingFactor = 0.12
  updateMotion()
  reducedMotion.addEventListener('change', updateMotion)

  if (import.meta.env.DEV) {
    const coordinates = vector => vector.toArray().map(value => Number(value.toFixed(3)))
    window.addEventListener('keydown', event => {
      if (event.key.toLowerCase() !== 'c' || event.repeat) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      console.log('Camera view', {
        position: coordinates(camera.position),
        target: coordinates(controls.target),
      })
    })
  }

  return controls
}
