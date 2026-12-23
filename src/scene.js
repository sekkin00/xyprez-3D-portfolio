import {
  CanvasTexture, Fog, MeshStandardMaterial, PerspectiveCamera, SRGBColorSpace,
  Scene, Sprite, SpriteMaterial, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { createControls } from './controls.js'
import { prepareIntro } from './intro.js'
import { setupScreens } from './screens.js'
import { setupWater } from './water.js'
import { atmosphere, createHazeCanvas } from './atmosphere.js'
import { setupLighting } from './lighting.js'
import { site } from './content.js'
import { displaySettings, monitorQuality, quality } from './quality.js'
import { createPacer, divisor } from './pacing.js'
import { createFrameStats } from './frameStats.js'
import { disposeUnused, resourcesOf } from './resources.js'

function addHaze(scene) {
  const { layers, opacity, driftSpeed, driftRange } = atmosphere
  const map = new CanvasTexture(createHazeCanvas())
  map.colorSpace = SRGBColorSpace
  const material = new SpriteMaterial({
    map, opacity, transparent: true, depthWrite: false, fog: false, toneMapped: false,
  })
  const sprites = layers.map(([x, y, z, width, height]) => {
    const sprite = new Sprite(material)
    sprite.position.set(x, y, z)
    sprite.scale.set(width, height, 1)
    sprite.renderOrder = -5 // Behind the transparent sea and outside the hotspot group.
    scene.add(sprite)
    return sprite
  })

  return {
    setCount(count) {
      sprites.forEach((sprite, i) => { sprite.visible = i < count })
    },
    drift(time) {
      sprites.forEach((sprite, i) => {
        if (sprite.visible) sprite.position.x = layers[i][0] + driftRange * Math.sin(time * driftSpeed + i)
      })
    },
  }
}

export async function createScene(canvas, modelURL, onProgress, fallback, actions) {
  // Start the model before fetching the interaction and scenery modules.
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [model, { createInteraction }, { findHotspots }, { createEnvironment }] = await Promise.all([
    loader.loadAsync(modelURL, onProgress),
    import('./interaction.js'),
    import('./hotspots.js'),
    import('./environment.js'),
  ])
  const room = model.scene
  const originals = resourcesOf(room)
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new Scene()
  scene.fog = new Fog(atmosphere.horizon)
  const haze = addHaze(scene)

  // Frame the 12-unit island and sign from the open corner of the room.
  const camera = new PerspectiveCamera(32, 1, 1, 100)
  const target = new Vector3(-0.25, 6.75, 0.25)
  camera.position.set(-21.35, 21.65, -20.85)

  room.traverse(object => {
    if (!object.isMesh || object.name === 'BACKGROUND') return
    // Keep the island crisp even when a close-up moves the orbit target.
    object.material.fog = false
    // GLTFLoader preserves the original Blender name here, including the dot.
    if (object.userData.name === 'Cube.004') {
      object.material = new MeshStandardMaterial({
        fog: false,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
      })
      object.castShadow = false
      return
    }
    object.castShadow = true
    object.receiveShadow = true
    // Give the blanket priority where it shares a surface with the mattress.
    if (object.material.name === 'Material.034') {
      object.material.polygonOffset = true
      object.material.polygonOffsetUnits = -4
    }
  })
  scene.add(room)
  const targets = findHotspots(room)
  await setupScreens(targets)
  const controls = createControls(camera, canvas, target)
  const environment = createEnvironment(scene, camera, controls, requestRender)
  const updateWater = setupWater(room, time => {
    haze.drift(time)
    environment.tick(time)
  })

  function render() {
    // Keep the haze behind the room at every zoom level.
    const distance = controls.getDistance()
    scene.fog.near = distance + atmosphere.fogStart
    scene.fog.far = distance + atmosphere.fogEnd
    environment.updateView()
    renderer.render(scene, camera)
  }

  let level, display
  let lost = false
  let lastWidth, lastHeight
  let shadowSize
  let resizeFinished = 0
  const lights = setupLighting(scene, renderer, requestRender)
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height || lost) return
    const next = displaySettings(level)
    const unchanged = width === lastWidth && height === lastHeight && display?.ratio === next.ratio
    display = next

    // Bake once on load. Defer a different shadow size until movement settles.
    const size = width < quality.desktopWidth ? level.smallShadow : level.shadow
    if (!shadowSize) lights.setShadowSize(size)
    if (shadowSize && (size !== shadowSize || !unchanged)) resizeFinished = performance.now() + 300
    shadowSize = size
    if (unchanged) return
    lastWidth = width
    lastHeight = height
    // setPixelRatio followed by setSize reallocates the drawing buffer twice.
    renderer.setDrawingBufferSize(width, height, display.ratio)
    camera.aspect = width / height
    // Keep the island in frame on narrow screens.
    camera.zoom = Math.min(1, camera.aspect / 1.16)
    camera.updateProjectionMatrix()
    requestRender()
  }

  let needsRender = false
  function requestRender() {
    needsRender = true
  }
  const performanceMonitor = monitorQuality(next => {
    level = next
    environment.setQuality(level)
    haze.setCount(level.haze)
    resize()
  })

  const pacer = createPacer()
  function recalibrate() {
    pacer.reset()
    performanceMonitor.reset()
  }
  document.addEventListener('visibilitychange', recalibrate)
  window.addEventListener('resize', () => {
    recalibrate()
    resize()
  })
  screen.orientation?.addEventListener('change', recalibrate)
  let dragging = false
  let settling = false
  controls.addEventListener('start', () => { dragging = true })
  controls.addEventListener('end', () => { dragging = false })
  window.addEventListener('blur', () => { dragging = false })
  controls.addEventListener('change', () => {
    settling = controls.enableDamping
    requestRender()
  })
  const dialog = document.querySelector('#overlay')
  const board = document.querySelector('#board')
  let transition = false
  function onTransition(event) {
    if (event.target === dialog && event.propertyName === 'opacity' && !event.pseudoElement) {
      transition = event.type === 'transitionrun'
    }
  }
  dialog.addEventListener('transitionrun', onTransition)
  dialog.addEventListener('transitioncancel', onTransition)
  dialog.addEventListener('transitionend', onTransition)

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    lost = true
    updateWater(0, true)
    performanceMonitor.reset()
    fallback(site.restoring)
    // Detach GPU handles while the old context still owns them. Keep bitmap data.
    lights.disposeSkies()
    for (const resource of resourcesOf(scene)) resource.dispose()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    // Three restores its own buffers first. Re-bake our static lighting next.
    try {
      lights.restore()
      lost = false
      recalibrate()
      fallback()
      resize()
    } catch (error) {
      lost = true
      console.warn('Room restoration failed', error)
      fallback(site.loadError)
    }
  })

  window.addEventListener('pagehide', event => {
    if (event.persisted) return // Back/forward cache keeps the live page.
    renderer.setAnimationLoop(null)
    performanceMonitor.reset()
    controls.dispose()
    lights.disposeSkies()
    disposeUnused(resourcesOf(scene))
    renderer.dispose()
  })

  // Warm the actual hover materials, including the glass and screen swaps.
  for (const item of resourcesOf(room)) originals.add(item)
  const updateHover = createInteraction({ canvas, camera, room, scene, controls, requestRender, targets }, actions)
  disposeUnused(originals, resourcesOf(room))

  // Let the driver compile the room shaders in parallel when available.
  await renderer.compileAsync(scene, camera)
  // Warm the full island and the desk view before fading out the loader.
  render()
  const playIntro = prepareIntro(camera, controls, targets, dialog, requestRender)
  for (let i = 0; i < 2; i++) {
    await new Promise(resolve => requestAnimationFrame(resolve))
    render()
  }

  const stats = import.meta.env.DEV ? createFrameStats(renderer, dialog) : null
  let activeUntil = 0
  renderer.setAnimationLoop(now => {
    if (document.hidden || lost) return
    // Keep damping at display cadence, but stop updating a stationary camera.
    if (settling && controls.enabled && !dialog.open) settling = controls.update()

    const onBoard = !board.hidden
    const paused = dialog.open || onBoard
    const interacting = transition || (!dialog.open && (dragging || onBoard))
    // GSAP and OrbitControls request draws throughout hover and camera movement.
    if (interacting || needsRender) activeUntil = now + 120
    const active = now < activeUntil
    const fastIdle = performanceMonitor.fastIdle && !display.phone
    const target = active || fastIdle ? display.active : display.idle
    if (!pacer.due(now, target)) return
    const rate = pacer.hz / divisor(pacer.hz, target)

    if (resizeFinished && now >= resizeFinished && !active) {
      resizeFinished = 0
      lights.setShadowSize(shadowSize)
      performanceMonitor.reset()
    }
    updateHover()
    const waterChanged = updateWater(now, paused)
    const drawing = interacting || needsRender || waterChanged
    const skipMeasurement = paused || transition || !drawing
    if (skipMeasurement) performanceMonitor.reset()
    if (stats) stats(level, drawing, rate, pacer.hz, performanceMonitor)
    if (!drawing) return

    needsRender = false
    if (skipMeasurement) render()
    else performanceMonitor.measure(now, rate, pacer.hz, render)
  })

  return playIntro
}
