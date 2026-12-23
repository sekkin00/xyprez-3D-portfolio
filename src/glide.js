import { MathUtils, Sphere, Vector3 } from 'three'
import { gsap } from 'gsap'

function focusView({ hotspot, box, labelCenter }, camera, controls) {
  if (hotspot.view) {
    return {
      position: new Vector3().fromArray(hotspot.view.position),
      target: new Vector3().fromArray(hotspot.view.target),
    }
  }

  // Fit the entire box inside the narrower side of the screen, with some margin.
  const { center, radius } = box.getBoundingSphere(new Sphere())
  const target = labelCenter ?? center
  const halfHeight = Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2)
  const halfAngle = Math.atan(halfHeight * Math.min(1, camera.aspect))
  const distance = Math.max(1.25 * radius / Math.sin(halfAngle), camera.near + radius + 0.5)

  // Soften extreme side views so the signs and screens stay readable.
  const front = new Vector3(-1, 0.55, -1)
  if (hotspot.wallAxis) front[hotspot.wallAxis] = -2.5
  if (hotspot.overlay === 'project') front.z = -2.5
  const direction = camera.position.clone().sub(controls.target).normalize()
  direction.lerp(front.normalize(), 0.45).normalize()
  const position = target.clone().addScaledVector(direction, distance)
  return { position, target }
}

export function createGlide({ camera, controls, requestRender }, dialog, openOverlay) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let tween

  function restore() {
    tween.kill()
    tween = null
    // Preserve responsive zoom if the window changed size while reading.
    controls.zoom0 = camera.zoom
    controls.reset()
    controls.enabled = true
  }

  function goBack() {
    if (!tween || tween.reversed()) return
    if (motion.matches || tween.time() === 0) restore()
    else tween.reverse()
  }

  // Escape also works before the dialog has appeared.
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !dialog.open) goBack()
  })

  motion.addEventListener('change', () => {
    if (!motion.matches || !tween) return
    if (tween.reversed()) restore()
    else tween.progress(1)
  })

  return function glideTo(target) {
    const view = focusView(target, camera, controls)
    const progress = { value: 0 }
    controls.saveState()
    controls.enabled = false

    // Both vectors follow one reversible tween, even on an early Escape.
    tween = gsap.to(progress, {
      paused: true,
      value: 1,
      duration: 1,
      ease: 'power2.inOut',
      onUpdate() {
        camera.position.lerpVectors(controls.position0, view.position, progress.value)
        controls.target.lerpVectors(controls.target0, view.target, progress.value)
        camera.lookAt(controls.target)
        requestRender()
      },
      onComplete() {
        const { overlay, projectIndex } = target.hotspot
        dialog.addEventListener('close', goBack, { once: true })
        openOverlay(overlay, projectIndex)
      },
      onReverseComplete: restore,
    })
    if (motion.matches) tween.progress(1)
    else tween.play()
  }
}
