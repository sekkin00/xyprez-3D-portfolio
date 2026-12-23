import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { createControls } from './controls.js'
import { createInteraction } from './interaction.js'
import { findHotspots } from './hotspots.js'
import { setupScreens } from './screens.js'
import { setupWater } from './water.js'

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
  const skyColor = getComputedStyle(canvas).getPropertyValue('--sky').trim()
  scene.fog = new THREE.Fog(skyColor)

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
    // GLTFLoader preserves the original Blender name here, including the dot.
    if (object.userData.name === 'Cube.004') {
      object.material = new THREE.MeshStandardMaterial({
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
  const updateWater = setupWater(room)
  const targets = findHotspots(room)
  await setupScreens(targets)
  const controls = createControls(camera, canvas, target)

  // Keep the room's baked-in-place shadows during small hover movements.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true

  function render() {
    // Keep the haze behind the room at every zoom level.
    scene.fog.near = controls.getDistance() + 4.65
    scene.fog.far = scene.fog.near + 5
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
