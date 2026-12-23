import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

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

export async function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  addLights(scene)
  const skyColor = getComputedStyle(canvas).getPropertyValue('--sky').trim()
  scene.fog = new THREE.Fog(skyColor, 38, 43)

  // Frame the 12-unit island and sign from the open corner of the room.
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 100)
  const target = new THREE.Vector3(-0.25, 6.75, 0.25)
  camera.position.set(-21.35, 21.65, -20.85)
  camera.lookAt(target)

  const { scene: room } = await new GLTFLoader().loadAsync(
    `${import.meta.env.BASE_URL}models/room.glb`,
  )
  room.traverse(object => {
    if (!object.isMesh || object.name === 'BACKGROUND') return
    object.castShadow = true
    object.receiveShadow = true
    // Give the blanket priority where it shares a surface with the mattress.
    if (object.material.name === 'Material.034') {
      object.material.polygonOffset = true
      object.material.polygonOffsetUnits = -4
    }
  })
  scene.add(room)

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Keep the island in frame on narrow screens.
    camera.zoom = Math.min(1, camera.aspect / 1.16)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }

  window.addEventListener('resize', resize)
  resize()
}
