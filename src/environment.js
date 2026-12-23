import * as THREE from 'three'

const settings = {
  direction: 1, // 1 travels right, -1 travels left.
  // Times in seconds. Widths and heights are fractions of the view.
  birds: {
    enabled: true, count: [3, 5], interval: [20, 40], first: 2,
    speed: 0.085, flap: [2, 3], size: 0.018, bob: 0.008,
    height: 0.265, spacing: 0.034, spread: 0.04, flapAngle: 0.36,
    color: 0x526e83, opacity: 0.66, distance: 17,
  },
  hills: {
    enabled: true, count: 6, opacity: 0.58, parallax: 0.19,
    seaHeight: 0.5, fadeInset: 2, base: -0.018,
    // Far to near: horizontal center, width, height, distance past room, tint.
    layers: [
      [-0.41, 0.53, 0.115, 34, 0xbad6e6],
      [0.41, 0.56, 0.095, 32, 0xb4d3e4],
      [0.32, 0.33, 0.067, 26, 0x9fc6cf],
      [-0.385, 0.32, 0.062, 24, 0x93bdc6],
      [-0.265, 0.105, 0.034, 19, 0x80aeae],
      [0.438, 0.168, 0.042, 18, 0x7aaca9],
    ],
  },
  wind: {
    enabled: true, count: [1, 3], interval: [8, 15], first: 4,
    duration: [3, 5], speed: 1, curl: 0.032, thickness: 0.0016,
    color: 0xffffff, opacity: 0.69, trail: 0.4, stagger: 0.32,
    // Paths above the sea, through the sky and beside the palms.
    heights: [-0.22, 0.285, 0.105], distances: [10, 19, 13],
  },
  leaves: {
    enabled: true, count: 9, speed: 0.041, gustBoost: 0.8, size: 0.021,
    colors: [0x80b664, 0xff9eac, 0xa5ce67, 0xffbdc5], opacity: 0.92,
    distances: [10, 17], spread: 0.34, wobble: 0.035, spin: 1.6,
  },
}

const { randFloat, randInt } = THREE.MathUtils
const flat = {
  transparent: true, depthWrite: false, depthTest: true,
  fog: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true,
}

// Four batches at most. Only the room's registered boxes handle input.
function batch(parent, name, geometry, material, count, order) {
  const mesh = new THREE.InstancedMesh(geometry, material, count)
  mesh.name = name
  mesh.renderOrder = order
  mesh.raycast = () => {}
  mesh.frustumCulled = false // The instances move, so their initial bounds go stale.
  parent.add(mesh)
  return mesh
}

const pose = new THREE.Object3D()
function place(mesh, i, x, y, z, width, height, tilt = 0, spin = 0) {
  pose.position.set(x, y, -z)
  pose.scale.set(width, height, 1)
  pose.rotation.set(0, spin, tilt, 'ZXY')
  pose.updateMatrix()
  mesh.setMatrixAt(i, pose.matrix)
  mesh.instanceMatrix.needsUpdate = true
}

function makeHills(parent) {
  const { layers, count, opacity } = settings.hills
  // Alpha falls to zero before the base can form a horizontal edge.
  const ridge = new THREE.CatmullRomCurve3([
    [-0.5, 0], [-0.36, 0.42], [-0.27, 0.48], [-0.09, 1],
    [0.04, 0.76], [0.16, 0.51], [0.28, 0.56], [0.5, 0],
  ].map(([x, y]) => new THREE.Vector3(x, y)))
  const position = [], colors = [], indices = []
  ridge.getPoints(44).forEach(({ x, y }, i) => {
    position.push(x, 0, 0, x, y, 0)
    colors.push(1, 1, 1, 0, 1, 1, 1, Math.min(1, y * 3))
    const n = i * 2
    if (i) indices.push(n - 2, n, n + 1, n - 2, n + 1, n - 1)
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4))
  geometry.setIndex(indices)
  const material = new THREE.MeshBasicMaterial({ ...flat, opacity, vertexColors: true })
  const hills = batch(parent, 'Horizon', geometry, material, Math.min(count, layers.length), -6)
  for (let i = 0; i < hills.count; i++) hills.setColorAt(i, new THREE.Color(layers[i][4]))
  return hills
}

function makeBirds(parent) {
  // Each wing pivots at the breast. A bent leading edge gives a gull silhouette.
  const wing = new THREE.Shape()
  wing.moveTo(0, -0.09)
  wing.quadraticCurveTo(0.42, 0.31, 1, 0.08)
  wing.quadraticCurveTo(0.44, 0.54, 0, 0.06)
  const { color, opacity, count } = settings.birds
  const material = new THREE.MeshBasicMaterial({ ...flat, color, opacity })
  return batch(parent, 'Gulls', new THREE.ShapeGeometry(wing, 6), material, count[1] * 2, -4.5)
}

