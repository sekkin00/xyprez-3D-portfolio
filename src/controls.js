import { MathUtils, TOUCH } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const cameraLimits = {
  panRadius: 1.25, // Scene units from the starting target, in any direction.
  panSpeed: 0.6,
  minDistance: 16,
  maxDistance: 36,
  swingDegrees: 30,
  minPolarDegrees: 52,
  maxPolarDegrees: 72,
}

export function createControls(camera, canvas, target) {
  const controls = new OrbitControls(camera, canvas)
  controls.target.copy(target)
  controls.cursor.copy(target)
  controls.maxTargetRadius = cameraLimits.panRadius
  controls.touches.ONE = TOUCH.ROTATE
  controls.touches.TWO = TOUCH.DOLLY_PAN
  controls.enablePan = true
  controls.panSpeed = cameraLimits.panSpeed
  controls.update()

  // Keep both walls facing the viewer, even at the ends of a drag.
  const start = controls.getAzimuthalAngle()
  const swing = MathUtils.degToRad(cameraLimits.swingDegrees)
  controls.minAzimuthAngle = start - swing
  controls.maxAzimuthAngle = start + swing
  // OrbitControls measures tilt from straight above.
  controls.minPolarAngle = MathUtils.degToRad(cameraLimits.minPolarDegrees)
  controls.maxPolarAngle = MathUtils.degToRad(cameraLimits.maxPolarDegrees)
  controls.minDistance = cameraLimits.minDistance
  controls.maxDistance = cameraLimits.maxDistance
  controls.rotateSpeed = 0.4

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function updateMotion() {
    controls.enableDamping = !reducedMotion.matches
  }
  controls.dampingFactor = 0.12
  updateMotion()
  reducedMotion.addEventListener('change', updateMotion)

  if (import.meta.env.DEV) {
    const coordinates = vector => vector.toArray().map(value => Number(value.toFixed(3))).join(', ')
    window.addEventListener('keydown', event => {
      if (event.key.toLowerCase() !== 'c' || event.repeat) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      console.log(`view: { position: [${coordinates(camera.position)}], target: [${coordinates(controls.target)}] }`)
    })
  }

  return controls
}
