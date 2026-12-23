import { FrontSide, MirroredRepeatWrapping, ShaderMaterial, UniformsLib, UniformsUtils } from 'three'

const waterConfig = {
  scale: 10,          // Cells per half-width of the plane.
  thickness: 0.032,   // Fraction of a cell.
  driftSpeed: 0.055,  // Cells per second along X.
  wobble: 0.09,
  opacity: 0.7,
  fps: 30,
}

// Cover wide views without changing the cell size or stretching the seabed.
const extent = 5

const vertexShader = `
  varying vec2 surface;

  void main() {
    // The exported plane spans -1 to 1 on X and Z and has no UVs.
    surface = position.xz * ${extent.toFixed(1)};
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  varying vec2 surface;
  uniform float time, scale, thickness, driftSpeed, wobble, opacity;
  uniform float fogNear, fogFar;

  // Give each grid square one stable, slightly off-center point.
  vec2 seed(vec2 cell) {
    vec3 h = fract(cell.xyx * vec3(0.1031, 0.1030, 0.0973));
    h += dot(h, h.yzx + 33.33);
    return 0.18 + 0.64 * fract((h.xx + h.yz) * h.zy);
  }

  float edgeDistance(vec2 p) {
    vec2 cell = floor(p);
    vec2 local = fract(p);
    float first = 8.0;
    float second = 8.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 offset = vec2(x, y);
        vec2 delta = offset + seed(cell + offset) - local;
        float d = dot(delta, delta);
        second = min(second, max(first, d));
        first = min(first, d);
      }
    }
    // The two closest points are equally distant at a cell boundary.
    return sqrt(second) - sqrt(first);
  }

  void main() {
    vec2 p = surface * scale;
    p.x -= time * driftSpeed;
    p += wobble * sin(p.yx * 3.8 + vec2(0.45, -0.32) * time);
    p += wobble * 0.35 * sin(p.yx * 8.0 - time * 0.55);

    // Soften subpixel lines when zoomed out or looking across the surface.
    float aa = max(0.01, length(fwidth(p)) * 0.55);
    float fade = 1.0 - smoothstep(fogNear - 1.0, fogFar - 1.0, 1.0 / gl_FragCoord.w);
    if (fade <= 0.0) discard;
    float edge = edgeDistance(p);
    float line = 1.0 - smoothstep(thickness - aa, thickness + aa, edge);
    line *= min(1.0, thickness / aa);
    gl_FragColor = vec4(1.0, 1.0, 1.0, opacity * fade * line);
  }
`

export function setupWater(room) {
  const water = room.getObjectByName('water')
  const shadow = room.getObjectByName('water_shadow')
  const bed = room.getObjectByName('seabed_texture')
  if (!water?.isMesh || !shadow?.isMesh || !bed?.material.map) {
    console.warn('Missing water, water_shadow or seabed texture')
    return () => false
  }

  // The backdrop has a raised rim that would otherwise cut through the water.
  for (const layer of [water, shadow, bed, room.getObjectByName('BACKGROUND')]) {
    if (!layer) continue
    layer.scale.x *= extent
    layer.scale.z *= extent
  }
  bed.castShadow = false
  const sand = bed.material.map
  sand.wrapS = sand.wrapT = MirroredRepeatWrapping
  sand.center.set(0.5, 0.5)
  sand.repeat.set(extent, extent)

  // Let the textured seabed show through the exported opaque shadow plane.
  shadow.castShadow = false
  shadow.renderOrder = -2
  const tint = shadow.material
  tint.transparent = true
  tint.depthWrite = false
  tint.side = FrontSide
  tint.metalness = 0
  tint.color.set(0x339bb0)
  tint.opacity = 0.82

  // Draw above the shadow, before the window glass. Opaque objects still occlude it.
  water.castShadow = false
  water.receiveShadow = false
  water.renderOrder = -1
  const time = { value: 0 }
  const { scale, thickness, driftSpeed, wobble, opacity, fps } = waterConfig
  water.material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      time,
      scale: { value: scale },
      thickness: { value: thickness },
      driftSpeed: { value: driftSpeed },
      wobble: { value: wobble },
      opacity: { value: opacity },
    },
  })

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let previous
  let elapsed = 0
  function pause() {
    previous = undefined
  }
  document.addEventListener('visibilitychange', pause)
  motion.addEventListener('change', pause)

  return function updateWater(now, paused) {
    if (paused || motion.matches) {
      pause()
      return false
    }
    elapsed += (now - (previous ?? now)) / 1000
    previous = now
    const next = Math.floor(elapsed * fps) / fps
    if (time.value === next) return false
    time.value = next
    return true
  }
}