function makeLeaves(parent) {
  const { colors, count, opacity } = settings.leaves
  const shape = new THREE.Shape()
  shape.moveTo(-0.5, 0)
  shape.quadraticCurveTo(-0.08, 0.5, 0.5, 0)
  shape.quadraticCurveTo(0.06, -0.49, -0.5, 0)
  const material = new THREE.MeshBasicMaterial({ ...flat, opacity })
  const leaves = batch(parent, 'Leaves and petals', new THREE.ShapeGeometry(shape, 4), material, count, -0.25)
  for (let i = 0; i < count; i++) leaves.setColorAt(i, new THREE.Color(colors[i % colors.length]))
  return leaves
}

function makeWind(parent) {
  const wind = settings.wind
  const r = wind.curl
  // The path bends in depth as it winds into a small loop.
  const loop = []
  for (let i = 0; i <= 10; i++) {
    const angle = (i / 10 - 0.25) * Math.PI * 2
    loop.push([0.25 + r * Math.cos(angle), r * (1 + Math.sin(angle)), 0.2 - i * 0.02])
  }
  const path = new THREE.CatmullRomCurve3([
    [-0.72, 0.02, 0], [-0.42, -0.025, -0.32], [-0.09, 0.04, 0],
    [0.16, 0, 0.23], ...loop, [0.36, -0.015, -0.04], [0.53, 0.018, 0],
  ].map(point => new THREE.Vector3(...point)))
  const points = path.getSpacedPoints(144)
  const geometry = new THREE.PlaneGeometry(1, 1, points.length - 1, 1)
  const { position, normal } = geometry.attributes
  // Store the perpendicular for the shader to expand the centerline into a ribbon.
  points.forEach((p, i) => {
    const tangent = path.getTangentAt(i / (points.length - 1))
    for (const j of [i, i + points.length]) {
      position.setXYZ(j, p.x, p.y, p.z)
      normal.setXYZ(j, -tangent.y, tangent.x, 0)
    }
  })
  const material = new THREE.ShaderMaterial({
    ...flat,
    uniforms: {
      age: { value: 0 }, trail: { value: wind.trail }, thickness: { value: wind.thickness },
      direction: { value: settings.direction }, tint: { value: new THREE.Color(wind.color) },
      opacity: { value: wind.opacity },
    },
    vertexShader: `
      attribute vec2 timing;
      uniform float age, trail, thickness, direction;
      varying float taper;
      void main() {
        float progress = (age - timing.x) / timing.y;
        float along = (progress * (1.0 + trail) - uv.x) / trail;
        taper = sin(3.14159 * clamp(along, 0.0, 1.0));
        float side = uv.y * 2.0 - 1.0;
        vec3 p = position + normal * side * thickness * taper;
        p.x = direction * (p.x + 0.12 * (progress - 0.5));
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 tint;
      uniform float opacity;
      varying float taper;
      void main() {
        gl_FragColor = vec4(tint, opacity * taper);
        #include <colorspace_fragment>
      }
    `,
  })
  const max = wind.count[1]
  geometry.setAttribute('timing', new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2))
  return batch(parent, 'Wind', geometry, material, max, -0.5)
}

