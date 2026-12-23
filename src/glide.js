import { MathUtils, Sphere, Vector3 } from 'three'
import { gsap } from 'gsap'
import { certificationItems, labels } from './content.js'

function boardView(box, camera, canvas) {
  // Face the board head-on and reserve space above and below for buttons.
  const target = box.getCenter(new Vector3())
  const size = box.getSize(new Vector3())
  const height = Math.max(0.24, 1 - 164 / canvas.clientHeight)
  const halfHeight = Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2)
  const fit = Math.max(size.x / camera.aspect, size.y / height)
  const position = target.clone()
  position.z -= fit / (2 * halfHeight)
  return { position, target }
}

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

export function createGlide({ camera, controls, canvas, requestRender }, dialog, board, openOverlay) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let tween
  let resizeBoard

  const back = board.querySelector('.back')
  const all = board.querySelector('.view-all')
  back.textContent = labels.back
  board.querySelector('p').textContent = labels.paperHint
  all.textContent = `${labels.viewAll} (${certificationItems.length})`
  back.addEventListener('click', goBack)
  all.addEventListener('click', () => openOverlay('certifications'))
  window.addEventListener('resize', () => resizeBoard?.())

  function restore() {
    tween.kill()
    tween = null
    resizeBoard = null
    // Preserve responsive zoom if the window changed size while reading.
    controls.zoom0 = camera.zoom
    controls.reset()
    controls.enabled = true
  }

  function goBack() {
    if (!tween || tween.reversed()) return
    board.hidden = true
    if (motion.matches || tween.time() === 0) restore()
    else tween.reverse()
  }

  // Escape also works before the dialog has appeared.
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.repeat && !dialog.open) goBack()
  })

  motion.addEventListener('change', () => {
    if (!motion.matches || !tween) return
    if (tween.reversed()) restore()
    else tween.progress(1)
  })

  return function glideTo(target) {
    const isBoard = target.hotspot.action === 'board'
    let view = focusView(target, camera, controls)
    const progress = { value: 0 }
    controls.saveState()
    controls.enabled = false

    function draw() {
      camera.position.lerpVectors(controls.position0, view.position, progress.value)
      controls.target.lerpVectors(controls.target0, view.target, progress.value)
      camera.lookAt(controls.target)
      requestRender()
    }

    if (isBoard && !target.hotspot.view) {
      resizeBoard = () => {
        view = boardView(target.box, camera, canvas)
        draw()
      }
      resizeBoard()
    }

    // Both vectors follow one reversible tween, even on an early Escape.
    tween = gsap.to(progress, {
      paused: true,
      value: 1,
      duration: 1,
      ease: 'power2.inOut',
      onUpdate: draw,
      onComplete() {
        // Board dialogs close in place. Only Back or Escape reverses this glide.
        if (isBoard) {
          board.hidden = false
          return
        }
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
