import { assetUrl } from './assets.js'
import { Box3, Box3Helper, Group, Raycaster, Vector2, Vector3 } from 'three'
import { createHover } from './hover.js'
import { createGlide } from './glide.js'

const dragThreshold = 5 // CSS pixels
const touchThreshold = 10

function followLink(hotspot) {
  const link = document.createElement('a')
  if (hotspot.action === 'download') {
    link.href = assetUrl(hotspot.url)
    link.download = hotspot.url
  } else {
    link.href = hotspot.url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  // Keep the click within the user's pointer event so new tabs are allowed.
  link.click()
}

function createPicker(canvas, camera) {
  const raycaster = new Raycaster()
  const pointer = new Vector2()
  const hit = new Vector3()
  const padded = new Box3()
  const center = new Vector3()

  return function pick(event, targets) {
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
    // Prefer direct hits. Only expand misses, so neighboring logos stay distinct.
    if (nearest || event.pointerType !== 'touch') return nearest
    const unitsPerPixel = 2 / (camera.projectionMatrix.elements[5] * rect.height)
    for (const target of targets) {
      target.box.getCenter(center)
      const pixels = target.hotspot.action === 'paper' ? 5 : 12
      const padding = pixels * unitsPerPixel * camera.position.distanceTo(center)
      padded.copy(target.box).expandByScalar(padding)
      if (!raycaster.ray.intersectBox(padded, hit)) continue
      const d = raycaster.ray.distanceSqToPoint(center)
      if (d < distance) {
        distance = d
        nearest = target
      }
    }
    return nearest
  }
}

function setupDebug({ scene, requestRender, targets }, activeTargets, blocked, openOverlay) {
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
    if (type && (!blocked() || document.querySelector('#overlay').open)) openOverlay(type)
  })
  return function updateBoxes() {
    if (!helpers.visible) return
    targets.forEach((target, i) => {
      helpers.children[i].visible = activeTargets().includes(target)
    })
  }
}

export function createInteraction(context, { hideHint, openOverlay }) {
  const { canvas, camera, room, controls, requestRender, targets } = context
  const dialog = document.querySelector('#overlay')
  const board = document.querySelector('#board')
  const papers = targets.filter(target => target.hotspot.action === 'paper')
  const roomTargets = targets.filter(target => target.hotspot.action !== 'paper')
  const pick = createPicker(canvas, camera)
  const setHover = createHover(canvas, room, targets, requestRender)
  const glideTo = createGlide(context, dialog, board, openOverlay)
  let updateBoxes
  if (import.meta.env.DEV) updateBoxes = setupDebug(context, activeTargets, blocked, openOverlay)

  function activeTargets() {
    return board.hidden ? roomTargets : papers
  }

  function blocked() {
    return dialog.open || (board.hidden && !controls.enabled)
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
    const threshold = event.pointerType === 'touch' ? touchThreshold : dragThreshold
    return Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > threshold
  }

  canvas.addEventListener('pointerdown', event => {
    reset()
    // A second finger cancels the first tap when pinching or panning.
    if (!event.defaultPrevented && event.isPrimary && event.button === 0 && !blocked()) press = event
  })

  canvas.addEventListener('pointermove', event => {
    if (press && moved(event)) press = null
    if (event.pointerType === 'touch' || event.buttons || blocked()) return
    mouse = event
    needsHover = true
    requestRender()
  })

  canvas.addEventListener('pointerup', event => {
    const tap = press && press.pointerId === event.pointerId && !moved(event)
    press = null
    if (blocked()) return
    const target = tap && pick(event, activeTargets())
    if (target) {
      hideHint()
      reset()
      const { hotspot } = target
      if (hotspot.action === 'paper') openOverlay('certification', hotspot.index)
      else if (hotspot.action === 'overlay' || hotspot.action === 'board') glideTo(target)
      else followLink(hotspot)
      return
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
    updateBoxes?.()
    if (blocked()) {
      reset()
    } else if (mouse && needsHover) {
      setHover(pick(mouse, activeTargets()))
      needsHover = false
    }
  }
}
