import {
  AgXToneMapping, Color, DirectionalLight, HemisphereLight, MathUtils,
  NeutralToneMapping, NoToneMapping, PCFShadowMap, PMREMGenerator, PointLight,
  SRGBColorSpace, Scene, Vector3,
} from 'three'
import { Sky } from "three/addons/objects/Sky.js";

const lighting = {
  preset: "lively",
  saturation: 1.1, // Lively base colors, from 1 (original) to 1.4.
  palm: { material: "Material.094", color: 0xe5ff65, glow: 0.105 },
  // The island spans 12 units. Palm shadows reach over 50 units across the sea.
  shadow: {
    distance: 24,
    width: 22,
    top: 17,
    bottom: -10,
    near: 0.5,
    far: 94,
    filterDistance: 2.55,
  },
  overhead: {
    position: [-5, 17, -5],
    map: 1024,
    radius: 2.65,
    bias: -0.0012,
    span: 9,
    far: 30,
  },
  bounce: { position: [-1, 6, -1], color: 0xffe4cc, reach: 7 },
  presets: {
    lively: {
      elevation: 14.8,
      rotation: -129,
      diameter: 0.545,
      sun: 0xffc985,
      intensity: 8.7,
      sky: 0x9edaff,
      ground: 0xffd39a,
      fill: 1.45,
      overheadColor: 0xc9c8ff,
      overhead: 1.25,
      bounce: 10,
      bias: -0.00082,
      normalBias: 0,
      environment: 0.1,
      tone: NeutralToneMapping,
      exposure: 1.25,
    },
    cycles: {
      elevation: 14.8,
      rotation: -129,
      diameter: 0.545, // Blender angles in degrees
      sun: 0xffd4ad,
      intensity: 8.2, // Three.js light units, tuned to the Cycles render.
      sky: 0xcdeaff,
      ground: 0xffdcbe,
      fill: 0.22,
      overhead: 1.36,
      bounce: 7,
      bias: -0.00082,
      normalBias: 0,
      environment: 0.2,
      tone: AgXToneMapping,
      exposure: 1.74,
    },
    soft: {
      elevation: 57.24,
      rotation: -29.05,
      diameter: 0.85,
      sun: 0xfff1de,
      intensity: 1.8,
      sky: 0xfffafa,
      ground: 0xffe7de,
      fill: 2,
      overhead: 0,
      bounce: 0,
      bias: -0.00014,
      normalBias: 0.03,
      environment: 0,
      tone: NoToneMapping,
      exposure: 1,
    },
  },
};

function sunDirection(preset) {
  // Blender's zero points along +Y. glTF maps (x, y, z) to (x, z, -y).
  const elevation = MathUtils.degToRad(preset.elevation);
  const rotation = MathUtils.degToRad(preset.rotation);
  const horizontal = Math.cos(elevation);
  return new Vector3(
    horizontal * Math.sin(rotation),
    Math.sin(elevation),
    -horizontal * Math.cos(rotation),
  );
}

function bakeSky(renderer, direction) {
  // Capture only scattered sky light. The directional light supplies the sun disc.
  const sky = new Sky();
  sky.material.toneMapped = false;
  sky.scale.setScalar(50);
  sky.material.uniforms.sunPosition.value.copy(direction);
  sky.material.uniforms.showSunDisc.value = false;
  sky.material.uniforms.cloudCoverage.value = 0;
  const skyScene = new Scene();
  skyScene.add(sky);
  const generator = new PMREMGenerator(renderer);
  const environment = generator.fromScene(skyScene);
  generator.dispose();
  sky.dispose();
  return environment;
}

function preparePalette(scene) {
  const colors = new Map();
  const boost = MathUtils.clamp(lighting.saturation, 1, 1.4);
  const palm = lighting.palm;
  const glow = new Color(palm.color).multiplyScalar(palm.glow);

  // Cache both colors once per GLB material. Hover clones keep the same name.
  scene.traverse(({ material }) => {
    if (
      !material?.isMeshStandardMaterial ||
      !material.toneMapped ||
      !material.name
    )
      return;
    if (colors.has(material.name)) return;
    const original = material.color.clone();
    const { h, s, l } = original.getHSL({}, SRGBColorSpace);
    const vivid = new Color().setHSL(
      h,
      Math.min(1, s * boost),
      l,
      SRGBColorSpace,
    );
    colors.set(material.name, { original, vivid });
  });

  return function applyPalette(lively) {
    scene.traverse(({ material }) => {
      const pair = colors.get(material?.name);
      if (!pair) return;
      material.color.copy(lively ? pair.vivid : pair.original);
      if (material.name === palm.material) {
        if (lively) material.emissive.copy(glow);
        else material.emissive.set(0);
      }
    });
  };
}

