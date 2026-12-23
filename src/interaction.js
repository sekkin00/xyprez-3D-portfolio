import { Box3Helper, Group, Raycaster, Vector2, Vector3 } from 'three'
import { findHotspots } from './hotspots.js'
import { createHover } from './hover.js'

const dragThreshold = 5 // CSS pixels

function createPicker(canvas, camera, targets) {
  const raycaster = new Raycaster()
  const pointer = new Vector2()
  const hit = new Vector3()

  return function pick(event) {
    const rect = canvas.getBoundingClientRect()
    pointer.x = 2 * (event.clientX - rect.left) / rect.width - 1
    pointer.y = 1 - 2 * (event.clientY - rect.top) / rect.height
    camera.updateMatrixWorld()
    raycaster.setFromCamera(pointer, camera)

    // Only the registered boxes participate. Never raycast the room meshes.
    let nearest = null
    let distance = Infinity
    for (const target of targets) {
      if (!raycaster.ray.intersectBox(target.box, hit)) continue
      const d = raycaster.ray.origin.distanceToSquared(hit)
      if (d < distance) {
        distance = d
        nearest = target
      }
    }
    return nearest
  }
}

function setupDebug(scene, targets, requestRender) {
  const helpers = new Group()
  helpers.visible = false
  for (const target of targets) {
    const helper = new Box3Helper(target.box, 0x00f0cd)
    helper.material.depthTest = false
    helper.material.depthWrite = false
    helper.renderOrder = 10
    helpers.add(helper)
  }
  scene.add(helpers)
  window.addEventListener('keydown', event => {
    if (event.key.toLowerCase() !== 'h' || event.repeat) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    helpers.visible = !helpers.visible
    requestRender()
  })
}

export function createInteraction({ canvas, camera, room, scene, controls, requestRender }, onSelect) {
  const dialog = document.querySelector('#overlay')
  const targets = findHotspots(room)
  const pick = createPicker(canvas, camera, targets)
  const setHover = createHover(canvas, room, targets, requestRender)
  if (import.meta.env.DEV) setupDebug(scene, targets, requestRender)

  let press = null
  let mouse = null
  let needsHover = false

  function reset() {
    press = null
    mouse = null
    needsHover = false
    setHover(null)
  }

  function moved(event) {
    return Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > dragThreshold
  }

  canvas.addEventListener('pointerdown', event => {
    reset()
    // A second finger cancels the first tap when pinching or panning.
    if (event.isPrimary && event.button === 0 && !dialog.open) press = event
  })

  canvas.addEventListener('pointermove', event => {
    if (press && moved(event)) press = null
    if (event.pointerType === 'touch' || event.buttons || dialog.open) return
    mouse = event
    needsHover = true
  })

  canvas.addEventListener('pointerup', event => {
    const tap = press && press.pointerId === event.pointerId && !moved(event)
    press = null
    if (dialog.open) return
    if (tap) {
      const target = pick(event)
      if (target) onSelect(target.hotspot)
    }
    if (event.pointerType === 'mouse') {
      mouse = event
      needsHover = true
    }
  })

  canvas.addEventListener('pointercancel', reset)
  canvas.addEventListener('pointerleave', reset)
  window.addEventListener('blur', reset)

  // Recheck a stationary mouse after scrolling, resizing or orbit damping.
  function refreshHover() {
    needsHover = true
  }
  controls.addEventListener('change', refreshHover)
  window.addEventListener('resize', refreshHover)

  return function updateHover() {
    if (dialog.open) {
      reset()
    } else if (mouse && needsHover) {
      setHover(pick(mouse))
      needsHover = false
    }
  }
}