export function createEnvironment(scene, camera, controls, requestRender) {
  const { birds, hills, leaves, wind, direction } = settings
  const backdrop = new THREE.Object3D()
  const moving = new THREE.Object3D()
  backdrop.add(moving)
  scene.add(backdrop)
  const horizon = hills.enabled && makeHills(backdrop)
  const wings = birds.enabled && makeBirds(moving)
  const debris = leaves.enabled && makeLeaves(moving)
  const ribbons = wind.enabled && makeWind(moving)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', requestRender)
  const forward = new THREE.Vector3()
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
  const homePan = controls.target.dot(right)
  let time = 0, drift = 0
  let nextFlock = birds.first, flight = 0
  let nextGust = wind.first, gust = 0, gustEnd = 0
  const flock = [], paths = []

  function launchBirds() {
    flight = time
    nextFlock = time + randFloat(...birds.interval)
    flock.length = 0
    const count = randInt(...birds.count)
    for (let i = 0; i < count; i++) {
      flock.push({
        lag: i * birds.spacing + randFloat(0, 0.012), height: randFloat(-birds.spread, birds.spread),
        rate: randFloat(...birds.flap), size: birds.size * randFloat(0.8, 1.12),
      })
    }
    wings.count = 2 * count
  }

  function startGust() {
    gust = time
    nextGust = time + randFloat(...wind.interval)
    const timing = ribbons.geometry.attributes.timing
    const first = randInt(0, wind.heights.length - 1)
    ribbons.count = randInt(...wind.count)
    for (let i = 0; i < ribbons.count; i++) {
      const lane = (first + i) % wind.heights.length
      const delay = i * wind.stagger
      const duration = randFloat(...wind.duration) / wind.speed
      gustEnd = Math.max(gustEnd, time + delay + duration)
      timing.setXY(i, delay, duration)
      paths[i] = {
        lane, x: randFloat(0.05, 0.2) * direction, y: randFloat(-0.05, 0.05),
        size: randFloat(0.88, 1.13), tilt: randFloat(-0.09, 0.09),
      }
    }
    timing.needsUpdate = true
  }

  // Water supplies elapsed seconds, excluding hidden tabs, dialogs and board mode.
  function tick(seconds) {
    const delta = seconds - time
    time = seconds
    if (wings && time >= nextFlock) launchBirds()
    if (ribbons && time >= nextGust) startGust()
    const strength = time < gustEnd ? Math.sin(Math.PI * (time - gust) / (gustEnd - gust)) : 0
    drift += delta * leaves.speed * (1 + strength * leaves.gustBoost)
  }

  function updateView() {
    // Place the layers behind the island in camera space. They still use the depth buffer.
    backdrop.position.copy(camera.position)
    backdrop.quaternion.copy(camera.quaternion)
    const distance = controls.getDistance()
    const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV()) / 2)
    const aspect = camera.aspect
    const unit = Math.min(1, aspect)
    camera.getWorldDirection(forward)
    // Project the sea near the end of its fog fade, including tilt and vertical pan.
    const depth = scene.fog.far - hills.fadeInset
    const up = Math.hypot(forward.x, forward.z)
    const sea = (hills.seaHeight - camera.position.y - forward.y * depth) / (up * depth * span)
    const skyline = THREE.MathUtils.clamp(sea, -0.52, 0.23)
    if (horizon) {
      const turn = -forward.dot(right)
      const pan = controls.target.dot(right) - homePan
      for (let i = 0; i < horizon.count; i++) {
        const [center, width, height, offset] = hills.layers[i]
        const z = distance + offset
        const h = span * z
        const x = center + turn * hills.parallax * offset / hills.layers[0][3]
        const mirror = i % 2 ? Math.PI : 0
        place(horizon, i, x * h * aspect - pan, (skyline + hills.base * unit) * h,
          z, width * h * aspect, height * h * unit, 0, mirror)
      }
    }

    moving.visible = !motion.matches
    if (!moving.visible) return
    if (wings) {
      const progress = (time - flight) * birds.speed
      wings.visible = flock.length > 0 && progress < 1.3
      const z = distance + birds.distance
      const h = span * z
      if (wings.visible) flock.forEach((bird, i) => {
        const x = direction * (progress - 0.55 - bird.lag) * h * aspect
        const y = h * (Math.max(birds.height, skyline + 0.11) + bird.height + birds.bob * Math.sin(time * 1.5 + i))
        const flap = 0.12 + birds.flapAngle * Math.sin(time * bird.rate * 2 * Math.PI + i)
        const size = bird.size * h * unit
        place(wings, 2 * i, x, y, z, size, size, flap)
        place(wings, 2 * i + 1, x, y, z, size, size, -flap, Math.PI)
      })
    }
    if (ribbons) {
      ribbons.visible = time < gustEnd
      ribbons.material.uniforms.age.value = time - gust
      if (ribbons.visible) for (let i = 0; i < ribbons.count; i++) {
        const path = paths[i]
        const z = distance + wind.distances[path.lane]
        const h = span * z
        const size = h * unit * path.size
        const y = wind.heights[path.lane] + path.y + skyline * 0.24
        place(ribbons, i, path.x * h * aspect, y * h, z, size, size, path.tilt)
      }
    }
    if (debris) {
      for (let i = 0; i < leaves.count; i++) {
        const phase = i * 2.4
        const z = distance + THREE.MathUtils.lerp(...leaves.distances, (i * 0.61) % 1)
        const h = span * z
        const x = ((drift * (1 + 0.15 * Math.cos(phase)) + i / leaves.count) % 1 - 0.5) * 1.08
        const y = leaves.spread * Math.sin(phase) + leaves.wobble * Math.sin(time + phase)
        const size = leaves.size * h * unit * (0.82 + 0.18 * Math.cos(phase))
        const spin = time * leaves.spin + phase
        place(debris, i, direction * x * h * aspect, y * h, z, size, size * (i % 2 ? 1.38 : 0.86),
          spin * 0.55, Math.sin(spin) * 1.27)
      }
    }
  }
  return { tick, updateView }
}
