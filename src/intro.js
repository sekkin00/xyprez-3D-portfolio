import { Box3, Vector3 } from 'three'
import { gsap } from 'gsap'

const intro = {
  duration: 3,
  deskOffset: [-1.35, 1.3, -3.75],
  arc: 1.7,
}

export function prepareIntro(camera, controls, targets, dialog, requestRender) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const monitors = targets.filter(target => target.screen)
  if (motion.matches || dialog.open || monitors.length !== 2) return done => done()

  // Frame the pair, even when the monitor screens are separate meshes.
  const desk = new Box3()
  for (const { screen } of monitors) desk.expandByObject(screen)
  const focus = desk.getCenter(new Vector3())
  const start = focus.clone().add(new Vector3(...intro.deskOffset))
  const home = camera.position.clone()
  const target = controls.target.clone()
  controls.enabled = false

  const movement = { progress: 0 }
  function draw() {
    // Keep the monitors framed through the fade before picking up speed.
    const { progress } = movement
    const t = progress * (0.25 + 0.75 * progress)
    const drift = intro.arc * 4 * t * (1 - t)
    camera.position.lerpVectors(start, home, t)
    camera.position.x += drift
    camera.position.z -= drift
    controls.target.lerpVectors(focus, target, t)
    camera.lookAt(controls.target)
    requestRender()
  }
  draw()

  return function play(done) {
    const events = new AbortController()
    let tween
    function finish(event) {
      // The skip press can start a drag, but should never pick a hotspot.
      if (event?.type === 'pointerdown' && event.target === controls.domElement) {
        event.preventDefault()
      }
      events.abort()
      tween?.kill()
      movement.progress = 1
      draw()
      controls.enabled = true
      done()
    }
    if (motion.matches || dialog.open) return finish()

    const options = { signal: events.signal, capture: true }
    for (const type of ['pointerdown', 'click', 'wheel', 'keydown']) {
      window.addEventListener(type, finish, options)
    }
    motion.addEventListener('change', finish, options)
    dialog.addEventListener('beforetoggle', finish, options)
    tween = gsap.to(movement, {
      progress: 1,
      duration: intro.duration,
      ease: 'sine.inOut',
      onUpdate: draw,
      onComplete: finish,
    })
  }
}
