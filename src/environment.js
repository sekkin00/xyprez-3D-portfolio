import {
  BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute,
  FrontSide, InstancedBufferAttribute, InstancedMesh, MathUtils, MeshBasicMaterial,
  Object3D, PlaneGeometry, ShaderMaterial, Shape, ShapeGeometry,
  SphereGeometry, Vector2, Vector3,
} from 'three'

const settings = {
  direction: 1, // 1 travels right, -1 travels left.
  // World units, seconds and degrees. Flight points are [right, height, depth].
  heading: 45, // Fixed bearing from the island toward the distant shore.
  birds: {
    enabled: true, count: [3, 5], interval: [20, 40], first: 2,
    duration: 14, flap: [2, 3], flapAngle: 0.55, bank: 0.18, bob: 0.2,
    spacing: 0.021, spread: 0.54, color: 0x526e83, opacity: 0.76,
    fade: 0.09, nearFade: [4, 9],
    // Half wingspan and a smooth route. Smaller birds take the close pass.
    routes: [
      { size: 0.64, points: [[-58, 15, 35], [-28, 8.9, 22], [-6, 8.5, 20],
        [14, 8.5, 21], [32, 10, 28], [57, 16, 40]] },
      { size: 0.48, points: [[-48, 24, 68], [-26, 9, 40], [-5, 8.5, 21],
        [16, 10, 13], [31, 14, 5], [49, 19, 2]] },
      { size: 0.15, points: [[-31, 22, -10], [-13, 19, -17], [0, 18.2, -20],
        [13, 18.6, -18], [30, 24, -11]] },
      { size: 0.48, points: [[-44, 16, 2], [-18, 11, 12], [-3, 9, 20],
        [17, 8, 33], [34, 12, 50], [51, 26, 69]] },
    ],
  },
  hills: {
    seaHeight: 0.5, fadeInset: 2, // Existing wind reference at the water's fog edge.
    enabled: true, segments: 16, opacity: 0.62, farPlane: 230,
    nearTint: 0x80b3b1, farTint: 0xbad8ea, fog: [40, 195],
    // Angle, radius, half-width, depth radius, peak elevation, relief.
    // The distant shore drops below the fogged edge of the finite sea.
    layers: [
      [-110, 138, 60, 24, -38, 20], [8, 132, 56, 19, -39, 19],
      [88, 126, 59, 22, -34, 18], [-69, 121, 50, 18, -31, 18],
      [46, 115, 50, 18, -29, 18], [-30, 108, 50, 17, -27, 17],
      [111, 98, 41, 17, -20, 15], [-90, 91, 38, 14, -18, 14],
      [22, 85, 34, 13, -21, 13], [-48, 79, 37, 14, -17, 14],
      [64, 72, 32, 12, -14, 11], [-12, 64, 26, 11, -16, 11],
      // Two smaller islands on the flanks.
      [-31, 47, 9, 5, -10, 6], [34, 54, 11, 6, -13, 7],
    ],
  },
  // Wind and leaf sizes are fractions of the view.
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

const { randFloat, randInt } = MathUtils
const flat = {
  transparent: true, depthWrite: false, depthTest: true,
  fog: false, toneMapped: false, side: DoubleSide, forceSinglePass: true,
}

// Four batches at most. Only the room's registered boxes handle input.
function batch(parent, name, geometry, material, count, order) {
  const mesh = new InstancedMesh(geometry, material, count)
  mesh.name = name
  mesh.renderOrder = order
  mesh.raycast = () => {}
  mesh.frustumCulled = false // The instances move, so their initial bounds go stale.
  parent.add(mesh)
  return mesh
}

const pose = new Object3D()
function place(mesh, i, x, y, z, width, height, tilt = 0, spin = 0) {
  pose.position.set(x, y, -z)
  pose.scale.set(width, height, 1)
  pose.rotation.set(0, spin, tilt, 'ZXY')
  pose.updateMatrix()
  mesh.setMatrixAt(i, pose.matrix)
  mesh.instanceMatrix.needsUpdate = true
}

// Rotate once from island coordinates to world coordinates.
const upAxis = new Vector3(0, 1, 0)
function worldPoint([right, height, depth]) {
  return new Vector3(-right, height, depth)
    .applyAxisAngle(upAxis, MathUtils.degToRad(settings.heading))
}

function makeHills(scene) {
  const { layers, segments, opacity, nearTint, farTint, fog } = settings.hills
  const geometry = new SphereGeometry(1, segments, 10)
  // Offset the summit and give the shoulders different slopes.
  const points = geometry.attributes.position
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i)
    const ridge = 1 - 0.16 * Math.sin(5 * x) ** 2 + 0.045 * Math.sin(5 * z)
    points.setXYZ(i, x + 0.19 * y, y * ridge, z)
  }
  // Use a separate haze range so the water's short fog fade stays intact.
  const material = new ShaderMaterial({
    ...flat, side: FrontSide,
    uniforms: {
      nearTint: { value: new Color(nearTint) },
      farTint: { value: new Color(farTint) },
      fogRange: { value: new Vector2(...fog) },
      opacity: { value: opacity },
    },
    vertexShader: `
      varying vec3 world;
      varying float height;
      void main() {
        world = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
        height = position.y;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 world;
      varying float height;
      uniform vec3 nearTint, farTint;
      uniform vec2 fogRange;
      uniform float opacity;
      void main() {
        vec3 face = normalize(cross(dFdx(world), dFdy(world)));
        float haze = smoothstep(fogRange.x, fogRange.y, distance(world, cameraPosition));
        float shade = 0.92 + 0.12 * dot(face, vec3(-0.7, 0.7, 0.0));
        vec3 tint = mix(nearTint * shade, farTint, haze);
        float base = smoothstep(-0.36, 1.0, height);
        gl_FragColor = vec4(tint, opacity * base * (1.0 - 0.65 * haze));
        #include <colorspace_fragment>
      }
    `,
  })
  const hills = batch(scene, 'Horizon', geometry, material, layers.length, -6)
  layers.forEach(([bearing, radius, width, depth, peak, height], i) => {
    const angle = MathUtils.degToRad(settings.heading - bearing)
    pose.position.set(Math.sin(angle) * radius, peak - height, Math.cos(angle) * radius)
    pose.rotation.set(0, angle + (i % 2) * Math.PI, 0)
    pose.scale.set(width, height, depth)
    pose.updateMatrix()
    hills.setMatrixAt(i, pose.matrix)
  })
}

