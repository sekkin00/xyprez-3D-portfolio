import { Box3Helper, Group, Raycaster, Vector2, Vector3 } from 'three'
import { findHotspots } from './hotspots.js'
import { createHover } from './hover.js'
import { createGlide } from './glide.js'

const dragThreshold = 5 // CSS pixels

function followLink(hotspot) {
  const link = document.createElement('a')
  if (hotspot.action === 'download') {
    link.href = import.meta.env.BASE_URL + hotspot.url
    link.download = hotspot.url
  } else {
    link.href = hotspot.url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  // Keep the click within the user's pointer event so new tabs are allowed.
  link.click()
}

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

function setupDebug({ scene, requestRender, controls }, targets, dialog, openOverlay) {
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
  const previews = ['about', 'project', 'projects', 'skills', 'certifications', 'contact']
  window.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key.toLowerCase() === 'h') {
      helpers.visible = !helpers.visible
      requestRender()
    }
    const type = previews[Number(event.key) - 1]
    if (type && (controls.enabled || dialog.open)) openOverlay(type)
  })
}

export function createInteraction(context, { hideHint, openOverlay }) {
  const { canvas, camera, room, controls, requestRender } = context
  const dialog = document.querySelector('#overlay')
  const targets = findHotspots(room)
  const pick = createPicker(canvas, camera, targets)
  const setHover = createHover(canvas, room, targets, requestRender)
  const glideTo = createGlide(context, dialog, openOverlay)
  if (import.meta.env.DEV) setupDebug(context, targets, dialog, openOverlay)

  function blocked() {
    return !controls.enabled || dialog.open
  }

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
    if (event.isPrimary && event.button === 0 && !blocked()) press = event
  })

  canvas.addEventListener('pointermove', event => {
    if (press && moved(event)) press = null
    if (event.pointerType === 'touch' || event.buttons || blocked()) return
    mouse = event
    needsHover = true
  })

  canvas.addEventListener('pointerup', event => {
    const tap = press && press.pointerId === event.pointerId && !moved(event)
    press = null
    if (blocked()) return
    if (tap) {
      const target = pick(event)
      if (target) {
        hideHint()
        if (target.hotspot.action === 'overlay') {
          reset()
          glideTo(target)
          return
        }
        followLink(target.hotspot)
      }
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
    if (blocked()) {
      reset()
    } else if (mouse && needsHover) {
      setHover(pick(mouse))
      needsHover = false
    }
  }
}
