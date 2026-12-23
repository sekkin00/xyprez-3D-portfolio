import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { createControls } from './controls.js'
import { createInteraction } from './interaction.js'
import { findHotspots } from './hotspots.js'
import { setupScreens } from './screens.js'
import { setupWater } from './water.js'
import { atmosphere, createHazeCanvas } from './atmosphere.js'

function addHaze(scene) {
  const { layers, opacity, driftSpeed, driftRange } = atmosphere
  const map = new THREE.CanvasTexture(createHazeCanvas())
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({
    map, opacity, transparent: true, depthWrite: false, fog: false,
  })
  const sprites = layers.map(([x, y, z, width, height]) => {
    const sprite = new THREE.Sprite(material)
    sprite.position.set(x, y, z)
    sprite.scale.set(width, height, 1)
    sprite.renderOrder = -5 // Behind the transparent sea and outside the hotspot group.
    scene.add(sprite)
    return sprite
  })

  return function driftHaze(time) {
    sprites.forEach((sprite, i) => {
      sprite.position.x = layers[i][0] + driftRange * Math.sin(time * driftSpeed + i)
    })
  }
}

function addLights(scene) {
  const sky = new THREE.HemisphereLight(0xfffafa, 0xffe7de, 2)
  const sun = new THREE.DirectionalLight(0xfff1de, 1.8)
  sun.position.set(-5, 16, -9)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -10, right: 10, top: 14, bottom: -9, near: 0.5, far: 35,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 3
  scene.add(sky, sun)
}

export async function createScene(canvas, onProgress) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  addLights(scene)
  scene.fog = new THREE.Fog(atmosphere.horizon)
  const driftHaze = addHaze(scene)

  // Frame the 12-unit island and sign from the open corner of the room.
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 100)
  const target = new THREE.Vector3(-0.25, 6.75, 0.25)
  camera.position.set(-21.35, 21.65, -20.85)

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const { scene: room } = await loader.loadAsync(
    `${import.meta.env.BASE_URL}models/room.optimized.glb`,
    onProgress,
  )
  room.traverse(object => {
    if (!object.isMesh || object.name === 'BACKGROUND') return
    // Keep the island crisp even when a close-up moves the orbit target.
    object.material.fog = false
    // GLTFLoader preserves the original Blender name here, including the dot.
    if (object.userData.name === 'Cube.004') {
      object.material = new THREE.MeshStandardMaterial({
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
  const updateWater = setupWater(room, driftHaze)
  const targets = findHotspots(room)
  await setupScreens(targets)
  const controls = createControls(camera, canvas, target)

  // Keep the room's baked-in-place shadows during small hover movements.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true

  function render() {
    // Keep the haze behind the room at every zoom level.
    const distance = controls.getDistance()
    scene.fog.near = distance + atmosphere.fogStart
    scene.fog.far = distance + atmosphere.fogEnd
    renderer.render(scene, camera)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Keep the island in frame on narrow screens.
    camera.zoom = Math.min(1, camera.aspect / 1.16)
    camera.updateProjectionMatrix()
    requestRender()
  }

  let updateHover
  let needsRender = false
  function requestRender() {
    needsRender = true
  }

  function startInteraction(actions) {
    updateHover = createInteraction({ canvas, camera, room, scene, controls, requestRender, targets }, actions)
  }

  window.addEventListener('resize', resize)
  resize()
  controls.addEventListener('change', requestRender)
  const dialog = document.querySelector('#overlay')
  const board = document.querySelector('#board')
  renderer.setAnimationLoop(now => {
    if (document.hidden) return
    if (controls.enabled) controls.update()
    updateHover?.()
    // Share one draw with hover and glides. Freeze behind dialogs and at the board.
    const paused = dialog.open || !board.hidden
    const waterChanged = updateWater(now, paused)
    if (needsRender || waterChanged) {
      render()
      needsRender = false
    }
  })

  return { camera, controls, startInteraction }
}