function makeBirds(scene) {
  // One swept quad per wing. The inner edge hinges along local +Z.
  const wing = new BufferGeometry()
  wing.setAttribute('position', new Float32BufferAttribute([
    0, 0, 0.28, 0, 0, -0.24, 0.92, 0, -0.69, 1, 0, -0.61,
  ], 3))
  wing.setIndex([0, 1, 2, 0, 2, 3])
  const { color, count } = settings.birds
  const material = new MeshBasicMaterial({ ...flat, color })
  const wings = batch(scene, 'Gulls', wing, material, count[1] * 2, -4.5)
  wings.visible = false
  return wings
}

function makeLeaves(parent) {
  const { colors, count, opacity } = settings.leaves
  const shape = new Shape()
  shape.moveTo(-0.5, 0)
  shape.quadraticCurveTo(-0.08, 0.5, 0.5, 0)
  shape.quadraticCurveTo(0.06, -0.49, -0.5, 0)
  const material = new MeshBasicMaterial({ ...flat, opacity })
  const leaves = batch(parent, 'Leaves and petals', new ShapeGeometry(shape, 4), material, count, -0.25)
  for (let i = 0; i < count; i++) leaves.setColorAt(i, new Color(colors[i % colors.length]))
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
  const path = new CatmullRomCurve3([
    [-0.72, 0.02, 0], [-0.42, -0.025, -0.32], [-0.09, 0.04, 0],
    [0.16, 0, 0.23], ...loop, [0.36, -0.015, -0.04], [0.53, 0.018, 0],
  ].map(point => new Vector3(...point)))
  const points = path.getSpacedPoints(144)
  const geometry = new PlaneGeometry(1, 1, points.length - 1, 1)
  const { position, normal } = geometry.attributes
  // Store the perpendicular for the shader to expand the centerline into a ribbon.
  points.forEach((p, i) => {
    const tangent = path.getTangentAt(i / (points.length - 1))
    for (const j of [i, i + points.length]) {
      position.setXYZ(j, p.x, p.y, p.z)
      normal.setXYZ(j, -tangent.y, tangent.x, 0)
    }
  })
  const material = new ShaderMaterial({
    ...flat,
    uniforms: {
      age: { value: 0 }, trail: { value: wind.trail }, thickness: { value: wind.thickness },
      direction: { value: settings.direction }, tint: { value: new Color(wind.color) },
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
  geometry.setAttribute('timing', new InstancedBufferAttribute(new Float32Array(max * 2), 2))
  return batch(parent, 'Wind', geometry, material, max, -0.5)
}

export function createEnvironment(scene, camera, controls, requestRender) {
  const { birds, hills, leaves, wind, direction } = settings
  const backdrop = new Object3D()
  const moving = new Object3D()
  backdrop.add(moving)
  scene.add(backdrop)
  camera.far = hills.farPlane
  camera.updateProjectionMatrix()
  if (hills.enabled) makeHills(scene)
  const wings = birds.enabled && makeBirds(scene)
  const debris = leaves.enabled && makeLeaves(moving)
  const ribbons = wind.enabled && makeWind(moving)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', requestRender)
  const forward = new Vector3()
  let time = 0, drift = 0
  let nextFlock = birds.first, flight = 0
  let nextGust = wind.first, gust = 0, gustEnd = 0
  const flock = [], paths = []

  const routes = birds.routes.map(route => new CatmullRomCurve3(route.points.map(worldPoint)))
  const point = new Vector3()
  const heading = new Vector3()
  let birdLimit = birds.count[1]

  function setQuality(level) {
    birdLimit = Math.min(level.birds, birds.count[1])
    if (wings) {
      flock.length = Math.min(flock.length, birdLimit)
      wings.count = flock.length * 2
    }
    if (debris) debris.count = Math.min(level.leaves, leaves.count)
  }

  let route = -1
  let fade = 0
  const lead = new Vector3()

  function launchBirds() {
    route = (route + 1) % routes.length
    flight = time
    nextFlock = time + randFloat(...birds.interval)
    flock.length = 0
    const count = Math.min(birdLimit, randInt(...birds.count))
    for (let i = 0; i < count; i++) {
      flock.push({
        lag: i * birds.spacing + randFloat(0, 0.006),
        height: randFloat(-birds.spread, birds.spread),
        rate: randFloat(...birds.flap), size: birds.routes[route].size * randFloat(0.85, 1.1),
      })
    }
    wings.count = 2 * count
  }

  function fly() {
    const progress = (time - flight) / birds.duration
    if (route < 0 || progress >= 1) {
      fade = 0
      return
    }
    const path = routes[route]
    fade = MathUtils.smoothstep(Math.min(progress, 1 - progress), 0, birds.fade)
    flock.forEach((bird, i) => {
      const t = Math.max(0, progress - bird.lag)
      const along = direction > 0 ? t : 1 - t
      path.getPointAt(along, point)
      path.getTangentAt(along, heading).multiplyScalar(direction)
      point.y += bird.height + birds.bob * Math.sin(time * 1.5 + i)
      if (i === 0) lead.copy(point)
      const flap = 0.16 + birds.flapAngle * Math.sin(time * bird.rate * 2 * Math.PI + i)
      pose.position.copy(point)
      pose.scale.setScalar(bird.size)
      pose.lookAt(heading.add(point))
      const bank = birds.bank * Math.sin(2 * Math.PI * along + i * 0.4)
      pose.rotateZ(bank + flap)
      pose.updateMatrix()
      wings.setMatrixAt(2 * i, pose.matrix)
      pose.rotateZ(Math.PI - 2 * flap)
      pose.updateMatrix()
      wings.setMatrixAt(2 * i + 1, pose.matrix)
    })
    wings.instanceMatrix.needsUpdate = true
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
    if (wings) {
      if (time >= nextFlock) launchBirds()
      fly()
    }
    if (ribbons && time >= nextGust) startGust()
    const strength = time < gustEnd ? Math.sin(Math.PI * (time - gust) / (gustEnd - gust)) : 0
    drift += delta * leaves.speed * (1 + strength * leaves.gustBoost)
  }

  function updateView() {
    if (wings) {
      wings.visible = !motion.matches && fade > 0
      const near = MathUtils.smoothstep(camera.position.distanceTo(lead), ...birds.nearFade)
      wings.material.opacity = birds.opacity * fade * near
    }
    // Wind and leaves retain their original camera-relative placement.
    backdrop.position.copy(camera.position)
    backdrop.quaternion.copy(camera.quaternion)
    const distance = controls.getDistance()
    const span = 2 * Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2)
    const aspect = camera.aspect
    const unit = Math.min(1, aspect)
    camera.getWorldDirection(forward)
    // Project the sea near the end of its fog fade, including tilt and vertical pan.
    const depth = scene.fog.far - hills.fadeInset
    const up = Math.hypot(forward.x, forward.z)
    const sea = (hills.seaHeight - camera.position.y - forward.y * depth) / (up * depth * span)
    const skyline = MathUtils.clamp(sea, -0.52, 0.23)
    moving.visible = !motion.matches
    if (!moving.visible) return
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
      for (let i = 0; i < debris.count; i++) {
        const phase = i * 2.4
        const z = distance + MathUtils.lerp(...leaves.distances, (i * 0.61) % 1)
        const h = span * z
        const x = ((drift * (1 + 0.15 * Math.cos(phase)) + i / debris.count) % 1 - 0.5) * 1.08
        const y = leaves.spread * Math.sin(phase) + leaves.wobble * Math.sin(time + phase)
        const size = leaves.size * h * unit * (0.82 + 0.18 * Math.cos(phase))
        const spin = time * leaves.spin + phase
        place(debris, i, direction * x * h * aspect, y * h, z, size, size * (i % 2 ? 1.38 : 0.86),
          spin * 0.55, Math.sin(spin) * 1.27)
      }
    }
  }
  return { tick, updateView, setQuality }
}