export function setupLighting(scene, renderer, requestRender) {
  const { shadow, presets, overhead, bounce } = lighting;
  const applyPalette = preparePalette(scene);
  const sun = new DirectionalLight();
  const fill = new HemisphereLight();
  // The desk blocks some skylight. A small static map keeps the area below it darker.
  const skylight = new DirectionalLight();
  skylight.position.fromArray(overhead.position);
  skylight.castShadow = true;
  skylight.shadow.mapSize.setScalar(overhead.map);
  skylight.shadow.bias = overhead.bias;
  skylight.shadow.radius = overhead.radius;
  Object.assign(skylight.shadow.camera, {
    left: -overhead.span,
    right: overhead.span,
    top: overhead.span,
    bottom: -overhead.span,
    far: overhead.far,
  });
  skylight.shadow.camera.updateProjectionMatrix();
  const roomLight = new PointLight(bounce.color, 0, bounce.reach);
  roomLight.position.fromArray(bounce.position);
  scene.add(sun, fill, skylight, roomLight);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  sun.castShadow = true;
  let size
  Object.assign(sun.shadow.camera, {
    left: -shadow.width / 2,
    right: shadow.width / 2,
    top: shadow.top,
    bottom: shadow.bottom,
    near: shadow.near,
    far: shadow.far,
  });
  sun.shadow.camera.updateProjectionMatrix();

  let active = lighting.preset;
  const skies = new Map();
  function apply() {
    const preset = presets[active];
    applyPalette(active === "lively");
    const direction = sunDirection(preset);
    sun.position.copy(direction).multiplyScalar(shadow.distance);
    sun.color.set(preset.sun);
    sun.intensity = preset.intensity;
    // Normal bias can push the double-sided floor into its own shadow at low angles.
    sun.shadow.bias = preset.bias;
    sun.shadow.normalBias = preset.normalBias;
    // Approximate the sun disc with a fixed filter radius in shadow-map pixels.
    const halfAngle = MathUtils.degToRad(preset.diameter / 2);
    sun.shadow.radius =
      (Math.tan(halfAngle) * shadow.filterDistance * size) / shadow.width;
    fill.color.set(preset.sky);
    fill.groundColor.set(preset.ground);
    fill.intensity = preset.fill;
    skylight.color.set(preset.overheadColor ?? preset.sky);
    skylight.intensity = preset.overhead;
    skylight.visible = preset.overhead > 0;
    roomLight.intensity = preset.bounce;
    // Lively and Cycles share the same sun direction and sky bake.
    const skyKey = `${preset.elevation},${preset.rotation}`;
    if (preset.environment && !skies.has(skyKey))
      skies.set(skyKey, bakeSky(renderer, direction));
    scene.environment = skies.get(skyKey)?.texture ?? null;
    scene.environmentIntensity = preset.environment;
    renderer.toneMapping = preset.tone;
    renderer.toneMappingExposure = preset.exposure;
    renderer.shadowMap.needsUpdate = true;
    requestRender();
  }

  function setShadowSize(limit) {
    const next = Math.min(limit, renderer.capabilities.maxTextureSize)
    if (next === size) return
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    size = next
    sun.shadow.mapSize.setScalar(size)
    apply()
  }

  function disposeSkies() {
    for (const target of skies.values()) target.dispose()
    skies.clear()
    scene.environment = null
  }

  function restore() {
    // Render targets have no CPU copy after a context loss.
    sun.shadow.map = null
    skylight.shadow.map = null
    apply()
  }

  if (import.meta.env.DEV) {
    const names = Object.keys(presets);
    window.addEventListener("keydown", (event) => {
      if (event.key.toLowerCase() !== "l" || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      active = names[(names.indexOf(active) + 1) % names.length];
      apply();
      console.log("Lighting preset", active);
    });
  }
  return { setShadowSize, restore, disposeSkies }
}
